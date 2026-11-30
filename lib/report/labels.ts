/**
 * 리포트에서 id → 문구로 바꾸는 곳. 문항·선택지 문구는 B의 문항 정의(lib/survey/questions.ts)가 기준이다.
 * locale 을 안 주면 한국어. 마을 화면에서는 useLocale(), 서버에서는 마을 언어(village.locale)를 넘긴다.
 */
import type { Locale } from "@/lib/i18n/locale";
import { getQuestion, optionLabel, renderText } from "@/lib/survey/questions";
import { ROLE } from "@/lib/survey/roles";
import type { ChoiceId, Domain, QuestionId } from "@/lib/types";

/** 문항 문구. 이름을 주면 {이름} 자리에 넣고, 없으면 ○○(언어별 자리 표시). 모르는 id면 "Q1" 처럼 */
export function questionText(questionId: QuestionId, name?: string, locale: Locale = "ko"): string {
  const q = getQuestion(questionId, locale);
  if (!q) return questionId.toUpperCase();
  return name ? renderText(q.template, name) : q.text;
}

/** 선택지 문구. 응답이 없으면 "—". 이름을 주면 {이름} 자리에 넣는다 */
export function choiceText(
  questionId: QuestionId,
  choiceId: ChoiceId,
  name?: string,
  locale: Locale = "ko",
): string {
  if (!choiceId) return "—";
  const q = getQuestion(questionId, locale);
  const option = q?.kind === "choice" ? q.options.find((o) => o.id === choiceId) : undefined;
  if (option && name) return renderText(option.template, name);
  return optionLabel(questionId, choiceId, locale);
}

const DOMAIN_LABELS: Record<Locale, Record<Domain, string>> = {
  ko: { image: "첫인상과 이미지", personality: "성격", year2026: "2026년의 나", relation: "관계" },
  en: { image: "First impressions", personality: "Personality", year2026: "My 2026", relation: "Friendship" },
  ja: { image: "第一印象とイメージ", personality: "性格", year2026: "2026年の自分", relation: "関係" },
};

/** 한국어 영역 이름 (예전 코드 호환) */
export const DOMAIN_LABEL: Record<Domain, string> = DOMAIN_LABELS.ko;

export function domainLabel(domain: Domain, locale: Locale = "ko"): string {
  return DOMAIN_LABELS[locale][domain];
}

const DEFAULT_TITLE: Record<Locale, string> = {
  ko: "우리 마을 이장님",
  en: "Our Village Mayor",
  ja: "わが村の村長さん",
};

/**
 * 집계만으로 만든 칭호 (분석 본문이 없을 때 쓴다). Q15 올해 키워드 + Q17 너한테 어떤 사람 (예: "갓생 비타민").
 * 키워드가 뒷말에 이미 들어 있으면 뒷말만 쓴다.
 */
export function fallbackTitle(keyword: ChoiceId, award: ChoiceId, locale: Locale = "ko"): string {
  const k = keyword ? optionLabel(ROLE.keyword, keyword, locale) : "";
  const a = award ? optionLabel(ROLE.award, award, locale) : "";
  if (k && a && a.includes(k)) return a;
  return [k, a].filter(Boolean).join(" ") || DEFAULT_TITLE[locale];
}
