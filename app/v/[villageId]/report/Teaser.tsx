"use client";

/**
 * 결제 전 맛보기 (담당: A). 서버가 지금 응답으로 계산한 일부만 받아서 보여 준다 (lib/report/aggregate.ts lockedTeaser·updateTeaser).
 * 가린 자리(흐린 글자)는 실제 답이 아니라 고정된 채움 글자다. 잠긴 답은 화면으로 오지 않는다.
 */
import { useEffect, useState } from "react";
import { LinkButton } from "@/app/_components/ui";
import { PRICE_BASIC_REPORT } from "@/lib/constants";
import { getReportTeaser } from "@/lib/data";
import { choiceText, questionText } from "@/lib/report/labels";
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
  return (
    <span className="inline-flex items-center gap-1 align-middle">
      <span
        aria-hidden
        className="select-none rounded bg-[#F3EADF] px-1 text-[#B39A85] blur-[3px]"
      >
        {"가나다라마바사아자차카타".slice(0, length)}
      </span>
      <span aria-label="잠김">🔒</span>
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
  const { impression } = teaser;
  return (
    <section
      aria-label="리포트 미리 보기"
      className="flex flex-col gap-4 rounded-3xl border-2 border-[#F5C48A] bg-[#FFF9F1] p-5"
    >
      <p className="text-sm font-bold text-[#5A3E2B]">
        친구 {teaser.residentCount}명의 답이 도착했어요. 살짝만 보여 드릴게요
      </p>

      {impression && (
        <Row label="첫인상 → 지금">
          <p className="text-sm text-[#7A6250] break-keep">{questionText(ROLE.impression, ownerName)}</p>
          <p className="text-lg font-bold break-keep">
            「{choiceText(ROLE.impression, impression.choiceId, ownerName)}」
          </p>
          <p className="text-sm text-[#7A6250]">
            친구 {impression.answered}명 중 {impression.count}명이 이렇게 답했어요
          </p>
          <p className="mt-2 text-sm font-semibold break-keep">
            그런데 지금은? <Hidden />
          </p>
        </Row>
      )}

      {teaser.cheerCount > 0 && (
        <Row label="응원 한마디">
          <p className="text-sm font-semibold">친구들이 남긴 응원 {teaser.cheerCount}개가 기다리고 있어요</p>
          <ul className="mt-1 flex flex-col gap-2">
            {teaser.cheerPreviews.map((preview, i) => (
              <li key={i} className="rounded-2xl bg-white px-4 py-3 text-sm break-keep">
                “{preview}
                <Hidden length={7} />”
              </li>
            ))}
          </ul>
        </Row>
      )}

      {teaser.mysteryQuestionId && (
        <Row label="친구들 의견이 팽팽하게 갈린 질문">
          <p className="text-sm font-semibold break-keep">
            {questionText(teaser.mysteryQuestionId, ownerName)}
          </p>
          <p className="text-sm text-[#7A6250]">
            누구는 <Hidden length={4} />, 누구는 <Hidden length={4} />
          </p>
        </Row>
      )}

      {teaser.agreedCount > 0 && (
        <p className="text-sm text-[#7A6250] break-keep">
          친구 절반 넘게 같은 답을 고른 <b className="text-[#5A3E2B]">찰떡 질문 {teaser.agreedCount}개</b>도
          리포트에서 볼 수 있어요.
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
  const shown = teaser?.changedQuestionIds.slice(0, 3) ?? [];
  const more = teaser ? teaser.changedCount - shown.length : 0;
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-[#FFF4E6] p-4">
      <p className="text-sm font-semibold break-keep">
        지난 리포트 이후 새 주민 {teaser?.newResidents ?? newCount}명이 입주했어요
      </p>
      {teaser && teaser.changedCount > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm break-keep">
            새 주민들의 답으로 <b>1등 답이 바뀐 질문이 {teaser.changedCount}개</b> 있어요
          </p>
          <ul className="flex flex-col gap-1.5">
            {shown.map((questionId) => (
              <li key={questionId} className="rounded-xl bg-white px-3 py-2 text-sm break-keep">
                {questionText(questionId, ownerName)} <Hidden length={4} />
              </li>
            ))}
          </ul>
          {more > 0 && <p className="text-xs text-[#7A6250]">외 {more}개</p>}
        </div>
      )}
      {teaser && teaser.changedCount === 0 && (
        <p className="text-sm text-[#7A6250] break-keep">
          1등 답은 그대로예요. 새 주민들의 답은 통계와 분석에 더해져요.
        </p>
      )}
      {teaser && teaser.newCheers > 0 && (
        <p className="text-sm break-keep">새 응원 한마디 {teaser.newCheers}개도 도착했어요</p>
      )}
      <LinkButton href={`/v/${villageId}/unlock`}>
        리포트 다시 받기 · {PRICE_BASIC_REPORT.toLocaleString("ko-KR")}원
      </LinkButton>
    </div>
  );
}

/** 리포트 본문 5개 장 제목 (lib/server/llm.ts 의 SECTIONS 와 같게. 그 파일은 서버 전용이라 여기 따로 둔다) */
const REPORT_SECTIONS = [
  "첫인상과 지금",
  "일하고 움직이는 방식",
  "감정과 관계",
  "친구마다 다르게 보이는 얼굴",
  "2026년이라는 시간",
];

/** 흐리게 그릴 채움 글. 실제 리포트 내용이 아니다 (화면에는 읽히지 않게 흐리게만 보인다) */
const FILLER = [
  "친구들의 답을 하나씩 겹쳐 보면 처음 만났을 때의 인상과 지금의 모습 사이에 분명한 흐름이 보입니다. 특히 가까워진 뒤에 드러난 모습에 대해서는 여러 친구가 비슷한 이야기를 남겼습니다. 이 차이는 단순한 반전이 아니라 관계가 깊어지면서 보여 준 태도에서 나온 것으로 읽힙니다.",
  "함께 무언가를 할 때의 모습에 대해서는 답이 한쪽으로 모였습니다. 위기 상황을 상상한 문항과 하고 싶은 일을 묻는 문항의 답을 이어 보면, 친구들이 기대는 지점이 어디인지가 드러납니다. 본인은 잘 모를 수 있지만 주변에서는 꽤 일관되게 느끼고 있는 부분입니다.",
  "감정을 다루는 방식과 고민을 들어 주는 방식은 서로 닮아 있었습니다. 화가 났을 때의 모습을 고른 친구들과 고민 상담을 떠올린 친구들의 답이 같은 방향을 가리키고 있으며, 단톡방에서의 모습까지 더하면 관계 안에서의 역할이 또렷해집니다.",
  "몇몇 문항에서는 친구들의 의견이 팽팽하게 갈렸습니다. 이는 한 사람이 관계마다 다른 얼굴을 보여 준다는 뜻이기도 합니다. 누구에게는 든든한 사람이고 누구에게는 엉뚱한 사람으로 기억되는 이유를 답의 조합으로 살펴봅니다.",
  "올해를 한 단어로 고른 답과 자주 하던 말, 친구들이 꼽은 명장면을 함께 놓고 보면 2026년이 어떤 시간이었는지 그려집니다. 그리고 내년에 바라는 모습에 대한 답은 지금의 강점과 자연스럽게 이어집니다.",
];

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
  const { impression } = teaser;
  const volume = [
    `분석 ${REPORT_SECTIONS.length}개 장`,
    "강점 3 · 성장 포인트 2",
    `문항별 통계 ${teaser.statsCount}개`,
    `응원 한마디 ${teaser.cheerCount}개`,
    ...(teaser.sceneCount > 0 ? [`올해의 명장면 ${teaser.sceneCount}개`] : []),
    "2027년을 위한 제언",
  ];
  return (
    <section
      aria-label="리포트 본문 미리 보기"
      className="relative overflow-hidden rounded-3xl border-2 border-[#EFE4D6] bg-white shadow-[0_3px_0_rgba(90,62,43,0.06)]"
    >
      <div className="flex flex-col gap-1 p-5 pb-0">
        <p className="text-xs font-semibold text-[#C96A12]">
          {ownerName}님 리포트 · 친구 {teaser.residentCount}명의 답으로
        </p>
        <p className="text-xl font-black break-keep">
          친구들이 붙여 준 칭호 <Hidden length={6} />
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
        {REPORT_SECTIONS.map((heading, i) => (
          <div key={heading} className="mt-5">
            <h3 className="text-lg font-bold break-keep">
              {i + 1}. {heading}
            </h3>
            <div className="mt-2 text-[15px] leading-7 break-keep text-[#5A3E2B]">
              {i === 0 && impression && (
                <p>
                  처음에는 「{choiceText(ROLE.impression, impression.choiceId, ownerName)}」 사람이라는 인상이 가장
                  많았습니다 (친구 {impression.answered}명 중 {impression.count}명).{" "}
                </p>
              )}
              <p aria-hidden className="select-none blur-[4px]">
                {FILLER[i]}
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
          <p className="font-bold break-keep">이어지는 분석은 리포트를 열면 볼 수 있어요</p>
          <p className="text-sm text-[#7A6250] break-keep">
            한 번 결제로 전부 · 친구가 더 오면 리포트를 다시 받을 수 있어요
          </p>
          <LinkButton href={`/v/${villageId}/unlock`} className="mt-2">
            {PRICE_BASIC_REPORT.toLocaleString("ko-KR")}원으로 전체 보기
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
