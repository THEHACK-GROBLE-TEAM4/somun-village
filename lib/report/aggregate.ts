/**
 * 리포트 집계. 숫자는 전부 여기서 코드로 계산하고, LLM은 문장만 쓴다.
 *
 * 순수 함수만 둔다 (저장소·네트워크 없음). `npm test` 로 확인한다.
 * 선택지는 id 그대로 다루므로 B가 문항 문구를 바꿔도 영향이 없다.
 */
import type {
  Answers,
  Domain,
  Parts,
  QuestionId,
  Report,
  SplitQuestion,
} from "../types.ts";
import { DOMAIN_OF, FREE_TEXT_QUESTIONS, ROLE } from "../survey/roles.ts";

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
