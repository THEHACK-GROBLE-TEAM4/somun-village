/** 리포트 화면 문구 (app/v/[villageId]/report: ReportGate·ReportView·Teaser) */
import { defineMessages } from "../messages";

export const reportText = defineMessages({
  ko: {
    /** 선택지 문구를 감싸는 따옴표 */
    quote: (s: string) => `「${s}」`,
    // 잠금 화면 (ReportGate)
    gateKicker: (owner: string) => `2026 연말 결산 · ${owner}네 마을`,
    gateTitle: "친구들이 본 진짜 나",
    ownerOnly: "리포트는 마을 주인만 볼 수 있어요.",
    needMore: (remaining: number, now: number) => `주민이 ${remaining}명 더 입주하면 열 수 있어요. (지금 ${now}명)`,
    mayorMovesIn: "리포트를 열면 이장님이 마을 한가운데로 이사 와요.",
    contentsTitle: "리포트에 들어 있는 것",
    contents: [
      "친구들의 답을 모아 만든 특별 캐릭터 카드",
      "친구들 눈에 비친 나를 분석한 리포트: 첫인상과 지금, 일하는 방식, 감정과 관계, 친구마다 다르게 보이는 얼굴, 2026년",
      "강점과 성장 포인트, 2027년을 위한 제언",
      "친구들의 응원 한마디 전체와 문항별 통계",
    ],
    openFor: (price: string) => `${price}으로 리포트 열기`,
    // 열린 리포트 불러오기·쓰기
    gathering: "친구들의 답을 모으는 중…",
    loadFailed: "리포트를 불러오지 못했어요. 잠시 후 다시 열어 주세요.",
    loadingVersion: (v: number) => `v${v} 리포트를 불러오는 중…`,
    writing: (n: number, owner: string) => `친구 ${n}명의 답으로 ${owner}님 리포트를 쓰고 있어요`,
    writingSlow: "생각보다 오래 걸리고 있어요. 잠시 후 이 화면을 다시 열어 주세요.",
    writingHint: "1분 정도 걸려요. 이 화면을 열어 두면 다 쓰는 대로 보여 드려요.",
    versionsLabel: "리포트 버전",
    versionChip: (v: number, n: number) => `v${v} · ${n}명`,
    // 리포트 본문 (ReportView)
    viewKicker: (owner: string, v: number) => `2026 연말 결산 · ${owner}님 리포트 v${v}`,
    viewTitle: (n: number) => `친구 ${n}명이 본 나`,
    changesTitle: (prev: number) => `v${prev} 이후 달라진 점`,
    noChanges: "1등 답이 바뀐 질문은 없어요. 새 주민들의 답은 통계와 분석에 더해졌어요.",
    noAnswer: "(답 없음)",
    titleLabel: "친구들이 붙여 준 칭호",
    strengths: "강점",
    growth: "성장 포인트",
    advice2027: "2027년을 위한 제언",
    analysisFailed: "자세한 분석 글을 쓰지 못했어요. 숫자로 정리한 리포트를 먼저 보여 드려요.",
    rewriting: "분석 글 쓰는 중… (1분 정도)",
    rewrite: "분석 글 다시 쓰기",
    appendix: "부록",
    scenes: "친구들이 꼽은 올해의 명장면",
    cheersTitle: (n: number) => `응원 한마디 ${n}개`,
    noCheers: "아직 도착한 응원이 없어요.",
    statsTitle: "문항별 통계",
    people: (n: number) => `${n}명`,
    meetMayor: "마을에서 이장님 만나기",
    shareEndTitle: "친구들이 본 내 모습, 스토리에 올려 보세요",
    // 분석 본문이 없을 때 집계로 쓰는 글
    fallbackImpression: (before: string, after: string) =>
      `처음엔 「${before}」 사람이었는데, 지금 보니 「${after}」 사람이래요.`,
    fallbackYear: (keyword: string, channel: string, catchphrase: string) =>
      `올해 키워드 「${keyword}」, 유튜브를 한다면 「${channel}」 채널, 말버릇 「${catchphrase}」`,
    fallbackAdvice: (owner: string, wish: string) =>
      `친구들이 가장 많이 바란 내년의 ${owner}님은 「${wish}」예요. 친구들이 본 당신이라면 충분히 해낼 수 있어요.`,
  },
});

/** 결제 전 맛보기·다시 받기 안내·흐린 본문 미리 보기 (Teaser.tsx) */
export const teaserText = defineMessages({
  ko: {
    locked: "잠김",
    /** 흐리게 그리는 채움 글자 (실제 내용 아님) */
    hiddenFiller: "가나다라마바사아자차카타",
    previewLabel: "리포트 미리 보기",
    arrived: (n: number) => `친구 ${n}명의 답이 도착했어요. 살짝만 보여 드릴게요`,
    impressionRow: "첫인상 → 지금",
    impressionCount: (answered: number, count: number) => `친구 ${answered}명 중 ${count}명이 이렇게 답했어요`,
    butNow: "그런데 지금은?",
    cheerRow: "응원 한마디",
    cheersWaiting: (n: number) => `친구들이 남긴 응원 ${n}개가 기다리고 있어요`,
    splitRow: "친구들 의견이 팽팽하게 갈린 질문",
    /** "누구는 ▒, 누구는 ▒" 의 글자 조각 (가린 칸 두 개 앞·사이·뒤) */
    splitParts: ["누구는 ", ", 누구는 ", ""],
    /** "…고른 <b>찰떡 질문 N개</b>도 리포트에서…" */
    agreedBefore: "친구 절반 넘게 같은 답을 고른 ",
    agreedBold: (n: number) => `찰떡 질문 ${n}개`,
    agreedAfter: "도 리포트에서 볼 수 있어요.",
    // 다시 받기 안내
    newResidents: (n: number) => `지난 리포트 이후 새 주민 ${n}명이 입주했어요`,
    changedBefore: "새 주민들의 답으로 ",
    changedBold: (n: number) => `1등 답이 바뀐 질문이 ${n}개`,
    changedAfter: " 있어요",
    more: (n: number) => `외 ${n}개`,
    sameTop: "1등 답은 그대로예요. 새 주민들의 답은 통계와 분석에 더해져요.",
    newCheers: (n: number) => `새 응원 한마디 ${n}개도 도착했어요`,
    getAgain: (price: string) => `리포트 다시 받기 · ${price}`,
    // 흐린 본문 미리 보기
    bodyPreviewLabel: "리포트 본문 미리 보기",
    blurKicker: (owner: string, n: number) => `${owner}님 리포트 · 친구 ${n}명의 답으로`,
    volSections: (n: number) => `분석 ${n}개 장`,
    volStrengths: "강점 3 · 성장 포인트 2",
    volStats: (n: number) => `문항별 통계 ${n}개`,
    volCheers: (n: number) => `응원 한마디 ${n}개`,
    volScenes: (n: number) => `올해의 명장면 ${n}개`,
    impressionLead: (choice: string, answered: number, count: number) =>
      `처음에는 「${choice}」 사람이라는 인상이 가장 많았습니다 (친구 ${answered}명 중 ${count}명).`,
    /** 흐리게 그릴 채움 글 5개 (실제 리포트 내용이 아니다) */
    filler: [
      "친구들의 답을 하나씩 겹쳐 보면 처음 만났을 때의 인상과 지금의 모습 사이에 분명한 흐름이 보입니다. 특히 가까워진 뒤에 드러난 모습에 대해서는 여러 친구가 비슷한 이야기를 남겼습니다. 이 차이는 단순한 반전이 아니라 관계가 깊어지면서 보여 준 태도에서 나온 것으로 읽힙니다.",
      "함께 무언가를 할 때의 모습에 대해서는 답이 한쪽으로 모였습니다. 위기 상황을 상상한 문항과 하고 싶은 일을 묻는 문항의 답을 이어 보면, 친구들이 기대는 지점이 어디인지가 드러납니다. 본인은 잘 모를 수 있지만 주변에서는 꽤 일관되게 느끼고 있는 부분입니다.",
      "감정을 다루는 방식과 고민을 들어 주는 방식은 서로 닮아 있었습니다. 화가 났을 때의 모습을 고른 친구들과 고민 상담을 떠올린 친구들의 답이 같은 방향을 가리키고 있으며, 단톡방에서의 모습까지 더하면 관계 안에서의 역할이 또렷해집니다.",
      "몇몇 문항에서는 친구들의 의견이 팽팽하게 갈렸습니다. 이는 한 사람이 관계마다 다른 얼굴을 보여 준다는 뜻이기도 합니다. 누구에게는 든든한 사람이고 누구에게는 엉뚱한 사람으로 기억되는 이유를 답의 조합으로 살펴봅니다.",
      "올해를 한 단어로 고른 답과 자주 하던 말, 친구들이 꼽은 명장면을 함께 놓고 보면 2026년이 어떤 시간이었는지 그려집니다. 그리고 내년에 바라는 모습에 대한 답은 지금의 강점과 자연스럽게 이어집니다.",
    ],
    continueLocked: "이어지는 분석은 리포트를 열면 볼 수 있어요",
    oneTime: "한 번 결제로 전부 · 친구가 더 오면 리포트를 다시 받을 수 있어요",
    seeAll: (price: string) => `${price}으로 전체 보기`,
  },
});
