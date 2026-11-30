"use client";
/**
 * 9:16 스토리 이미지 저장 (담당: B).
 * 캐릭터와 마을이 모두 SVG라서, 스토리용 SVG를 그려 → 캔버스에 옮겨 → PNG로 만든다. 추가 라이브러리 없음.
 * 만든 이미지는 인스타 스토리 공유 창으로 바로 넘기거나, 전체 화면 미리보기로 띄운다. StoryButtons.tsx 참고
 */
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import type { Locale } from "@/lib/i18n/locale";

export const STORY = { width: 1080, height: 1920 } as const;

const KO_FONTS = '"Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", "Pretendard"';
/** 아이폰·맥 / 안드로이드 / 윈도 순 */
const JA_FONTS = '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Noto Sans CJK JP", "Yu Gothic", "Meiryo"';

/**
 * 스토리 이미지 안 글꼴. 이미지(SVG → 그림)로 그릴 때는 웹 글꼴을 못 불러와서 기기에 있는 글꼴을 쓴다.
 * 한글 글꼴만 적으면 일본어 가나가 □로 나오는 기기가 있어서 일본어 글꼴도 뒤에 붙인다.
 * 일본어 화면은 한자가 한국식 모양으로 나오지 않게 일본어 글꼴을 앞에 둔다.
 */
export const STORY_FONT = `${KO_FONTS}, ${JA_FONTS}, sans-serif`;

export function storyFont(locale: Locale = "ko"): string {
  return locale === "ja" ? `${JA_FONTS}, ${KO_FONTS}, sans-serif` : STORY_FONT;
}

const dataUrlCache = new Map<string, Promise<string>>();

function toDataUrl(href: string): Promise<string> {
  let p = dataUrlCache.get(href);
  if (!p) {
    p = fetch(href)
      .then((res) => {
        if (!res.ok) throw new Error(href);
        return res.blob();
      })
      .then(
        (blob) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(blob);
          }),
      );
    p.catch(() => dataUrlCache.delete(href));
    dataUrlCache.set(href, p);
  }
  return p;
}

/**
 * SVG를 그림으로 그릴 때는 바깥 파일을 불러오지 못한다.
 * 그래서 <image>(캐릭터 파츠 PNG 등)의 주소를 data URL로 바꿔 안에 넣는다.
 */
async function inlineImages(svg: SVGSVGElement) {
  const images = [...svg.querySelectorAll("image")];
  await Promise.all(
    images.map(async (el) => {
      const href = el.getAttribute("href");
      if (!href || href.startsWith("data:")) return;
      el.setAttribute("href", await toDataUrl(href));
    }),
  );
}

/** React SVG 요소를 PNG Blob으로 */
export async function renderSvgToPng(element: React.ReactElement): Promise<Blob> {
  const host = document.createElement("div");
  const root = createRoot(host);
  flushSync(() => root.render(element));
  const svg = host.querySelector("svg");
  if (!svg) throw new Error("이미지를 만들지 못했어요.");
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  await inlineImages(svg);
  const markup = new XMLSerializer().serializeToString(svg);
  root.unmount();

  const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("이미지를 만들지 못했어요."));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = STORY.width;
    canvas.height = STORY.height;
    canvas.getContext("2d")!.drawImage(img, 0, 0, STORY.width, STORY.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("이미지를 만들지 못했어요."))), "image/png"),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** PNG를 화면에 띄울 data URL로. 길게 눌러 저장하기가 blob 주소보다 여러 브라우저에서 잘 된다 */
export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** 이 브라우저가 이미지 파일 공유(Web Share API)를 할 수 있는지 */
export function canShareImage(blob: Blob, filename: string): boolean {
  if (typeof navigator === "undefined" || !navigator.canShare) return false;
  try {
    return navigator.canShare({ files: [new File([blob], filename, { type: "image/png" })] });
  } catch {
    return false;
  }
}

/** 공유 창 (인스타 스토리 등). 사용자가 닫으면 false */
export async function shareImage(blob: Blob, filename: string): Promise<boolean> {
  return (await shareImageResult(blob, filename)) === "shared";
}

/**
 * 공유 창 결과
 *  - shared: 공유함 (앱을 골랐음)
 *  - cancelled: 사용자가 공유 창을 닫음
 *  - blocked: 누른 지 오래돼서(이미지 만드는 사이 사용자 동작이 만료) 브라우저가 막음 → 한 번 더 누르게 한다
 *  - failed: 그 밖의 실패
 */
export type ShareResult = "shared" | "cancelled" | "blocked" | "failed";

export async function shareImageResult(blob: Blob, filename: string): Promise<ShareResult> {
  try {
    // 이미지만 넘긴다 (문구를 같이 넘기면 일부 앱에서 문구가 따로 붙는다)
    await navigator.share({ files: [new File([blob], filename, { type: "image/png" })] });
    return "shared";
  } catch (e) {
    const name = e instanceof Error ? e.name : "";
    if (name === "AbortError") return "cancelled";
    if (name === "NotAllowedError") return "blocked";
    return "failed";
  }
}

/**
 * 방금 누른 동작이 아직 살아 있는지 (공유 창은 사용자가 누른 직후에만 열 수 있다).
 * 크롬은 누른 뒤 몇 초, 사파리는 더 짧다. 이 기능이 없는 브라우저는 일단 열어 보고, 막히면 blocked 로 처리한다
 */
export function hasUserActivation(): boolean {
  if (typeof navigator === "undefined") return false;
  return navigator.userActivation?.isActive !== false;
}

/** 파일 이름에 못 쓰는 글자를 뺀다 (윈도·안드로이드 저장소 기준) */
export function safeFilePart(name: string): string {
  const cleaned = name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").trim();
  return cleaned || "friendvill";
}

/** 이미지 파일로 내려받기 */
export function downloadImage(blob: Blob, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
