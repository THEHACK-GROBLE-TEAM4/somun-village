"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { myVillages } from "@/lib/data";
import { signOutGoogle, useAuthUser } from "@/lib/firebase-client";
import type { Village } from "@/lib/types";
import { GoogleLoginButton } from "./GoogleLoginButton";

type Mine = { status: "loading" } | { status: "ready"; villages: Village[] } | { status: "error" };

/**
 * 홈의 마을 주인 로그인 칸. 로그인하면 내 마을 목록에서 관리 화면으로 바로 들어간다.
 * 설문하는 친구는 로그인할 필요가 없다.
 */
export function AccountPanel() {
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

  if (auth.status === "disabled" || auth.status === "loading") return null;

  if (auth.status === "out") {
    return (
      <section className="flex flex-col gap-2 rounded-2xl border border-stone-200 bg-white p-4">
        <p className="text-sm font-semibold">이미 마을이 있나요?</p>
        <p className="text-sm text-stone-600 break-keep">
          로그인하면 관리 링크 없이 내 마을을 다시 열 수 있어요.
        </p>
        <GoogleLoginButton />
        <p className="text-xs text-stone-500 break-keep">
          로그인하면 구글 계정의 고유 번호만 저장해서 마을을 연결하는 데 써요.
        </p>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold">{auth.name ? `${auth.name}님의 마을` : "내 마을"}</p>
        <button
          className="text-xs text-stone-500 underline underline-offset-2"
          onClick={() => {
            setMine({ status: "loading" });
            void signOutGoogle();
          }}
        >
          로그아웃
        </button>
      </div>
      {mine.status === "loading" && <p className="text-sm text-stone-500">불러오는 중…</p>}
      {mine.status === "error" && (
        <p className="text-sm text-stone-500">마을 목록을 불러오지 못했어요.</p>
      )}
      {mine.status === "ready" &&
        (mine.villages.length === 0 ? (
          <p className="text-sm text-stone-600 break-keep">
            아직 연결된 마을이 없어요. 아래에서 마을을 만들거나, 관리 링크로 들어가서 ‘내 계정에
            연결’을 눌러 주세요.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {mine.villages.map((v) => (
              <li key={v.id}>
                <Link
                  href={`/v/${v.id}/owner`}
                  className="flex items-center justify-between rounded-xl bg-stone-50 px-3 py-2.5"
                >
                  <span className="font-semibold">{v.ownerName}네 마을</span>
                  <span className="text-sm text-stone-500">
                    주민 {v.residentCount}명{v.reportVersion > 0 ? " · 리포트" : ""} →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ))}
    </section>
  );
}
