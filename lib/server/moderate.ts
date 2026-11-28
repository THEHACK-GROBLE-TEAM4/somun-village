import "server-only";

// 주관식(q17 명장면, q20 응원 한마디) 필터.
// 지금은 금칙어 목록만 본다. LLM 키가 정해지면 여기서 LLM 판정을 함께 쓴다.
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

/** 보여 줘도 되는 글이면 true */
export async function isTextOk(text: string): Promise<boolean> {
  const compact = text.toLowerCase().replace(/[\s.,!?~\-_*·]/g, "");
  return !BLOCKED.some((word) => compact.includes(word));
}
