// 첫 화면 경로(/, /en, /ja)가 같이 쓰는 메타데이터와 본문
import type { Metadata } from "next";
import { LocaleProvider } from "@/lib/i18n/context";
import { HOME_PATH, LOCALES, OG_LOCALE, type Locale } from "@/lib/i18n/locale";
import { siteMeta } from "@/lib/i18n/messages/meta";
import { Landing } from "./Landing";

export function landingMetadata(locale: Locale): Metadata {
  const t = siteMeta[locale];
  return {
    title: t.title,
    description: t.description,
    alternates: {
      canonical: HOME_PATH[locale],
      languages: Object.fromEntries(LOCALES.map((l) => [l, HOME_PATH[l]])),
    },
    openGraph: {
      type: "website",
      siteName: t.brand,
      locale: OG_LOCALE[locale],
      title: t.title,
      description: t.description,
      url: HOME_PATH[locale],
    },
  };
}

export function LandingRoute({ locale }: { locale: Locale }) {
  return (
    <LocaleProvider locale={locale}>
      <Landing locale={locale} />
    </LocaleProvider>
  );
}
