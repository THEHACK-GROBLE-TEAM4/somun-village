/**
 * 몸 파츠. 좌표는 캐릭터 그룹 기준(가로 200, 머리 중심 100,108 / 몸 중심 100,188).
 * 눈 (76,108)·(124,108), 입 (100,132), 볼 (64,128)·(136,128), 오른손 (141,194)에 맞춰 그린다.
 */
import type { Palette } from "./palette";

type P = { pal: Palette };

/** 아직 몸 모양이 정해지지 않은 상태: 귀 없는 동글동글한 몸 */
function NoneBack() {
  return null;
}
function NoneFront({ pal }: P) {
  return (
    <g stroke={pal.line} strokeWidth={4} strokeLinejoin="round">
      <ellipse cx={80} cy={222} rx={15} ry={9} fill={pal.base} />
      <ellipse cx={120} cy={222} rx={15} ry={9} fill={pal.base} />
      <ellipse cx={100} cy={188} rx={40} ry={36} fill={pal.base} />
      <ellipse cx={62} cy={186} rx={11} ry={15} fill={pal.base} transform="rotate(20 62 186)" />
      <ellipse cx={100} cy={108} rx={62} ry={52} fill={pal.base} />
    </g>
  );
}

function CatBack({ pal }: P) {
  // 꼬리 (몸 뒤)
  return (
    <g fill="none" strokeLinecap="round">
      <path d="M74 206 Q28 206 38 158" stroke={pal.line} strokeWidth={19} />
      <path d="M74 206 Q28 206 38 158" stroke={pal.base} strokeWidth={11} />
      <path d="M37 168 L38 158" stroke={pal.accent} strokeWidth={11} />
    </g>
  );
}

function CatFront({ pal }: P) {
  return (
    <g stroke={pal.line} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
      {/* 발 */}
      <ellipse cx={80} cy={222} rx={15} ry={9} fill={pal.base} />
      <ellipse cx={120} cy={222} rx={15} ry={9} fill={pal.base} />
      {/* 몸통과 배 */}
      <ellipse cx={100} cy={188} rx={40} ry={36} fill={pal.base} />
      <ellipse cx={100} cy={196} rx={24} ry={22} fill={pal.light} stroke="none" />
      {/* 왼팔 */}
      <ellipse cx={62} cy={186} rx={11} ry={15} fill={pal.base} transform="rotate(20 62 186)" />
      {/* 귀 (머리 뒤) */}
      <path d="M50 92 L54 34 L94 66 Z" fill={pal.base} />
      <path d="M150 92 L146 34 L106 66 Z" fill={pal.base} />
      <path d="M60 80 L61 50 L82 66 Z" fill={pal.inner} stroke="none" />
      <path d="M140 80 L139 50 L118 66 Z" fill={pal.inner} stroke="none" />
      {/* 머리 */}
      <ellipse cx={100} cy={108} rx={62} ry={52} fill={pal.base} />
      {/* 이마 줄무늬 */}
      <g stroke={pal.accent} strokeWidth={4.5}>
        <path d="M100 60 L100 74" />
        <path d="M87 63 L89 73" />
        <path d="M113 63 L111 73" />
      </g>
      {/* 입가 흰 털 */}
      <ellipse cx={100} cy={128} rx={20} ry={12} fill={pal.light} stroke="none" />
      {/* 코 */}
      <path d="M95 119 L105 119 L100 125 Z" fill={pal.inner} strokeWidth={2.5} />
      {/* 수염 */}
      <g strokeWidth={2.5}>
        <path d="M58 120 L40 116" />
        <path d="M58 128 L40 130" />
        <path d="M142 120 L160 116" />
        <path d="M142 128 L160 130" />
      </g>
    </g>
  );
}

/** 오른손: 음료 위에 겹쳐 그려서 컵을 쥔 것처럼 보이게 한다 */
export function RightHand({ pal }: P) {
  return (
    <g stroke={pal.line} strokeWidth={4} strokeLinejoin="round">
      <ellipse cx={136} cy={188} rx={11} ry={15} fill={pal.base} transform="rotate(-35 136 188)" />
    </g>
  );
}

type BodyParts = { Back: (p: P) => React.ReactNode; Front: (p: P) => React.ReactNode };

const CAT: BodyParts = { Back: CatBack, Front: CatFront };

/**
 * 몸 id → 그림. 지금은 고양이만 완성. 나머지 동물은 고양이 방향이 정해지면 그린다.
 * 그 전까지는 고양이 몸으로 대신한다 (BODY_READY로 구분).
 */
export const BODIES: Record<string, BodyParts> = {
  none: { Back: NoneBack, Front: NoneFront },
  cat: CAT,
};

export const BODY_READY = new Set(["none", "cat"]);

export function bodyFor(id: string): BodyParts {
  return BODIES[id] ?? CAT;
}
