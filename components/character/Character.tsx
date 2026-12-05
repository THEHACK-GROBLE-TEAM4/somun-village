/**
 * 캐릭터 (담당: B). parts만 받아서 그리는 순수 컴포넌트라 어디서든 가져다 쓴다.
 * A의 리포트 특별 캐릭터도 이걸 그대로 쓴다.
 *
 *   <Character parts={parts} size={160} />
 *   <Character parts={parts} silhouette />   // 그림자 상태 (리포트 잠금 티저)
 *   <Character parts={parts} crown />        // 이장님 (특별 캐릭터)
 *   <Character parts={parts} bounce />       // 완성 연출: 통통 튄다 (값이 바뀔 때마다 다시)
 *
 * 그림은 tools/character-parts 에서 three.js로 렌더링한 투명 PNG(public/characters)를
 * 정해진 순서로 겹친다. 카메라·조명이 같아서 그대로 겹치면 맞는다.
 * 값이 "none"이거나 모르는 파츠는 그리지 않는다. 몸이 정해지기 전에는 회색 기본 몸(base_blob)을 그린다.
 *
 * SVG의 <image>로 겹쳐서, 스토리 이미지(SVG) 안에도 그대로 넣을 수 있다.
 */
import {
  ACC_BY_ANSWER,
  BODY_BY_ANSWER,
  EYES_BY_ANSWER,
  ICON_BY_ANSWER,
  ITEM_BY_ANSWER,
  MOUTH_BY_ANSWER,
} from "@/lib/character/parts";
import type { Locale } from "@/lib/i18n/locale";
import { WINTER } from "@/lib/season";
import type { Parts } from "@/lib/types";
import { styles } from "./styles";

/**
 * title 이 없을 때 읽어 주는 이름. 이 컴포넌트는 서버 컴포넌트(첫 화면)에서도 쓰여서
 * useLocale() 대신 locale 을 props 로 받는다 (안 주면 한국어)
 */
const DEFAULT_LABEL: Record<Locale, string> = { ko: "캐릭터" };

/** PNG 한 장의 크기 (300 x 360) */
const PNG = { width: 300, height: 360 } as const;

/**
 * 화면에 쓰는 영역. 발끝이 PNG 높이의 약 83%(300px) 지점이라 그 아래 빈 여백은 잘라 낸다.
 * 그래야 캐릭터를 땅 위에 세울 때 발이 떠 보이지 않는다.
 */
export const CHARACTER_VIEWBOX = { width: 300, height: 312 } as const;

const BASE = "/characters";

/** 그릴 수 있는 파츠 (PNG가 있는 값). 예전 데이터의 모르는 값은 건너뛴다 */
const KNOWN: Record<keyof Parts, Set<string>> = {
  body: new Set(Object.values(BODY_BY_ANSWER)),
  eyes: new Set(Object.values(EYES_BY_ANSWER)),
  mouth: new Set(Object.values(MOUTH_BY_ANSWER)),
  item: new Set(Object.values(ITEM_BY_ANSWER)),
  acc: new Set(Object.values(ACC_BY_ANSWER)),
  icon: new Set(Object.values(ICON_BY_ANSWER)),
};

/** 겹치는 순서 (뒤 → 앞) */
const ORDER = ["body", "eyes", "mouth", "item", "arms", "acc", "icon"] as const;

/** 겨울 산타 모자와 겹치는 머리 소품 (모자를 쓰면 안 그린다) */
const HAT_LIKE_ACC = new Set(["helmet", "nightcap"]);

/**
 * 이 파츠 조합을 그릴 PNG 주소 목록 (겹치는 순서대로).
 * 겨울(lib/season.ts)에는 몸이 정해지면 산타 옷을 입힌다: 몸 다음 winter_suit, 팔 다음 winter_hat
 * (토끼는 귀를 모자 위에 한 번 더), 이장님(crown)은 왕관이 있어서 모자는 안 쓴다.
 */
export function characterLayers(parts: Partial<Parts>, { crown = false }: { crown?: boolean } = {}): string[] {
  const known = (slot: keyof Parts) => {
    const v = parts[slot];
    return v && KNOWN[slot].has(v) ? v : null;
  };
  const kind = known("body");
  const santa = WINTER && kind !== null;
  const hat = santa && !crown;
  const files: string[] = [];
  for (const slot of ORDER) {
    if (slot === "body") {
      files.push(kind ? `body_${kind}` : "base_blob");
      if (santa) files.push("winter_suit");
    } else if (slot === "arms") {
      if (kind) files.push(`arms_${kind}`);
      if (hat) {
        files.push("winter_hat");
        if (kind === "rabbit") files.push("winter_ears_rabbit");
      }
    } else {
      const v = known(slot);
      if (v && !(slot === "acc" && hat && HAT_LIKE_ACC.has(v))) files.push(`${slot}_${v}`);
    }
  }
  return files.map((f) => `${BASE}/${f}.png`);
}

export type CharacterProps = {
  parts: Partial<Parts>;
  /** 가로 크기(px). 세로는 비율대로 (CHARACTER_VIEWBOX). */
  size?: number;
  silhouette?: boolean;
  crown?: boolean;
  /** 파츠가 새로 붙거나 바뀔 때 톡 튀어나오는 연출 (설문 화면용) */
  animateParts?: boolean;
  /** 완성 연출. 값이 바뀔 때마다 다시 튄다 (예: 완성 시각) */
  bounce?: number | boolean;
  className?: string;
  title?: string;
  /** title 이 없을 때 기본 이름의 언어 */
  locale?: Locale;
};

export function Character({
  parts,
  size = 160,
  silhouette = false,
  crown = false,
  animateParts = false,
  bounce,
  className,
  title,
  locale = "ko",
}: CharacterProps) {
  const { width, height } = CHARACTER_VIEWBOX;
  const layers = characterLayers(parts, { crown });
  return (
    <svg
      // bounce 값이 바뀌면 다시 마운트되어 애니메이션이 처음부터 돈다
      key={bounce ? String(bounce) : undefined}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${width} ${height}`}
      width={size}
      height={(size * height) / width}
      className={[
        styles.svg,
        silhouette ? styles.silhouette : "",
        bounce ? styles.done : "",
        className ?? "",
      ].join(" ")}
      role="img"
      aria-label={title ?? DEFAULT_LABEL[locale]}
    >
      {layers.map((src) => (
        // 파츠가 바뀌면 key가 바뀌어 pop 연출이 다시 돈다
        <g key={src} className={animateParts && !src.endsWith("base_blob.png") ? styles.pop : undefined}>
          <image href={src} width={PNG.width} height={PNG.height} />
        </g>
      ))}
      {crown && <Crown />}
    </svg>
  );
}

/** 이장님 왕관 (머리 위) */
function Crown() {
  return (
    <g transform="translate(150 60)">
      <path
        d="M-24 18 L-28 -8 L-13 4 L0 -14 L13 4 L28 -8 L24 18 Z"
        fill="#F7C948"
        stroke="#C99A2E"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <circle cx={0} cy={9} r={4} fill="#E8706B" />
      <circle cx={-14} cy={11} r={3} fill="#7FB8E6" />
      <circle cx={14} cy={11} r={3} fill="#7FB8E6" />
    </g>
  );
}
