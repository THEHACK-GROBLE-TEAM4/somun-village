/**
 * 리포트에서 id → 문구로 바꾸는 곳. 문항·선택지 문구는 B의 문항 정의(lib/survey/questions.ts)가 기준이다.
 */
import { getQuestion, optionLabel } from "@/lib/survey/questions";
import type { ChoiceId, Domain, QuestionId, Rarity } from "@/lib/types";

/** 문항 문구. 모르는 id면 "Q1" 처럼 */
export function questionText(questionId: QuestionId): string {
  return getQuestion(questionId)?.text ?? questionId.toUpperCase();
}

/** 선택지 문구. 응답이 없으면 "—" */
export function choiceText(questionId: QuestionId, choiceId: ChoiceId): string {
  return choiceId ? optionLabel(questionId, choiceId) : "—";
}

export const DOMAIN_LABEL: Record<Domain, string> = {
  image: "첫인상과 이미지",
  personality: "성격",
  year2026: "2026년의 나",
  relation: "관계",
};

export const RARITY_LABEL: Record<Rarity, string> = {
  common: "일반",
  rare: "희귀",
  epic: "영웅",
  legendary: "전설",
};

/**
 * 집계만으로 만든 칭호 (분석 본문이 없을 때 쓴다). q13 키워드 + q16 상.
 * "생존" + "생존상"처럼 키워드가 상 이름에 이미 들어 있으면 상만 쓴다.
 */
export function fallbackTitle(keyword: ChoiceId, award: ChoiceId): string {
  const k = keyword ? optionLabel("q13", keyword) : "";
  const a = award ? optionLabel("q16", award) : "";
  if (k && a && a.includes(k)) return a;
  return [k, a].filter(Boolean).join(" ") || "우리 마을 이장님";
}
