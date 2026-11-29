"use client";

import { useEffect, useState } from "react";
import { Card, CenterMessage, LinkButton } from "@/app/_components/ui";
import { MIN_RESIDENTS_FOR_REPORT, PRICE_BASIC_REPORT } from "@/lib/constants";
import { SpecialCard } from "@/components/character/SpecialCard";
import { withCardStats } from "@/lib/report/card";
import {
  analyzeReport,
  getReport,
  listReportVersions,
  type ReportVersionInfo,
} from "@/lib/data";
import type { Report, ReportTeaser } from "@/lib/types";
import { useOwnerVillage } from "@/lib/useOwnerVillage";
import { ReportView } from "./ReportView";
import { LockedTeaser, ReportPreviewBlur, UpdateTeaserBox, useReportTeaser } from "./Teaser";

type ReportState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; report: Report | null };

/** 다른 요청이 분석을 쓰는 중일 때 다시 확인하는 간격과 최대 시간 */
const POLL_MS = 4000;
const POLL_LIMIT_MS = 180_000;

/** 지난 버전 목록과 "다시 받기" 안내 (리포트 위쪽) */
function ReportVersionsBar({
  villageId,
  ownerName,
  versions,
  selected,
  onSelect,
  newCount,
  teaser,
}: {
  villageId: string;
  ownerName: string;
  versions: ReportVersionInfo[];
  selected: number;
  onSelect: (version: number) => void;
  newCount: number;
  teaser: ReportTeaser | null;
}) {
  return (
    <div className="flex flex-col gap-3">
      {newCount > 0 && (
        <UpdateTeaserBox
          villageId={villageId}
          ownerName={ownerName}
          newCount={newCount}
          teaser={teaser?.kind === "update" ? teaser : null}
        />
      )}
      {versions.length > 1 && (
        <nav aria-label="리포트 버전" className="flex gap-2 overflow-x-auto pb-1">
          {versions.map((v) => (
            <button
              key={v.version}
              onClick={() => onSelect(v.version)}
              aria-current={v.version === selected ? "page" : undefined}
              className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${
                v.version === selected
                  ? "bg-[#F08A24] text-white shadow-[0_2px_0_#C96A12]"
                  : "border-2 border-[#EFE4D6] bg-white text-[#5A3E2B]"
              }`}
            >
              v{v.version} · {v.residentCount}명
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

function UnlockedReport({
  villageId,
  ownerName,
  ownerToken,
  residentCount,
}: {
  villageId: string;
  ownerName: string;
  ownerToken: string;
  /** 지금 마을 주민 수. 최신 리포트의 주민 수와 비교해 "새 주민 N명"을 계산한다 */
  residentCount: number;
}) {
  const [state, setState] = useState<ReportState>({ status: "loading" });
  const [retrying, setRetrying] = useState(false);
  /** 분석을 기다리는 시간을 넘김 */
  const [slow, setSlow] = useState(false);
  const [versions, setVersions] = useState<ReportVersionInfo[]>([]);
  /** 보고 있는 지난 버전 (null 이면 최신) */
  const [older, setOlder] = useState<{ version: number; report: Report | null } | null>(null);

  const latestReady =
    state.status === "ready" && state.report !== null && state.report.analysisStatus !== "pending";
  // 방금 새 버전이 만들어졌을 수 있어서, 마을 정보가 아니라 불러온 최신 리포트의 주민 수로 계산한다
  const newCount =
    state.status === "ready" && state.report
      ? Math.max(0, residentCount - state.report.residentCount)
      : 0;
  const teaser = useReportTeaser(villageId, ownerToken, latestReady && newCount > 0);
  useEffect(() => {
    if (!latestReady) return;
    let cancelled = false;
    listReportVersions(villageId, ownerToken).then(
      (list) => {
        if (!cancelled) setVersions(list);
      },
      () => {},
    );
    return () => {
      cancelled = true;
    };
  }, [latestReady, villageId, ownerToken]);

  async function select(version: number) {
    const latest = state.status === "ready" ? state.report?.version : undefined;
    if (version === latest) return setOlder(null);
    setOlder({ version, report: null });
    try {
      const report = await getReport(villageId, ownerToken, version);
      setOlder({ version, report });
    } catch {
      setOlder(null);
    }
  }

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
        // 분석 본문이 아직 없으면 쓰기를 요청하고(배포에서는 서버가 백그라운드 작성을 깨우고 바로 돌아온다),
        // 다 쓸 때까지 몇 초마다 상태를 다시 읽는다
        while (!cancelled && report?.analysisStatus === "pending") {
          report = await analyzeReport(villageId, ownerToken);
          show(report);
          if (report?.analysisStatus !== "pending") break;
          if (Date.now() - started > POLL_LIMIT_MS) {
            if (!cancelled) setSlow(true);
            break;
          }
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
    return <WritingReport ownerName={ownerName} report={state.report} slow={slow} />;
  }
  const bar = (
    <ReportVersionsBar
      villageId={villageId}
      ownerName={ownerName}
      versions={versions}
      selected={older?.version ?? state.report.version}
      onSelect={select}
      newCount={newCount}
      teaser={teaser}
    />
  );
  if (older) {
    if (!older.report) {
      return <CenterMessage>v{older.version} 리포트를 불러오는 중…</CenterMessage>;
    }
    return (
      <ReportView report={older.report} ownerName={ownerName} villageId={villageId} top={bar} />
    );
  }
  return (
    <ReportView
      report={state.report}
      ownerName={ownerName}
      villageId={villageId}
      onRetry={retry}
      retrying={retrying}
      top={bar}
    />
  );
}

/** 분석 글을 쓰는 동안 보여 주는 화면 */
function WritingReport({
  ownerName,
  report,
  slow = false,
}: {
  ownerName: string;
  report: Report;
  /** 기다리는 시간을 넘겼을 때 */
  slow?: boolean;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 p-6 text-center">
      <SpecialCard
        special={withCardStats(report)}
        ownerName={ownerName}
        residentCount={report.residentCount}
        version={report.version}
      />
      <div role="status" className="flex flex-col gap-1 break-keep">
        <p className="font-semibold">
          친구 {report.residentCount}명의 답으로 {ownerName}님 리포트를 쓰고 있어요
        </p>
        <p className="text-sm text-[#7A6250]">
          {slow
            ? "생각보다 오래 걸리고 있어요. 잠시 후 이 화면을 다시 열어 주세요."
            : "1분 정도 걸려요. 이 화면을 열어 두면 다 쓰는 대로 보여 드려요."}
        </p>
      </div>
    </main>
  );
}

export function ReportGate({ villageId }: { villageId: string }) {
  const { state } = useOwnerVillage(villageId);
  // 결제 전 맛보기: 주민이 다 모였고 아직 리포트를 안 연 주인에게만
  const ready = state.status === "ready" ? state : null;
  const teaser = useReportTeaser(
    villageId,
    ready?.ownerToken ?? null,
    !!ready &&
      ready.village.reportVersion === 0 &&
      ready.village.residentCount >= MIN_RESIDENTS_FOR_REPORT,
  );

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
        residentCount={village.residentCount}
      />
    );
  }

  return (
    <main className="flex flex-1 flex-col gap-4 p-6">
      <header className="pt-4">
        <p className="text-sm font-semibold text-[#C96A12]">
          2026 연말 결산 · {village.ownerName}네 마을
        </p>
        <h1 className="text-2xl font-bold">친구들이 본 진짜 나</h1>
      </header>

      <SpecialCard
        locked
        ownerName={village.ownerName}
        residentCount={Math.max(count, MIN_RESIDENTS_FOR_REPORT)}
      />
      <p className="text-center text-sm text-[#7A6250]">
        {remaining > 0
          ? `주민이 ${remaining}명 더 입주하면 열 수 있어요. (지금 ${count}명)`
          : "리포트를 열면 이장님이 마을 한가운데로 이사 와요."}
      </p>

      {remaining === 0 && teaser?.kind === "locked" ? (
        // 맛보기가 있으면: 일부 공개 → 흐린 본문 미리 보기(끝에 결제 버튼)
        <>
          <LockedTeaser teaser={teaser} ownerName={village.ownerName} />
          <ReportPreviewBlur teaser={teaser} ownerName={village.ownerName} villageId={village.id} />
        </>
      ) : (
        <ReportContents villageId={village.id} remaining={remaining} />
      )}
    </main>
  );
}

/** 맛보기가 없을 때(주민이 모자라거나 아직 못 받았을 때) 리포트 구성 안내와 버튼 */
function ReportContents({ villageId, remaining }: { villageId: string; remaining: number }) {
  return (
    <>
      <Card>
        <h2 className="font-semibold">리포트에 들어 있는 것</h2>
        <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm text-[#5A3E2B]">
          <li>친구들의 답을 모아 만든 특별 캐릭터 카드</li>
          <li>친구들 눈에 비친 나를 분석한 리포트: 첫인상과 지금, 일하는 방식, 감정과 관계, 친구마다 다르게 보이는 얼굴, 2026년</li>
          <li>강점과 성장 포인트, 2027년을 위한 제언</li>
          <li>친구들의 응원 한마디 전체와 문항별 통계</li>
        </ul>
      </Card>

      {remaining > 0 ? (
        <LinkButton href={`/v/${villageId}/owner`}>
          주민 더 모집하기
        </LinkButton>
      ) : (
        <LinkButton href={`/v/${villageId}/unlock`}>
          {PRICE_BASIC_REPORT.toLocaleString("ko-KR")}원으로 리포트 열기
        </LinkButton>
      )}
    </>
  );
}
