"use client";
// 캐릭터 파츠 확인용 페이지 (담당: B). 질문별 답을 골라 조합을 보고, 슬롯별 모든 파츠를 늘어놓는다.
import { useState } from "react";
import { Character } from "@/components/character/Character";
import { answersToParts, NONE, PART_SOURCES } from "@/lib/character/parts";
import { getQuestion, type ChoiceQuestion } from "@/lib/survey/questions";
import type { Answers, Parts, QuestionId } from "@/lib/types";

const SLOT_LABELS: Record<keyof Parts, string> = {
  body: "몸·팔",
  eyes: "눈",
  mouth: "입",
  item: "손에 든 물건",
  acc: "머리 소품",
  icon: "아이콘",
};

/** 그림에 쓰는 문항 (설문 순서) */
const SLOTS = (Object.keys(PART_SOURCES) as (keyof Parts)[]).sort(
  (a, b) => Number(PART_SOURCES[a].question.slice(1)) - Number(PART_SOURCES[b].question.slice(1)),
);
const questionOf = (slot: keyof Parts) => getQuestion(PART_SOURCES[slot].question) as ChoiceQuestion;

export default function CharacterPreviewPage() {
  const [answers, setAnswers] = useState<Partial<Answers>>(() =>
    Object.fromEntries(SLOTS.map((s) => [PART_SOURCES[s].question, questionOf(s).options[1].id])),
  );
  const [bounce, setBounce] = useState(0);
  const parts = answersToParts(answers);

  return (
    <main className="flex flex-col gap-6 p-4 pb-16">
      <h1 className="text-lg font-bold">캐릭터 파츠 확인</h1>

      <section className="flex flex-col items-center gap-3 rounded-2xl bg-white/70 p-4">
        <Character parts={parts} size={220} animateParts bounce={bounce} />
        <button className="rounded-full bg-[#F08A24] px-3 py-1 text-xs font-bold text-white" onClick={() => setBounce(Date.now())}>
          완성 연출 보기
        </button>
        <div className="flex w-full flex-col gap-2 text-sm">
          {SLOTS.map((slot) => {
            const q = questionOf(slot);
            return (
              <label key={slot} className="flex flex-col gap-1">
                <span className="text-xs opacity-60">
                  {q.id.toUpperCase()} {q.text} → {SLOT_LABELS[slot]}
                </span>
                <select
                  className="rounded-lg border border-black/10 bg-white px-2 py-1.5"
                  value={answers[q.id as QuestionId] ?? ""}
                  onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                >
                  <option value="">아직 답 안 함</option>
                  {q.options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            );
          })}
        </div>
      </section>

      {SLOTS.map((slot) => {
        const q = questionOf(slot);
        return (
          <section key={slot} className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold">
              {q.id.toUpperCase()} → {SLOT_LABELS[slot]}
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {q.options.map((o) => {
                const value = PART_SOURCES[slot].table[o.id] ?? NONE;
                return (
                  <div key={o.id} className="flex flex-col items-center gap-1 rounded-xl bg-white/70 p-2">
                    <Character parts={{ ...parts, [slot]: value }} size={100} />
                    <span className="text-center text-[11px] leading-tight opacity-70">{o.label}</span>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </main>
  );
}
