/**
 * 20문항 정의 (담당: B). 설문 화면, 답→파츠 매핑, 리포트 집계가 모두 이 파일을 본다.
 * 어느 문항이 어디에 쓰이는지는 roles.ts에 모아 두었다.
 *
 * 문구(template, label)는 자유롭게 고쳐도 되지만 id는 절대 바꾸지 않는다.
 * 저장된 응답과 집계가 id에 묶여 있어서, id가 바뀌면 이미 받은 응답이 깨진다.
 *
 * 문구 안의 {이름}은 마을 주인 이름으로, 바로 뒤의 {을/를}·{은/는}·{이/가}·{이랑/랑}은
 * 이름 끝 받침에 맞는 조사로 바뀐다 (renderText).
 */
import type { Answers, QuestionId } from "@/lib/types";
import { josa } from "./josa";
import { CHEER_MAX, SCENE_MAX } from "./roles";

export type Section = "impression" | "personality" | "imagine" | "year" | "message";

export const SECTION_LABELS: Record<Section, string> = {
  impression: "첫인상과 지금",
  personality: "성격",
  imagine: "만약에",
  year: "올해와 내년",
  message: "마음 전하기",
};

/** 이름이 없을 때(리포트·통계 화면) 쓰는 자리 표시 */
export const NAME_PLACEHOLDER = "○○";

/** "{이름}{을/를} 동물로 치면?" → "세은을 동물로 치면?" */
export function renderText(template: string, name: string): string {
  return template.replace(/\{이름\}(?:\{([^/{}]+)\/([^/{}]+)\})?/g, (_, withFinal, withoutFinal) =>
    withFinal ? name + josa(name, withFinal, withoutFinal) : name,
  );
}

export type ChoiceOption = {
  id: string;
  /** 이름 자리를 ○○로 채운 문구 (리포트·통계용) */
  label: string;
  /** {이름}이 들어 있을 수 있는 원래 문구 (설문 화면용) */
  template: string;
};

type Base = {
  id: QuestionId;
  section: Section;
  /** 이름 자리를 ○○로 채운 문구 (리포트·통계용) */
  text: string;
  /** {이름}이 들어 있는 원래 문구 (설문 화면용) */
  template: string;
};

export type ChoiceQuestion = Base & { kind: "choice"; options: ChoiceOption[] };
export type TextQuestion = Base & { kind: "text"; maxLength: number; placeholder: string };
export type Question = ChoiceQuestion | TextQuestion;

const choice = (
  id: QuestionId,
  section: Section,
  template: string,
  options: [string, string][],
): ChoiceQuestion => ({
  id,
  section,
  kind: "choice",
  template,
  text: renderText(template, NAME_PLACEHOLDER),
  options: options.map(([optionId, t]) => ({ id: optionId, template: t, label: renderText(t, NAME_PLACEHOLDER) })),
});

const text = (
  id: QuestionId,
  section: Section,
  template: string,
  maxLength: number,
  placeholder: string,
): TextQuestion => ({
  id,
  section,
  kind: "text",
  template,
  text: renderText(template, NAME_PLACEHOLDER),
  maxLength,
  placeholder,
});

export const QUESTIONS: Question[] = [
  // 첫인상과 지금
  choice("q1", "impression", "{이름}의 첫인상은?", [
    ["chic", "시크하고 도도해 보였음"],
    ["gentle", "순하고 다정해 보였음"],
    ["smart", "똑똑해 보였음"],
    ["bright", "밝고 활발해 보였음"],
    ["quirky", "엉뚱하고 재밌어 보였음"],
  ]),
  choice("q2", "impression", "처음엔 {이름}{이랑/랑} 얼마나 걸려야 친해질 줄 알았어?", [
    ["never", "평생 못 친해질 줄 알았음"],
    ["three_months", "3달은 걸릴 줄 알았음"],
    ["one_semester", "한 학기는 걸릴 줄 알았음"],
    ["one_week", "자주 만나면 일주일 안에 친해질 줄 알았음"],
    ["instant", "바로 친해질 거 같았음"],
  ]),
  choice("q3", "impression", "{이름}{을/를} 동물로 치면?", [
    ["dog", "강아지"],
    ["cat", "고양이"],
    ["rabbit", "토끼"],
    ["bear", "곰"],
    ["trex", "티라노"],
  ]),
  choice("q4", "impression", "지금 네가 보는 {이름}{은/는}?", [
    ["quiet", "생각보다 조용함"],
    ["warm", "생각보다 따뜻함"],
    ["funny", "생각보다 웃김"],
    ["clumsy", "생각보다 허당"],
    ["same", "첫인상 그대로"],
  ]),

  // 성격
  choice("q5", "personality", "단톡방에서 {이름}{은/는}?", [
    ["mood_maker", "분위기 메이커"],
    ["reactor", "리액션 담당"],
    ["infobot", "정보 공유봇"],
    ["ghost", "프로 읽씹+안읽씹러"],
    ["bungae", "번개러(오늘 몇 시에 어디 ㄱ)"],
  ]),
  choice("q6", "personality", "화났을 때 {이름}{은/는}?", [
    ["rarely", "화를 잘 안 냄"],
    ["direct", "바로 말함"],
    ["bottle", "티 안 내고 쌓아 둠"],
    ["food", "맛있는 거 먹으면 풀림"],
    ["explode", "폭발"],
  ]),
  choice("q7", "personality", "{이름}에게 고민 상담하면?", [
    ["listen", "열심히 들어 줌"],
    ["empathy", "최강 공감러"],
    ["solution", "해결책을 줌"],
    ["angry_together", "같이 화내 줌"],
    ["laugh", "웃기게 넘겨 줌"],
  ]),
  choice("q8", "personality", "{이름}의 텐션 그래프 모양은?", [
    ["always_max", "늘 최고치"],
    ["close_only", "친한 사람 앞에서만 급상승"],
    ["rising", "시간이 지날수록 상승"],
    ["flat", "잔잔한 일직선"],
    ["roller", "롤러코스터"],
  ]),
  choice("q9", "personality", "{이름}의 핵심 매력은?", [
    ["looks", "수려한 외모(예쁨/잘생김)"],
    ["kind", "다정함"],
    ["lovely", "뭘 해도 사랑스러움"],
    ["funny", "웃김을 타고남"],
    ["cool", "항상 멋짐"],
  ]),
  choice("q10", "personality", "{이름}의 숨겨진 매력은?", [
    ["kind", "의외의 다정함"],
    ["smart", "의외의 똑똑함"],
    ["funny", "의외의 웃김"],
    ["charisma", "의외의 카리스마"],
    ["grit", "의외의 끈기"],
  ]),

  // 만약에
  choice("q11", "imagine", "좀비 사태가 터지면 {이름}{은/는}?", [
    ["leader", "리더가 돼서 사람들을 이끈다"],
    ["survivor", "끝까지 살아남는 생존왕"],
    ["first_out", "첫날 탈락"],
    ["zombie_friend", "좀비랑 친구 먹는다"],
    ["napping", "이미 대피소에서 낮잠 중"],
  ]),
  choice("q12", "imagine", "{이름}{이/가} 갑자기 유튜버가 된다면 채널 주제는?", [
    ["fashion", "패션·꾸미기"],
    ["mukbang", "먹방"],
    ["workout", "운동"],
    ["variety", "예능"],
    ["godsaeng", "갓생 브이로그"],
  ]),
  choice("q13", "imagine", "너랑 하루 동안 몸이 바뀐다면 {이름}{은/는}?", [
    ["insider", "{이름}의 인싸력으로 약속 다 나감"],
    ["homebody", "하루 종일 집에만 있음"],
    ["homework", "밀린 과제랑 할 일 대신 끝내 줌"],
    ["treat", "네 이름으로 밥 사 주고 다님"],
    ["police", "경찰서에 신고함"],
  ]),

  // 올해와 내년
  choice("q14", "year", "올해 {이름}{이/가} 제일 많이 한 말 같은 건?", [
    ["hungry", "“배고파”"],
    ["go_home", "“집 가고 싶다”"],
    ["can_do", "“할 수 있다!”"],
    ["lol", "“ㅋㅋㅋㅋ”"],
    ["yare", "“야르”"],
  ]),
  choice("q15", "year", "올해 {이름}의 키워드는?", [
    ["survive", "생존"],
    ["godsaeng", "갓생"],
    ["chaos", "혼돈"],
    ["romance", "낭만"],
    ["challenge", "도전"],
  ]),
  choice("q16", "year", "올해 초와 비교해서 {이름}{은/는} 뭐가 제일 달라졌어?", [
    ["brighter", "더 밝아짐"],
    ["warmer", "따뜻해짐"],
    ["stronger", "더 단단해짐"],
    ["mature", "분위기가 성숙해짐"],
    ["cooler", "더 멋있어짐"],
  ]),
  choice("q17", "year", "올해 {이름}{은/는} 너한테 어떤 사람이었어?", [
    ["role_model", "롤모델"],
    ["soulmate", "다시 만나기 힘들 소울메이트"],
    ["comedian", "영원한 나의 개그맨"],
    ["vitamin", "비타민"],
    ["pillar", "정신적 지주"],
  ]),
  choice("q18", "year", "내년의 {이름}{이/가} 어떻게 살았으면 좋겠어?", [
    ["challenge", "더 과감하게 도전하기"],
    ["godsaeng", "꾸준히 갓생 살기"],
    ["rest", "푹 쉬면서 건강 챙기기"],
    ["love", "사랑에 빠지기"],
    ["enjoy", "하고 싶은 거 다 하며 즐기기"],
  ]),

  // 마음 전하기
  text("q19", "message", "올해 {이름}{이랑/랑} 함께하며 기억에 남았던 순간은?", SCENE_MAX, "예: 시험 끝나고 같이 먹은 떡볶이"),
  text("q20", "message", "{이름}에게 응원 한마디!", CHEER_MAX, "40자까지 쓸 수 있어요"),
];

const BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));

export function getQuestion(id: QuestionId): Question | undefined {
  return BY_ID.get(id);
}

/** 선택지 id → 화면에 보일 글. 모르는 id면 id를 그대로 돌려준다. */
export function optionLabel(questionId: QuestionId, optionId: string): string {
  const q = BY_ID.get(questionId);
  if (q?.kind !== "choice") return optionId;
  return q.options.find((o) => o.id === optionId)?.label ?? optionId;
}

/**
 * 이 답이 문항 정의에 맞는지.
 * 객관식은 있는 선택지여야 하고, 주관식은 글자 수 안이면 된다 (빈 값 = 건너뜀, 허용).
 */
export function isValidAnswer(q: Question, value: string | undefined): boolean {
  if (value === undefined) return false;
  if (q.kind === "choice") return q.options.some((o) => o.id === value);
  return [...value.trim()].length <= q.maxLength;
}

/** 20문항이 모두 유효하게 채워졌는지 */
export function isComplete(answers: Partial<Answers>): answers is Answers {
  return QUESTIONS.every((q) => isValidAnswer(q, answers[q.id]));
}
