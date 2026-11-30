/**
 * 데이터 계층. 화면은 Firestore를 직접 부르지 않고 여기 함수만 쓴다.
 *
 * 모든 함수는 서버(/api/...)에 요청을 보낸다. 브라우저에서(클라이언트 컴포넌트의 이벤트·effect 안에서) 부른다.
 * 실패하면 사용자에게 보여 줄 수 있는 메시지를 담은 Error를 던진다.
 */
import { MIN_RESIDENTS_FOR_REPORT } from "@/lib/constants";
import { currentIdToken } from "@/lib/firebase-client";
import type { Locale } from "@/lib/i18n/locale";
import { commonText } from "@/lib/i18n/messages/common";
import { requestLocale } from "./locale";
import type {
  Answers,
  CharacterText,
  MayorHouseState,
  NewResident,
  Report,
  ReportTeaser,
  Resident,
  Village,
} from "@/lib/types";

/** 서버가 돌려준 오류. data 에 함께 온 값이 있다 (예: 이미 만든 마을의 villageId) */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data: Record<string, unknown> | null,
  ) {
    super(message);
  }
}

async function api<T>(path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: body === undefined ? "GET" : "POST",
      // 화면 언어: 서버가 오류 문구를 이 언어로 돌려준다
      headers:
        body === undefined
          ? { "x-locale": requestLocale() }
          : { "content-type": "application/json", "x-locale": requestLocale() },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new Error(commonText[requestLocale()].networkError);
  }
  const data = (await response.json().catch(() => null)) as
    | (T & { error?: string })
    | null;
  if (!response.ok || !data) {
    throw new ApiError(data?.error ?? commonText[requestLocale()].retryLater, response.status, data);
  }
  return data;
}

const villagePath = (villageId: string) =>
  `/api/villages/${encodeURIComponent(villageId)}`;

/**
 * 마을 주인만 하는 요청. 관리 링크 토큰과 (로그인했다면) 구글 ID 토큰을 함께 보내고,
 * 서버는 둘 중 하나만 맞으면 주인으로 본다.
 */
async function ownerApi<T>(
  villageId: string,
  action: string,
  ownerToken: string,
  extra: Record<string, unknown> = {},
): Promise<T> {
  const idToken = await currentIdToken();
  return api<T>(`${villagePath(villageId)}/owner`, { action, ownerToken, idToken, ...extra });
}

type VillageWithResidents = { village: Village; residents: Resident[] };

// getVillage 와 listResidents 를 연달아 불러도 요청은 한 번만 가도록 잠깐 기억해 둔다.
const recent = new Map<string, { at: number; value: Promise<VillageWithResidents | null> }>();

/** 마을과 주민 목록을 한 번에 가져온다. 마을이 없으면 null */
export function getVillageWithResidents(
  villageId: string,
): Promise<VillageWithResidents | null> {
  const hit = recent.get(villageId);
  if (hit && Date.now() - hit.at < 1500) return hit.value;
  const value = api<VillageWithResidents>(villagePath(villageId)).catch(
    (error: Error) => {
      recent.delete(villageId);
      // 서버가 오류 문구를 화면 언어로 바꿔 보내므로 문구 대신 상태 코드로 본다
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    },
  );
  recent.set(villageId, { at: Date.now(), value });
  return value;
}

/** 마을을 만든다. ownerToken은 관리용 비밀 링크에 쓰는 값이라 주인 브라우저에만 둔다. */
export async function createVillage(
  ownerName: string,
  locale: Locale,
): Promise<{ village: Village; ownerToken: string }> {
  // 로그인한 상태면 만든 마을이 그 계정에 바로 연결된다.
  // locale: 마을 언어 (친구 설문·리포트·캐릭터 문구가 이 언어). 첫 화면 언어를 넘긴다
  const idToken = await currentIdToken();
  return api("/api/villages", { ownerName, idToken, locale });
}

/** 로그인한 계정에 연결된 마을 목록 (로그인 안 했으면 빈 목록) */
export async function myVillages(): Promise<Village[]> {
  const idToken = await currentIdToken();
  if (!idToken) return [];
  const { villages } = await api<{ villages: Village[] }>("/api/me/villages", { idToken });
  return villages;
}

/** 관리 링크로 들어온 마을을 로그인한 구글 계정에 연결한다 */
export async function linkVillage(villageId: string, ownerToken: string): Promise<void> {
  await ownerApi(villageId, "link", ownerToken);
}

export async function getVillage(villageId: string): Promise<Village | null> {
  return (await getVillageWithResidents(villageId))?.village ?? null;
}

/** 마을 주민 목록 (입주 순). 방문자에게 보여도 되는 정보만 들어 있다. */
export async function listResidents(villageId: string): Promise<Resident[]> {
  return (await getVillageWithResidents(villageId))?.residents ?? [];
}

/** 설문을 마친 친구의 캐릭터를 입주시킨다. */
export async function addResident(
  villageId: string,
  input: NewResident,
): Promise<Resident> {
  const resident = await api<Resident>(`${villagePath(villageId)}/residents`, input);
  recent.delete(villageId);
  return resident;
}

/** 캐릭터 이름 후보·한 줄 소개·대사 (locale 언어로) */
export function generateCharacterText(answers: Answers, locale: Locale): Promise<CharacterText> {
  return api("/api/character-text", { answers, locale });
}

/**
 * 지난 리포트 이후 새로 입주한 주민 수. 1명 이상이면 리포트를 다시 받을 수 있다 (재분석, 같은 가격).
 * 리포트가 아직 없거나 만들어지기 전이면 0
 */
export function newResidentsSinceReport(village: Village): number {
  if (village.reportVersion < 1 || village.reportResidentCount == null) return 0;
  return Math.max(0, village.residentCount - village.reportResidentCount);
}

/** 이장님 집 상태 */
export function mayorHouseState(village: Village): MayorHouseState {
  if (village.reportVersion > 0) return "done";
  if (village.residentCount >= MIN_RESIDENTS_FOR_REPORT) return "building";
  return "empty";
}

export type OwnerCheck = {
  /** 주인이 맞음 (관리 링크 토큰 또는 로그인 계정) */
  ok: boolean;
  /** 관리 링크 토큰이 맞음 */
  byToken: boolean;
  /** 로그인한 계정이 이 마을에 연결돼 있음 */
  byAccount: boolean;
  /** 이 마을이 어떤 계정에든 연결돼 있음 */
  linked: boolean;
};

/** 주인 확인. 관리 링크 토큰(없으면 빈 문자열)과 로그인 계정 중 하나가 맞는지 본다. */
export function verifyOwner(villageId: string, ownerToken: string): Promise<OwnerCheck> {
  return ownerApi<OwnerCheck>(villageId, "verify", ownerToken);
}

/** 잠금 해제 코드를 쓴다. 성공하면 리포트가 열린 마을을 돌려준다. */
export async function redeemCode(
  villageId: string,
  ownerToken: string,
  code: string,
): Promise<{ ok: true; village: Village } | { ok: false; reason: string }> {
  try {
    const { village } = await ownerApi<{ village: Village }>(villageId, "redeem", ownerToken, {
      code,
    });
    recent.delete(villageId);
    return { ok: true, village };
  } catch (error) {
    return { ok: false, reason: (error as Error).message };
  }
}

/** 리포트. 주인만 볼 수 있다. version 을 주면 그 지난 버전, 없으면 최신. 잠겨 있으면 null */
export async function getReport(
  villageId: string,
  ownerToken: string,
  version?: number,
): Promise<Report | null> {
  const { report } = await ownerApi<{ report: Report | null }>(villageId, "report", ownerToken, {
    version,
  });
  return report;
}

export type ReportVersionInfo = {
  version: number;
  residentCount: number;
  createdAt: number;
  /** 분석 칭호 (분석이 없으면 null) */
  title: string | null;
};

/**
 * 결제 전 맛보기 (주인만): 아직 안 연 리포트의 일부, 또는 다시 받으면 무엇이 몇 개 바뀌는지.
 * 주민이 모자라거나 새 주민이 없으면 null
 */
export async function getReportTeaser(
  villageId: string,
  ownerToken: string,
): Promise<ReportTeaser | null> {
  const { teaser } = await ownerApi<{ teaser: ReportTeaser | null }>(villageId, "teaser", ownerToken);
  return teaser;
}

/** 열린 리포트 버전 목록 (최신이 먼저) */
export async function listReportVersions(
  villageId: string,
  ownerToken: string,
): Promise<ReportVersionInfo[]> {
  const { versions } = await ownerApi<{ versions: ReportVersionInfo[] }>(
    villageId,
    "reports",
    ownerToken,
  );
  return versions;
}

/**
 * 리포트 분석 본문을 쓴다 (수십 초 걸린다). 이미 있거나 다른 요청이 쓰는 중이면 바로 지금 리포트를 돌려준다.
 * 돌려받은 리포트의 analysisStatus: ready(완성) / failed(실패, 다시 부를 수 있음) / pending(다른 요청이 쓰는 중)
 */
export async function analyzeReport(
  villageId: string,
  ownerToken: string,
): Promise<Report | null> {
  const { report } = await ownerApi<{ report: Report | null }>(villageId, "analyze", ownerToken);
  return report;
}

/** 결제 시작: 이 마을의 주문을 만들고 그로블 결제창 주소를 받는다 (주인만). 첫 리포트와 재분석이 같은 결제창 */
export async function startCheckout(
  villageId: string,
  ownerToken: string,
): Promise<string> {
  const { url } = await ownerApi<{ url: string }>(villageId, "checkout", ownerToken);
  return url;
}

/** 캐시 없이 마을을 다시 읽는다 (결제 완료를 기다릴 때) */
export async function refreshVillage(villageId: string): Promise<Village | null> {
  recent.delete(villageId);
  return getVillage(villageId);
}
