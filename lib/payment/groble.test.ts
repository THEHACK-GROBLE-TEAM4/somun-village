import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import {
  checkoutUrl,
  decidePaymentEvent,
  parsePaymentEvent,
  verifyGrobleSignature,
  type Order,
  type PaymentEvent,
} from "./groble.ts";

const ORDER_ID = "abcd1234efgh5678";

const order = (patch: Partial<Order> = {}): Order => ({
  id: ORDER_ID,
  villageId: "v1",
  product: "basic",
  amount: 2900,
  status: "pending",
  merchantUid: null,
  createdAt: 0,
  paidAt: null,
  ...patch,
});

const event = (patch: Partial<PaymentEvent> = {}): PaymentEvent => ({
  key: "evt_1",
  type: "payment.completed",
  ref: ORDER_ID,
  merchantUid: "m_1",
  amount: 2900,
  partialRefund: false,
  reason: null,
  ...patch,
});

test("결제창 링크에 ref 를 붙인다, 그로블 주소가 아니면 거절", () => {
  assert.equal(
    checkoutUrl("https://groble.im/payment/CJr6EY", ORDER_ID),
    `https://groble.im/payment/CJr6EY?ref=${ORDER_ID}`,
  );
  assert.equal(
    checkoutUrl("https://www.groble.im/p?x=1", ORDER_ID),
    `https://www.groble.im/p?x=1&ref=${ORDER_ID}`,
  );
  assert.equal(checkoutUrl("https://evil.com/groble.im", ORDER_ID), null);
  assert.equal(checkoutUrl("http://groble.im/p", ORDER_ID), null);
  assert.equal(checkoutUrl("not a url", ORDER_ID), null);
});

test("서명 확인: 맞는 서명, 이전 시크릿 서명, 시간 초과, 변조", () => {
  const body = Buffer.from('{"id":"evt_1"}');
  const now = 1_800_000_000;
  const sign = (secret: string, ts: number, raw = body) =>
    createHmac("sha256", secret).update(`${ts}.${raw.toString()}`).digest("hex");

  const ts = String(now);
  assert.ok(verifyGrobleSignature("s", body, ts, [sign("s", now)], now));
  assert.ok(verifyGrobleSignature("s", body, ts, ["0".repeat(64), sign("s", now)], now));
  assert.ok(!verifyGrobleSignature("s", body, ts, [sign("other", now)], now));
  assert.ok(!verifyGrobleSignature("s", Buffer.from('{"id":"x"}'), ts, [sign("s", now)], now));
  assert.ok(!verifyGrobleSignature("s", body, String(now - 301), [sign("s", now - 301)], now));
  assert.ok(!verifyGrobleSignature("s", body, null, [sign("s", now)], now));
  assert.ok(!verifyGrobleSignature("s", body, ts, [null, "zz"], now));
});

test("웹훅 본문 읽기", () => {
  const parsed = parsePaymentEvent(
    {
      id: "evt_9",
      type: "payment.completed",
      data: {
        object: {
          sellerReference: ` ${ORDER_ID} `,
          merchantUid: "m_9",
          pricing: { finalAmount: 2900 },
        },
      },
    },
    null,
  );
  assert.deepEqual(parsed, {
    key: "evt_9",
    type: "payment.completed",
    ref: ORDER_ID,
    merchantUid: "m_9",
    amount: 2900,
    partialRefund: false,
    reason: null,
  });
  assert.equal(parsePaymentEvent({ id: "x", type: "t" }, "idem")?.key, "idem");
  assert.equal(parsePaymentEvent({ type: "t" }, null), null);
  assert.equal(parsePaymentEvent("nope", "k"), null);
});

const locked = { villageReportVersion: 0, otherPaidSameVersion: 0 };

test("결제 완료 → 주문 paid, 목표 버전으로 열기 (예전 주문은 v1)", () => {
  const d = decidePaymentEvent(event(), order(), locked, 99);
  assert.equal(d.result, "applied");
  assert.deepEqual(d.order, { status: "paid", merchantUid: "m_1", paidAt: 99 });
  assert.equal(d.reportVersion, 1);
});

test("재분석 결제 → 다음 버전으로 열기", () => {
  const d = decidePaymentEvent(
    event(),
    order({ targetVersion: 2 }),
    { villageReportVersion: 1, otherPaidSameVersion: 0 },
    5,
  );
  assert.equal(d.result, "applied");
  assert.equal(d.reportVersion, 2);
});

test("같은 버전 결제가 또 들어오면 올리지 않고 확인 필요 (주문은 paid로 남겨 환불 가능)", () => {
  const d = decidePaymentEvent(
    event(),
    order({ targetVersion: 2 }),
    { villageReportVersion: 2, otherPaidSameVersion: 1 },
    5,
  );
  assert.equal(d.result, "needs_review");
  assert.equal(d.reportVersion, undefined);
  assert.equal(d.order?.status, "paid");
});

test("결제 완료인데 반영하면 안 되는 경우", () => {
  assert.equal(decidePaymentEvent(event({ ref: null }), null, locked, 0).result, "needs_review");
  assert.equal(decidePaymentEvent(event({ ref: "sample-ref" }), null, locked, 0).result, "needs_review");
  assert.equal(decidePaymentEvent(event(), null, locked, 0).result, "needs_review");
  assert.equal(decidePaymentEvent(event({ amount: 100 }), order(), locked, 0).result, "needs_review");
  assert.equal(decidePaymentEvent(event({ merchantUid: null }), order(), locked, 0).result, "needs_review");
  // 다른 결제번호로 이미 결제된 주문
  const paid = order({ status: "paid", merchantUid: "m_other" });
  assert.equal(decidePaymentEvent(event(), paid, locked, 0).result, "needs_review");
  // 같은 결제가 또 온 경우
  const same = order({ status: "paid", merchantUid: "m_1" });
  const dup = decidePaymentEvent(event(), same, { villageReportVersion: 1, otherPaidSameVersion: 0 }, 0);
  assert.equal(dup.result, "duplicate");
  assert.equal(dup.reportVersion, undefined);
});

test("전체 환불 → 그 버전만 다시 잠금 (이전 버전은 유지)", () => {
  const refund = event({ type: "payment.refunded", ref: null });

  const first = decidePaymentEvent(
    refund,
    order({ status: "paid", merchantUid: "m_1", paidAt: 5 }),
    { villageReportVersion: 1, otherPaidSameVersion: 0 },
    0,
  );
  assert.equal(first.result, "applied");
  assert.equal(first.order?.status, "refunded");
  assert.equal(first.reportVersion, 0);

  const second = decidePaymentEvent(
    refund,
    order({ status: "paid", merchantUid: "m_1", targetVersion: 2 }),
    { villageReportVersion: 2, otherPaidSameVersion: 0 },
    0,
  );
  assert.equal(second.reportVersion, 1);

  // 같은 버전을 연 다른 결제가 남아 있으면 잠그지 않는다
  const keep = decidePaymentEvent(
    refund,
    order({ status: "paid", merchantUid: "m_1", targetVersion: 2 }),
    { villageReportVersion: 2, otherPaidSameVersion: 1 },
    0,
  );
  assert.equal(keep.result, "applied");
  assert.equal(keep.reportVersion, undefined);

  // 그 뒤 버전이 이미 열려 있으면 되돌리지 않고 확인 필요
  const later = decidePaymentEvent(
    refund,
    order({ status: "paid", merchantUid: "m_1", targetVersion: 1 }),
    { villageReportVersion: 2, otherPaidSameVersion: 0 },
    0,
  );
  assert.equal(later.result, "needs_review");
  assert.equal(later.reportVersion, undefined);
  assert.equal(later.order?.status, "refunded");
});

test("부분 환불·환불 요청·모르는 이벤트", () => {
  const paid = order({ status: "paid", merchantUid: "m_1" });
  const open = { villageReportVersion: 1, otherPaidSameVersion: 0 };
  assert.equal(
    decidePaymentEvent(event({ type: "payment.refunded", partialRefund: true }), paid, open, 0).result,
    "needs_review",
  );
  assert.equal(
    decidePaymentEvent(event({ type: "payment.refunded" }), order({ status: "refunded" }), open, 0).result,
    "duplicate",
  );
  const cancel = decidePaymentEvent(event({ type: "payment.cancel_requested", reason: "단순 변심" }), paid, open, 0);
  assert.equal(cancel.result, "needs_review");
  assert.match(cancel.note ?? "", /단순 변심/);
  assert.equal(decidePaymentEvent(event({ type: "something.else" }), null, open, 0).result, "ignored");
});
