"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, CenterMessage, LinkButton } from "@/app/_components/ui";
import { MIN_RESIDENTS_FOR_REPORT, PRICE_BASIC_REPORT } from "@/lib/constants";
import { redeemCode } from "@/lib/data";
import { useOwnerVillage } from "@/lib/useOwnerVillage";

const CHECKOUT_URL = process.env.NEXT_PUBLIC_GROBLE_CHECKOUT_URL;

export function UnlockForm({ villageId }: { villageId: string }) {
  const router = useRouter();
  const { state } = useOwnerVillage(villageId);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !code.trim() || !ownerToken) return;
    setBusy(true);
    setError(null);
    const result = await redeemCode(village.id, ownerToken, code);
    if (result.ok) {
      router.replace(`/v/${village.id}/report`);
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
        <h2 className="font-semibold">1. 결제하기</h2>
        <p className="mt-1 mb-3 text-sm text-stone-600">
          리포트 + 특별 캐릭터 {PRICE_BASIC_REPORT.toLocaleString("ko-KR")}원.
          결제를 마치면 잠금 해제 코드를 받아요.
        </p>
        {CHECKOUT_URL ? (
          <a
            href={CHECKOUT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 w-full items-center justify-center rounded-2xl bg-emerald-600 px-4 text-base font-semibold text-white"
          >
            그로블에서 결제하기
          </a>
        ) : (
          <p className="rounded-xl bg-stone-100 px-3 py-2 text-sm text-stone-600">
            결제 링크를 준비하고 있어요.
          </p>
        )}
      </Card>

      <Card>
        <h2 className="font-semibold">2. 코드 입력하기</h2>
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
          <Button type="submit" disabled={busy || !code.trim()}>
            {busy ? "확인하는 중…" : "리포트 열기"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
