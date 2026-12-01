// 마을 링크를 공유했을 때 보이는 제목·설명 (카카오톡 미리보기 등).
// 마을 페이지는 검색에 나오지 않게 한다 (첫 화면만 검색 등록). 링크 미리보기(OG)는 그대로 둔다.
import type { Metadata } from "next";
import { OG_LOCALE } from "@/lib/i18n/locale";
import { villageMeta } from "@/lib/i18n/messages/meta";
import { getStore } from "@/lib/server/store";

const NO_INDEX: Metadata["robots"] = { index: false, follow: false };

export async function generateMetadata({
  params,
}: LayoutProps<"/v/[villageId]">): Promise<Metadata> {
  const { villageId } = await params;
  const village = await getStore()
    .then((store) => store.getVillage(villageId))
    .catch(() => null);
  if (!village) return { robots: NO_INDEX };
  const t = villageMeta.ko;
  const title = t.title(village.ownerName);
  return {
    title: `${title} | ${t.brand}`,
    description: t.description,
    robots: NO_INDEX,
    openGraph: { title, description: t.description, url: `/v/${villageId}/join`, locale: OG_LOCALE.ko },
  };
}

export default function VillageLayout({ children }: LayoutProps<"/v/[villageId]">) {
  return children;
}
