/**
 * 마을 배경과 건물 그림 (담당: B). 오리지널 그림이다.
 *
 * 그림은 tools/village-parts 에서 캐릭터 파츠와 같은 조명·재질(three.js)로 렌더링한 파일(public/village)이다.
 *  - ground.webp: 위에서 내려다본 바닥 (마을 좌표 300 x 440 그대로)
 *  - 겨울(lib/season.ts)에는 같은 이름 뒤 _winter 가 붙은 눈 덮인 그림을 쓴다 (villageImage)
 *  - 집·이장님 집·나무·팻말: 살짝 위에서 본 투명 PNG. 앞쪽 바닥이 그림 세로 85% 자리에 오게 그려서
 *    마을 화면의 translate(-50%, -85%) 배치와 맞는다.
 *
 * 모두 SVG의 <image>라서 스토리 이미지(SVG) 안에도 그대로 넣을 수 있다.
 * 그림 안 글(공사 중, 주민 모집 중)은 화면 언어로 쓴다. 스토리 이미지는 따로 그려서(createRoot) 언어 정보가 없으니 locale 을 넘긴다.
 */
import { useLocale } from "@/lib/i18n/context";
import type { Locale } from "@/lib/i18n/locale";
import { villageText } from "@/lib/i18n/messages/village";
import { villageImage, WINTER } from "@/lib/season";
import type { MayorHouseState } from "@/lib/types";
import { SCENE } from "./layout";

const LABEL = "#5A3E2B";

/** 배경 나무: [x, y, 종류]. (x, y + 12)가 밑동 자리 */
const TREES: [number, number, "round" | "pine"][] = [
  [20, 60, "round"],
  [282, 70, "pine"],
  [16, 230, "pine"],
  [286, 300, "round"],
  [100, 418, "round"],
  [200, 424, "pine"],
  [10, 300, "round"],
];
/** 나무 PNG에서 밑동이 있는 세로 비율 (tools/village-parts 의 meta.json treeBaseAt) */
const TREE_BASE_AT = 0.88;
const TREE_W = 36;
const TREE_H = TREE_W * 1.2;

/** 기본은 부모를 꽉 채운다. 스토리 이미지 안에 넣을 때는 x·y·width·height를 넘긴다. */
export function SceneBackground(props: React.SVGProps<SVGSVGElement>) {
  const { width, height } = SCENE;
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
      aria-hidden
      {...props}
    >
      <rect width={width} height={height} fill={WINTER ? "#EEF4FA" : "#C3E6A4"} />
      <image href={villageImage("ground", "webp")} width={width} height={height} preserveAspectRatio="none" />
      {TREES.map(([x, y, kind]) => (
        <image
          key={`${x}-${y}`}
          href={villageImage(`tree_${kind}`)}
          x={x - TREE_W / 2}
          y={y + 12 - TREE_BASE_AT * TREE_H}
          width={TREE_W}
          height={TREE_H}
        />
      ))}
    </svg>
  );
}

/** 지붕 색 가짓수 (house_0 ~ house_5.png) */
const HOUSE_COLORS = 6;

/** 주민 집. empty면 줄을 쳐 둔 빈 집터 */
export function House({ color = 0, empty = false, size = 54 }: { color?: number; empty?: boolean; size?: number }) {
  const file = empty ? "house_empty" : `house_${color % HOUSE_COLORS}`;
  return (
    <svg viewBox="0 0 60 52" width={size} height={(size * 52) / 60} aria-hidden>
      <image href={villageImage(file)} width={60} height={52} />
    </svg>
  );
}

/** 이장님 집: 평소 / 공사 중 / 완공 */
export function MayorHouse({ state, size = 92, locale }: { state: MayorHouseState; size?: number; locale?: Locale }) {
  const current = useLocale();
  const loc = locale ?? current;
  return (
    <svg viewBox="0 0 100 92" width={size} height={(size * 92) / 100} aria-hidden>
      <image href={villageImage(`mayor_${state}`)} width={100} height={92} />
      {state === "building" && (
        // 노란 공사 표지판 위 (meta.json mayorBuildingLabel: 0.5, 0.747).
        <text x={50} y={92 * 0.747 + 3} textAnchor="middle" fontSize={8} fontWeight={800} fill={LABEL}>
          {villageText[loc].buildingSign}
        </text>
      )}
    </svg>
  );
}

/** "주민 모집 중" 나무 팻말 */
export function RecruitSign({ locale }: { locale?: Locale } = {}) {
  const current = useLocale();
  const loc = locale ?? current;
  const label = villageText[loc].recruitSign;
  return (
    <svg viewBox="0 0 120 70" width={120} height={70} aria-hidden>
      <image href={villageImage("sign")} width={120} height={70} />
      {/* 팻말 판 가운데 (meta.json signLabel: 0.5, 0.279). */}
      <text x={60} y={70 * 0.279 + 5} textAnchor="middle" fontSize={14} fontWeight={800} fill={LABEL}>
        {label}
      </text>
    </svg>
  );
}
