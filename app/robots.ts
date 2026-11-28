// 검색 등록: 첫 화면만 검색에 나오게 한다. 마을·API·결제 확인·확인용 페이지는 검색에서 뺀다
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/v/", "/api/", "/paid", "/dev/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
