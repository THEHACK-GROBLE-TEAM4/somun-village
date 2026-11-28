import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import type { Report, Resident, Village } from "@/lib/types";
import { createHash } from "node:crypto";
import { decidePaymentEvent, type Order } from "@/lib/payment/groble";
import {
  orderLookup,
  type PaymentEventRecord,
  type RedeemResult,
  type ResidentPrivate,
  type Store,
} from "./store";

/**
 * Firestore 구조
 * - villages/{id}                      공개 정보
 * - villages/{id}/residents/{rid}      주민 공개 정보
 * - villages/{id}/privates/{rid}       응답 내용 (주인만)
 * - villages/{id}/reports/v{version}   리포트 (주인만)
 * - villageSecrets/{id}                관리용 토큰의 해시, 연결된 구글 계정 uid (ownerUid)
 * - unlocks/{code}                     1회용 잠금 해제 코드 { product, villageId, usedAt }
 * - orders/{id}                        결제 주문 (pending → paid → refunded)
 * - paymentEvents/{sha256(key)}        받은 그로블 웹훅 기록과 원문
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
    async createVillage(village, ownerTokenHash, ownerUid) {
      const batch = db.batch();
      batch.create(villages.doc(village.id), village);
      batch.create(db.collection("villageSecrets").doc(village.id), {
        ownerTokenHash,
        ownerUid,
      });
      await batch.commit();
    },

    async getOwnerUid(villageId) {
      const snap = await db.collection("villageSecrets").doc(villageId).get();
      return (snap.data()?.ownerUid as string | null | undefined) ?? null;
    },

    async setOwnerUid(villageId, ownerUid) {
      await db.collection("villageSecrets").doc(villageId).update({ ownerUid });
    },

    async listVillagesByOwner(ownerUid) {
      const secrets = await db
        .collection("villageSecrets")
        .where("ownerUid", "==", ownerUid)
        .limit(50)
        .get();
      if (secrets.empty) return [];
      const snaps = await db.getAll(...secrets.docs.map((d) => villages.doc(d.id)));
      return snaps
        .filter((s) => s.exists)
        .map((s) => s.data() as Village)
        .sort((a, b) => b.createdAt - a.createdAt);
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

    async claimAnalysis(villageId, version, now, staleMs) {
      const ref = villages.doc(villageId).collection("reports").doc(`v${version}`);
      return db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists) return false;
        const report = snap.data() as Report;
        if (report.analysisStatus === "ready") return false;
        if (report.analysisStartedAt && now - report.analysisStartedAt < staleMs) return false;
        tx.update(ref, { analysisStartedAt: now, analysisStatus: "pending" });
        return true;
      });
    },

    async saveAnalysis(villageId, version, analysis, durationMs) {
      await villages
        .doc(villageId)
        .collection("reports")
        .doc(`v${version}`)
        .update({
          analysis,
          analysisStatus: analysis ? "ready" : "failed",
          analysisStartedAt: null,
          analysisFinishedAt: Date.now(),
          analysisMs: durationMs,
        });
    },

    async setSpecialParts(villageId, parts) {
      await villages.doc(villageId).update({ specialParts: parts });
    },

    async createOrder(order) {
      await db.collection("orders").doc(order.id).create(order);
    },

    async processPaymentEvent(event, payload) {
      const orders = db.collection("orders");
      // 웹훅 key 에 "/" 같은 문자가 올 수 있어 해시를 문서 id 로 쓴다
      const eventRef = db
        .collection("paymentEvents")
        .doc(createHash("sha256").update(event.key).digest("hex"));

      return db.runTransaction(async (tx) => {
        // 트랜잭션은 읽기를 모두 끝낸 뒤에 쓴다
        const seen = await tx.get(eventRef);
        if (seen.exists) {
          return { ...(seen.data() as PaymentEventRecord), result: "duplicate" as const, note: null };
        }

        const lookup = orderLookup(event);
        let order: Order | null = null;
        if (lookup?.by === "id") {
          const snap = await tx.get(orders.doc(lookup.value));
          order = snap.exists ? (snap.data() as Order) : null;
        } else if (lookup?.by === "merchantUid") {
          const snap = await tx.get(orders.where("merchantUid", "==", lookup.value).limit(1));
          order = snap.empty ? null : (snap.docs[0].data() as Order);
        }

        let otherPaid = 0;
        let village: Village | null = null;
        const villageRef = order ? villages.doc(order.villageId) : null;
        if (order && villageRef) {
          const [paid, villageSnap] = await Promise.all([
            tx.get(orders.where("villageId", "==", order.villageId).where("status", "==", "paid")),
            tx.get(villageRef),
          ]);
          otherPaid = paid.docs.filter((d) => d.id !== order.id).length;
          village = villageSnap.exists ? (villageSnap.data() as Village) : null;
        }

        const now = Date.now();
        const decision = decidePaymentEvent(event, order, otherPaid, now);

        if (order && decision.order) tx.update(orders.doc(order.id), decision.order);
        if (village && villageRef) {
          if (decision.reportVersion === 1 && village.reportVersion < 1) {
            tx.update(villageRef, { reportVersion: 1 });
          }
          if (decision.reportVersion === 0 && village.reportVersion !== 0) {
            tx.update(villageRef, { reportVersion: 0, specialParts: null });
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
        // 원문은 문자열로 둔다 (Firestore는 배열 안의 배열 같은 모양을 저장하지 못한다)
        tx.create(eventRef, {
          ...record,
          payload: JSON.stringify(payload).slice(0, 200_000),
        });
        return record;
      });
    },
  };
}
