"use client";

/**
 * 설문을 마친 친구가 마을 주인에게 "입주했어"라고 알리는 카드 (담당: A, B의 완료 화면에서 쓴다).
 * 주인은 친구들이 몇 명 모였는지 직접 들어와야만 알 수 있어서, 리포트 조건을 채운 순간 주인을 다시 불러오는 역할을 한다.
 *
 *   <NotifyOwnerCard villageId={villageId} owner={owner} />
 */
import { useEffect, useState } from "react";
import { MIN_RESIDENTS_FOR_REPORT } from "@/lib/constants";
import { newResidentsSinceReport, refreshVillage } from "@/lib/data";
import type { Village } from "@/lib/types";
import { Button } from "./ui";

/** 주인에게 보낼 문구. 마을을 못 읽었으면(null) 숫자 없는 문구 */
export function notifyOwnerText(owner: string, village: Village | null): string {
  if (!village) return `나 ${owner}네 마을에 입주했어! 내가 그린 너 보러 와`;
  const n = village.residentCount;
  if (village.reportVersion > 0) {
    return newResidentsSinceReport(village) > 0
      ? `나 ${owner}네 마을에 새로 입주했어! 리포트 다시 받으면 내 답도 들어간대`
      : `나 ${owner}네 마을에 입주했어! 내가 그린 너 보러 와`;
  }
  const remaining = MIN_RESIDENTS_FOR_REPORT - n;
  return remaining > 0
    ? `나 ${owner}네 마을 ${n}번째 주민 됐어! ${remaining}명만 더 오면 친구들이 쓴 네 리포트 열 수 있대`
    : `나 ${owner}네 마을 ${n}번째 주민 됐어! 이제 친구들이 쓴 네 리포트 열 수 있대, 빨리 봐 👀`;
}

export function NotifyOwnerCard({ villageId, owner }: { villageId: string; owner: string }) {
  const [village, setVillage] = useState<Village | null>(null);
  const [copied, setCopied] = useState(false);

  // 방금 입주한 뒤라 캐시 없이 다시 읽는다 (내가 몇 번째인지)
  useEffect(() => {
    let cancelled = false;
    refreshVillage(villageId).then(
      (v) => {
        if (!cancelled) setVillage(v);
      },
      () => {},
    );
    return () => {
      cancelled = true;
    };
  }, [villageId]);

  const message = notifyOwnerText(owner, village);
  // 주인이 받으면 바로 관리 화면으로 (주인이 아니면 그 화면이 "마을 구경하기"로 보내 준다)
  const url = () => new URL(`/v/${villageId}/owner`, window.location.origin).toString();

  async function notify() {
    if (navigator.share) {
      try {
        await navigator.share({ text: message, url: url() });
        return;
      } catch (error) {
        // 공유 창을 닫은 경우는 그대로 끝낸다. 공유를 못 하는 경우만 복사로
        if ((error as Error).name === "AbortError") return;
      }
    }
    const text = `${message}\n${url()}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("아래 글을 복사해서 보내 주세요", text);
    }
  }

  return (
    <div className="flex w-full flex-col gap-2 rounded-3xl bg-white p-5">
      <p className="text-sm font-bold">{owner}에게 입주했다고 알려 줄까요?</p>
      <p className="rounded-2xl bg-[#FFF4E6] px-4 py-3 text-left text-sm break-keep text-[#5A3E2B]">
        {message}
      </p>
      <Button onClick={notify}>{copied ? "복사했어요. 카톡에 붙여 넣어 주세요" : `${owner}에게 알리기`}</Button>
    </div>
  );
}
