// 랜딩 본문 (담당: A) — 서비스 소개, 마을 생성. 경로별 언어: app/page.tsx(ko), app/en, app/ja
import { Character } from "@/components/character/Character";
import type { Parts } from "@/lib/types";
import { formatPrice } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locale";
import { LOGO, villageImage, WINTER } from "@/lib/season";
import { Snowfall } from "@/components/village/Snowfall";
import { keepWords } from "@/lib/i18n/messages/common";
import { landingText } from "@/lib/i18n/messages/landing";
import { villageText } from "@/lib/i18n/messages/village";
import { HomeStart } from "./HomeStart";

import "../landing.css";

/** 첫 화면 마을에 서 있는 예시 주민 */
const HERO: { parts: Parts; x: number; y: number; size: number; delay: number }[] = [
  { parts: { body: "cat", eyes: "chic", mouth: "cat", item: "mirror", acc: "heartpin", icon: "heart" }, x: 15, y: 86, size: 28, delay: 0 },
  { parts: { body: "dog", eyes: "bright", mouth: "open", item: "mic", acc: "flag", icon: "popper" }, x: 38, y: 90, size: 31, delay: 0.25 },
  { parts: { body: "rabbit", eyes: "gentle", mouth: "smile", item: "coffee", acc: "nightcap", icon: "bulb" }, x: 62, y: 90, size: 31, delay: 0.5 },
  { parts: { body: "bear", eyes: "quirky", mouth: "wavy", item: "donut", acc: "helmet", icon: "bolt" }, x: 85, y: 86, size: 28, delay: 0.75 },
];

const STEP_CHARACTER: Parts = { body: "trex", eyes: "smart", mouth: "smile", item: "dumbbell", acc: "none", icon: "none" };

/** 진행 단계 그림. 제목·설명은 landingText.steps (같은 순서) */
const STEP_ART: React.ReactNode[] = [
  // eslint-disable-next-line @next/next/no-img-element
  <img key="house" src={villageImage("house_2")} alt="" className="w-[88%]" />,
  <Character key="dog" parts={{ ...STEP_CHARACTER, body: "dog", item: "mic" }} size={86} silhouette className="max-w-none translate-y-[10%]" />,
  <Character key="trex" parts={STEP_CHARACTER} size={86} className="max-w-none translate-y-[10%]" />,
  // eslint-disable-next-line @next/next/no-img-element
  <img key="mayor" src={villageImage("mayor_done")} alt="" className="w-[96%]" />,
];

export function Landing({ locale }: { locale: Locale }) {
  const t = landingText[locale];
  const keep = keepWords(locale);
  return (
    <main className="flex flex-1 flex-col">

      {/* 첫 화면: 제목 + 마을 그림 */}
      <section className={`lp-hero relative overflow-hidden ${WINTER ? "lp-winter" : ""}`}>
        <Snowfall count={44} />
        <div className="relative z-10 flex flex-col items-center px-5 pt-7 text-center">
          <h1 className="w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO.src} alt={villageText[locale].logoAlt} width={LOGO.width} height={LOGO.height} className="lp-logo mx-auto h-auto w-[92%]" />
            <span className="mt-2 block text-[19px] font-extrabold tracking-tight text-[#4A3222]">
              {t.heroTitle.join(" ")}
            </span>
          </h1>
          <p className={`mt-1.5 text-[15px] text-[#7A5A3E] ${keep}`}>
            {t.heroSub[0]}
            <br />
            {t.heroSub[1]}
          </p>
        </div>

        <div className="lp-scene relative mt-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={villageImage("ground", "webp")} alt="" className="lp-ground" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={villageImage("mayor_done")} alt="" className="lp-mayor" />
          {HERO.map((c, i) => (
            <div
              key={i}
              className="lp-char"
              style={{ left: `${c.x}%`, top: `${c.y}%`, width: `${c.size}%`, animationDelay: `${c.delay}s`, zIndex: 10 + c.y }}
            >
              <Character parts={c.parts} size={120} className="h-auto w-full" />
            </div>
          ))}
          <span className="lp-bubble" style={{ left: "38%", top: "47%" }}>
            {t.bubble}
          </span>
        </div>
      </section>

      {/* 시작 카드: 로그인 / 마을 만들기 / 내 마을 가기 */}
      <section className="relative z-20 -mt-8 px-4">
        <div className="rounded-[28px] bg-white p-5 shadow-[0_10px_30px_-12px_rgba(90,62,43,0.35)]">
          <HomeStart />
        </div>
      </section>

      {/* 이렇게 진행돼요 */}
      <section className="px-5 pt-10">
        <h2 className="text-lg font-extrabold text-[#4A3222]">{t.stepsTitle}</h2>
        <ol className="lp-steps mt-4 flex flex-col gap-3">
          {t.steps.map((s, i) => (
            <li key={s.title} className="relative flex items-center gap-4 rounded-3xl bg-white p-3 pr-4">
              <div className="relative flex size-[72px] shrink-0 items-end justify-center overflow-hidden rounded-2xl bg-[#EEF6E4]">
                {STEP_ART[i]}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold text-[#E07B12]">STEP {i + 1}</p>
                <p className="font-extrabold text-[#4A3222]">{s.title}</p>
                <p className={`mt-0.5 text-[13px] leading-snug text-[#8A7360] ${keep}`}>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <footer className={`flex flex-col items-center gap-1 px-6 pt-8 pb-12 text-center text-xs text-[#A08C79] ${keep}`}>
        <p>{t.footerPrice(formatPrice(locale))}</p>
        <p>{t.footerPrivacy}</p>
      </footer>
    </main>
  );
}
