// 첫 화면 링크 미리보기 이미지 (ja)
import { OG_CONTENT_TYPE, OG_SIZE, villageOgImage } from "@/lib/og";
import { ogText } from "@/lib/i18n/messages/meta";

export const alt = ogText.ja.alt;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return villageOgImage(ogText.ja.tagline, ogText.ja.taglineSub, 3, "ja");
}
