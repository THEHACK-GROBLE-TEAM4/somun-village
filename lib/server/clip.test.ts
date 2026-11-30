import assert from "node:assert/strict";
import { test } from "node:test";
import { clip } from "./clip.ts";

test("한도 안이면 그대로 (앞뒤 공백만 뗀다)", () => {
  assert.equal(clip("  Hey bestie  ", 16), "Hey bestie");
});

test("영어는 단어 중간에서 끊지 않는다", () => {
  assert.equal(clip("Professional napper of the century", 20), "Professional napper");
  assert.equal(clip("Snack goblin, certified", 14), "Snack goblin");
});

test("한도 바로 뒤가 띄어쓰기면 한도까지 쓴다", () => {
  assert.equal(clip("abcd efgh", 4), "abcd");
});

test("띄어쓰기가 없거나 너무 앞이면 한도에서 자른다", () => {
  assert.equal(clip("いつでもどこでも全力ダッシュする人", 10), "いつでもどこでも全力");
  assert.equal(clip("a supercalifragilistic", 10), "a supercal");
});
