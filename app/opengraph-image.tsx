// 사이트 기본 링크 미리보기 이미지 (랜딩 등)
import { BRAND, OG_CONTENT_TYPE, OG_SIZE, TAGLINE, villageOgImage } from "@/lib/og";

export const alt = `${BRAND} — ${TAGLINE}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return villageOgImage(TAGLINE, "친구들이 그려 준 내 캐릭터가 입주해요", 3);
}
