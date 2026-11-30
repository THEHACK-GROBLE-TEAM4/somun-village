"use client";
/**
 * 특별 캐릭터 카드 (담당: B). 데이터는 A의 리포트(report.specialCharacter)를 그대로 받는다.
 * 능력치 카드처럼: 칭호 → 캐릭터 → 첫인상에서 지금 → 성격 온도 → 능력치(사람마다 두드러진 3개) → 기술(모두가 인정한 나, 알쏭달쏭한 나)
 *
 *   <SpecialCard special={withCardStats(report)} ownerName="세은" residentCount={7} version={1} />
 *   <SpecialCard ... locked />   // 결제 전 티저: 실루엣과 물음표
 *
 * 글은 화면 언어(useLocale)로 쓴다. 아래 도우미 함수(specialTitle, abilityRows)는 스토리 이미지에서도 쓰여서 locale 을 받는다.
 */
import { useLocale, useMessages } from "@/lib/i18n/context";
import type { Locale } from "@/lib/i18n/locale";
import { cardText } from "@/lib/i18n/messages/card";
import { keepWords } from "@/lib/i18n/messages/common";
import { choiceText, questionText } from "@/lib/report/labels";
import { ABILITY_LABELS, ABILITY_SHOWN, warmthLabel } from "@/lib/report/card";
import { optionLabel } from "@/lib/survey/questions";
import { ROLE } from "@/lib/survey/roles";
import type {
  Abilities,
  ChoiceId,
  ConsensusQuestion,
  ImpressionShift,
  MysteryQuestion,
  QuestionId,
  SpecialCharacter,
  TopChoice,
} from "@/lib/types";
import { Character } from "./Character";

/** 카드 머리말에 붙는 해 (연말 회고) */
export const CARD_YEAR = 2026;

export function choiceLabel(q: QuestionId, id: ChoiceId, locale: Locale = "ko") {
  return id ? optionLabel(q, id, locale) : "-";
}

/**
 * 칭호: Q15 올해 키워드 + Q17 너한테 어떤 사람 (예: "갓생 비타민").
 * 키워드가 뒷말에 이미 들어 있으면 뒷말만 쓴다.
 * 리포트 분석 본문이 있으면 그 칭호(title prop)를 대신 쓴다.
 */
export function specialTitle(sc: Pick<SpecialCharacter, "keyword" | "award">, locale: Locale = "ko") {
  const keyword = sc.keyword ? optionLabel(ROLE.keyword, sc.keyword, locale) : "";
  const award = sc.award ? optionLabel(ROLE.award, sc.award, locale) : "";
  if (keyword && award && award.includes(keyword)) return award;
  return [keyword, award].filter(Boolean).join(" ");
}

/**
 * 능력치 막대 줄: 그 사람이 두드러진 능력치 3개 (성격 온도는 따로 온도계로 그린다).
 * 결제 전(abilities 없음)에는 이름도 숨긴 "???" 3줄
 */
export function abilityRows(
  abilities: Abilities | null,
  locale: Locale = "ko",
): { label: string; value: number | null }[] {
  if (!abilities) return Array.from({ length: ABILITY_SHOWN }, () => ({ label: "???", value: null }));
  return abilities.top.map((a) => ({ label: ABILITY_LABELS[locale][a.key], value: a.score }));
}

/** 눈송이 (24×24 안에 그린다. HTML·스토리 SVG 둘 다 쓴다) */
export function SnowGlyph({ color = "#5AA9E6" }: { color?: string }) {
  const arms = [0, 60, 120];
  return (
    <g stroke={color} strokeWidth={2} strokeLinecap="round" fill="none">
      {arms.map((deg) => (
        <g key={deg} transform={`rotate(${deg} 12 12)`}>
          <path d="M12 2v20" />
          <path d="M9 4.5l3 2.5 3-2.5M9 19.5l3-2.5 3 2.5" />
        </g>
      ))}
    </g>
  );
}

/** 해 (24×24) */
export function SunGlyph({ color = "#F08A24" }: { color?: string }) {
  return (
    <g>
      <circle cx={12} cy={12} r={5} fill={color} />
      <g stroke={color} strokeWidth={2} strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <path key={deg} d="M12 2.5v2.5" transform={`rotate(${deg} 12 12)`} />
        ))}
      </g>
    </g>
  );
}

function Glyph({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

/** 칸 제목 */
function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-extrabold tracking-wide text-[#C96A12]">{children}</p>;
}

/** "3명 중 2명" 비율 막대 */
function ShareBar({ count, answered }: { count: number; answered: number }) {
  const t = useMessages(cardText);
  return (
    <div className="mt-1 flex items-center gap-1.5 text-[10px] text-[#8A7360]">
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EFE4D6]">
        <span
          className="block h-full rounded-full bg-[#F5A04A]"
          style={{ width: `${answered > 0 ? Math.round((count / answered) * 100) : 0}%` }}
        />
      </span>
      <span className="shrink-0 tabular-nums">{t.ratio(answered, count)}</span>
    </div>
  );
}

function ImpressionBox({
  label,
  pick,
  questionId,
  ownerName,
}: {
  label: string;
  pick: TopChoice | null;
  questionId: QuestionId;
  ownerName: string;
}) {
  const locale = useLocale();
  return (
    <div className="flex min-w-0 flex-1 flex-col rounded-2xl bg-white px-2.5 py-2">
      <p className="text-[10px] font-bold text-[#8A7360]">{label}</p>
      <p className={`mt-0.5 flex-1 text-[13px] leading-snug font-bold ${keepWords(locale)} text-[#4A3222]`}>
        {pick ? choiceText(questionId, pick.choiceId, ownerName, locale) : "—"}
      </p>
      {pick && <ShareBar count={pick.count} answered={pick.answered} />}
    </div>
  );
}

/** 첫인상 → 지금 */
function ImpressionRow({ shift, ownerName }: { shift: ImpressionShift; ownerName: string }) {
  const t = useMessages(cardText);
  return (
    <section className="flex flex-col gap-1.5">
      <Label>{t.impressionTitle}</Label>
      <div className="flex items-stretch gap-1.5">
        <ImpressionBox label={t.before} pick={shift.before} questionId={ROLE.impression} ownerName={ownerName} />
        <span className="self-center text-lg font-black text-[#F08A24]" aria-hidden>
          →
        </span>
        <ImpressionBox label={t.after} pick={shift.after} questionId={ROLE.now} ownerName={ownerName} />
      </div>
    </section>
  );
}

/** 성격 온도계: 왼쪽 눈송이(차가움) ~ 오른쪽 해(따뜻함), 어느 쪽에 가까운지 점으로 */
function Thermometer({ warmth }: { warmth: number | null }) {
  const locale = useLocale();
  const t = cardText[locale];
  const pct = warmth === null ? 50 : Math.min(100, Math.max(0, warmth));
  return (
    <section className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <Label>{t.warmthTitle}</Label>
        <p className="text-xs font-extrabold text-[#4A3222]">
          {warmth === null ? "??°" : `${warmth}° · ${warmthLabel(warmth, locale)}`}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Glyph label={t.cold}>
          <SnowGlyph />
        </Glyph>
        <div className="relative h-3 flex-1 rounded-full bg-gradient-to-r from-[#BFE0FA] via-[#FFE7B8] to-[#F08A24]">
          {warmth !== null && (
            <span
              className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-[#C96A12] shadow"
              style={{ left: `${pct}%` }}
            />
          )}
        </div>
        <Glyph label={t.warm}>
          <SunGlyph />
        </Glyph>
      </div>
    </section>
  );
}

/** 능력치: 그 사람이 두드러진 3개 */
function AbilityBars({ abilities }: { abilities: Abilities | null }) {
  const locale = useLocale();
  const rows = abilityRows(abilities, locale);
  if (rows.length === 0) return null;
  return (
    <section className="flex flex-col gap-1.5">
      <Label>{cardText[locale].abilitiesTitle}</Label>
      <dl className="flex flex-col gap-1.5">
        {rows.map(({ label, value }, i) => {
          return (
            <div key={i} className="flex items-center gap-2">
              {/* 영어·일본어 능력치 이름(Leadership, 不思議ちゃん度)은 길어서 칸을 넓힌다 */}
              <dt
                className={`shrink-0 text-xs font-bold text-[#5A3E2B] ${
                  locale === "ko" ? "w-12" : "w-[5.5rem] leading-tight"
                }`}
              >
                {label}
              </dt>
              <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#EFE4D6]">
                <span
                  className="block h-full rounded-full bg-gradient-to-r from-[#F5A04A] to-[#F08A24]"
                  style={{ width: `${value ?? 0}%` }}
                />
              </span>
              <dd className="w-8 shrink-0 text-right text-sm font-black tabular-nums text-[#4A3222]">
                {value ?? "??"}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

/** 기술 칸 한 줄 */
function Move({
  name,
  question,
  answer,
  power,
}: {
  name: string;
  question: string;
  answer: string;
  power?: string;
}) {
  const locale = useLocale();
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-extrabold text-[#C96A12]">{name}</p>
        {power && <p className="shrink-0 text-xs font-black tabular-nums text-[#4A3222]">{power}</p>}
      </div>
      <p className={`text-[11px] leading-snug ${keepWords(locale)} text-[#8A7360]`}>{question}</p>
      <p className={`text-sm leading-snug font-bold ${keepWords(locale)} text-[#4A3222]`}>{answer}</p>
    </div>
  );
}

/** 기술: 모두가 인정한 나(전원이 같으면 만장일치) / 알쏭달쏭한 나 */
function Moves({
  consensus,
  mystery,
  ownerName,
}: {
  consensus: ConsensusQuestion | null;
  mystery: MysteryQuestion | null;
  ownerName: string;
}) {
  const locale = useLocale();
  const t = cardText[locale];
  if (!consensus && !mystery) return null;
  return (
    <section className="flex flex-col gap-2 rounded-2xl bg-white p-3">
      {consensus && (
        <Move
          name={consensus.count === consensus.answered ? t.unanimous : t.consensus}
          question={questionText(consensus.questionId, ownerName, locale)}
          answer={choiceText(consensus.questionId, consensus.choiceId, ownerName, locale)}
          power={`${consensus.count}/${consensus.answered}`}
        />
      )}
      {consensus && mystery && <hr className="border-[#EFE4D6]" />}
      {mystery && (
        <Move
          name={t.mystery}
          question={questionText(mystery.questionId, ownerName, locale)}
          answer={mystery.top
            .map((top) => `${choiceText(mystery.questionId, top.choiceId, ownerName, locale)} ${top.count}`)
            .join(" · ")}
        />
      )}
    </section>
  );
}

export function SpecialCard({
  special,
  ownerName,
  residentCount,
  version = 1,
  locked = false,
  title,
}: {
  /** 예전 리포트는 lib/report/card.ts 의 withCardStats(report)로 빈 칸을 채워서 넘긴다 */
  special?: SpecialCharacter | null;
  ownerName: string;
  residentCount: number;
  version?: number;
  locked?: boolean;
  /** 리포트 분석 본문의 칭호. 없으면 키워드+어떤 사람 조합 */
  title?: string | null;
}) {
  const locale = useLocale();
  const t = cardText[locale];
  const sc = locked ? null : (special ?? null);
  const agreed = sc?.agreedCount ?? 0;

  return (
    <article
      className={`w-full rounded-[28px] p-1.5 ${
        sc
          ? "bg-gradient-to-br from-[#FFD98A] via-[#F5A04A] to-[#F08A24] shadow-[0_5px_0_#C96A12]"
          : "bg-gradient-to-br from-[#EFE4D6] to-[#E3D6C5] shadow-[0_5px_0_#B8ADA0]"
      }`}
    >
      <div className="flex flex-col gap-3 rounded-[23px] bg-[#FFF8EC] p-3.5">
        {/* 머리말: 연말 회고 + 찰떡 문항 수 (0이거나 예전 리포트면 숨김) */}
        <header className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#8A7360]">
              {t.yearHeader(CARD_YEAR, ownerName)}
            </p>
            <h3 className={`mt-0.5 text-[22px] leading-tight font-black ${keepWords(locale)} text-[#4A3222]`}>
              {sc ? title || specialTitle(sc, locale) || t.defaultTitle : "???"}
            </h3>
          </div>
          {agreed > 0 && (
            <span className="shrink-0 rounded-full bg-[#F08A24] px-2.5 py-1 text-xs font-extrabold text-white">
              {t.agreed(agreed)}
            </span>
          )}
        </header>

        {/* 캐릭터 창 */}
        <div
          className={`relative flex justify-center overflow-hidden rounded-2xl border-2 pt-3 ${
            sc
              ? "border-[#F5C98A] bg-[radial-gradient(circle_at_50%_40%,#FFFFFF_0%,#FFF1D6_55%,#FFD9A8_100%)]"
              : "border-[#E3D6C5] bg-[#F3EADF]"
          }`}
        >
          {sc ? (
            <Character parts={sc.parts} size={170} crown title={t.characterAlt(ownerName)} />
          ) : (
            <div className="relative">
              <Character parts={LOCKED_PARTS} size={170} silhouette locale={locale} />
              <span className="absolute inset-0 flex items-center justify-center pt-10 text-6xl font-black text-white/90">
                ?
              </span>
            </div>
          )}
          <span className="absolute right-2 bottom-2 rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-bold text-[#8A7360]">
            {t.versionBadge(version, residentCount)}
          </span>
        </div>

        {sc ? (
          <>
            {sc.impression && <ImpressionRow shift={sc.impression} ownerName={ownerName} />}
            <Thermometer warmth={sc.abilities?.warmth ?? null} />
            {sc.abilities && <AbilityBars abilities={sc.abilities} />}
            <Moves consensus={sc.consensus ?? null} mystery={sc.mystery ?? null} ownerName={ownerName} />
          </>
        ) : (
          <>
            <Thermometer warmth={null} />
            <AbilityBars abilities={null} />
            <p className={`text-center text-xs text-[#8A7360] ${keepWords(locale)}`}>
              {t.lockedHint(residentCount)}
            </p>
          </>
        )}

        <p className="text-center text-[10px] font-bold text-[#8A7360]">
          {t.footer(residentCount, ownerName)}
        </p>
      </div>
    </article>
  );
}

/** 잠금 티저용 실루엣 (생김새를 미리 알려 주지 않도록 고정 모양) */
const LOCKED_PARTS = {
  body: "none",
  eyes: "none",
  mouth: "none",
  item: "none",
  acc: "none",
  icon: "none",
};
