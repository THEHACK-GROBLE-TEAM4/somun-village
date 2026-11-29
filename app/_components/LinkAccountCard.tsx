"use client";

import { useState } from "react";
import { linkVillage } from "@/lib/data";
import { useAuthUser } from "@/lib/firebase-client";
import { GoogleLoginButton } from "./GoogleLoginButton";
import { Button, Card } from "./ui";

/** 관리 링크로 들어온 마을을 구글 계정에 연결한다. 연결하면 다음부터 링크 없이 홈에서 들어온다 */
export function LinkAccountCard({
  villageId,
  ownerToken,
  onLinked,
}: {
  villageId: string;
  ownerToken: string;
  onLinked: () => void;
}) {
  const auth = useAuthUser();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (auth.status === "disabled" || auth.status === "loading") return null;

  async function link() {
    setBusy(true);
    setError(null);
    try {
      await linkVillage(villageId, ownerToken);
      onLinked();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <h2 className="font-semibold">내 계정에 연결</h2>
      <p className="mt-1 mb-3 text-sm text-[#7A6250] break-keep">
        구글 계정에 연결하면 다음부터 관리 링크 없이 첫 화면에서 로그인만 하면 들어올 수 있어요.
      </p>
      {auth.status === "in" ? (
        <Button onClick={link} disabled={busy}>
          {busy ? "연결하는 중…" : "이 마을을 내 계정에 연결"}
        </Button>
      ) : (
        <GoogleLoginButton label="구글로 로그인하고 연결" onSignedIn={link} />
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </Card>
  );
}
