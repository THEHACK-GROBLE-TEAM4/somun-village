"use client";
// 특별 캐릭터 카드와 스토리 이미지 확인용 페이지 (담당: B). 가짜 데이터로 그린다.
import { SpecialCard } from "@/components/character/SpecialCard";
import { SaveSpecialStoryButton, SaveVillageStoryButton } from "@/components/share/StoryButtons";
import { SpecialStory, VillageStory } from "@/components/share/stories";
import type { Resident, SpecialCharacter } from "@/lib/types";

const SPECIAL: SpecialCharacter = {
  parts: { body: "rabbit", eyes: "bright", mouth: "open", item: "mic", acc: "flag", icon: "popper" },
  award: "vitamin",
  keyword: "godsaeng",
  genre: "variety",
  catchphrase: "yare",
  keyword2027: "challenge",
  domainMatch: { image: 0.72, personality: 0.55, year2026: 0.8, relation: 0.4 },
  overallMatch: 0.64,
  consensus: { questionId: "q8", choiceId: "close_only", count: 6, answered: 7 },
  mystery: {
    questionId: "q3",
    top: [
      { choiceId: "dog", count: 3 },
      { choiceId: "cat", count: 3 },
      { choiceId: "bear", count: 1 },
    ],
    answered: 7,
  },
  agreedCount: 7,
  impression: {
    before: { choiceId: "chic", count: 4, answered: 7 },
    after: { choiceId: "funny", count: 6, answered: 7 },
  },
  abilities: {
    warmth: 68,
    top: [
      { key: "humor", score: 91 },
      { key: "quirky", score: 78 },
      { key: "empathy", score: 74 },
    ],
  },
};

const BODIES = ["cat", "dog", "rabbit", "bear", "trex", "dog"];
const CLOSE = ["instant", "one_week", "one_semester", "never"];
const RESIDENTS: Resident[] = BODIES.map((body, i) => ({
  id: `demo${i}`,
  villageId: "demo",
  parts: {
    body,
    eyes: ["chic", "gentle", "smart", "bright", "quirky"][i % 5],
    mouth: ["open", "cat", "smile", "flat", "wavy"][i % 5],
    item: ["mirror", "donut", "dumbbell", "mic", "coffee"][i % 5],
    acc: ["flag", "helmet", "bandage", "heartpin", "nightcap", "none"][i],
    icon: ["popper", "heart", "bulb", "dots", "bolt", "heart"][i],
  },
  name: ["몽글이", "반짝이", "두둥이", "말랑이", "콩떡이", "꼬물이"][i],
  intro: "",
  lines: [],
  title: "",
  tags: [],
  scene: null,
  chatStyle: "",
  closeness: CLOSE[i % 4],
  nickname: null,
  createdAt: i,
}));

export default function SharePreviewPage() {
  return (
    <main className="flex flex-col gap-6 p-4 pb-16">
      <h1 className="text-lg font-bold">특별 캐릭터 카드 · 스토리 이미지 확인</h1>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">카드 (결제 전 / 후)</h2>
        <SpecialCard ownerName="세은" residentCount={5} locked />
        <SpecialCard special={SPECIAL} ownerName="세은" residentCount={7} />
        <SaveSpecialStoryButton special={SPECIAL} ownerName="세은" residentCount={7} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold">스토리 이미지 (9:16)</h2>
        <div className="grid grid-cols-2 gap-2 [&_svg]:h-auto [&_svg]:w-full">
          <VillageStory ownerName="세은" residents={RESIDENTS} mayor="building" site="somun-village.app/v/demo" />
          <SpecialStory special={SPECIAL} ownerName="세은" residentCount={7} site="somun-village.app" />
          <VillageStory ownerName="세은" residents={[]} mayor="empty" site="somun-village.app/v/demo" />
        </div>
        <SaveVillageStoryButton villageId="demo" ownerName="세은" residents={RESIDENTS} mayor="building" />
      </section>
    </main>
  );
}
