// 마을 링크를 공유했을 때 보이는 제목·설명 (카카오톡 미리보기 등)
import type { Metadata } from "next";
import { getStore } from "@/lib/server/store";

const DESCRIPTION = "나를 어떻게 생각하는지 답해 주면, 그 답으로 만든 캐릭터가 내 마을에 입주해요.";

export async function generateMetadata({
  params,
}: LayoutProps<"/v/[villageId]">): Promise<Metadata> {
  const { villageId } = await params;
  const village = await getStore()
    .then((store) => store.getVillage(villageId))
    .catch(() => null);
  if (!village) return {};
  const title = `${village.ownerName}네 마을 주민 모집 중`;
  return {
    title: `${title} | 프렌빌`,
    description: DESCRIPTION,
    openGraph: { title, description: DESCRIPTION, url: `/v/${villageId}/join` },
  };
}

export default function VillageLayout({ children }: LayoutProps<"/v/[villageId]">) {
  return children;
}
