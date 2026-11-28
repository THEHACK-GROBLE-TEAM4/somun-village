"use client";
/**
 * 스토리 이미지 저장 버튼 (담당: B).
 *  - <SaveVillageStoryButton />: 마을 화면
 *  - <SaveSpecialStoryButton />: 리포트의 특별 캐릭터 카드 아래 (A가 가져다 쓴다)
 */
import { useState } from "react";
import "@/components/survey/survey.css";
import type { MayorHouseState, Resident, SpecialCharacter } from "@/lib/types";
import { renderSvgToPng, shareOrDownload } from "./exportStory";
import { SpecialStory, VillageStory } from "./stories";

function siteHost() {
  return typeof window === "undefined" ? "" : window.location.host;
}

function useSaver() {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const run = async (make: () => React.ReactElement, filename: string, text: string) => {
    if (state === "busy") return;
    setState("busy");
    try {
      const blob = await renderSvgToPng(make());
      const result = await shareOrDownload(blob, filename, text);
      setState(result === "cancelled" ? "idle" : "done");
      if (result !== "cancelled") setTimeout(() => setState("idle"), 2000);
    } catch {
      setState("error");
      setTimeout(() => setState("idle"), 2500);
    }
  };
  return { state, run };
}

const LABEL = {
  busy: "이미지 만드는 중…",
  done: "저장했어요!",
  error: "다시 시도해 주세요",
} as const;

export function SaveVillageStoryButton({
  villageId,
  ownerName,
  residents,
  mayor,
  className = "btn-secondary",
}: {
  villageId: string;
  ownerName: string;
  residents: Resident[];
  mayor: MayorHouseState;
  className?: string;
}) {
  const { state, run } = useSaver();
  return (
    <button
      className={className}
      disabled={state === "busy"}
      onClick={() =>
        run(
          () => <VillageStory ownerName={ownerName} residents={residents} mayor={mayor} site={`${siteHost()}/v/${villageId}`} />,
          `${ownerName}네-마을.png`,
          `${ownerName}네 마을 주민 ${residents.length}명`,
        )
      }
    >
      {state === "idle" ? "마을 사진 저장하기" : LABEL[state]}
    </button>
  );
}

export function SaveSpecialStoryButton({
  special,
  ownerName,
  residentCount,
  className = "btn-primary",
  title,
}: {
  special: SpecialCharacter;
  ownerName: string;
  residentCount: number;
  className?: string;
  /** 리포트 분석 본문의 칭호 */
  title?: string | null;
}) {
  const { state, run } = useSaver();
  return (
    <button
      className={className}
      disabled={state === "busy"}
      onClick={() =>
        run(
          () => <SpecialStory special={special} ownerName={ownerName} residentCount={residentCount} site={siteHost()} title={title} />,
          `${ownerName}-특별캐릭터.png`,
          `친구 ${residentCount}명이 만든 ${ownerName}`,
        )
      }
    >
      {state === "idle" ? "카드 이미지 저장하기" : LABEL[state]}
    </button>
  );
}
