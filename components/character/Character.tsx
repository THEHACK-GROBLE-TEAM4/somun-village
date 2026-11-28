/**
 * 캐릭터 (담당: B). parts만 받아서 그리는 순수 컴포넌트라 어디서든 가져다 쓴다.
 * A의 리포트 특별 캐릭터도 이걸 그대로 쓴다.
 *
 *   <Character parts={parts} size={160} />
 *   <Character parts={parts} silhouette />   // 그림자 상태 (설문 중, 리포트 잠금 티저)
 *   <Character parts={parts} crown />        // 이장님 (특별 캐릭터)
 *
 * 값이 "none"인 파츠는 그리지 않는다 (몸은 귀 없는 기본 몸).
 */
import type { Parts } from "@/lib/types";
import { bodyFor, RightHand } from "./body";
import { styles } from "./styles";
import { Crown, Drink, Item, Weather } from "./extras";
import { Expression, Eyes } from "./face";
import { paletteFor } from "./palette";

export const CHARACTER_VIEWBOX = { width: 200, height: 270 } as const;

/** 캐릭터 몸이 시작하는 높이. 그 위는 날씨 효과 자리다. */
const BODY_TOP = 32;

export type CharacterProps = {
  parts: Parts;
  /** 가로 크기(px). 세로는 비율대로. */
  size?: number;
  silhouette?: boolean;
  crown?: boolean;
  /** 파츠가 바뀔 때 톡 튀어나오는 연출 (설문 화면용) */
  animateParts?: boolean;
  className?: string;
  title?: string;
};

export function Character({
  parts,
  size = 160,
  silhouette = false,
  crown = false,
  animateParts = false,
  className,
  title,
}: CharacterProps) {
  const pal = paletteFor(parts.body);
  const Body = bodyFor(parts.body);
  const { width, height } = CHARACTER_VIEWBOX;

  // key가 바뀌면 다시 마운트되면서 pop 애니메이션이 돈다
  const layer = (name: string, id: string, node: React.ReactNode) => (
    <g key={`${name}:${id}`} className={animateParts && id !== "none" ? styles.pop : undefined}>
      {node}
    </g>
  );

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={size}
      height={(size * height) / width}
      className={[styles.svg, silhouette ? styles.silhouette : "", className ?? ""].join(" ")}
      role="img"
      aria-label={title ?? "캐릭터"}
    >
      {layer("weather", parts.weather, <Weather id={parts.weather} />)}
      <g transform={`translate(0 ${BODY_TOP})`}>
        {layer("body", parts.body, <>
          <Body.Back pal={pal} />
          <Body.Front pal={pal} />
        </>)}
        {layer("eyes", parts.eyes, <Eyes id={parts.eyes} pal={pal} />)}
        {layer("expression", parts.expression, <Expression id={parts.expression} pal={pal} />)}
        {layer("item", parts.item, <Item id={parts.item} />)}
        {layer("drink", parts.drink, <Drink id={parts.drink} />)}
        <RightHand pal={pal} />
        {crown && <Crown item={parts.item} />}
      </g>
    </svg>
  );
}
