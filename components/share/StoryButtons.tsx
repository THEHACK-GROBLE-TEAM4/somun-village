"use client";
/**
 * 스토리 이미지 저장 버튼 (담당: B).
 *  - <SaveVillageStoryButton />: 마을 화면
 *  - <SaveSpecialStoryButton />: 리포트의 특별 캐릭터 카드 아래 (A가 가져다 쓴다)
 *
 * 버튼을 누르면 9:16 이미지를 만들어 전체 화면 미리보기로 띄운다.
 * 안드로이드 공유 창에는 "갤러리에 저장"이 없어서, 이미지를 길게 눌러 저장하게 안내한다
 * (안드로이드·아이폰·카카오톡 인앱 모두 길게 누르기 저장이 된다). 공유가 되면 [공유하기], 안 되면 [파일로 받기].
 */
import { useEffect, useState } from "react";
import "@/components/survey/survey.css";
import type { MayorHouseState, Resident, SpecialCharacter } from "@/lib/types";
import {
  blobToDataUrl,
  canShareImage,
  downloadImage,
  renderSvgToPng,
  shareImage,
} from "./exportStory";
import { SpecialStory, VillageStory } from "./stories";

function siteHost() {
  return typeof window === "undefined" ? "" : window.location.host;
}

type Preview = { blob: Blob; dataUrl: string; filename: string; text: string };

function useSaver() {
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const [preview, setPreview] = useState<Preview | null>(null);
  const run = async (
    make: () => React.ReactElement,
    filename: string,
    text: string,
  ) => {
    if (state === "busy") return;
    setState("busy");
    try {
      const blob = await renderSvgToPng(make());
      setPreview({ blob, dataUrl: await blobToDataUrl(blob), filename, text });
      setState("idle");
    } catch {
      setState("error");
      setTimeout(() => setState("idle"), 2500);
    }
  };
  return { state, run, preview, close: () => setPreview(null) };
}

const LABEL = {
  busy: "이미지 만드는 중…",
  error: "다시 눌러 주세요",
} as const;

/** 만든 이미지 전체 화면 미리보기: 길게 눌러 저장 + 공유하기(또는 파일로 받기) + 닫기 */
function StoryPreview({
  preview,
  onClose,
}: {
  preview: Preview;
  onClose: () => void;
}) {
  const [shareable] = useState(() =>
    canShareImage(preview.blob, preview.filename),
  );
  const [notice, setNotice] = useState<string | null>(null);

  // 미리보기가 떠 있는 동안 뒤 화면이 스크롤되지 않게
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[2000] flex flex-col items-center bg-black/90 px-4 pt-4 pb-[calc(5rem+env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-label="이미지 저장"
    >
      <p className="mb-3 text-center text-sm font-bold text-white">
        이미지를 길게 눌러 저장하세요
      </p>
      <div className="flex min-h-0 w-full flex-1 items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- 만든 이미지(data URL)를 길게 눌러 저장하려면 일반 <img>여야 한다 */}
        <img
          src={preview.dataUrl}
          alt={preview.text}
          className="max-h-full max-w-full rounded-2xl object-contain shadow-lg"
        />
      </div>
      {notice && (
        <p className="mt-2 text-center text-xs text-white/80">{notice}</p>
      )}
      <div className="mt-3 flex w-full max-w-md gap-2">
        {shareable ? (
          <button
            className="btn-primary flex-1"
            onClick={async () => {
              const ok = await shareImage(preview.blob, preview.filename);
              if (!ok)
                setNotice(
                  "공유를 닫았어요. 이미지를 길게 눌러 저장할 수도 있어요.",
                );
            }}
          >
            공유하기
          </button>
        ) : (
          <button
            className="btn-primary flex-1"
            onClick={() => {
              downloadImage(preview.blob, preview.filename);
              setNotice("파일로 받았어요. 다운로드 폴더를 확인해 주세요.");
            }}
          >
            파일로 받기
          </button>
        )}
        <button className="btn-secondary flex-1" onClick={onClose}>
          닫기
        </button>
      </div>
    </div>
  );
}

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
  const { state, run, preview, close } = useSaver();
  return (
    <>
      <button
        className={className}
        disabled={state === "busy"}
        onClick={() =>
          run(
            () => (
              <VillageStory
                ownerName={ownerName}
                residents={residents}
                mayor={mayor}
                site={`${siteHost()}/v/${villageId}`}
              />
            ),
            `${ownerName}네-마을.png`,
            `${ownerName}네 마을 주민 ${residents.length}명`,
          )
        }
      >
        {state === "idle" ? "마을 사진 저장하기" : LABEL[state]}
      </button>
      {preview && <StoryPreview preview={preview} onClose={close} />}
    </>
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
  const { state, run, preview, close } = useSaver();
  return (
    <>
      <button
        className={className}
        disabled={state === "busy"}
        onClick={() =>
          run(
            () => (
              <SpecialStory
                special={special}
                ownerName={ownerName}
                residentCount={residentCount}
                site={siteHost()}
                title={title}
              />
            ),
            `${ownerName}-특별캐릭터.png`,
            `친구 ${residentCount}명이 만든 ${ownerName}`,
          )
        }
      >
        {state === "idle" ? "카드 이미지 저장하기" : LABEL[state]}
      </button>
      {preview && <StoryPreview preview={preview} onClose={close} />}
    </>
  );
}
