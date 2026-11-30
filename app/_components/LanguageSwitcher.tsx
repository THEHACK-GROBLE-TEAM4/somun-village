"use client";
/**
 * 언어 바꾸기 (KO · EN · JA). 고른 언어를 쿠키에 기억한다.
 * - 첫 화면: 그 언어 첫 화면(/, /en, /ja)으로 간다
 * - 마을 화면: 같은 화면을 새로 그린다 (마을 layout 이 쿠키를 읽는다)
 */
import { usePathname, useRouter } from "next/navigation";
import { rememberLocale } from "@/lib/i18n/context";
import { HOME_PATH, LOCALES, type Locale } from "@/lib/i18n/locale";

const SHORT: Record<Locale, string> = { ko: "KO", en: "EN", ja: "JA" };
const LABEL: Record<Locale, string> = { ko: "한국어로 보기", en: "View in English", ja: "日本語で見る" };

export function LanguageSwitcher({ current, className = "" }: { current: Locale; className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const onHome = Object.values(HOME_PATH).includes(pathname);

  function choose(locale: Locale) {
    if (locale === current) return;
    rememberLocale(locale);
    if (onHome) router.push(HOME_PATH[locale]);
    else router.refresh();
  }

  return (
    <nav aria-label="Language" className={`flex gap-1 rounded-full bg-white/80 p-1 text-xs font-bold ${className}`}>
      {LOCALES.map((locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          aria-label={LABEL[locale]}
          aria-current={locale === current ? "true" : undefined}
          onClick={() => choose(locale)}
          className={`rounded-full px-2.5 py-1 ${
            locale === current ? "bg-[#F08A24] text-white" : "text-[#7A5A3E]"
          }`}
        >
          {SHORT[locale]}
        </button>
      ))}
    </nav>
  );
}
