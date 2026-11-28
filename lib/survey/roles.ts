/**
 * 문항의 역할 (담당: B, A의 서버·리포트도 이 파일을 본다).
 *
 * "몇 번 문항이 무엇에 쓰이는지"를 여기 한 곳에 모은다. 문항 순서나 구성이 바뀌면 이 파일만 고친다.
 * 서버(lib/server), 리포트 집계(lib/report), 마을·카드 화면은 문항 번호를 직접 쓰지 않고 여기 이름을 쓴다.
 *
 * node --test(리포트 집계 테스트)에서도 불러오므로 경로 별칭(@/) 없이 타입만 가져온다.
 */
import type { Domain, QuestionId } from "../types.ts";

export const ROLE = {
  /** 첫인상 → 캐릭터 눈, 리포트 "첫인상에서 지금까지"의 처음 */
  impression: "q1",
  /** 친해지는 데 걸릴 줄 안 시간 → 마을 속 집 위치 */
  closeness: "q2",
  /** 동물 → 캐릭터 몸·팔 */
  animal: "q3",
  /** 지금 보는 모습 → 리포트 "첫인상에서 지금까지"의 지금 */
  now: "q4",
  /** 단톡방 → 머리 옆 아이콘, 마을 말풍선 빈도 */
  chat: "q5",
  /** 텐션 그래프 → 캐릭터 입 */
  tension: "q8",
  /** 좀비 사태 → 머리 소품 */
  zombie: "q11",
  /** 유튜브 채널 → 손에 든 물건, 특별 카드 "유튜브 채널" 칸 */
  channel: "q12",
  /** 많이 한 말 → 말버릇 */
  catchphrase: "q14",
  /** 올해 키워드 → 칭호 앞부분 */
  keyword: "q15",
  /** 너한테 어떤 사람 → 프로필 칭호, 리포트 칭호 뒷부분 */
  award: "q17",
  /** 내년 바람 → 2027 키워드 */
  wish2027: "q18",
  /** 기억에 남는 순간 (주관식) → 올해의 명장면 */
  scene: "q19",
  /** 응원 한마디 (주관식) */
  cheer: "q20",
} as const satisfies Record<string, QuestionId>;

/** 프로필 카드 성격 태그 (화났을 때, 고민 상담, 숨겨진 매력) */
export const TAG_QUESTIONS: readonly QuestionId[] = ["q6", "q7", "q10"];

/** 주관식 문항. 분포·일치도 계산에서 뺀다. */
export const FREE_TEXT_QUESTIONS: readonly QuestionId[] = ["q19", "q20"];

/** 주관식 글자 수 */
export const SCENE_MAX = 50;
export const CHEER_MAX = 40;

/** 문항 → 리포트 일치도 영역 (주관식은 없음) */
export const DOMAIN_OF: Partial<Record<QuestionId, Domain>> = {
  q1: "image",
  q3: "image",
  q4: "image",
  q9: "image",
  q5: "personality",
  q6: "personality",
  q7: "personality",
  q8: "personality",
  q10: "personality",
  q11: "year2026",
  q12: "year2026",
  q13: "year2026",
  q14: "year2026",
  q15: "year2026",
  q16: "year2026",
  q2: "relation",
  q17: "relation",
  q18: "relation",
};
