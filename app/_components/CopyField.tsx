"use client";

import { useState, useSyncExternalStore } from "react";
import { useMessages } from "@/lib/i18n/context";
import { commonText } from "@/lib/i18n/messages/common";
import { Button } from "./ui";

const noSubscribe = () => () => {};

/** 지금 사이트 주소 (https://…). 서버에서 그릴 때는 빈 문자열이라 화면이 어긋나지 않는다 */
function useOrigin(): string {
  return useSyncExternalStore(noSubscribe, () => window.location.origin, () => "");
}

/** 링크를 보여 주고 복사·공유하게 한다. path는 "/v/…" 처럼 사이트 안 경로 */
export function CopyField({
  path,
  copyLabel,
  shareText,
}: {
  path: string;
  copyLabel: string;
  /** 주면 공유 버튼이 생긴다 (휴대폰의 공유 창). 공유할 때는 링크만 넘긴다 */
  shareText?: string;
}) {
  const t = useMessages(commonText);
  const [copied, setCopied] = useState(false);
  const origin = useOrigin();
  // 보여 주는 주소: https 부터 전체. # 뒤(관리 링크의 열쇠)는 가린다
  const [base, hash] = path.split("#");
  const shown = `${origin}${base}${hash !== undefined ? "#…" : ""}`;
  const url = () => new URL(path, window.location.origin).toString();

  async function copy() {
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(t.copyLinkPrompt, url());
    }
  }

  async function share() {
    if (!navigator.share) return copy();
    try {
      // 링크만 넘긴다. 문구를 같이 넘기면 공유 창의 "복사"가 문구+링크를 한꺼번에 복사한다.
      // 카톡·인스타는 링크 미리보기 제목("○○네 마을 주민 모집 중")이 따로 뜬다
      await navigator.share({ url: url() });
    } catch {
      // 공유 창을 닫은 경우
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="rounded-xl bg-[#F3EADF] px-3 py-2 text-xs break-all text-[#7A6250] select-all">
        {shown}
      </p>
      <div className="flex gap-2">
        {shareText && <Button onClick={share}>{t.share}</Button>}
        <Button variant="secondary" onClick={copy}>
          {copied ? t.copied : copyLabel}
        </Button>
      </div>
    </div>
  );
}
