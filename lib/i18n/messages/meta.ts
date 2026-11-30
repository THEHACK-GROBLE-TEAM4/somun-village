/** 링크 미리보기·검색에 보이는 제목·설명 (서버에서 쓴다) */
import { defineMessages } from "../messages";

export const siteMeta = defineMessages({
  ko: {
    brand: "프렌빌",
    title: "프렌빌 FRIENDVILL — 친구가 그린 나의 마을",
    description:
      "친구들이 20문항에 답하면 그 답대로 만든 캐릭터가 내 마을에 입주해요. 프렌빌(FRIENDVILL)에서 친구가 그린 나의 마을을 만들어 보세요.",
  },
  en: {
    brand: "FRIENDVILL",
    title: "FRIENDVILL — The village my friends drew",
    description:
      "Friends answer 20 questions about you, and each answer turns into a character who moves into your village. Build yours on FRIENDVILL.",
  },
  ja: {
    brand: "FRIENDVILL",
    title: "FRIENDVILL — 友だちが描いたわたしの村",
    description:
      "友だちが20の質問に答えると、その答えから生まれたキャラが あなたの村に引っ越してきます。FRIENDVILLで友だちが描くあなたの村をつくろう。",
  },
});

export const villageMeta = defineMessages({
  ko: {
    brand: "프렌빌",
    title: (owner: string) => `${owner}네 마을 주민 모집 중`,
    description: "나를 어떻게 생각하는지 답해 주면, 그 답으로 만든 캐릭터가 내 마을에 입주해요.",
  },
  en: {
    brand: "FRIENDVILL",
    title: (owner: string) => `${owner}'s village is looking for residents`,
    description: "Tell me what you really think of me — your answers become a character who moves into my village.",
  },
  ja: {
    brand: "FRIENDVILL",
    title: (owner: string) => `${owner}の村、住民募集中`,
    description: "わたしのことをどう思ってるか答えてね。その答えから生まれたキャラが わたしの村に引っ越してくるよ。",
  },
});

/** 링크 미리보기 이미지 안 글 (lib/og.tsx) */
export const ogText = defineMessages({
  ko: {
    brand: "프렌빌",
    tagline: "친구가 그린 나의 마을",
    taglineSub: "친구들이 그려 준 내 캐릭터가 입주해요",
    alt: "프렌빌 — 친구가 그린 나의 마을",
    villageTitle: (owner: string) => `${owner}네 마을`,
    recruiting: (count: number) => `주민 모집 중 · 지금 ${count}명`,
    firstResident: "첫 번째 주민을 모집해요",
  },
  en: {
    brand: "FRIENDVILL",
    tagline: "The village my friends drew",
    taglineSub: "Characters drawn by your friends move in",
    alt: "FRIENDVILL — The village my friends drew",
    villageTitle: (owner: string) => `${owner}'s Village`,
    recruiting: (count: number) => `Now recruiting · ${count} ${count === 1 ? "resident" : "residents"}`,
    firstResident: "Looking for the first resident",
  },
  ja: {
    brand: "FRIENDVILL",
    tagline: "友だちが描いたわたしの村",
    taglineSub: "友だちが描いたキャラが引っ越してくる",
    alt: "FRIENDVILL — 友だちが描いたわたしの村",
    villageTitle: (owner: string) => `${owner}の村`,
    recruiting: (count: number) => `住民募集中 · いま${count}人`,
    firstResident: "最初の住民を募集中",
  },
});
