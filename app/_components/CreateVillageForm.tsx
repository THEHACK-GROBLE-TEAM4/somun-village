"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, createVillage } from "@/lib/data";
import { ownerPath, saveOwnerToken } from "@/lib/owner";
import { Button } from "./ui";

export function CreateVillageForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** 계정당 마을 하나: 이미 만든 마을이 있으면 그리로 가는 링크 */
  const [existingId, setExistingId] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !name.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const { village, ownerToken } = await createVillage(name);
      saveOwnerToken(village.id, ownerToken);
      router.push(ownerPath(village.id, ownerToken));
    } catch (e) {
      setError((e as Error).message);
      const existing = e instanceof ApiError ? e.data?.villageId : null;
      setExistingId(typeof existing === "string" ? existing : null);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-3">
      <label className="text-left text-sm font-medium" htmlFor="owner-name">
        마을 주인 닉네임
      </label>
      <input
        id="owner-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={12}
        placeholder="예: 홍길동"
        autoComplete="off"
        className="h-12 rounded-2xl border border-stone-300 bg-white px-4 text-base outline-none focus:border-emerald-600"
      />
      {name.trim() && (
        <p className="text-left text-sm text-stone-600">
          「{name.trim()}네 마을」이 생겨요
        </p>
      )}
      {error && (
        <p role="alert" className="text-left text-sm text-red-600">
          {error}
          {existingId && (
            <>
              {" "}
              <Link href={`/v/${existingId}/owner`} className="font-semibold underline">
                내 마을로 가기
              </Link>
            </>
          )}
        </p>
      )}
      <Button type="submit" disabled={busy || !name.trim()}>
        {busy ? "마을 만드는 중…" : "내 마을 만들기"}
      </Button>
    </form>
  );
}
