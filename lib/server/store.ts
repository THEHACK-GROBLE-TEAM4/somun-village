import "server-only";
import type { Answers, Report, Resident, Village } from "@/lib/types";

/** 주민의 비공개 정보. 마을 주인 권한을 확인한 서버 코드만 읽는다. */
export type ResidentPrivate = {
  answers: Answers;
  /** 응원 한마디(q20)가 필터를 통과했는지 */
  cheerOk: boolean;
};

export type RedeemResult = "ok" | "invalid" | "used";

/**
 * 저장소. 구현은 둘이다.
 * - Firestore (FIREBASE_SERVICE_ACCOUNT_JSON 이 있을 때)
 * - 로컬 파일 (.data/store.json, 개발용)
 */
export interface Store {
  createVillage(village: Village, ownerTokenHash: string): Promise<void>;
  getVillage(villageId: string): Promise<Village | null>;
  getOwnerTokenHash(villageId: string): Promise<string | null>;
  listResidents(villageId: string): Promise<Resident[]>;
  /** 주민을 넣고 마을의 주민 수를 1 올린다. 마을이 없으면 false */
  addResident(resident: Resident, priv: ResidentPrivate): Promise<boolean>;
  /** 주민 id → 비공개 정보 */
  listResidentPrivates(
    villageId: string,
  ): Promise<Record<string, ResidentPrivate>>;
  /** 리포트를 연다 (reportVersion 을 최소 1로). 결제 방식이 바뀌어도 해제는 여기 하나다. */
  unlockVillage(villageId: string): Promise<void>;
  /** 1회용 코드를 쓰고 마을을 연다. 같은 마을이 같은 코드를 다시 내면 ok */
  redeemCode(code: string, villageId: string): Promise<RedeemResult>;
  /** 해당 버전 리포트. 없으면 null */
  getReport(villageId: string, version: number): Promise<Report | null>;
  /**
   * 리포트를 저장한다. 같은 버전이 이미 있으면 덮어쓰지 않고 있던 것을 돌려준다.
   * (두 요청이 동시에 만들어도 한 번 만든 리포트는 바뀌지 않는다)
   */
  saveReportOnce(report: Report): Promise<Report>;
}

let cached: Promise<Store> | null = null;

export function getStore(): Promise<Store> {
  cached ??= createStore();
  return cached;
}

async function createStore(): Promise<Store> {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const { createFirestoreStore } = await import("./store-firestore");
    return createFirestoreStore(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  }
  // 배포 환경에서 키가 빠졌을 때 조용히 파일 저장소로 돌면 데이터가 사라진다. 로컬에서만 허용한다.
  if (process.env.NETLIFY || process.env.CONTEXT) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON 환경 변수가 없어요.");
  }
  const { createFileStore } = await import("./store-file");
  return createFileStore();
}
