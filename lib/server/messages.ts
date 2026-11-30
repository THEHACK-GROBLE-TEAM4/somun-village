/**
 * 서버 오류 문구 번역. 서비스(service.ts 등)는 한국어로 AppError 를 던지고, respond() 가 요청 언어로 바꾼다.
 * 여기 없는 문구는 한국어 그대로 나간다 → 새 AppError 문구를 쓰면 여기에도 넣는다.
 * 숫자가 들어가는 문구는 PATTERNS 에 정규식으로.
 */
import type { Locale } from "@/lib/i18n/locale";

type Translation = { en: string; ja: string };

const EXACT: Record<string, Translation> = {
  "잠시 후 다시 시도해 주세요.": { en: "Please try again in a moment.", ja: "しばらくしてからもう一度お試しください。" },
  "마을을 찾을 수 없어요.": { en: "We couldn't find this village.", ja: "村が見つかりませんでした。" },
};

const PATTERNS: { pattern: RegExp; to: (m: RegExpMatchArray) => Translation }[] = [];

export function translateError(message: string, locale: Locale): string {
  if (locale === "ko") return message;
  const exact = EXACT[message];
  if (exact) return exact[locale];
  for (const { pattern, to } of PATTERNS) {
    const m = message.match(pattern);
    if (m) return to(m)[locale];
  }
  return message;
}
