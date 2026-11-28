/**
 * 답 → 캐릭터 파츠 매핑표 (담당: B).
 *
 * answersToParts는 순수 함수다. A의 특별 캐릭터도 "문항별 최다 응답"을 여기에 넣어서 만든다.
 * 키는 선택지 id라서 문구를 바꿔도 매핑은 그대로다. 선택지를 추가하면 여기도 함께 채운다.
 *
 * 아직 답하지 않은 문항의 파츠는 NONE이다. 설문 중 실루엣은 이 상태로 그린다.
 */
import type { Answers, Parts, QuestionId } from "@/lib/types";

/** 아직 정해지지 않은 파츠 */
export const NONE = "none";

/** Q3 동물 → 몸 */
export const BODY_BY_ANSWER: Record<string, string> = {
  cat: "cat",
  dog: "dog",
  quokka: "quokka",
  fox: "fox",
  bear: "bear",
  sloth: "sloth",
};

/** Q1 첫인상 → 눈 모양 */
export const EYES_BY_ANSWER: Record<string, string> = {
  cold: "sharp", // 차가워 보였음 → 날카로운 눈
  gentle: "round", // 순해 보였음 → 동그란 눈
  loud: "sparkle", // 시끄러워 보였음 → 반짝이는 큰 눈
  friendly: "smile", // 처음부터 친해질 것 같았음 → 웃는 눈
  forgot: "dot", // 솔직히 기억 안 남 → 점 눈
};

/** Q11 텐션 → 표정 (입, 볼, 눈꺼풀) */
export const EXPRESSION_BY_ANSWER: Record<string, string> = {
  always_high: "grin", // 항상 높음 → 활짝 웃는 입
  close_only: "shy", // 친한 사람 앞에서만 폭발 → 수줍은 볼
  night: "sleepy", // 밤에만 높음 → 졸린 눈
  calm: "calm", // 늘 잔잔함 → 잔잔한 미소
};

/** Q4 날씨 → 머리 위 날씨 효과 */
export const WEATHER_BY_ANSWER: Record<string, string> = {
  sunny: "sun",
  cloudy: "cloud",
  shower: "rain",
  rainbow: "rainbow",
  typhoon: "swirl",
  fog: "mist",
};

/** Q5 음료 → 손에 든 음료 */
export const DRINK_BY_ANSWER: Record<string, string> = {
  americano: "iced_coffee",
  strawberry_latte: "strawberry_latte",
  energy: "energy_can",
  greentea: "tea_cup",
  cola: "cola",
  water: "water_bottle",
};

/** Q7 팀플 포지션 → 모자·소품 */
export const ITEM_BY_ANSWER: Record<string, string> = {
  leader: "captain_hat", // 리더 → 선장 모자
  idea: "bulb_pin", // 아이디어 뱅크 → 전구 머리핀
  deadline: "hourglass", // 마감 요정 → 모래시계 핀
  mood: "party_hat", // 분위기 담당 → 고깔모자
  solver: "beanie", // 조용한 해결사 → 털모자
};

/** 파츠 필드 → 그 파츠를 정하는 문항과 매핑표. 설문 화면의 "파츠가 붙는" 연출도 이걸 본다. */
export const PART_SOURCES: Record<
  keyof Parts,
  { question: QuestionId; table: Record<string, string> }
> = {
  body: { question: "q3", table: BODY_BY_ANSWER },
  eyes: { question: "q1", table: EYES_BY_ANSWER },
  expression: { question: "q11", table: EXPRESSION_BY_ANSWER },
  weather: { question: "q4", table: WEATHER_BY_ANSWER },
  drink: { question: "q5", table: DRINK_BY_ANSWER },
  item: { question: "q7", table: ITEM_BY_ANSWER },
};

/** 답 → 파츠. 답이 없거나 모르는 선택지면 그 파츠는 NONE. */
export function answersToParts(answers: Partial<Answers>): Parts {
  const pick = (key: keyof Parts) => {
    const { question, table } = PART_SOURCES[key];
    const answer = answers[question];
    return (answer && table[answer]) || NONE;
  };
  return {
    body: pick("body"),
    eyes: pick("eyes"),
    expression: pick("expression"),
    weather: pick("weather"),
    drink: pick("drink"),
    item: pick("item"),
  };
}

/** 이 문항이 캐릭터 생김새를 바꾸는지 (설문 화면 연출용) */
export function partForQuestion(questionId: QuestionId): keyof Parts | null {
  for (const [key, source] of Object.entries(PART_SOURCES)) {
    if (source.question === questionId) return key as keyof Parts;
  }
  return null;
}

/** Q18 친밀감 → 마을 속 집 구역 */
export type HouseZone = "plaza" | "alley" | "hill" | "edge";

export const HOUSE_ZONE_BY_ANSWER: Record<string, HouseZone> = {
  five_min: "plaza", // 5분 → 광장 바로 옆
  one_meal: "alley", // 밥 한 끼 → 가까운 골목
  one_semester: "hill", // 한 학기 → 언덕 위
  still: "edge", // 아직도 친해지는 중 → 마을 끝
};

export function houseZone(closeness: string): HouseZone {
  return HOUSE_ZONE_BY_ANSWER[closeness] ?? "alley";
}
