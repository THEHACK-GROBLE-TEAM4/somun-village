/**
 * 답 → 캐릭터 파츠 매핑표 (담당: B).
 *
 * answersToParts는 순수 함수다. A의 특별 캐릭터도 "파츠별 최다 값"으로 이 결과를 그대로 쓴다.
 * 키는 선택지 id라서 문구를 바꿔도 매핑은 그대로다. 선택지를 추가하면 여기와 PNG(tools/character-parts)를 함께 채운다.
 *
 * 파츠 값 = PNG 파일 이름 뒷부분. 예: eyes "gentle" → /characters/eyes_gentle.png
 * 아직 답하지 않은 문항의 파츠는 NONE이다 (설문 중에는 답한 파츠만 붙는다).
 */
import { ROLE } from "@/lib/survey/roles";
import type { Answers, Parts, QuestionId } from "@/lib/types";

/** 아직 정해지지 않은 파츠 */
export const NONE = "none";

/** Q3 동물 → 몸·팔 */
export const BODY_BY_ANSWER: Record<string, string> = {
  dog: "dog",
  cat: "cat",
  rabbit: "rabbit",
  bear: "bear",
  trex: "trex",
};

/** Q1 첫인상 → 눈 */
export const EYES_BY_ANSWER: Record<string, string> = {
  chic: "chic", // 시크하고 도도해 보였음 → 가늘고 끝이 올라간 눈
  gentle: "gentle", // 순하고 다정해 보였음 → 동그란 눈
  smart: "smart", // 똑똑해 보였음 → 동그란 안경
  bright: "bright", // 밝고 활발해 보였음 → 반짝이는 큰 눈
  quirky: "quirky", // 엉뚱하고 재밌어 보였음 → 윙크
};

/** Q8 텐션 그래프 → 입 */
export const MOUTH_BY_ANSWER: Record<string, string> = {
  always_max: "open", // 늘 최고치 → 활짝 연 입
  close_only: "cat", // 친한 사람 앞에서만 급상승 → ω 입
  rising: "smile", // 시간이 지날수록 상승 → 미소
  flat: "flat", // 잔잔한 일직선 → 일자 입
  roller: "wavy", // 롤러코스터 → 물결 입
};

/** Q12 유튜브 채널 → 손에 든 물건 */
export const ITEM_BY_ANSWER: Record<string, string> = {
  fashion: "mirror",
  mukbang: "donut",
  workout: "dumbbell",
  variety: "mic",
  godsaeng: "coffee",
};

/** Q11 좀비 사태 → 머리 소품 */
export const ACC_BY_ANSWER: Record<string, string> = {
  leader: "flag",
  survivor: "helmet",
  first_out: "bandage",
  zombie_friend: "heartpin",
  napping: "nightcap",
};

/** Q5 단톡방 → 머리 옆에 떠 있는 아이콘 */
export const ICON_BY_ANSWER: Record<string, string> = {
  mood_maker: "popper",
  reactor: "heart",
  infobot: "bulb",
  ghost: "dots",
  bungae: "bolt",
};

/** 파츠 필드 → 그 파츠를 정하는 문항과 매핑표. 설문 화면의 "파츠가 붙는" 연출도 이걸 본다. */
export const PART_SOURCES: Record<keyof Parts, { question: QuestionId; table: Record<string, string> }> = {
  body: { question: ROLE.animal, table: BODY_BY_ANSWER },
  eyes: { question: ROLE.impression, table: EYES_BY_ANSWER },
  mouth: { question: ROLE.tension, table: MOUTH_BY_ANSWER },
  item: { question: ROLE.channel, table: ITEM_BY_ANSWER },
  acc: { question: ROLE.zombie, table: ACC_BY_ANSWER },
  icon: { question: ROLE.chat, table: ICON_BY_ANSWER },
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
    mouth: pick("mouth"),
    item: pick("item"),
    acc: pick("acc"),
    icon: pick("icon"),
  };
}

/** 이 문항이 캐릭터 생김새를 바꾸는지 (설문 화면 연출용) */
export function partForQuestion(questionId: QuestionId): keyof Parts | null {
  for (const [key, source] of Object.entries(PART_SOURCES)) {
    if (source.question === questionId) return key as keyof Parts;
  }
  return null;
}

/** Q2 친해지는 데 걸릴 줄 안 시간 → 마을 속 집 구역 */
export type HouseZone = "plaza" | "alley" | "hill" | "edge";

export const HOUSE_ZONE_BY_ANSWER: Record<string, HouseZone> = {
  instant: "plaza", // 바로 친해질 거 같았음 → 광장 바로 옆
  one_week: "alley", // 자주 만나면 일주일 안에 → 가까운 골목
  one_semester: "hill", // 한 학기는 걸릴 줄 → 언덕 위
  three_months: "hill", // 3달은 걸릴 줄 → 언덕 위
  never: "edge", // 평생 못 친해질 줄 → 마을 끝
};

export function houseZone(closeness: string): HouseZone {
  return HOUSE_ZONE_BY_ANSWER[closeness] ?? "alley";
}
