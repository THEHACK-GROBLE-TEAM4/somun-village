"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button, Card, CenterMessage, LinkButton } from "@/app/_components/ui";
import { MIN_RESIDENTS_FOR_REPORT } from "@/lib/constants";
import {
  newResidentsSinceReport,
  redeemCode,
  refreshVillage,
  startCheckout,
} from "@/lib/data";
import { useLocale } from "@/lib/i18n/context";
import { formatPrice } from "@/lib/i18n/format";
import { HOME_PATH } from "@/lib/i18n/locale";
import { commonText, keepWords } from "@/lib/i18n/messages/common";
import { type CheckoutGuide, unlockText } from "@/lib/i18n/messages/unlock";
import { saveLastCheckout } from "@/lib/owner";
import { useOwnerVillage } from "@/lib/useOwnerVillage";

/** 결제창을 연 뒤 결제 완료(웹훅)를 기다리는 시간 */
const WAIT_MS = 30 * 60 * 1000;
const POLL_MS = 3000;

const pendingKey = (villageId: string) => `somun-village:checkout:${villageId}`;

/** 결제창으로 떠날 때 남긴 기록: 언제, 몇 번째 버전에서 결제했는지 */
type Pending = { at: number; fromVersion: number };

function readPending(villageId: string): Pending | null {
  try {
    const raw = window.localStorage.getItem(pendingKey(villageId));
    if (!raw) return null;
    // 예전 기록은 시각 숫자만 있다 (첫 리포트 결제)
    const parsed = JSON.parse(raw) as Pending | number;
    const pending = typeof parsed === "number" ? { at: parsed, fromVersion: 0 } : parsed;
    return Date.now() - pending.at < WAIT_MS ? pending : null;
  } catch {
    return null;
  }
}

function writePending(villageId: string, pending: Pending | null) {
  try {
    if (pending) window.localStorage.setItem(pendingKey(villageId), JSON.stringify(pending));
    else window.localStorage.removeItem(pendingKey(villageId));
  } catch {
    // 저장이 막힌 브라우저: 이 화면을 열어 둔 동안만 기다린다
  }
}

/** 결제창을 연 뒤 리포트 버전이 올라갈 때까지 주기적으로 확인한다 */
function useWaitForUnlock(
  villageId: string,
  pending: Pending | null,
  onUnlocked: () => void,
) {
  const fromVersion = pending?.fromVersion ?? null;
  useEffect(() => {
    if (fromVersion === null) return;
    let stopped = false;
    const check = async () => {
      if (stopped || document.visibilityState === "hidden") return;
      try {
        const village = await refreshVillage(villageId);
        if (!stopped && village && village.reportVersion > fromVersion) {
          stopped = true;
          writePending(villageId, null);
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
  }, [villageId, fromVersion, onUnlocked]);
}

/**
 * 리포트 결제 화면. 같은 결제창(같은 가격) 하나로
 * - 첫 리포트: 주민이 MIN_RESIDENTS_FOR_REPORT(3)명 모이면
 * - 리포트 다시 받기(재분석): 지난 리포트 이후 새 주민이 1명 이상이면
 */
export function UnlockForm({ villageId }: { villageId: string }) {
  const router = useRouter();
  const { state } = useOwnerVillage(villageId);
  const locale = useLocale();
  const t = unlockText[locale];
  const c = commonText[locale];
  const keep = keepWords(locale);
  const [pending, setPending] = useState<Pending | null>(() =>
    typeof window === "undefined" ? null : readPending(villageId),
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
  useWaitForUnlock(villageId, ready ? pending : null, goToReport);

  if (state.status === "loading") return <CenterMessage>{c.loading}</CenterMessage>;
  if (state.status === "error") return <CenterMessage>{state.message}</CenterMessage>;
  if (state.status === "notfound") {
    return (
      <CenterMessage action={<LinkButton href={HOME_PATH[locale]}>{c.createMyVillage}</LinkButton>}>
        {c.villageNotFound}
      </CenterMessage>
    );
  }

  const { village, ownerToken } = state;
  if (!ownerToken) {
    return <CenterMessage>{t.ownerOnly}</CenterMessage>;
  }

  const again = village.reportVersion > 0;
  const newCount = newResidentsSinceReport(village);
  const waiting = pending !== null && village.reportVersion <= pending.fromVersion;

  if (again && newCount < 1 && !waiting) {
    return (
      <CenterMessage
        action={<LinkButton href={`/v/${village.id}/report`}>{t.viewReport}</LinkButton>}
      >
        {t.upToDate}
        <br />
        {t.upToDateHint}
      </CenterMessage>
    );
  }
  if (!again && village.residentCount < MIN_RESIDENTS_FOR_REPORT) {
    return (
      <CenterMessage
        action={
          <LinkButton href={`/v/${village.id}/owner`}>{c.recruitMore}</LinkButton>
        }
      >
        {t.needResidents(MIN_RESIDENTS_FOR_REPORT, village.residentCount)}
      </CenterMessage>
    );
  }

  // 한국어는 "2,900" + 작은 "원", 다른 언어는 "₩2,900" 한 덩어리
  const price = formatPrice(locale);
  const priceUnit = locale === "ko" && price.endsWith("원") ? "원" : "";

  async function pay() {
    if (paying || !ownerToken) return;
    setPaying(true);
    setPayError(null);
    try {
      const url = await startCheckout(village.id, ownerToken);
      // 같은 탭에서 결제창으로 간다. 결제가 끝나면 그로블이 /paid 로 돌려보내고,
      // /paid 가 여기 남긴 마을로 리포트를 연다. 뒤로 가기로 돌아와도 이 화면이 결제를 기다린다.
      const next = { at: Date.now(), fromVersion: village.reportVersion };
      writePending(village.id, next);
      saveLastCheckout(village.id, village.reportVersion, locale);
      setPending(next);
      window.location.href = url;
    } catch (e) {
      setPayError((e as Error).message);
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
      writePending(village.id, null);
      goToReport();
    } else {
      setError(result.reason);
      setBusy(false);
    }
  }

  return (
    <main className="flex flex-1 flex-col gap-4 p-6">
      <header className="pt-4">
        <p className="text-sm font-semibold text-[#C96A12]">
          {c.villageOf(village.ownerName)}
        </p>
        <h1 className="text-2xl font-bold">
          {again ? t.titleAgain(village.reportVersion + 1) : t.titleFirst}
        </h1>
      </header>

      <Card>
        <p className="text-sm text-[#7A6250]">
          {again ? t.productAgain : t.productFirst}
        </p>
        <p className="mt-1 text-3xl font-bold">
          {priceUnit ? price.slice(0, -priceUnit.length) : price}
          {priceUnit && <span className="text-base font-medium text-[#8A7360]">{priceUnit}</span>}
        </p>
        <p className={`mt-2 mb-4 text-sm text-[#7A6250] ${keep}`}>
          {again ? t.againBody(newCount, village.residentCount) : t.firstBody}
        </p>
        {t.checkoutGuide && <CheckoutGuideBox guide={t.checkoutGuide} />}
        {payError && (
          <p role="alert" className="mb-3 text-sm text-red-600">
            {payError}
          </p>
        )}
        <Button onClick={pay} disabled={paying}>
          {paying ? t.opening : waiting ? t.reopen : t.pay}
        </Button>
        {waiting && (
          <p role="status" className="mt-3 rounded-xl bg-[#FFF4E6] px-3 py-2 text-sm text-[#A0560E]">
            {t.waiting}
          </p>
        )}
      </Card>

      {!again && (
        <details className="rounded-3xl border-2 border-[#EFE4D6] bg-white p-5 shadow-[0_3px_0_rgba(90,62,43,0.06)]">
          <summary className="cursor-pointer text-sm font-medium text-[#5A3E2B]">
            {t.codeQuestion}
          </summary>
          <form onSubmit={submit} className="mt-3 flex flex-col gap-3">
            <label className="sr-only" htmlFor="unlock-code">
              {t.codeLabel}
            </label>
            <input
              id="unlock-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={40}
              placeholder={t.codeLabel}
              autoCapitalize="characters"
              autoComplete="off"
              className="h-12 rounded-2xl border border-[#E3D6C5] bg-white px-4 text-base uppercase outline-none focus:border-[#F08A24]"
            />
            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}
            <Button type="submit" variant="secondary" disabled={busy || !code.trim()}>
              {busy ? t.checking : t.openWithCode}
            </Button>
          </form>
        </details>
      )}
    </main>
  );
}

/** 해외 사용자용: 한국어 결제창에서 누를 버튼을 한국어 글자 그대로 보여 주는 안내 */
function CheckoutGuideBox({ guide }: { guide: CheckoutGuide }) {
  return (
    <div className="mb-4 rounded-2xl bg-[#FFF4E6] p-4 text-[#5A3E2B]">
      <p className="text-sm font-bold">{guide.title}</p>
      <p className="mt-1 text-xs leading-relaxed text-[#7A6250]">{guide.intro}</p>
      <ol className="mt-3 flex flex-col gap-2.5">
        {guide.steps.map((step, i) => (
          <li key={step.ko} className="flex gap-2.5">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#F08A24] text-[11px] font-bold text-white">
              {i + 1}
            </span>
            <div className="min-w-0">
              <span lang="ko" className="inline-block rounded-md border border-[#E3D6C5] bg-white px-1.5 py-0.5 text-xs font-bold">
                {step.ko}
              </span>
              <p className="mt-1 text-xs leading-relaxed text-[#7A6250]">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[11px] leading-relaxed text-[#8A7360]">{guide.translateTip}</p>
    </div>
  );
}
