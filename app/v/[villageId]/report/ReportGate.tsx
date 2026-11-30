"use client";

import { useEffect, useState } from "react";
import { Card, CenterMessage, LinkButton } from "@/app/_components/ui";
import { MIN_RESIDENTS_FOR_REPORT } from "@/lib/constants";
import { SpecialCard } from "@/components/character/SpecialCard";
import { withCardStats } from "@/lib/report/card";
import {
  analyzeReport,
  getReport,
  listReportVersions,
  type ReportVersionInfo,
} from "@/lib/data";
import { useLocale } from "@/lib/i18n/context";
import { formatPrice } from "@/lib/i18n/format";
import { HOME_PATH } from "@/lib/i18n/locale";
import { commonText, keepWords } from "@/lib/i18n/messages/common";
import { reportText } from "@/lib/i18n/messages/report";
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
  const t = reportText[useLocale()];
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
        <nav aria-label={t.versionsLabel} className="flex gap-2 overflow-x-auto pb-1">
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
              {t.versionChip(v.version, v.residentCount)}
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
  const t = reportText[useLocale()];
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
    return <CenterMessage>{t.gathering}</CenterMessage>;
  }
  if (state.status === "error" || !state.report) {
    return (
      <CenterMessage>
        {state.status === "error" ? state.message : t.loadFailed}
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
      return <CenterMessage>{t.loadingVersion(older.version)}</CenterMessage>;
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
  const locale = useLocale();
  const t = reportText[locale];
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 p-6 text-center">
      <SpecialCard
        special={withCardStats(report)}
        ownerName={ownerName}
        residentCount={report.residentCount}
        version={report.version}
      />
      <div role="status" className={`flex flex-col gap-1 ${keepWords(locale)}`}>
        <p className="font-semibold">{t.writing(report.residentCount, ownerName)}</p>
        <p className="text-sm text-[#7A6250]">{slow ? t.writingSlow : t.writingHint}</p>
      </div>
    </main>
  );
}

export function ReportGate({ villageId }: { villageId: string }) {
  const { state } = useOwnerVillage(villageId);
  const locale = useLocale();
  const t = reportText[locale];
  const c = commonText[locale];
  // 결제 전 맛보기: 주민이 다 모였고 아직 리포트를 안 연 주인에게만
  const ready = state.status === "ready" ? state : null;
  const teaser = useReportTeaser(
    villageId,
    ready?.ownerToken ?? null,
    !!ready &&
      ready.village.reportVersion === 0 &&
      ready.village.residentCount >= MIN_RESIDENTS_FOR_REPORT,
  );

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
    return (
      <CenterMessage
        action={
          <LinkButton href={`/v/${village.id}`} variant="secondary">
            {c.visitVillage}
          </LinkButton>
        }
      >
        {t.ownerOnly}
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
          {t.gateKicker(village.ownerName)}
        </p>
        <h1 className="text-2xl font-bold">{t.gateTitle}</h1>
      </header>

      <SpecialCard
        locked
        ownerName={village.ownerName}
        residentCount={Math.max(count, MIN_RESIDENTS_FOR_REPORT)}
      />
      <p className="text-center text-sm text-[#7A6250]">
        {remaining > 0 ? t.needMore(remaining, count) : t.mayorMovesIn}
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
  const locale = useLocale();
  const t = reportText[locale];
  return (
    <>
      <Card>
        <h2 className="font-semibold">{t.contentsTitle}</h2>
        <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm text-[#5A3E2B]">
          {t.contents.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Card>

      {remaining > 0 ? (
        <LinkButton href={`/v/${villageId}/owner`}>
          {commonText[locale].recruitMore}
        </LinkButton>
      ) : (
        <LinkButton href={`/v/${villageId}/unlock`}>
          {t.openFor(formatPrice(locale))}
        </LinkButton>
      )}
    </>
  );
}
