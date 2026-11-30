/** 친구 설문 화면 문구 (components/survey/JoinFlow.tsx) */
import { josa } from "@/lib/survey/josa";
import type { CharacterText, Parts } from "@/lib/types";
import { defineMessages } from "../messages";

type Lines = [string, string];

export const joinText = defineMessages({
  ko: {
    /** 답할 때 붙는 파츠 이름 (토스트) */
    partLabels: {
      body: "몸",
      eyes: "눈",
      mouth: "입",
      item: "손에 든 물건",
      acc: "머리 소품",
      icon: "아이콘",
    } as Record<keyof Parts, string>,
    partToast: (part: string, changed: boolean) => `${part}${changed ? " 바뀜" : " 생김"}!`,
    /** LLM 함수가 없거나 실패할 때 쓰는 기본 문구 */
    fallbackText: {
      nameCandidates: ["몽글이", "반짝이", "두둥이"],
      intro: "같이 있으면 편한 친구",
      lines: ["안녕!", "오늘 뭐 해?", "가자!"],
    } as CharacterText,

    missingTitle: "없는 마을이에요",
    missingDesc: "링크를 한 번 더 확인해 주세요.",
    makeMyVillage: "내 마을 만들기",

    recruiting: (owner: string) => `${owner}네 마을 주민 모집 중`,
    introTitle: (owner: string): Lines => [`${owner}${josa(owner, "은", "는")}`, "어떤 사람 같아요?"],
    introDesc: (owner: string): Lines => [
      "질문 20개에 답하면 그 답대로 캐릭터가 만들어져서",
      `${owner}네 마을에 살게 돼요. 2~3분 걸려요.`,
    ],
    start: "시작하기",
    privacy: (owner: string) => `누가 뭐라고 답했는지는 ${owner}만 볼 수 있어요.`,

    prevQuestion: "이전 문항",
    finish: "캐릭터 완성하기",
    next: "다음",
    skip: "건너뛰기",
    textHint: "욕이나 너무 심한 말은 저장되지 않아요. 안 써도 괜찮아요.",

    revealEyebrow: (owner: string) => `내가 본 ${owner}`,
    revealTitle: "완성! 이렇게 생겼어요",
    nameTitle: "캐릭터 이름 지어 주기",
    nameDesc: (owner: string) => `내 이름 말고, 방금 그린 ${owner} 캐릭터에 붙일 이름이에요.`,
    namePlaceholder: "직접 써도 돼요",
    senderTitle: "보낸 사람",
    anonymous: "익명",
    showNickname: "닉네임 공개",
    nicknamePlaceholder: (owner: string) => `${owner}${josa(owner, "이", "가")} 알아볼 닉네임`,
    anonymousHint: "누가 그렸는지 안 보여요.",
    nicknameHint: "캐릭터 프로필에 'from. 닉네임'으로 나와요.",
    sendError: "보내지 못했어요. 한 번 더 눌러 주세요.",
    sending: "보내는 중…",
    send: (owner: string) => `${owner}네 마을로 보내기`,
    editAnswers: "답 고치기",

    doneTitle: "보냈어요",
    doneDesc: (owner: string) => `내 캐릭터가 ${owner}네 마을에 들어갔어요.`,
    goVillage: "마을 보러 가기",
    ctaTitle: "이번엔 친구들이 나를 그려 줄 차례",
    ctaDesc: "내 마을을 만들고 링크를 보내면, 친구들 눈에 비친 내 캐릭터가 생겨요.",
    ctaButton: "나도 마을 만들기",
  },
  en: {
    partLabels: {
      body: "Body",
      eyes: "Eyes",
      mouth: "Mouth",
      item: "Hand item",
      acc: "Headwear",
      icon: "Icon",
    },
    partToast: (part: string, changed: boolean) => `${part} ${changed ? "swapped" : "unlocked"}!`,
    // 서버 기본 문구(lib/server/service.ts)와 같게
    fallbackText: {
      nameCandidates: ["Mochi", "Sparkle", "Bean"],
      intro: "Way more fun once you get to know them",
      lines: ["Hey!", "What's up?", "Let's go!"],
    },

    missingTitle: "This village doesn't exist",
    missingDesc: "Double-check the link and try again.",
    makeMyVillage: "Make my village",

    recruiting: (owner: string) => `${owner}'s village is looking for residents`,
    introTitle: (owner: string): Lines => [`What's ${owner}`, "really like?"],
    introDesc: (owner: string): Lines => [
      "Answer 20 questions and your answers become a character",
      `that moves into ${owner}'s village. Takes 2–3 min.`,
    ],
    start: "Let's go",
    privacy: (owner: string) => `Only ${owner} can see who answered what.`,

    prevQuestion: "Previous question",
    finish: "Finish the character",
    next: "Next",
    skip: "Skip",
    textHint: "Swearing or anything too harsh won't be saved. Totally fine to skip.",

    revealEyebrow: (owner: string) => `${owner}, the way I see them`,
    revealTitle: "Done! Here's how they turned out",
    nameTitle: "Name this character",
    nameDesc: (owner: string) => `Not your name — a name for the ${owner} character you just made.`,
    namePlaceholder: "Or type your own",
    senderTitle: "Sent by",
    anonymous: "Anonymous",
    showNickname: "Show nickname",
    nicknamePlaceholder: (owner: string) => `A nickname ${owner} will recognize`,
    anonymousHint: "Nobody will see who drew it.",
    nicknameHint: "Shows up on the character's profile as 'from. nickname'.",
    sendError: "Couldn't send it. Tap once more?",
    sending: "Sending…",
    send: (owner: string) => `Send to ${owner}'s village`,
    editAnswers: "Edit my answers",

    doneTitle: "Sent!",
    doneDesc: (owner: string) => `Your character just moved into ${owner}'s village.`,
    goVillage: "Go see the village",
    ctaTitle: "Now it's your friends' turn to draw you",
    ctaDesc: "Make your village and send the link. Your friends will turn you into a character.",
    ctaButton: "Make my village too",
  },
  ja: {
    partLabels: {
      body: "からだ",
      eyes: "目",
      mouth: "口",
      item: "持ち物",
      acc: "頭のアクセ",
      icon: "アイコン",
    },
    partToast: (part: string, changed: boolean) => `${part}${changed ? "チェンジ" : "ゲット"}！`,
    fallbackText: {
      nameCandidates: ["もちまる", "きらり", "ぽてと"],
      intro: "知れば知るほどクセになる人",
      lines: ["やっほー!", "今日なにする?", "行こ行こ!"],
    },

    missingTitle: "この村は見つかりません",
    missingDesc: "リンクをもう一度確認してください。",
    makeMyVillage: "自分の村をつくる",

    recruiting: (owner: string) => `${owner}の村、住民募集中`,
    introTitle: (owner: string): Lines => [`${owner}って`, "どんな人だと思う？"],
    introDesc: (owner: string): Lines => [
      "20の質問に答えると、その答えからキャラが生まれて",
      `${owner}の村に住むよ。2〜3分で終わるよ。`,
    ],
    start: "はじめる",
    privacy: (owner: string) => `誰が何て答えたかは${owner}だけが見られます。`,

    prevQuestion: "前の質問",
    finish: "キャラを完成させる",
    next: "次へ",
    skip: "スキップ",
    textHint: "悪口やひどすぎる言葉は保存されません。書かなくてもOK。",

    revealEyebrow: (owner: string) => `わたしから見た${owner}`,
    revealTitle: "完成！こんな感じになったよ",
    nameTitle: "キャラに名前をつけよう",
    nameDesc: (owner: string) => `自分の名前じゃなくて、いま描いた${owner}キャラの名前だよ。`,
    namePlaceholder: "自分で書いてもOK",
    senderTitle: "送り主",
    anonymous: "匿名",
    showNickname: "ニックネームを出す",
    nicknamePlaceholder: (owner: string) => `${owner}がわかるニックネーム`,
    anonymousHint: "誰が描いたかは表示されません。",
    nicknameHint: "キャラのプロフィールに「from. ニックネーム」と出ます。",
    sendError: "送れませんでした。もう一度タップしてください。",
    sending: "送信中…",
    send: (owner: string) => `${owner}の村に送る`,
    editAnswers: "答えを直す",

    doneTitle: "送ったよ！",
    doneDesc: (owner: string) => `あなたのキャラが${owner}の村に引っ越したよ。`,
    goVillage: "村を見にいく",
    ctaTitle: "今度は友だちがあなたを描く番",
    ctaDesc: "自分の村をつくってリンクを送ると、友だちから見たあなたのキャラができるよ。",
    ctaButton: "わたしも村をつくる",
  },
});

/**
 * 직접 쓰는 캐릭터 이름·닉네임 글자 수. 서버가 자르는 길이(lib/server/service.ts CHARACTER_TEXT_MAX:
 * ko·ja 12, en 16)보다 짧거나 같게 둔다. 영어는 단어가 길어서 넉넉히
 */
export const NAME_MAX = { ko: 8, en: 16, ja: 8 } as const;
export const NICKNAME_MAX = { ko: 10, en: 16, ja: 10 } as const;
