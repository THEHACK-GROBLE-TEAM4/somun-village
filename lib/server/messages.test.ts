import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { translateError } from "./messages.ts";

const HANGUL = /[가-힣]/;

/** 서버 코드에서 AppError 로 던지는 한국어 문구 (따옴표 문자열만. 변수가 들어간 문구는 아래에서 따로 본다) */
function thrownMessages(): string[] {
  const files = ["lib/server/service.ts", "app/api/villages/[villageId]/owner/route.ts"];
  const found = new Set<string>();
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    for (const m of source.matchAll(/new AppError\(\s*"([^"]+)"/g)) found.add(m[1]);
  }
  return [...found];
}

test("AppError 로 던지는 문구는 모두 영어·일본어 번역이 있다", () => {
  const messages = thrownMessages();
  assert.ok(messages.length >= 15, `문구를 ${messages.length}개밖에 못 찾음`);
  for (const message of messages) {
    for (const locale of ["en", "ja"] as const) {
      const out = translateError(message, locale);
      assert.ok(!HANGUL.test(out), `${locale} 번역 없음: ${message}`);
    }
  }
});

test("칸 이름·숫자가 들어간 문구도 번역한다", () => {
  assert.equal(translateError("닉네임을(를) 입력해 주세요.", "en"), "Please enter your nickname.");
  assert.equal(translateError("캐릭터 이름은(는) 16자까지 쓸 수 있어요.", "en"), "Character names can be up to 16 characters.");
  assert.equal(translateError("캐릭터 이름은(는) 12자까지 쓸 수 있어요.", "ja"), "キャラクターの名前は12文字まで入力できます。");
  assert.equal(translateError("코드을(를) 확인해 주세요.", "ja"), "コードを確認してください。");
  assert.equal(translateError("주민이 3명 모이면 열 수 있어요.", "en"), "You can open this once 3 residents have moved in.");
  assert.equal(translateError("주민이 3명 모이면 열 수 있어요.", "ja"), "住民が3人集まると開けます。");
});

test("한국어는 그대로, 모르는 문구도 그대로", () => {
  assert.equal(translateError("마을을 찾을 수 없어요.", "ko"), "마을을 찾을 수 없어요.");
  assert.equal(translateError("처음 보는 문구", "en"), "처음 보는 문구");
});
