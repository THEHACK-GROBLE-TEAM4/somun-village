/**
 * 그로블 결제창 + 웹훅 (순수 함수만. 저장은 lib/server 쪽이 한다)
 * 가이드: https://www.groble.im/help/guides/webhook, https://www.groble.im/help/guides/payment-window
 *
 * 흐름
 * 1. 마을 주인이 결제 버튼을 누르면 서버가 주문(pending)을 만들고 결제창 링크 뒤에 ?ref=<주문 id>를 붙여 준다.
 * 2. 결제가 끝나면 그로블이 웹훅을 보낸다. ref는 data.object.sellerReference 로 돌아온다.
 * 3. 서명을 확인하고 decidePaymentEvent 의 결정대로 주문·마을을 바꾼다.
 *
 * `npm test` 로 확인한다 (lib/payment/groble.test.ts).
 */
import { createHmac, timingSafeEqual } from "node:crypto";

export type OrderStatus = "pending" | "paid" | "refunded";

export type Order = {
  id: string;
  villageId: string;
  product: "basic";
  amount: number;
  status: OrderStatus;
  /** 그로블 결제번호. 결제 완료 때 채운다 */
  merchantUid: string | null;
  createdAt: number;
  paidAt: number | null;
};

export type PaymentEventResult = "applied" | "duplicate" | "needs_review" | "ignored";

/** 웹훅 본문에서 쓰는 값만 뽑은 것 */
export type PaymentEvent = {
  /** 같은 전송을 가려내는 키 (X-Groble-Idempotency-Key, 없으면 본문 id) */
  key: string;
  type: string;
  ref: string | null;
  merchantUid: string | null;
  amount: number | null;
  partialRefund: boolean;
  reason: string | null;
};

export const ORDER_ID_PATTERN = /^[a-z0-9]{16}$/;

/** 결제창 링크에 우리 주문 id 를 붙인다. 그로블 주소가 아니면 null */
export function checkoutUrl(link: string, orderId: string): string | null {
  try {
    const url = new URL(link);
    if (url.protocol !== "https:" || !/^(www\.)?groble\.im$/.test(url.hostname)) {
      return null;
    }
    url.searchParams.set("ref", orderId);
    return url.toString();
  } catch {
    return null;
  }
}

/** 서명 허용 범위(초). 가이드: ±5분 */
const TOLERANCE_SECONDS = 300;

/**
 * 웹훅 서명 확인: HEX(HMAC-SHA256(secret, "{timestamp}.{raw_body}")).
 * 시크릿을 다시 발급한 뒤 24시간은 X-Groble-Signature-Previous(이전 시크릿 서명)도 온다.
 */
export function verifyGrobleSignature(
  secret: string,
  rawBody: Buffer,
  timestamp: string | null,
  signatures: (string | null)[],
  nowSeconds = Math.floor(Date.now() / 1000),
): boolean {
  if (!timestamp || !/^\d{1,12}$/.test(timestamp)) return false;
  if (Math.abs(nowSeconds - Number(timestamp)) > TOLERANCE_SECONDS) return false;

  const expected = createHmac("sha256", secret)
    .update(Buffer.concat([Buffer.from(`${timestamp}.`, "utf8"), rawBody]))
    .digest();

  return signatures.some((sig) => {
    const hex = sig?.trim();
    if (!hex || !/^[0-9a-fA-F]{64}$/.test(hex)) return false;
    return timingSafeEqual(Buffer.from(hex, "hex"), expected);
  });
}

const str = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : null;

/** 웹훅 본문 → PaymentEvent. id·type 이 없으면 null */
export function parsePaymentEvent(
  body: unknown,
  idempotencyKey: string | null,
): PaymentEvent | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const type = str(b.type);
  const key = (str(idempotencyKey) ?? str(b.id))?.slice(0, 200) ?? null;
  if (!type || !key) return null;

  const data = (b.data ?? {}) as Record<string, unknown>;
  const obj = (data.object ?? {}) as Record<string, unknown>;
  const pricing = (obj.pricing ?? {}) as Record<string, unknown>;
  const refund = (obj.refund ?? {}) as Record<string, unknown>;
  const cancel = (obj.cancelRequest ?? {}) as Record<string, unknown>;
  const amount = Number(pricing.finalAmount);

  return {
    key,
    type,
    ref: str(obj.sellerReference),
    merchantUid: str(obj.merchantUid),
    amount: Number.isFinite(amount) ? amount : null,
    partialRefund: refund.partialRefund === true,
    reason: str(cancel.detailReason)?.slice(0, 300) ?? null,
  };
}

export type PaymentDecision = {
  result: PaymentEventResult;
  /** 운영자가 볼 메모 */
  note: string | null;
  /** 바꿀 주문 (없으면 그대로) */
  order?: Pick<Order, "status" | "merchantUid" | "paidAt">;
  /** 마을 잠금을 바꿀 때: 1 = 열기, 0 = 다시 잠그기 */
  reportVersion?: 0 | 1;
};

/**
 * 웹훅 하나를 어떻게 반영할지 정한다.
 * @param order 이 이벤트의 주문 (결제 완료는 ref, 환불은 merchantUid 로 찾은 것). 없으면 null
 * @param otherPaidOrders 같은 마을의 다른 결제 완료 주문 수 (환불 뒤 다시 잠글지 정할 때)
 */
export function decidePaymentEvent(
  event: PaymentEvent,
  order: Order | null,
  otherPaidOrders: number,
  now: number,
): PaymentDecision {
  const review = (note: string): PaymentDecision => ({ result: "needs_review", note });

  if (event.type === "payment.completed") {
    if (!event.ref || !ORDER_ID_PATTERN.test(event.ref)) {
      return review("우리 주문번호(ref)가 없는 결제예요.");
    }
    if (!order) return review(`주문 ${event.ref}을(를) 찾을 수 없어요.`);
    if (order.status === "paid" && order.merchantUid === event.merchantUid) {
      return { result: "duplicate", note: null };
    }
    if (!event.merchantUid) return review("그로블 결제번호(merchantUid)가 없어요.");
    if (order.status !== "pending") {
      return review(`이미 ${order.status} 상태인 주문에 결제가 또 들어왔어요.`);
    }
    if (event.amount !== order.amount) {
      return review(
        `결제 금액(${event.amount ?? "?"}원)이 주문 금액(${order.amount}원)과 달라요.`,
      );
    }
    return {
      result: "applied",
      note: null,
      order: { status: "paid", merchantUid: event.merchantUid, paidAt: now },
      reportVersion: 1,
    };
  }

  if (event.type === "payment.cancel_requested") {
    return review(`환불 요청: ${event.reason ?? "사유 없음"}`);
  }

  if (event.type === "payment.refunded") {
    if (!order) return review("환불된 결제의 주문을 찾을 수 없어요.");
    if (order.status === "refunded") return { result: "duplicate", note: null };
    if (event.partialRefund) {
      return review("부분 환불이에요. 리포트는 그대로 두었어요.");
    }
    if (order.status !== "paid") {
      return review(`${order.status} 상태인 주문의 환불이에요.`);
    }
    return {
      result: "applied",
      note: null,
      order: { status: "refunded", merchantUid: order.merchantUid, paidAt: order.paidAt },
      // 같은 마을에 다른 결제가 남아 있으면 잠그지 않는다
      ...(otherPaidOrders === 0 ? { reportVersion: 0 as const } : {}),
    };
  }

  return { result: "ignored", note: null };
}
