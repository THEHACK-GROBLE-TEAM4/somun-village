/**
 * 서버 요청에 실어 보내는 화면 언어 (x-locale 헤더). 서버는 이 언어로 오류 문구를 돌려준다.
 * LocaleProvider 가 정한다.
 */
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locale";

let current: Locale = DEFAULT_LOCALE;

export function setRequestLocale(locale: Locale) {
  current = locale;
}

export function requestLocale(): Locale {
  return current;
}
