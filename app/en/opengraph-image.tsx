// 첫 화면 링크 미리보기 이미지 (en)
import { OG_CONTENT_TYPE, OG_SIZE, villageOgImage } from "@/lib/og";
import { ogText } from "@/lib/i18n/messages/meta";

export const alt = ogText.en.alt;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return villageOgImage(ogText.en.tagline, ogText.en.taglineSub, 3, "en");
}
