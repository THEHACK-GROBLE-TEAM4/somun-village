/**
 * 여러 화면이 같이 쓰는 문구 (불러오는 중, 마을 없음, 복사·공유, 요청 오류).
 * 다른 화면 사전에서 불러 써도 된다.
 */
import type { Locale } from "../locale";
import { defineMessages } from "../messages";

/**
 * 낱말 중간에서 줄을 안 바꾸는 break-keep 클래스. 한국어에만 쓴다.
 * 일본어에 걸면 띄어쓰기가 없어서 줄이 안 바뀌고 넘친다. 영어는 원래 낱말 단위라 필요 없다.
 *   className={`text-sm ${keepWords(locale)}`}
 */
export function keepWords(locale: Locale): string {
  return locale === "ko" ? "break-keep" : "";
}

export const commonText = defineMessages({
  ko: {
    loading: "불러오는 중…",
    villageNotFound: "마을을 찾을 수 없어요.",
    createMyVillage: "내 마을 만들기",
    goToMyVillage: "내 마을로 가기",
    visitVillage: "마을 구경하기",
    recruitMore: "주민 더 모집하기",
    /** "○○네 마을" */
    villageOf: (owner: string) => `${owner}네 마을`,
    share: "공유하기",
    copied: "복사했어요",
    copyLinkPrompt: "아래 링크를 복사해 주세요",
    /** 서버에 닿지 못했을 때 */
    networkError: "연결이 불안정해요. 다시 시도해 주세요.",
    /** 서버가 이유 없이 실패했을 때 */
    retryLater: "잠시 후 다시 시도해 주세요.",
  },
  en: {
    loading: "Loading…",
    villageNotFound: "We couldn't find this village.",
    createMyVillage: "Make my village",
    goToMyVillage: "Go to my village",
    visitVillage: "Visit the village",
    recruitMore: "Invite more friends",
    villageOf: (owner: string) => `${owner}'s village`,
    share: "Share",
    copied: "Copied!",
    copyLinkPrompt: "Copy the link below",
    networkError: "Connection's a bit shaky. Please try again.",
    retryLater: "Please try again in a moment.",
  },
  ja: {
    loading: "読み込み中…",
    villageNotFound: "村が見つかりませんでした。",
    createMyVillage: "わたしの村をつくる",
    goToMyVillage: "わたしの村へ",
    visitVillage: "村をのぞく",
    recruitMore: "住民をもっと募集する",
    villageOf: (owner: string) => `${owner}の村`,
    share: "シェア",
    copied: "コピーしました",
    copyLinkPrompt: "下のリンクをコピーしてください",
    networkError: "接続が不安定です。もう一度お試しください。",
    retryLater: "しばらくしてからもう一度お試しください。",
  },
});
