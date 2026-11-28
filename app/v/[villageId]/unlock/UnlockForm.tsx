"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, CenterMessage, LinkButton } from "@/app/_components/ui";
import { MIN_RESIDENTS_FOR_REPORT, PRICE_BASIC_REPORT } from "@/lib/constants";
import { redeemCode, refreshVillage, startCheckout } from "@/lib/data";
import { useOwnerVillage } from "@/lib/useOwnerVillage";

/** 결제창을 연 뒤 결제 완료(웹훅)를 기다리는 시간 */
const WAIT_MS = 30 * 60 * 1000;
const POLL_MS = 3000;

const pendingKey = (villageId: string) => `somun-village:checkout:${villageId}`;

function readPendingSince(villageId: string): number | null {
  try {
    const value = Number(window.localStorage.getItem(pendingKey(villageId)));
    return value && Date.now() - value < WAIT_MS ? value : null;
  } catch {
    return null;
  }
}

function writePendingSince(villageId: string, value: number | null) {
  try {
    if (value) window.localStorage.setItem(pendingKey(villageId), String(value));
    else window.localStorage.removeItem(pendingKey(villageId));
  } catch {
    // 저장이 막힌 브라우저: 이 화면을 열어 둔 동안만 기다린다
  }
}

/** 결제창을 연 뒤 마을이 열릴 때까지 주기적으로 확인한다 */
function useWaitForUnlock(villageId: string, waiting: boolean, onUnlocked: () => void) {
  useEffect(() => {
    if (!waiting) return;
    let stopped = false;
    const check = async () => {
      if (stopped || document.visibilityState === "hidden") return;
      try {
        const village = await refreshVillage(villageId);
        if (!stopped && village && village.reportVersion > 0) {
          stopped = true;
          writePendingSince(villageId, null);
          onUnlocked();
        }
      } catch {
        // 잠깐 연결이 끊긴 것: 다음 확인 때 다시 본다
      }
    };
    void check();
    const timer = window.setInterval(check, POLL_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [villageId, waiting, onUnlocked]);
}

export function UnlockForm({ villageId }: { villageId: string }) {
  const router = useRouter();
  const { state } = useOwnerVillage(villageId);
  const [waiting, setWaiting] = useState(() =>
    typeof window === "undefined" ? false : readPendingSince(villageId) !== null,
  );
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ready = state.status === "ready" && state.ownerToken !== null;
  const goToReport = useCallback(
    () => router.replace(`/v/${villageId}/report`),
    [router, villageId],
  );
  useWaitForUnlock(villageId, ready && waiting, goToReport);

  if (state.status === "loading") return <CenterMessage>불러오는 중…</CenterMessage>;
  if (state.status === "error") return <CenterMessage>{state.message}</CenterMessage>;
  if (state.status === "notfound") {
    return (
      <CenterMessage action={<LinkButton href="/">내 마을 만들기</LinkButton>}>
        마을을 찾을 수 없어요.
      </CenterMessage>
    );
  }

  const { village, ownerToken } = state;
  if (!ownerToken) {
    return <CenterMessage>마을 주인만 리포트를 열 수 있어요.</CenterMessage>;
  }
  if (village.reportVersion > 0) {
    return (
      <CenterMessage
        action={<LinkButton href={`/v/${village.id}/report`}>리포트 보기</LinkButton>}
      >
        이미 리포트를 열었어요.
      </CenterMessage>
    );
  }
  if (village.residentCount < MIN_RESIDENTS_FOR_REPORT) {
    return (
      <CenterMessage
        action={
          <LinkButton href={`/v/${village.id}/owner`}>주민 더 모집하기</LinkButton>
        }
      >
        주민이 {MIN_RESIDENTS_FOR_REPORT}명 모이면 리포트를 열 수 있어요. (지금{" "}
        {village.residentCount}명)
      </CenterMessage>
    );
  }

  async function pay() {
    if (paying || !ownerToken) return;
    setPaying(true);
    setPayError(null);
    // 팝업 차단을 피하려고 누르는 순간 새 탭을 먼저 연다
    const tab = window.open("", "_blank");
    try {
      const url = await startCheckout(village.id, ownerToken);
      writePendingSince(village.id, Date.now());
      setWaiting(true);
      if (tab) tab.location.href = url;
      else window.location.href = url;
    } catch (e) {
      tab?.close();
      setPayError((e as Error).message);
    } finally {
      setPaying(false);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !code.trim() || !ownerToken) return;
    setBusy(true);
    setError(null);
    const result = await redeemCode(village.id, ownerToken, code);
    if (result.ok) {
      writePendingSince(village.id, null);
      goToReport();
    } else {
      setError(result.reason);
      setBusy(false);
    }
  }

  return (
    <main className="flex flex-1 flex-col gap-4 p-6">
      <header className="pt-4">
        <p className="text-sm font-semibold text-emerald-700">
          {village.ownerName}네 마을
        </p>
        <h1 className="text-2xl font-bold">리포트 열기</h1>
      </header>

      <Card>
        <p className="text-sm text-stone-600">리포트 + 특별 캐릭터</p>
        <p className="mt-1 text-3xl font-bold">
          {PRICE_BASIC_REPORT.toLocaleString("ko-KR")}
          <span className="text-base font-medium text-stone-500">원</span>
        </p>
        <p className="mt-2 mb-4 text-sm text-stone-600">
          그로블 결제창에서 결제하면 리포트가 자동으로 열려요.
        </p>
        {payError && (
          <p role="alert" className="mb-3 text-sm text-red-600">
            {payError}
          </p>
        )}
        <Button onClick={pay} disabled={paying}>
          {paying ? "결제창 여는 중…" : waiting ? "결제창 다시 열기" : "그로블에서 결제하기"}
        </Button>
        {waiting && (
          <p role="status" className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            결제를 기다리고 있어요. 결제를 마치면 이 화면이 리포트로 넘어가요.
            결제창을 닫았다면 이 화면으로 돌아와 주세요.
          </p>
        )}
      </Card>

      <details className="rounded-3xl border border-stone-200 bg-white p-5">
        <summary className="cursor-pointer text-sm font-medium text-stone-700">
          운영자에게 받은 코드가 있나요?
        </summary>
        <form onSubmit={submit} className="mt-3 flex flex-col gap-3">
          <label className="sr-only" htmlFor="unlock-code">
            잠금 해제 코드
          </label>
          <input
            id="unlock-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            maxLength={40}
            placeholder="잠금 해제 코드"
            autoCapitalize="characters"
            autoComplete="off"
            className="h-12 rounded-2xl border border-stone-300 bg-white px-4 text-base uppercase outline-none focus:border-emerald-600"
          />
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <Button type="submit" variant="secondary" disabled={busy || !code.trim()}>
            {busy ? "확인하는 중…" : "코드로 열기"}
          </Button>
        </form>
      </details>
    </main>
  );
}
