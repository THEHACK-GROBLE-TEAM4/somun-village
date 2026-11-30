// 검색 등록: 첫 화면만 (언어별 /, /en, /ja). 마을 페이지는 검색에서 뺀다
import type { MetadataRoute } from "next";
import { HOME_PATH, LOCALES } from "@/lib/i18n/locale";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => new URL(path, SITE_URL).toString();
  const languages = Object.fromEntries(LOCALES.map((l) => [l, url(HOME_PATH[l])]));
  return LOCALES.map((l) => ({
    url: url(HOME_PATH[l]),
    changeFrequency: "weekly" as const,
    priority: l === "ko" ? 1 : 0.8,
    alternates: { languages },
  }));
}
