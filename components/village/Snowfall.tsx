/**
 * 눈 내리는 효과 (겨울 디자인, lib/season.ts). 부모를 꽉 채우는 층으로 올려서 클릭을 막지 않는다.
 * 눈송이 위치·크기·속도는 정해 둔 값이라 서버와 화면 그림이 같다 (Math.random 을 쓰지 않는다).
 * 움직임 줄이기 설정이면 멈춘 눈송이만 보여 준다 (snow.css).
 *
 *   <div className="relative ..."> … <Snowfall /> </div>
 */
import { WINTER } from "@/lib/season";
import "./snow.css";

/** 0~1 사이 값을 정해진 순서로 (같은 i 면 같은 값) */
const pick = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export function Snowfall({ count = 36, className = "" }: { count?: number; className?: string }) {
  if (!WINTER) return null;
  return (
    <div aria-hidden className={`snowfall ${className}`}>
      {Array.from({ length: count }, (_, i) => {
        const size = 3 + Math.round(pick(i, 1) * 5); // 3~8px
        const style = {
          left: `${(pick(i, 2) * 100).toFixed(2)}%`,
          width: size,
          height: size,
          opacity: 0.55 + pick(i, 3) * 0.45,
          animationDuration: `${(7 + pick(i, 4) * 8).toFixed(2)}s`,
          animationDelay: `-${(pick(i, 5) * 15).toFixed(2)}s`,
          "--drift": `${Math.round((pick(i, 6) - 0.5) * 60)}px`,
          "--start": `${(pick(i, 7) * 100).toFixed(2)}cqh`,
        } as React.CSSProperties;
        return <span key={i} className="snowflake" style={style} />;
      })}
    </div>
  );
}
