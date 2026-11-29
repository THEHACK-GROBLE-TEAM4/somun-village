import assert from "node:assert/strict";
import { test } from "node:test";
import type { Answers, Parts } from "../types.ts";
import {
  buildReport,
  cheerPreview,
  domainOf,
  lockedTeaser,
  topAnswerChanges,
  updateTeaser,
  type ReportInput,
} from "./aggregate.ts";
import { ABILITY_MIN_QUESTIONS, ABILITY_WEIGHTS, abilitiesFromStats, withCardStats } from "./card.ts";

const parts = (body: string, eyes = "gentle"): Parts => ({
  body,
  eyes,
  mouth: "smile",
  item: "donut",
  acc: "none",
  icon: "heart",
});

function resident(
  id: string,
  answers: Answers,
  extra: Partial<ReportInput> = {},
): ReportInput {
  return {
    id,
    parts: parts(answers.q3 ?? "cat"),
    answers,
    scene: answers.q19 ?? null,
    cheerOk: true,
    ...extra,
  };
}

test("문항마다 정해 둔 영역으로 나눈다 (주관식은 없음)", () => {
  assert.equal(domainOf("q1"), "image");
  assert.equal(domainOf("q4"), "image");
  assert.equal(domainOf("q9"), "image");
  assert.equal(domainOf("q5"), "personality");
  assert.equal(domainOf("q10"), "personality");
  assert.equal(domainOf("q11"), "year2026");
  assert.equal(domainOf("q16"), "year2026");
  assert.equal(domainOf("q2"), "relation");
  assert.equal(domainOf("q18"), "relation");
  assert.equal(domainOf("q19"), null);
  assert.equal(domainOf("q20"), null);
  assert.equal(domainOf("q21"), null);
  assert.equal(domainOf("q0"), null);
});

test("문항별 분포와 최다 응답", () => {
  const residents = [
    resident("a", { q1: "chic", q4: "warm", q3: "cat", q9: "kind", q17: "vitamin", q15: "godsaeng", q12: "mukbang" }),
    resident("b", { q1: "chic", q4: "funny", q3: "dog", q9: "kind", q17: "vitamin", q15: "chaos", q12: "mukbang" }),
    resident("c", { q1: "gentle", q4: "warm", q3: "cat", q9: "cool", q17: "pillar", q15: "godsaeng", q12: "variety" }),
  ];
  const report = buildReport("v1", 1, residents, 123);

  assert.deepEqual(report.stats.q9, { kind: 2, cool: 1 });
  assert.deepEqual(report.stats.q1, { chic: 2, gentle: 1 });
  // 첫인상(q1) → 지금 보는 모습(q4)
  assert.deepEqual(report.firstImpression, { before: "chic", after: "warm" });
  // 칭호: q15 키워드 + q17 너한테 어떤 사람, "장르" 칸은 q12 유튜브 채널
  assert.equal(report.specialCharacter.award, "vitamin");
  assert.equal(report.specialCharacter.keyword, "godsaeng");
  assert.equal(report.specialCharacter.genre, "mukbang");
  assert.equal(report.specialCharacter.parts.body, "cat");
  assert.equal(report.residentCount, 3);
  assert.equal(report.version, 1);
  assert.equal(report.createdAt, 123);
  assert.equal(report.analysisStatus, "pending");
  assert.equal(report.analysis, null);
});

test("주관식은 분포에서 빠지고, 명장면은 묶어서 세고, 응원은 필터 통과한 것만 모인다", () => {
  const residents = [
    resident("a", { q1: "chic", q19: "축제 무대", q20: "화이팅" }),
    resident("b", { q1: "chic", q20: "나쁜 말" }, { scene: null, cheerOk: false }),
    resident("c", { q1: "chic", q19: "엠티", q20: "늘 고마워" }),
    resident("d", { q1: "chic", q19: " 축제 무대 " }, { cheerOk: false }),
  ];
  const report = buildReport("v1", 1, residents, 0);

  assert.equal(report.stats.q19, undefined);
  assert.equal(report.stats.q20, undefined);
  assert.deepEqual(report.scenes, [
    { text: "축제 무대", count: 2 },
    { text: "엠티", count: 1 },
  ]);
  assert.deepEqual(report.cheers, ["화이팅", "늘 고마워"]);
});

test("동점이면 먼저 입주한 주민의 답을 고른다", () => {
  const residents = [
    resident("a", { q3: "fox" }),
    resident("b", { q3: "bear" }),
    resident("c", { q3: "bear" }),
    resident("d", { q3: "fox" }),
  ];
  const report = buildReport("v1", 1, residents, 0);
  assert.equal(report.specialCharacter.parts.body, "fox");
});

test("의견이 갈린 문항 TOP 3: 최다 답 비율이 낮은 순, 답이 하나뿐이거나 거의 모인 문항은 제외", () => {
  const residents = [
    resident("a", { q1: "x", q7: "leader", q8: "a", q9: "a", q10: "a" }),
    resident("b", { q1: "x", q7: "quiet", q8: "a", q9: "b", q10: "b" }),
    resident("c", { q1: "x", q7: "idea", q8: "b", q9: "a", q10: "c" }),
    resident("d", { q1: "x", q7: "mood", q8: "a", q9: "b", q10: "d" }),
  ];
  const report = buildReport("v1", 1, residents, 0);
  const ids = report.splitQuestions.map((s) => s.questionId);

  // q7, q10: 4가지로 갈림(0.25). 동점이면 답 가짓수, 그다음 문항 번호 순
  // q9: 2:2 (0.5), q8: 3:1 (0.75) 거의 모여서 제외, q1: 한 가지라 제외
  assert.deepEqual(ids, ["q7", "q10", "q9"]);
  assert.equal(report.splitQuestions[0].topShare, 0.25);
  assert.equal(report.splitQuestions[0].top.length, 2);
  assert.ok(!ids.includes("q1"));

  // 3:1만 있는 경우에는 갈린 문항이 없다
  const mostlyAgreed = buildReport(
    "v1",
    1,
    [resident("a", { q8: "a" }), resident("b", { q8: "a" }), resident("c", { q8: "a" }), resident("d", { q8: "b" })],
    0,
  );
  assert.deepEqual(mostlyAgreed.splitQuestions, []);

  // 5명 3:2 (60%)는 갈린 것으로 본다
  const fiveSplit = buildReport(
    "v1",
    1,
    ["a", "b", "c", "d", "e"].map((id, i) => resident(id, { q9: i < 3 ? "hold" : "face" })),
    0,
  );
  assert.deepEqual(fiveSplit.splitQuestions.map((x) => x.questionId), ["q9"]);
});

test("일치도", () => {
  const same = { q1: "chic", q2: "instant", q7: "listen", q13: "homebody", q18: "rest" };
  const all = buildReport(
    "v1",
    1,
    ["a", "b", "c", "d", "e"].map((id) => resident(id, { ...same })),
    0,
  );
  assert.equal(all.specialCharacter.overallMatch, 1);
  assert.deepEqual(all.specialCharacter.domainMatch, {
    image: 1,
    personality: 1,
    year2026: 1,
    relation: 1,
  });

  const mixed = buildReport(
    "v1",
    1,
    [
      resident("a", { q1: "a", q7: "a" }),
      resident("b", { q1: "b", q7: "a" }),
    ],
    0,
  );
  // q1: 0.5, q7: 1 → 전체 0.75, 응답 없는 영역은 0
  assert.equal(mixed.specialCharacter.overallMatch, 0.75);
  assert.equal(mixed.specialCharacter.domainMatch.image, 0.5);
  assert.equal(mixed.specialCharacter.domainMatch.personality, 1);
  assert.equal(mixed.specialCharacter.domainMatch.relation, 0);
});

test("주민이 없으면 빈 리포트", () => {
  const report = buildReport("v1", 1, [], 0);
  assert.equal(report.residentCount, 0);
  assert.deepEqual(report.stats, {});
  assert.deepEqual(report.splitQuestions, []);
  assert.equal(report.specialCharacter.overallMatch, 0);
  assert.deepEqual(report.firstImpression, { before: null, after: null });
});

// ── 특별 캐릭터 카드: 모두가 인정한 나 / 알쏭달쏭한 나 / 찰떡 N문항 ──

/** 문항별 답 열로 주민을 만든다. 예: { q1: ["a", "a", "b"] } → 주민 3명. 빈 칸(undefined)은 그 주민이 답하지 않은 것 */
function residentsFrom(columns: Record<string, (string | undefined)[]>): ReportInput[] {
  const n = Math.max(0, ...Object.values(columns).map((c) => c.length));
  return Array.from({ length: n }, (_, i) =>
    resident(
      `r${i}`,
      Object.fromEntries(
        Object.entries(columns)
          .filter(([, c]) => c[i])
          .map(([q, c]) => [q, c[i] as string]),
      ) as Answers,
    ),
  );
}

const card = (columns: Record<string, (string | undefined)[]>) =>
  buildReport("v1", 1, residentsFrom(columns), 0).specialCharacter;

test("카드에 이미 나오는 문항(q1·q4·q15·q17)은 만장일치여도 모두가 인정한 나로 뽑지 않는다", () => {
  const sc = card({
    q1: ["chic", "chic", "chic"],
    q4: ["warm", "warm", "warm"],
    q15: ["godsaeng", "godsaeng", "godsaeng"],
    q17: ["vitamin", "vitamin", "vitamin"],
    q9: ["kind", "kind", "cool"],
  });
  assert.deepEqual(sc.consensus, { questionId: "q9", choiceId: "kind", count: 2, answered: 3 });
  // 찰떡은 카드에 나오는 문항도 센다: q1·q4·q15·q17(전원) + q9(3명 중 2명)
  assert.equal(sc.agreedCount, 5);
});

test("1등이 동점인 문항은 모두가 인정한 나 후보에서 빠진다", () => {
  const sc = card({
    q5: ["a", "a", "a", "b", "b", "b"], // 3:3 동점 (50%)
    q6: ["c", "c", "c", "d", "d", "e"], // 3:2:1 (50%)
  });
  assert.equal(sc.consensus?.questionId, "q6");
  assert.equal(sc.consensus?.choiceId, "c");
});

test("가장 높은 비율도 0.4 미만이면 모두가 인정한 나는 없다", () => {
  const sc = card({ q5: ["a", "a", "b", "c", "d", "e"] }); // 6명 중 2명 (0.33)
  assert.equal(sc.consensus, null);
});

test("비율이 같으면 답한 친구가 많은 문항, 그다음 문항 번호가 앞선 문항", () => {
  const sc = card({
    // 둘 다 0.6: q6은 5명 중 3명, q9는 10명 중 6명 → 답한 친구가 많은 q9 (문항 번호는 뒤)
    q6: ["a", "a", "a", "b", "b", undefined, undefined, undefined, undefined, undefined],
    q9: ["a", "a", "a", "a", "a", "a", "b", "b", "c", "c"],
  });
  assert.equal(sc.consensus?.questionId, "q9");
  const same = card({
    q6: ["a", "a", "a", "b", "b", "b", "a"], // 7명 중 4명
    q9: ["a", "a", "a", "a", "b", "b", "b"], // 7명 중 4명
  });
  assert.equal(same.consensus?.questionId, "q6");
});

test("알쏭달쏭한 나는 1·2등 표 차이가 가장 작은 문항 (2·2·2·1·1보다 3·3·1·1)", () => {
  const sc = card({
    q5: ["a", "a", "b", "b", "c", "c", "d", "e"], // 2·2·2·1·1 (차이 0, 합 4)
    q6: ["a", "a", "a", "b", "b", "b", "c", "d"], // 3·3·1·1 (차이 0, 합 6)
    q7: ["a", "a", "a", "a", "b", "b", "b", "c"], // 4·3·1 (차이 1) → 모두가 인정한 나
  });
  assert.equal(sc.consensus?.questionId, "q7");
  assert.deepEqual(sc.mystery, {
    questionId: "q6",
    top: [
      { choiceId: "a", count: 3 },
      { choiceId: "b", count: 3 },
      { choiceId: "c", count: 1 },
    ],
    answered: 8,
  });
});

test("모두가 인정한 나로 뽑힌 문항은 알쏭달쏭한 나로 다시 뽑지 않는다", () => {
  const sc = card({
    q2: ["a", "a", "a", "b", "b"], // 3:2 (0.6, 차이 1) → 모두가 인정한 나
    q3: ["cat", "cat", "cat", "dog", "bear"], // 3:1:1 (0.6, 차이 2)
  });
  assert.equal(sc.consensus?.questionId, "q2");
  assert.equal(sc.mystery?.questionId, "q3");
});

test("거의 다 같은 답이면 알쏭달쏭한 나는 없다", () => {
  const sc = card({ q5: ["a", "a", "a", "a", "b"], q6: ["c", "c", "c", "c", "c"] });
  assert.equal(sc.mystery, null);
});

test("찰떡 문항: 절반을 넘는 문항만 센다, 답한 친구가 1명뿐인 문항은 세지 않는다", () => {
  const sc = card({
    q1: ["a", "a", "a", "a", "a", "b", "b", "b"], // 5:3 → 셈
    q3: ["cat", "cat", "cat", "cat", "dog", "dog", "dog", "dog"], // 4:4 → 안 셈
    q4: ["warm"], // 1명만 답함 → 안 셈
  });
  assert.equal(sc.agreedCount, 1);
});

test("응답이 없으면 카드 칸은 모두 비어 있다", () => {
  const sc = buildReport("v1", 1, [], 0).specialCharacter;
  assert.equal(sc.consensus, null);
  assert.equal(sc.mystery, null);
  assert.equal(sc.agreedCount, 0);
});

// ── 특별 캐릭터 카드: 첫인상 → 지금 / 성격 온도·능력치 (lib/report/card.ts) ──

test("첫인상 → 지금: 각 문항의 최다 답과 그 답을 고른 친구 수", () => {
  const sc = card({ q1: ["chic", "chic", "gentle"], q4: ["warm", "warm", "warm"] });
  assert.deepEqual(sc.impression, {
    before: { choiceId: "chic", count: 2, answered: 3 },
    after: { choiceId: "warm", count: 3, answered: 3 },
  });
  assert.equal(buildReport("v1", 1, [], 0).specialCharacter.impression, null);
});

/** 문항별 답 열 → 카드 능력치 (저장하지 않고 분포로 계산) */
const abilitiesOf = (columns: Record<string, (string | undefined)[]>) =>
  abilitiesFromStats(buildReport("v1", 1, residentsFrom(columns), 0).stats);

test("성격 온도: 다정한 답이 많으면 따뜻하고, 차가운 답이 많으면 차갑다", () => {
  const warm = abilitiesOf({ q1: ["gentle", "gentle"], q4: ["warm", "warm"], q7: ["empathy", "empathy"] });
  const cold = abilitiesOf({ q1: ["chic", "chic"], q5: ["ghost", "ghost"], q9: ["cool", "cool"] });
  assert.equal(warm?.warmth, 100);
  assert.equal(cold?.warmth, 3);
  // q4 "same"(첫인상 그대로)은 온도표에 없어서 뺀다
  assert.equal(abilitiesOf({ q1: ["gentle"], q4: ["same"] })?.warmth, 100);
});

test("능력치 후보는 모두 근거 문항이 충분하다 (한두 명 답에 크게 흔들리지 않게)", () => {
  for (const [key, table] of Object.entries(ABILITY_WEIGHTS)) {
    assert.ok(Object.keys(table).length >= ABILITY_MIN_QUESTIONS, key);
  }
});

test("카드에는 평소보다 두드러진 능력치 3개만, 사람마다 다르게 나온다", () => {
  const homebody = abilitiesOf({
    q5: ["ghost", "ghost", "ghost"],
    q11: ["napping", "napping", "napping"],
    q13: ["homebody", "homebody", "homebody"],
    q14: ["go_home", "go_home", "go_home"],
    q18: ["rest", "rest", "rest"],
  });
  assert.equal(homebody?.top.length, 3);
  assert.equal(homebody?.top[0].key, "homebody");

  const leader = abilitiesOf({
    q7: ["solution", "solution", "solution"],
    q10: ["charisma", "charisma", "charisma"],
    q11: ["leader", "leader", "leader"],
    q17: ["role_model", "role_model", "role_model"],
  });
  assert.equal(leader?.top[0].key, "leader");
  assert.notDeepEqual(
    homebody?.top.map((a) => a.key),
    leader?.top.map((a) => a.key),
  );
  // 같은 답이면 늘 같은 결과
  assert.deepEqual(
    abilitiesOf({ q7: ["solution"], q10: ["charisma"], q11: ["leader"], q17: ["role_model"] })?.top.map((a) => a.key),
    leader?.top.map((a) => a.key),
  );
});

test("계산할 답이 없으면 능력치는 비어 있다", () => {
  assert.equal(abilitiesOf({ q3: ["cat", "dog"] }), null);
  assert.equal(abilitiesFromStats({}), null);
});

test("카드 칸은 분포로 채운다: 예전 리포트의 첫인상, 저장된 예전 모양 능력치는 무시하고 다시 계산", () => {
  const report = buildReport("v1", 1, residentsFrom({ q1: ["chic", "bright"], q4: ["funny", "funny"] }), 0);
  const { impression, ...old } = report.specialCharacter;
  const stale = { ...old, abilities: { warmth: 1, energy: 2, humor: 3, grit: 4 } } as unknown as typeof old;
  const filled = withCardStats({ specialCharacter: stale, stats: report.stats });
  assert.deepEqual(filled.impression, impression);
  assert.deepEqual(filled.abilities, abilitiesFromStats(report.stats));
});

test("다시 받기: 새 주민 때문에 1등 답이 바뀐 문항만 고른다", () => {
  const residents = [
    resident("a", { q1: "chic", q5: "ghost", q9: "kind" }),
    resident("b", { q1: "chic", q5: "reactor", q9: "kind" }),
    // 여기까지가 지난 리포트 (q5 는 동점이라 먼저 나온 ghost 가 1등)
    resident("c", { q1: "gentle", q5: "reactor", q9: "kind", q6: "hold" }),
  ];
  assert.deepEqual(topAnswerChanges(residents, 2), [
    { questionId: "q5", before: "ghost", after: "reactor" },
    { questionId: "q6", before: null, after: "hold" },
  ]);
  // 새 주민이 없으면 바뀐 것도 없다
  assert.deepEqual(topAnswerChanges(residents, 3), []);
});

test("다시 받기 맛보기: 바뀐 문항 수·새 주민·새 응원 (답은 담지 않는다)", () => {
  const residents = [
    resident("a", { q5: "ghost", q20: "화이팅" }),
    resident("b", { q5: "reactor", q20: "고마워" }),
    resident("c", { q5: "reactor", q20: "사랑해" }),
    resident("d", { q5: "reactor", q20: "걸러진 글" }, { cheerOk: false }),
  ];
  const teaser = updateTeaser(residents, 2);
  assert.deepEqual(teaser, {
    kind: "update",
    newResidents: 2,
    changedCount: 1,
    changedQuestionIds: ["q5"],
    newCheers: 1,
  });
  assert.ok(!JSON.stringify(teaser).includes("reactor"));
});

test("결제 전 맛보기: 첫인상 1등만 공개하고 응원은 앞 몇 글자만", () => {
  const report = buildReport(
    "v1",
    0,
    [
      resident("a", { q1: "chic", q4: "warm", q20: "올해 진짜 고생 많았어 내년엔 더 잘 될 거야" }),
      resident("b", { q1: "chic", q4: "funny", q20: "밥 사" }),
      resident("c", { q1: "gentle", q4: "warm" }),
    ],
    0,
  );
  const teaser = lockedTeaser(report);
  assert.equal(teaser.residentCount, 3);
  assert.deepEqual(teaser.impression, { choiceId: "chic", count: 2, answered: 3 });
  assert.equal(teaser.cheerCount, 2);
  assert.deepEqual(teaser.cheerPreviews, ["올해 진", "밥"]);
  assert.equal(teaser.statsCount, 2);
  assert.equal(teaser.sceneCount, 0);
  // 지금(q4) 답은 잠근다
  assert.ok(!JSON.stringify(teaser).includes("warm"));
});

test("응원 미리보기는 짧은 글도 한 글자만, 긴 글도 네 글자까지", () => {
  assert.equal(cheerPreview("ㅋ"), "ㅋ");
  assert.equal(cheerPreview("  밥 사  "), "밥");
  assert.equal(cheerPreview("가나다라마바사아자차카타파하"), "가나다");
  assert.equal(cheerPreview("가".repeat(40)), "가가가가");
});

test("결제 전 맛보기: 첫인상이 모두 달라 1등이 없으면 첫인상은 보여 주지 않는다", () => {
  const report = buildReport(
    "v1",
    0,
    [
      resident("a", { q1: "chic" }),
      resident("b", { q1: "gentle" }),
      resident("c", { q1: "smart" }),
    ],
    0,
  );
  assert.equal(lockedTeaser(report).impression, null);
});
