/** 링크 미리보기·검색에 보이는 제목·설명 (서버에서 쓴다) */
import { defineMessages } from "../messages";

export const siteMeta = defineMessages({
  ko: {
    brand: "프렌빌",
    title: "프렌빌 FRIENDVILL — 친구가 그린 나의 마을",
    description:
      "친구들이 20문항에 답하면 그 답대로 만든 캐릭터가 내 마을에 입주해요. 프렌빌(FRIENDVILL)에서 친구가 그린 나의 마을을 만들어 보세요.",
  },
});

export const villageMeta = defineMessages({
  ko: {
    brand: "프렌빌",
    title: (owner: string) => `${owner}네 마을 주민 모집 중`,
    description: "나를 어떻게 생각하는지 답해 주면, 그 답으로 만든 캐릭터가 내 마을에 입주해요.",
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
});
