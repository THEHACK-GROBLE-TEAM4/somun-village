// 마을 링크 미리보기 이미지: "○○네 마을 주민 모집 중" + 주민 수만큼 집이 찬 마을. 글은 마을 언어로
import { OG_CONTENT_TYPE, OG_SIZE, villageOgImage } from "@/lib/og";
import { toLocale } from "@/lib/i18n/locale";
import { ogText } from "@/lib/i18n/messages/meta";
import { getStore } from "@/lib/server/store";

export const alt = "FRIENDVILL";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ villageId: string }> }) {
  const { villageId } = await params;
  const village = await getStore()
    .then((store) => store.getVillage(villageId))
    .catch(() => null);
  if (!village) {
    return villageOgImage(ogText.ko.tagline, ogText.ko.taglineSub, 3);
  }
  const locale = toLocale(village.locale);
  const t = ogText[locale];
  const count = village.residentCount;
  return villageOgImage(
    t.villageTitle(village.ownerName),
    count > 0 ? t.recruiting(count) : t.firstResident,
    count,
    locale,
  );
}
