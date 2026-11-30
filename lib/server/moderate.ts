import "server-only";
import { moderateWithLlm, type TextKind } from "./llm";

// 직접 쓴 글(캐릭터 이름, 닉네임, q19 명장면, q20 응원 한마디) 필터. 친구는 한국어·영어·일본어 어느 말로든 쓸 수 있다.
// 1) 금칙어 목록으로 먼저 거르고 2) 통과한 글만 LLM(Haiku)에게 한 번에 묻는다.
// LLM 키가 없거나 호출이 실패하면 금칙어 결과만 쓴다.
const BLOCKED = [
  "시발",
  "씨발",
  "ㅅㅂ",
  "병신",
  "ㅂㅅ",
  "좆",
  "존나",
  "ㅈㄴ",
  "개새",
  "새끼",
  "지랄",
  "ㅈㄹ",
  "뒤져",
  "찐따",
  "한남",
  "한녀",
  // 영어: 욕설·혐오 표현 중 평범한 단어 안에 거의 들어가지 않는 것만 (애매한 건 LLM 이 본다)
  "fuck",
  "shit",
  "bitch",
  "cunt",
  "asshole",
  "nigger",
  "nigga",
  "faggot",
  "retard",
  "whore",
  "slut",
  "killyourself",
  // 일본어: 위협·차별 표현 (띄어쓰기를 지운 뒤 비교한다)
  "死ね",
  "氏ね",
  "殺すぞ",
  "キチガイ",
  "きちがい",
];

/**
 * 금칙어를 품고 있지만 평범하게 쓰는 말. 금칙어를 보기 전에 지운다.
 * 일본어 "死ねる·死ねない"는 "尊くて死ねる(너무 좋아서 죽겠다)", "まだ死ねない" 처럼 흔히 쓴다
 */
const ALLOWED = /死ね(?:る|ない|なかっ|ます|ば)/g;

/** 금칙어만 본다. 보여 줘도 되는 글이면 true */
export function passesWordList(text: string): boolean {
  const compact = text.toLowerCase().replace(/[\s.,!?~\-_*·。、！？・＊]/g, "").replace(ALLOWED, "");
  return !BLOCKED.some((word) => compact.includes(word));
}

/** 글 여러 개를 판정한다. 순서대로 보여 줘도 되면 true */
export async function checkTexts(
  items: { kind: TextKind; text: string }[],
): Promise<boolean[]> {
  const byWords = items.map((item) => passesWordList(item.text));
  const toAsk = items.filter((_, i) => byWords[i]);
  const byLlm = await moderateWithLlm(toAsk);
  if (!byLlm) return byWords;
  let next = 0;
  return byWords.map((ok) => (ok ? byLlm[next++] : false));
}
