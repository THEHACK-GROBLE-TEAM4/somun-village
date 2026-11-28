/** 리포트를 결제할 수 있는 최소 주민 수 */
export const MIN_RESIDENTS_FOR_REPORT = 5;

/** 가격(원). 실제 결제 금액은 그로블 상품 설정이 기준이고, 여기는 화면 표시용이다. */
export const PRICE_BASIC_REPORT = 2900;

/**
 * 특별 캐릭터 희귀도 구간 (전체 일치도 0~1 기준, 이상이면 해당 등급).
 * 친구들 답이 잘 모일수록 희귀하다. 임시 값이라 테스트 후 조정한다.
 * 참고: 선택지 5~6개를 5명이 아무렇게나 고르면 일치도는 대략 0.4~0.5가 나온다.
 */
export const RARITY_THRESHOLDS = {
  legendary: 0.8,
  epic: 0.65,
  rare: 0.5,
} as const;
