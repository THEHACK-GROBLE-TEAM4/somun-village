/**
 * 리포트 분석 본문 작성 (Opus, 약 30초).
 *
 * 배포(Netlify)에서는 Next 서버 함수가 스트리밍 응답이라 10초 실행 제한이 있어서, 요청 안에서 쓰면 중간에 잘린다.
 * 그래서 배포에서는 Netlify 백그라운드 함수(netlify/functions/analyze-report-background.mts, 최대 15분)가
 * 이 파일의 runAnalysis 를 부르고, 로컬 개발에서는 요청 안에서 바로 부른다.
 *
 * 백그라운드 함수도 이 파일을 불러오므로 "server-only" 를 쓰지 않는다 (Next 밖에서는 그 패키지가 오류를 낸다).
 * 여기서 불러오는 lib/server 파일(store·llm)도 같은 이유로 "server-only" 를 쓰지 않는다.
 */
import { ABILITY_LABEL, abilitiesFromStats, allAbilityScores } from "@/lib/report/card";
import { choiceText, DOMAIN_LABEL, questionText } from "@/lib/report/labels";
import type { AbilityKey, Domain, QuestionId, Report } from "@/lib/types";
import { analysisWithLlm, llmEnabled } from "./llm";
import { getStore } from "./store";

/** 다른 실행이 분석을 쓰는 중이라고 보는 시간. 이보다 오래되면 멈춘 것으로 보고 다시 쓴다 */
export const ANALYSIS_STALE_MS = 90_000;

/** 지금 다른 실행이 쓰고 있는지 (시작했고 아직 오래되지 않음) */
export function analysisInProgress(report: Report, now = Date.now()): boolean {
  return Boolean(report.analysisStartedAt && now - report.analysisStartedAt < ANALYSIS_STALE_MS);
}

/**
 * 해당 버전 리포트의 분석 본문을 쓴다. 이미 있거나 다른 실행이 쓰는 중이면 아무것도 하지 않는다.
 * 실패하면 failed 로 표시한다 (화면은 기본 리포트와 다시 쓰기 버튼을 보여 준다).
 */
export async function runAnalysis(villageId: string, version: number): Promise<void> {
  const store = await getStore();
  const report = await store.getReport(villageId, version);
  if (!report || report.analysisStatus === "ready") return;

  if (!llmEnabled()) {
    // 키가 없으면 쓸 수 없다. 기다리지 않게 실패로 표시해 기본 리포트를 보여 준다
    await store.saveAnalysis(villageId, version, null, null);
    return;
  }
  const claimed = await store.claimAnalysis(villageId, version, Date.now(), ANALYSIS_STALE_MS);
  if (!claimed) return;

  const village = await store.getVillage(villageId);
  const ownerName = village?.ownerName ?? "마을 주인";
  const started = Date.now();
  const analysis = await analysisWithLlm(ownerName, analysisInput(report, ownerName));
  const analysisMs = Date.now() - started;
  console.log(`[report] ${villageId} v${version} 분석 ${analysis ? "완료" : "실패"} ${analysisMs}ms`);
  await store.saveAnalysis(villageId, version, analysis, analysisMs);
}

const percent = (value: number) => `${Math.round(value * 100)}%`;

/** 특별 카드에 나오는 능력치. 본문이 카드 숫자와 어긋나지 않게 같이 넘긴다 */
function cardAbilities(stats: Report["stats"]): Record<string, unknown> {
  const abilities = abilitiesFromStats(stats);
  if (!abilities) return {};
  const label = (key: string) => ABILITY_LABEL[key as AbilityKey];
  return {
    "카드 능력치 (0~100, 답마다 정해 둔 점수의 평균)": {
      "성격 온도 (0 차가움 ~ 100 따뜻함)": abilities.warmth,
      "카드에 나온 두드러진 능력치": Object.fromEntries(abilities.top.map((a) => [label(a.key), a.score])),
      "전체 능력치": Object.fromEntries(
        Object.entries(allAbilityScores(stats)).map(([key, score]) => [label(key), score]),
      ),
    },
  };
}

/**
 * 분석에 넘기는 집계. 숫자는 전부 코드가 계산한 것이다.
 * - 키는 띄어쓴 한국어로 쓴다 (모델이 키 이름을 본문에 그대로 옮겨 쓴다)
 * - 일치도는 "61%" 문자열로 (소수로 넘기면 본문에 0.61로 나온다)
 * - 문항·선택지는 id 대신 문구로
 */
function analysisInput(report: Report, ownerName: string): Record<string, unknown> {
  const sc = report.specialCharacter;
  const distribution: Record<string, Record<string, number>> = {};
  for (const [id, counts] of Object.entries(report.stats) as [QuestionId, Record<string, number>][]) {
    distribution[questionText(id, ownerName)] = Object.fromEntries(
      Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .map(([choiceId, n]) => [choiceText(id, choiceId, ownerName), n]),
    );
  }
  const scenes = (report.scenes as unknown[]).map((scene) =>
    typeof scene === "string" ? { text: scene, count: 1 } : (scene as Report["scenes"][number]),
  );
  return {
    "주인": ownerName,
    "응답한 친구 수": report.residentCount,
    "문항별 분포": distribution,
    "영역별 일치도": Object.fromEntries(
      (Object.entries(sc.domainMatch) as [Domain, number][]).map(([d, v]) => [
        DOMAIN_LABEL[d],
        percent(v),
      ]),
    ),
    "전체 일치도": percent(sc.overallMatch),
    ...cardAbilities(report.stats),
    "의견이 갈린 문항": report.splitQuestions.map((s) => ({
      "문항": questionText(s.questionId, ownerName),
      "상위 응답": s.top.map((t) => ({
        "응답": choiceText(s.questionId, t.choiceId, ownerName),
        "인원": t.count,
      })),
    })),
    "친구들이 꼽은 명장면": scenes.map((scene) => ({
      "장면": scene.text,
      "꼽은 친구 수": scene.count,
    })),
  };
}
