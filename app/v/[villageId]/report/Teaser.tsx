"use client";

/**
 * 결제 전 맛보기 (담당: A). 서버가 지금 응답으로 계산한 일부만 받아서 보여 준다 (lib/report/aggregate.ts lockedTeaser·updateTeaser).
 * 가린 자리(흐린 글자)는 실제 답이 아니라 고정된 채움 글자다. 잠긴 답은 화면으로 오지 않는다.
 */
import { useEffect, useState } from "react";
import { LinkButton } from "@/app/_components/ui";
import { getReportTeaser } from "@/lib/data";
import { useLocale } from "@/lib/i18n/context";
import { formatPrice } from "@/lib/i18n/format";
import { keepWords } from "@/lib/i18n/messages/common";
import { reportText, teaserText } from "@/lib/i18n/messages/report";
import { choiceText, questionText } from "@/lib/report/labels";
import { REPORT_SECTION_HEADINGS } from "@/lib/report/sections";
import { ROLE } from "@/lib/survey/roles";
import type { ReportTeaser } from "@/lib/types";

type Locked = Extract<ReportTeaser, { kind: "locked" }>;
type Update = Extract<ReportTeaser, { kind: "update" }>;

/** 맛보기를 불러온다. 실패하거나 아직 없으면 null (맛보기 없이도 화면은 그대로 쓸 수 있다) */
export function useReportTeaser(
  villageId: string,
  ownerToken: string | null,
  enabled: boolean,
): ReportTeaser | null {
  const [teaser, setTeaser] = useState<ReportTeaser | null>(null);
  useEffect(() => {
    if (!enabled || !ownerToken) return;
    let cancelled = false;
    getReportTeaser(villageId, ownerToken).then(
      (t) => {
        if (!cancelled) setTeaser(t);
      },
      () => {},
    );
    return () => {
      cancelled = true;
    };
  }, [villageId, ownerToken, enabled]);
  return enabled ? teaser : null;
}

/** 잠긴 글자: 흐리게 그린 채움 글자 (읽어 주는 기기에는 "잠김"으로) */
function Hidden({ length = 8 }: { length?: number }) {
  const t = teaserText[useLocale()];
  return (
    <span className="inline-flex items-center gap-1 align-middle">
      <span
        aria-hidden
        className="select-none rounded bg-[#F3EADF] px-1 text-[#B39A85] blur-[3px]"
      >
        {t.hiddenFiller.slice(0, length)}
      </span>
      <span aria-label={t.locked}>🔒</span>
    </span>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-t-2 border-dashed border-[#EFE4D6] pt-4 first:border-t-0 first:pt-0">
      <p className="text-xs font-semibold text-[#C96A12]">{label}</p>
      {children}
    </div>
  );
}

/** 아직 안 연 리포트의 맛보기: 첫인상 1등은 공개, 지금 모습·응원 본문·갈린 답은 잠금 */
export function LockedTeaser({ teaser, ownerName }: { teaser: Locked; ownerName: string }) {
  const locale = useLocale();
  const t = teaserText[locale];
  const quote = reportText[locale].quote;
  const keep = keepWords(locale);
  const { impression } = teaser;
  return (
    <section
      aria-label={t.previewLabel}
      className="flex flex-col gap-4 rounded-3xl border-2 border-[#F5C48A] bg-[#FFF9F1] p-5"
    >
      <p className="text-sm font-bold text-[#5A3E2B]">{t.arrived(teaser.residentCount)}</p>

      {impression && (
        <Row label={t.impressionRow}>
          <p className={`text-sm text-[#7A6250] ${keep}`}>{questionText(ROLE.impression, ownerName, locale)}</p>
          <p className={`text-lg font-bold ${keep}`}>
            {quote(choiceText(ROLE.impression, impression.choiceId, ownerName, locale))}
          </p>
          <p className="text-sm text-[#7A6250]">{t.impressionCount(impression.answered, impression.count)}</p>
          <p className={`mt-2 text-sm font-semibold ${keep}`}>
            {t.butNow} <Hidden />
          </p>
        </Row>
      )}

      {teaser.cheerCount > 0 && (
        <Row label={t.cheerRow}>
          <p className="text-sm font-semibold">{t.cheersWaiting(teaser.cheerCount)}</p>
          <ul className="mt-1 flex flex-col gap-2">
            {teaser.cheerPreviews.map((preview, i) => (
              <li key={i} className={`rounded-2xl bg-white px-4 py-3 text-sm ${keep}`}>
                “{preview}
                <Hidden length={7} />”
              </li>
            ))}
          </ul>
        </Row>
      )}

      {teaser.mysteryQuestionId && (
        <Row label={t.splitRow}>
          <p className={`text-sm font-semibold ${keep}`}>
            {questionText(teaser.mysteryQuestionId, ownerName, locale)}
          </p>
          <p className="text-sm text-[#7A6250]">
            {t.splitParts[0]}
            <Hidden length={4} />
            {t.splitParts[1]}
            <Hidden length={4} />
            {t.splitParts[2]}
          </p>
        </Row>
      )}

      {teaser.agreedCount > 0 && (
        <p className={`text-sm text-[#7A6250] ${keep}`}>
          {t.agreedBefore}
          <b className="text-[#5A3E2B]">{t.agreedBold(teaser.agreedCount)}</b>
          {t.agreedAfter}
        </p>
      )}
    </section>
  );
}

/** 다시 받기 안내: 새 주민 수와, 1등 답이 바뀐 질문 (무엇으로 바뀌었는지는 잠금) */
export function UpdateTeaserBox({
  villageId,
  ownerName,
  newCount,
  teaser,
}: {
  villageId: string;
  ownerName: string;
  /** 마을 정보로 센 새 주민 수 (맛보기를 아직 못 받았을 때 쓴다) */
  newCount: number;
  teaser: Update | null;
}) {
  const locale = useLocale();
  const t = teaserText[locale];
  const keep = keepWords(locale);
  const shown = teaser?.changedQuestionIds.slice(0, 3) ?? [];
  const more = teaser ? teaser.changedCount - shown.length : 0;
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-[#FFF4E6] p-4">
      <p className={`text-sm font-semibold ${keep}`}>{t.newResidents(teaser?.newResidents ?? newCount)}</p>
      {teaser && teaser.changedCount > 0 && (
        <div className="flex flex-col gap-2">
          <p className={`text-sm ${keep}`}>
            {t.changedBefore}
            <b>{t.changedBold(teaser.changedCount)}</b>
            {t.changedAfter}
          </p>
          <ul className="flex flex-col gap-1.5">
            {shown.map((questionId) => (
              <li key={questionId} className={`rounded-xl bg-white px-3 py-2 text-sm ${keep}`}>
                {questionText(questionId, ownerName, locale)} <Hidden length={4} />
              </li>
            ))}
          </ul>
          {more > 0 && <p className="text-xs text-[#7A6250]">{t.more(more)}</p>}
        </div>
      )}
      {teaser && teaser.changedCount === 0 && (
        <p className={`text-sm text-[#7A6250] ${keep}`}>{t.sameTop}</p>
      )}
      {teaser && teaser.newCheers > 0 && (
        <p className={`text-sm ${keep}`}>{t.newCheers(teaser.newCheers)}</p>
      )}
      <LinkButton href={`/v/${villageId}/unlock`}>{t.getAgain(formatPrice(locale))}</LinkButton>
    </div>
  );
}

/**
 * 리포트 본문 미리 보기 (네이버 프리미엄 콘텐츠처럼): 장 제목은 보이고 본문은 흐리게, 아래로 갈수록 사라지며 결제 버튼.
 * 분량(장 수·통계·응원 수)은 실제 값이다
 */
export function ReportPreviewBlur({
  teaser,
  ownerName,
  villageId,
}: {
  teaser: Locked;
  ownerName: string;
  villageId: string;
}) {
  const locale = useLocale();
  const t = teaserText[locale];
  const r = reportText[locale];
  const keep = keepWords(locale);
  const sections = REPORT_SECTION_HEADINGS[locale];
  const { impression } = teaser;
  const volume = [
    t.volSections(sections.length),
    t.volStrengths,
    t.volStats(teaser.statsCount),
    t.volCheers(teaser.cheerCount),
    ...(teaser.sceneCount > 0 ? [t.volScenes(teaser.sceneCount)] : []),
    r.advice2027,
  ];
  return (
    <section
      aria-label={t.bodyPreviewLabel}
      className="relative overflow-hidden rounded-3xl border-2 border-[#EFE4D6] bg-white shadow-[0_3px_0_rgba(90,62,43,0.06)]"
    >
      <div className="flex flex-col gap-1 p-5 pb-0">
        <p className="text-xs font-semibold text-[#C96A12]">{t.blurKicker(ownerName, teaser.residentCount)}</p>
        <p className={`text-xl font-black ${keep}`}>
          {r.titleLabel} <Hidden length={6} />
        </p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {volume.map((v) => (
            <li key={v} className="rounded-full bg-[#FFF4E6] px-2.5 py-1 text-xs font-semibold text-[#A0560E]">
              {v}
            </li>
          ))}
        </ul>
      </div>

      {/* 5개 장 제목과 흐린 본문을 모두 깔아 분량을 보여 주고, 마지막 장에서 사라지게 한다 */}
      <div className="relative overflow-hidden px-5 pt-2 pb-48">
        {sections.map((heading, i) => (
          <div key={heading} className="mt-5">
            <h3 className={`text-lg font-bold ${keep}`}>
              {i + 1}. {heading}
            </h3>
            <div className={`mt-2 text-[15px] leading-7 ${keep} text-[#5A3E2B]`}>
              {i === 0 && impression && (
                <p>
                  {t.impressionLead(
                    choiceText(ROLE.impression, impression.choiceId, ownerName, locale),
                    impression.answered,
                    impression.count,
                  )}{" "}
                </p>
              )}
              <p aria-hidden className="select-none blur-[4px]">
                {t.filler[i]}
              </p>
            </div>
          </div>
        ))}

        {/* 아래로 갈수록 흐려지다 사라지는 막 + 결제 버튼 */}
        <div
          className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 px-5 pt-32 pb-5 text-center"
          style={{
            background:
              "linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.92) 38%, #fff 55%)",
          }}
        >
          <span aria-hidden className="text-2xl">
            🔒
          </span>
          <p className={`font-bold ${keep}`}>{t.continueLocked}</p>
          <p className={`text-sm text-[#7A6250] ${keep}`}>{t.oneTime}</p>
          <LinkButton href={`/v/${villageId}/unlock`} className="mt-2">
            {t.seeAll(formatPrice(locale))}
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
