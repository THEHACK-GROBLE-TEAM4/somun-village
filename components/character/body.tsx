/**
 * 몸 파츠. 좌표는 캐릭터 그룹 기준(가로 200, 머리 중심 100,108 / 몸 중심 100,188).
 * 눈 (76,108)·(124,108), 코 (100,121), 입 (100,132), 볼 (64,128)·(136,128), 오른손 (141,194)에 맞춰 그린다.
 * 동물마다 다른 것은 꼬리(몸 뒤), 귀(머리 뒤), 얼굴 무늬·코뿐이고 몸통과 머리 틀은 같다.
 * 그래서 눈·표정·모자·음료가 어느 동물에도 같은 자리에 맞는다.
 */
import type { Palette } from "./palette";

type P = { pal: Palette };
type Draw = (p: P) => React.ReactNode;

const MIRROR = "translate(200 0) scale(-1 1)";

/** 왼쪽 것을 그리면 오른쪽은 좌우 반전으로 */
function Pair({ children }: { children: React.ReactNode }) {
  return (
    <>
      <g>{children}</g>
      <g transform={MIRROR}>{children}</g>
    </>
  );
}

/** 모든 동물 공통: 발, 몸통, 배, 왼팔 */
function Torso({ pal }: P) {
  return (
    <>
      <ellipse cx={80} cy={222} rx={15} ry={9} fill={pal.base} />
      <ellipse cx={120} cy={222} rx={15} ry={9} fill={pal.base} />
      <ellipse cx={100} cy={188} rx={40} ry={36} fill={pal.base} />
      <ellipse cx={100} cy={196} rx={24} ry={22} fill={pal.light} stroke="none" />
      <ellipse cx={62} cy={186} rx={11} ry={15} fill={pal.base} transform="rotate(20 62 186)" />
    </>
  );
}

function Head({ pal }: P) {
  return <ellipse cx={100} cy={108} rx={62} ry={52} fill={pal.base} />;
}

/** 둥근 코 */
function Nose({ fill, rx = 6, ry = 4.5 }: { fill: string; rx?: number; ry?: number }) {
  return <ellipse cx={100} cy={121} rx={rx} ry={ry} fill={fill} strokeWidth={2.5} />;
}

type Animal = {
  /** 몸 뒤 (꼬리) */
  back?: Draw;
  /** 머리 뒤 (세운 귀) */
  earsBehind?: Draw;
  /** 머리 위에 겹치는 것 (늘어진 귀, 얼굴 무늬, 코) */
  face?: Draw;
};

const ANIMALS: Record<string, Animal> = {
  cat: {
    back: ({ pal }) => (
      <g fill="none">
        <path d="M74 206 Q28 206 38 158" stroke={pal.line} strokeWidth={19} />
        <path d="M74 206 Q28 206 38 158" stroke={pal.base} strokeWidth={11} />
        <path d="M37 168 L38 158" stroke={pal.accent} strokeWidth={11} />
      </g>
    ),
    earsBehind: ({ pal }) => (
      <Pair>
        <path d="M50 92 L54 34 L94 66 Z" fill={pal.base} />
        <path d="M60 80 L61 50 L82 66 Z" fill={pal.inner} stroke="none" />
      </Pair>
    ),
    face: ({ pal }) => (
      <>
        <g stroke={pal.accent} strokeWidth={4.5}>
          <path d="M100 60 L100 74" />
          <path d="M87 63 L89 73" />
          <path d="M113 63 L111 73" />
        </g>
        <ellipse cx={100} cy={128} rx={20} ry={12} fill={pal.light} stroke="none" />
        <path d="M95 119 L105 119 L100 125 Z" fill={pal.inner} strokeWidth={2.5} />
        <g strokeWidth={2.5}>
          <Pair>
            <path d="M58 120 L40 116" />
            <path d="M58 128 L40 130" />
          </Pair>
        </g>
      </>
    ),
  },

  dog: {
    back: ({ pal }) => (
      <g fill="none">
        <path d="M68 200 Q44 196 40 172" stroke={pal.line} strokeWidth={17} />
        <path d="M68 200 Q44 196 40 172" stroke={pal.base} strokeWidth={9} />
      </g>
    ),
    face: ({ pal }) => (
      <>
        {/* 한쪽 눈 얼룩 */}
        <ellipse cx={126} cy={104} rx={17} ry={15} fill={pal.accent} stroke="none" opacity={0.45} />
        <ellipse cx={100} cy={127} rx={22} ry={14} fill={pal.light} stroke="none" />
        <Nose fill={pal.line} rx={7} ry={5} />
        {/* 늘어진 귀 */}
        <Pair>
          <path d="M58 64 Q30 66 30 104 Q30 132 46 130 Q58 128 60 100 Q62 80 70 66 Z" fill={pal.accent} />
        </Pair>
      </>
    ),
  },

  quokka: {
    back: ({ pal }) => (
      <g fill="none">
        <path d="M66 212 Q50 214 46 204" stroke={pal.line} strokeWidth={15} />
        <path d="M66 212 Q50 214 46 204" stroke={pal.base} strokeWidth={7} />
      </g>
    ),
    earsBehind: ({ pal }) => (
      <Pair>
        <circle cx={54} cy={66} r={15} fill={pal.base} />
        <circle cx={55} cy={67} r={8} fill={pal.inner} stroke="none" />
      </Pair>
    ),
    face: ({ pal }) => (
      <>
        {/* 통통한 볼과 입가 */}
        <Pair>
          <ellipse cx={70} cy={128} rx={20} ry={14} fill={pal.light} stroke="none" />
        </Pair>
        <ellipse cx={100} cy={128} rx={18} ry={13} fill={pal.light} stroke="none" />
        <Nose fill={pal.line} rx={6} ry={4.5} />
      </>
    ),
  },

  fox: {
    back: ({ pal }) => (
      <g strokeWidth={4}>
        <path d="M72 208 Q16 214 20 162 Q22 134 46 128 Q38 166 76 190 Z" fill={pal.base} />
        <path d="M30 138 Q38 130 46 128 Q40 146 42 158 Q30 156 24 150 Q26 142 30 138 Z" fill={pal.light} />
      </g>
    ),
    earsBehind: ({ pal }) => (
      <Pair>
        <path d="M48 96 L46 24 L94 64 Z" fill={pal.base} />
        <path d="M58 84 L56 42 L82 64 Z" fill={pal.light} stroke="none" />
        <path d="M46 24 L47 46 L62 36 Z" fill={pal.inner} />
      </Pair>
    ),
    face: ({ pal }) => (
      <>
        {/* 흰 볼 */}
        <path
          d="M40 112 Q46 150 100 142 Q154 150 160 112 Q140 128 120 124 Q100 116 80 124 Q60 128 40 112 Z"
          fill={pal.light}
          stroke="none"
        />
        <Nose fill={pal.line} rx={5.5} ry={4} />
      </>
    ),
  },

  bear: {
    back: ({ pal }) => <circle cx={66} cy={212} r={8} fill={pal.base} strokeWidth={4} />,
    earsBehind: ({ pal }) => (
      <Pair>
        <circle cx={52} cy={66} r={17} fill={pal.base} />
        <circle cx={53} cy={67} r={9} fill={pal.inner} stroke="none" />
      </Pair>
    ),
    face: ({ pal }) => (
      <>
        <ellipse cx={100} cy={126} rx={23} ry={16} fill={pal.light} strokeWidth={3} />
        <Nose fill={pal.line} rx={7.5} ry={5} />
      </>
    ),
  },

  sloth: {
    face: ({ pal }) => (
      <>
        {/* 머리털 */}
        <g fill="none" stroke={pal.accent} strokeWidth={4}>
          <path d="M92 60 Q96 50 100 60" />
          <path d="M100 60 Q104 50 108 60" />
        </g>
        {/* 밝은 얼굴과 눈가 무늬 */}
        <ellipse cx={100} cy={114} rx={48} ry={36} fill={pal.light} stroke="none" />
        <Pair>
          <path d="M62 102 Q76 96 90 104 Q88 118 76 120 Q64 118 62 102 Z" fill={pal.inner} stroke="none" />
        </Pair>
        <Nose fill={pal.line} rx={7} ry={5} />
      </>
    ),
  },
};

/** 아직 몸이 정해지지 않은 상태: 귀 없는 동글동글한 몸 */
const NONE: Animal = {};

/** 오른손: 음료 위에 겹쳐 그려서 컵을 쥔 것처럼 보이게 한다 */
export function RightHand({ pal }: P) {
  return (
    <g stroke={pal.line} strokeWidth={4} strokeLinejoin="round">
      <ellipse cx={136} cy={188} rx={11} ry={15} fill={pal.base} transform="rotate(-35 136 188)" />
    </g>
  );
}

type BodyParts = { Back: Draw; Front: Draw };

function build(animal: Animal): BodyParts {
  function Back({ pal }: P) {
    if (!animal.back) return null;
    return (
      <g stroke={pal.line} strokeLinecap="round" strokeLinejoin="round">
        {animal.back({ pal })}
      </g>
    );
  }
  function Front({ pal }: P) {
    return (
      <g stroke={pal.line} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
        <Torso pal={pal} />
        {animal.earsBehind?.({ pal })}
        <Head pal={pal} />
        {animal.face?.({ pal })}
      </g>
    );
  }
  return { Back, Front };
}

export const BODIES: Record<string, BodyParts> = {
  none: build(NONE),
  ...Object.fromEntries(Object.entries(ANIMALS).map(([id, a]) => [id, build(a)])),
};

/** 그림이 완성된 몸 (확인용 페이지 표시용) */
export const BODY_READY = new Set(Object.keys(BODIES));

export function bodyFor(id: string): BodyParts {
  return BODIES[id] ?? BODIES.cat;
}
