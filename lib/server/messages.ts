/**
 * 서버 오류 문구 번역. 서비스(service.ts 등)는 한국어로 AppError 를 던지고, respond() 가 요청 언어로 바꾼다.
 * 여기 없는 문구는 한국어 그대로 나간다 → 새 AppError 문구를 쓰면 여기에도 넣는다.
 * 숫자·이름이 들어가는 문구는 PATTERNS 에 정규식으로.
 * node --test 에서도 불러오므로(messages.test.ts) 값은 가져오지 않고 타입만 가져온다.
 */
import type { Locale } from "@/lib/i18n/locale";

type Translation = { en: string; ja: string };

const EXACT: Record<string, Translation> = {
  // 공통
  "잠시 후 다시 시도해 주세요.": { en: "Please try again in a moment.", ja: "しばらくしてからもう一度お試しください。" },
  "마을을 찾을 수 없어요.": { en: "We couldn't find this village.", ja: "村が見つかりませんでした。" },
  "알 수 없는 요청이에요.": { en: "Unknown request.", ja: "不明なリクエストです。" },
  // 마을 만들기·계정
  "구글로 로그인하고 마을을 만들어 주세요.": {
    en: "Please sign in with Google to create a village.",
    ja: "Googleでログインしてから村をつくってください。",
  },
  "이미 만든 마을이 있어요. 구글 계정 하나에 마을 하나만 만들 수 있어요.": {
    en: "You already have a village. Each Google account can create only one village.",
    ja: "すでに村があります。Googleアカウント1つにつき、つくれる村は1つだけです。",
  },
  "마을 주인만 할 수 있어요.": {
    en: "Only the village owner can do this.",
    ja: "村のオーナーだけができる操作です。",
  },
  "관리 링크로 들어온 마을만 연결할 수 있어요.": {
    en: "You can only link a village you opened from its admin link.",
    ja: "管理リンクから開いた村だけを連携できます。",
  },
  "구글 로그인을 다시 해 주세요.": {
    en: "Please sign in with Google again.",
    ja: "もう一度Googleでログインしてください。",
  },
  "이미 다른 계정에 연결된 마을이에요.": {
    en: "This village is already linked to another account.",
    ja: "この村はすでに別のアカウントに連携されています。",
  },
  "이 구글 계정에는 이미 다른 마을이 연결돼 있어요. 계정 하나에 마을 하나만 연결할 수 있어요.": {
    en: "This Google account is already linked to another village. Each account can be linked to only one village.",
    ja: "このGoogleアカウントにはすでに別の村が連携されています。アカウント1つにつき、連携できる村は1つだけです。",
  },
  // 설문·입주
  "설문 응답을 확인해 주세요.": {
    en: "Please check your survey answers.",
    ja: "アンケートの回答を確認してください。",
  },
  "설문 응답이 비어 있어요.": {
    en: "Your survey answers are empty.",
    ja: "アンケートの回答が空です。",
  },
  "캐릭터 정보를 확인해 주세요.": {
    en: "Please check your character details.",
    ja: "キャラクターの情報を確認してください。",
  },
  "이 마을은 주민이 가득 찼어요.": {
    en: "This village is full. No more residents can move in.",
    ja: "この村は住民でいっぱいです。",
  },
  "이름에 쓸 수 없는 표현이 있어요.": {
    en: "The name contains words that aren't allowed.",
    ja: "名前に使えない表現が含まれています。",
  },
  // 코드·결제·리포트
  "이미 사용한 코드예요.": { en: "This code has already been used.", ja: "このコードはすでに使われています。" },
  "코드가 맞지 않아요.": { en: "That code isn't valid.", ja: "コードが正しくありません。" },
  "결제를 준비하고 있어요. 잠시 후 다시 시도해 주세요.": {
    en: "Checkout is still being set up. Please try again in a moment.",
    ja: "決済を準備しています。しばらくしてからもう一度お試しください。",
  },
  "먼저 지금 리포트를 열어 주세요.": {
    en: "Please open your current report first.",
    ja: "先に今のレポートを開いてください。",
  },
  "지난 리포트 이후 새 주민이 들어오면 리포트를 다시 받을 수 있어요.": {
    en: "You can get a new report once new residents have moved in since your last one.",
    ja: "前回のレポートのあとに新しい住民が入ると、レポートをもう一度受け取れます。",
  },
};

/**
 * service.ts text(value, max, label) 의 label (입력 칸 이름).
 * en: 문장 안에 넣는 말(the …)과 문장 첫머리에 쓰는 복수형
 */
const FIELD_LABELS: Record<string, { en: string; enPlural: string; ja: string }> = {
  "닉네임": { en: "your nickname", enPlural: "Nicknames", ja: "ニックネーム" },
  "캐릭터 이름": { en: "the character name", enPlural: "Character names", ja: "キャラクターの名前" },
  "코드": { en: "the code", enPlural: "Codes", ja: "コード" },
};

/** 모르는 칸 이름이 오면 */
const UNKNOWN_FIELD = { en: "this field", enPlural: "This field", ja: "入力内容" };

const field = (label: string) => FIELD_LABELS[label] ?? UNKNOWN_FIELD;

const PATTERNS: { pattern: RegExp; to: (m: RegExpMatchArray) => Translation }[] = [
  {
    pattern: /^(.+)을\(를\) 확인해 주세요\.$/,
    to: (m) => ({ en: `Please check ${field(m[1]).en}.`, ja: `${field(m[1]).ja}を確認してください。` }),
  },
  {
    pattern: /^(.+)을\(를\) 입력해 주세요\.$/,
    to: (m) => ({ en: `Please enter ${field(m[1]).en}.`, ja: `${field(m[1]).ja}を入力してください。` }),
  },
  {
    pattern: /^(.+)은\(는\) (\d+)자까지 쓸 수 있어요\.$/,
    to: (m) => {
      const f = field(m[1]);
      const en =
        f === UNKNOWN_FIELD
          ? `This field can be up to ${m[2]} characters.`
          : `${f.enPlural} can be up to ${m[2]} characters.`;
      return { en, ja: `${f.ja}は${m[2]}文字まで入力できます。` };
    },
  },
  {
    pattern: /^주민이 (\d+)명 모이면 열 수 있어요\.$/,
    to: (m) => ({
      en: `You can open this once ${m[1]} residents have moved in.`,
      ja: `住民が${m[1]}人集まると開けます。`,
    }),
  },
];

export function translateError(message: string, locale: Locale): string {
  if (locale === "ko") return message;
  const exact = EXACT[message];
  if (exact) return exact[locale];
  for (const { pattern, to } of PATTERNS) {
    const m = message.match(pattern);
    if (m) return to(m)[locale];
  }
  return message;
}
