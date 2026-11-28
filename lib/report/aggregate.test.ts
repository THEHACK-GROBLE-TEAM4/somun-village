import assert from "node:assert/strict";
import { test } from "node:test";
import type { Answers, Parts } from "../types.ts";
import { buildReport, domainOf, rarityOf, type ReportInput } from "./aggregate.ts";

const parts = (body: string, eyes = "round"): Parts => ({
  body,
  eyes,
  expression: "smile",
  weather: "sunny",
  drink: "water",
  item: "none",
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
    scene: answers.q17 ?? null,
    cheerOk: true,
    ...extra,
  };
}

test("문항 번호로 영역을 나눈다", () => {
  assert.equal(domainOf("q1"), "image");
  assert.equal(domainOf("q6"), "image");
  assert.equal(domainOf("q7"), "personality");
  assert.equal(domainOf("q12"), "personality");
  assert.equal(domainOf("q13"), "year2026");
  assert.equal(domainOf("q17"), "year2026");
  assert.equal(domainOf("q18"), "relation");
  assert.equal(domainOf("q20"), "relation");
  assert.equal(domainOf("q21"), null);
  assert.equal(domainOf("q0"), null);
});

test("문항별 분포와 최다 응답", () => {
  const residents = [
    resident("a", { q1: "cold", q2: "warm", q3: "cat", q9: "hold", q16: "sincere", q13: "godlife" }),
    resident("b", { q1: "cold", q2: "funny", q3: "dog", q9: "hold", q16: "sincere", q13: "growth" }),
    resident("c", { q1: "soft", q2: "warm", q3: "cat", q9: "face", q16: "laugh", q13: "godlife" }),
  ];
  const report = buildReport("v1", 1, residents, 123);

  assert.deepEqual(report.stats.q9, { hold: 2, face: 1 });
  assert.deepEqual(report.stats.q1, { cold: 2, soft: 1 });
  assert.deepEqual(report.firstImpression, { before: "cold", after: "warm" });
  assert.equal(report.specialCharacter.award, "sincere");
  assert.equal(report.specialCharacter.keyword, "godlife");
  assert.equal(report.specialCharacter.parts.body, "cat");
  assert.equal(report.residentCount, 3);
  assert.equal(report.version, 1);
  assert.equal(report.createdAt, 123);
  assert.equal(report.analysisStatus, "pending");
  assert.equal(report.analysis, null);
});

test("주관식은 분포에서 빠지고, 명장면은 묶어서 세고, 응원은 필터 통과한 것만 모인다", () => {
  const residents = [
    resident("a", { q1: "cold", q17: "축제 무대", q20: "화이팅" }),
    resident("b", { q1: "cold", q20: "나쁜 말" }, { scene: null, cheerOk: false }),
    resident("c", { q1: "cold", q17: "엠티", q20: "늘 고마워" }),
    resident("d", { q1: "cold", q17: " 축제 무대 " }, { cheerOk: false }),
  ];
  const report = buildReport("v1", 1, residents, 0);

  assert.equal(report.stats.q17, undefined);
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

test("일치도와 희귀도", () => {
  const same = { q1: "cold", q2: "warm", q7: "leader", q13: "godlife", q18: "5min" };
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
  assert.equal(all.specialCharacter.rarity, "legendary");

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

  assert.equal(rarityOf(0.8), "legendary");
  assert.equal(rarityOf(0.65), "epic");
  assert.equal(rarityOf(0.5), "rare");
  assert.equal(rarityOf(0.49), "common");
});

test("주민이 없으면 빈 리포트", () => {
  const report = buildReport("v1", 1, [], 0);
  assert.equal(report.residentCount, 0);
  assert.deepEqual(report.stats, {});
  assert.deepEqual(report.splitQuestions, []);
  assert.equal(report.specialCharacter.overallMatch, 0);
  assert.equal(report.specialCharacter.rarity, "common");
  assert.deepEqual(report.firstImpression, { before: null, after: null });
});
