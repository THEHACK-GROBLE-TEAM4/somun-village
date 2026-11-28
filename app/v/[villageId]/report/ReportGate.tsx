"use client";

import { useEffect, useState } from "react";
import { Card, CenterMessage, LinkButton } from "@/app/_components/ui";
import { MIN_RESIDENTS_FOR_REPORT, PRICE_BASIC_REPORT } from "@/lib/constants";
import { getReport } from "@/lib/data";
import type { Report } from "@/lib/types";
import { useOwnerVillage } from "@/lib/useOwnerVillage";
import { ReportView } from "./ReportView";

type ReportState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; report: Report | null };

function UnlockedReport({
  villageId,
  ownerName,
  ownerToken,
}: {
  villageId: string;
  ownerName: string;
  ownerToken: string;
}) {
  const [state, setState] = useState<ReportState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    getReport(villageId, ownerToken).then(
      (report) => !cancelled && setState({ status: "ready", report }),
      (error: Error) =>
        !cancelled && setState({ status: "error", message: error.message }),
    );
    return () => {
      cancelled = true;
    };
  }, [villageId, ownerToken]);

  if (state.status === "loading") {
    return <CenterMessage>친구들의 답을 모으는 중…</CenterMessage>;
  }
  if (state.status === "error" || !state.report) {
    return (
      <CenterMessage>
        {state.status === "error"
          ? state.message
          : "리포트를 불러오지 못했어요. 잠시 후 다시 열어 주세요."}
      </CenterMessage>
    );
  }
  return (
    <ReportView report={state.report} ownerName={ownerName} villageId={villageId} />
  );
}

export function ReportGate({ villageId }: { villageId: string }) {
  const { state } = useOwnerVillage(villageId);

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
    return (
      <CenterMessage
        action={
          <LinkButton href={`/v/${village.id}`} variant="secondary">
            마을 구경하기
          </LinkButton>
        }
      >
        리포트는 마을 주인만 볼 수 있어요.
      </CenterMessage>
    );
  }

  const count = village.residentCount;
  const remaining = Math.max(0, MIN_RESIDENTS_FOR_REPORT - count);

  if (village.reportVersion > 0) {
    return (
      <UnlockedReport
        villageId={village.id}
        ownerName={village.ownerName}
        ownerToken={ownerToken}
      />
    );
  }

  return (
    <main className="flex flex-1 flex-col gap-4 p-6">
      <header className="pt-4">
        <p className="text-sm font-semibold text-emerald-700">
          {village.ownerName}네 마을
        </p>
        <h1 className="text-2xl font-bold">친구들이 본 진짜 나</h1>
      </header>

      <Card>
        <div className="flex flex-col items-center gap-3 py-4">
          {/* 특별 캐릭터 실루엣. B의 캐릭터 컴포넌트가 생기면 실루엣 상태로 바꾼다. */}
          <div
            aria-hidden
            className="flex h-40 w-32 items-center justify-center rounded-[40%] bg-stone-800 text-6xl font-bold text-stone-600"
          >
            ?
          </div>
          <p className="text-center font-semibold">
            친구 {Math.max(count, MIN_RESIDENTS_FOR_REPORT)}명이 완성한 당신의
            캐릭터
          </p>
          <p className="text-center text-sm text-stone-600">
            {remaining > 0
              ? `주민이 ${remaining}명 더 입주하면 열 수 있어요. (지금 ${count}명)`
              : "리포트를 열면 이장님이 마을 한가운데로 이사 와요."}
          </p>
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold">리포트에 들어 있는 것</h2>
        <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm text-stone-700">
          <li>친구들의 답을 모아 만든 특별 캐릭터 카드</li>
          <li>첫인상에서 지금까지, 달라진 내 이미지</li>
          <li>문항별로 친구들이 고른 답의 분포</li>
          <li>친구들 의견이 갈린 문항 TOP 3</li>
          <li>2027년의 나에게 주는 조언</li>
          <li>친구들의 응원 한마디 전체</li>
        </ul>
      </Card>

      {remaining > 0 ? (
        <LinkButton href={`/v/${village.id}/owner`}>
          주민 더 모집하기
        </LinkButton>
      ) : (
        <LinkButton href={`/v/${village.id}/unlock`}>
          {PRICE_BASIC_REPORT.toLocaleString("ko-KR")}원으로 리포트 열기
        </LinkButton>
      )}
    </main>
  );
}
