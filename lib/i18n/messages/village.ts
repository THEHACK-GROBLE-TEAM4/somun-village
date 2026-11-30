/** 마을 화면 문구 (components/village/VillageView.tsx, scene.tsx) */
import { defineMessages } from "../messages";

/** [앞, 굵게, 뒤] */
type Bold = [string, string, string];

const residents = (n: number) => `${n} ${n === 1 ? "resident" : "residents"}`;

export const villageText = defineMessages({
  ko: {
    mayorLines: (owner: string) => [
      "우리 마을 어때?",
      "다들 잘 지내지?",
      `${owner}네 마을에 온 걸 환영해!`,
      "오늘도 산책 나왔어",
      "주민 여러분 반가워요!",
    ],
    mayorName: (owner: string) => `${owner} 이장님`,
    welcomeBubble: "이사 왔어요!",

    missingTitle: "없는 마을이에요",
    makeMyVillage: "내 마을 만들기",

    brand: "프렌빌 FRIENDVILL",
    logoAlt: "프렌빌 friend-vill",
    villageTitle: (owner: string) => `${owner}네 마을`,
    residentCount: (n: number) => `주민 ${n}명`,
    mayorHouse: "이장님 집",
    /** 지도 위 그림 안 글 (scene.tsx) */
    buildingSign: "공사 중",
    recruitSign: "주민 모집 중",

    leftToBuild: (left: number) => `주민이 ${left}명 더 오면 이장님 집을 짓기 시작해요`,
    minHint: (min: number) => `${min}명이 모이면 친구들 답을 모아 만든 특별 캐릭터가 나와요.`,
    building: "이장님 집 공사 중",
    buildingDesc: (count: number) => `친구 ${count}명의 답으로 만든 특별 캐릭터가 기다리고 있어요.`,
    openReport: "리포트 열고 이장님 모시기",
    hintOpenReport: "내 마을이면 리포트 열기",
    mayorMovedIn: "이장님이 이사 왔어요",
    newSince: (n: number): Bold => ["지난 리포트 이후 새 주민 ", `${n}명`, "이 들어왔어요."],
    newSinceOwner: " 새 친구들 답까지 넣어서 다시 써 드려요.",
    reportAgain: "리포트 다시 받기",
    lastReport: "지난 리포트 보기",
    hintReportAgain: "내 마을이면 리포트 다시 받기",
    seeReport: "리포트 보기",
    hintSeeReport: "내 마을이면 리포트 보기",

    linkCopied: "링크 복사됨",
    shareLink: "링크 보내서 주민 모으기",
    copyPrompt: "이 링크를 복사해서 보내 주세요",
    manage: "마을 관리",
    joinThis: "이 마을에 내 캐릭터 보내기",
    ctaTitle: "친구들 눈에 나는 어떤 캐릭터일까?",
    ctaDesc: (min: number) =>
      `내 마을을 만들고 링크를 보내면 친구들이 내 캐릭터를 그려 줘요. 주민이 ${min}명 모이면 친구들이 본 나를 분석한 리포트도 열 수 있어요.`,
    ctaButton: "나도 마을 만들기",

    greetAria: (name: string) => `${name}에게 인사하기`,
    profileAria: (name: string) => `${name} 프로필 보기`,
    profileDialog: (name: string) => `${name} 프로필`,
    sceneOfYear: "올해의 명장면",
    from: (nickname: string) => `from. ${nickname}`,
    anonymousFriend: "익명 친구가 그렸어요",
    close: "닫기",
  },
  en: {
    mayorLines: (owner: string) => [
      "How's our village?",
      "Everyone doing okay?",
      `Welcome to ${owner}'s village!`,
      "Out for my daily walk",
      "Hi hi, residents!",
    ],
    mayorName: (owner: string) => `Mayor ${owner}`,
    welcomeBubble: "Just moved in!",

    missingTitle: "This village doesn't exist",
    makeMyVillage: "Make my village",

    brand: "FRIENDVILL",
    logoAlt: "FRIENDVILL logo",
    villageTitle: (owner: string) => `${owner}'s Village`,
    residentCount: residents,
    mayorHouse: "The Mayor's house",
    buildingSign: "Building",
    recruitSign: "Now recruiting",

    leftToBuild: (left: number) => `${left} more ${left === 1 ? "resident" : "residents"} and the Mayor's house starts going up`,
    minHint: (min: number) => `Once ${min} friends move in, a special character made from everyone's answers shows up.`,
    building: "The Mayor's house is under construction",
    buildingDesc: (count: number) => `A special character made from ${count} friends' answers is waiting.`,
    openReport: "Open the report & welcome the Mayor",
    hintOpenReport: "Your village? Open the report",
    mayorMovedIn: "The Mayor has moved in",
    newSince: (n: number): Bold => ["Since your last report, ", `${residents(n)}`, " moved in."],
    newSinceOwner: " Get a new one with their answers mixed in.",
    reportAgain: "Get an updated report",
    lastReport: "See last report",
    hintReportAgain: "Your village? Get an updated report",
    seeReport: "See report",
    hintSeeReport: "Your village? See the report",

    linkCopied: "Link copied",
    shareLink: "Send the link to get residents",
    copyPrompt: "Copy this link and send it to your friends",
    manage: "Manage village",
    joinThis: "Send a character to this village",
    ctaTitle: "What kind of character am I to my friends?",
    ctaDesc: (min: number) =>
      `Make your village, send the link, and your friends draw your character. Once ${min} move in, you can unlock a report on how they see you.`,
    ctaButton: "Make my village too",

    greetAria: (name: string) => `Say hi to ${name}`,
    profileAria: (name: string) => `View ${name}'s profile`,
    profileDialog: (name: string) => `${name}'s profile`,
    sceneOfYear: "Scene of the year",
    from: (nickname: string) => `from. ${nickname}`,
    anonymousFriend: "Drawn by an anonymous friend",
    close: "Close",
  },
  ja: {
    mayorLines: (owner: string) => [
      "この村、どう？",
      "みんな元気してる？",
      `${owner}の村へようこそ！`,
      "今日もおさんぽ中",
      "住民のみなさん、こんにちは！",
    ],
    mayorName: (owner: string) => `${owner}村長さん`,
    welcomeBubble: "引っ越してきたよ！",

    missingTitle: "この村は見つかりません",
    makeMyVillage: "自分の村をつくる",

    brand: "FRIENDVILL",
    logoAlt: "FRIENDVILL ロゴ",
    villageTitle: (owner: string) => `${owner}の村`,
    residentCount: (n: number) => `住民${n}人`,
    mayorHouse: "村長さんの家",
    buildingSign: "工事中",
    recruitSign: "住民募集中",

    leftToBuild: (left: number) => `あと${left}人来たら村長さんの家の工事が始まります`,
    minHint: (min: number) => `${min}人集まると、みんなの答えから生まれたスペシャルキャラが登場します。`,
    building: "村長さんの家、工事中",
    buildingDesc: (count: number) => `友だち${count}人の答えから生まれたスペシャルキャラが待っています。`,
    openReport: "レポートを開いて村長さんを迎える",
    hintOpenReport: "自分の村ならレポートを開く",
    mayorMovedIn: "村長さんが引っ越してきました",
    newSince: (n: number): Bold => ["前回のレポートのあと、新しい住民が", `${n}人`, "入りました。"],
    newSinceOwner: "新しい友だちの答えも入れて書き直します。",
    reportAgain: "レポートを更新する",
    lastReport: "前回のレポートを見る",
    hintReportAgain: "自分の村ならレポートを更新する",
    seeReport: "レポートを見る",
    hintSeeReport: "自分の村ならレポートを見る",

    linkCopied: "リンクをコピーしました",
    shareLink: "リンクを送って住民を集める",
    copyPrompt: "このリンクをコピーして送ってください",
    manage: "村の管理",
    joinThis: "この村にキャラを送る",
    ctaTitle: "友だちから見たわたしって、どんなキャラ？",
    ctaDesc: (min: number) =>
      `村をつくってリンクを送ると、友だちがあなたのキャラを描いてくれるよ。住民が${min}人集まったら、友だちから見たあなたを分析したレポートも開けるよ。`,
    ctaButton: "わたしも村をつくる",

    greetAria: (name: string) => `${name}にあいさつする`,
    profileAria: (name: string) => `${name}のプロフィールを見る`,
    profileDialog: (name: string) => `${name}のプロフィール`,
    sceneOfYear: "今年の名場面",
    from: (nickname: string) => `from. ${nickname}`,
    anonymousFriend: "匿名の友だちが描きました",
    close: "閉じる",
  },
});
