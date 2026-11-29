/**
 * 리포트 집계. 숫자는 전부 여기서 코드로 계산하고, LLM은 문장만 쓴다.
 *
 * 순수 함수만 둔다 (저장소·네트워크 없음). `npm test` 로 확인한다.
 * 선택지는 id 그대로 다루므로 B가 문항 문구를 바꿔도 영향이 없다.
 */
import type {
  Answers,
  ConsensusQuestion,
  Domain,
  MysteryQuestion,
  Parts,
  QuestionId,
  Report,
  ReportChange,
  ReportTeaser,
  SplitQuestion,
} from "../types.ts";
import { DOMAIN_OF, FREE_TEXT_QUESTIONS, ROLE } from "../survey/roles.ts";
import { impressionFromStats } from "./card.ts";

export { FREE_TEXT_QUESTIONS };

/** 집계에 필요한 주민 정보 (입주 순으로 넘긴다) */
export type ReportInput = {
  id: string;
  parts: Parts;
  answers: Answers;
  /** 필터를 통과한 명장면 (q19). 없거나 걸리면 null */
  scene: string | null;
  /** 응원 한마디(q20)가 필터를 통과했는지 */
  cheerOk: boolean;
};

/** 문항 → 영역 (lib/survey/roles.ts 의 DOMAIN_OF). 주관식·모르는 문항은 null */
export function domainOf(questionId: QuestionId): Domain | null {
  return DOMAIN_OF[questionId] ?? null;
}

const DOMAINS: Domain[] = ["image", "personality", "year2026", "relation"];

/**
 * 의견이 갈렸다고 볼 최다 답 비율의 상한. 5명이면 3:2·3:1:1(60%)까지 갈린 것으로 보고,
 * 4:1(80%)처럼 거의 모인 문항은 빼서 "누구에겐 ~ 3명, 누구에겐 ~ 1명" 같은 어색한 문장을 막는다.
 */
export const SPLIT_MAX_TOP_SHARE = 0.6;

/**
 * 특별 캐릭터 카드의 다른 칸에 이미 나오는 문항. "모두가 인정한 나"·"알쏭달쏭한 나" 후보에서 뺀다
 * (같은 내용을 두 번 보여 주지 않으려고). 카드 칸이 바뀌면 여기만 고친다.
 */
export const CARD_SHOWN_QUESTIONS: readonly QuestionId[] = [
  ROLE.keyword, // 칭호 앞부분
  ROLE.award, // 칭호 뒷부분
  ROLE.impression, // 첫인상 → 지금
  ROLE.now,
];

/** "모두가 인정한 나"로 보여 줄 최소 비율. 8명 중 3명(0.375) 정도로는 "인정"이라고 하기 어렵다 */
export const CONSENSUS_MIN_SHARE = 0.4;

/** 카드 칸(인정한 나·알쏭달쏭·찰떡)에 넣을 최소 응답 수 */
const CARD_MIN_ANSWERED = 2;

const EPS = 1e-9;

/** 문항 하나의 응답 정리: 많은 순(같은 수면 먼저 나온 순) */
type Tally = {
  id: QuestionId;
  sorted: [choiceId: string, count: number][];
  answered: number;
};

/** 모두가 인정한 나: 1등이 동점이 아닌 문항 중 최다 답 비율이 가장 높은 문항 */
function pickConsensus(tallies: Tally[]): ConsensusQuestion | null {
  const candidates = tallies.filter(
    (t) =>
      !CARD_SHOWN_QUESTIONS.includes(t.id) &&
      t.answered >= CARD_MIN_ANSWERED &&
      !(t.sorted.length >= 2 && t.sorted[0][1] === t.sorted[1][1]),
  );
  const share = (t: Tally) => t.sorted[0][1] / t.answered;
  const best = candidates.sort(
    (a, b) =>
      share(b) - share(a) ||
      b.answered - a.answered ||
      questionNumber(a.id) - questionNumber(b.id),
  )[0];
  if (!best || share(best) < CONSENSUS_MIN_SHARE - EPS) return null;
  const [choiceId, count] = best.sorted[0];
  return { questionId: best.id, choiceId, count, answered: best.answered };
}

/** 알쏭달쏭한 나: 갈린 문항 중 1등과 2등의 표 차이가 가장 작은 문항 (같으면 더 큰 대결, 그다음 문항 번호) */
function pickMystery(
  tallies: Tally[],
  exclude: QuestionId | null,
): MysteryQuestion | null {
  const candidates = tallies.filter(
    (t) =>
      !CARD_SHOWN_QUESTIONS.includes(t.id) &&
      t.id !== exclude &&
      t.answered >= CARD_MIN_ANSWERED &&
      t.sorted.length >= 2 &&
      t.sorted[0][1] / t.answered <= SPLIT_MAX_TOP_SHARE + EPS,
  );
  const gap = (t: Tally) => t.sorted[0][1] - t.sorted[1][1];
  const duel = (t: Tally) => t.sorted[0][1] + t.sorted[1][1];
  const best = candidates.sort(
    (a, b) =>
      gap(a) - gap(b) ||
      duel(b) - duel(a) ||
      questionNumber(a.id) - questionNumber(b.id),
  )[0];
  if (!best) return null;
  return {
    questionId: best.id,
    top: best.sorted.slice(0, 3).map(([choiceId, count]) => ({ choiceId, count })),
    answered: best.answered,
  };
}

/** 찰떡 문항 수: 친구 절반 넘게 같은 답을 고른 객관식 문항 (카드에 나오는 문항도 센다) */
function countAgreed(tallies: Tally[]): number {
  return tallies.filter(
    (t) => t.answered >= CARD_MIN_ANSWERED && t.sorted[0][1] > t.answered / 2,
  ).length;
}

const isObjective = (id: QuestionId) =>
  domainOf(id) !== null && !FREE_TEXT_QUESTIONS.includes(id);

const questionNumber = (id: string) => Number(id.slice(1));

const round2 = (value: number) => Math.round(value * 100) / 100;

/** 값 목록을 센다. Map 순서 = 처음 나온 순서라 동점 처리에 쓴다. */
function countValues(values: (string | undefined)[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const value of values) {
    if (!value) continue;
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

/** 최다 값. 동점이면 먼저 나온 값(먼저 입주한 주민의 답). 없으면 null */
function modeOf(counts: Map<string, number>): string | null {
  let best: string | null = null;
  let bestCount = 0;
  for (const [value, count] of counts) {
    if (count > bestCount) {
      best = value;
      bestCount = count;
    }
  }
  return best;
}

export function buildReport(
  villageId: string,
  version: number,
  residents: ReportInput[],
  now: number,
): Report {
  // 문항별 분포 (객관식만)
  const questionIds = new Set<QuestionId>();
  for (const r of residents) {
    for (const id of Object.keys(r.answers) as QuestionId[]) {
      if (isObjective(id)) questionIds.add(id);
    }
  }
  const sortedIds = [...questionIds].sort(
    (a, b) => questionNumber(a) - questionNumber(b),
  );
  const counts = new Map<QuestionId, Map<string, number>>();
  for (const id of sortedIds) {
    counts.set(id, countValues(residents.map((r) => r.answers[id])));
  }

  const stats = {} as Report["stats"];
  const mode = {} as Record<QuestionId, string | null>;
  const agreement = new Map<QuestionId, number>();
  for (const [id, c] of counts) {
    stats[id] = Object.fromEntries(c);
    mode[id] = modeOf(c);
    const answered = [...c.values()].reduce((sum, n) => sum + n, 0);
    if (answered > 0) agreement.set(id, Math.max(...c.values()) / answered);
  }
  const modeAnswer = (id: QuestionId) => mode[id] ?? null;

  // 일치도: 문항마다 "최다 답을 고른 비율"의 평균
  const average = (values: number[]) =>
    values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : 0;
  const domainMatch = Object.fromEntries(
    DOMAINS.map((domain) => [
      domain,
      round2(
        average(
          [...agreement]
            .filter(([id]) => domainOf(id) === domain)
            .map(([, value]) => value),
        ),
      ),
    ]),
  ) as Record<Domain, number>;
  const overallMatch = round2(average([...agreement.values()]));

  // 카드 칸: 모두가 인정한 나 / 알쏭달쏭한 나 / 찰떡 문항 수
  const tallies: Tally[] = [...counts]
    .map(([id, c]) => ({
      id,
      // sort는 안정 정렬이라 같은 수면 Map 순서(먼저 나온 답)가 유지된다
      sorted: [...c].sort((a, b) => b[1] - a[1]),
      answered: [...c.values()].reduce((sum, n) => sum + n, 0),
    }))
    .filter((t) => t.answered > 0);
  const consensus = pickConsensus(tallies);
  const mystery = pickMystery(tallies, consensus?.questionId ?? null);
  const agreedCount = countAgreed(tallies);

  // 특별 캐릭터 생김새: 파츠별 최다 값
  const partKeys = new Set<string>();
  for (const r of residents) Object.keys(r.parts).forEach((k) => partKeys.add(k));
  const parts = Object.fromEntries(
    [...partKeys].map((key) => [
      key,
      modeOf(
        countValues(residents.map((r) => (r.parts as Record<string, string>)[key])),
      ) ?? "",
    ]),
  ) as Parts;

  // 의견이 갈린 문항: 답이 2가지 이상이고 최다 답 비율이 SPLIT_MAX_TOP_SHARE 이하인 문항, 비율이 낮은 순
  const splitQuestions: SplitQuestion[] = [...counts]
    .filter(([id, c]) => c.size >= 2 && (agreement.get(id) ?? 1) <= SPLIT_MAX_TOP_SHARE + 1e-9)
    .map(([questionId, c]) => {
      const sorted = [...c].sort((a, b) => b[1] - a[1]);
      return {
        questionId,
        top: sorted.slice(0, 2).map(([choiceId, count]) => ({ choiceId, count })),
        topShare: round2(agreement.get(questionId) ?? 1),
        distinct: c.size,
      };
    })
    .sort(
      (a, b) =>
        a.topShare - b.topShare ||
        b.distinct - a.distinct ||
        questionNumber(a.questionId) - questionNumber(b.questionId),
    )
    .slice(0, 3)
    .map(({ questionId, top, topShare }) => ({ questionId, top, topShare }));

  return {
    villageId,
    version,
    residentCount: residents.length,
    specialCharacter: {
      parts,
      award: modeAnswer(ROLE.award),
      keyword: modeAnswer(ROLE.keyword),
      genre: modeAnswer(ROLE.channel),
      catchphrase: modeAnswer(ROLE.catchphrase),
      keyword2027: modeAnswer(ROLE.wish2027),
      domainMatch,
      overallMatch,
      consensus,
      mystery,
      agreedCount,
      impression: impressionFromStats(stats),
    },
    stats,
    firstImpression: { before: modeAnswer(ROLE.impression), after: modeAnswer(ROLE.now) },
    splitQuestions,
    scenes: [
      ...countValues(residents.map((r) => r.scene?.trim() || undefined)),
    ].map(([text, count]) => ({ text, count })),
    cheers: residents
      .filter((r) => r.cheerOk && r.answers[ROLE.cheer])
      .map((r) => r.answers[ROLE.cheer]),
    analysisStatus: "pending",
    analysis: null,
    analysisStartedAt: null,
    analysisFinishedAt: null,
    analysisMs: null,
    createdAt: now,
  };
}

/** 객관식 문항별 1등 답 (동점이면 먼저 나온 답). buildReport 의 최다 응답과 같은 규칙 */
export function topAnswers(residents: ReportInput[]): Map<QuestionId, string> {
  const ids = new Set<QuestionId>();
  for (const r of residents) {
    for (const id of Object.keys(r.answers) as QuestionId[]) if (isObjective(id)) ids.add(id);
  }
  const tops = new Map<QuestionId, string>();
  for (const id of [...ids].sort((a, b) => questionNumber(a) - questionNumber(b))) {
    const top = modeOf(countValues(residents.map((r) => r.answers[id])));
    if (top) tops.set(id, top);
  }
  return tops;
}

/**
 * 지난 리포트(입주 순 앞 beforeCount명) 이후 1등 답이 바뀐 문항. 문항 번호 순.
 * 리포트는 입주 순 주민 전체로 만들고 주민은 늘기만 하므로, 앞 beforeCount명 = 지난 리포트를 만든 주민이다
 */
export function topAnswerChanges(residents: ReportInput[], beforeCount: number): ReportChange[] {
  const before = topAnswers(residents.slice(0, Math.max(0, beforeCount)));
  const changes: ReportChange[] = [];
  for (const [questionId, after] of topAnswers(residents)) {
    const was = before.get(questionId) ?? null;
    if (was !== after) changes.push({ questionId, before: was, after });
  }
  return changes;
}

/** 응원 미리보기: 앞 몇 글자만 (전체의 1/4, 최대 4자). 나머지는 화면에서 가린다 */
export function cheerPreview(cheer: string): string {
  const chars = [...cheer.trim()];
  return chars.slice(0, Math.min(4, Math.max(1, Math.floor(chars.length / 4)))).join("");
}

/**
 * 첫인상 맛보기를 보여 줄 최소 인원. 3명이 모두 다른 답이면 "1등"이 그냥 먼저 나온 답이라
 * "3명 중 1명이 이렇게 답했어요"는 미끼로도 약하고 1등처럼 보이게 해서 안 보여 준다
 */
export const TEASER_IMPRESSION_MIN_COUNT = 2;

/** 결제 전 맛보기 (아직 리포트를 안 연 마을). report 는 지금 응답으로 만든(저장하지 않은) 리포트 */
export function lockedTeaser(report: Report): Extract<ReportTeaser, { kind: "locked" }> {
  const sc = report.specialCharacter;
  const before = sc.impression?.before ?? null;
  return {
    kind: "locked",
    residentCount: report.residentCount,
    impression: before && before.count >= TEASER_IMPRESSION_MIN_COUNT ? before : null,
    cheerCount: report.cheers.length,
    cheerPreviews: report.cheers.slice(0, 2).map(cheerPreview),
    mysteryQuestionId: sc.mystery?.questionId ?? null,
    agreedCount: sc.agreedCount ?? 0,
    statsCount: Object.keys(report.stats).length,
    sceneCount: report.scenes.length,
  };
}

/** 다시 받기 맛보기 (리포트를 연 뒤 새 주민이 온 마을). 바뀐 답은 알려 주지 않는다 */
export function updateTeaser(
  residents: ReportInput[],
  beforeCount: number,
): Extract<ReportTeaser, { kind: "update" }> {
  const changes = topAnswerChanges(residents, beforeCount);
  const newcomers = residents.slice(Math.max(0, beforeCount));
  return {
    kind: "update",
    newResidents: newcomers.length,
    changedCount: changes.length,
    changedQuestionIds: changes.map((c) => c.questionId),
    newCheers: newcomers.filter((r) => r.cheerOk && r.answers[ROLE.cheer]).length,
  };
}
