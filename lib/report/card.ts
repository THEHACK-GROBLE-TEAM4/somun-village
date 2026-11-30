/**
 * 특별 캐릭터 카드에 들어갈 숫자: 첫인상 → 지금 일치, 성격 온도, 능력치.
 *
 * 문항별 응답 분포(Report.stats)만으로 계산하는 순수 함수라서,
 * 이 칸이 생기기 전에 저장된 리포트도 화면에서 같은 값으로 다시 계산할 수 있다.
 * node --test 에서도 불러오므로 경로 별칭(@/) 없이 가져온다.
 */
import type {
  Abilities,
  AbilityKey,
  ImpressionShift,
  QuestionId,
  Report,
  SpecialCharacter,
} from "../types.ts";
import type { Locale } from "../i18n/locale.ts";
import { ROLE } from "../survey/roles.ts";

type Stats = Report["stats"];
/** 문항 → 선택지 id → 점수(0~1). 표에 없는 선택지는 계산에서 뺀다 */
type WeightTable = Partial<Record<QuestionId, Record<string, number>>>;

/** 성격 온도 (모든 카드 공통): 0 = 차가움(눈송이), 1 = 따뜻함(해) */
export const WARMTH_WEIGHTS: WeightTable = {
  q1: { chic: 0, gentle: 1, smart: 0.3, bright: 0.7, quirky: 0.5 },
  q2: { never: 0, three_months: 0.25, one_semester: 0.4, one_week: 0.75, instant: 1 },
  // q4 quiet = "소악마 그 자체" (예전 "생각보다 조용함". id만 그대로)
  q4: { quiet: 0.35, warm: 1, funny: 0.6, clumsy: 0.6 },
  q5: { mood_maker: 0.8, reactor: 0.8, infobot: 0.4, ghost: 0, bungae: 0.6 },
  q6: { rarely: 0.8, direct: 0.4, bottle: 0.4, food: 0.6, explode: 0.1 },
  q7: { listen: 0.8, empathy: 1, solution: 0.3, angry_together: 0.7, laugh: 0.5 },
  q9: { looks: 0.3, kind: 1, lovely: 0.8, funny: 0.6, cool: 0.1 },
  q10: { kind: 1, smart: 0.3, funny: 0.5, charisma: 0.1, grit: 0.4 },
  q16: { brighter: 0.7, warmer: 1, stronger: 0.3, mature: 0.4, cooler: 0.1 },
};

/**
 * 능력치 후보. 카드에는 이 중 그 사람이 "평소보다" 두드러진 3개만 나온다 (pickAbilities).
 * 선택지 id 기준이라 문구가 바뀌어도 그대로 쓴다. 문항·선택지 id가 바뀌면 여기만 고친다.
 * 근거 문항이 너무 적으면 한두 명 답에 점수가 크게 흔들려서, 항목마다 ABILITY_MIN_QUESTIONS개 이상 둔다.
 */
export const ABILITY_WEIGHTS: Record<AbilityKey, WeightTable> = {
  energy: {
    q1: { chic: 0.2, gentle: 0.3, smart: 0.2, bright: 1, quirky: 0.8 },
    q4: { quiet: 0.7, warm: 0.4, funny: 0.8, clumsy: 0.6 },
    q5: { mood_maker: 1, reactor: 0.8, infobot: 0.4, ghost: 0, bungae: 1 },
    q8: { always_max: 1, close_only: 0.5, rising: 0.7, flat: 0, roller: 0.8 },
    q11: { leader: 0.9, survivor: 0.7, first_out: 0.3, zombie_friend: 0.8, napping: 0 },
    q13: { insider: 1, homebody: 0, homework: 0.4, treat: 0.7, police: 0.3 },
  },
  humor: {
    q1: { chic: 0, gentle: 0.2, smart: 0.1, bright: 0.6, quirky: 1 },
    q4: { quiet: 0.7, warm: 0.2, funny: 1, clumsy: 0.8 },
    q7: { listen: 0.1, empathy: 0.2, solution: 0, angry_together: 0.5, laugh: 1 },
    q9: { looks: 0.1, kind: 0.1, lovely: 0.4, funny: 1, cool: 0 },
    q10: { kind: 0, smart: 0, funny: 1, charisma: 0, grit: 0 },
    q11: { leader: 0.1, survivor: 0.2, first_out: 0.7, zombie_friend: 1, napping: 0.8 },
    q14: { hungry: 0.5, go_home: 0.4, can_do: 0.2, lol: 1, yare: 0.8 },
    q17: { role_model: 0, soulmate: 0.3, comedian: 1, vitamin: 0.5, pillar: 0.1 },
  },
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
  leader: {
    q5: { mood_maker: 0.6, reactor: 0.2, infobot: 0.6, ghost: 0, bungae: 0.8 },
    q7: { listen: 0.4, empathy: 0.3, solution: 1, angry_together: 0.3, laugh: 0.2 },
    q10: { kind: 0.1, smart: 0.5, funny: 0.1, charisma: 1, grit: 0.5 },
    q11: { leader: 1, survivor: 0.6, first_out: 0, zombie_friend: 0.2, napping: 0 },
    q13: { insider: 0.6, homebody: 0, homework: 0.7, treat: 0.5, police: 0.4 },
    q17: { role_model: 1, soulmate: 0.3, comedian: 0.1, vitamin: 0.4, pillar: 0.8 },
  },
  quirky: {
    q1: { chic: 0.2, gentle: 0.1, smart: 0.2, bright: 0.4, quirky: 1 },
    q8: { always_max: 0.5, close_only: 0.3, rising: 0.3, flat: 0.1, roller: 1 },
    q11: { leader: 0, survivor: 0.2, first_out: 0.5, zombie_friend: 1, napping: 0.8 },
    q13: { insider: 0.3, homebody: 0.4, homework: 0.1, treat: 0.5, police: 1 },
    q14: { hungry: 0.5, go_home: 0.3, can_do: 0.2, lol: 0.5, yare: 1 },
    q15: { survive: 0.3, godsaeng: 0.1, chaos: 1, romance: 0.5, challenge: 0.3 },
  },
  empathy: {
    q5: { mood_maker: 0.5, reactor: 1, infobot: 0.4, ghost: 0, bungae: 0.4 },
    q7: { listen: 0.9, empathy: 1, solution: 0.3, angry_together: 0.8, laugh: 0.3 },
    q9: { looks: 0.1, kind: 0.8, lovely: 0.5, funny: 0.3, cool: 0.1 },
    q10: { kind: 0.8, smart: 0.2, funny: 0.3, charisma: 0.1, grit: 0.2 },
    q17: { role_model: 0.3, soulmate: 1, comedian: 0.3, vitamin: 0.6, pillar: 0.9 },
  },
  homebody: {
    q5: { mood_maker: 0, reactor: 0.3, infobot: 0.4, ghost: 1, bungae: 0 },
    q11: { leader: 0, survivor: 0.3, first_out: 0.6, zombie_friend: 0.3, napping: 1 },
    q12: { fashion: 0.2, mukbang: 0.6, workout: 0, variety: 0.2, godsaeng: 0.3 },
    q13: { insider: 0, homebody: 1, homework: 0.4, treat: 0.1, police: 0.3 },
    q14: { hungry: 0.5, go_home: 1, can_do: 0.1, lol: 0.3, yare: 0.2 },
    q18: { challenge: 0, godsaeng: 0.3, rest: 1, love: 0.2, enjoy: 0.4 },
  },
};

/** 카드에 쓰는 이름 (언어별) */
export const ABILITY_LABELS: Record<Locale, Record<AbilityKey, string>> = {
  ko: {
    energy: "텐션",
    humor: "웃음",
    grit: "갓생력",
    leader: "리더십",
    quirky: "4차원",
    empathy: "공감력",
    homebody: "집콕력",
  },
  en: {
    energy: "Energy",
    humor: "Humor",
    grit: "Grind",
    leader: "Leadership",
    quirky: "Quirk",
    empathy: "Empathy",
    homebody: "Homebody",
  },
  ja: {
    energy: "テンション",
    humor: "笑い",
    grit: "意識高さ",
    leader: "リーダー力",
    quirky: "不思議ちゃん度",
    empathy: "共感力",
    homebody: "おうち力",
  },
};

/** 한국어 이름 (예전 코드 호환) */
export const ABILITY_LABEL: Record<AbilityKey, string> = ABILITY_LABELS.ko;

/** 카드에 보여 줄 능력치 수 */
export const ABILITY_SHOWN = 3;
/** 능력치 하나에 필요한 최소 근거 문항 수 */
export const ABILITY_MIN_QUESTIONS = 5;

const ABILITY_KEYS = Object.keys(ABILITY_WEIGHTS) as AbilityKey[];

/** 표에 있는 답들의 점수 평균 × 100 (0~100). 계산할 답이 없으면 null */
function scoreOf(stats: Stats, table: WeightTable): number | null {
  let sum = 0;
  let n = 0;
  for (const [questionId, weights] of Object.entries(table) as [QuestionId, Record<string, number>][]) {
    for (const [choiceId, count] of Object.entries(stats[questionId] ?? {})) {
      const w = weights[choiceId];
      if (w === undefined || !count) continue;
      sum += w * count;
      n += count;
    }
  }
  return n > 0 ? Math.round((sum / n) * 100) : null;
}

/**
 * 기준 점수: 친구들이 표에 있는 선택지를 고르게 골랐다고 칠 때의 점수 (0~100).
 * 원래 높게 나오기 쉬운 능력치가 늘 뽑히지 않도록, 이 기준보다 얼마나 높은지로 고른다.
 */
export function abilityBaseline(table: WeightTable): number {
  const means = Object.values(table).map((weights) => {
    const values = Object.values(weights ?? {});
    return values.reduce((s, v) => s + v, 0) / values.length;
  });
  return (means.reduce((s, v) => s + v, 0) / means.length) * 100;
}

const BASELINE = Object.fromEntries(
  ABILITY_KEYS.map((key) => [key, abilityBaseline(ABILITY_WEIGHTS[key])]),
) as Record<AbilityKey, number>;

/** 능력치 후보 전체 점수 (계산할 답이 없는 항목은 빠진다) */
export function allAbilityScores(stats: Stats): Partial<Record<AbilityKey, number>> {
  const out: Partial<Record<AbilityKey, number>> = {};
  for (const key of ABILITY_KEYS) {
    const score = scoreOf(stats, ABILITY_WEIGHTS[key]);
    if (score !== null) out[key] = score;
  }
  return out;
}

/**
 * 성격 온도 + 두드러진 능력치 3개.
 * 3개는 "점수 − 기준 점수"가 큰 순으로 고르고 (같으면 점수가 큰 순, 그다음 ABILITY_WEIGHTS 순서), 점수 순으로 보여 준다.
 * 온도도 능력치도 계산할 답이 없으면 null
 */
export function abilitiesFromStats(stats: Stats): Abilities | null {
  const warmth = scoreOf(stats, WARMTH_WEIGHTS);
  const scores = allAbilityScores(stats);
  const top = (Object.entries(scores) as [AbilityKey, number][])
    .map(([key, score]) => ({ key, score, lift: score - BASELINE[key] }))
    .sort(
      (a, b) =>
        b.lift - a.lift || b.score - a.score || ABILITY_KEYS.indexOf(a.key) - ABILITY_KEYS.indexOf(b.key),
    )
    .slice(0, ABILITY_SHOWN)
    // 고른 3개는 점수가 높은 순으로 보여 준다 (막대가 들쭉날쭉하지 않게)
    .sort((a, b) => b.score - a.score)
    .map(({ key, score }) => ({ key, score }));
  if (warmth === null && top.length === 0) return null;
  return { warmth: warmth ?? 50, top };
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
 * 카드에 넘길 특별 캐릭터.
 * 능력치는 저장하지 않고 늘 분포로 계산한다 (점수표가 바뀌어도 모든 리포트가 같은 기준으로 보이게).
 * 첫인상 → 지금은 예전 리포트처럼 값이 없을 때만 분포로 채운다.
 */
export function withCardStats(report: Pick<Report, "specialCharacter" | "stats">): SpecialCharacter {
  const sc = report.specialCharacter;
  return {
    ...sc,
    impression: sc.impression ?? impressionFromStats(report.stats),
    abilities: abilitiesFromStats(report.stats),
  };
}

const WARMTH_LABELS: Record<Locale, [string, string, string, string, string]> = {
  ko: ["얼음장", "시원한 편", "미지근", "따뜻한 편", "난로"],
  en: ["Ice cold", "Cool", "Lukewarm", "Warm", "Toasty"],
  ja: ["氷点下", "ひんやり", "ぬるめ", "あったか", "こたつ級"],
};

/** 성격 온도 구간 이름 */
export function warmthLabel(warmth: number, locale: Locale = "ko"): string {
  const [ice, cool, mild, warm, hot] = WARMTH_LABELS[locale];
  if (warmth < 25) return ice;
  if (warmth < 45) return cool;
  if (warmth < 60) return mild;
  if (warmth < 80) return warm;
  return hot;
}
