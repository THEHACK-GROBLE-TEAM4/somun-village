import "server-only";
import { toLocale, type Locale } from "@/lib/i18n/locale";
import { translateError } from "./messages";
import { AppError } from "./service";

/** 요청한 화면의 언어 (lib/data 가 x-locale 헤더로 보낸다). 없으면 한국어 */
export function localeOf(request: Request): Locale {
  return toLocale(request.headers.get("x-locale"));
}

/**
 * 라우트 핸들러 공통 처리: 결과는 JSON으로, 오류는 { error } 로 돌려준다.
 * 오류 문구는 서비스가 한국어로 쓰고, 여기서 요청 언어로 바꾼다 (lib/server/messages.ts).
 */
export async function respond(request: Request, run: () => Promise<unknown>): Promise<Response> {
  const locale = localeOf(request);
  try {
    return Response.json(await run());
  } catch (error) {
    if (error instanceof AppError) {
      return Response.json(
        { error: translateError(error.message, locale), ...error.extra },
        { status: error.status },
      );
    }
    console.error(error);
    return Response.json(
      { error: translateError("잠시 후 다시 시도해 주세요.", locale) },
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
