/**
 * 서비스 언어 (한국어·영어·일본어). 서버·브라우저 어디서나 불러도 되는 순수 모듈.
 *
 * 언어가 정해지는 곳
 * - 마을 화면(/v/…): 마을을 만들 때 저장한 village.locale (주인 언어). 친구 설문·리포트·캐릭터 문구·링크 미리보기 모두 이 언어
 *   단, 방문자가 언어 바꾸기로 직접 고른 값(쿠키 lang)이 있으면 그걸 쓴다
 * - 첫 화면: 경로로 나눈다 (/ 한국어, /en, /ja). 브라우저 언어가 영어·일본어면 / 에서 그쪽으로 보낸다
 */
export const LOCALES = ["ko", "en", "ja"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "ko";

/** 언어 바꾸기에서 직접 고른 언어를 담는 쿠키 (자동으로는 넣지 않는다) */
export const LOCALE_COOKIE = "lang";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** 모르는 값이면 한국어 (언어 필드가 없던 예전 마을도 한국어) */
export function toLocale(value: unknown): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** 언어 바꾸기에 보이는 이름 (각 언어로) */
export const LOCALE_NAMES: Record<Locale, string> = {
  ko: "한국어",
  en: "English",
  ja: "日本語",
};

/** <html lang>, OG locale */
export const OG_LOCALE: Record<Locale, string> = { ko: "ko_KR", en: "en_US", ja: "ja_JP" };

/** 첫 화면 경로 */
export const HOME_PATH: Record<Locale, string> = { ko: "/", en: "/en", ja: "/ja" };

/** Accept-Language 나 navigator.languages 에서 고른다. 영어·일본어가 한국어보다 앞서면 그 언어 */
export function pickLocale(languages: readonly string[]): Locale {
  for (const tag of languages) {
    const base = tag.trim().toLowerCase().split(/[-_;]/)[0];
    if (isLocale(base)) return base;
  }
  return DEFAULT_LOCALE;
}
