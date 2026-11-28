// 마을 링크 미리보기 이미지: "○○네 마을 주민 모집 중" + 주민 수만큼 집이 찬 마을
import { getStore } from "@/lib/server/store";
import { BRAND, OG_CONTENT_TYPE, OG_SIZE, TAGLINE, villageOgImage } from "@/lib/og";

export const alt = `${BRAND} — 주민 모집 중`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ villageId: string }> }) {
  const { villageId } = await params;
  const village = await getStore()
    .then((store) => store.getVillage(villageId))
    .catch(() => null);
  if (!village) {
    return villageOgImage(TAGLINE, "친구들이 그려 준 내 캐릭터가 입주해요", 3);
  }
  const count = village.residentCount;
  return villageOgImage(
    `${village.ownerName}네 마을`,
    count > 0 ? `주민 모집 중 · 지금 ${count}명` : "첫 번째 주민을 모집해요",
    count,
  );
}
