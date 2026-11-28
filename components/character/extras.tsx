/**
 * 날씨(Q4, 머리 위), 음료(Q5, 오른손), 모자·소품(Q7), 왕관(이장님).
 * 날씨는 캐릭터 그룹 밖 맨 위 띠(y 0~52)에, 나머지는 캐릭터 좌표에 그린다.
 */
import { styles } from "./styles";
import { LINE } from "./palette";

const stroke = { stroke: LINE, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** 동그라미 여러 개를 합친 구름. 외곽선 → 채움 순서로 그려서 하나의 모양처럼 보이게 한다. */
function Cloud({ fill, outline, circles }: { fill: string; outline: string; circles: [number, number, number][] }) {
  return (
    <g>
      {circles.map(([cx, cy, r], i) => (
        <circle key={`o${i}`} cx={cx} cy={cy} r={r + 2.5} fill={outline} />
      ))}
      {circles.map(([cx, cy, r], i) => (
        <circle key={`f${i}`} cx={cx} cy={cy} r={r} fill={fill} />
      ))}
    </g>
  );
}

const WEATHER: Record<string, () => React.ReactNode> = {
  sun: () => (
    <g className={styles.spinSlow} style={{ transformOrigin: "100px 26px" }}>
      <g stroke="#F0A92A" strokeWidth={3.5} strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return (
            <path
              key={i}
              d={`M${100 + Math.cos(a) * 17} ${26 + Math.sin(a) * 17} L${100 + Math.cos(a) * 23} ${26 + Math.sin(a) * 23}`}
            />
          );
        })}
      </g>
      <circle cx={100} cy={26} r={12} fill="#FFCF4D" stroke="#F0A92A" strokeWidth={3} />
    </g>
  ),
  cloud: () => (
    <g className={styles.float}>
      <Cloud
        fill="#FFFFFF"
        outline="#A9B4BF"
        circles={[
          [84, 30, 11],
          [100, 22, 14],
          [117, 30, 11],
          [100, 33, 11],
        ]}
      />
    </g>
  ),
  rain: () => (
    <g>
      <g fill="#7FB8E6">
        {[86, 100, 114].map((x, i) => (
          <path
            key={x}
            className={styles.drop}
            style={{ animationDelay: `${i * 0.35}s` }}
            d={`M${x} 36 q-3 5 0 8 q3 -3 0 -8 Z`}
          />
        ))}
      </g>
      <Cloud
        fill="#CDD5DE"
        outline="#8F9BA8"
        circles={[
          [85, 24, 10],
          [100, 17, 13],
          [116, 24, 10],
          [100, 27, 10],
        ]}
      />
    </g>
  ),
  rainbow: () => (
    <g className={styles.float} fill="none" strokeLinecap="round">
      <path d="M72 44 A28 28 0 0 1 128 44" stroke="#FF8A80" strokeWidth={6} />
      <path d="M78 44 A22 22 0 0 1 122 44" stroke="#FFD166" strokeWidth={6} />
      <path d="M84 44 A16 16 0 0 1 116 44" stroke="#7FC8F8" strokeWidth={6} />
      <Cloud fill="#FFFFFF" outline="#A9B4BF" circles={[[70, 44, 6], [78, 46, 5]]} />
      <Cloud fill="#FFFFFF" outline="#A9B4BF" circles={[[130, 44, 6], [122, 46, 5]]} />
    </g>
  ),
  swirl: () => (
    <g className={styles.spin} style={{ transformOrigin: "100px 26px" }}>
      <path
        d="M100 26 a3 3 0 1 0 6 0 a7 7 0 1 0 -14 0 a11 11 0 1 0 22 0 a15 15 0 1 0 -30 0"
        fill="none"
        stroke="#7C8CA8"
        strokeWidth={4}
        strokeLinecap="round"
      />
    </g>
  ),
  mist: () => (
    <g className={styles.drift} fill="none" stroke="#B5C0CA" strokeWidth={4} strokeLinecap="round">
      <path d="M72 18 q7 -6 14 0 t14 0 t14 0 t14 0" />
      <path d="M64 30 q7 -6 14 0 t14 0 t14 0 t14 0 t14 0" opacity={0.8} />
      <path d="M76 42 q7 -6 14 0 t14 0 t14 0" opacity={0.6} />
    </g>
  ),
};

/** 컵 모양 (아래가 살짝 좁은 투명 컵) */
const CUP = "M138 168 L162 168 L159 207 L141 207 Z";

const DRINKS: Record<string, () => React.ReactNode> = {
  iced_coffee: () => (
    <g>
      <path d="M155 168 L162 146" stroke="#2E8B57" strokeWidth={4.5} strokeLinecap="round" />
      <path d={CUP} fill="#EEF7FB" {...stroke} />
      <path d="M139.6 182 L160.4 182 L159 207 L141 207 Z" fill="#6B4226" />
      <rect x={143} y={184} width={7} height={7} rx={1.5} fill="#fff" opacity={0.75} />
      <rect x={151} y={190} width={6} height={6} rx={1.5} fill="#fff" opacity={0.6} />
      <path d={CUP} fill="none" {...stroke} />
      <ellipse cx={150} cy={168} rx={14} ry={3.5} fill="#fff" {...stroke} />
    </g>
  ),
  strawberry_latte: () => (
    <g>
      <path d="M155 168 L162 146" stroke="#F28AA8" strokeWidth={4.5} strokeLinecap="round" />
      <path d={CUP} fill="#FFF4F6" {...stroke} />
      <path d="M140.3 188 L159.7 188 L159 207 L141 207 Z" fill="#F6A5B8" />
      <path d="M139.4 180 Q145 184 150 180 T160.6 180 L160 188 L140 188 Z" fill="#FFE1E8" />
      <path d={CUP} fill="none" {...stroke} />
      <ellipse cx={150} cy={168} rx={14} ry={3.5} fill="#fff" {...stroke} />
      <path d="M141 160 q-6 -2 -6 4 q0 6 6 9 q6 -3 6 -9 q0 -6 -6 -4 Z" fill="#E8454F" {...stroke} strokeWidth={2.5} />
      <path d="M138 159 l3 2 l3 -2" fill="none" stroke="#3E8E41" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  ),
  energy_can: () => (
    <g>
      <rect x={139} y={164} width={22} height={43} rx={5} fill="#3BB273" {...stroke} />
      <rect x={140.5} y={177} width={19} height={16} fill="#24323A" />
      <path d="M152 178 L146 186 L151 186 L148 193 L155 184 L150 184 Z" fill="#FFE04D" />
      <ellipse cx={150} cy={165} rx={11} ry={3} fill="#D7DEE3" {...stroke} strokeWidth={2.5} />
    </g>
  ),
  tea_cup: () => (
    <g>
      <g className={styles.steam} fill="none" stroke="#C5CDD3" strokeWidth={3} strokeLinecap="round">
        <path d="M144 172 q-4 -5 0 -10 t0 -10" />
        <path d="M154 172 q-4 -5 0 -10 t0 -10" />
      </g>
      <path d="M162 184 q11 0 11 9 q0 9 -11 9" fill="none" {...stroke} strokeWidth={4} />
      <rect x={136} y={176} width={27} height={31} rx={6} fill="#9CCB8F" {...stroke} />
      <ellipse cx={149.5} cy={178} rx={11.5} ry={3} fill="#D6EDB8" />
      <path d="M144 194 q5.5 -8 11 0 q-5.5 6 -11 0 Z" fill="#6FAE63" />
    </g>
  ),
  cola: () => (
    <g>
      <path d="M155 168 L161 146" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      <path d="M155 168 L161 146" stroke="#E2483D" strokeWidth={5} strokeLinecap="round" strokeDasharray="3 4" />
      <path d={CUP} fill="#E2483D" {...stroke} />
      <path d="M139.5 186 Q150 180 160.6 186 L160.3 192 Q150 186 139.9 192 Z" fill="#fff" />
      <g fill="#fff" opacity={0.7}>
        <circle cx={145} cy={176} r={1.6} />
        <circle cx={153} cy={174} r={1.2} />
        <circle cx={149} cy={200} r={1.4} />
      </g>
      <ellipse cx={150} cy={168} rx={14} ry={3.5} fill="#fff" {...stroke} />
    </g>
  ),
  water_bottle: () => (
    <g>
      <rect x={145.5} y={153} width={9} height={8} rx={2} fill="#4A90D9" {...stroke} strokeWidth={2.5} />
      <path
        d="M143 178 Q143 170 147 167 L147 161 L153 161 L153 167 Q157 170 157 178 L157 205 Q157 208 154 208 L146 208 Q143 208 143 205 Z"
        fill="#D9F0FC"
        {...stroke}
      />
      <rect x={143.5} y={186} width={13} height={9} fill="#7FB8E6" />
      <path d="M146 172 L146 182" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
    </g>
  ),
};

const ITEMS: Record<string, () => React.ReactNode> = {
  // 리더 → 선장 모자
  captain_hat: () => (
    <g>
      <path d="M68 64 Q68 34 100 32 Q132 34 132 64 Z" fill="#FFFFFF" {...stroke} strokeWidth={3.5} />
      <rect x={69} y={54} width={62} height={10} fill="#2F4A7A" />
      <ellipse cx={100} cy={65} rx={38} ry={6.5} fill="#2F4A7A" {...stroke} strokeWidth={3.5} />
      <circle cx={100} cy={44} r={5.5} fill="#F2C14E" {...stroke} strokeWidth={2} />
    </g>
  ),
  // 아이디어 뱅크 → 전구 머리핀
  bulb_pin: () => (
    <g transform="rotate(22 134 58)">
      <g stroke="#F5C542" strokeWidth={3} strokeLinecap="round" className={styles.blink}>
        <path d="M134 34 L134 28" />
        <path d="M120 40 L116 36" />
        <path d="M148 40 L152 36" />
      </g>
      <circle cx={134} cy={50} r={10} fill="#FFE27A" {...stroke} />
      <rect x={129} y={58} width={10} height={8} rx={2} fill="#B9C3CC" {...stroke} strokeWidth={2.5} />
      <path d="M131 49 q3 4 6 0" fill="none" stroke="#E0A21A" strokeWidth={2} strokeLinecap="round" />
    </g>
  ),
  // 마감 요정 → 모래시계 핀
  hourglass: () => (
    <g transform="rotate(-18 68 56)">
      <path d="M59 44 L77 44 L68 56 L77 68 L59 68 L68 56 Z" fill="#EAF6FB" {...stroke} strokeWidth={2.5} />
      <path d="M63 47 L73 47 L68 54 Z" fill="#F2C14E" />
      <path d="M68 60 L74 66 L62 66 Z" fill="#F2C14E" />
      <rect x={56} y={40} width={24} height={5} rx={2} fill="#A0703D" {...stroke} strokeWidth={2.5} />
      <rect x={56} y={67} width={24} height={5} rx={2} fill="#A0703D" {...stroke} strokeWidth={2.5} />
    </g>
  ),
  // 분위기 담당 → 고깔모자
  party_hat: () => (
    <g transform="rotate(-12 100 62)">
      <path d="M82 64 L100 14 L118 64 Z" fill="#7BC8F6" {...stroke} strokeWidth={3.5} />
      <g fill="#FFD45C">
        <circle cx={100} cy={36} r={3} />
        <circle cx={94} cy={52} r={3} />
        <circle cx={107} cy={50} r={3} />
      </g>
      <ellipse cx={100} cy={64} rx={19} ry={4.5} fill="#FF8FB1" {...stroke} strokeWidth={3} />
      <circle cx={100} cy={13} r={6.5} fill="#FF8FB1" {...stroke} strokeWidth={3} />
    </g>
  ),
  // 조용한 해결사 → 털모자
  beanie: () => (
    <g>
      <path d="M54 78 Q54 30 100 28 Q146 30 146 78 Z" fill="#6C8EBF" {...stroke} strokeWidth={3.5} />
      <g stroke="#55729E" strokeWidth={3} strokeLinecap="round">
        <path d="M80 40 L80 66" />
        <path d="M100 34 L100 66" />
        <path d="M120 40 L120 66" />
      </g>
      <rect x={51} y={66} width={98} height={16} rx={8} fill="#55729E" {...stroke} strokeWidth={3.5} />
      <circle cx={100} cy={25} r={9} fill="#FFF3E0" {...stroke} strokeWidth={3} />
    </g>
  ),
};

export function Weather({ id }: { id: string }) {
  const Draw = WEATHER[id];
  return Draw ? <Draw /> : null;
}

export function Drink({ id }: { id: string }) {
  const Draw = DRINKS[id];
  return Draw ? <Draw /> : null;
}

export function Item({ id }: { id: string }) {
  const Draw = ITEMS[id];
  return Draw ? <Draw /> : null;
}

/** 이장님 왕관. 모자가 있으면 그 위로 올린다. */
export function Crown({ item }: { item: string }) {
  const lift = item === "party_hat" ? -30 : item === "beanie" || item === "captain_hat" ? -14 : 0;
  return (
    <g transform={`translate(0 ${lift})`}>
      <path
        d="M80 44 L84 22 L93 34 L100 16 L107 34 L116 22 L120 44 Z"
        fill="#F7C948"
        stroke="#A8741A"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <circle cx={100} cy={36} r={3} fill="#E8454F" />
      <circle cx={88} cy={38} r={2.2} fill="#5BB6E8" />
      <circle cx={112} cy={38} r={2.2} fill="#5BB6E8" />
    </g>
  );
}

export const WEATHER_IDS = Object.keys(WEATHER);
export const DRINK_IDS = Object.keys(DRINKS);
export const ITEM_IDS = Object.keys(ITEMS);
