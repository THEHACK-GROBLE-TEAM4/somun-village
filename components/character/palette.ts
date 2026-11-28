/** 동물별 색. line은 외곽선, inner는 귀 안쪽·코처럼 분홍 계열. */
export type Palette = {
  base: string;
  light: string;
  line: string;
  inner: string;
  accent: string;
};

export const LINE = "#5A3E2B";

export const PALETTES: Record<string, Palette> = {
  cat: {
    base: "#F2B66D",
    light: "#FFE9C9",
    line: LINE,
    inner: "#F6A5A5",
    accent: "#D98A3D",
  },
  /** 아직 동물을 고르지 않았을 때 (설문 초반 실루엣) */
  none: {
    base: "#E9DFD2",
    light: "#F6F0E8",
    line: LINE,
    inner: "#E9DFD2",
    accent: "#E9DFD2",
  },
};

export function paletteFor(body: string): Palette {
  return PALETTES[body] ?? PALETTES.cat;
}
