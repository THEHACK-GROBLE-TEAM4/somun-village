// 캐릭터 CSS 클래스. CSS 모듈 대신 접두어(chr-) 붙은 일반 CSS를 쓴다
// (지금 next.config.ts의 turbopack *.css 규칙에서는 CSS 모듈 클래스가 비어서 나온다).
import "./character.css";

export const styles = {
  svg: "chr-svg",
  silhouette: "chr-silhouette",
  pop: "chr-pop",
  float: "chr-float",
  drift: "chr-drift",
  spinSlow: "chr-spinSlow",
  spin: "chr-spin",
  drop: "chr-drop",
  steam: "chr-steam",
  blink: "chr-blink",
} as const;
