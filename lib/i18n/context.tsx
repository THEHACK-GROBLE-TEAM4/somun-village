"use client";
/**
 * 화면에서 지금 언어를 쓰는 곳.
 *   <LocaleProvider locale="en">…</LocaleProvider>   (마을 layout, 첫 화면 /en·/ja)
 *   const locale = useLocale();
 *   const t = useMessages(ownerText);
 * Provider 밖이면 한국어.
 */
import { createContext, useContext, useEffect } from "react";
import { setRequestLocale } from "@/lib/data/locale";
import { DEFAULT_LOCALE, LOCALE_COOKIE, type Locale } from "./locale";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  // 서버 요청(오류 문구 언어)과 <html lang> 을 맞춘다
  setRequestLocale(locale);
  useEffect(() => {
    setRequestLocale(locale);
    document.documentElement.lang = locale;
  }, [locale]);
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

export function useMessages<T>(messages: Record<Locale, T>): T {
  return messages[useLocale()];
}

/** 언어 바꾸기에서 고른 언어를 기억한다 (1년). 마을 화면에서는 마을 언어보다 앞선다 */
export function rememberLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}
