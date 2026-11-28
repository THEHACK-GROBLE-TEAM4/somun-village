/** 마을 배경과 건물 그림 (담당: B). 오리지널 그림이다. */
import type { MayorHouseState } from "@/lib/types";
import { SCENE } from "./layout";

const LINE = "#5A3E2B";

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
      <rect width={width} height={height} fill="#BFE3A0" />
      {/* 언덕 */}
      <ellipse cx={150} cy={30} rx={210} ry={95} fill="#A9D68B" />
      <ellipse cx={150} cy={18} rx={170} ry={62} fill="#9CCD7E" />
      {/* 길 */}
      <g stroke="#EBD9B0" strokeWidth={26} strokeLinecap="round" fill="none">
        <path d="M150 205 L150 90" />
        <path d="M150 205 Q150 300 150 440" />
        <path d="M150 300 Q80 310 20 330" />
        <path d="M150 300 Q220 310 290 330" />
      </g>
      {/* 광장 */}
      <circle cx={150} cy={210} r={72} fill="#EBD9B0" />
      <circle cx={150} cy={210} r={72} fill="none" stroke="#DCC79A" strokeWidth={3} strokeDasharray="2 8" />
      {/* 연못 */}
      <ellipse cx={262} cy={250} rx={30} ry={18} fill="#8FD0EE" stroke="#79BBDA" strokeWidth={3} />
      {/* 나무 */}
      {[
        [20, 60],
        [282, 70],
        [16, 230],
        [286, 300],
        [100, 418],
        [200, 424],
        [10, 300],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x - 3} y={y} width={6} height={12} fill="#9B6B43" />
          <circle cx={x} cy={y - 4} r={13} fill="#6DB56D" stroke="#4E9150" strokeWidth={2.5} />
        </g>
      ))}
      {/* 꽃 */}
      {[
        [110, 70, "#FF9EB5"],
        [196, 76, "#FFD45C"],
        [60, 180, "#FFFFFF"],
        [236, 190, "#FF9EB5"],
        [92, 300, "#FFD45C"],
        [214, 296, "#FFFFFF"],
        [30, 370, "#FF9EB5"],
        [276, 380, "#FFD45C"],
      ].map(([x, y, c]) => (
        <g key={`${x}-${y}`} fill={c as string}>
          <circle cx={x as number} cy={y as number} r={2.6} />
          <circle cx={(x as number) + 6} cy={(y as number) + 3} r={2.2} />
        </g>
      ))}
    </svg>
  );
}

const ROOFS = ["#E86A5C", "#6C8EBF", "#F2B04A", "#8DBF6C", "#B98AD9", "#F28AA8"];

/** 주민 집. empty면 점선으로 비어 있는 땅 */
export function House({ color = 0, empty = false, size = 54 }: { color?: number; empty?: boolean; size?: number }) {
  if (empty) {
    return (
      <svg viewBox="0 0 60 52" width={size} height={(size * 52) / 60} aria-hidden>
        <path
          d="M8 24 L30 6 L52 24 L52 48 L8 48 Z"
          fill="#FFFFFF55"
          stroke="#FFFFFFAA"
          strokeWidth={2.5}
          strokeDasharray="4 4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  const roof = ROOFS[color % ROOFS.length];
  return (
    <svg viewBox="0 0 60 52" width={size} height={(size * 52) / 60} aria-hidden>
      <g stroke={LINE} strokeWidth={2.5} strokeLinejoin="round">
        <rect x={11} y={22} width={38} height={27} rx={2} fill="#FFF6E5" />
        <path d="M4 25 L30 4 L56 25 Z" fill={roof} />
        <rect x={25} y={33} width={10} height={16} rx={2} fill="#B07A4A" />
        <rect x={14} y={29} width={8} height={8} rx={1.5} fill="#BFE4F5" />
        <rect x={38} y={29} width={8} height={8} rx={1.5} fill="#BFE4F5" />
      </g>
    </svg>
  );
}

/** 이장님 집: 평소 / 공사 중 / 완공 */
export function MayorHouse({ state, size = 92 }: { state: MayorHouseState; size?: number }) {
  return (
    <svg viewBox="0 0 100 92" width={size} height={(size * 92) / 100} aria-hidden>
      <g stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        {state === "done" ? (
          <>
            <rect x={14} y={38} width={72} height={48} rx={3} fill="#FFF1D6" />
            <path d="M6 42 L50 8 L94 42 Z" fill="#C9483C" />
            <rect x={42} y={58} width={16} height={28} rx={3} fill="#9B6B43" />
            <rect x={20} y={50} width={14} height={12} rx={2} fill="#FFE27A" />
            <rect x={66} y={50} width={14} height={12} rx={2} fill="#FFE27A" />
            <path d="M40 22 L44 12 L50 18 L56 12 L60 22 Z" fill="#F7C948" strokeWidth={2.5} />
          </>
        ) : (
          <>
            <rect x={14} y={38} width={72} height={48} rx={3} fill={state === "building" ? "#F3E6CF" : "#FFF6E5"} />
            <path d="M6 42 L50 8 L94 42 Z" fill={state === "building" ? "#D9C9AE" : "#B9A58A"} />
            <rect x={42} y={58} width={16} height={28} rx={3} fill="#B07A4A" />
            <rect x={20} y={50} width={14} height={12} rx={2} fill="#BFE4F5" />
            <rect x={66} y={50} width={14} height={12} rx={2} fill="#BFE4F5" />
            {state === "building" && (
              <g strokeWidth={2.5}>
                {/* 비계 */}
                <path d="M8 88 L8 30 M92 88 L92 30 M8 46 L92 46 M8 66 L92 66" stroke="#A0703D" fill="none" />
                <path d="M8 66 L30 46 M70 46 L92 66" stroke="#A0703D" fill="none" />
                {/* 공사 중 표지 */}
                <rect x={30} y={70} width={40} height={16} rx={3} fill="#FFD43B" />
                <path d="M33 86 L33 92 M67 86 L67 92" />
              </g>
            )}
          </>
        )}
      </g>
      {state === "building" && (
        <text x={50} y={82} textAnchor="middle" fontSize={9} fontWeight={800} fill={LINE}>
          공사 중
        </text>
      )}
    </svg>
  );
}

/** "주민 모집 중" 나무 팻말 */
export function RecruitSign() {
  return (
    <svg viewBox="0 0 120 70" width={120} height={70} aria-hidden>
      <g stroke={LINE} strokeWidth={3} strokeLinejoin="round">
        <path d="M30 40 L30 68 M90 40 L90 68" />
        <rect x={6} y={6} width={108} height={38} rx={6} fill="#E7B877" />
      </g>
      <text x={60} y={31} textAnchor="middle" fontSize={15} fontWeight={800} fill={LINE}>
        주민 모집 중
      </text>
    </svg>
  );
}
