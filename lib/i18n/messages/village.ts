/** 마을 화면 문구 (components/village/VillageView.tsx, scene.tsx) */
import { defineMessages } from "../messages";

/** [앞, 굵게, 뒤] */
type Bold = [string, string, string];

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
});
