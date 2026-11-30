"use client";

import { CopyField } from "@/app/_components/CopyField";
import { GoogleLoginButton } from "@/app/_components/GoogleLoginButton";
import { LanguageSwitcher } from "@/app/_components/LanguageSwitcher";
import { LinkAccountCard } from "@/app/_components/LinkAccountCard";
import { Card, CenterMessage, LinkButton } from "@/app/_components/ui";
import { MIN_RESIDENTS_FOR_REPORT } from "@/lib/constants";
import { newResidentsSinceReport } from "@/lib/data";
import { useLocale } from "@/lib/i18n/context";
import { HOME_PATH } from "@/lib/i18n/locale";
import { commonText, keepWords } from "@/lib/i18n/messages/common";
import { ownerText } from "@/lib/i18n/messages/owner";
import { ACCOUNT_OWNER, joinPath, ownerPath } from "@/lib/owner";
import { useOwnerVillage } from "@/lib/useOwnerVillage";
import { UpdateTeaserBox, useReportTeaser } from "../report/Teaser";

export function OwnerHome({ villageId }: { villageId: string }) {
  const { state, reload } = useOwnerVillage(villageId);
  const locale = useLocale();
  const t = ownerText[locale];
  const c = commonText[locale];
  const keep = keepWords(locale);
  // 주민이 다 모였거나(결제 전) 새 주민이 왔을 때(다시 받기) 맛보기를 미리 받아 둔다
  const ready = state.status === "ready" ? state : null;
  const teaser = useReportTeaser(
    villageId,
    ready?.ownerToken ?? null,
    !!ready &&
      (ready.village.reportVersion === 0
        ? ready.village.residentCount >= MIN_RESIDENTS_FOR_REPORT
        : newResidentsSinceReport(ready.village) > 0),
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

  const { village, ownerToken, linked } = state;
  if (!ownerToken) {
    return (
      <CenterMessage
        action={
          <div className="flex w-full flex-col gap-2">
            {linked && <GoogleLoginButton label={t.loginToEnter} onSignedIn={reload} />}
            <LinkButton href={`/v/${village.id}`} variant="secondary">
              {c.visitVillage}
            </LinkButton>
          </div>
        }
      >
        {t.ownerOnly}
        <br />
        {linked ? t.ownerOnlyLinked : t.ownerOnlyUnlinked}
      </CenterMessage>
    );
  }
  const byAccountOnly = ownerToken === ACCOUNT_OWNER;

  const count = village.residentCount;
  const remaining = Math.max(0, MIN_RESIDENTS_FOR_REPORT - count);
  const unlocked = village.reportVersion > 0;
  const newCount = newResidentsSinceReport(village);
  // 리포트 조건이 덜 찼으면 지금 할 일은 친구 모으기 하나라서 모집 카드를 맨 위로 올린다
  const recruiting = !unlocked && remaining > 0;
  const recruitCard = (
    <Card highlight={recruiting}>
      <h2 className={recruiting ? `text-lg font-bold ${keep}` : "font-semibold"}>
        {recruiting ? t.recruitTitleLeft(remaining) : t.recruitTitle}
      </h2>
      <p className={`mt-1 mb-3 text-sm text-[#7A6250] ${keep}`}>{t.recruitBody}</p>
      <CopyField
        path={joinPath(village.id)}
        copyLabel={t.copyLink}
        shareText={t.shareText(village.ownerName)}
      />
    </Card>
  );

  return (
    <main className="flex flex-1 flex-col gap-4 p-6">
      <header className="flex items-start justify-between gap-3 pt-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#C96A12]">{t.kicker}</p>
          <h1 className="text-2xl font-bold break-words">{c.villageOf(village.ownerName)}</h1>
        </div>
        <LanguageSwitcher current={locale} className="shrink-0" />
      </header>

      {recruiting && recruitCard}

      <Card>
        <p className="text-sm text-[#7A6250]">{t.residents}</p>
        <p className="mt-1 text-3xl font-bold">
          {count.toLocaleString(locale)}
          {t.countUnit && <span className="text-base font-medium text-[#8A7360]">{t.countUnit}</span>}
        </p>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-[#F3EADF]"
          role="progressbar"
          aria-label={t.residents}
          aria-valuemin={0}
          aria-valuemax={MIN_RESIDENTS_FOR_REPORT}
          aria-valuenow={Math.min(count, MIN_RESIDENTS_FOR_REPORT)}
        >
          <div
            className="h-full rounded-full bg-[#F5A04A] transition-all"
            style={{
              width: `${Math.min(100, (count / MIN_RESIDENTS_FOR_REPORT) * 100)}%`,
            }}
          />
        </div>
        <p className="mt-2 text-sm text-[#7A6250]">
          {unlocked ? t.mayorLives : remaining > 0 ? t.residentsLeft(remaining) : t.mayorBuilding}
        </p>
        {!unlocked && teaser?.kind === "locked" && teaser.cheerCount > 0 && (
          <p className={`mt-1 text-sm font-semibold text-[#A0560E] ${keep}`}>
            {t.cheersWaiting(teaser.cheerCount)}
          </p>
        )}
        <div className="mt-4 flex flex-col gap-2">
          <LinkButton href={`/v/${village.id}`} variant="secondary">
            {c.visitVillage}
          </LinkButton>
          <LinkButton
            href={`/v/${village.id}/report`}
            variant={remaining > 0 || newCount > 0 ? "secondary" : "primary"}
          >
            {unlocked ? t.viewReportVersion(village.reportVersion) : t.checkReport}
          </LinkButton>
          {newCount > 0 && (
            <UpdateTeaserBox
              villageId={village.id}
              ownerName={village.ownerName}
              newCount={newCount}
              teaser={teaser?.kind === "update" ? teaser : null}
            />
          )}
        </div>
      </Card>

      {!recruiting && recruitCard}

      {!linked && !byAccountOnly && (
        <LinkAccountCard villageId={village.id} ownerToken={ownerToken} onLinked={reload} />
      )}

      {!byAccountOnly && (
        <Card>
          <h2 className="font-semibold">{t.manageTitle}</h2>
          <p className={`mt-1 mb-3 text-sm text-[#7A6250] ${keep}`}>
            {linked ? t.manageLinked : t.manageUnlinked} {t.manageKeepSecret}
          </p>
          <CopyField path={ownerPath(village.id, ownerToken)} copyLabel={t.copyManageLink} />
        </Card>
      )}
    </main>
  );
}
