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
  /**
   * 이 결제로 여는 리포트 버전. 첫 리포트는 1, 재분석은 지난 버전 + 1.
   * 같은 결제창(같은 금액) 하나로 첫 리포트와 재분석을 모두 받는다. 예전 주문에는 없어서 1로 본다.
   */
  targetVersion?: number;
};

/** 주문이 여는 리포트 버전 (예전 주문은 1) */
export const targetVersionOf = (order: Pick<Order, "targetVersion">) => order.targetVersion ?? 1;

/** 결제 반영에 필요한 마을 상태 */
export type PaymentContext = {
  /** 지금 열려 있는 리포트 버전 (0이면 잠김) */
  villageReportVersion: number;
  /** 같은 마을에서 같은 버전을 연 다른 결제 완료 주문 수 (환불 뒤 다시 잠글지 정할 때) */
  otherPaidSameVersion: number;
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
  /** 마을의 리포트 버전을 이 값으로 바꾼다 (결제: 목표 버전으로 열기, 환불: 그 버전만 다시 잠그기) */
  reportVersion?: number;
};

/**
 * 웹훅 하나를 어떻게 반영할지 정한다.
 * @param order 이 이벤트의 주문 (결제 완료는 ref, 환불은 merchantUid 로 찾은 것). 없으면 null
 */
export function decidePaymentEvent(
  event: PaymentEvent,
  order: Order | null,
  ctx: PaymentContext,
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
    const paid = { status: "paid" as const, merchantUid: event.merchantUid, paidAt: now };
    const target = targetVersionOf(order);
    // 같은 버전을 위한 결제창을 두 번 열어 둘 다 결제한 경우: 이미 열린 버전이라 올리지 않는다
    if (ctx.villageReportVersion >= target) {
      return {
        result: "needs_review",
        note: `리포트 v${target}이(가) 이미 열려 있는데 결제가 또 들어왔어요. 환불이 필요해요.`,
        order: paid,
      };
    }
    return { result: "applied", note: null, order: paid, reportVersion: target };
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
    const refunded = { status: "refunded" as const, merchantUid: order.merchantUid, paidAt: order.paidAt };
    const target = targetVersionOf(order);
    // 같은 버전을 연 다른 결제가 남아 있으면 잠그지 않는다
    if (ctx.otherPaidSameVersion > 0) return { result: "applied", note: null, order: refunded };
    // 이 결제가 연 버전이 지금 최신이면 그 버전만 잠근다 (이전 버전은 그대로)
    if (ctx.villageReportVersion === target) {
      return { result: "applied", note: null, order: refunded, reportVersion: target - 1 };
    }
    // 그 뒤 버전이 이미 열려 있으면 자동으로 되돌리지 않는다
    if (ctx.villageReportVersion > target) {
      return {
        result: "needs_review",
        note: `v${target} 결제를 환불했는데 이미 v${ctx.villageReportVersion}까지 열려 있어요. 리포트는 그대로 두었어요.`,
        order: refunded,
      };
    }
    return { result: "applied", note: null, order: refunded };
  }

  return { result: "ignored", note: null };
}
