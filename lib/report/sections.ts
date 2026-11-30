/**
 * 리포트 분석 본문 5개 장 제목 (언어별). 순서는 고정.
 * - 서버: LLM 이 쓴 제목 대신 이 제목을 붙인다 (lib/server/llm.ts ANALYSIS_SECTIONS 가 이 제목을 쓴다)
 * - 화면: 결제 전 흐린 본문 미리 보기의 장 제목 (app/v/[villageId]/report/Teaser.tsx)
 * 서버 전용 모듈이 아니어서 화면에서도 불러올 수 있다.
 */
import type { Locale } from "../i18n/locale.ts";

export const REPORT_SECTION_HEADINGS: Record<Locale, readonly [string, string, string, string, string]> = {
  ko: ["첫인상과 지금", "일하고 움직이는 방식", "감정과 관계", "친구마다 다르게 보이는 얼굴", "2026년이라는 시간"],
  en: ["First Impressions vs. Now", "How You Work and Move", "Feelings and Friendships", "The Many Faces Friends See", "Your 2026"],
  ja: ["第一印象と今", "動き方・働き方", "感情と人間関係", "友だちごとに違って見える顔", "2026年という時間"],
};
