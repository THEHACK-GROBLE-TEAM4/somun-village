"use client";
/**
 * 설문 → 캐릭터 공개 → 캐릭터 보내기(입주) → 완료 (담당: B)
 * 데이터는 @/lib/data 함수로만 읽고 쓴다.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Character } from "@/components/character/Character";
import { answersToParts, partForQuestion } from "@/lib/character/parts";
import { addResident, generateCharacterText, getVillage } from "@/lib/data";
import { isComplete, QUESTIONS, SECTION_LABELS } from "@/lib/survey/questions";
import type { Answers, CharacterText, Parts, Village } from "@/lib/types";
import "./survey.css";
import { emptyProgress, type JoinProgress, loadProgress, saveProgress } from "./progress";

type Stage = "loading" | "missing" | "intro" | "survey" | "reveal" | "done";

const PART_LABELS: Record<keyof Parts, string> = {
  body: "몸",
  eyes: "눈",
  expression: "표정",
  weather: "날씨",
  drink: "음료",
  item: "소품",
};

/** LLM 함수가 없거나 실패할 때 쓰는 기본 문구 */
const FALLBACK_TEXT: CharacterText = {
  nameCandidates: ["몽글이", "반짝이", "두둥이"],
  intro: "알고 보면 더 매력 있는 친구",
  lines: ["안녕!", "오늘 뭐 해?", "가자!"],
};

const NAME_MAX = 8;
const NICKNAME_MAX = 10;

/** 받침 있으면 a, 없으면 b (예: 을/를) */
function josa(word: string, withFinal: string, withoutFinal: string) {
  const last = word.charCodeAt(word.length - 1);
  if (last < 0xac00 || last > 0xd7a3) return withoutFinal;
  return (last - 0xac00) % 28 > 0 ? withFinal : withoutFinal;
}

export function JoinFlow({ villageId }: { villageId: string }) {
  const [stage, setStage] = useState<Stage>("loading");
  const [village, setVillage] = useState<Village | null>(null);
  const [progress, setProgress] = useState<JoinProgress>(emptyProgress);

  // 처음 한 번: 마을과 저장된 진행 상태를 불러온다
  useEffect(() => {
    let alive = true;
    getVillage(villageId).then((v) => {
      if (!alive) return;
      if (!v) return setStage("missing");
      const saved = loadProgress(villageId);
      setVillage(v);
      setProgress(saved);
      if (saved.residentId) setStage("done");
      else if (isComplete(saved.answers)) setStage("reveal");
      else if (Object.keys(saved.answers).length > 0) setStage("survey");
      else setStage("intro");
    });
    return () => {
      alive = false;
    };
  }, [villageId]);

  const update = (next: JoinProgress) => {
    setProgress(next);
    saveProgress(villageId, next);
  };

  if (stage === "loading") return <main className="flex-1" />;
  if (stage === "missing" || !village) return <Missing />;

  const owner = village.ownerName;

  if (stage === "intro") {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
        <Character parts={answersToParts({})} size={150} silhouette />
        <div className="flex flex-col gap-2">
          <p className="text-sm text-amber-700">{owner}네 마을 주민 모집 중</p>
          <h1 className="text-2xl leading-snug font-bold">
            {owner}
            {josa(owner, "을", "를")} 어떻게
            <br />
            생각하나요?
          </h1>
          <p className="text-sm opacity-70">
            20개 질문에 답하면 내 답으로 만든 캐릭터가
            <br />
            {owner}네 마을에 입주해요. 2~3분이면 끝나요.
          </p>
        </div>
        <button className="btn-primary w-full" onClick={() => setStage("survey")}>
          시작하기
        </button>
        <p className="text-xs opacity-50">응답 내용은 마을 주인만 볼 수 있어요.</p>
      </main>
    );
  }

  if (stage === "survey") {
    return (
      <Survey
        progress={progress}
        onChange={update}
        onFinish={() => setStage("reveal")}
      />
    );
  }

  if (stage === "reveal") {
    return (
      <Reveal
        villageId={villageId}
        owner={owner}
        answers={progress.answers as Answers}
        onBack={() => {
          update({ ...progress, index: QUESTIONS.length - 1 });
          setStage("survey");
        }}
        onJoined={(residentId) => {
          update({ ...progress, residentId });
          setStage("done");
        }}
      />
    );
  }

  return <Done villageId={villageId} owner={owner} parts={answersToParts(progress.answers)} />;
}

function Missing() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-lg font-bold">마을을 찾을 수 없어요</p>
      <p className="text-sm opacity-70">링크가 맞는지 다시 확인해 주세요.</p>
      <Link href="/" className="btn-secondary">
        내 마을 만들기
      </Link>
    </main>
  );
}

/* ───────────────────────── 설문 ───────────────────────── */

function Survey({
  progress,
  onChange,
  onFinish,
}: {
  progress: JoinProgress;
  onChange: (p: JoinProgress) => void;
  onFinish: () => void;
}) {
  const { answers } = progress;
  const index = Math.min(progress.index, QUESTIONS.length - 1);
  const q = QUESTIONS[index];
  const parts = answersToParts(answers);
  const [toast, setToast] = useState<string | null>(null);
  const advancing = useRef(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const isLast = index === QUESTIONS.length - 1;

  const go = (nextIndex: number, nextAnswers: Partial<Answers>) => {
    if (nextIndex >= QUESTIONS.length) {
      // 빠진 답이 있으면 그 문항으로 보내고, 다 찼으면 공개
      const missing = QUESTIONS.findIndex((x) => x.kind === "choice" && !nextAnswers[x.id]);
      onChange({ ...progress, answers: nextAnswers, index: missing >= 0 ? missing : QUESTIONS.length - 1 });
      if (missing < 0) onFinish();
      return;
    }
    onChange({ ...progress, answers: nextAnswers, index: nextIndex });
  };

  const answer = (value: string) => {
    if (advancing.current) return;
    const nextAnswers = { ...answers, [q.id]: value };
    const part = partForQuestion(q.id);
    if (part && answers[q.id] !== value) {
      clearTimeout(toastTimer.current);
      setToast(`${PART_LABELS[part]}${answers[q.id] ? " 바뀜" : " 생김"}!`);
      toastTimer.current = setTimeout(() => setToast(null), 1400);
    }
    if (q.kind === "text") return go(index + 1, nextAnswers);
    // 고른 것이 잠깐 보이고 넘어가게
    advancing.current = true;
    onChange({ ...progress, answers: nextAnswers });
    setTimeout(() => {
      advancing.current = false;
      go(index + 1, nextAnswers);
    }, 260);
  };

  return (
    <main className="flex flex-1 flex-col">
      {/* 위쪽: 진행도 실루엣 */}
      <div className="sticky top-0 z-10 flex flex-col items-center gap-2 bg-background/95 px-5 pt-4 pb-3 backdrop-blur">
        <div className="flex w-full items-center gap-3">
          <button
            className="-ml-2 px-2 py-1 text-xl disabled:opacity-20"
            aria-label="이전 문항"
            disabled={index === 0}
            onClick={() => onChange({ ...progress, index: index - 1 })}
          >
            ‹
          </button>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/10">
            <div
              className="h-full rounded-full bg-amber-500 transition-all duration-300"
              style={{ width: `${((index + (answers[q.id] ? 1 : 0)) / QUESTIONS.length) * 100}%` }}
            />
          </div>
          <span className="w-12 text-right text-xs tabular-nums opacity-60">
            {index + 1} / {QUESTIONS.length}
          </span>
        </div>
        <div className="relative">
          <Character parts={parts} size={128} silhouette animateParts />
          {toast && (
            <span className="absolute top-1/2 left-full ml-1 animate-[toast_1.4s_ease-out] rounded-full bg-amber-500 px-2.5 py-1 text-xs font-bold whitespace-nowrap text-white">
              {toast}
            </span>
          )}
        </div>
      </div>

      {/* 문항 카드 */}
      <section key={q.id} className="flex flex-1 flex-col gap-4 px-5 pt-2 pb-8 animate-[card-in_240ms_ease-out]">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-amber-700">
            Q{index + 1} · {SECTION_LABELS[q.section]}
          </span>
          <h2 className="text-xl leading-snug font-bold">{q.text}</h2>
        </div>

        {q.kind === "choice" ? (
          <div className="flex flex-col gap-2">
            {q.options.map((o) => {
              const picked = answers[q.id] === o.id;
              return (
                <button
                  key={o.id}
                  onClick={() => answer(o.id)}
                  className={`rounded-2xl border-2 px-4 py-3.5 text-left text-[15px] font-medium transition active:scale-[0.98] ${
                    picked
                      ? "border-amber-500 bg-amber-50 text-amber-900"
                      : "border-black/5 bg-white"
                  }`}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        ) : (
          <TextAnswer
            key={q.id}
            initial={answers[q.id] ?? ""}
            maxLength={q.maxLength}
            placeholder={q.placeholder}
            isLast={isLast}
            onSubmit={answer}
          />
        )}
      </section>
    </main>
  );
}

function TextAnswer({
  initial,
  maxLength,
  placeholder,
  isLast,
  onSubmit,
}: {
  initial: string;
  maxLength: number;
  placeholder: string;
  isLast: boolean;
  onSubmit: (v: string) => void;
}) {
  const [value, setValue] = useState(initial);
  const length = [...value].length;
  const label = isLast ? "캐릭터 완성하기" : value.trim() ? "다음" : "건너뛰기";
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(value.trim());
      }}
    >
      <div className="relative">
        <input
          autoFocus
          value={value}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => setValue([...e.target.value].slice(0, maxLength).join(""))}
          className="w-full rounded-2xl border-2 border-black/5 bg-white px-4 py-3.5 pr-14 text-[15px] outline-none focus:border-amber-500"
        />
        <span className="absolute top-1/2 right-4 -translate-y-1/2 text-xs tabular-nums opacity-50">
          {length}/{maxLength}
        </span>
      </div>
      <p className="text-xs opacity-50">욕설이나 비방은 걸러져서 저장되지 않아요. 비워 두고 넘어가도 돼요.</p>
      <button type="submit" className="btn-primary">
        {label}
      </button>
    </form>
  );
}

/* ─────────────────── 캐릭터 공개 + 보내기 ─────────────────── */

function Reveal({
  villageId,
  owner,
  answers,
  onBack,
  onJoined,
}: {
  villageId: string;
  owner: string;
  answers: Answers;
  onBack: () => void;
  onJoined: (residentId: string) => void;
}) {
  const parts = answersToParts(answers);
  const [revealed, setRevealed] = useState(false);
  const [text, setText] = useState<CharacterText | null>(null);
  const [name, setName] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [nickname, setNickname] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 실루엣 → 색 입히기 연출
  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 500);
    return () => clearTimeout(t);
  }, []);

  // 이름 후보·소개·대사 (실패하면 기본 문구)
  useEffect(() => {
    let alive = true;
    generateCharacterText(answers)
      .catch(() => FALLBACK_TEXT)
      .then((t) => {
        if (!alive) return;
        const safe = t?.nameCandidates?.length ? t : FALLBACK_TEXT;
        setText(safe);
        setName((n) => n || safe.nameCandidates[0]);
      });
    return () => {
      alive = false;
    };
  }, [answers]);

  const trimmedName = name.trim();
  const canSend = !!text && trimmedName.length > 0 && (anonymous || nickname.trim().length > 0) && !sending;

  const send = async () => {
    if (!text || !canSend) return;
    setSending(true);
    setError(null);
    try {
      const resident = await addResident(villageId, {
        answers,
        parts,
        name: trimmedName,
        intro: text.intro,
        lines: text.lines,
        nickname: anonymous ? null : nickname.trim(),
      });
      onJoined(resident.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "입주에 실패했어요. 다시 시도해 주세요.");
      setSending(false);
    }
  };

  return (
    <main className="flex flex-1 flex-col items-center gap-5 px-5 pt-6 pb-10">
      <div className="flex flex-col items-center gap-1 text-center">
        <p className={`text-sm font-semibold text-amber-700 transition-opacity duration-700 ${revealed ? "opacity-100" : "opacity-0"}`}>
          짜잔! 내가 본 {owner}
        </p>
        <h1 className="text-xl font-bold">{revealed ? "캐릭터가 완성됐어요" : "캐릭터 완성 중…"}</h1>
      </div>

      <div className={revealed ? "animate-[bounce-in_600ms_ease-out]" : ""}>
        <Character parts={parts} size={190} silhouette={!revealed} />
      </div>

      {text && (
        <p className="rounded-2xl bg-white px-4 py-2 text-center text-sm">“{text.intro}”</p>
      )}

      <section className="flex w-full flex-col gap-2">
        <h2 className="text-sm font-bold">이름을 지어 주세요</h2>
        <div className="flex flex-wrap gap-2">
          {(text?.nameCandidates ?? []).map((c) => (
            <button
              key={c}
              onClick={() => setName(c)}
              className={`rounded-full border-2 px-3.5 py-1.5 text-sm ${
                trimmedName === c ? "border-amber-500 bg-amber-50 font-bold" : "border-black/5 bg-white"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <input
          value={name}
          onChange={(e) => setName([...e.target.value].slice(0, NAME_MAX).join(""))}
          placeholder="직접 지어도 돼요"
          className="rounded-2xl border-2 border-black/5 bg-white px-4 py-3 text-[15px] outline-none focus:border-amber-500"
        />
      </section>

      <section className="flex w-full flex-col gap-2">
        <h2 className="text-sm font-bold">보낸 사람</h2>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: true, label: "익명으로" },
            { value: false, label: "내 이름 공개" },
          ].map((o) => (
            <button
              key={o.label}
              onClick={() => setAnonymous(o.value)}
              className={`rounded-2xl border-2 py-3 text-sm font-medium ${
                anonymous === o.value ? "border-amber-500 bg-amber-50 font-bold" : "border-black/5 bg-white"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        {!anonymous && (
          <input
            autoFocus
            value={nickname}
            onChange={(e) => setNickname([...e.target.value].slice(0, NICKNAME_MAX).join(""))}
            placeholder={`${owner}${josa(owner, "이", "가")} 알아볼 닉네임`}
            className="rounded-2xl border-2 border-black/5 bg-white px-4 py-3 text-[15px] outline-none focus:border-amber-500"
          />
        )}
        <p className="text-xs opacity-50">
          {anonymous ? "마을에는 보낸 사람이 표시되지 않아요." : "프로필 카드에 닉네임이 함께 보여요."}
        </p>
      </section>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex w-full flex-col gap-2">
        <button className="btn-primary" disabled={!canSend} onClick={send}>
          {sending ? "입주 중…" : `${owner}네 마을에 입주시키기`}
        </button>
        <button className="py-2 text-sm opacity-60" onClick={onBack}>
          답 고치러 가기
        </button>
      </div>
    </main>
  );
}

/* ───────────────────────── 완료 ───────────────────────── */

function Done({ villageId, owner, parts }: { villageId: string; owner: string; parts: Parts }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
      <div className="animate-[bounce-in_600ms_ease-out]">
        <Character parts={parts} size={160} />
      </div>
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-bold">입주 완료!</h1>
        <p className="text-sm opacity-70">
          내 캐릭터가 {owner}네 마을에 들어갔어요.
        </p>
      </div>
      <div className="flex w-full flex-col gap-2">
        <Link href={`/v/${villageId}`} className="btn-secondary">
          {owner}네 마을 구경하기
        </Link>
      </div>
      <div className="mt-4 flex w-full flex-col gap-2 rounded-3xl bg-white p-5">
        <p className="text-sm font-bold">친구들은 나를 어떻게 볼까?</p>
        <p className="text-xs opacity-60">내 마을을 만들고 친구들에게 링크를 보내 보세요.</p>
        <Link href="/" className="btn-primary">
          나도 마을 만들기
        </Link>
      </div>
    </main>
  );
}
