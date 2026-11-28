import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import type { Report, Resident, Village } from "@/lib/types";
import type { RedeemResult, ResidentPrivate, Store } from "./store";

/**
 * Firestore 구조
 * - villages/{id}                      공개 정보
 * - villages/{id}/residents/{rid}      주민 공개 정보
 * - villages/{id}/privates/{rid}       응답 내용 (주인만)
 * - villages/{id}/reports/v{version}   리포트 (주인만)
 * - villageSecrets/{id}                관리용 토큰의 해시
 * - unlocks/{code}                     1회용 잠금 해제 코드 { product, villageId, usedAt }
 *
 * 브라우저는 Firestore에 직접 접근하지 않는다 (firestore.rules 에서 전부 거절).
 */
export function createFirestoreStore(serviceAccountJson: string): Store {
  const app =
    getApps()[0] ??
    initializeApp({ credential: cert(JSON.parse(serviceAccountJson)) });
  const db = getFirestore(app);
  const villages = db.collection("villages");

  return {
    async createVillage(village, ownerTokenHash) {
      const batch = db.batch();
      batch.create(villages.doc(village.id), village);
      batch.create(db.collection("villageSecrets").doc(village.id), {
        ownerTokenHash,
      });
      await batch.commit();
    },

    async getVillage(villageId) {
      const snap = await villages.doc(villageId).get();
      return snap.exists ? (snap.data() as Village) : null;
    },

    async getOwnerTokenHash(villageId) {
      const snap = await db.collection("villageSecrets").doc(villageId).get();
      return (snap.data()?.ownerTokenHash as string | undefined) ?? null;
    },

    async listResidents(villageId) {
      const snap = await villages
        .doc(villageId)
        .collection("residents")
        .orderBy("createdAt")
        .get();
      return snap.docs.map((d) => d.data() as Resident);
    },

    async addResident(resident, priv) {
      const villageRef = villages.doc(resident.villageId);
      return db.runTransaction(async (tx) => {
        const village = await tx.get(villageRef);
        if (!village.exists) return false;
        tx.create(villageRef.collection("residents").doc(resident.id), resident);
        tx.create(villageRef.collection("privates").doc(resident.id), priv);
        tx.update(villageRef, { residentCount: FieldValue.increment(1) });
        return true;
      });
    },

    async listResidentPrivates(villageId) {
      const snap = await villages.doc(villageId).collection("privates").get();
      const result: Record<string, ResidentPrivate> = {};
      for (const d of snap.docs) result[d.id] = d.data() as ResidentPrivate;
      return result;
    },

    async unlockVillage(villageId) {
      const ref = villages.doc(villageId);
      await db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists) return;
        const current = (snap.data() as Village).reportVersion;
        if (current < 1) tx.update(ref, { reportVersion: 1 });
      });
    },

    async redeemCode(code, villageId): Promise<RedeemResult> {
      const codeRef = db.collection("unlocks").doc(code);
      const villageRef = villages.doc(villageId);
      return db.runTransaction(async (tx) => {
        const [codeSnap, villageSnap] = await Promise.all([
          tx.get(codeRef),
          tx.get(villageRef),
        ]);
        if (!codeSnap.exists || !villageSnap.exists) return "invalid";
        const usedBy = codeSnap.data()?.villageId as string | null | undefined;
        if (usedBy && usedBy !== villageId) return "used";
        if (!usedBy) {
          tx.update(codeRef, { villageId, usedAt: Date.now() });
        }
        if ((villageSnap.data() as Village).reportVersion < 1) {
          tx.update(villageRef, { reportVersion: 1 });
        }
        return "ok";
      });
    },

    async getReport(villageId, version) {
      const snap = await villages
        .doc(villageId)
        .collection("reports")
        .doc(`v${version}`)
        .get();
      return snap.exists ? (snap.data() as Report) : null;
    },

    async saveReportOnce(report) {
      const ref = villages
        .doc(report.villageId)
        .collection("reports")
        .doc(`v${report.version}`);
      return db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        if (snap.exists) return snap.data() as Report;
        tx.create(ref, report);
        return report;
      });
    },
  };
}
