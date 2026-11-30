/**
 * 글자 수 한도로 자르기 (LLM 이 쓴 캐릭터 문구·리포트 칭호).
 * 한도를 넘으면 단어 중간에서 끊기지 않게 한도 안의 마지막 띄어쓰기에서 자른다.
 * 띄어쓰기가 없거나 너무 앞에 있으면(일본어처럼) 한도에서 그냥 자른다. 끝에 남은 쉼표 같은 부호는 뗀다.
 * node --test 에서도 불러오므로 다른 모듈을 가져오지 않는다.
 */
export function clip(value: string, max: number): string {
  const text = value.trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  // 한도 바로 뒤가 띄어쓰기면 단어가 딱 끝난 것
  if (/\s/.test(text[max])) return trimTail(cut);
  const space = cut.search(/\s\S*$/);
  return trimTail(space >= max / 2 ? cut.slice(0, space) : cut);
}

const trimTail = (text: string) => text.replace(/[\s,;:·、，\-–—]+$/u, "");
