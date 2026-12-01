/**
 * 서비스 언어. 지금은 한국어만 쓴다 (2026-11-30에 넣은 영어·일본어는 12-01에 뺐다).
 * 화면 문구는 lib/i18n/messages 사전에 한국어로 모여 있고, 언어 타입은 그 사전의 열쇠로만 남아 있다.
 * 예전에 영어·일본어로 만든 마을(village.locale = "en"|"ja")도 toLocale 이 한국어로 읽는다.
 */
export const LOCALES = ["ko"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "ko";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** 모르는 값이면 한국어 */
export function toLocale(value: unknown): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** OG locale */
export const OG_LOCALE: Record<Locale, string> = { ko: "ko_KR" };

/** 첫 화면 경로 */
export const HOME_PATH: Record<Locale, string> = { ko: "/" };
