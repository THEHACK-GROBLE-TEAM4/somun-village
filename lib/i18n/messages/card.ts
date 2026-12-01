/** 특별 캐릭터 카드 문구 (components/character/SpecialCard.tsx, 스토리 이미지 components/share/stories.tsx) */
import { defineMessages } from "../messages";

export const cardText = defineMessages({
  ko: {
    yearHeader: (year: number, owner: string) => `${year} 한 해 동안 친구들이 본 ${owner}`,
    defaultTitle: "우리 마을 이장님",
    agreed: (n: number) => `찰떡 ${n}`,
    characterAlt: (owner: string) => `${owner} 특별 캐릭터`,
    versionBadge: (version: number, n: number) => `v${version} · 친구 ${n}명`,
    friendsBadge: (n: number) => `친구 ${n}명`,
    impressionTitle: "첫인상 → 지금",
    before: "처음엔",
    after: "지금은",
    ratio: (answered: number, count: number) => `${answered}명 중 ${count}명`,
    warmthTitle: "성격 온도",
    cold: "차가움",
    warm: "따뜻함",
    abilitiesTitle: "능력치",
    consensus: "모두가 인정한 나",
    unanimous: "모두가 인정한 나 · 만장일치",
    mystery: "알쏭달쏭한 나",
    lockedHint: (n: number) => `결제하면 친구 ${n}명이 매긴 능력치와 리포트를 볼 수 있어요`,
    footer: (n: number, owner: string) => `FRIENDVILL · 친구 ${n}명이 만든 ${owner} 카드`,
    /** 스토리 이미지 아래 큰 글씨, 이미지 대체 글 */
    madeBy: (n: number, owner: string) => `친구 ${n}명이 만든 ${owner}`,
  },
});
