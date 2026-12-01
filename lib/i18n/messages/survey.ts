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
});

/**
 * 직접 쓰는 캐릭터 이름·닉네임 글자 수. 서버가 자르는 길이(lib/server/service.ts CHARACTER_TEXT_MAX, 12)보다 짧거나 같게 둔다
 */
export const NAME_MAX = { ko: 8 } as const;
export const NICKNAME_MAX = { ko: 10 } as const;
