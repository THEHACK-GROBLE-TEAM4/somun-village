// "server-only" 를 쓰지 않는다: Netlify 백그라운드 함수(analysis-job)도 이 파일을 불러온다. 서버 코드에서만 불러올 것
import {
  ORDER_ID_PATTERN,
  type Order,
  type PaymentEvent,
  type PaymentEventResult,
} from "@/lib/payment/groble";
import type {
  Answers,
  Parts,
  Report,
  ReportAnalysis,
  Resident,
  Village,
} from "@/lib/types";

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
  /**
   * 마을을 만든다. ownerUid: 구글 로그인한 주인의 uid (비공개 문서에 둔다).
   * 계정당 마을 하나: 이 계정에 이미 마을이 있으면 만들지 않고 그 마을 id 를 돌려준다.
   */
  createVillage(
    village: Village,
    ownerTokenHash: string,
    ownerUid: string | null,
  ): Promise<{ existingVillageId: string } | null>;
  getVillage(villageId: string): Promise<Village | null>;
  getOwnerTokenHash(villageId: string): Promise<string | null>;
  /** 마을에 연결된 구글 계정 uid. 없으면 null */
  getOwnerUid(villageId: string): Promise<string | null>;
  /** 마을을 구글 계정에 연결한다. 이 계정에 이미 다른 마을이 있으면 연결하지 않고 그 마을 id 를 돌려준다 */
  setOwnerUid(
    villageId: string,
    ownerUid: string,
  ): Promise<{ existingVillageId: string } | null>;
  /** 이 계정에 연결된 마을 (새로 만든 순) */
  listVillagesByOwner(ownerUid: string): Promise<Village[]>;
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
  /**
   * 분석 본문을 쓰기 시작한다고 표시한다. 이미 있거나(ready) 다른 요청이 staleMs 안에 시작했으면 false.
   */
  claimAnalysis(
    villageId: string,
    version: number,
    now: number,
    staleMs: number,
  ): Promise<boolean>;
  /** 분석 본문을 저장한다. null 이면 실패(failed)로 표시. durationMs 는 작성에 걸린 시간 */
  saveAnalysis(
    villageId: string,
    version: number,
    analysis: ReportAnalysis | null,
    durationMs: number | null,
  ): Promise<void>;
  /**
   * 최신 리포트의 이장님 생김새와 그때 주민 수를 마을 공개 정보에 둔다 (방문자도 마을에서 본다).
   * null 이면 지운다
   */
  setLatestReport(
    villageId: string,
    latest: { parts: Parts; residentCount: number } | null,
  ): Promise<void>;
  /** 결제 대기 주문을 만든다 */
  createOrder(order: Order): Promise<void>;
  /**
   * 그로블 웹훅 하나를 반영한다. 한 번에(트랜잭션으로) 처리한다:
   * 같은 key 를 이미 받았으면 duplicate → 주문 찾기 → decidePaymentEvent → 기록·주문·마을 갱신
   */
  processPaymentEvent(
    event: PaymentEvent,
    payload: unknown,
  ): Promise<PaymentEventRecord>;
}

/** 받은 웹훅 기록 (paymentEvents) */
export type PaymentEventRecord = {
  key: string;
  type: string;
  result: PaymentEventResult;
  note: string | null;
  orderId: string | null;
  villageId: string | null;
  receivedAt: number;
};

/**
 * 주문 찾기 규칙: 결제 완료는 ref(우리 주문 id), 환불·환불 요청은 그로블 결제번호.
 * 두 저장소 구현이 같이 쓴다.
 */
export function orderLookup(
  event: PaymentEvent,
): { by: "id"; value: string } | { by: "merchantUid"; value: string } | null {
  if (event.type === "payment.completed") {
    return event.ref && ORDER_ID_PATTERN.test(event.ref)
      ? { by: "id", value: event.ref }
      : null;
  }
  return event.merchantUid ? { by: "merchantUid", value: event.merchantUid } : null;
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
