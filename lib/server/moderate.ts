import "server-only";
import { moderateWithLlm, type TextKind } from "./llm";

// 직접 쓴 글(캐릭터 이름, 닉네임, q17 명장면, q20 응원 한마디) 필터.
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
  "꺼져",
  "뒤져",
  "찐따",
  "한남",
  "한녀",
  "fuck",
  "shit",
];

/** 금칙어만 본다. 보여 줘도 되는 글이면 true */
export function passesWordList(text: string): boolean {
  const compact = text.toLowerCase().replace(/[\s.,!?~\-_*·]/g, "");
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
