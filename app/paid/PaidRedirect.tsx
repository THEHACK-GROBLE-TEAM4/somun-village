"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CenterMessage, LinkButton } from "@/app/_components/ui";
import { refreshVillage } from "@/lib/data";
import { readLastCheckout } from "@/lib/owner";

/** 결제 반영(웹훅)을 기다리는 간격과 최대 시간 */
const POLL_MS = 2000;
const WAIT_MS = 60_000;

type State =
  | { status: "checking" }
  | { status: "unknown" }
  | { status: "slow"; villageId: string };

/**
 * 그로블 결제를 마치고 돌아오는 곳. 결제창으로 떠나기 전에 남긴 마을로 리포트를 연다.
 * 웹훅이 아직 반영되지 않았으면 잠깐 기다렸다가 넘어간다.
 */
export function PaidRedirect() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "checking" });

  useEffect(() => {
    const last = readLastCheckout();
    if (!last) {
      // 렌더가 끝난 뒤 바꿔야 해서 다음 틱으로 미룬다
      const timer = setTimeout(() => setState({ status: "unknown" }), 0);
      return () => clearTimeout(timer);
    }

    const { villageId, fromVersion } = last;
    let stopped = false;
    const started = Date.now();
    const check = async () => {
      if (stopped) return;
      try {
        const village = await refreshVillage(villageId);
        if (stopped) return;
        // 결제 전보다 버전이 올라가면 반영된 것 (첫 리포트 0→1, 재분석 1→2 …)
        if (village && village.reportVersion > fromVersion) {
          stopped = true;
          router.replace(`/v/${villageId}/report`);
          return;
        }
      } catch {
        // 잠깐 연결이 끊긴 것: 다음 확인 때 다시 본다
      }
      if (Date.now() - started > WAIT_MS) {
        stopped = true;
        setState({ status: "slow", villageId });
        return;
      }
      setTimeout(check, POLL_MS);
    };
    void check();
    return () => {
      stopped = true;
    };
  }, [router]);

  if (state.status === "unknown") {
    return (
      <CenterMessage action={<LinkButton href="/">처음 화면으로</LinkButton>}>
        결제해 주셔서 고마워요!
        <br />
        리포트는 결제한 브라우저에서 마을 관리 링크로 들어가면 볼 수 있어요.
      </CenterMessage>
    );
  }
  if (state.status === "slow") {
    return (
      <CenterMessage
        action={
          <LinkButton href={`/v/${state.villageId}/unlock`}>결제 확인 화면으로</LinkButton>
        }
      >
        결제 확인이 늦어지고 있어요.
        <br />
        확인되면 리포트가 자동으로 열려요.
      </CenterMessage>
    );
  }
  return (
    <CenterMessage>
      결제를 확인하고 있어요…
      <br />
      곧 리포트로 넘어가요.
    </CenterMessage>
  );
}
