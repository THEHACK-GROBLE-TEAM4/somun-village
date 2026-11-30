/** 언어별 숫자·가격 표기 */
import { PRICE_BASIC_REPORT } from "@/lib/constants";
import type { Locale } from "./locale";

/**
 * 리포트 가격 표시. 실제 결제는 그로블 원화 결제창이라 금액은 원화 그대로 보여 준다.
 * ko "2,900원" / en·ja "₩2,900"
 */
export function formatPrice(locale: Locale, amount = PRICE_BASIC_REPORT): string {
  const n = amount.toLocaleString("en-US");
  return locale === "ko" ? `${n}원` : `₩${n}`;
}
