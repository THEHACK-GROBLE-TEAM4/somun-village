import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { MIN_RESIDENTS_FOR_REPORT, PRICE_BASIC_REPORT } from "@/lib/constants";
import { checkoutUrl, type Order } from "@/lib/payment/groble";
import {
  buildReport,
  lockedTeaser,
  topAnswerChanges,
  updateTeaser,
  type ReportInput,
} from "@/lib/report/aggregate";
import type {
  Answers,
  CharacterText,
  Parts,
  QuestionId,
  Report,
  ReportTeaser,
  Resident,
  Village,
} from "@/lib/types";
import { choiceText, questionText } from "@/lib/report/labels";
import { FREE_TEXT_QUESTIONS } from "@/lib/report/aggregate";
import { CHEER_MAX, ROLE, SCENE_MAX, TAG_QUESTIONS } from "@/lib/survey/roles";
import { toLocale, type Locale } from "@/lib/i18n/locale";
import { analysisInProgress, runAnalysis } from "./analysis-job";
import { characterTextWithLlm, llmEnabled } from "./llm";
import { clip } from "./clip";
import { adminConfigured, uidFromIdToken } from "./firebase-admin";
import { checkTexts, passesWordList } from "./moderate";
import { getStore } from "./store";

/** 사용자에게 그대로 보여 줄 수 있는 오류 */
export class AppError extends Error {
  constructor(
    message: string,
    public status = 400,
    /** 응답에 함께 실어 보낼 값 (예: 이미 있는 마을 id) */
    public extra?: Record<string, unknown>,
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

/** 마을 주인 확인 수단: 관리 링크의 토큰, 또는 구글 로그인 ID 토큰 (둘 중 하나만 맞으면 된다) */
export type OwnerCred = { ownerToken?: unknown; idToken?: unknown };

export async function createVillage(
  ownerNameInput: unknown,
  idToken?: unknown,
  localeInput?: unknown,
): Promise<{ village: Village; ownerToken: string }> {
  const ownerName = text(ownerNameInput, 12, "닉네임");
  const village: Village = {
    id: randomId(8),
    ownerName,
    residentCount: 0,
    reportVersion: 0,
    locale: toLocale(localeInput),
    createdAt: Date.now(),
  };
  const ownerToken = randomId(24);
  // 마을은 구글 로그인한 주인만 만든다 (계정당 하나). 만든 마을은 그 계정에 바로 연결된다.
  // 서버에 Firebase 설정이 없는 로컬 개발에서만 로그인 없이 만들 수 있다.
  const ownerUid = await uidFromIdToken(idToken);
  if (!ownerUid && adminConfigured()) {
    throw new AppError("구글로 로그인하고 마을을 만들어 주세요.", 401);
  }
  const store = await getStore();
  const conflict = await store.createVillage(village, hashToken(ownerToken), ownerUid);
  if (conflict) {
    throw new AppError("이미 만든 마을이 있어요. 구글 계정 하나에 마을 하나만 만들 수 있어요.", 409, {
      villageId: conflict.existingVillageId,
    });
  }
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
    answers[key as QuestionId] = value.trim().slice(0, Math.max(SCENE_MAX, CHEER_MAX));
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

  const store = await getStore();
  const village = await store.getVillage(villageId);
  if (!village) throw new AppError("마을을 찾을 수 없어요.", 404);
  if (village.residentCount >= MAX_RESIDENTS) {
    throw new AppError("이 마을은 주민이 가득 찼어요.");
  }

  // 글자 수 한도는 마을 언어에 따라 다르다 (영어는 길게)
  const max = CHARACTER_TEXT_MAX[toLocale(village.locale)];
  // 이름 후보는 설문 화면 언어로 만들어서(한국어 마을을 영어로 보는 친구는 영어 후보) 언어 중 가장 긴 한도로 검사한다
  const name = text(body.name, NAME_MAX_ANY, "캐릭터 이름");
  const intro =
    typeof body.intro === "string" ? body.intro.trim().slice(0, max.intro) : "";
  const lines = Array.isArray(body.lines)
    ? body.lines
        .filter((line): line is string => typeof line === "string")
        .slice(0, 3)
        .map((line) => line.trim().slice(0, max.line))
        .filter(Boolean)
    : [];
  const nickname =
    typeof body.nickname === "string" && body.nickname.trim()
      ? body.nickname.trim().slice(0, max.name)
      : null;

  // 직접 쓴 글은 저장하기 전에 한 번에 걸러 낸다 (금칙어 → LLM)
  const scene = answers[ROLE.scene]?.slice(0, SCENE_MAX) || null;
  const cheer = answers[ROLE.cheer]?.slice(0, CHEER_MAX) || null;
  const items = [
    { kind: "캐릭터 이름", text: name },
    { kind: "닉네임", text: nickname },
    { kind: "올해의 명장면", text: scene },
    { kind: "응원 한마디", text: cheer },
  ] as const;
  const present = items.filter(
    (item): item is (typeof items)[number] & { text: string } => Boolean(item.text),
  );
  const verdicts = await checkTexts(present);
  let next = 0;
  const [nameOk, nicknameOk, sceneOk, cheerOk] = items.map((item) =>
    item.text ? verdicts[next++] : false,
  );
  if (!nameOk || (nickname && !nicknameOk)) {
    throw new AppError("이름에 쓸 수 없는 표현이 있어요.");
  }

  const resident: Resident = {
    id: randomId(12),
    villageId,
    parts,
    name,
    intro,
    lines,
    title: answers[ROLE.award] ?? "",
    tags: TAG_QUESTIONS.map((q) => answers[q]).filter(Boolean),
    scene: sceneOk ? scene : null,
    chatStyle: answers[ROLE.chat] ?? "",
    closeness: answers[ROLE.closeness] ?? "",
    nickname,
    createdAt: Date.now(),
  };
  const added = await store.addResident(resident, { answers, cheerOk });
  if (!added) throw new AppError("마을을 찾을 수 없어요.", 404);
  return resident;
}

async function tokenMatches(villageId: string, ownerToken: unknown): Promise<boolean> {
  if (typeof ownerToken !== "string" || !ownerToken) return false;
  const store = await getStore();
  const expected = await store.getOwnerTokenHash(villageId);
  if (!expected) return false;
  const actual = Buffer.from(hashToken(ownerToken));
  const wanted = Buffer.from(expected);
  return actual.length === wanted.length && timingSafeEqual(actual, wanted);
}

/**
 * 주인인지 확인한다. byToken: 관리 링크 토큰이 맞음, byAccount: 로그인한 계정이 이 마을에 연결돼 있음,
 * linked: 이 마을이 어떤 계정에든 연결돼 있음 ("내 계정에 연결" 버튼을 보여 줄지)
 */
export async function checkOwner(
  villageId: string,
  cred: OwnerCred,
): Promise<{ ok: boolean; byToken: boolean; byAccount: boolean; linked: boolean }> {
  const store = await getStore();
  const [byToken, uid, ownerUid] = await Promise.all([
    tokenMatches(villageId, cred.ownerToken),
    uidFromIdToken(cred.idToken),
    store.getOwnerUid(villageId),
  ]);
  const byAccount = Boolean(uid && ownerUid && uid === ownerUid);
  return { ok: byToken || byAccount, byToken, byAccount, linked: Boolean(ownerUid) };
}

export async function isOwner(villageId: string, cred: OwnerCred): Promise<boolean> {
  return (await checkOwner(villageId, cred)).ok;
}

async function requireOwner(villageId: string, cred: OwnerCred) {
  if (!(await isOwner(villageId, cred))) {
    throw new AppError("마을 주인만 할 수 있어요.", 403);
  }
}

/** 관리 링크로 들어온 주인이 마을을 로그인한 구글 계정에 연결한다 */
export async function linkVillage(villageId: string, cred: OwnerCred): Promise<{ linked: true }> {
  if (!(await tokenMatches(villageId, cred.ownerToken))) {
    throw new AppError("관리 링크로 들어온 마을만 연결할 수 있어요.", 403);
  }
  const uid = await uidFromIdToken(cred.idToken);
  if (!uid) throw new AppError("구글 로그인을 다시 해 주세요.", 401);
  const store = await getStore();
  const current = await store.getOwnerUid(villageId);
  if (current && current !== uid) {
    throw new AppError("이미 다른 계정에 연결된 마을이에요.", 409);
  }
  if (!current) {
    const conflict = await store.setOwnerUid(villageId, uid);
    if (conflict) {
      throw new AppError(
        "이 구글 계정에는 이미 다른 마을이 연결돼 있어요. 계정 하나에 마을 하나만 연결할 수 있어요.",
        409,
        { villageId: conflict.existingVillageId },
      );
    }
  }
  return { linked: true };
}

/** 로그인한 계정에 연결된 마을 목록 */
export async function myVillages(idToken: unknown): Promise<{ villages: Village[] }> {
  const uid = await uidFromIdToken(idToken);
  if (!uid) throw new AppError("구글 로그인을 다시 해 주세요.", 401);
  const store = await getStore();
  return { villages: await store.listVillagesByOwner(uid) };
}

export async function redeemCode(
  villageId: string,
  cred: OwnerCred,
  codeInput: unknown,
): Promise<Village> {
  await requireOwner(villageId, cred);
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
 * 리포트(숫자 집계)는 결제(해제) 뒤 주인이 처음 열 때 그 시점의 응답으로 만들어 저장하고, 그다음부터는 저장된 것을 보여 준다.
 * 해제 방식(코드·웹훅)과 상관없이 reportVersion 만 올라가면 여기서 만들어진다.
 * 분석 본문(LLM)은 여기서 쓰지 않는다. 화면이 analyzeReport 를 따로 부른다.
 */
export async function getReport(
  villageId: string,
  cred: OwnerCred,
  versionInput?: unknown,
): Promise<Report | null> {
  await requireOwner(villageId, cred);
  const store = await getStore();
  const village = await store.getVillage(villageId);
  if (!village) throw new AppError("마을을 찾을 수 없어요.", 404);
  if (village.reportVersion < 1) return null;

  // 지난 버전: 저장된 것을 그대로 보여 준다 (새로 만들지 않는다)
  const version = Number(versionInput);
  if (Number.isInteger(version) && version >= 1 && version < village.reportVersion) {
    const old = await store.getReport(villageId, version);
    return old ? normalizeReport(old) : null;
  }

  let report = await store.getReport(villageId, village.reportVersion);
  let created = false;
  if (!report) {
    // 새 버전(첫 리포트 또는 재분석)은 그때까지 쌓인 응답 전체로 처음부터 만든다
    const inputs = await loadReportInputs(villageId);
    const built = buildReport(villageId, village.reportVersion, inputs, Date.now());
    if (village.reportVersion > 1) {
      // 다시 받은 리포트: 지난 버전 이후 1등 답이 바뀐 문항 (결제 전 맛보기에서 "N개 바뀌었어요"라고 한 것)
      const previous = await store.getReport(villageId, village.reportVersion - 1);
      const beforeCount = previous?.residentCount ?? village.reportResidentCount;
      if (beforeCount != null) built.changes = topAnswerChanges(inputs, beforeCount);
    }
    // LLM 키가 없으면 분석을 쓸 수 없으니 처음부터 기본 리포트로 둔다
    if (!llmEnabled()) built.analysisStatus = "failed";
    report = await store.saveReportOnce(built);
    created = true;
  }
  // 마을 공개 정보(이장님 생김새, 리포트 때 주민 수)를 최신 버전에 맞춘다
  if (created || !village.specialParts || village.reportResidentCount == null) {
    await store.setLatestReport(villageId, {
      parts: report.specialCharacter.parts,
      residentCount: report.residentCount,
    });
  }
  return normalizeReport(report);
}

/** 리포트 집계에 넣을 주민 (입주 순, 응답이 있는 주민만) */
async function loadReportInputs(villageId: string): Promise<ReportInput[]> {
  const store = await getStore();
  const [residents, privates] = await Promise.all([
    store.listResidents(villageId),
    store.listResidentPrivates(villageId),
  ]);
  return residents
    .filter((r) => privates[r.id])
    .map((r) => ({
      id: r.id,
      parts: r.parts,
      answers: privates[r.id].answers,
      scene: r.scene,
      cheerOk: privates[r.id].cheerOk,
    }));
}

/**
 * 결제 전 맛보기 (주인만). 저장하지 않고 열 때마다 지금 응답으로 계산한다.
 * 주민이 MIN_RESIDENTS_FOR_REPORT명보다 적거나, 리포트를 연 뒤 새 주민이 없으면 null
 */
export async function getReportTeaser(
  villageId: string,
  cred: OwnerCred,
): Promise<ReportTeaser | null> {
  await requireOwner(villageId, cred);
  const store = await getStore();
  const village = await store.getVillage(villageId);
  if (!village) throw new AppError("마을을 찾을 수 없어요.", 404);
  if (village.residentCount < MIN_RESIDENTS_FOR_REPORT) return null;

  if (village.reportVersion < 1) {
    const inputs = await loadReportInputs(villageId);
    if (inputs.length < MIN_RESIDENTS_FOR_REPORT) return null;
    return lockedTeaser(buildReport(villageId, 0, inputs, Date.now()));
  }

  const beforeCount = village.reportResidentCount;
  if (beforeCount == null || village.residentCount <= beforeCount) return null;
  const inputs = await loadReportInputs(villageId);
  if (inputs.length <= beforeCount) return null;
  return updateTeaser(inputs, beforeCount);
}

/** 열린 리포트 버전 목록 (최신이 먼저). 아직 만들지 않은 최신 버전은 빠질 수 있다 */
export async function listReportVersions(
  villageId: string,
  cred: OwnerCred,
): Promise<{
  versions: { version: number; residentCount: number; createdAt: number; title: string | null }[];
}> {
  await requireOwner(villageId, cred);
  const store = await getStore();
  const village = await store.getVillage(villageId);
  if (!village) throw new AppError("마을을 찾을 수 없어요.", 404);
  const versions = await Promise.all(
    Array.from({ length: village.reportVersion }, (_, i) => village.reportVersion - i).map(
      (v) => store.getReport(villageId, v),
    ),
  );
  return {
    versions: versions
      .filter((r): r is Report => r !== null)
      .map((r) => ({
        version: r.version,
        residentCount: r.residentCount,
        createdAt: r.createdAt,
        title: r.analysis?.title ?? null,
      })),
  };
}

/** 예전 모양으로 저장된 리포트를 지금 모양으로 맞춘다 */
function normalizeReport(report: Report): Report {
  const scenes = (report.scenes as unknown[]).map((scene) =>
    typeof scene === "string" ? { text: scene, count: 1 } : (scene as Report["scenes"][number]),
  );
  return {
    ...report,
    scenes,
    analysisStatus: report.analysisStatus ?? (report.analysis ? "ready" : "pending"),
    analysis: report.analysis ?? null,
    analysisStartedAt: report.analysisStartedAt ?? null,
    analysisFinishedAt: report.analysisFinishedAt ?? null,
    analysisMs: report.analysisMs ?? null,
  };
}

/**
 * 분석 본문을 쓰게 한다. 이미 있거나 쓰는 중이면 지금 리포트를 그대로 돌려준다.
 * - 배포: Netlify 백그라운드 함수를 깨우고 바로 "쓰는 중"을 돌려준다 (Next 서버 함수는 스트리밍이라 10초 제한이 있어
 *   요청 안에서 30초짜리 작성을 기다리면 잘린다). 화면은 몇 초마다 상태를 다시 읽는다.
 * - 로컬 개발(ANALYSIS_TRIGGER_SECRET 없음): 요청 안에서 바로 쓴다.
 * @param origin 이 요청의 사이트 주소 (백그라운드 함수 주소를 만들 때)
 */
export async function analyzeReport(
  villageId: string,
  cred: OwnerCred,
  origin?: string,
): Promise<Report | null> {
  const report = await getReport(villageId, cred);
  if (!report || report.analysisStatus === "ready") return report;

  const secret = process.env.ANALYSIS_TRIGGER_SECRET?.trim();
  if (secret && origin && llmEnabled()) {
    if (!analysisInProgress(report)) {
      await triggerBackgroundAnalysis(origin, secret, villageId, report.version);
    }
    return { ...report, analysisStatus: "pending" };
  }

  await runAnalysis(villageId, report.version);
  return getReport(villageId, cred);
}

/** 백그라운드 함수를 깨운다. 함수는 바로 202를 돌려주고 뒤에서 쓴다 */
async function triggerBackgroundAnalysis(
  origin: string,
  secret: string,
  villageId: string,
  version: number,
) {
  try {
    const res = await fetch(`${origin}/.netlify/functions/analyze-report-background`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-trigger-secret": secret },
      body: JSON.stringify({ villageId, version }),
      signal: AbortSignal.timeout(5000),
    });
    console.log(`[report] ${villageId} v${version} 백그라운드 분석 요청 ${res.status}`);
  } catch (error) {
    console.error("[report] 백그라운드 분석 요청 실패", error instanceof Error ? error.message : error);
  }
}

/**
 * 결제 시작: 결제 대기 주문을 만들고, 주문 id 를 붙인 그로블 결제창 주소를 돌려준다.
 * 결제가 끝나면 그로블 웹훅(app/api/webhooks/groble)이 이 주문으로 마을을 연다.
 */
export async function startCheckout(
  villageId: string,
  cred: OwnerCred,
): Promise<{ url: string }> {
  await requireOwner(villageId, cred);
  const link = process.env.GROBLE_CHECKOUT_URL?.trim();
  if (!link) throw new AppError("결제를 준비하고 있어요. 잠시 후 다시 시도해 주세요.", 503);

  const store = await getStore();
  const village = await store.getVillage(villageId);
  if (!village) throw new AppError("마을을 찾을 수 없어요.", 404);
  // 같은 결제창 하나로 첫 리포트(v1)와 재분석(v2, v3, …)을 받는다
  let targetVersion = 1;
  if (village.reportVersion === 0) {
    if (village.residentCount < MIN_RESIDENTS_FOR_REPORT) {
      throw new AppError(`주민이 ${MIN_RESIDENTS_FOR_REPORT}명 모이면 열 수 있어요.`);
    }
  } else {
    const latest = await store.getReport(villageId, village.reportVersion);
    if (!latest) throw new AppError("먼저 지금 리포트를 열어 주세요.");
    if (village.residentCount <= latest.residentCount) {
      throw new AppError("지난 리포트 이후 새 주민이 들어오면 리포트를 다시 받을 수 있어요.");
    }
    targetVersion = village.reportVersion + 1;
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
    targetVersion,
  };
  const url = checkoutUrl(link, order.id);
  if (!url) {
    console.error("[groble] GROBLE_CHECKOUT_URL 이 그로블 주소가 아니에요");
    throw new AppError("결제를 준비하고 있어요. 잠시 후 다시 시도해 주세요.", 503);
  }
  await store.createOrder(order);
  return { url };
}

/** LLM 을 못 쓸 때의 캐릭터 문구 (언어별) */
const DEFAULT_CHARACTER_TEXT: Record<Locale, CharacterText> = {
  ko: {
    nameCandidates: ["몽글이", "반짝이", "두둥이"],
    intro: "알고 보면 더 매력 있는 친구",
    lines: ["안녕!", "오늘 뭐 해?", "가자!"],
  },
  en: {
    nameCandidates: ["Mochi", "Sparkle", "Bean"],
    intro: "Way more fun once you get to know them",
    lines: ["Hey!", "What's up?", "Let's go!"],
  },
  ja: {
    nameCandidates: ["もちまる", "きらり", "ぽてと"],
    intro: "知れば知るほどクセになる人",
    lines: ["やっほー!", "今日なにする?", "行こ行こ!"],
  },
};

/**
 * 캐릭터 이름·한 줄 소개·대사 글자 수 한도 (마을 언어별). 입주할 때(addResident)도 같은 한도로 본다.
 * LLM 에게는 이보다 짧게 쓰라고 한다 (lib/server/llm.ts CHARACTER_PROMPT). 영어는 같은 말도 글자가 많아서 넉넉히 둔다
 */
const CHARACTER_TEXT_MAX: Record<Locale, { name: number; intro: number; line: number }> = {
  ko: { name: 12, intro: 60, line: 30 },
  en: { name: 16, intro: 80, line: 40 },
  ja: { name: 12, intro: 60, line: 30 },
};

/** 캐릭터 이름 길이 한도 중 가장 긴 것 */
const NAME_MAX_ANY = Math.max(...Object.values(CHARACTER_TEXT_MAX).map((m) => m.name));

/** 개수와 길이를 맞춘다 (단어 중간에서 자르지 않는다). 모자라면 기본 문구로 채운다 */
function fitList(values: string[], count: number, max: number, fallback: string[]) {
  const cleaned = values.map((v) => clip(v, max)).filter(Boolean);
  const unique = [...new Set(cleaned)];
  for (const f of fallback) if (unique.length < count && !unique.includes(f)) unique.push(f);
  return unique.slice(0, count);
}

/** 캐릭터 이름 후보 3개·한 줄 소개·대사 3개. LLM(Haiku)이 실패하면 기본 문구 */
export async function generateCharacterText(
  answersInput: unknown,
  localeInput?: unknown,
): Promise<CharacterText> {
  const answers = parseAnswers(answersInput);
  const locale = toLocale(localeInput);
  const fallback = DEFAULT_CHARACTER_TEXT[locale];
  // 주관식은 넘기지 않는다 (검열 전 글이라서). 문항·답은 그 언어 문구로 넘긴다
  const readable: Record<string, string> = {};
  for (const [id, value] of Object.entries(answers) as [QuestionId, string][]) {
    if (FREE_TEXT_QUESTIONS.includes(id)) continue;
    readable[questionText(id, undefined, locale)] = choiceText(id, value, undefined, locale);
  }
  const draft = await characterTextWithLlm(readable, locale);
  if (!draft) return fallback;

  // 모델이 쓴 글이라 금칙어만 한 번 더 본다
  const max = CHARACTER_TEXT_MAX[locale];
  const intro = clip(draft.intro, max.intro);
  return {
    nameCandidates: fitList(
      draft.names.filter(passesWordList),
      3,
      max.name,
      fallback.nameCandidates,
    ),
    intro: intro && passesWordList(intro) ? intro : fallback.intro,
    lines: fitList(draft.lines.filter(passesWordList), 3, max.line, fallback.lines),
  };
}
