"use client";
/**
 * 9:16 스토리 이미지 저장 (담당: B).
 * 캐릭터와 마을이 모두 SVG라서, 스토리용 SVG를 그려 → 캔버스에 옮겨 → PNG로 만든다. 추가 라이브러리 없음.
 * 휴대폰에서 파일 공유가 되면 공유 창(Web Share API)을 띄우고, 안 되면 이미지 파일로 내려받는다.
 */
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

export const STORY = { width: 1080, height: 1920 } as const;

/** 스토리 이미지 안 글꼴 (이미지로 그릴 때는 기기에 있는 한글 글꼴을 쓴다) */
export const STORY_FONT =
  '"Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", "Pretendard", sans-serif';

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

/** 공유 창을 띄우거나, 지원하지 않으면 파일로 저장. 결과를 돌려준다. */
export async function shareOrDownload(
  blob: Blob,
  filename: string,
  text: string,
): Promise<"shared" | "downloaded" | "cancelled"> {
  const file = new File([blob], filename, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
      return "shared";
    } catch (e) {
      if ((e as Error).name === "AbortError") return "cancelled";
      // 공유 실패 → 저장으로
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return "downloaded";
}
