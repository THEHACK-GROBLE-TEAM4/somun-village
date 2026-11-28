/**
 * 특별 캐릭터 카드 (담당: B). 데이터는 A의 리포트(report.specialCharacter)를 그대로 받는다.
 *
 *   <SpecialCard special={report.specialCharacter} ownerName="세은" residentCount={7} version={1} />
 *   <SpecialCard ... locked />   // 결제 전 티저: 실루엣과 물음표
 */
import { optionLabel } from "@/lib/survey/questions";
import { ROLE } from "@/lib/survey/roles";
import type { ChoiceId, Domain, QuestionId, SpecialCharacter } from "@/lib/types";
import { Character } from "./Character";

/** 카드 테두리·배지 색 (등급 없이 한 가지) */
const CARD_FRAME = "from-amber-100 to-orange-200";
const CARD_BADGE = "bg-amber-500";

const DOMAINS: { id: Domain; label: string }[] = [
  { id: "image", label: "첫인상과 이미지" },
  { id: "personality", label: "성격" },
  { id: "year2026", label: "2026년의 나" },
  { id: "relation", label: "관계" },
];

export function choiceLabel(q: QuestionId, id: ChoiceId) {
  return id ? optionLabel(q, id) : "-";
}

/**
 * 칭호: Q15 올해 키워드 + Q17 너한테 어떤 사람 (예: "갓생 비타민").
 * 키워드가 뒷말에 이미 들어 있으면 뒷말만 쓴다.
 * 리포트 분석 본문이 있으면 그 칭호(title prop)를 대신 쓴다.
 */
export function specialTitle(sc: Pick<SpecialCharacter, "keyword" | "award">) {
  const keyword = sc.keyword ? optionLabel(ROLE.keyword, sc.keyword) : "";
  const award = sc.award ? optionLabel(ROLE.award, sc.award) : "";
  if (keyword && award && award.includes(keyword)) return award;
  return [keyword, award].filter(Boolean).join(" ");
}

const pct = (v: number) => `${Math.round(v * 100)}%`;

export function SpecialCard({
  special,
  ownerName,
  residentCount,
  version = 1,
  locked = false,
  title,
}: {
  special?: SpecialCharacter | null;
  ownerName: string;
  residentCount: number;
  version?: number;
  locked?: boolean;
  /** 리포트 분석 본문의 칭호. 없으면 키워드+어떤 사람 조합 */
  title?: string | null;
}) {
  const showLocked = locked || !special;

  return (
    <article
      className={`relative flex w-full flex-col items-center gap-3 overflow-hidden rounded-3xl border-4 border-white bg-gradient-to-b p-5 shadow-md ${
        showLocked ? "from-stone-200 to-stone-300" : CARD_FRAME
      }`}
    >
      <div className="flex w-full items-center justify-between text-xs font-bold">
        <span className="rounded-full bg-white/80 px-2.5 py-1">특별 캐릭터 v{version}</span>
        {!showLocked && special && (
          <span className={`rounded-full px-2.5 py-1 text-white ${CARD_BADGE}`}>
            일치도 {pct(special.overallMatch)}
          </span>
        )}
      </div>

      <div className="relative">
        {showLocked ? (
          <>
            <Character parts={LOCKED_PARTS} size={170} silhouette />
            <span className="absolute inset-0 flex items-center justify-center pt-10 text-6xl font-black text-white/90">
              ?
            </span>
          </>
        ) : (
          <Character parts={special!.parts} size={170} crown title={`${ownerName} 특별 캐릭터`} />
        )}
      </div>

      {showLocked ? (
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-lg font-bold">친구 {residentCount}명이 만든 내 캐릭터</p>
          <p className="text-xs opacity-60">결제하면 특별 캐릭터와 리포트를 볼 수 있어요</p>
        </div>
      ) : (
        special && (
          <>
            <div className="flex flex-col items-center gap-0.5 text-center">
              <p className="text-xs font-semibold opacity-60">친구들이 본 {ownerName}</p>
              <h3 className="text-2xl font-black break-keep">{title || specialTitle(special) || "우리 마을 이장님"}</h3>
            </div>

            <dl className="grid w-full grid-cols-3 gap-2 text-center">
              {(
                [
                  ["유튜브 채널", choiceLabel(ROLE.channel, special.genre)],
                  ["말버릇", choiceLabel(ROLE.catchphrase, special.catchphrase)],
                  ["내년엔", choiceLabel(ROLE.wish2027, special.keyword2027)],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-white/80 px-1 py-2">
                  <dt className="text-[10px] opacity-60">{k}</dt>
                  <dd className="text-sm leading-tight font-bold break-keep">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="flex w-full flex-col gap-1.5 rounded-2xl bg-white/80 p-3">
              <p className="text-[11px] font-bold opacity-60">영역별 일치도</p>
              {DOMAINS.map((d) => (
                <div key={d.id} className="flex items-center gap-2 text-xs">
                  <span className="w-24 shrink-0">{d.label}</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-black/10">
                    <span
                      className="block h-full rounded-full bg-amber-500"
                      style={{ width: pct(special.domainMatch[d.id] ?? 0) }}
                    />
                  </span>
                  <span className="w-9 text-right tabular-nums">{pct(special.domainMatch[d.id] ?? 0)}</span>
                </div>
              ))}
            </div>

            <p className="text-xs font-bold opacity-70">친구 {residentCount}명이 만든 {ownerName}</p>
          </>
        )
      )}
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
