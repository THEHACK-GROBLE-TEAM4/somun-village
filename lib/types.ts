/**
 * 공용 타입. A와 B가 함께 쓰는 파일이라, 바꿀 때는 상대에게 알린다.
 */

/** 문항 id: "q1" ~ "q20". 문구가 바뀌어도 id는 그대로 둔다. */
export type QuestionId = `q${number}`;

/**
 * 한 친구의 응답. 객관식은 선택지 id, 주관식(q17, q20)은 입력한 글.
 * 예: { q1: "cold", q3: "cat", q17: "축제 무대" }
 */
export type Answers = Record<QuestionId, string>;

/**
 * 캐릭터 파츠. 값은 파츠 id.
 * 모양은 B가 정한다 (lib/character/parts.ts 의 answersToParts 결과). 아래는 기획서 표 기준 초안.
 */
export type Parts = {
  body: string; // q3 동물
  eyes: string; // q1 첫인상
  expression: string; // q11 텐션
  weather: string; // q4 날씨
  drink: string; // q5 음료
  item: string; // q7 팀플 포지션
};

/** 마을 — 방문자 누구나 읽을 수 있는 정보만 담는다. 관리용 토큰은 여기에 없다. */
export type Village = {
  id: string;
  ownerName: string;
  residentCount: number;
  /** 결제해서 연 리포트의 최신 버전. 0이면 아직 잠겨 있다. */
  reportVersion: number;
  createdAt: number;
};

/** 주민 — 방문자에게 보여도 되는 정보만. 응답 내용(answers)은 들어 있지 않다. */
export type Resident = {
  id: string;
  villageId: string;
  parts: Parts;
  /** 친구가 지어 준 캐릭터 이름 */
  name: string;
  /** 한 줄 소개 */
  intro: string;
  /** 말풍선 대사 */
  lines: string[];
  /** 프로필 카드 칭호를 정하는 q16 선택지 id */
  title: string;
  /** 성격 태그를 정하는 q8~q10 선택지 id */
  tags: string[];
  /** 올해의 명장면 (q17). 필터를 통과하지 못하면 null */
  scene: string | null;
  /** 말풍선 빈도를 정하는 q6 선택지 id */
  chatStyle: string;
  /** 집 위치를 정하는 q18 선택지 id */
  closeness: string;
  /** 설문한 친구의 닉네임. 익명이면 null */
  nickname: string | null;
  createdAt: number;
};

/** 주민을 등록할 때 설문 화면이 넘기는 값 */
export type NewResident = {
  answers: Answers;
  parts: Parts;
  name: string;
  intro: string;
  lines: string[];
  /** 익명이면 null */
  nickname: string | null;
};

/** 캐릭터 이름 후보·소개·대사 (LLM 생성, 실패하면 기본 문구) */
export type CharacterText = {
  nameCandidates: string[];
  intro: string;
  lines: string[];
};

/** 이장님 집 상태: 평소 / 5명 달성 후 공사 중 / 결제 후 완공 */
export type MayorHouseState = "empty" | "building" | "done";

export type Rarity = "common" | "rare" | "epic" | "legendary";

/** 특별 캐릭터 — 문항별 최다 응답으로 만든 "친구들이 보는 진짜 나" */
export type SpecialCharacter = {
  parts: Parts;
  title: string;
  rarity: Rarity;
};

/** 리포트. 세부 구성은 A가 리포트를 만들면서 채운다. */
export type Report = {
  villageId: string;
  version: number;
  residentCount: number;
  specialCharacter: SpecialCharacter;
  /** 문항별 응답 분포. 예: { q9: { hold: 4, face: 2 } } */
  stats: Record<QuestionId, Record<string, number>>;
  createdAt: number;
};
