// 첫 화면 (서비스 소개, 마을 생성). 본문은 app/_components/Landing.tsx
import type { Metadata } from "next";
import { OG_LOCALE } from "@/lib/i18n/locale";
import { siteMeta } from "@/lib/i18n/messages/meta";
import { Landing } from "./_components/Landing";

const t = siteMeta.ko;

export const metadata: Metadata = {
  title: t.title,
  description: t.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: t.brand,
    locale: OG_LOCALE.ko,
    title: t.title,
    description: t.description,
    url: "/",
  },
};

export default function HomePage() {
  return <Landing locale="ko" />;
}
