/**
 * 화면 문구 사전. 영역마다 lib/i18n/messages/<영역>.ts 에 { ko, en, ja } 를 둔다.
 *
 *   export const ownerText = defineMessages({
 *     ko: { title: "마을 관리", residentsLeft: (n: number) => `${n}명만 더 모이면` },
 *     en: { title: "Manage village", residentsLeft: (n: number) => `${n} more to go` },
 *     ja: { ... },
 *   });
 *   const t = useMessages(ownerText);   // 화면(클라이언트)
 *   const t = ownerText[locale];        // 서버
 *
 * ko 가 기준이고 en·ja 는 같은 모양이어야 한다 (빠지면 타입 오류).
 */
import type { Locale } from "./locale";

export function defineMessages<T>(messages: { ko: T; en: NoInfer<T>; ja: NoInfer<T> }): Record<Locale, T> {
  return messages;
}
