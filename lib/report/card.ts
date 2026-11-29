/**
 * 특별 캐릭터 카드에 들어갈 숫자: 첫인상 → 지금 일치, 성격 온도와 능력치.
 *
 * 문항별 응답 분포(Report.stats)만으로 계산하는 순수 함수라서,
 * 이 칸이 생기기 전에 저장된 리포트도 화면에서 같은 값으로 다시 계산할 수 있다.
 * node --test 에서도 불러오므로 경로 별칭(@/) 없이 가져온다.
 */
import type {
  Abilities,
  ImpressionShift,
  QuestionId,
  Report,
  SpecialCharacter,
} from "../types.ts";
import { ROLE } from "../survey/roles.ts";

type Stats = Report["stats"];

/**
 * 능력치마다 "이 답이면 몇 점(0~1)"인지. 표에 없는 문항·선택지는 계산에서 뺀다.
 * 선택지 id 기준이라 문구가 바뀌어도 그대로 쓴다. 문항이 바뀌면 여기만 고친다.
 */
export const ABILITY_WEIGHTS: Record<keyof Abilities, Partial<Record<QuestionId, Record<string, number>>>> = {
  /** 성격 온도: 0 = 차가움(눈송이), 1 = 따뜻함(해) */
  warmth: {
    q1: { chic: 0, gentle: 1, smart: 0.3, bright: 0.7, quirky: 0.5 },
    q2: { never: 0, three_months: 0.25, one_semester: 0.4, one_week: 0.75, instant: 1 },
    q4: { quiet: 0.25, warm: 1, funny: 0.6, clumsy: 0.6 },
    q5: { mood_maker: 0.8, reactor: 0.8, infobot: 0.4, ghost: 0, bungae: 0.6 },
    q6: { rarely: 0.8, direct: 0.4, bottle: 0.4, food: 0.6, explode: 0.1 },
    q7: { listen: 0.8, empathy: 1, solution: 0.3, angry_together: 0.7, laugh: 0.5 },
    q9: { looks: 0.3, kind: 1, lovely: 0.8, funny: 0.6, cool: 0.1 },
    q10: { kind: 1, smart: 0.3, funny: 0.5, charisma: 0.1, grit: 0.4 },
    q16: { brighter: 0.7, warmer: 1, stronger: 0.3, mature: 0.4, cooler: 0.1 },
  },
  /** 텐션 */
  energy: {
    q1: { chic: 0.2, gentle: 0.3, smart: 0.2, bright: 1, quirky: 0.8 },
    q4: { quiet: 0, warm: 0.4, funny: 0.8, clumsy: 0.6 },
    q5: { mood_maker: 1, reactor: 0.8, infobot: 0.4, ghost: 0, bungae: 1 },
    q8: { always_max: 1, close_only: 0.5, rising: 0.7, flat: 0, roller: 0.8 },
    q11: { leader: 0.9, survivor: 0.7, first_out: 0.3, zombie_friend: 0.8, napping: 0 },
    q13: { insider: 1, homebody: 0, homework: 0.4, treat: 0.7, police: 0.3 },
  },
  /** 웃음 */
  humor: {
    q1: { chic: 0, gentle: 0.2, smart: 0.1, bright: 0.6, quirky: 1 },
    q4: { quiet: 0, warm: 0.2, funny: 1, clumsy: 0.8 },
    q7: { listen: 0.1, empathy: 0.2, solution: 0, angry_together: 0.5, laugh: 1 },
    q9: { looks: 0.1, kind: 0.1, lovely: 0.4, funny: 1, cool: 0 },
    q10: { kind: 0, smart: 0, funny: 1, charisma: 0, grit: 0 },
    q11: { leader: 0.1, survivor: 0.2, first_out: 0.7, zombie_friend: 1, napping: 0.8 },
    q14: { hungry: 0.5, go_home: 0.4, can_do: 0.2, lol: 1, yare: 0.8 },
    q17: { role_model: 0, soulmate: 0.3, comedian: 1, vitamin: 0.5, pillar: 0.1 },
  },
  /** 갓생력 */
  grit: {
    q10: { kind: 0.2, smart: 0.6, funny: 0.1, charisma: 0.7, grit: 1 },
    q11: { leader: 0.9, survivor: 1, first_out: 0, zombie_friend: 0.4, napping: 0.1 },
    q12: { fashion: 0.4, mukbang: 0.2, workout: 0.9, variety: 0.3, godsaeng: 1 },
    q13: { insider: 0.5, homebody: 0, homework: 1, treat: 0.4, police: 0.3 },
    q14: { hungry: 0.2, go_home: 0, can_do: 1, lol: 0.3, yare: 0.5 },
    q15: { survive: 0.6, godsaeng: 1, chaos: 0.2, romance: 0.3, challenge: 0.9 },
    q16: { brighter: 0.4, warmer: 0.3, stronger: 1, mature: 0.7, cooler: 0.6 },
    q17: { role_model: 1, soulmate: 0.4, comedian: 0.2, vitamin: 0.5, pillar: 0.8 },
  },
};

/** 능력치 하나: 표에 있는 답들의 점수 평균 × 100. 계산할 답이 없으면 null */
function abilityScore(stats: Stats, weights: Partial<Record<QuestionId, Record<string, number>>>) {
  let sum = 0;
  let n = 0;
  for (const [questionId, table] of Object.entries(weights) as [QuestionId, Record<string, number>][]) {
    for (const [choiceId, count] of Object.entries(stats[questionId] ?? {})) {
      const w = table[choiceId];
      if (w === undefined || !count) continue;
      sum += w * count;
      n += count;
    }
  }
  return n > 0 ? Math.round((sum / n) * 100) : null;
}

/** 성격 온도·텐션·웃음·갓생력 (0~100). 하나라도 계산할 답이 없으면 null */
export function abilitiesFromStats(stats: Stats): Abilities | null {
  const out = {} as Abilities;
  for (const key of Object.keys(ABILITY_WEIGHTS) as (keyof Abilities)[]) {
    const score = abilityScore(stats, ABILITY_WEIGHTS[key]);
    if (score === null) return null;
    out[key] = score;
  }
  return out;
}

/** 분포에서 최다 답 (같은 수면 먼저 나온 답) */
function topOf(counts: Record<string, number> | undefined) {
  let choiceId: string | null = null;
  let count = 0;
  let answered = 0;
  for (const [id, n] of Object.entries(counts ?? {})) {
    answered += n;
    if (n > count) {
      choiceId = id;
      count = n;
    }
  }
  return choiceId ? { choiceId, count, answered } : null;
}

/** 첫인상(q1) → 지금(q4): 각 문항의 최다 답과 그 답을 고른 친구 수. 둘 다 없으면 null */
export function impressionFromStats(stats: Stats): ImpressionShift | null {
  const before = topOf(stats[ROLE.impression]);
  const after = topOf(stats[ROLE.now]);
  return before || after ? { before, after } : null;
}

/**
 * 카드에 넘길 특별 캐릭터. 예전 리포트처럼 카드 칸 값이 없으면 분포로 채운다.
 */
export function withCardStats(report: Pick<Report, "specialCharacter" | "stats">): SpecialCharacter {
  const sc = report.specialCharacter;
  return {
    ...sc,
    impression: sc.impression ?? impressionFromStats(report.stats),
    abilities: sc.abilities ?? abilitiesFromStats(report.stats),
  };
}

/** 성격 온도 구간 이름 */
export function warmthLabel(warmth: number): string {
  if (warmth < 25) return "얼음장";
  if (warmth < 45) return "시원한 편";
  if (warmth < 60) return "미지근";
  if (warmth < 80) return "따뜻한 편";
  return "난로";
}
