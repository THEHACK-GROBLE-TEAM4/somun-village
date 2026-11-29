"use client";

import { useState } from "react";
import { inAppBrowser, kakaoOpenExternalUrl, signInWithGoogle } from "@/lib/firebase-client";
import { Button } from "./ui";

/** 팝업을 닫았을 때처럼 사용자에게 알릴 필요 없는 실패 */
const QUIET_ERRORS = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];

/**
 * 구글 로그인 버튼. 앱 안 브라우저(카카오톡 등)에서는 구글이 로그인을 막으므로
 * 버튼 대신 바깥 브라우저로 여는 방법을 안내한다.
 */
export function GoogleLoginButton({
  label = "구글로 로그인",
  onSignedIn,
}: {
  label?: string;
  onSignedIn?: () => void | Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inApp] = useState(inAppBrowser);
  const [copied, setCopied] = useState(false);

  if (inApp) {
    return (
      <div className="flex flex-col gap-2 rounded-2xl bg-[#FFF4E6] p-4 text-sm break-keep">
        <p className="font-semibold">앱 안 브라우저에서는 구글 로그인이 안 돼요</p>
        <p className="text-[#7A6250]">
          {inApp === "kakao"
            ? "아래 버튼으로 바깥 브라우저에서 열어 주세요."
            : "오른쪽 위 메뉴에서 ‘다른 브라우저로 열기’를 누르거나, 주소를 복사해 크롬·사파리에 붙여 넣어 주세요."}
        </p>
        {inApp === "kakao" ? (
          <a
            href={kakaoOpenExternalUrl()}
            className="flex h-11 items-center justify-center rounded-2xl bg-[#3A2718] font-semibold text-white"
          >
            브라우저로 열기
          </a>
        ) : (
          <Button
            variant="secondary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(window.location.href);
                setCopied(true);
              } catch {
                window.prompt("이 주소를 복사해 주세요", window.location.href);
              }
            }}
          >
            {copied ? "주소를 복사했어요" : "주소 복사하기"}
          </Button>
        )}
      </div>
    );
  }

  async function login() {
    setBusy(true);
    setError(null);
    try {
      await signInWithGoogle();
      await onSignedIn?.();
    } catch (e) {
      const code = (e as { code?: string }).code ?? "";
      if (!QUIET_ERRORS.includes(code)) {
        setError(
          code === "auth/popup-blocked"
            ? "팝업이 막혔어요. 팝업을 허용한 뒤 다시 눌러 주세요."
            : "로그인하지 못했어요. 다시 시도해 주세요.",
        );
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button variant="secondary" onClick={login} disabled={busy} className="h-14 border-[#E3D6C5] text-[17px]">
        <GoogleMark />
        {busy ? "로그인하는 중…" : label}
      </Button>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

/** 구글 G 마크 */
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" width={20} height={20} aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
