import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { MIN_RESIDENTS_FOR_REPORT, PRICE_BASIC_REPORT } from "@/lib/constants";
import { checkoutUrl, type Order } from "@/lib/payment/groble";
import { buildReport, type ReportInput } from "@/lib/report/aggregate";
import type {
  Answers,
  CharacterText,
  Parts,
  QuestionId,
  Report,
  Resident,
  Village,
} from "@/lib/types";
import { isTextOk } from "./moderate";
import { getStore } from "./store";

/** 사용자에게 그대로 보여 줄 수 있는 오류 */
export class AppError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

const MAX_RESIDENTS = 200;
const ID_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

function randomId(length: number) {
  return Array.from(
    randomBytes(length),
    (b) => ID_ALPHABET[b % ID_ALPHABET.length],
  ).join("");
}

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

function text(value: unknown, max: number, label: string): string {
  if (typeof value !== "string") throw new AppError(`${label}을(를) 확인해 주세요.`);
  const trimmed = value.trim();
  if (!trimmed) throw new AppError(`${label}을(를) 입력해 주세요.`);
  if (trimmed.length > max) {
    throw new AppError(`${label}은(는) ${max}자까지 쓸 수 있어요.`);
  }
  return trimmed;
}

export async function createVillage(
  ownerNameInput: unknown,
): Promise<{ village: Village; ownerToken: string }> {
  const ownerName = text(ownerNameInput, 12, "닉네임");
  const village: Village = {
    id: randomId(8),
    ownerName,
    residentCount: 0,
    reportVersion: 0,
    createdAt: Date.now(),
  };
  const ownerToken = randomId(24);
  const store = await getStore();
  await store.createVillage(village, hashToken(ownerToken));
  return { village, ownerToken };
}

export async function getVillageWithResidents(
  villageId: string,
): Promise<{ village: Village; residents: Resident[] }> {
  const store = await getStore();
  const village = await store.getVillage(villageId);
  if (!village) throw new AppError("마을을 찾을 수 없어요.", 404);
  const residents = await store.listResidents(villageId);
  return { village, residents };
}

const QUESTION_ID = /^q([1-9]|1\d|20)$/;

function parseAnswers(input: unknown): Answers {
  if (!input || typeof input !== "object") {
    throw new AppError("설문 응답을 확인해 주세요.");
  }
  const answers: Answers = {};
  for (const [key, value] of Object.entries(input)) {
    if (!QUESTION_ID.test(key) || typeof value !== "string") continue;
    answers[key as QuestionId] = value.trim().slice(0, 40);
  }
  if (Object.keys(answers).length === 0) {
    throw new AppError("설문 응답이 비어 있어요.");
  }
  return answers;
}

function parseParts(input: unknown): Parts {
  if (!input || typeof input !== "object") {
    throw new AppError("캐릭터 정보를 확인해 주세요.");
  }
  const entries = Object.entries(input).filter(
    ([key, value]) =>
      key.length <= 24 && typeof value === "string" && value.length <= 40,
  );
  if (entries.length === 0 || entries.length > 16) {
    throw new AppError("캐릭터 정보를 확인해 주세요.");
  }
  return Object.fromEntries(entries) as Parts;
}

export async function addResident(
  villageId: string,
  input: unknown,
): Promise<Resident> {
  const body = (input ?? {}) as Record<string, unknown>;
  const answers = parseAnswers(body.answers);
  const parts = parseParts(body.parts);
  const name = text(body.name, 12, "캐릭터 이름");
  const intro =
    typeof body.intro === "string" ? body.intro.trim().slice(0, 60) : "";
  const lines = Array.isArray(body.lines)
    ? body.lines
        .filter((line): line is string => typeof line === "string")
        .slice(0, 3)
        .map((line) => line.trim().slice(0, 30))
        .filter(Boolean)
    : [];
  const nickname =
    typeof body.nickname === "string" && body.nickname.trim()
      ? body.nickname.trim().slice(0, 12)
      : null;

  const store = await getStore();
  const village = await store.getVillage(villageId);
  if (!village) throw new AppError("마을을 찾을 수 없어요.", 404);
  if (village.residentCount >= MAX_RESIDENTS) {
    throw new AppError("이 마을은 주민이 가득 찼어요.");
  }

  // 주관식과 직접 쓴 글은 저장하기 전에 걸러 낸다.
  if (!(await isTextOk(name)) || (nickname && !(await isTextOk(nickname)))) {
    throw new AppError("이름에 쓸 수 없는 표현이 있어요.");
  }
  const scene = answers.q17?.slice(0, 10) || null;
  const sceneOk = scene ? await isTextOk(scene) : false;
  const cheerOk = answers.q20 ? await isTextOk(answers.q20) : false;

  const resident: Resident = {
    id: randomId(12),
    villageId,
    parts,
    name,
    intro,
    lines,
    title: answers.q16 ?? "",
    tags: [answers.q8, answers.q9, answers.q10].filter(Boolean),
    scene: sceneOk ? scene : null,
    chatStyle: answers.q6 ?? "",
    closeness: answers.q18 ?? "",
    nickname,
    createdAt: Date.now(),
  };
  const added = await store.addResident(resident, { answers, cheerOk });
  if (!added) throw new AppError("마을을 찾을 수 없어요.", 404);
  return resident;
}

export async function isOwner(
  villageId: string,
  ownerToken: unknown,
): Promise<boolean> {
  if (typeof ownerToken !== "string" || !ownerToken) return false;
  const store = await getStore();
  const expected = await store.getOwnerTokenHash(villageId);
  if (!expected) return false;
  const actual = Buffer.from(hashToken(ownerToken));
  const wanted = Buffer.from(expected);
  return actual.length === wanted.length && timingSafeEqual(actual, wanted);
}

async function requireOwner(villageId: string, ownerToken: unknown) {
  if (!(await isOwner(villageId, ownerToken))) {
    throw new AppError("마을 주인만 할 수 있어요.", 403);
  }
}

export async function redeemCode(
  villageId: string,
  ownerToken: unknown,
  codeInput: unknown,
): Promise<Village> {
  await requireOwner(villageId, ownerToken);
  const code = text(codeInput, 40, "코드").toUpperCase();
  const store = await getStore();
  const village = await store.getVillage(villageId);
  if (!village) throw new AppError("마을을 찾을 수 없어요.", 404);
  if (village.residentCount < MIN_RESIDENTS_FOR_REPORT) {
    throw new AppError(
      `주민이 ${MIN_RESIDENTS_FOR_REPORT}명 모이면 열 수 있어요.`,
    );
  }
  const result = await store.redeemCode(code, villageId);
  if (result === "used") throw new AppError("이미 사용한 코드예요.");
  if (result === "invalid") throw new AppError("코드가 맞지 않아요.");
  return { ...village, reportVersion: Math.max(village.reportVersion, 1) };
}

/**
 * 최신 리포트. 잠겨 있으면 null.
 * 리포트는 결제(해제) 뒤 주인이 처음 열 때 그 시점의 응답으로 만들어 저장하고, 그다음부터는 저장된 것을 보여 준다.
 * 해제 방식(코드·웹훅)과 상관없이 reportVersion 만 올라가면 여기서 만들어진다.
 */
export async function getReport(
  villageId: string,
  ownerToken: unknown,
): Promise<Report | null> {
  await requireOwner(villageId, ownerToken);
  const store = await getStore();
  const village = await store.getVillage(villageId);
  if (!village) throw new AppError("마을을 찾을 수 없어요.", 404);
  if (village.reportVersion < 1) return null;

  const existing = await store.getReport(villageId, village.reportVersion);
  if (existing) return existing;

  const [residents, privates] = await Promise.all([
    store.listResidents(villageId),
    store.listResidentPrivates(villageId),
  ]);
  const inputs: ReportInput[] = residents
    .filter((r) => privates[r.id])
    .map((r) => ({
      id: r.id,
      parts: r.parts,
      answers: privates[r.id].answers,
      scene: r.scene,
      cheerOk: privates[r.id].cheerOk,
    }));
  const report = buildReport(
    villageId,
    village.reportVersion,
    inputs,
    Date.now(),
  );
  return store.saveReportOnce(report);
}

/**
 * 결제 시작: 결제 대기 주문을 만들고, 주문 id 를 붙인 그로블 결제창 주소를 돌려준다.
 * 결제가 끝나면 그로블 웹훅(app/api/webhooks/groble)이 이 주문으로 마을을 연다.
 */
export async function startCheckout(
  villageId: string,
  ownerToken: unknown,
): Promise<{ url: string }> {
  await requireOwner(villageId, ownerToken);
  const link = process.env.GROBLE_CHECKOUT_URL?.trim();
  if (!link) throw new AppError("결제를 준비하고 있어요. 잠시 후 다시 시도해 주세요.", 503);

  const store = await getStore();
  const village = await store.getVillage(villageId);
  if (!village) throw new AppError("마을을 찾을 수 없어요.", 404);
  if (village.reportVersion > 0) throw new AppError("이미 리포트를 열었어요.");
  if (village.residentCount < MIN_RESIDENTS_FOR_REPORT) {
    throw new AppError(`주민이 ${MIN_RESIDENTS_FOR_REPORT}명 모이면 열 수 있어요.`);
  }

  const order: Order = {
    id: randomId(16),
    villageId,
    product: "basic",
    amount: PRICE_BASIC_REPORT,
    status: "pending",
    merchantUid: null,
    createdAt: Date.now(),
    paidAt: null,
  };
  const url = checkoutUrl(link, order.id);
  if (!url) {
    console.error("[groble] GROBLE_CHECKOUT_URL 이 그로블 주소가 아니에요");
    throw new AppError("결제를 준비하고 있어요. 잠시 후 다시 시도해 주세요.", 503);
  }
  await store.createOrder(order);
  return { url };
}

/** 캐릭터 이름 후보·소개·대사. LLM 연결 전이라 고정 문구를 돌려준다. */
export async function generateCharacterText(
  answersInput: unknown,
): Promise<CharacterText> {
  parseAnswers(answersInput);
  return {
    nameCandidates: ["몽글이", "반짝이", "두둥이"],
    intro: "알고 보면 더 매력 있는 친구",
    lines: ["안녕!", "오늘 뭐 해?", "가자!"],
  };
}
