// "server-only" 를 쓰지 않는다: Netlify 백그라운드 함수(analysis-job)도 이 파일을 불러온다. 서버 코드에서만 불러올 것
import fs from "node:fs";
import path from "node:path";
import type { Report, Resident, Village } from "@/lib/types";
import { decidePaymentEvent, type Order, targetVersionOf } from "@/lib/payment/groble";
import {
  orderLookup,
  type PaymentEventRecord,
  type RedeemResult,
  type ResidentPrivate,
  type Store,
} from "./store";

/** 로컬 개발에서만 통하는 잠금 해제 코드. 몇 번이든 쓸 수 있다. */
const DEV_CODE = "TEST";

type Data = {
  villages: Record<string, Village>;
  ownerTokenHashes: Record<string, string>;
  /** 마을 id → 연결된 구글 계정 uid */
  ownerUids: Record<string, string>;
  residents: Resident[];
  privates: Record<string, ResidentPrivate>;
  usedCodes: Record<string, string>;
  /** "{villageId}:v{version}" → 리포트 */
  reports: Record<string, Report>;
  orders: Record<string, Order>;
  paymentEvents: Record<string, PaymentEventRecord & { payload: unknown }>;
};

const reportKey = (villageId: string, version: number) =>
  `${villageId}:v${version}`;

const FILE = path.join(process.cwd(), ".data", "store.json");

function load(): Data {
  const empty: Data = {
    villages: {},
    ownerTokenHashes: {},
    ownerUids: {},
    residents: [],
    privates: {},
    usedCodes: {},
    reports: {},
    orders: {},
    paymentEvents: {},
  };
  try {
    return { ...empty, ...JSON.parse(fs.readFileSync(FILE, "utf8")) };
  } catch {
    return empty;
  }
}

function save(data: Data) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

/** 개발용 저장소. 서버 한 대에서 파일 하나를 읽고 쓴다. */
export function createFileStore(): Store {
  return {
    async createVillage(village, ownerTokenHash, ownerUid) {
      const data = load();
      if (ownerUid) {
        const existing = Object.entries(data.ownerUids).find(([, uid]) => uid === ownerUid);
        if (existing) return { existingVillageId: existing[0] };
      }
      data.villages[village.id] = village;
      data.ownerTokenHashes[village.id] = ownerTokenHash;
      if (ownerUid) data.ownerUids[village.id] = ownerUid;
      save(data);
      return null;
    },
    async getOwnerUid(villageId) {
      return load().ownerUids[villageId] ?? null;
    },
    async setOwnerUid(villageId, ownerUid) {
      const data = load();
      const existing = Object.entries(data.ownerUids).find(
        ([id, uid]) => uid === ownerUid && id !== villageId,
      );
      if (existing) return { existingVillageId: existing[0] };
      data.ownerUids[villageId] = ownerUid;
      save(data);
      return null;
    },
    async listVillagesByOwner(ownerUid) {
      const data = load();
      return Object.entries(data.ownerUids)
        .filter(([, uid]) => uid === ownerUid)
        .map(([id]) => data.villages[id])
        .filter(Boolean)
        .sort((a, b) => b.createdAt - a.createdAt);
    },
    async getVillage(villageId) {
      return load().villages[villageId] ?? null;
    },
    async getOwnerTokenHash(villageId) {
      return load().ownerTokenHashes[villageId] ?? null;
    },
    async listResidents(villageId) {
      return load()
        .residents.filter((r) => r.villageId === villageId)
        .sort((a, b) => a.createdAt - b.createdAt);
    },
    async addResident(resident, priv) {
      const data = load();
      const village = data.villages[resident.villageId];
      if (!village) return false;
      data.residents.push(resident);
      data.privates[resident.id] = priv;
      village.residentCount += 1;
      save(data);
      return true;
    },
    async listResidentPrivates(villageId) {
      const data = load();
      const result: Record<string, ResidentPrivate> = {};
      for (const r of data.residents) {
        if (r.villageId === villageId && data.privates[r.id]) {
          result[r.id] = data.privates[r.id];
        }
      }
      return result;
    },
    async unlockVillage(villageId) {
      const data = load();
      const village = data.villages[villageId];
      if (!village) return;
      village.reportVersion = Math.max(village.reportVersion, 1);
      save(data);
    },
    async redeemCode(code, villageId): Promise<RedeemResult> {
      const data = load();
      const village = data.villages[villageId];
      if (!village || code !== DEV_CODE) return "invalid";
      village.reportVersion = Math.max(village.reportVersion, 1);
      save(data);
      return "ok";
    },
    async getReport(villageId, version) {
      return load().reports[reportKey(villageId, version)] ?? null;
    },
    async saveReportOnce(report) {
      const data = load();
      const key = reportKey(report.villageId, report.version);
      const existing = data.reports[key];
      if (existing) return existing;
      data.reports[key] = report;
      save(data);
      return report;
    },
    async claimAnalysis(villageId, version, now, staleMs) {
      const data = load();
      const report = data.reports[reportKey(villageId, version)];
      if (!report || report.analysisStatus === "ready") return false;
      if (report.analysisStartedAt && now - report.analysisStartedAt < staleMs) return false;
      report.analysisStartedAt = now;
      report.analysisStatus = "pending";
      save(data);
      return true;
    },
    async saveAnalysis(villageId, version, analysis, durationMs) {
      const data = load();
      const report = data.reports[reportKey(villageId, version)];
      if (!report) return;
      report.analysis = analysis;
      report.analysisStatus = analysis ? "ready" : "failed";
      report.analysisStartedAt = null;
      report.analysisFinishedAt = Date.now();
      report.analysisMs = durationMs;
      save(data);
    },
    async setLatestReport(villageId, latest) {
      const data = load();
      const village = data.villages[villageId];
      if (!village) return;
      village.specialParts = latest?.parts ?? null;
      village.reportResidentCount = latest?.residentCount ?? null;
      save(data);
    },
    async createOrder(order) {
      const data = load();
      data.orders[order.id] = order;
      save(data);
    },
    async processPaymentEvent(event, payload) {
      const data = load();
      const seen = data.paymentEvents[event.key];
      if (seen) return { ...seen, result: "duplicate", note: null };

      const lookup = orderLookup(event);
      const order = !lookup
        ? null
        : lookup.by === "id"
          ? (data.orders[lookup.value] ?? null)
          : (Object.values(data.orders).find((o) => o.merchantUid === lookup.value) ?? null);
      const otherPaidSameVersion = order
        ? Object.values(data.orders).filter(
            (o) =>
              o.villageId === order.villageId &&
              o.id !== order.id &&
              o.status === "paid" &&
              targetVersionOf(o) === targetVersionOf(order),
          ).length
        : 0;
      const village = order ? data.villages[order.villageId] : undefined;
      const now = Date.now();
      const decision = decidePaymentEvent(
        event,
        order,
        { villageReportVersion: village?.reportVersion ?? 0, otherPaidSameVersion },
        now,
      );

      if (order && decision.order) {
        data.orders[order.id] = { ...order, ...decision.order };
      }
      if (village && decision.reportVersion !== undefined) {
        const lowered = decision.reportVersion < village.reportVersion;
        village.reportVersion = decision.reportVersion;
        // 환불로 낮아지면 그 버전 리포트의 이장님으로 되돌린다 (v0 이면 지운다)
        if (lowered) {
          const previous = data.reports[reportKey(village.id, decision.reportVersion)];
          village.specialParts = previous?.specialCharacter.parts ?? null;
          village.reportResidentCount = previous?.residentCount ?? null;
        }
      }

      const record: PaymentEventRecord = {
        key: event.key,
        type: event.type,
        result: decision.result,
        note: decision.note,
        orderId: order?.id ?? null,
        villageId: order?.villageId ?? null,
        receivedAt: now,
      };
      data.paymentEvents[event.key] = { ...record, payload };
      save(data);
      return record;
    },
  };
}
