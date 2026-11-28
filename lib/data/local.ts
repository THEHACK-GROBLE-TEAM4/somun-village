import { MIN_RESIDENTS_FOR_REPORT } from "@/lib/constants";
import type {
  Answers,
  CharacterText,
  MayorHouseState,
  NewResident,
  Report,
  Resident,
  Village,
} from "@/lib/types";

const STORAGE_KEY = "somun-village:mock:v1";

/** 임시 구현에서만 통하는 잠금 해제 코드 */
export const MOCK_UNLOCK_CODE = "TEST";

type Store = {
  villages: Record<string, Village>;
  ownerTokens: Record<string, string>;
  residents: Resident[];
  answers: Record<string, Answers>;
};

const emptyStore = (): Store => ({
  villages: {},
  ownerTokens: {},
  residents: [],
  answers: {},
});

function load(): Store {
  if (typeof window === "undefined") {
    throw new Error("데이터 계층 임시 구현은 브라우저에서만 쓸 수 있어요.");
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw
      ? { ...emptyStore(), ...(JSON.parse(raw) as Store) }
      : emptyStore();
  } catch {
    return emptyStore();
  }
}

function save(store: Store) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function randomId(length: number) {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

/** 마을을 만든다. ownerToken은 관리용 비밀 링크에 쓰는 값이라 주인 브라우저에만 둔다. */
export async function createVillage(
  ownerName: string,
): Promise<{ village: Village; ownerToken: string }> {
  const store = load();
  const village: Village = {
    id: randomId(8),
    ownerName: ownerName.trim(),
    residentCount: 0,
    reportVersion: 0,
    createdAt: Date.now(),
  };
  const ownerToken = randomId(24);
  store.villages[village.id] = village;
  store.ownerTokens[village.id] = ownerToken;
  save(store);
  return { village, ownerToken };
}

export async function getVillage(villageId: string): Promise<Village | null> {
  return load().villages[villageId] ?? null;
}

/** 마을 주민 목록 (입주 순). 방문자에게 보여도 되는 정보만 들어 있다. */
export async function listResidents(villageId: string): Promise<Resident[]> {
  return load()
    .residents.filter((r) => r.villageId === villageId)
    .sort((a, b) => a.createdAt - b.createdAt);
}

/** 설문을 마친 친구의 캐릭터를 입주시킨다. */
export async function addResident(
  villageId: string,
  input: NewResident,
): Promise<Resident> {
  const store = load();
  const village = store.villages[villageId];
  if (!village) throw new Error("마을을 찾을 수 없어요.");

  const { answers } = input;
  const resident: Resident = {
    id: randomId(12),
    villageId,
    parts: input.parts,
    name: input.name.trim(),
    intro: input.intro,
    lines: input.lines,
    title: answers.q16 ?? "",
    tags: [answers.q8, answers.q9, answers.q10].filter(Boolean),
    scene: answers.q17?.trim() || null,
    chatStyle: answers.q6 ?? "",
    closeness: answers.q18 ?? "",
    nickname: input.nickname?.trim() || null,
    createdAt: Date.now(),
  };
  store.residents.push(resident);
  store.answers[resident.id] = answers;
  village.residentCount += 1;
  save(store);
  return resident;
}

/**
 * 캐릭터 이름 후보·한 줄 소개·대사. 실제 구현은 서버에서 LLM을 부른다.
 * 임시 구현은 고정 문구를 돌려준다.
 */
export async function generateCharacterText(
  answers: Answers,
): Promise<CharacterText> {
  void answers;
  return {
    nameCandidates: ["몽글이", "반짝이", "두둥이"],
    intro: "알고 보면 더 매력 있는 친구",
    lines: ["안녕!", "오늘 뭐 해?", "가자!"],
  };
}

/** 이장님 집 상태 */
export function mayorHouseState(village: Village): MayorHouseState {
  if (village.reportVersion > 0) return "done";
  if (village.residentCount >= MIN_RESIDENTS_FOR_REPORT) return "building";
  return "empty";
}

/** 주인 확인. 관리용 비밀 링크의 토큰이 맞는지 본다. */
export async function verifyOwner(
  villageId: string,
  ownerToken: string,
): Promise<boolean> {
  return load().ownerTokens[villageId] === ownerToken;
}

/** 잠금 해제 코드를 쓴다. 성공하면 리포트가 열린 마을을 돌려준다. */
export async function redeemCode(
  villageId: string,
  ownerToken: string,
  code: string,
): Promise<{ ok: true; village: Village } | { ok: false; reason: string }> {
  const store = load();
  const village = store.villages[villageId];
  if (!village) return { ok: false, reason: "마을을 찾을 수 없어요." };
  if (store.ownerTokens[villageId] !== ownerToken) {
    return { ok: false, reason: "마을 주인만 열 수 있어요." };
  }
  if (village.residentCount < MIN_RESIDENTS_FOR_REPORT) {
    return { ok: false, reason: "주민이 5명 모이면 열 수 있어요." };
  }
  if (code.trim().toUpperCase() !== MOCK_UNLOCK_CODE) {
    return { ok: false, reason: "코드가 맞지 않아요." };
  }
  village.reportVersion = Math.max(village.reportVersion, 1);
  save(store);
  return { ok: true, village };
}

/** 최신 리포트. 주인만 볼 수 있다. 리포트 생성은 아직 만들지 않아서 항상 null이다. */
export async function getReport(
  villageId: string,
  ownerToken: string,
): Promise<Report | null> {
  void villageId;
  void ownerToken;
  return null;
}
