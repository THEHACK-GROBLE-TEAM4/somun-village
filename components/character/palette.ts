/** 동물별 색. line은 외곽선, inner는 귀 안쪽·무늬, accent는 줄무늬·늘어진 귀 같은 포인트 색. */
export type Palette = {
  base: string;
  light: string;
  line: string;
  inner: string;
  accent: string;
};

export const LINE = "#5A3E2B";

export const PALETTES: Record<string, Palette> = {
  cat: { base: "#F2B66D", light: "#FFE9C9", line: LINE, inner: "#F6A5A5", accent: "#D98A3D" },
  dog: { base: "#EFD3AE", light: "#FFF6E8", line: LINE, inner: "#F2A3A3", accent: "#B07A4A" },
  quokka: { base: "#C9A17A", light: "#F1E0CB", line: LINE, inner: "#E8A3A0", accent: "#9C7552" },
  fox: { base: "#F08A3C", light: "#FFF5EA", line: LINE, inner: "#4A3428", accent: "#D46E25" },
  bear: { base: "#AE7D52", light: "#EBD2B2", line: LINE, inner: "#DDA47C", accent: "#7E5636" },
  sloth: { base: "#B9A48A", light: "#EFE6D8", line: LINE, inner: "#8E7559", accent: "#7A634D" },
  /** 아직 동물을 고르지 않았을 때 (설문 초반 실루엣) */
  none: { base: "#E9DFD2", light: "#F6F0E8", line: LINE, inner: "#E9DFD2", accent: "#E9DFD2" },
};

export function paletteFor(body: string): Palette {
  return PALETTES[body] ?? PALETTES.cat;
}
