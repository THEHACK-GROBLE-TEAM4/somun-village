"use client";

import { useEffect, useState } from "react";
import { Card, CenterMessage, LinkButton } from "@/app/_components/ui";
import { MIN_RESIDENTS_FOR_REPORT, PRICE_BASIC_REPORT } from "@/lib/constants";
import { SpecialCard } from "@/components/character/SpecialCard";
import { analyzeReport, getReport } from "@/lib/data";
import type { Report } from "@/lib/types";
import { useOwnerVillage } from "@/lib/useOwnerVillage";
import { ReportView } from "./ReportView";

type ReportState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; report: Report | null };

/** 다른 요청이 분석을 쓰는 중일 때 다시 확인하는 간격과 최대 시간 */
const POLL_MS = 4000;
const POLL_LIMIT_MS = 120_000;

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
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const started = Date.now();
    const show = (report: Report | null) => {
      if (!cancelled) setState({ status: "ready", report });
    };

    async function run() {
      try {
        let report = await getReport(villageId, ownerToken);
        show(report);
        // 분석 본문이 아직 없으면 쓰기를 요청한다 (수십 초). 다른 요청이 쓰는 중이면 끝날 때까지 기다린다
        while (!cancelled && report?.analysisStatus === "pending") {
          report = await analyzeReport(villageId, ownerToken);
          show(report);
          if (report?.analysisStatus !== "pending") break;
          if (Date.now() - started > POLL_LIMIT_MS) break;
          await new Promise((resolve) => setTimeout(resolve, POLL_MS));
          report = await getReport(villageId, ownerToken);
          show(report);
        }
      } catch (error) {
        if (!cancelled) setState({ status: "error", message: (error as Error).message });
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [villageId, ownerToken]);

  async function retry() {
    setRetrying(true);
    try {
      const report = await analyzeReport(villageId, ownerToken);
      setState({ status: "ready", report });
    } catch (error) {
      setState({ status: "error", message: (error as Error).message });
    } finally {
      setRetrying(false);
    }
  }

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
  if (state.report.analysisStatus === "pending") {
    return <WritingReport ownerName={ownerName} report={state.report} />;
  }
  return (
    <ReportView
      report={state.report}
      ownerName={ownerName}
      villageId={villageId}
      onRetry={retry}
      retrying={retrying}
    />
  );
}

/** 분석 글을 쓰는 동안 보여 주는 화면 */
function WritingReport({ ownerName, report }: { ownerName: string; report: Report }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 p-6 text-center">
      <SpecialCard
        special={report.specialCharacter}
        ownerName={ownerName}
        residentCount={report.residentCount}
        version={report.version}
      />
      <div role="status" className="flex flex-col gap-1 break-keep">
        <p className="font-semibold">
          친구 {report.residentCount}명의 답으로 {ownerName}님 리포트를 쓰고 있어요
        </p>
        <p className="text-sm text-stone-600">1분 정도 걸려요. 이 화면을 열어 두면 다 쓰는 대로 보여 드려요.</p>
      </div>
    </main>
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

      <SpecialCard
        locked
        ownerName={village.ownerName}
        residentCount={Math.max(count, MIN_RESIDENTS_FOR_REPORT)}
      />
      <p className="text-center text-sm text-stone-600">
        {remaining > 0
          ? `주민이 ${remaining}명 더 입주하면 열 수 있어요. (지금 ${count}명)`
          : "리포트를 열면 이장님이 마을 한가운데로 이사 와요."}
      </p>

      <Card>
        <h2 className="font-semibold">리포트에 들어 있는 것</h2>
        <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm text-stone-700">
          <li>친구들의 답을 모아 만든 특별 캐릭터 카드</li>
          <li>친구들 눈에 비친 나를 분석한 리포트: 첫인상과 지금, 일하는 방식, 감정과 관계, 친구마다 다르게 보이는 얼굴, 2026년</li>
          <li>강점과 성장 포인트, 2027년을 위한 제언</li>
          <li>친구들의 응원 한마디 전체와 문항별 통계</li>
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
