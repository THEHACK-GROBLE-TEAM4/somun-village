"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { CenterMessage, LinkButton } from "@/app/_components/ui";
import { refreshVillage } from "@/lib/data";
import { LocaleProvider } from "@/lib/i18n/context";
import { HOME_PATH, pickLocale, type Locale } from "@/lib/i18n/locale";
import { paidText } from "@/lib/i18n/messages/unlock";
import { readLastCheckout } from "@/lib/owner";

/** 결제 반영(웹훅)을 기다리는 간격과 최대 시간 */
const POLL_MS = 2000;
const WAIT_MS = 60_000;

type State =
  | { status: "checking" }
  | { status: "unknown" }
  | { status: "slow"; villageId: string };

const noSubscribe = () => () => {};

/**
 * 이 화면의 언어. 마을 밖(그로블이 돌려보내는 주소)이라 결제할 때 남긴 언어를 쓰고,
 * 없으면 브라우저 언어. 서버에서 그릴 때는 모르므로 null
 */
function usePaidLocale(): Locale | null {
  return useSyncExternalStore(
    noSubscribe,
    () => readLastCheckout()?.locale ?? pickLocale(navigator.languages ?? []),
    () => null,
  );
}

/**
 * 그로블 결제를 마치고 돌아오는 곳. 결제창으로 떠나기 전에 남긴 마을로 리포트를 연다.
 * 웹훅이 아직 반영되지 않았으면 잠깐 기다렸다가 넘어간다.
 */
export function PaidRedirect() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "checking" });
  const locale = usePaidLocale();

  // 탭 제목도 화면 언어로 (페이지 메타데이터는 한국어 고정)
  useEffect(() => {
    if (locale) document.title = paidText[locale].pageTitle;
  }, [locale]);

  useEffect(() => {
    const last = readLastCheckout();
    if (!last) {
      // 렌더가 끝난 뒤 바꿔야 해서 다음 틱으로 미룬다
      const timer = setTimeout(() => setState({ status: "unknown" }), 0);
      return () => clearTimeout(timer);
    }

    const { villageId, fromVersion } = last;
    let stopped = false;
    const started = Date.now();
    const check = async () => {
      if (stopped) return;
      try {
        const village = await refreshVillage(villageId);
        if (stopped) return;
        // 결제 전보다 버전이 올라가면 반영된 것 (첫 리포트 0→1, 재분석 1→2 …)
        if (village && village.reportVersion > fromVersion) {
          stopped = true;
          router.replace(`/v/${villageId}/report`);
          return;
        }
      } catch {
        // 잠깐 연결이 끊긴 것: 다음 확인 때 다시 본다
      }
      if (Date.now() - started > WAIT_MS) {
        stopped = true;
        setState({ status: "slow", villageId });
        return;
      }
      setTimeout(check, POLL_MS);
    };
    void check();
    return () => {
      stopped = true;
    };
  }, [router]);

  // 언어를 알기 전(서버 렌더·첫 그리기)에는 빈 화면
  if (!locale) return <CenterMessage>{null}</CenterMessage>;
  const t = paidText[locale];

  let body: React.ReactNode;
  if (state.status === "unknown") {
    body = (
      <CenterMessage action={<LinkButton href={HOME_PATH[locale]}>{t.home}</LinkButton>}>
        {t.thanks}
        <br />
        {t.thanksHint}
      </CenterMessage>
    );
  } else if (state.status === "slow") {
    body = (
      <CenterMessage
        action={<LinkButton href={`/v/${state.villageId}/unlock`}>{t.toUnlock}</LinkButton>}
      >
        {t.slow}
        <br />
        {t.slowHint}
      </CenterMessage>
    );
  } else {
    body = (
      <CenterMessage>
        {t.checking}
        <br />
        {t.checkingHint}
      </CenterMessage>
    );
  }
  return <LocaleProvider locale={locale}>{body}</LocaleProvider>;
}
