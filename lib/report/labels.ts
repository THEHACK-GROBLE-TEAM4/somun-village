/**
 * 리포트 화면에서 id → 문구로 바꾸는 곳.
 *
 * 문항·선택지 문구는 B의 문항 정의(lib/survey/questions.ts)가 기준이다.
 * 그 파일이 아직 없어서 지금은 id를 그대로 돌려준다. 파일이 생기면 이 두 함수만 그쪽을 보게 바꾼다.
 */
import type { ChoiceId, Domain, QuestionId, Rarity } from "@/lib/types";

export function questionText(questionId: QuestionId): string {
  return questionId.toUpperCase();
}

export function choiceText(questionId: QuestionId, choiceId: ChoiceId): string {
  void questionId;
  return choiceId ?? "—";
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
