/**
 * 20문항 정의 (담당: B). 설문 화면, 답→파츠 매핑, 리포트 집계가 모두 이 파일을 본다.
 *
 * 문구(text, label)는 자유롭게 고쳐도 되지만 id는 절대 바꾸지 않는다.
 * 저장된 응답과 집계가 id에 묶여 있어서, id가 바뀌면 이미 받은 응답이 깨진다.
 */
import type { Answers, QuestionId } from "@/lib/types";

export type Section = "image" | "personality" | "year2026" | "relation";

export const SECTION_LABELS: Record<Section, string> = {
  image: "첫인상과 이미지",
  personality: "성격",
  year2026: "2026년의 나",
  relation: "관계와 2027",
};

export type ChoiceOption = { id: string; label: string };

export type ChoiceQuestion = {
  id: QuestionId;
  section: Section;
  kind: "choice";
  text: string;
  options: ChoiceOption[];
};

export type TextQuestion = {
  id: QuestionId;
  section: Section;
  kind: "text";
  text: string;
  maxLength: number;
  placeholder: string;
};

export type Question = ChoiceQuestion | TextQuestion;

const choice = (
  id: QuestionId,
  section: Section,
  text: string,
  options: [string, string][],
): ChoiceQuestion => ({
  id,
  section,
  kind: "choice",
  text,
  options: options.map(([optionId, label]) => ({ id: optionId, label })),
});

export const QUESTIONS: Question[] = [
  // 첫인상과 이미지
  choice("q1", "image", "처음 봤을 때 내 인상은?", [
    ["cold", "차가워 보였음"],
    ["gentle", "순해 보였음"],
    ["loud", "시끄러워 보였음"],
    ["friendly", "처음부터 친해질 것 같았음"],
    ["forgot", "솔직히 기억 안 남"],
  ]),
  choice("q2", "image", "지금 보는 나는?", [
    ["warm", "생각보다 따뜻함"],
    ["funny", "생각보다 웃김"],
    ["clumsy", "생각보다 허당"],
    ["tough", "생각보다 단단함"],
    ["same", "첫인상 그대로"],
  ]),
  choice("q3", "image", "나를 동물로 치면?", [
    ["cat", "고양이"],
    ["dog", "강아지"],
    ["quokka", "쿼카"],
    ["fox", "여우"],
    ["bear", "곰"],
    ["sloth", "나무늘보"],
  ]),
  choice("q4", "image", "나를 날씨로 표현하면?", [
    ["sunny", "맑음"],
    ["cloudy", "흐림"],
    ["shower", "소나기"],
    ["rainbow", "무지개"],
    ["typhoon", "태풍"],
    ["fog", "안개"],
  ]),
  choice("q5", "image", "나를 음료로 치면?", [
    ["americano", "아이스 아메리카노"],
    ["strawberry_latte", "딸기라떼"],
    ["energy", "에너지드링크"],
    ["greentea", "녹차"],
    ["cola", "콜라"],
    ["water", "생수"],
  ]),
  choice("q6", "image", "단톡방에서 나는?", [
    ["mood_maker", "분위기 메이커"],
    ["reactor", "리액션 담당"],
    ["infobot", "정보 공유봇"],
    ["lurker", "읽고 답 안 함"],
    ["night_owl", "새벽에만 등장"],
  ]),

  // 성격
  choice("q7", "personality", "팀플에서 내 포지션은?", [
    ["leader", "리더"],
    ["idea", "아이디어 뱅크"],
    ["deadline", "마감 요정"],
    ["mood", "분위기 담당"],
    ["solver", "조용한 해결사"],
  ]),
  choice("q8", "personality", "여행 가면 나는?", [
    ["excel", "엑셀로 일정 짜는 타입"],
    ["rough", "대충 큰 틀만"],
    ["go", "일단 가 보는 타입"],
    ["follow", "따라가는 타입"],
  ]),
  choice("q9", "personality", "화났을 때 나는?", [
    ["direct", "바로 말함"],
    ["bottle", "티 안 내고 쌓아 둠"],
    ["face", "표정에 다 드러남"],
    ["food", "맛있는 거 먹으면 풀림"],
    ["never", "화내는 걸 본 적 없음"],
  ]),
  choice("q10", "personality", "나한테 고민 상담하면?", [
    ["solution", "해결책을 줌"],
    ["listen", "끝까지 들어 줌"],
    ["angry_together", "같이 화내 줌"],
    ["laugh", "웃기게 넘겨 줌"],
  ]),
  choice("q11", "personality", "내 텐션 그래프는?", [
    ["always_high", "항상 높음"],
    ["close_only", "친한 사람 앞에서만 폭발"],
    ["night", "밤에만 높음"],
    ["calm", "늘 잔잔함"],
  ]),
  choice("q12", "personality", "내 숨겨진 매력은?", [
    ["delicate", "의외의 섬세함"],
    ["smart", "의외의 똑똑함"],
    ["funny", "의외의 웃김"],
    ["kind", "의외의 다정함"],
    ["grit", "의외의 끈기"],
  ]),

  // 2026년의 나
  choice("q13", "year2026", "올해 나를 한 단어로?", [
    ["godsaeng", "갓생"],
    ["growth", "성장"],
    ["romance", "낭만"],
    ["wander", "방황"],
    ["survive", "생존"],
    ["chaos", "혼돈"],
  ]),
  choice("q14", "year2026", "올해 내 이야기의 장르는?", [
    ["growth_drama", "성장 드라마"],
    ["sitcom", "시트콤"],
    ["romance", "청춘 로맨스"],
    ["survival", "서바이벌"],
    ["documentary", "다큐멘터리"],
    ["mukbang", "먹방"],
  ]),
  choice("q15", "year2026", "올해 내가 제일 많이 한 말 같은 건?", [
    ["hungry", "“배고파”"],
    ["tired", "“피곤해”"],
    ["can_do", "“할 수 있다”"],
    ["lol", "“ㅋㅋㅋㅋ”"],
    ["whatever", "“아 몰라”"],
    ["lets_go", "“가자!”"],
  ]),
  choice("q16", "year2026", "나에게 상을 준다면?", [
    ["diligent", "성실상"],
    ["laugh", "웃음상"],
    ["insider", "인싸상"],
    ["survival", "생존상"],
    ["twist", "반전상"],
    ["mukbang", "먹방상"],
  ]),
  {
    id: "q17",
    section: "year2026",
    kind: "text",
    text: "올해 나의 명장면을 한 단어로",
    maxLength: 10,
    placeholder: "예: 축제 무대",
  },

  // 관계와 2027
  choice("q18", "relation", "나랑 친해지는 데 걸리는 시간은?", [
    ["five_min", "5분"],
    ["one_meal", "밥 한 끼"],
    ["one_semester", "한 학기"],
    ["still", "아직도 친해지는 중"],
  ]),
  choice("q19", "relation", "2027년 나에게 어울리는 키워드는?", [
    ["challenge", "도전"],
    ["godsaeng", "갓생"],
    ["travel", "여행"],
    ["rest", "휴식"],
    ["love", "연애"],
    ["jackpot", "대박"],
  ]),
  {
    id: "q20",
    section: "relation",
    kind: "text",
    text: "나에게 응원 한마디",
    maxLength: 40,
    placeholder: "40자까지 쓸 수 있어요",
  },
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
