/**
 * 마을 배치 (담당: B). 좌표는 마을 그림(300 x 440) 기준 %.
 * 집 자리는 Q18 친밀감 구역으로 정하고, 구역이 차면 가까운 구역부터 넘친다.
 */
import { type HouseZone, houseZone } from "@/lib/character/parts";
import type { Resident } from "@/lib/types";

export const SCENE = { width: 300, height: 440 } as const;

export type Spot = { x: number; y: number };

const pct = (x: number, y: number): Spot => ({
  x: (x / SCENE.width) * 100,
  y: (y / SCENE.height) * 100,
});

/** 이장님 집: 광장 한가운데 */
export const MAYOR_SPOT = pct(150, 205);

export const ZONE_SPOTS: Record<HouseZone, Spot[]> = {
  plaza: [pct(78, 182), pct(222, 182), pct(82, 262), pct(218, 262)],
  hill: [pct(62, 58), pct(150, 40), pct(238, 58)],
  alley: [pct(50, 330), pct(118, 352), pct(186, 352), pct(252, 330)],
  edge: [pct(44, 128), pct(256, 128), pct(48, 410), pct(252, 410)],
};

/** 구역이 찼을 때 넘칠 순서 */
const OVERFLOW: Record<HouseZone, HouseZone[]> = {
  plaza: ["plaza", "alley", "hill", "edge"],
  alley: ["alley", "plaza", "edge", "hill"],
  hill: ["hill", "edge", "plaza", "alley"],
  edge: ["edge", "hill", "alley", "plaza"],
};

export type Placed = { resident: Resident; home: Spot; hasHouse: boolean };

/** 입주 순서대로 집을 배정한다. 집이 모자라면 집 없이 광장 근처를 산책한다. */
export function placeResidents(residents: Resident[]): { placed: Placed[]; emptyLots: Spot[] } {
  const free: Record<HouseZone, Spot[]> = {
    plaza: [...ZONE_SPOTS.plaza],
    hill: [...ZONE_SPOTS.hill],
    alley: [...ZONE_SPOTS.alley],
    edge: [...ZONE_SPOTS.edge],
  };
  const placed = residents.map((resident, i): Placed => {
    for (const zone of OVERFLOW[houseZone(resident.closeness)]) {
      const spot = free[zone].shift();
      if (spot) return { resident, home: spot, hasHouse: true };
    }
    const r = seeded(resident.id);
    return {
      resident,
      home: { x: 25 + r() * 50, y: 30 + ((i * 17) % 50) },
      hasHouse: false,
    };
  });
  return { placed, emptyLots: Object.values(free).flat() };
}

/** id로 정해지는 난수 (같은 주민은 늘 같은 산책 경로) */
export function seeded(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

/** Q6 단톡 스타일 → 말풍선 확률 (2초마다 한 번 뽑을 때) */
export function chatChance(chatStyle: string, hour: number): number {
  const night = hour >= 22 || hour < 5;
  switch (chatStyle) {
    case "mood_maker":
      return 0.35;
    case "reactor":
      return 0.28;
    case "infobot":
      return 0.18;
    case "lurker":
      return 0.03; // 읽고 답 안 함 → 거의 말 안 함
    case "night_owl":
      return night ? 0.3 : 0; // 새벽에만 등장 → 밤에만 말함
    default:
      return 0.15;
  }
}
