/** 받침 있으면 withFinal, 없으면 withoutFinal (예: josa("세은", "을", "를") → "을") */
export function josa(word: string, withFinal: string, withoutFinal: string) {
  const last = word.charCodeAt(word.length - 1);
  if (last < 0xac00 || last > 0xd7a3) return withoutFinal;
  return (last - 0xac00) % 28 > 0 ? withFinal : withoutFinal;
}
