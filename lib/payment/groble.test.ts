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

test("결제 완료 → 주문 paid, 마을 열기", () => {
  const d = decidePaymentEvent(event(), order(), 0, 99);
  assert.equal(d.result, "applied");
  assert.deepEqual(d.order, { status: "paid", merchantUid: "m_1", paidAt: 99 });
  assert.equal(d.reportVersion, 1);
});

test("결제 완료인데 반영하면 안 되는 경우", () => {
  assert.equal(decidePaymentEvent(event({ ref: null }), null, 0, 0).result, "needs_review");
  assert.equal(decidePaymentEvent(event({ ref: "sample-ref" }), null, 0, 0).result, "needs_review");
  assert.equal(decidePaymentEvent(event(), null, 0, 0).result, "needs_review");
  assert.equal(decidePaymentEvent(event({ amount: 100 }), order(), 0, 0).result, "needs_review");
  assert.equal(decidePaymentEvent(event({ merchantUid: null }), order(), 0, 0).result, "needs_review");
  // 다른 결제번호로 이미 결제된 주문
  const paid = order({ status: "paid", merchantUid: "m_other" });
  assert.equal(decidePaymentEvent(event(), paid, 0, 0).result, "needs_review");
  // 같은 결제가 또 온 경우
  const same = order({ status: "paid", merchantUid: "m_1" });
  const dup = decidePaymentEvent(event(), same, 0, 0);
  assert.equal(dup.result, "duplicate");
  assert.equal(dup.reportVersion, undefined);
});

test("전체 환불 → 주문 refunded, 다른 결제가 없으면 다시 잠금", () => {
  const paid = order({ status: "paid", merchantUid: "m_1", paidAt: 5 });
  const refund = event({ type: "payment.refunded", ref: null });

  const d = decidePaymentEvent(refund, paid, 0, 0);
  assert.equal(d.result, "applied");
  assert.equal(d.order?.status, "refunded");
  assert.equal(d.reportVersion, 0);

  const keep = decidePaymentEvent(refund, paid, 1, 0);
  assert.equal(keep.result, "applied");
  assert.equal(keep.reportVersion, undefined);
});

test("부분 환불·환불 요청·모르는 이벤트", () => {
  const paid = order({ status: "paid", merchantUid: "m_1" });
  assert.equal(
    decidePaymentEvent(event({ type: "payment.refunded", partialRefund: true }), paid, 0, 0).result,
    "needs_review",
  );
  assert.equal(
    decidePaymentEvent(event({ type: "payment.refunded" }), order({ status: "refunded" }), 0, 0).result,
    "duplicate",
  );
  const cancel = decidePaymentEvent(event({ type: "payment.cancel_requested", reason: "단순 변심" }), paid, 0, 0);
  assert.equal(cancel.result, "needs_review");
  assert.match(cancel.note ?? "", /단순 변심/);
  assert.equal(decidePaymentEvent(event({ type: "something.else" }), null, 0, 0).result, "ignored");
});
