/**
 * 리포트에서 id → 문구로 바꾸는 곳. 문항·선택지 문구는 B의 문항 정의(lib/survey/questions.ts)가 기준이다.
 */
import { getQuestion, optionLabel, renderText } from "@/lib/survey/questions";
import { ROLE } from "@/lib/survey/roles";
import type { ChoiceId, Domain, QuestionId } from "@/lib/types";

/** 문항 문구. 이름을 주면 {이름} 자리에 넣고, 없으면 ○○. 모르는 id면 "Q1" 처럼 */
export function questionText(questionId: QuestionId, name?: string): string {
  const q = getQuestion(questionId);
  if (!q) return questionId.toUpperCase();
  return name ? renderText(q.template, name) : q.text;
}

/** 선택지 문구. 응답이 없으면 "—". 이름을 주면 {이름} 자리에 넣는다 */
export function choiceText(questionId: QuestionId, choiceId: ChoiceId, name?: string): string {
  if (!choiceId) return "—";
  const q = getQuestion(questionId);
  const option = q?.kind === "choice" ? q.options.find((o) => o.id === choiceId) : undefined;
  if (option && name) return renderText(option.template, name);
  return optionLabel(questionId, choiceId);
}

export const DOMAIN_LABEL: Record<Domain, string> = {
  image: "첫인상과 이미지",
  personality: "성격",
  year2026: "2026년의 나",
  relation: "관계",
};

/**
 * 집계만으로 만든 칭호 (분석 본문이 없을 때 쓴다). Q15 올해 키워드 + Q17 너한테 어떤 사람 (예: "갓생 비타민").
 * 키워드가 뒷말에 이미 들어 있으면 뒷말만 쓴다.
 */
export function fallbackTitle(keyword: ChoiceId, award: ChoiceId): string {
  const k = keyword ? optionLabel(ROLE.keyword, keyword) : "";
  const a = award ? optionLabel(ROLE.award, award) : "";
  if (k && a && a.includes(k)) return a;
  return [k, a].filter(Boolean).join(" ") || "우리 마을 이장님";
}
