"use client";

import Link from "next/link";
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
    return <div className="h-32 animate-pulse rounded-2xl bg-white/60" aria-hidden />;
  }

  if (auth.status === "out") {
    return (
      <section className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4">
        <div>
          <p className="font-semibold">구글로 로그인하고 내 마을을 만들어요</p>
          <p className="mt-1 text-sm text-stone-600 break-keep">
            계정 하나에 마을 하나. 로그인해 두면 링크 없이 언제든 내 마을로 돌아올 수 있어요.
          </p>
        </div>
        <GoogleLoginButton label="구글로 로그인" />
        <p className="text-xs text-stone-500 break-keep">{PRIVACY}</p>
      </section>
    );
  }

  const logout = (
    <button
      className="text-xs text-stone-500 underline underline-offset-2"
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
      <section className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold">{auth.name ? `${auth.name}님의 마을` : "내 마을"}</p>
          {logout}
        </div>
        <Link
          href={`/v/${village.id}/owner`}
          className="flex h-12 items-center justify-center rounded-2xl bg-emerald-600 px-4 text-base font-semibold text-white"
        >
          {village.ownerName}네 마을로 가기
        </Link>
        <p className="text-sm text-stone-600">
          주민 {village.residentCount}명{village.reportVersion > 0 ? " · 리포트 열림" : ""}
        </p>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-stone-600">
          {auth.name ? `${auth.name}님, ` : ""}아직 만든 마을이 없어요.
        </p>
        {logout}
      </div>
      {mine.status === "error" && (
        <p className="text-sm text-stone-500">마을 목록을 불러오지 못했어요. 만들어 보면 확인돼요.</p>
      )}
      <CreateVillageForm />
    </section>
  );
}
