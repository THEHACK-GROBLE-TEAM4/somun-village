"use client";

import { useEffect, useState } from "react";
import { getVillage, verifyOwner } from "@/lib/data";
import {
  getOwnerToken,
  readOwnerTokenFromHash,
  saveOwnerToken,
} from "@/lib/owner";
import type { Village } from "@/lib/types";

export type OwnerVillageState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "notfound" }
  /** ownerToken 이 null 이면 주인이 아닌 방문자다 */
  | { status: "ready"; village: Village; ownerToken: string | null };

async function loadOwnerVillage(villageId: string): Promise<OwnerVillageState> {
  try {
    const village = await getVillage(villageId);
    if (!village) return { status: "notfound" };

    const candidate = readOwnerTokenFromHash() ?? getOwnerToken(villageId);
    const isOwner = candidate ? await verifyOwner(villageId, candidate) : false;
    if (candidate && isOwner) saveOwnerToken(villageId, candidate);
    return { status: "ready", village, ownerToken: isOwner ? candidate : null };
  } catch (error) {
    return { status: "error", message: (error as Error).message };
  }
}

/**
 * 마을을 불러오고, 이 브라우저가 마을 주인인지 확인한다.
 * 주소의 # 뒤에 토큰이 있으면(관리용 비밀 링크) 확인한 뒤 브라우저에 저장한다.
 */
export function useOwnerVillage(villageId: string) {
  const [state, setState] = useState<OwnerVillageState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    loadOwnerVillage(villageId).then((next) => {
      if (!cancelled) setState(next);
    });
    return () => {
      cancelled = true;
    };
  }, [villageId]);

  return { state };
}
