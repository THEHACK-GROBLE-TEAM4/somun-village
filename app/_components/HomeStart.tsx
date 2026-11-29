"use client";

import { LinkButton } from "./ui";
import { useEffect, useState } from "react";
import { myVillages } from "@/lib/data";
import { signOutGoogle, useAuthUser } from "@/lib/firebase-client";
import type { Village } from "@/lib/types";
import { CreateVillageForm } from "./CreateVillageForm";
import { GoogleLoginButton } from "./GoogleLoginButton";

type Mine = { status: "loading" } | { status: "ready"; villages: Village[] } | { status: "error" };

const PRIVACY = "로그인하면 구글 계정의 고유 번호만 저장해서 마을을 연결하는 데 써요.";

/**
 * 홈의 시작 칸. 마을은 구글 로그인한 주인만, 계정당 하나 만든다.
 * - 로그인 전: 로그인 버튼 (앱 안 브라우저면 바깥 브라우저로 여는 안내)
 * - 로그인 후 마을이 있으면: 내 마을 가기
 * - 로그인 후 마을이 없으면: 마을 만들기
 * 로그인 설정이 없는 환경(로컬 개발)에서는 지금처럼 바로 만들기.
 */
export function HomeStart() {
  const auth = useAuthUser();
  const [mine, setMine] = useState<Mine>({ status: "loading" });

  useEffect(() => {
    if (auth.status !== "in") return;
    let cancelled = false;
    myVillages().then(
      (villages) => !cancelled && setMine({ status: "ready", villages }),
      () => !cancelled && setMine({ status: "error" }),
    );
    return () => {
      cancelled = true;
    };
  }, [auth.status]);

  if (auth.status === "disabled") return <CreateVillageForm />;

  if (auth.status === "loading" || (auth.status === "in" && mine.status === "loading")) {
    return <div className="h-32 animate-pulse rounded-2xl bg-[#FFF4E6]" aria-hidden />;
  }

  if (auth.status === "out") {
    return (
      <section className="flex flex-col gap-4">
        <div className="text-center">
          <p className="text-lg font-extrabold text-[#4A3222]">내 마을 만들기</p>
          <p className="mt-1 text-sm text-[#8A7360] break-keep">
            로그인해 두면 링크 없이도 언제든 내 마을로 돌아올 수 있어요.
          </p>
        </div>
        <GoogleLoginButton label="구글로 시작하기" />
        <p className="text-center text-[11px] leading-snug text-[#B8A593] break-keep">{PRIVACY}</p>
      </section>
    );
  }

  const logout = (
    <button
      className="shrink-0 text-xs text-[#B8A593] underline underline-offset-2"
      onClick={() => {
        setMine({ status: "loading" });
        void signOutGoogle();
      }}
    >
      로그아웃
    </button>
  );

  if (mine.status === "ready" && mine.villages.length > 0) {
    const village = mine.villages[0];
    return (
      <section className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-[#C96A12]">{auth.name ? `${auth.name}님의 마을` : "내 마을"}</p>
            <p className="text-lg font-extrabold text-[#4A3222]">{village.ownerName}네 마을</p>
            <p className="text-sm text-[#8A7360]">
              주민 {village.residentCount}명{village.reportVersion > 0 ? " · 리포트 열림" : ""}
            </p>
          </div>
          {logout}
        </div>
        <LinkButton href={`/v/${village.id}/owner`}>내 마을로 가기</LinkButton>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-[#8A7360]">
          {auth.name ? `${auth.name}님, ` : ""}아직 만든 마을이 없어요.
        </p>
        {logout}
      </div>
      {mine.status === "error" && (
        <p className="text-sm text-[#8A7360]">마을 목록을 불러오지 못했어요. 만들어 보면 확인돼요.</p>
      )}
      <CreateVillageForm />
    </section>
  );
}
