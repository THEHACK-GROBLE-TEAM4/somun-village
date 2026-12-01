"use client";
/**
 * 화면에서 지금 언어를 쓰는 곳 (지금은 한국어만).
 *   const locale = useLocale();
 *   const t = useMessages(ownerText);
 * Provider 밖이면 한국어.
 */
import { createContext, useContext, useEffect } from "react";
import { setRequestLocale } from "@/lib/data/locale";
import { DEFAULT_LOCALE, type Locale } from "./locale";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  // lib/data 의 오류 문구 언어와 <html lang> 을 맞춘다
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

