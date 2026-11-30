// 랜딩 본문 (담당: A) — 서비스 소개, 마을 생성. 경로별 언어: app/page.tsx(ko), app/en, app/ja
import { Character } from "@/components/character/Character";
import { MIN_RESIDENTS_FOR_REPORT, PRICE_BASIC_REPORT } from "@/lib/constants";
import type { Parts } from "@/lib/types";
import type { Locale } from "@/lib/i18n/locale";
import { HomeStart } from "./HomeStart";
import { LanguageSwitcher } from "./LanguageSwitcher";
import "../landing.css";

/** 첫 화면 마을에 서 있는 예시 주민 */
const HERO: { parts: Parts; x: number; y: number; size: number; delay: number }[] = [
  { parts: { body: "cat", eyes: "chic", mouth: "cat", item: "mirror", acc: "heartpin", icon: "heart" }, x: 15, y: 86, size: 28, delay: 0 },
  { parts: { body: "dog", eyes: "bright", mouth: "open", item: "mic", acc: "flag", icon: "popper" }, x: 38, y: 90, size: 31, delay: 0.25 },
  { parts: { body: "rabbit", eyes: "gentle", mouth: "smile", item: "coffee", acc: "nightcap", icon: "bulb" }, x: 62, y: 90, size: 31, delay: 0.5 },
  { parts: { body: "bear", eyes: "quirky", mouth: "wavy", item: "donut", acc: "helmet", icon: "bolt" }, x: 85, y: 86, size: 28, delay: 0.75 },
];

const STEP_CHARACTER: Parts = { body: "trex", eyes: "smart", mouth: "smile", item: "dumbbell", acc: "none", icon: "none" };

const STEPS: { title: string; body: string; art: React.ReactNode }[] = [
  {
    title: "내 마을 만들기",
    body: "구글로 로그인하고 닉네임만 넣으면 끝. 계정 하나에 마을 하나예요.",
    // eslint-disable-next-line @next/next/no-img-element
    art: <img src="/village/house_2.png" alt="" className="w-[88%]" />,
  },
  {
    title: "친구에게 링크 보내기",
    body: "친구가 20개 질문에 답하면, 친구 눈에 비친 내가 캐릭터로 그려져요.",
    art: <Character parts={{ ...STEP_CHARACTER, body: "dog", item: "mic" }} size={86} silhouette className="max-w-none translate-y-[10%]" />,
  },
  {
    title: "캐릭터가 입주",
    body: "친구가 그린 내 캐릭터가 마을에 이사 와서 산책하고 말을 걸어요.",
    art: <Character parts={STEP_CHARACTER} size={86} className="max-w-none translate-y-[10%]" />,
  },
  {
    title: `${MIN_RESIDENTS_FOR_REPORT}명이 모이면 이장님 등장`,
    body: "친구들 답을 모아 만든 특별 캐릭터와 ‘친구들이 본 진짜 나’ 리포트를 열 수 있어요.",
    // eslint-disable-next-line @next/next/no-img-element
    art: <img src="/village/mayor_done.png" alt="" className="w-[96%]" />,
  },
];

export function Landing({ locale }: { locale: Locale }) {
  return (
    <main className="flex flex-1 flex-col">
      <div className="flex justify-end px-4 pt-3">
        <LanguageSwitcher current={locale} />
      </div>
      {/* 첫 화면: 제목 + 마을 그림 */}
      <section className="lp-hero relative overflow-hidden">
        <div className="relative z-10 flex flex-col items-center px-6 pt-10 text-center">
          <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-[#C96A12] shadow-[0_1px_0_rgba(90,62,43,0.08)]">
            🏡 주민 모집 중
          </span>
          <h1 className="mt-3 text-[34px] leading-[1.15] font-black tracking-tight text-[#4A3222]">
            친구가 그린
            <br />
            나의 마을
          </h1>
          <p className="mt-3 text-[15px] text-[#7A5A3E] break-keep">
            친구들 눈에 나는 어떤 캐릭터일까?
            <br />
            링크 하나로 친구들이 내 마을을 채워 줘요.
          </p>
        </div>

        <div className="lp-scene relative mt-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/village/ground.webp" alt="" className="lp-ground" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/village/mayor_done.png" alt="" className="lp-mayor" />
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
            우리 마을 놀러 와!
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
        <h2 className="text-lg font-extrabold text-[#4A3222]">이렇게 진행돼요</h2>
        <ol className="lp-steps mt-4 flex flex-col gap-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative flex items-center gap-4 rounded-3xl bg-white p-3 pr-4">
              <div className="relative flex size-[72px] shrink-0 items-end justify-center overflow-hidden rounded-2xl bg-[#EEF6E4]">
                {s.art}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold text-[#E07B12]">STEP {i + 1}</p>
                <p className="font-extrabold text-[#4A3222]">{s.title}</p>
                <p className="mt-0.5 text-[13px] leading-snug text-[#8A7360] break-keep">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <footer className="flex flex-col items-center gap-1 px-6 pt-8 pb-12 text-center text-xs text-[#A08C79] break-keep">
        <p>친구 설문과 마을은 무료 · 리포트와 특별 캐릭터는 {PRICE_BASIC_REPORT.toLocaleString()}원</p>
        <p>친구들의 답은 마을 주인만 볼 수 있어요.</p>
      </footer>
    </main>
  );
}
