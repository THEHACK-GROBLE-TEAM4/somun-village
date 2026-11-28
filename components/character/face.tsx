/** 눈(Q1)과 표정(Q11). 눈 중심 (76,108)·(124,108), 입 (100,132). */
import type { Palette } from "./palette";

type P = { pal: Palette };

const MIRROR = "translate(200 0) scale(-1 1)";

/** 왼쪽 눈 하나를 그리는 함수를 받아 양쪽 눈으로 만든다 (오른쪽은 좌우 반전) */
function Pair({ children }: { children: React.ReactNode }) {
  return (
    <>
      <g>{children}</g>
      <g transform={MIRROR}>{children}</g>
    </>
  );
}

const EYES: Record<string, (p: P) => React.ReactNode> = {
  round: ({ pal }) => (
    <Pair>
      <circle cx={76} cy={108} r={8} fill={pal.line} />
      <circle cx={79} cy={105} r={2.8} fill="#fff" />
    </Pair>
  ),
  sharp: ({ pal }) => (
    <Pair>
      <path d="M64 112 Q74 99 89 103 Q82 115 64 112 Z" fill={pal.line} />
      <circle cx={80} cy={106} r={2.2} fill="#fff" />
    </Pair>
  ),
  sparkle: ({ pal }) => (
    <Pair>
      <circle cx={76} cy={107} r={10.5} fill={pal.line} />
      <circle cx={79.5} cy={103} r={3.6} fill="#fff" />
      <circle cx={72.5} cy={111} r={1.8} fill="#fff" />
    </Pair>
  ),
  smile: ({ pal }) => (
    <Pair>
      <path
        d="M67 111 Q76 99 85 111"
        fill="none"
        stroke={pal.line}
        strokeWidth={4.5}
        strokeLinecap="round"
      />
    </Pair>
  ),
  dot: ({ pal }) => (
    <Pair>
      <circle cx={76} cy={108} r={4.5} fill={pal.line} />
    </Pair>
  ),
};

function Cheeks({ opacity }: { opacity: number }) {
  return (
    <g fill="#F58C9B" opacity={opacity}>
      <ellipse cx={62} cy={128} rx={9} ry={5.5} />
      <ellipse cx={138} cy={128} rx={9} ry={5.5} />
    </g>
  );
}

const MOUTH = "#7A3B3B";

const EXPRESSIONS: Record<string, (p: P) => React.ReactNode> = {
  // 항상 높음 → 활짝 웃는 입
  grin: ({ pal }) => (
    <>
      <Cheeks opacity={0.6} />
      <path
        d="M88 129 Q100 147 112 129 Z"
        fill={MOUTH}
        stroke={pal.line}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path d="M94 137 Q100 133 106 137 Q100 143 94 137 Z" fill="#F08A8A" />
    </>
  ),
  // 친한 사람 앞에서만 폭발 → 수줍은 볼
  shy: ({ pal }) => (
    <>
      <Cheeks opacity={0.9} />
      <g stroke="#E06C7C" strokeWidth={1.8} strokeLinecap="round">
        <path d="M57 126 L55 131" />
        <path d="M62 126 L60 131" />
        <path d="M67 126 L65 131" />
        <path d="M133 126 L131 131" />
        <path d="M138 126 L136 131" />
        <path d="M143 126 L141 131" />
      </g>
      <path
        d="M92 131 Q96 136 100 131 Q104 136 108 131"
        fill="none"
        stroke={pal.line}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </>
  ),
  // 밤에만 높음 → 졸린 눈 (눈 위에 눈꺼풀을 덮는다)
  sleepy: ({ pal }) => (
    <>
      <Cheeks opacity={0.4} />
      <Pair>
        <path d="M62 109 A14 13 0 0 1 90 109 Z" fill={pal.base} />
        <path
          d="M63 109 Q76 113 89 109"
          fill="none"
          stroke={pal.line}
          strokeWidth={3.5}
          strokeLinecap="round"
        />
      </Pair>
      <ellipse cx={100} cy={134} rx={4} ry={5} fill={MOUTH} />
      <text
        x={160}
        y={74}
        fontSize={16}
        fontWeight={700}
        fill={pal.line}
        opacity={0.7}
        fontFamily="sans-serif"
      >
        z
      </text>
      <text
        x={170}
        y={60}
        fontSize={11}
        fontWeight={700}
        fill={pal.line}
        opacity={0.5}
        fontFamily="sans-serif"
      >
        z
      </text>
    </>
  ),
  // 늘 잔잔함 → 잔잔한 미소
  calm: ({ pal }) => (
    <>
      <Cheeks opacity={0.45} />
      <path
        d="M92 131 Q100 137 108 131"
        fill="none"
        stroke={pal.line}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </>
  ),
};

/** 표정이 정해지지 않았을 때의 기본 입 */
function DefaultMouth({ pal }: P) {
  return (
    <path
      d="M95 132 Q100 135 105 132"
      fill="none"
      stroke={pal.line}
      strokeWidth={3}
      strokeLinecap="round"
    />
  );
}

export function Eyes({ id, pal }: { id: string } & P) {
  const Draw = EYES[id];
  return Draw ? <Draw pal={pal} /> : null;
}

export function Expression({ id, pal }: { id: string } & P) {
  const Draw = EXPRESSIONS[id] ?? DefaultMouth;
  return <Draw pal={pal} />;
}

export const EYE_IDS = Object.keys(EYES);
export const EXPRESSION_IDS = Object.keys(EXPRESSIONS);
