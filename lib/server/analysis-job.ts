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
import { toLocale, type Locale } from "@/lib/i18n/locale";
import { ABILITY_LABELS, abilitiesFromStats, allAbilityScores } from "@/lib/report/card";
import { choiceText, domainLabel, questionText } from "@/lib/report/labels";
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
  // 리포트는 마을 언어로 쓴다 (언어 필드가 없던 예전 마을은 한국어)
  const locale = toLocale(village?.locale);
  const ownerName = village?.ownerName ?? DEFAULT_OWNER_NAME[locale];
  const started = Date.now();
  const analysis = await analysisWithLlm(ownerName, analysisInput(report, ownerName, locale), locale);
  const analysisMs = Date.now() - started;
  console.log(`[report] ${villageId} v${version} (${locale}) 분석 ${analysis ? "완료" : "실패"} ${analysisMs}ms`);
  await store.saveAnalysis(villageId, version, analysis, analysisMs);
}

/** 마을 주인 이름을 못 읽었을 때 */
const DEFAULT_OWNER_NAME: Record<Locale, string> = { ko: "마을 주인", en: "the village owner", ja: "村のオーナー" };

const percent = (value: number) => `${Math.round(value * 100)}%`;

/**
 * 분석 입력의 키 이름 (마을 언어별). 모델이 키 이름을 본문에 그대로 옮겨 쓰므로 그 언어의 자연스러운 말로 둔다.
 */
const INPUT_KEYS: Record<
  Locale,
  {
    owner: string;
    residentCount: string;
    distribution: string;
    domainMatch: string;
    overallMatch: string;
    card: string;
    warmth: string;
    cardTop: string;
    cardAll: string;
    split: string;
    splitQuestion: string;
    splitTop: string;
    splitAnswer: string;
    splitCount: string;
    scenes: string;
    scene: string;
    sceneCount: string;
  }
> = {
  ko: {
    owner: "주인",
    residentCount: "응답한 친구 수",
    distribution: "문항별 분포",
    domainMatch: "영역별 일치도",
    overallMatch: "전체 일치도",
    card: "카드 능력치 (0~100, 답마다 정해 둔 점수의 평균)",
    warmth: "성격 온도 (0 차가움 ~ 100 따뜻함)",
    cardTop: "카드에 나온 두드러진 능력치",
    cardAll: "전체 능력치",
    split: "의견이 갈린 문항",
    splitQuestion: "문항",
    splitTop: "상위 응답",
    splitAnswer: "응답",
    splitCount: "인원",
    scenes: "친구들이 꼽은 명장면",
    scene: "장면",
    sceneCount: "꼽은 친구 수",
  },
  en: {
    owner: "Person",
    residentCount: "Number of friends who answered",
    distribution: "Answer counts by question",
    domainMatch: "Agreement by area",
    overallMatch: "Overall agreement",
    card: "Card stats (0-100, average of the points assigned to each answer)",
    warmth: "Personality temperature (0 cold to 100 warm)",
    cardTop: "Standout stats shown on the card",
    cardAll: "All stats",
    split: "Questions where friends disagreed",
    splitQuestion: "Question",
    splitTop: "Top answers",
    splitAnswer: "Answer",
    splitCount: "Friends",
    scenes: "Highlight moments friends picked",
    scene: "Moment",
    sceneCount: "Friends who picked it",
  },
  ja: {
    owner: "本人",
    residentCount: "回答した友だちの人数",
    distribution: "質問ごとの回答分布",
    domainMatch: "領域別の一致度",
    overallMatch: "全体の一致度",
    card: "カードの能力値（0〜100、答えごとに決めた点数の平均）",
    warmth: "性格の温度（0 クール〜100 あたたかい）",
    cardTop: "カードに出た目立つ能力値",
    cardAll: "すべての能力値",
    split: "意見が分かれた質問",
    splitQuestion: "質問",
    splitTop: "上位の回答",
    splitAnswer: "回答",
    splitCount: "人数",
    scenes: "友だちが選んだ名場面",
    scene: "場面",
    sceneCount: "選んだ友だちの人数",
  },
};

/** 특별 카드에 나오는 능력치. 본문이 카드 숫자와 어긋나지 않게 같이 넘긴다 */
function cardAbilities(stats: Report["stats"], locale: Locale): Record<string, unknown> {
  const abilities = abilitiesFromStats(stats);
  if (!abilities) return {};
  const keys = INPUT_KEYS[locale];
  const label = (key: string) => ABILITY_LABELS[locale][key as AbilityKey];
  return {
    [keys.card]: {
      [keys.warmth]: abilities.warmth,
      [keys.cardTop]: Object.fromEntries(abilities.top.map((a) => [label(a.key), a.score])),
      [keys.cardAll]: Object.fromEntries(
        Object.entries(allAbilityScores(stats)).map(([key, score]) => [label(key), score]),
      ),
    },
  };
}

/**
 * 분석에 넘기는 집계. 숫자는 전부 코드가 계산한 것이다.
 * - 키·문항·선택지·영역·능력치 이름은 마을 언어로 쓴다 (모델이 키 이름을 본문에 그대로 옮겨 쓴다)
 * - 일치도는 "61%" 문자열로 (소수로 넘기면 본문에 0.61로 나온다)
 * - 문항·선택지는 id 대신 문구로
 */
function analysisInput(report: Report, ownerName: string, locale: Locale): Record<string, unknown> {
  const keys = INPUT_KEYS[locale];
  const sc = report.specialCharacter;
  const distribution: Record<string, Record<string, number>> = {};
  for (const [id, counts] of Object.entries(report.stats) as [QuestionId, Record<string, number>][]) {
    distribution[questionText(id, ownerName, locale)] = Object.fromEntries(
      Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .map(([choiceId, n]) => [choiceText(id, choiceId, ownerName, locale), n]),
    );
  }
  const scenes = (report.scenes as unknown[]).map((scene) =>
    typeof scene === "string" ? { text: scene, count: 1 } : (scene as Report["scenes"][number]),
  );
  return {
    [keys.owner]: ownerName,
    [keys.residentCount]: report.residentCount,
    [keys.distribution]: distribution,
    [keys.domainMatch]: Object.fromEntries(
      (Object.entries(sc.domainMatch) as [Domain, number][]).map(([d, v]) => [
        domainLabel(d, locale),
        percent(v),
      ]),
    ),
    [keys.overallMatch]: percent(sc.overallMatch),
    ...cardAbilities(report.stats, locale),
    [keys.split]: report.splitQuestions.map((s) => ({
      [keys.splitQuestion]: questionText(s.questionId, ownerName, locale),
      [keys.splitTop]: s.top.map((t) => ({
        [keys.splitAnswer]: choiceText(s.questionId, t.choiceId, ownerName, locale),
        [keys.splitCount]: t.count,
      })),
    })),
    [keys.scenes]: scenes.map((scene) => ({
      [keys.scene]: scene.text,
      [keys.sceneCount]: scene.count,
    })),
  };
}
