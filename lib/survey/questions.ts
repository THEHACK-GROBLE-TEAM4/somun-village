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
import type { Locale } from "@/lib/i18n/locale";
import type { Answers, QuestionId } from "@/lib/types";
import { josa } from "./josa";
import { EN } from "./questions.en";
import { JA } from "./questions.ja";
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
  // 첫인상과 지금 (중고딩이 친구를 놀리며 답하는 톤. id와 각 선택지의 원래 뜻은 그대로: 파츠·집계가 id에 묶여 있다)
  choice("q1", "impression", "{이름} 처음 봤을 때 솔직한 첫인상은?", [
    ["chic", "말 걸면 무시할 것 같았음"],
    ["gentle", "순해 보이긴 했음"],
    ["smart", "공부만 할 것 같았음"],
    ["bright", "목소리 제일 컸음"],
    ["quirky", "좀 이상한 애인 줄 (맞았음)"],
  ]),
  choice("q2", "impression", "{이름}{이랑/랑} 친해지는 데 얼마나 걸릴 줄 알았어?", [
    ["never", "평생 안 친해질 줄"],
    ["three_months", "3달은 눈치 봤음"],
    ["one_semester", "한 학기 내내 어색했음"],
    ["one_week", "일주일이면 될 줄"],
    ["instant", "처음 본 날 이미 반말함"],
  ]),
  choice("q3", "impression", "{이름}{을/를} 동물로 치면?", [
    ["dog", "강아지 (아무나 따라감)"],
    ["cat", "고양이 (불러도 안 옴)"],
    ["rabbit", "토끼 (겁 많음)"],
    ["bear", "곰 (겨울잠 중)"],
    ["trex", "티라노 (팔 짧고 성격 급함)"],
  ]),
  choice("q4", "impression", "지금 보니까 {이름}{은/는}?", [
    // id는 예전 "조용함" 그대로 둔다 (저장된 응답이 id에 묶여 있다). 뜻이 바뀌어서 lib/report/card.ts 점수도 맞췄다
    ["quiet", "소악마 그 자체"],
    ["warm", "생각보다 착함 (가끔)"],
    ["funny", "생각보다 웃김 (본인은 모름)"],
    ["clumsy", "생각보다 허당 (많이)"],
    ["same", "첫인상 그대로 (반박 불가)"],
  ]),

  // 성격
  choice("q5", "personality", "단톡방에서 {이름}{은/는}?", [
    ["mood_maker", "혼자 도배하는 관종"],
    ["reactor", "ㅋㅋㅋ만 치는 리액션봇"],
    ["infobot", "뜬금없이 TMI 투척"],
    ["ghost", "읽씹 장인 (1이 안 사라짐)"],
    ["bungae", "새벽 2시에 “나와”"],
  ]),
  choice("q6", "personality", "{이름} 화나면?", [
    ["rarely", "화낼 줄 모름 (그래서 더 무서움)"],
    ["direct", "바로 말함 (팩폭 주의)"],
    ["bottle", "웃으면서 다 기억해 둠"],
    ["food", "떡볶이 사 주면 바로 풀림"],
    ["explode", "그냥 폭발 💥"],
  ]),
  choice("q7", "personality", "{이름}한테 고민 말하면?", [
    ["listen", "끝까지 들어 줌 (기억은 못 함)"],
    ["empathy", "나보다 더 울어 줌"],
    ["solution", "해결책 3줄 요약해 줌"],
    ["angry_together", "나보다 더 열받아 줌"],
    ["laugh", "“ㅋㅋ 그게 고민임?”"],
  ]),
  choice("q8", "personality", "{이름}의 텐션 그래프는?", [
    ["always_max", "24시간 풀충전"],
    ["close_only", "친한 애들 앞에서만 미친 텐션"],
    ["rising", "밤 10시부터 살아남"],
    ["flat", "늘 절전 모드"],
    ["roller", "1분마다 바뀜"],
  ]),
  choice("q9", "personality", "{이름}의 최대 매력은?", [
    ["looks", "얼굴 (본인 피셜)"],
    ["kind", "착함 (가끔)"],
    ["lovely", "뭘 해도 귀여움 (킹받음)"],
    ["funny", "타고난 웃김"],
    ["cool", "멋있는 척 (근데 진짜 멋있음)"],
  ]),
  choice("q10", "personality", "{이름}의 숨겨진 반전은?", [
    ["kind", "알고 보면 츤데레"],
    ["smart", "가끔 천재"],
    ["funny", "혼자 있을 때 더 웃김"],
    ["charisma", "화나면 카리스마 폭발"],
    ["grit", "한번 꽂히면 끝을 봄"],
  ]),

  // 만약에
  choice("q11", "imagine", "좀비 사태가 터지면 {이름}{은/는}?", [
    ["leader", "혼자 리더 자처함"],
    ["survivor", "바퀴벌레급 생존력"],
    ["first_out", "1화 탈락"],
    ["zombie_friend", "좀비랑 친구 먹음"],
    ["napping", "좀비 와도 자고 있음"],
  ]),
  choice("q12", "imagine", "{이름}{이/가} 유튜버가 된다면?", [
    ["fashion", "GRWM 옷 자랑"],
    ["mukbang", "먹방 (먹다가 끝남)"],
    ["workout", "운동 (3일 만에 폐지)"],
    ["variety", "예능 (3일만에 100만 달성)"],
    ["godsaeng", "갓생 브이로그 (알람 끄고 끝)"],
  ]),
  choice("q13", "imagine", "너랑 하루 몸이 바뀌면 {이름}{은/는}?", [
    ["insider", "네 폰으로 단톡방 뒤집어 놓음"],
    ["homebody", "네 몸으로 하루 종일 잠"],
    ["homework", "네 숙제 해 줌 (다 틀림)"],
    ["treat", "네 돈으로 마라탕 먹음"],
    ["police", "거울 보고 비명 지름"],
  ]),

  // 올해와 내년
  choice("q14", "year", "{이름}{이/가} 하루에 100번 하는 말은?", [
    ["hungry", "“배고파”"],
    ["go_home", "“집 가고 싶다”"],
    ["can_do", "“할 수 있다!” (못 함)"],
    ["lol", "“ㅋㅋㅋㅋ” (안 웃김)"],
    ["yare", "“야르”"],
  ]),
  // q15·q17은 카드 칭호로 붙어서 쓰인다 (예: "대혼돈 전속 개그맨") → 괄호 없이 짧게
  choice("q15", "year", "올해 {이름}{을/를} 한 단어로?", [
    ["survive", "근근이 생존"],
    ["godsaeng", "갓생 코스프레"],
    ["chaos", "대혼돈"],
    ["romance", "낭만 과다"],
    ["challenge", "무모한 도전"],
  ]),
  choice("q16", "year", "올해 {이름} 뭐가 제일 변했어?", [
    ["brighter", "더 시끄러워짐"],
    ["warmer", "철듦 (아주 조금)"],
    ["stronger", "멘탈 강철 됨"],
    ["mature", "갑자기 어른인 척함"],
    ["cooler", "꾸미기 시작함"],
  ]),
  choice("q17", "year", "올해 {이름}{은/는} 너한테 어떤 존재였어?", [
    ["role_model", "은근 롤모델"],
    ["soulmate", "평생 못 떼는 껌딱지"],
    ["comedian", "전속 개그맨"],
    ["vitamin", "인간 비타민"],
    ["pillar", "급할 때만 찾는 보험"],
  ]),
  choice("q18", "year", "내년의 {이름}에게 바라는 건?", [
    ["challenge", "제발 뭐라도 도전해"],
    ["godsaeng", "코스프레 말고 진짜 갓생"],
    ["rest", "그냥 푹 자"],
    ["love", "제발 연애 좀"],
    ["enjoy", "하고 싶은 거 다 해 (사고는 치지 말고)"],
  ]),

  // 마음 전하기
  text("q19", "message", "올해 {이름}의 레전드 장면은?", SCENE_MAX, "예: 수학여행 버스에서 잠꼬대한 거"),
  text("q20", "message", "{이름}에게 한마디! 놀려도 됨, 욕은 안 됨", CHEER_MAX, "40자까지 쓸 수 있어요"),
];

/* ───────────────────────── 다른 언어 ─────────────────────────
 * 영어·일본어는 문항 id·선택지 id·순서·글자 수 제한이 한국어와 같고 문구만 다르다 (questions.en.ts, questions.ja.ts).
 * 뜻이 한국어와 꼭 같을 필요는 없지만, 선택지가 캐릭터 파츠(lib/character/parts.ts)와
 * 카드 점수(lib/report/card.ts)에 묶여 있어서 각 선택지의 "결"은 한국어 선택지와 맞춘다.
 * 이름 자리는 언어와 상관없이 {이름} 으로 쓴다 (조사 표시 {을/를} 은 한국어에서만).
 */

/** 한 언어의 문구 */
export type QuestionLocale = {
  sections: Record<Section, string>;
  /** 이름이 없을 때(리포트·통계 화면) 쓰는 자리 표시 */
  namePlaceholder: string;
  questions: Record<
    QuestionId,
    { template: string; options?: Record<string, string>; placeholder?: string }
  >;
};

function localize(base: Question[], texts: QuestionLocale): Question[] {
  const fill = (template: string) => renderText(template, texts.namePlaceholder);
  return base.map((q): Question => {
    const t = texts.questions[q.id];
    if (!t) return q;
    if (q.kind === "text") {
      return { ...q, template: t.template, text: fill(t.template), placeholder: t.placeholder ?? q.placeholder };
    }
    return {
      ...q,
      template: t.template,
      text: fill(t.template),
      options: q.options.map((o) => {
        const template = t.options?.[o.id] ?? o.template;
        return { ...o, template, label: fill(template) };
      }),
    };
  });
}

const KO: QuestionLocale = {
  sections: SECTION_LABELS,
  namePlaceholder: NAME_PLACEHOLDER,
  questions: {},
};

const TEXTS: Record<Locale, QuestionLocale> = { ko: KO, en: EN, ja: JA };

const BY_LOCALE: Record<Locale, Question[]> = {
  ko: QUESTIONS,
  en: localize(QUESTIONS, EN),
  ja: localize(QUESTIONS, JA),
};

const BY_ID: Record<Locale, Map<QuestionId, Question>> = {
  ko: new Map(BY_LOCALE.ko.map((q) => [q.id, q])),
  en: new Map(BY_LOCALE.en.map((q) => [q.id, q])),
  ja: new Map(BY_LOCALE.ja.map((q) => [q.id, q])),
};

/** 그 언어의 20문항 (id·순서는 언어와 상관없이 같다) */
export function questionsFor(locale: Locale = "ko"): Question[] {
  return BY_LOCALE[locale];
}

/** 설문 영역 이름 */
export function sectionLabel(section: Section, locale: Locale = "ko"): string {
  return TEXTS[locale].sections[section];
}

/** 이름이 없을 때 쓰는 자리 표시 (ko ○○) */
export function namePlaceholder(locale: Locale = "ko"): string {
  return TEXTS[locale].namePlaceholder;
}

export function getQuestion(id: QuestionId, locale: Locale = "ko"): Question | undefined {
  return BY_ID[locale].get(id);
}

/** 선택지 id → 화면에 보일 글. 모르는 id면 id를 그대로 돌려준다. */
export function optionLabel(questionId: QuestionId, optionId: string, locale: Locale = "ko"): string {
  const q = BY_ID[locale].get(questionId);
  if (q?.kind !== "choice") return optionId;
  return q.options.find((o) => o.id === optionId)?.label ?? optionId;
}

/**
 * 이 답이 문항 정의에 맞는지.
 * 객관식은 있는 선택지여야 하고, 주관식은 글자 수 안이면 된다 (빈 값 = 건너뜀, 허용).
 */
export function isValidAnswer(q: Question, value: string | undefined): boolean {
  // 문항 id·선택지 id는 언어와 상관없이 같아서 한국어 정의로 검사해도 된다
  if (value === undefined) return false;
  if (q.kind === "choice") return q.options.some((o) => o.id === value);
  return [...value.trim()].length <= q.maxLength;
}

/** 20문항이 모두 유효하게 채워졌는지 */
export function isComplete(answers: Partial<Answers>): answers is Answers {
  return QUESTIONS.every((q) => isValidAnswer(q, answers[q.id]));
}
