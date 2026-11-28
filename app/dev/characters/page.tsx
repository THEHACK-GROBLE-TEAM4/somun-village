"use client";
// 캐릭터 파츠 확인용 페이지 (담당: B). 디자인을 고칠 때 모든 조합을 한 화면에서 본다.
import { useState } from "react";
import { BODY_READY } from "@/components/character/body";
import { Character } from "@/components/character/Character";
import { DRINK_IDS, ITEM_IDS, WEATHER_IDS } from "@/components/character/extras";
import { EXPRESSION_IDS, EYE_IDS } from "@/components/character/face";
import {
  BODY_BY_ANSWER,
  DRINK_BY_ANSWER,
  EXPRESSION_BY_ANSWER,
  EYES_BY_ANSWER,
  ITEM_BY_ANSWER,
  NONE,
  WEATHER_BY_ANSWER,
} from "@/lib/character/parts";
import { optionLabel } from "@/lib/survey/questions";
import type { Parts, QuestionId } from "@/lib/types";

/** 파츠 id → 그 파츠를 만드는 선택지 문구 (표시용) */
function labelFor(question: QuestionId, table: Record<string, string>, partId: string) {
  const answer = Object.keys(table).find((k) => table[k] === partId);
  return answer ? optionLabel(question, answer) : partId;
}

const BODY_IDS = Object.values(BODY_BY_ANSWER);

const FIELDS: {
  key: keyof Parts;
  title: string;
  question: QuestionId;
  table: Record<string, string>;
  ids: string[];
}[] = [
  { key: "body", title: "몸 (Q3)", question: "q3", table: BODY_BY_ANSWER, ids: BODY_IDS },
  { key: "eyes", title: "눈 (Q1)", question: "q1", table: EYES_BY_ANSWER, ids: EYE_IDS },
  { key: "expression", title: "표정 (Q11)", question: "q11", table: EXPRESSION_BY_ANSWER, ids: EXPRESSION_IDS },
  { key: "weather", title: "날씨 (Q4)", question: "q4", table: WEATHER_BY_ANSWER, ids: WEATHER_IDS },
  { key: "drink", title: "음료 (Q5)", question: "q5", table: DRINK_BY_ANSWER, ids: DRINK_IDS },
  { key: "item", title: "소품 (Q7)", question: "q7", table: ITEM_BY_ANSWER, ids: ITEM_IDS },
];

const BASE: Parts = {
  body: "cat",
  eyes: "round",
  expression: "calm",
  weather: "sun",
  drink: "iced_coffee",
  item: "bulb_pin",
};

export default function CharacterPreviewPage() {
  const [parts, setParts] = useState<Parts>(BASE);
  const [silhouette, setSilhouette] = useState(false);
  const [crown, setCrown] = useState(false);

  return (
    <main className="flex flex-col gap-6 p-4 pb-16">
      <h1 className="text-lg font-bold">캐릭터 파츠 확인</h1>

      <section className="flex flex-col items-center gap-3 rounded-2xl bg-white/70 p-4">
        <Character parts={parts} size={200} silhouette={silhouette} crown={crown} animateParts />
        <div className="flex gap-4 text-sm">
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={silhouette} onChange={(e) => setSilhouette(e.target.checked)} />
            실루엣
          </label>
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={crown} onChange={(e) => setCrown(e.target.checked)} />
            왕관
          </label>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 text-sm">
          {FIELDS.map((f) => (
            <label key={f.key} className="flex flex-col gap-1">
              <span className="text-xs opacity-60">{f.title}</span>
              <select
                className="rounded-lg border border-black/10 bg-white px-2 py-1.5"
                value={parts[f.key]}
                onChange={(e) => setParts({ ...parts, [f.key]: e.target.value })}
              >
                <option value={NONE}>없음</option>
                {f.ids.map((id) => (
                  <option key={id} value={id}>
                    {labelFor(f.question, f.table, id)}
                    {f.key === "body" && !BODY_READY.has(id) ? " (준비 중)" : ""}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </section>

      <Grid title="눈 × 표정">
        {EYE_IDS.flatMap((eyes) =>
          EXPRESSION_IDS.map((expression) => (
            <Cell
              key={`${eyes}-${expression}`}
              parts={{ ...parts, eyes, expression }}
              label={`${labelFor("q1", EYES_BY_ANSWER, eyes)} · ${labelFor("q11", EXPRESSION_BY_ANSWER, expression)}`}
            />
          )),
        )}
      </Grid>

      <Grid title="동물 × 소품">
        {BODY_IDS.flatMap((body) =>
          [NONE, ...ITEM_IDS].map((item) => (
            <Cell
              key={`${body}-${item}`}
              parts={{ ...parts, body, item }}
              label={`${labelFor("q3", BODY_BY_ANSWER, body)} · ${item === NONE ? "없음" : labelFor("q7", ITEM_BY_ANSWER, item)}`}
            />
          )),
        )}
      </Grid>

      {FIELDS.filter((f) => f.key !== "eyes" && f.key !== "expression").map((f) => (
        <Grid key={f.key} title={f.title}>
          {[NONE, ...f.ids].map((id) => (
            <Cell
              key={id}
              parts={{ ...parts, [f.key]: id }}
              label={
                id === NONE
                  ? "없음"
                  : labelFor(f.question, f.table, id) +
                    (f.key === "body" && !BODY_READY.has(id) ? " (준비 중)" : "")
              }
            />
          ))}
        </Grid>
      ))}

      <Grid title="설문 중 실루엣 (파츠가 하나씩 붙는 순서)">
        {[
          { body: NONE, eyes: NONE, expression: NONE, weather: NONE, drink: NONE, item: NONE },
          { body: NONE, eyes: parts.eyes, expression: NONE, weather: NONE, drink: NONE, item: NONE },
          { body: parts.body, eyes: parts.eyes, expression: NONE, weather: NONE, drink: NONE, item: NONE },
          { body: parts.body, eyes: parts.eyes, expression: NONE, weather: parts.weather, drink: NONE, item: NONE },
          { body: parts.body, eyes: parts.eyes, expression: NONE, weather: parts.weather, drink: parts.drink, item: NONE },
          { body: parts.body, eyes: parts.eyes, expression: NONE, weather: parts.weather, drink: parts.drink, item: parts.item },
          { ...parts },
        ].map((p, i) => (
          <Cell key={i} parts={p} silhouette={i < 6} label={i < 6 ? `${i}단계` : "공개"} />
        ))}
      </Grid>
    </main>
  );
}

function Grid({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold">{title}</h2>
      <div className="grid grid-cols-3 gap-2">{children}</div>
    </section>
  );
}

function Cell({ parts, label, silhouette }: { parts: Parts; label: string; silhouette?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl bg-white/70 p-2">
      <Character parts={parts} size={96} silhouette={silhouette} />
      <span className="text-center text-[11px] leading-tight opacity-70">{label}</span>
    </div>
  );
}
