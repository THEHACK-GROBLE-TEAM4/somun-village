"use client";

import { useState } from "react";
import { Button } from "./ui";

/** 링크를 보여 주고 복사·공유하게 한다. path는 "/v/…" 처럼 사이트 안 경로 */
export function CopyField({
  path,
  copyLabel,
  shareText,
}: {
  path: string;
  copyLabel: string;
  /** 주면 공유 버튼이 생긴다 (휴대폰의 공유 창) */
  shareText?: string;
}) {
  const [copied, setCopied] = useState(false);
  const url = () => new URL(path, window.location.origin).toString();

  async function copy() {
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("아래 링크를 복사해 주세요", url());
    }
  }

  async function share() {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ text: shareText, url: url() });
    } catch {
      // 공유 창을 닫은 경우
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="truncate rounded-xl bg-stone-100 px-3 py-2 text-xs text-stone-600">
        {path.split("#")[0]}
        {path.includes("#") ? "#…" : ""}
      </p>
      <div className="flex gap-2">
        {shareText && <Button onClick={share}>공유하기</Button>}
        <Button variant="secondary" onClick={copy}>
          {copied ? "복사했어요" : copyLabel}
        </Button>
      </div>
    </div>
  );
}
