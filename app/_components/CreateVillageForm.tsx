"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, createVillage } from "@/lib/data";
import { useLocale } from "@/lib/i18n/context";
import { commonText } from "@/lib/i18n/messages/common";
import { homeStartText } from "@/lib/i18n/messages/landing";
import { ownerPath, saveOwnerToken } from "@/lib/owner";
import { Button } from "./ui";

export function CreateVillageForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  // 마을 언어 = 지금 보고 있는 첫 화면 언어
  const locale = useLocale();
  const t = homeStartText[locale];
  const c = commonText[locale];
  const [error, setError] = useState<string | null>(null);
  /** 계정당 마을 하나: 이미 만든 마을이 있으면 그리로 가는 링크 */
  const [existingId, setExistingId] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !name.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const { village, ownerToken } = await createVillage(name, locale);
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
      <label className="text-left text-sm font-bold text-[#5A3E2B]" htmlFor="owner-name">
        {t.nameLabel}
      </label>
      <input
        id="owner-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={12}
        placeholder={t.namePlaceholder}
        autoComplete="off"
        className="h-13 rounded-2xl border-2 border-[#EFE4D6] bg-[#FFFCF7] px-4 text-base font-semibold outline-none placeholder:font-medium placeholder:text-[#B8A593] focus:border-[#F08A24]"
      />
      {name.trim() && (
        <p className="text-left text-sm text-[#8A7360]">
          {t.previewBefore}
          <b className="text-[#C96A12]">{c.villageOf(name.trim())}</b>
          {t.previewAfter}
        </p>
      )}
      {error && (
        <p role="alert" className="text-left text-sm text-red-600">
          {error}
          {existingId && (
            <>
              {" "}
              <Link href={`/v/${existingId}/owner`} className="font-semibold underline">
                {c.goToMyVillage}
              </Link>
            </>
          )}
        </p>
      )}
      <Button type="submit" disabled={busy || !name.trim()}>
        {busy ? t.creating : c.createMyVillage}
      </Button>
    </form>
  );
}
