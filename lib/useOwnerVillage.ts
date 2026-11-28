"use client";

import { useCallback, useEffect, useState } from "react";
import { getVillage, verifyOwner } from "@/lib/data";
import {
  ACCOUNT_OWNER,
  getOwnerToken,
  readOwnerTokenFromHash,
  saveOwnerToken,
} from "@/lib/owner";
import type { Village } from "@/lib/types";

export type OwnerVillageState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "notfound" }
  | {
      status: "ready";
      village: Village;
      /**
       * 주인이면 관리 링크 토큰, 로그인 계정으로만 주인이면 ACCOUNT_OWNER, 주인이 아니면 null.
       * 주인 요청 함수(@/lib/data)에 그대로 넘기면 된다 (로그인 토큰은 자동으로 붙는다)
       */
      ownerToken: string | null;
      /** 이 마을이 구글 계정에 연결돼 있는지 */
      linked: boolean;
    };

async function loadOwnerVillage(villageId: string): Promise<OwnerVillageState> {
  try {
    const village = await getVillage(villageId);
    if (!village) return { status: "notfound" };

    const candidate = readOwnerTokenFromHash() ?? getOwnerToken(villageId);
    // 토큰이 없어도 확인한다: 로그인한 계정이 이 마을에 연결돼 있으면 주인이다
    const check = await verifyOwner(villageId, candidate ?? "");
    if (candidate && check.byToken) saveOwnerToken(villageId, candidate);
    const ownerToken = check.byToken ? candidate : check.byAccount ? ACCOUNT_OWNER : null;
    return { status: "ready", village, ownerToken, linked: check.linked };
  } catch (error) {
    return { status: "error", message: (error as Error).message };
  }
}

/**
 * 마을을 불러오고, 이 브라우저가 마을 주인인지 확인한다.
 * 주소의 # 뒤에 토큰이 있으면(관리용 비밀 링크) 확인한 뒤 브라우저에 저장한다.
 * 구글 로그인한 계정이 이 마을에 연결돼 있으면 토큰 없이도 주인이다.
 */
export function useOwnerVillage(villageId: string) {
  const [state, setState] = useState<OwnerVillageState>({ status: "loading" });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadOwnerVillage(villageId).then((next) => {
      if (!cancelled) setState(next);
    });
    return () => {
      cancelled = true;
    };
  }, [villageId, version]);

  /** 계정 연결처럼 주인 상태가 바뀐 뒤 다시 확인한다 */
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { state, reload };
}
