import { Button, Card, LinkButton } from "@/app/_components/ui";
import { SpecialCard } from "@/components/character/SpecialCard";
import { SaveSpecialStoryButton } from "@/components/share/StoryButtons";
import { withCardStats } from "@/lib/report/card";
import { choiceText, fallbackTitle, questionText } from "@/lib/report/labels";
import { ROLE } from "@/lib/survey/roles";
import type { QuestionId, Report, SplitQuestion } from "@/lib/types";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      {children}
    </Card>
  );
}

function Paragraphs({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-3 text-[15px] leading-7 break-keep text-[#4A3222]">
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
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between gap-2 text-sm">
        <span className="break-keep">{label}</span>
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

function splitLine(s: SplitQuestion, name: string) {
  return s.top.map((t) => `「${choiceText(s.questionId, t.choiceId, name)}」 ${t.count}명`).join(" · ");
}

/** 다시 받은 리포트(v2~): 지난 버전 이후 1등 답이 바뀐 질문 */
function ChangesSection({ report, ownerName }: { report: Report; ownerName: string }) {
  const changes = report.changes;
  if (report.version < 2 || !changes) return null;
  return (
    <Section title={`v${report.version - 1} 이후 달라진 점`}>
      {changes.length === 0 ? (
        <p className="text-sm text-[#7A6250] break-keep">
          1등 답이 바뀐 질문은 없어요. 새 주민들의 답은 통계와 분석에 더해졌어요.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {changes.map((c) => (
            <li key={c.questionId} className="flex flex-col gap-1 rounded-2xl bg-[#FFF4E6] px-4 py-3">
              <p className="text-sm text-[#7A6250] break-keep">{questionText(c.questionId, ownerName)}</p>
              <p className="text-[15px] font-semibold break-keep">
                {c.before ? `「${choiceText(c.questionId, c.before, ownerName)}」` : "(답 없음)"} → 「
                {choiceText(c.questionId, c.after, ownerName)}」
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
  const sc = report.specialCharacter;
  return (
    <>
      <Section title="첫인상과 지금">
        <p className="leading-7">
          처음엔 「{choiceText(ROLE.impression, report.firstImpression.before)}」 사람이었는데, 지금 보니 「
          {choiceText(ROLE.now, report.firstImpression.after)}」 사람이래요.
        </p>
      </Section>
      {report.splitQuestions.length > 0 && (
        <Section title="친구마다 다르게 보이는 얼굴">
          <ul className="flex flex-col gap-3 text-sm">
            {report.splitQuestions.map((s) => (
              <li key={s.questionId}>
                <p className="font-medium">{questionText(s.questionId, ownerName)}</p>
                <p className="text-[#7A6250]">{splitLine(s, ownerName)}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Section title="2026년이라는 시간">
        <p className="leading-7">
          올해 키워드 「{choiceText(ROLE.keyword, sc.keyword)}」, 유튜브를 한다면 「
          {choiceText(ROLE.channel, sc.genre)}」 채널, 말버릇 「{choiceText(ROLE.catchphrase, sc.catchphrase)}」
        </p>
      </Section>
      <Section title="2027년을 위한 제언">
        <p className="leading-7">
          친구들이 가장 많이 바란 내년의 {ownerName}님은 「{choiceText(ROLE.wish2027, sc.keyword2027)}」예요.
          친구들이 본 당신이라면 충분히 해낼 수 있어요.
        </p>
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
  const sc = report.specialCharacter;
  const card = withCardStats(report);
  const analysis = report.analysisStatus === "ready" ? report.analysis : null;
  const statEntries = Object.entries(report.stats) as [QuestionId, Record<string, number>][];

  return (
    <main className="flex flex-1 flex-col gap-4 p-6">
      <header className="pt-4">
        <p className="text-sm font-semibold text-[#C96A12]">
          2026 연말 결산 · {ownerName}님 리포트 v{report.version}
        </p>
        <h1 className="text-2xl font-bold">친구 {report.residentCount}명이 본 나</h1>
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
        className="flex h-13 w-full items-center justify-center rounded-2xl border-2 border-[#EFE4D6] bg-white px-4 text-base font-bold text-[#5A3E2B] transition active:translate-y-0.5 disabled:opacity-40"
      />

      <ChangesSection report={report} ownerName={ownerName} />

      {analysis ? (
        <>
          <Card>
            <p className="text-xs font-semibold tracking-wide text-[#C96A12]">친구들이 붙여 준 칭호</p>
            <p className="mt-1 text-2xl font-black break-keep">{analysis.title}</p>
            <div className="mt-4">
              <Paragraphs text={analysis.summary} />
            </div>
          </Card>
          {analysis.sections.map((s) => (
            <Section key={s.heading} title={s.heading}>
              <Paragraphs text={s.body} />
            </Section>
          ))}
          <Section title="강점">
            <ul className="flex list-disc flex-col gap-2 pl-5 text-[15px] leading-7 break-keep">
              {analysis.strengths.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </Section>
          <Section title="성장 포인트">
            <ul className="flex list-disc flex-col gap-2 pl-5 text-[15px] leading-7 break-keep">
              {analysis.growth.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </Section>
          <Section title="2027년을 위한 제언">
            <Paragraphs text={analysis.advice2027} />
          </Section>
        </>
      ) : (
        <>
          <Card>
            <p className="text-xs font-semibold tracking-wide text-[#C96A12]">친구들이 붙여 준 칭호</p>
            <p className="mt-1 text-2xl font-black break-keep">{fallbackTitle(sc.keyword, sc.award)}</p>
            {report.analysisStatus === "failed" && onRetry && (
              <div className="mt-4 flex flex-col gap-2">
                <p className="text-sm text-[#7A6250]">
                  자세한 분석 글을 쓰지 못했어요. 숫자로 정리한 리포트를 먼저 보여 드려요.
                </p>
                <Button variant="secondary" onClick={onRetry} disabled={retrying}>
                  {retrying ? "분석 글 쓰는 중… (1분 정도)" : "분석 글 다시 쓰기"}
                </Button>
              </div>
            )}
          </Card>
          <FallbackBody report={report} ownerName={ownerName} />
        </>
      )}

      <h2 className="mt-6 text-sm font-bold text-[#8A7360]">부록</h2>

      {report.scenes.length > 0 && (
        <Section title="친구들이 꼽은 올해의 명장면">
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

      <Section title={`응원 한마디 ${report.cheers.length}개`}>
        {report.cheers.length === 0 ? (
          <p className="text-sm text-[#8A7360]">아직 도착한 응원이 없어요.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {report.cheers.map((cheer, i) => (
              <li key={i} className="rounded-2xl bg-[#FFF4E6] px-4 py-3 text-sm break-keep">
                {cheer}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <details className="rounded-3xl border-2 border-[#EFE4D6] bg-white p-5 shadow-[0_3px_0_rgba(90,62,43,0.06)]">
        <summary className="cursor-pointer text-lg font-bold">문항별 통계</summary>
        <div className="mt-4 flex flex-col gap-5">
          {statEntries.map(([questionId, counts]) => {
            const total = Object.values(counts).reduce((s, n) => s + n, 0);
            const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
            return (
              <div key={questionId} className="flex flex-col gap-2">
                <p className="text-sm font-medium">{questionText(questionId, ownerName)}</p>
                {sorted.map(([choiceId, count]) => (
                  <Bar
                    key={choiceId}
                    label={choiceText(questionId, choiceId, ownerName)}
                    value={count}
                    max={total}
                    hint={`${count}명`}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </details>

      <LinkButton href={`/v/${villageId}`}>마을에서 이장님 만나기</LinkButton>
    </main>
  );
}
