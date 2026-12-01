/**
 * 화면 문구 사전. 영역마다 lib/i18n/messages/<영역>.ts 에 둔다.
 *
 *   export const ownerText = defineMessages({
 *     ko: { title: "마을 관리", residentsLeft: (n: number) => `${n}명만 더 모이면` },
 *   });
 *   const t = useMessages(ownerText);   // 화면(클라이언트)
 *   const t = ownerText[locale];        // 서버
 */
import type { Locale } from "./locale";

export function defineMessages<T>(messages: Record<Locale, T>): Record<Locale, T> {
  return messages;
}
