"use client";

import { CopyField } from "@/app/_components/CopyField";
import { GoogleLoginButton } from "@/app/_components/GoogleLoginButton";
import { LinkAccountCard } from "@/app/_components/LinkAccountCard";
import { Card, CenterMessage, LinkButton } from "@/app/_components/ui";
import { MIN_RESIDENTS_FOR_REPORT } from "@/lib/constants";
import { newResidentsSinceReport } from "@/lib/data";
import { ACCOUNT_OWNER, joinPath, ownerPath } from "@/lib/owner";
import { useOwnerVillage } from "@/lib/useOwnerVillage";
import { UpdateTeaserBox, useReportTeaser } from "../report/Teaser";

export function OwnerHome({ villageId }: { villageId: string }) {
  const { state, reload } = useOwnerVillage(villageId);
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

  if (state.status === "loading") return <CenterMessage>불러오는 중…</CenterMessage>;
  if (state.status === "error") return <CenterMessage>{state.message}</CenterMessage>;
  if (state.status === "notfound") {
    return (
      <CenterMessage action={<LinkButton href="/">내 마을 만들기</LinkButton>}>
        마을을 찾을 수 없어요.
      </CenterMessage>
    );
  }

  const { village, ownerToken, linked } = state;
  if (!ownerToken) {
    return (
      <CenterMessage
        action={
          <div className="flex w-full flex-col gap-2">
            {linked && <GoogleLoginButton label="구글로 로그인해서 들어가기" onSignedIn={reload} />}
            <LinkButton href={`/v/${village.id}`} variant="secondary">
              마을 구경하기
            </LinkButton>
          </div>
        }
      >
        마을 주인만 볼 수 있는 화면이에요.
        <br />
        {linked
          ? "마을을 연결한 구글 계정으로 로그인하거나 관리 링크로 들어와 주세요."
          : "주인이라면 마을을 만들 때 저장한 관리 링크로 들어와 주세요."}
      </CenterMessage>
    );
  }
  const byAccountOnly = ownerToken === ACCOUNT_OWNER;

  const count = village.residentCount;
  const remaining = Math.max(0, MIN_RESIDENTS_FOR_REPORT - count);
  const unlocked = village.reportVersion > 0;
  const newCount = newResidentsSinceReport(village);

  return (
    <main className="flex flex-1 flex-col gap-4 p-6">
      <header className="pt-4">
        <p className="text-sm font-semibold text-[#C96A12]">마을 관리</p>
        <h1 className="text-2xl font-bold">{village.ownerName}네 마을</h1>
      </header>

      <Card>
        <p className="text-sm text-[#7A6250]">입주한 주민</p>
        <p className="mt-1 text-3xl font-bold">
          {count}
          <span className="text-base font-medium text-[#8A7360]">명</span>
        </p>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-[#F3EADF]"
          role="progressbar"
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
          {unlocked
            ? "이장님이 마을에 살고 있어요."
            : remaining > 0
              ? `${remaining}명만 더 모이면 이장님 집 공사를 시작해요.`
              : "이장님 집이 공사 중이에요. 리포트를 열면 완공돼요."}
        </p>
        {!unlocked && teaser?.kind === "locked" && teaser.cheerCount > 0 && (
          <p className="mt-1 text-sm font-semibold text-[#A0560E] break-keep">
            친구들이 남긴 응원 {teaser.cheerCount}개가 리포트에서 기다리고 있어요
          </p>
        )}
        <div className="mt-4 flex flex-col gap-2">
          <LinkButton href={`/v/${village.id}`} variant="secondary">
            마을 구경하기
          </LinkButton>
          <LinkButton
            href={`/v/${village.id}/report`}
            variant={remaining > 0 || newCount > 0 ? "secondary" : "primary"}
          >
            {unlocked ? `리포트 보기 (v${village.reportVersion})` : "리포트 확인하기"}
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

      <Card>
        <h2 className="font-semibold">주민 모집 링크</h2>
        <p className="mt-1 mb-3 text-sm text-[#7A6250]">
          카톡, 인스타 스토리, 에타에 올려 보세요. 친구가 설문을 마치면 캐릭터가
          입주해요.
        </p>
        <CopyField
          path={joinPath(village.id)}
          copyLabel="링크 복사"
          shareText={`${village.ownerName}네 마을 주민 모집 중! 나를 캐릭터로 그려 줘`}
        />
      </Card>

      {!linked && !byAccountOnly && (
        <LinkAccountCard villageId={village.id} ownerToken={ownerToken} onLinked={reload} />
      )}

      {!byAccountOnly && (
        <Card>
          <h2 className="font-semibold">관리 링크</h2>
          <p className="mt-1 mb-3 text-sm text-[#7A6250] break-keep">
            {linked
              ? "구글 계정에 연결돼 있어서 첫 화면에서 로그인하면 들어올 수 있어요. 이 링크는 로그인 없이 들어오는 예비 열쇠예요."
              : "이 링크가 마을 열쇠예요. 다른 기기에서 관리하려면 이 링크로 들어오면 돼요."}{" "}
            나만 볼 수 있는 곳에 저장하고 남에게 보내지 마세요.
          </p>
          <CopyField path={ownerPath(village.id, ownerToken)} copyLabel="관리 링크 복사" />
        </Card>
      )}
    </main>
  );
}
