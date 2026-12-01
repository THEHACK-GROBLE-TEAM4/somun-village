import "server-only";
import { AppError } from "./service";

/** 라우트 핸들러 공통 처리: 결과는 JSON으로, 오류는 { error } 로 돌려준다. */
export async function respond(run: () => Promise<unknown>): Promise<Response> {
  try {
    return Response.json(await run());
  } catch (error) {
    if (error instanceof AppError) {
      return Response.json({ error: error.message, ...error.extra }, { status: error.status });
    }
    console.error(error);
    return Response.json(
      { error: "잠시 후 다시 시도해 주세요." },
      { status: 500 },
    );
  }
}

/** 요청 본문을 JSON으로 읽는다. 깨진 본문이면 빈 객체 */
export async function readJson(
  request: Request,
): Promise<Record<string, unknown>> {
  try {
    const body: unknown = await request.json();
    return body && typeof body === "object"
      ? (body as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}
