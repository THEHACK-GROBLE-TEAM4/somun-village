// 마을 링크를 공유했을 때 보이는 제목·설명 (카카오톡 미리보기 등)과 마을 화면의 언어.
// 마을 페이지는 검색에 나오지 않게 한다 (첫 화면만 검색 등록). 링크 미리보기(OG)는 그대로 둔다.
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { cache, Suspense } from "react";
import { LocaleProvider } from "@/lib/i18n/context";
import { isLocale, LOCALE_COOKIE, OG_LOCALE, toLocale, type Locale } from "@/lib/i18n/locale";
import { villageMeta } from "@/lib/i18n/messages/meta";
import { getStore } from "@/lib/server/store";

const NO_INDEX: Metadata["robots"] = { index: false, follow: false };

/** 메타데이터와 화면이 같은 요청에서 마을을 두 번 읽지 않게 */
const loadVillage = cache(async (villageId: string) =>
  getStore()
    .then((store) => store.getVillage(villageId))
    .catch(() => null),
);

export async function generateMetadata({
  params,
}: LayoutProps<"/v/[villageId]">): Promise<Metadata> {
  const { villageId } = await params;
  const village = await loadVillage(villageId);
  if (!village) return { robots: NO_INDEX };
  // 링크 미리보기는 마을 언어로 (받는 친구들이 그 언어를 쓴다)
  const locale = toLocale(village.locale);
  const t = villageMeta[locale];
  const title = t.title(village.ownerName);
  return {
    title: `${title} | ${t.brand}`,
    description: t.description,
    robots: NO_INDEX,
    openGraph: {
      title,
      description: t.description,
      url: `/v/${villageId}/join`,
      locale: OG_LOCALE[locale],
    },
  };
}

export default function VillageLayout({ children, params }: LayoutProps<"/v/[villageId]">) {
  return (
    <Suspense fallback={null}>
      <VillageLocale params={params}>{children}</VillageLocale>
    </Suspense>
  );
}

/**
 * 마을 화면 언어: 방문자가 언어 바꾸기로 직접 고른 언어(쿠키) > 마을 언어.
 * 서버에서 정해서 넘기므로 화면이 다른 언어로 깜빡이지 않는다
 */
async function VillageLocale({
  params,
  children,
}: Pick<LayoutProps<"/v/[villageId]">, "params" | "children">) {
  const { villageId } = await params;
  const [village, jar] = await Promise.all([loadVillage(villageId), cookies()]);
  const chosen = jar.get(LOCALE_COOKIE)?.value;
  const locale: Locale = isLocale(chosen) ? chosen : toLocale(village?.locale);
  return <LocaleProvider locale={locale}>{children}</LocaleProvider>;
}
