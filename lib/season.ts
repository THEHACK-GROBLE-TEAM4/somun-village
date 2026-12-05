/**
 * 계절 디자인. 지금은 겨울(2026-12): 눈 덮인 마을 그림, 캐릭터 산타 옷, 눈 내리는 효과.
 * 끄려면 SEASON 을 null 로 바꾼다 (그림 파일은 그대로 두면 된다).
 *
 * - 마을 그림: public/village/*_winter.* (tools/village-parts/export.mjs winter 로 만든다)
 * - 캐릭터 옷: public/characters/winter_*.png (tools/character-parts/export.mjs winter 로 만든다)
 * - 눈 내리는 효과: components/village/Snowfall.tsx
 * node --test 에서도 불러오므로 다른 모듈을 가져오지 않는다.
 */
export const SEASON: "winter" | null = "winter";

export const WINTER = SEASON === "winter";

/** 로고: 겨울엔 동물들이 산타 모자를 쓴 로고 (tools/og/winter.mjs 로 만든다) */
export const LOGO = WINTER
  ? { src: "/brand/logo_winter.webp", width: 944, height: 408 }
  : { src: "/brand/logo.webp", width: 960, height: 355 };

/** 마을 그림 주소. 겨울이면 _winter 가 붙은 파일 (예: villageImage("house_2") → /village/house_2_winter.png) */
export function villageImage(name: string, ext: "png" | "webp" = "png"): string {
  return `/village/${name}${WINTER ? "_winter" : ""}.${ext}`;
}
