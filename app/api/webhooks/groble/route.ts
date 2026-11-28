// 그로블 웹훅: 서명 확인 → 기록하고 주문·마을에 반영 (lib/payment/groble.ts 의 decidePaymentEvent)
//
// 응답 코드에 따른 그로블 동작 (가이드 기준)
// - 2xx: 끝. 다시 보내지 않는다
// - 401·400: 최종 실패. 다시 보내지 않는다
// - 500~504: 1분·5분·30분·2시간·6시간·12시간·24시간 뒤 다시 보낸다
// 그래서 설정이 빠졌거나 저장소가 잠깐 안 될 때는 503·500으로 답해 재전송을 받는다.
import { parsePaymentEvent, verifyGrobleSignature } from "@/lib/payment/groble";
import { getStore } from "@/lib/server/store";

export async function POST(request: Request) {
  const secret = process.env.GROBLE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    console.error("[groble] GROBLE_WEBHOOK_SECRET 이 없어요");
    return Response.json({ ok: false }, { status: 503 });
  }

  const raw = Buffer.from(await request.arrayBuffer());
  const signed = verifyGrobleSignature(
    secret,
    raw,
    request.headers.get("x-groble-timestamp"),
    [
      request.headers.get("x-groble-signature"),
      request.headers.get("x-groble-signature-previous"),
    ],
  );
  if (!signed) {
    return Response.json({ ok: false, error: "bad signature" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw.toString("utf8"));
  } catch {
    return Response.json({ ok: false, error: "bad json" }, { status: 400 });
  }
  const event = parsePaymentEvent(body, request.headers.get("x-groble-idempotency-key"));
  if (!event) {
    return Response.json({ ok: false, error: "missing id or type" }, { status: 400 });
  }

  try {
    const store = await getStore();
    const record = await store.processPaymentEvent(event, body);
    if (record.result === "needs_review") {
      console.warn("[groble] 운영자 확인 필요", event.type, event.key, record.orderId, record.note);
    }
    return Response.json({ ok: true, result: record.result });
  } catch (error) {
    console.error("[groble] 반영 실패", event.type, event.key, error);
    return Response.json({ ok: false }, { status: 500 });
  }
}
