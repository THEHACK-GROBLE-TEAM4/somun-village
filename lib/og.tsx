/**
 * 링크 미리보기(카카오톡·인스타 등) 이미지 공용 부품.
 *
 * - 미리보기 이미지 렌더러에는 한글 글꼴이 없어서, 구글 폰트(Jua)에서 이미지에 쓰는 글자만 받아 온다.
 *   받아 오지 못하면 글꼴 없이 그린다 (이미지 자체는 나간다).
 * - 마을 그림은 렌더러가 확실히 그리는 SVG(data URI)로 만든다.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Locale } from "@/lib/i18n/locale";
import { WINTER } from "@/lib/season";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

/** 언어별 글꼴: [이미지 안 이름, 구글 폰트 family 값, 굵기] */
const FONTS: Record<Locale, [name: string, query: string, weight: 400 | 700]> = {
  ko: ["Jua", "Jua", 400],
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

let baseCache: Promise<string | null> | null = null;
/** 미리보기 바탕 그림 (한 번만 읽는다) */
function loadBase(): Promise<string | null> {
  // 배포 함수에 그림 파일이 같이 실리도록 경로는 글자 그대로 쓴다 (변수로 넘기면 빠진다). 겨울: lib/season.ts
  const file = WINTER
    ? readFile(join(process.cwd(), "assets/og/base_winter.png"), "base64")
    : readFile(join(process.cwd(), "assets/og/base.png"), "base64");
  baseCache ??= file.then((data) => `data:image/png;base64,${data}`).catch(() => null);
  return baseCache;
}

export const BRAND = "프렌빌";
export const BRAND_EN = "FRIENDVILL";
export const TAGLINE = "친구가 그린 나의 마을";

/** 미리보기 이미지: 언덕 위 로고, 아래 풀밭에 흰 말풍선 카드(제목 + 주황 부제) */
export async function villageOgImage(title: string, subtitle: string, locale: Locale = "ko") {
  const [FONT_FAMILY, query, weight] = FONTS[locale];
  const [font, base] = await Promise.all([loadFont(query, title + subtitle), loadBase()]);
  const fontFamily = font ? FONT_FAMILY : undefined;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#FEEED2" }}>
        {base && (
          // eslint-disable-next-line @next/next/no-img-element -- 미리보기 렌더러는 <img>만 쓴다
          <img src={base} width={1200} height={630} alt="" style={{ position: "absolute", top: 0, left: 0 }} />
        )}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 34,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            fontFamily,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              background: "#FFFFFF",
              borderRadius: 40,
              padding: "18px 56px 20px",
              boxShadow: "0 10px 24px rgba(90, 62, 43, 0.18)",
            }}
          >
            <div style={{ fontSize: locale === "ko" ? 60 : 54, color: "#4A3222", display: "flex" }}>{title}</div>
            <div style={{ marginTop: 4, fontSize: 34, color: "#E07B12", display: "flex" }}>{subtitle}</div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: font ? [{ name: FONT_FAMILY, data: font, style: "normal", weight }] : undefined,
    },
  );
}
