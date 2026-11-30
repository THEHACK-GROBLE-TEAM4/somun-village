/**
 * 글자 수 한도로 자르기 (LLM 이 쓴 캐릭터 문구·리포트 칭호).
 * 한도를 넘으면 이 순서로 자른다:
 * 1. 한도 안의 마지막 문장 끝(. ! ? 。 ！ ？)이 한도의 40% 뒤에 있으면 거기까지 (문장이 중간에 끊기지 않게)
 * 2. 한도 바로 뒤가 띄어쓰기면 한도까지, 아니면 마지막 띄어쓰기 (단어 중간에서 끊기지 않게)
 * 3. 띄어쓰기가 없으면(일본어) 마지막 、，까지
 * 4. 그래도 없으면 한도에서 그냥 자른다. 끝에 남은 쉼표 같은 부호는 뗀다.
 * node --test 에서도 불러오므로 다른 모듈을 가져오지 않는다.
 */
export function clip(value: string, max: number): string {
  const text = value.trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const sentence = lastIndexOfAny(cut, /[.!?。！？](?=\s|$)|[。！？]/gu);
  if (sentence >= 0 && sentence + 1 >= max * 0.4) return cut.slice(0, sentence + 1);
  // 한도 바로 뒤가 띄어쓰기면 단어가 딱 끝난 것
  if (/\s/.test(text[max])) return trimTail(cut);
  const space = cut.search(/\s\S*$/);
  if (space >= max / 2) return trimTail(cut.slice(0, space));
  const comma = lastIndexOfAny(cut, /[、，]/gu);
  if (comma >= max / 2) return trimTail(cut.slice(0, comma));
  return trimTail(cut);
}

/** 정규식에 맞는 마지막 위치 (없으면 -1) */
function lastIndexOfAny(text: string, pattern: RegExp): number {
  let last = -1;
  for (const m of text.matchAll(pattern)) last = m.index;
  return last;
}

const trimTail = (text: string) => text.replace(/[\s,;:·、，\-–—]+$/u, "");
