import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { Report, Resident, Village } from "@/lib/types";
import type { RedeemResult, ResidentPrivate, Store } from "./store";

/** 로컬 개발에서만 통하는 잠금 해제 코드. 몇 번이든 쓸 수 있다. */
const DEV_CODE = "TEST";

type Data = {
  villages: Record<string, Village>;
  ownerTokenHashes: Record<string, string>;
  residents: Resident[];
  privates: Record<string, ResidentPrivate>;
  usedCodes: Record<string, string>;
  /** "{villageId}:v{version}" → 리포트 */
  reports: Record<string, Report>;
};

const reportKey = (villageId: string, version: number) =>
  `${villageId}:v${version}`;

const FILE = path.join(process.cwd(), ".data", "store.json");

function load(): Data {
  const empty: Data = {
    villages: {},
    ownerTokenHashes: {},
    residents: [],
    privates: {},
    usedCodes: {},
    reports: {},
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
    async createVillage(village, ownerTokenHash) {
      const data = load();
      data.villages[village.id] = village;
      data.ownerTokenHashes[village.id] = ownerTokenHash;
      save(data);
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
  };
}
