/**
 * 공용 타입. A와 B가 함께 쓰는 파일이라, 바꿀 때는 상대에게 알린다.
 */

import type { Locale } from "./i18n/locale.ts";

/** 문항 id: "q1" ~ "q20". 문구가 바뀌어도 id는 그대로 둔다. */
export type QuestionId = `q${number}`;

/**
 * 한 친구의 응답. 객관식은 선택지 id, 주관식(q19, q20)은 입력한 글.
 * 예: { q1: "gentle", q3: "cat", q19: "축제 무대에서 같이 춤춘 날" }
 * 어느 문항이 무엇에 쓰이는지는 lib/survey/roles.ts 를 본다.
 */
export type Answers = Record<QuestionId, string>;

/**
 * 캐릭터 파츠. 값은 파츠 id = PNG 파일 이름 뒷부분 (예: eyes "gentle" → /characters/eyes_gentle.png).
 * 모양은 B가 정한다 (lib/character/parts.ts 의 answersToParts 결과). 아직 정해지지 않은 파츠는 "none".
 */
export type Parts = {
  body: string; // q3 동물 (팔도 이 값을 따른다)
  eyes: string; // q1 첫인상
  mouth: string; // q8 텐션 그래프
  item: string; // q12 유튜브 채널 (손에 든 물건)
  acc: string; // q11 좀비 사태 (머리 소품)
  icon: string; // q5 단톡방 (머리 옆 아이콘)
};

/** 마을 — 방문자 누구나 읽을 수 있는 정보만 담는다. 관리용 토큰은 여기에 없다. */
export type Village = {
  id: string;
  ownerName: string;
  residentCount: number;
  /** 결제해서 연 리포트의 최신 버전. 0이면 아직 잠겨 있다. */
  reportVersion: number;
  /** 이장님(특별 캐릭터) 생김새. 리포트가 만들어지면 채워지고, 방문자도 마을에서 본다 */
  specialParts?: Parts | null;
  /** 최신 리포트를 만들 때의 주민 수. 지금 주민 수와의 차이가 "지난 리포트 이후 새 주민" */
  reportResidentCount?: number | null;
  /**
   * 마을 언어 (주인이 마을을 만든 첫 화면 언어). 친구 설문·리포트·캐릭터 문구·링크 미리보기가 이 언어.
   * 2026-11-30 전에 만든 마을에는 없다 = 한국어 (toLocale 로 읽는다)
   */
  locale?: Locale;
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
  /** 프로필 카드 칭호를 정하는 q17(너한테 어떤 사람) 선택지 id */
  title: string;
  /** 성격 태그를 정하는 q6·q7·q10 선택지 id */
  tags: string[];
  /** 올해의 명장면 (q19, 50자). 필터를 통과하지 못하면 null */
  scene: string | null;
  /** 말풍선 빈도를 정하는 q5(단톡방) 선택지 id */
  chatStyle: string;
  /** 집 위치를 정하는 q2(친해지는 데 걸릴 줄 안 시간) 선택지 id */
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

/** 이장님 집 상태: 평소 / 리포트 조건(MIN_RESIDENTS_FOR_REPORT명) 달성 후 공사 중 / 결제 후 완공 */
export type MayorHouseState = "empty" | "building" | "done";

/** 설문 영역 (기획서 "설문 설계 > 구성") */
export type Domain = "image" | "personality" | "year2026" | "relation";

/**
 * 리포트에 들어가는 값은 문구가 아니라 선택지 id 다.
 * 화면에 보여 줄 때 문항 정의(B)에서 문구로 바꾼다. 응답이 하나도 없으면 null.
 */
export type ChoiceId = string | null;

/** 특별 캐릭터 — 문항별 최다 응답으로 만든 "친구들이 보는 진짜 나" */
export type SpecialCharacter = {
  /** 파츠별로 주민들 캐릭터에서 가장 많이 나온 값 */
  parts: Parts;
  /** 칭호 재료: q15 올해 키워드 + q17 너한테 어떤 사람 (예: "갓생 비타민") */
  award: ChoiceId;
  keyword: ChoiceId;
  /** q12 유튜브 채널 주제 (필드 이름은 예전 "장르" 그대로 둔다: 저장된 리포트와 맞추려고) */
  genre: ChoiceId;
  /** q14 말버릇 */
  catchphrase: ChoiceId;
  /** q18 내년에 바라는 삶 */
  keyword2027: ChoiceId;
  /** 영역별 일치도 0~1 (LLM 분석 입력용. 카드에는 보여 주지 않는다) */
  domainMatch: Record<Domain, number>;
  /** 전체 일치도 0~1 (LLM 분석 입력용. 카드에는 보여 주지 않는다) */
  overallMatch: number;
  /**
   * 카드 "모두가 인정한 나": 친구들 답이 가장 많이 모인 문항. 없으면 null.
   * 이 필드가 생기기 전에 저장된 리포트에는 없다(undefined) — 화면은 null과 같게 다룬다.
   */
  consensus?: ConsensusQuestion | null;
  /** 카드 "알쏭달쏭한 나": 친구들 답이 가장 팽팽하게 갈린 문항. 없으면 null (예전 리포트는 undefined) */
  mystery?: MysteryQuestion | null;
  /** 카드 "찰떡 N문항": 친구 절반 넘게 같은 답을 고른 객관식 문항 수 (예전 리포트는 undefined) */
  agreedCount?: number;
  /** 카드 "첫인상 → 지금": 두 문항의 최다 답과 그 답을 고른 친구 수 (예전 리포트는 undefined) */
  impression?: ImpressionShift | null;
  /**
   * 카드 성격 온도와 능력치. 저장하지 않고 화면에서 응답 분포로 계산한다 (lib/report/card.ts withCardStats).
   * 2026-11-29 잠깐 저장된 예전 모양({warmth, energy, humor, grit})이 남아 있을 수 있지만 화면은 쓰지 않는다
   */
  abilities?: Abilities | null;
};

/** 한 문항의 최다 답과 그 답을 고른 친구 수 / 답한 친구 수 */
export type TopChoice = { choiceId: string; count: number; answered: number };

/** 첫인상(q1) → 지금(q4) */
export type ImpressionShift = { before: TopChoice | null; after: TopChoice | null };

/** 능력치 후보 (카드에는 그 사람이 두드러진 3개만 나온다) */
export type AbilityKey = "energy" | "humor" | "grit" | "leader" | "quirky" | "empathy" | "homebody";

/** 카드 능력치. warmth: 성격 온도 0 차가움 ~ 100 따뜻함 (모든 카드 공통), top: 두드러진 능력치 3개 (0~100) */
export type Abilities = { warmth: number; top: { key: AbilityKey; score: number }[] };

/** 모두가 인정한 나 */
export type ConsensusQuestion = {
  questionId: QuestionId;
  choiceId: string;
  /** 최다 답을 고른 친구 수 */
  count: number;
  /** 이 문항에 답한 친구 수 */
  answered: number;
};

/** 알쏭달쏭한 나 */
export type MysteryQuestion = {
  questionId: QuestionId;
  /** 많이 나온 순서(같은 수면 먼저 나온 순서), 최대 3개 */
  top: { choiceId: string; count: number }[];
  /** 이 문항에 답한 친구 수 */
  answered: number;
};

/** 의견이 갈린 문항 */
export type SplitQuestion = {
  questionId: QuestionId;
  /** 많이 나온 순서대로 위 두 개 */
  top: { choiceId: string; count: number }[];
  /** 가장 많이 나온 답의 비율 0~1 (낮을수록 많이 갈림) */
  topShare: number;
};

/** 리포트. 결제 시점(또는 재분석 시점)의 응답으로 만든 스냅숏이다. */
export type Report = {
  villageId: string;
  version: number;
  residentCount: number;
  specialCharacter: SpecialCharacter;
  /** 객관식 문항별 응답 분포. 예: { q9: { hold: 4, face: 2 } } */
  stats: Record<QuestionId, Record<string, number>>;
  /** 첫인상(q1 최다) → 지금 보는 모습(q4 최다) */
  firstImpression: { before: ChoiceId; after: ChoiceId };
  /** 의견이 갈린 문항 TOP 3 */
  splitQuestions: SplitQuestion[];
  /** 친구들이 꼽은 명장면 (q19, 필터 통과한 것만). 같은 글은 묶어서 센다 */
  scenes: { text: string; count: number }[];
  /** 응원 한마디 전체 (q20, 필터 통과한 것만) */
  cheers: string[];
  /**
   * 다시 받은 리포트(v2~)만: 지난 버전 이후 1등 답이 바뀐 객관식 문항.
   * 첫 리포트와 이 필드가 생기기 전(2026-11-29)에 만든 리포트에는 없다(undefined)
   */
  changes?: ReportChange[];
  /**
   * 분석 본문 (LLM이 위 집계만 근거로 쓴 글).
   * pending: 아직 없거나 쓰는 중 / ready: 있음 / failed: 실패 (화면은 집계만으로 된 기본 리포트를 보여 준다)
   */
  analysisStatus: "pending" | "ready" | "failed";
  analysis: ReportAnalysis | null;
  /** 분석을 쓰기 시작한 시각 (두 요청이 동시에 쓰지 않도록). 끝나면 null */
  analysisStartedAt: number | null;
  /** 분석을 다 쓴(또는 실패한) 시각과 걸린 시간(ms) */
  analysisFinishedAt: number | null;
  analysisMs: number | null;
  createdAt: number;
};

/** 지난 리포트 이후 1등 답이 바뀐 문항 (before: 그때 1등, after: 지금 1등) */
export type ReportChange = { questionId: QuestionId; before: string | null; after: string };

/**
 * 결제 전에 마을 주인에게 보여 주는 맛보기 (주인만 받는다).
 * 답한 친구가 누구인지 짐작되지 않도록 주민이 MIN_RESIDENTS_FOR_REPORT명 이상일 때만 만든다.
 * - locked: 아직 리포트를 안 연 마을. 실제 집계 중 일부만 공개하고 나머지는 잠근다
 * - update: 리포트를 연 뒤 새 주민이 온 마을. 무엇이 바뀌었는지는 숨기고 몇 개가 바뀌었는지만
 */
export type ReportTeaser =
  | {
      kind: "locked";
      residentCount: number;
      /** 첫인상(q1) 1등 답. 지금(q4)은 잠근다 */
      impression: TopChoice | null;
      /** 필터를 통과한 응원 수와, 앞 몇 글자만 자른 미리보기 (최대 2개) */
      cheerCount: number;
      cheerPreviews: string[];
      /** 친구들 의견이 가장 팽팽하게 갈린 문항 (답은 잠근다) */
      mysteryQuestionId: QuestionId | null;
      /** 친구 절반 넘게 같은 답을 고른 문항 수 */
      agreedCount: number;
      /** 리포트 분량 안내용: 통계가 있는 객관식 문항 수, 명장면 수 */
      statsCount: number;
      sceneCount: number;
    }
  | {
      kind: "update";
      /** 지난 리포트 이후 새 주민 수 */
      newResidents: number;
      /** 1등 답이 바뀐 문항 수와 그 문항들 (답은 잠근다) */
      changedCount: number;
      changedQuestionIds: QuestionId[];
      /** 새 주민이 남긴 응원 수 (필터 통과한 것만) */
      newCheers: number;
    };

/** 리포트 분석 본문. 존댓말 분석체, 모든 해석에 집계 숫자를 근거로 단다 */
export type ReportAnalysis = {
  /** 칭호 (12자 이내) */
  title: string;
  /** 총평 */
  summary: string;
  /** 본문 5개 절: 첫인상과 지금 / 일하고 움직이는 방식 / 감정과 관계 / 친구마다 다르게 보이는 얼굴 / 2026년이라는 시간 */
  sections: { heading: string; body: string }[];
  /** 강점 3개 */
  strengths: string[];
  /** 성장 포인트 2개 */
  growth: string[];
  /** 2027년을 위한 제언 */
  advice2027: string;
};
