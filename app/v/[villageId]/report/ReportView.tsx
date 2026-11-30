"use client";

import { Button, Card, LinkButton } from "@/app/_components/ui";
import { SpecialCard } from "@/components/character/SpecialCard";
import { SaveSpecialStoryButton } from "@/components/share/StoryButtons";
import { withCardStats } from "@/lib/report/card";
import { choiceText, fallbackTitle, questionText } from "@/lib/report/labels";
import { useLocale } from "@/lib/i18n/context";
import type { Locale } from "@/lib/i18n/locale";
import { keepWords } from "@/lib/i18n/messages/common";
import { reportText } from "@/lib/i18n/messages/report";
import { REPORT_SECTION_HEADINGS } from "@/lib/report/sections";
import { ROLE } from "@/lib/survey/roles";
import type { ChoiceId, QuestionId, Report, SplitQuestion } from "@/lib/types";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      {children}
    </Card>
  );
}

function Paragraphs({ text }: { text: string }) {
  const keep = keepWords(useLocale());
  return (
    <div className={`flex flex-col gap-3 text-[15px] leading-7 ${keep} text-[#4A3222]`}>
      {text
        .split(/\n+/)
        .filter((p) => p.trim())
        .map((p, i) => (
          <p key={i}>{p}</p>
        ))}
    </div>
  );
}

function Bar({ label, value, max, hint }: { label: string; value: number; max: number; hint: string }) {
  const keep = keepWords(useLocale());
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between gap-2 text-sm">
        <span className={keep}>{label}</span>
        <span className="shrink-0 text-[#8A7360]">{hint}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[#F3EADF]">
        <div
          className="h-full rounded-full bg-[#F5A04A]"
          style={{ width: `${max > 0 ? (value / max) * 100 : 0}%` }}
        />
      </div>
    </div>
  );
}

function splitLine(s: SplitQuestion, name: string, locale: Locale) {
  const t = reportText[locale];
  return s.top
    .map((top) => `${t.quote(choiceText(s.questionId, top.choiceId, name, locale))} ${t.people(top.count)}`)
    .join(" · ");
}

/** 다시 받은 리포트(v2~): 지난 버전 이후 1등 답이 바뀐 질문 */
function ChangesSection({ report, ownerName }: { report: Report; ownerName: string }) {
  const locale = useLocale();
  const t = reportText[locale];
  const keep = keepWords(locale);
  const changes = report.changes;
  if (report.version < 2 || !changes) return null;
  return (
    <Section title={t.changesTitle(report.version - 1)}>
      {changes.length === 0 ? (
        <p className={`text-sm text-[#7A6250] ${keep}`}>{t.noChanges}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {changes.map((c) => (
            <li key={c.questionId} className="flex flex-col gap-1 rounded-2xl bg-[#FFF4E6] px-4 py-3">
              <p className={`text-sm text-[#7A6250] ${keep}`}>{questionText(c.questionId, ownerName, locale)}</p>
              <p className={`text-[15px] font-semibold ${keep}`}>
                {c.before ? t.quote(choiceText(c.questionId, c.before, ownerName, locale)) : t.noAnswer} →{" "}
                {t.quote(choiceText(c.questionId, c.after, ownerName, locale))}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

/** 분석 본문이 없을 때(실패·LLM 없음) 집계만으로 보여 주는 기본 리포트 */
function FallbackBody({ report, ownerName }: { report: Report; ownerName: string }) {
  const locale = useLocale();
  const t = reportText[locale];
  const headings = REPORT_SECTION_HEADINGS[locale];
  const label = (questionId: QuestionId, choiceId: ChoiceId) => choiceText(questionId, choiceId, undefined, locale);
  const sc = report.specialCharacter;
  return (
    <>
      <Section title={headings[0]}>
        <p className="leading-7">
          {t.fallbackImpression(
            label(ROLE.impression, report.firstImpression.before),
            label(ROLE.now, report.firstImpression.after),
          )}
        </p>
      </Section>
      {report.splitQuestions.length > 0 && (
        <Section title={headings[3]}>
          <ul className="flex flex-col gap-3 text-sm">
            {report.splitQuestions.map((s) => (
              <li key={s.questionId}>
                <p className="font-medium">{questionText(s.questionId, ownerName, locale)}</p>
                <p className="text-[#7A6250]">{splitLine(s, ownerName, locale)}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Section title={headings[4]}>
        <p className="leading-7">
          {t.fallbackYear(
            label(ROLE.keyword, sc.keyword),
            label(ROLE.channel, sc.genre),
            label(ROLE.catchphrase, sc.catchphrase),
          )}
        </p>
      </Section>
      <Section title={t.advice2027}>
        <p className="leading-7">{t.fallbackAdvice(ownerName, label(ROLE.wish2027, sc.keyword2027))}</p>
      </Section>
    </>
  );
}

export function ReportView({
  report,
  ownerName,
  villageId,
  onRetry,
  retrying = false,
  top,
}: {
  report: Report;
  ownerName: string;
  villageId: string;
  /** 분석이 실패했을 때 다시 쓰기 */
  onRetry?: () => void;
  retrying?: boolean;
  /** 머리말 아래에 넣을 것 (버전 목록, 다시 받기 안내) */
  top?: React.ReactNode;
}) {
  const locale = useLocale();
  const t = reportText[locale];
  const keep = keepWords(locale);
  const sc = report.specialCharacter;
  const card = withCardStats(report);
  const analysis = report.analysisStatus === "ready" ? report.analysis : null;
  const statEntries = Object.entries(report.stats) as [QuestionId, Record<string, number>][];

  return (
    <main className="flex flex-1 flex-col gap-4 p-6">
      <header className="pt-4">
        <p className="text-sm font-semibold text-[#C96A12]">
          {t.viewKicker(ownerName, report.version)}
        </p>
        <h1 className="text-2xl font-bold">{t.viewTitle(report.residentCount)}</h1>
      </header>

      {top}

      <SpecialCard
        special={card}
        ownerName={ownerName}
        residentCount={report.residentCount}
        version={report.version}
        title={analysis?.title}
      />
      <SaveSpecialStoryButton
        special={card}
        ownerName={ownerName}
        residentCount={report.residentCount}
        title={analysis?.title}
      />

      <ChangesSection report={report} ownerName={ownerName} />

      {analysis ? (
        <>
          <Card>
            <p className="text-xs font-semibold tracking-wide text-[#C96A12]">{t.titleLabel}</p>
            <p className={`mt-1 text-2xl font-black ${keep}`}>{analysis.title}</p>
            <div className="mt-4">
              <Paragraphs text={analysis.summary} />
            </div>
          </Card>
          {analysis.sections.map((s) => (
            <Section key={s.heading} title={s.heading}>
              <Paragraphs text={s.body} />
            </Section>
          ))}
          <Section title={t.strengths}>
            <ul className={`flex list-disc flex-col gap-2 pl-5 text-[15px] leading-7 ${keep}`}>
              {analysis.strengths.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </Section>
          <Section title={t.growth}>
            <ul className={`flex list-disc flex-col gap-2 pl-5 text-[15px] leading-7 ${keep}`}>
              {analysis.growth.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </Section>
          <Section title={t.advice2027}>
            <Paragraphs text={analysis.advice2027} />
          </Section>
        </>
      ) : (
        <>
          <Card>
            <p className="text-xs font-semibold tracking-wide text-[#C96A12]">{t.titleLabel}</p>
            <p className={`mt-1 text-2xl font-black ${keep}`}>{fallbackTitle(sc.keyword, sc.award, locale)}</p>
            {report.analysisStatus === "failed" && onRetry && (
              <div className="mt-4 flex flex-col gap-2">
                <p className="text-sm text-[#7A6250]">{t.analysisFailed}</p>
                <Button variant="secondary" onClick={onRetry} disabled={retrying}>
                  {retrying ? t.rewriting : t.rewrite}
                </Button>
              </div>
            )}
          </Card>
          <FallbackBody report={report} ownerName={ownerName} />
        </>
      )}

      <h2 className="mt-6 text-sm font-bold text-[#8A7360]">{t.appendix}</h2>

      {report.scenes.length > 0 && (
        <Section title={t.scenes}>
          <ul className="flex flex-wrap gap-2">
            {report.scenes.map((scene) => (
              <li key={scene.text} className="rounded-full bg-[#FFF4E6] px-3 py-1 text-sm">
                {scene.text}
                {scene.count > 1 && <span className="ml-1 text-[#C96A12]">×{scene.count}</span>}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title={t.cheersTitle(report.cheers.length)}>
        {report.cheers.length === 0 ? (
          <p className="text-sm text-[#8A7360]">{t.noCheers}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {report.cheers.map((cheer, i) => (
              <li key={i} className={`rounded-2xl bg-[#FFF4E6] px-4 py-3 text-sm ${keep}`}>
                {cheer}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <details className="rounded-3xl border-2 border-[#EFE4D6] bg-white p-5 shadow-[0_3px_0_rgba(90,62,43,0.06)]">
        <summary className="cursor-pointer text-lg font-bold">{t.statsTitle}</summary>
        <div className="mt-4 flex flex-col gap-5">
          {statEntries.map(([questionId, counts]) => {
            const total = Object.values(counts).reduce((s, n) => s + n, 0);
            const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
            return (
              <div key={questionId} className="flex flex-col gap-2">
                <p className="text-sm font-medium">{questionText(questionId, ownerName, locale)}</p>
                {sorted.map(([choiceId, count]) => (
                  <Bar
                    key={choiceId}
                    label={choiceText(questionId, choiceId, ownerName, locale)}
                    value={count}
                    max={total}
                    hint={t.people(count)}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </details>

      {/* 다 읽은 뒤가 올리고 싶은 순간이라 끝에도 한 번 더 둔다 (친구들이 스토리를 보고 들어온다) */}
      <Card highlight>
        <p className={`mb-3 text-base font-bold ${keep}`}>{t.shareEndTitle}</p>
        <SaveSpecialStoryButton
          special={card}
          ownerName={ownerName}
          residentCount={report.residentCount}
          title={analysis?.title}
        />
      </Card>

      <LinkButton href={`/v/${villageId}`} variant="secondary">
        {t.meetMayor}
      </LinkButton>
    </main>
  );
}
