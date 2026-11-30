/** 첫 화면 문구 (app/_components/Landing·HomeStart·CreateVillageForm) */
import { MIN_RESIDENTS_FOR_REPORT } from "@/lib/constants";
import { defineMessages } from "../messages";

export const landingText = defineMessages({
  ko: {
    badge: "🏡 주민 모집 중",
    /** 큰 제목 두 줄 */
    heroTitle: ["친구가 그린", "나의 마을"],
    heroSub: ["친구들 눈에 나는 어떤 캐릭터일까?", "링크 하나로 친구들이 내 마을을 채워 줘요."],
    bubble: "우리 마을 놀러 와!",
    stepsTitle: "이렇게 진행돼요",
    /** 진행 단계 4개 (그림 순서와 같게) */
    steps: [
      { title: "내 마을 만들기", body: "구글로 로그인하고 닉네임만 넣으면 끝. 계정 하나에 마을 하나예요." },
      { title: "친구에게 링크 보내기", body: "친구가 20개 질문에 답하면, 친구 눈에 비친 내가 캐릭터로 그려져요." },
      { title: "캐릭터가 입주", body: "친구가 그린 내 캐릭터가 마을에 이사 와서 산책하고 말을 걸어요." },
      {
        title: `${MIN_RESIDENTS_FOR_REPORT}명이 모이면 이장님 등장`,
        body: "친구들 답을 모아 만든 특별 캐릭터와 ‘친구들이 본 진짜 나’ 리포트를 열 수 있어요.",
      },
    ],
    footerPrice: (price: string) => `친구 설문과 마을은 무료 · 리포트와 특별 캐릭터는 ${price}`,
    footerPrivacy: "친구들의 답은 마을 주인만 볼 수 있어요.",
  },
  en: {
    badge: "🏡 Now recruiting residents",
    heroTitle: ["The village", "my friends drew"],
    heroSub: ["What kind of character am I to my friends?", "Share one link and let them fill up your village."],
    bubble: "Come hang out in our village!",
    stepsTitle: "How it works",
    steps: [
      { title: "Make your village", body: "Sign in with Google, pick a nickname, done. One village per account." },
      { title: "Send your friends the link", body: "Friends answer 20 questions, and the you they see gets drawn as a character." },
      { title: "Characters move in", body: "The characters your friends drew move into your village, stroll around, and chat." },
      {
        title: `${MIN_RESIDENTS_FOR_REPORT} residents = the Mayor arrives`,
        body: "Unlock a special character built from everyone's answers, plus a “Who I really am, according to my friends” report.",
      },
    ],
    footerPrice: (price: string) => `Friend quiz and village are free · Report + special character ${price}`,
    footerPrivacy: "Only the village owner can see friends' answers.",
  },
  ja: {
    badge: "🏡 住民募集中",
    heroTitle: ["友だちが描いた", "わたしの村"],
    heroSub: ["友だちから見たわたしって、どんなキャラ？", "リンクひとつで、友だちがわたしの村をにぎやかにしてくれます。"],
    bubble: "うちの村に遊びに来て！",
    stepsTitle: "こんなふうに進みます",
    steps: [
      { title: "わたしの村をつくる", body: "Googleでログインしてニックネームを入れるだけ。1アカウントにつき村はひとつです。" },
      { title: "友だちにリンクを送る", body: "友だちが20の質問に答えると、友だちの目に映ったあなたがキャラになります。" },
      { title: "キャラが引っ越してくる", body: "友だちが描いたあなたのキャラが村に越してきて、お散歩したり話しかけてきたり。" },
      {
        title: `${MIN_RESIDENTS_FOR_REPORT}人集まると村長さん登場`,
        body: "みんなの答えから生まれたスペシャルキャラと「友だちから見た本当のわたし」レポートが開けます。",
      },
    ],
    footerPrice: (price: string) => `友だちの質問と村は無料 · レポートとスペシャルキャラは${price}`,
    footerPrivacy: "友だちの答えは村の持ち主だけが見られます。",
  },
});

/** 첫 화면 시작 칸·마을 만들기 */
export const homeStartText = defineMessages({
  ko: {
    privacy: "로그인하면 구글 계정의 고유 번호만 저장해서 마을을 연결하는 데 써요.",
    startTitle: "내 마을 만들기",
    startBody: "로그인해 두면 링크 없이도 언제든 내 마을로 돌아올 수 있어요.",
    startWithGoogle: "구글로 시작하기",
    logout: "로그아웃",
    namedVillage: (name: string) => `${name}님의 마을`,
    myVillage: "내 마을",
    residentCount: (n: number) => `주민 ${n}명`,
    reportOpened: " · 리포트 열림",
    noVillageYet: (name: string | null) => `${name ? `${name}님, ` : ""}아직 만든 마을이 없어요.`,
    listError: "마을 목록을 불러오지 못했어요. 만들어 보면 확인돼요.",
    // 마을 만들기
    nameLabel: "마을 주인 닉네임",
    namePlaceholder: "예: 홍길동",
    /** "<b>○○네 마을</b>이 생겨요" 의 굵은 글씨 앞·뒤 */
    previewBefore: "",
    previewAfter: "이 생겨요",
    creating: "마을 만드는 중…",
  },
  en: {
    privacy: "When you sign in, we only store your Google account's unique ID to link your village.",
    startTitle: "Make your village",
    startBody: "Sign in and you can come back to your village anytime, no link needed.",
    startWithGoogle: "Start with Google",
    logout: "Sign out",
    namedVillage: (name: string) => `${name}'s village`,
    myVillage: "My village",
    residentCount: (n: number) => `${n} ${n === 1 ? "resident" : "residents"}`,
    reportOpened: " · Report unlocked",
    noVillageYet: (name: string | null) => `${name ? `${name}, you` : "You"} don't have a village yet.`,
    listError: "Couldn't load your villages. Try making one and we'll check.",
    nameLabel: "Your nickname (village owner)",
    namePlaceholder: "e.g. Alex",
    previewBefore: "You'll get ",
    previewAfter: "",
    creating: "Building your village…",
  },
  ja: {
    privacy: "ログインすると、村をつなぐためにGoogleアカウントの固有番号だけを保存します。",
    startTitle: "わたしの村をつくる",
    startBody: "ログインしておけば、リンクがなくてもいつでも自分の村に戻れます。",
    startWithGoogle: "Googleではじめる",
    logout: "ログアウト",
    namedVillage: (name: string) => `${name}さんの村`,
    myVillage: "わたしの村",
    residentCount: (n: number) => `住民 ${n}人`,
    reportOpened: " · レポート公開済み",
    noVillageYet: (name: string | null) => `${name ? `${name}さん、` : ""}まだ村がありません。`,
    listError: "村の一覧を読み込めませんでした。つくってみると確認できます。",
    nameLabel: "村の持ち主のニックネーム",
    namePlaceholder: "例: ゆうき",
    previewBefore: "",
    previewAfter: "ができます",
    creating: "村をつくっています…",
  },
});
