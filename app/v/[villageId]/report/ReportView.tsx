import { Card, LinkButton } from "@/app/_components/ui";
import {
  choiceText,
  DOMAIN_LABEL,
  questionText,
  RARITY_LABEL,
} from "@/lib/report/labels";
import type { Domain, QuestionId, Rarity, Report } from "@/lib/types";

const RARITY_STYLE: Record<Rarity, string> = {
  common: "bg-stone-100 text-stone-700",
  rare: "bg-sky-100 text-sky-800",
  epic: "bg-violet-100 text-violet-800",
  legendary: "bg-amber-100 text-amber-800",
};

const percent = (value: number) => `${Math.round(value * 100)}%`;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </Card>
  );
}

function Bar({ label, value, max, hint }: { label: string; value: number; max: number; hint: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between gap-2 text-sm">
        <span className="truncate">{label}</span>
        <span className="shrink-0 text-stone-500">{hint}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-stone-100">
        <div
          className="h-full rounded-full bg-emerald-500"
          style={{ width: `${max > 0 ? (value / max) * 100 : 0}%` }}
        />
      </div>
    </div>
  );
}

export function ReportView({
  report,
  ownerName,
  villageId,
}: {
  report: Report;
  ownerName: string;
  villageId: string;
}) {
  const sc = report.specialCharacter;
  const title = [choiceText("q13", sc.keyword), choiceText("q16", sc.award)]
    .filter((t) => t !== "—")
    .join(" ");
  const statEntries = Object.entries(report.stats) as [QuestionId, Record<string, number>][];
  const advice =
    report.advice ??
    `2027년 키워드는 「${choiceText("q19", sc.keyword2027)}」. 친구들이 본 당신이라면 충분히 해낼 수 있어요.`;

  return (
    <main className="flex flex-1 flex-col gap-4 p-6">
      <header className="pt-4">
        <p className="text-sm font-semibold text-emerald-700">
          {ownerName}네 마을 · 리포트 v{report.version}
        </p>
        <h1 className="text-2xl font-bold">친구 {report.residentCount}명이 본 진짜 나</h1>
      </header>

      {/* 1. 특별 캐릭터 카드 */}
      <Card>
        <div className="flex flex-col items-center gap-3 text-center">
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${RARITY_STYLE[sc.rarity]}`}>
            {RARITY_LABEL[sc.rarity]} · 일치도 {percent(sc.overallMatch)}
          </span>
          {/* 캐릭터 그림 자리. B의 캐릭터 컴포넌트가 생기면 sc.parts 로 그린다. */}
          <div
            aria-hidden
            className="flex h-40 w-32 items-center justify-center rounded-[40%] bg-emerald-100 text-5xl"
          >
            👑
          </div>
          <p className="text-xl font-bold">{title || "친구들이 본 나"}</p>
          <dl className="grid w-full grid-cols-3 gap-2 text-sm">
            {(
              [
                ["올해의 장르", choiceText("q14", sc.genre)],
                ["말버릇", choiceText("q15", sc.catchphrase)],
                ["2027 키워드", choiceText("q19", sc.keyword2027)],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="rounded-xl bg-stone-50 p-2">
                <dt className="text-xs text-stone-500">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex w-full flex-col gap-2 pt-2 text-left">
            {(Object.entries(sc.domainMatch) as [Domain, number][]).map(([domain, value]) => (
              <Bar
                key={domain}
                label={DOMAIN_LABEL[domain]}
                value={value}
                max={1}
                hint={percent(value)}
              />
            ))}
          </div>
          <p className="text-xs text-stone-500">
            일치도: 친구들이 같은 답을 고른 정도
          </p>
        </div>
      </Card>

      {/* 2. 첫인상에서 지금까지 */}
      <Section title="첫인상에서 지금까지">
        <p className="leading-relaxed">
          처음엔 「{choiceText("q1", report.firstImpression.before)}」
          <br />
          지금은 「{choiceText("q2", report.firstImpression.after)}」
        </p>
      </Section>

      {/* 4. 의견이 갈린 문항 */}
      {report.splitQuestions.length > 0 && (
        <Section title="친구들 의견이 갈린 문항">
          <ol className="flex flex-col gap-3">
            {report.splitQuestions.map((s) => (
              <li key={s.questionId} className="text-sm">
                <p className="font-medium">{questionText(s.questionId)}</p>
                <p className="text-stone-600">
                  {s.top
                    .map((t) => `누구에겐 「${choiceText(s.questionId, t.choiceId)}」 ${t.count}명`)
                    .join(", ")}
                </p>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {/* 5. 2026년의 나 */}
      <Section title="2026년의 나">
        <p className="text-sm">
          키워드 「{choiceText("q13", sc.keyword)}」 · 장르 「{choiceText("q14", sc.genre)}」 · 말버릇 「
          {choiceText("q15", sc.catchphrase)}」
        </p>
        {report.scenes.length > 0 && (
          <>
            <p className="mt-3 mb-2 text-sm font-medium">친구들이 꼽은 올해의 명장면</p>
            <ul className="flex flex-wrap gap-2">
              {report.scenes.map((scene, i) => (
                <li key={i} className="rounded-full bg-amber-50 px-3 py-1 text-sm">
                  {scene}
                </li>
              ))}
            </ul>
          </>
        )}
      </Section>

      {/* 6. 2027 조언 */}
      <Section title="2027년의 나에게">
        <p className="leading-relaxed">{advice}</p>
      </Section>

      {/* 7. 응원 한마디 */}
      <Section title={`응원 한마디 ${report.cheers.length}개`}>
        {report.cheers.length === 0 ? (
          <p className="text-sm text-stone-500">아직 도착한 응원이 없어요.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {report.cheers.map((cheer, i) => (
              <li key={i} className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm">
                {cheer}
              </li>
            ))}
          </ul>
        )}
      </Section>

      {/* 3. 문항별 통계 */}
      <Section title="문항별 통계">
        <div className="flex flex-col gap-5">
          {statEntries.map(([questionId, counts]) => {
            const total = Object.values(counts).reduce((s, n) => s + n, 0);
            const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
            return (
              <div key={questionId} className="flex flex-col gap-2">
                <p className="text-sm font-medium">{questionText(questionId)}</p>
                {sorted.map(([choiceId, count]) => (
                  <Bar
                    key={choiceId}
                    label={choiceText(questionId, choiceId)}
                    value={count}
                    max={total}
                    hint={`${count}명`}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </Section>

      <LinkButton href={`/v/${villageId}`}>마을에서 이장님 만나기</LinkButton>
    </main>
  );
}
