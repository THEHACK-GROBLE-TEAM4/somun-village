/**
 * 링크 미리보기(카카오톡·인스타 등) 이미지 공용 부품.
 *
 * - 미리보기 이미지 렌더러에는 한글·일본어 글꼴이 없어서, 구글 폰트에서 이미지에 쓰는 글자만 받아 온다.
 *   한국어·영어는 Jua, 일본어는 Jua 에 가나·한자가 없어서 M PLUS Rounded 1c.
 *   받아 오지 못하면 글꼴 없이 그린다 (이미지 자체는 나간다).
 * - 마을 그림은 렌더러가 확실히 그리는 SVG(data URI)로 만든다.
 */
import { ImageResponse } from "next/og";
import type { Locale } from "@/lib/i18n/locale";
import { ogText } from "@/lib/i18n/messages/meta";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

/** 언어별 글꼴: [이미지 안 이름, 구글 폰트 family 값] */
const FONTS: Record<Locale, [name: string, query: string]> = {
  ko: ["Jua", "Jua"],
  en: ["Jua", "Jua"],
  ja: ["M PLUS Rounded 1c", "M+PLUS+Rounded+1c:wght@700"],
};

async function loadFont(query: string, text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=${query}&text=${encodeURIComponent(text)}`,
    ).then((res) => res.text());
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype|woff)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

const HOUSE_COLORS = ["#F59E0B", "#EF4444", "#3B82F6", "#8B5CF6", "#10B981", "#EC4899"];

/** 언덕 위 마을. 집 수는 주민 수만큼 (최대 6채), 나머지는 빈 터 */
function villageSvg(houses: number): string {
  const slots = [
    [140, 455], [300, 430], [460, 450], [740, 450], [900, 430], [1060, 455],
  ];
  const drawn = slots
    .map(([x, y], i) => {
      if (i >= houses) {
        // 빈 집터 (점선)
        return `<rect x="${x - 45}" y="${y - 10}" width="90" height="70" rx="10" fill="none" stroke="#86A97A" stroke-width="4" stroke-dasharray="10 8"/>`;
      }
      const c = HOUSE_COLORS[i % HOUSE_COLORS.length];
      return `<g>
        <rect x="${x - 45}" y="${y}" width="90" height="70" rx="8" fill="#FFF8EC"/>
        <path d="M${x - 58} ${y + 6} L${x} ${y - 46} L${x + 58} ${y + 6} Z" fill="${c}"/>
        <rect x="${x - 13}" y="${y + 30}" width="26" height="40" rx="5" fill="${c}" opacity="0.8"/>
      </g>`;
    })
    .join("");
  // 가운데 이장님 집 (조금 크게)
  const mayor = `<g>
    <rect x="530" y="380" width="140" height="110" rx="10" fill="#FFF8EC"/>
    <path d="M512 390 L600 315 L688 390 Z" fill="#B45309"/>
    <rect x="583" y="430" width="34" height="60" rx="6" fill="#92400E"/>
    <path d="M584 318 l8 -16 l8 12 l8 -12 l8 16 Z" fill="#FBBF24"/>
  </g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#DFF3FF"/>
    <circle cx="1080" cy="110" r="55" fill="#FFE08A"/>
    <ellipse cx="260" cy="120" rx="90" ry="28" fill="#FFFFFF"/>
    <ellipse cx="330" cy="100" rx="60" ry="24" fill="#FFFFFF"/>
    <path d="M0 470 Q300 380 600 450 T1200 440 L1200 630 L0 630 Z" fill="#A7D98B"/>
    <path d="M0 540 Q400 480 800 530 T1200 520 L1200 630 L0 630 Z" fill="#8CC774"/>
    ${mayor}${drawn}
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export const BRAND = "프렌빌";
export const BRAND_EN = "FRIENDVILL";
export const TAGLINE = "친구가 그린 나의 마을";

/** 미리보기 이미지: 왼쪽 위 서비스 이름, 가운데 위 글, 아래쪽 마을 */
export async function villageOgImage(title: string, subtitle: string, houses: number, locale: Locale = "ko") {
  const [FONT_FAMILY, query] = FONTS[locale];
  // 영어·일본어는 영문 이름만 (같은 이름을 두 번 쓰지 않는다)
  const brand = ogText[locale].brand;
  const brandEn = locale === "ko" ? BRAND_EN : "";
  const font = await loadFont(query, title + subtitle + brand + brandEn);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- 미리보기 렌더러는 <img>만 쓴다 */}
        <img src={villageSvg(houses)} width={1200} height={630} alt="" style={{ position: "absolute", top: 0, left: 0 }} />
        <div
          style={{
            position: "absolute",
            top: 28,
            left: 36,
            display: "flex",
            alignItems: "baseline",
            gap: 12,
            fontFamily: font ? FONT_FAMILY : undefined,
            color: "#15803D",
          }}
        >
          <div style={{ fontSize: 34, display: "flex" }}>{brand}</div>
          {brandEn && <div style={{ fontSize: 22, letterSpacing: 3, display: "flex" }}>{brandEn}</div>}
        </div>
        <div
          style={{
            position: "absolute",
            top: 92,
            left: 0,
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            fontFamily: font ? FONT_FAMILY : undefined,
          }}
        >
          <div style={{ fontSize: locale === "ko" ? 76 : 64, color: "#1F3A2B", display: "flex" }}>{title}</div>
          <div
            style={{
              marginTop: 18,
              fontSize: 38,
              color: "#FFFFFF",
              background: "#16A34A",
              padding: "8px 28px",
              borderRadius: 999,
              display: "flex",
            }}
          >
            {subtitle}
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: font
        ? [{ name: FONT_FAMILY, data: font, style: "normal", weight: locale === "ja" ? 700 : 400 }]
        : undefined,
    },
  );
}
