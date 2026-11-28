"use client";
// 특별 캐릭터 카드와 스토리 이미지 확인용 페이지 (담당: B). 가짜 데이터로 그린다.
import { SpecialCard } from "@/components/character/SpecialCard";
import { SaveSpecialStoryButton, SaveVillageStoryButton } from "@/components/share/StoryButtons";
import { SpecialStory, VillageStory } from "@/components/share/stories";
import type { Rarity, Resident, SpecialCharacter } from "@/lib/types";

const SPECIAL: SpecialCharacter = {
  parts: { body: "fox", eyes: "sparkle", expression: "grin", weather: "rainbow", drink: "strawberry_latte", item: "bulb_pin" },
  award: "diligent",
  keyword: "godsaeng",
  genre: "sitcom",
  catchphrase: "lets_go",
  keyword2027: "challenge",
  domainMatch: { image: 0.72, personality: 0.55, year2026: 0.8, relation: 0.4 },
  overallMatch: 0.64,
  rarity: "epic",
};

const BODIES = ["cat", "dog", "quokka", "fox", "bear", "sloth"];
const CLOSE = ["five_min", "one_meal", "one_semester", "still"];
const RESIDENTS: Resident[] = BODIES.map((body, i) => ({
  id: `demo${i}`,
  villageId: "demo",
  parts: {
    body,
    eyes: ["round", "sharp", "sparkle", "smile", "dot"][i % 5],
    expression: ["grin", "shy", "sleepy", "calm"][i % 4],
    weather: ["sun", "cloud", "rain", "rainbow", "swirl", "mist"][i],
    drink: ["iced_coffee", "strawberry_latte", "energy_can", "tea_cup", "cola", "water_bottle"][i],
    item: ["captain_hat", "bulb_pin", "hourglass", "party_hat", "beanie", "none"][i],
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

const RARITIES: Rarity[] = ["common", "rare", "epic", "legendary"];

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
        <h2 className="text-sm font-semibold">희귀도별 테두리</h2>
        <div className="flex flex-col gap-2">
          {RARITIES.map((rarity) => (
            <div key={rarity}>
              <SpecialCard special={{ ...SPECIAL, rarity }} ownerName="세은" residentCount={7} />
            </div>
          ))}
        </div>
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
