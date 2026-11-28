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
  /** 이장님(특별 캐릭터) 생김새. 리포트가 만들어지면 채워지고, 방문자도 마을에서 본다 */
  specialParts?: Parts | null;
  /** 최신 리포트를 만들 때의 주민 수. 지금 주민 수와의 차이가 "지난 리포트 이후 새 주민" */
  reportResidentCount?: number | null;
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
  /** 칭호 재료: q16 상 + q13 올해 키워드 (예: "갓생 성실상") */
  award: ChoiceId;
  keyword: ChoiceId;
  /** q14 올해의 장르 */
  genre: ChoiceId;
  /** q15 말버릇 */
  catchphrase: ChoiceId;
  /** q19 2027 키워드 */
  keyword2027: ChoiceId;
  /** 영역별 일치도 0~1 */
  domainMatch: Record<Domain, number>;
  /** 전체 일치도 0~1 */
  overallMatch: number;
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
  /** 첫인상(q1 최다) → 지금(q2 최다) */
  firstImpression: { before: ChoiceId; after: ChoiceId };
  /** 의견이 갈린 문항 TOP 3 */
  splitQuestions: SplitQuestion[];
  /** 친구들이 꼽은 명장면 (q17, 필터 통과한 것만). 같은 글은 묶어서 센다 */
  scenes: { text: string; count: number }[];
  /** 응원 한마디 전체 (q20, 필터 통과한 것만) */
  cheers: string[];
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
