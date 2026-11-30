"use client";
/**
 * 스토리 이미지 버튼 (담당: B).
 *  - <SaveVillageStoryButton />: 마을 화면
 *  - <SaveSpecialStoryButton />: 리포트의 특별 캐릭터 카드 아래 (A가 가져다 쓴다)
 *
 * 버튼 두 개: [인스타 스토리에 올리기] (주) + [이미지 저장] (보조, 작은 글씨 링크)
 *
 * 인스타 스토리에 올리기
 *  - 9:16 이미지를 만들고, 파일 공유(Web Share API)가 되면 바로 공유 창을 연다 → 사용자가 Instagram → 스토리를 고른다.
 *  - 공유 창은 사용자가 누른 직후에만 열 수 있다. 이미지를 만드는 사이 그 시간이 지나면(사파리에서 잦다)
 *    미리보기를 띄우고 큰 [인스타 스토리에 올리기] 버튼을 한 번 더 누르게 한다 (그 순간 바로 공유 창).
 *  - 파일 공유가 안 되는 곳(컴퓨터, 카카오톡·인스타 인앱 브라우저 등)은 미리보기 + 안내:
 *    휴대폰은 길게 눌러 저장 → 인스타 + → 스토리에서 고르기, 컴퓨터는 파일로 받아 휴대폰으로 옮기기.
 *  - 인스타 스토리 화면을 바로 여는 instagram-stories://share 딥링크는 페이스북 앱 ID 를 가진 네이티브 앱에서
 *    이미지를 붙여 보낼 때만 된다 (웹 페이지는 이미지를 넘길 방법이 없고, 링크만 열면 빈 스토리 카메라가 뜬다).
 *    그래서 쓰지 않고 OS 공유 창을 거친다.
 *
 * 이미지 저장 (예전 흐름 그대로)
 *  - 전체 화면 미리보기. 안드로이드 공유 창에는 "갤러리에 저장"이 없어서, 이미지를 길게 눌러 저장하게 안내한다
 *    (안드로이드·아이폰·카카오톡 인앱 모두 길게 누르기 저장이 된다). 공유가 되면 [공유하기], 안 되면 [파일로 받기].
 *
 * 스토리 이미지는 화면과 따로 그려서 언어 정보가 닿지 않는다. 그래서 useLocale() 로 받은 언어를 그림에 넘긴다.
 */
import { useEffect, useState } from "react";
import "@/components/survey/survey.css";
import { useLocale, useMessages } from "@/lib/i18n/context";
import { keepWords } from "@/lib/i18n/messages/common";
import { shareText } from "@/lib/i18n/messages/share";
import { cardText } from "@/lib/i18n/messages/card";
import type { MayorHouseState, Resident, SpecialCharacter } from "@/lib/types";
import {
  blobToDataUrl,
  canShareImage,
  downloadImage,
  hasUserActivation,
  renderSvgToPng,
  safeFilePart,
  shareImage,
  shareImageResult,
} from "./exportStory";
import { SpecialStory, VillageStory } from "./stories";

function siteHost() {
  return typeof window === "undefined" ? "" : window.location.host;
}

/** 파일 공유가 막혀 있거나 저장이 잘 안 되는 앱 안 브라우저 (카카오톡, 인스타·페북, 라인, 네이버, 다음, 안드로이드 웹뷰) */
const IN_APP = /KAKAOTALK|Instagram|FBAN|FBAV|FB_IAB|Line\/|NAVER\(inapp|DaumApps|; wv\)/i;

type Mode = "instagram" | "save";

type Preview = { blob: Blob; dataUrl: string; filename: string; alt: string; mode: Mode };

function useStory() {
  const [busy, setBusy] = useState<Mode | null>(null);
  const [failed, setFailed] = useState<Mode | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);

  const run = async (mode: Mode, make: () => React.ReactElement, filename: string, alt: string) => {
    if (busy) return;
    setBusy(mode);
    setFailed(null);
    try {
      const blob = await renderSvgToPng(make());
      // 인스타: 누른 동작이 아직 살아 있으면 미리보기 없이 바로 공유 창
      if (mode === "instagram" && canShareImage(blob, filename) && hasUserActivation()) {
        setBusy(null);
        const result = await shareImageResult(blob, filename);
        // 공유했거나 사용자가 닫았으면 끝. 막혔으면(blocked) 미리보기에서 한 번 더 누르게 한다
        if (result === "shared" || result === "cancelled") return;
      }
      setPreview({ blob, dataUrl: await blobToDataUrl(blob), filename, alt, mode });
      setBusy(null);
    } catch {
      setBusy(null);
      setFailed(mode);
      setTimeout(() => setFailed(null), 2500);
    }
  };
  return { busy, failed, run, preview, close: () => setPreview(null) };
}

/** 인스타그램 모양 기호 (둥근 네모 + 렌즈 + 점). 브랜드 그림 파일 대신 직접 그린다 */
function InstagramGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden fill="none" stroke="currentColor" strokeWidth={2}>
      <rect x={3} y={3} width={18} height={18} rx={5.5} />
      <circle cx={12} cy={12} r={4.2} />
      <circle cx={17.4} cy={6.6} r={1.3} fill="currentColor" stroke="none" />
    </svg>
  );
}

/** 만든 이미지 전체 화면 미리보기 */
function StoryPreview({ preview, onClose }: { preview: Preview; onClose: () => void }) {
  const locale = useLocale();
  const t = shareText[locale];
  const [env] = useState(() => ({
    shareable: canShareImage(preview.blob, preview.filename),
    // 손가락으로 누르는 기기가 아니면 컴퓨터로 본다
    desktop: typeof window !== "undefined" && !window.matchMedia?.("(pointer: coarse)").matches,
    inApp: typeof navigator !== "undefined" && IN_APP.test(navigator.userAgent),
  }));
  const [notice, setNotice] = useState<string | null>(null);
  const instagram = preview.mode === "instagram";

  // 미리보기가 떠 있는 동안 뒤 화면이 스크롤되지 않게
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const download = () => {
    downloadImage(preview.blob, preview.filename);
    setNotice(t.downloaded);
  };

  const headline =
    instagram && env.shareable ? t.ready : instagram && env.desktop ? t.desktopSteps[0] : t.longPress;

  return (
    <div
      className="fixed inset-0 z-[2000] flex flex-col items-center bg-black/90 px-4 pt-4 pb-[calc(5rem+env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-label={instagram ? t.instagram : t.save}
    >
      <p className={`mb-3 text-center text-sm font-bold ${keepWords(locale)} text-white`}>{headline}</p>
      <div className="flex min-h-0 w-full flex-1 items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- 만든 이미지(data URL)를 길게 눌러 저장하려면 일반 <img>여야 한다 */}
        <img
          src={preview.dataUrl}
          alt={preview.alt}
          className="max-h-full max-w-full rounded-2xl object-contain shadow-lg"
        />
      </div>

      {/* 인스타 안내 */}
      {instagram && !env.shareable && !env.desktop && (
        <ol className={`mt-3 flex flex-col gap-0.5 text-left text-xs leading-relaxed ${keepWords(locale)} text-white/85`}>
          {t.manualSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
      {instagram && !env.shareable && env.desktop && (
        <p className={`mt-3 max-w-md text-center text-xs ${keepWords(locale)} text-white/85`}>{t.desktopSteps[1]}</p>
      )}
      {!env.shareable && env.inApp && (
        <p className={`mt-1.5 max-w-md text-center text-[11px] ${keepWords(locale)} text-white/60`}>{t.inAppHint}</p>
      )}
      {notice && <p className={`mt-2 text-center text-xs ${keepWords(locale)} text-white/80`}>{notice}</p>}

      {instagram && env.shareable ? (
        // 한 번 더 누르는 순간 바로 공유 창 (누른 동작이 살아 있을 때)
        <div className="mt-3 flex w-full max-w-md flex-col gap-1.5">
          <button
            className="btn-primary gap-2"
            onClick={async () => {
              setNotice(null);
              const result = await shareImageResult(preview.blob, preview.filename);
              if (result === "shared") onClose();
              else if (result !== "cancelled") setNotice(t.shareClosed);
            }}
          >
            <InstagramGlyph />
            {t.instagram}
          </button>
          <p className={`text-center text-xs ${keepWords(locale)} text-white/75`}>{t.shareSheetGuide}</p>
          <button className="py-2 text-sm font-semibold text-white/80" onClick={onClose}>
            {t.close}
          </button>
        </div>
      ) : (
        <div className="mt-3 flex w-full max-w-md gap-2">
          {env.shareable ? (
            <button
              className="btn-primary flex-1"
              onClick={async () => {
                const ok = await shareImage(preview.blob, preview.filename);
                if (!ok) setNotice(t.shareClosed);
              }}
            >
              {t.share}
            </button>
          ) : (
            <button className="btn-primary flex-1" onClick={download}>
              {t.download}
            </button>
          )}
          <button className="btn-secondary flex-1" onClick={onClose}>
            {t.close}
          </button>
        </div>
      )}
    </div>
  );
}

/** [인스타 스토리에 올리기] + [이미지 저장] */
function StoryActions({
  story,
  start,
  className,
  saveClassName,
}: {
  story: ReturnType<typeof useStory>;
  start: (mode: Mode) => void;
  className: string;
  saveClassName?: string;
}) {
  const t = useMessages(shareText);
  const { busy, failed, preview, close } = story;
  const label = (mode: Mode, idle: string) => (busy === mode ? t.busy : failed === mode ? t.error : idle);
  return (
    <>
      <div className="flex flex-col gap-1">
        <button className={className} disabled={busy !== null} onClick={() => start("instagram")}>
          <span className="inline-flex items-center justify-center gap-2">
            <InstagramGlyph />
            {label("instagram", t.instagram)}
          </span>
        </button>
        <button
          className={
            saveClassName ??
            "self-center py-1.5 text-xs font-semibold text-[#8A7360] underline underline-offset-2 disabled:opacity-40"
          }
          disabled={busy !== null}
          onClick={() => start("save")}
        >
          {label("save", t.save)}
        </button>
      </div>
      {preview && <StoryPreview preview={preview} onClose={close} />}
    </>
  );
}

export function SaveVillageStoryButton({
  villageId,
  ownerName,
  residents,
  mayor,
  className = "btn-secondary",
  saveClassName,
}: {
  villageId: string;
  ownerName: string;
  residents: Resident[];
  mayor: MayorHouseState;
  /** [인스타 스토리에 올리기] 버튼 모양 */
  className?: string;
  /** [이미지 저장] 버튼 모양 (안 주면 작은 글씨 링크) */
  saveClassName?: string;
}) {
  const locale = useLocale();
  const t = useMessages(shareText);
  const story = useStory();
  const start = (mode: Mode) =>
    story.run(
      mode,
      () => (
        <VillageStory
          ownerName={ownerName}
          residents={residents}
          mayor={mayor}
          site={`${siteHost()}/v/${villageId}`}
          locale={locale}
        />
      ),
      t.villageFile(safeFilePart(ownerName)),
      t.villageAlt(ownerName, residents.length),
    );
  return <StoryActions story={story} start={start} className={className} saveClassName={saveClassName} />;
}

export function SaveSpecialStoryButton({
  special,
  ownerName,
  residentCount,
  className = "btn-primary",
  saveClassName,
  title,
}: {
  special: SpecialCharacter;
  ownerName: string;
  residentCount: number;
  /** [인스타 스토리에 올리기] 버튼 모양 */
  className?: string;
  /** [이미지 저장] 버튼 모양 (안 주면 작은 글씨 링크) */
  saveClassName?: string;
  /** 리포트 분석 본문의 칭호 */
  title?: string | null;
}) {
  const locale = useLocale();
  const t = useMessages(shareText);
  const story = useStory();
  const start = (mode: Mode) =>
    story.run(
      mode,
      () => (
        <SpecialStory
          special={special}
          ownerName={ownerName}
          residentCount={residentCount}
          site={siteHost()}
          title={title}
          locale={locale}
        />
      ),
      t.specialFile(safeFilePart(ownerName)),
      cardText[locale].madeBy(residentCount, ownerName),
    );
  return <StoryActions story={story} start={start} className={className} saveClassName={saveClassName} />;
}
