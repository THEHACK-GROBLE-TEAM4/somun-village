"use client";
/**
 * 설문 → 캐릭터 공개 → 캐릭터 보내기(입주) → 완료 (담당: B)
 * 데이터는 @/lib/data 함수로만 읽고 쓴다.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { NotifyOwnerCard } from "@/app/_components/NotifyOwnerCard";
import { Character } from "@/components/character/Character";
import { answersToParts, partForQuestion } from "@/lib/character/parts";
import { addResident, generateCharacterText, getVillage } from "@/lib/data";
import { useLocale } from "@/lib/i18n/context";
import { josa } from "@/lib/survey/josa";
import { isComplete, QUESTIONS, renderText, SECTION_LABELS } from "@/lib/survey/questions";
import type { Answers, CharacterText, Parts, Village } from "@/lib/types";
import "./survey.css";
import { emptyProgress, type JoinProgress, loadProgress, saveProgress } from "./progress";

type Stage = "loading" | "missing" | "intro" | "survey" | "reveal" | "done";

const PART_LABELS: Record<keyof Parts, string> = {
  body: "몸",
  eyes: "눈",
  mouth: "입",
  item: "손에 든 물건",
  acc: "머리 소품",
  icon: "아이콘",
};

/** LLM 함수가 없거나 실패할 때 쓰는 기본 문구 */
const FALLBACK_TEXT: CharacterText = {
  nameCandidates: ["몽글이", "반짝이", "두둥이"],
  intro: "같이 있으면 편한 친구",
  lines: ["안녕!", "오늘 뭐 해?", "가자!"],
};

const NAME_MAX = 8;
const NICKNAME_MAX = 10;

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
        <Character parts={answersToParts({})} size={160} />
        <div className="flex flex-col gap-2">
          <p className="text-sm text-[#C96A12]">{owner}네 마을 주민 모집 중</p>
          <h1 className="text-2xl leading-snug font-bold">
            {owner}
            {josa(owner, "은", "는")}
            <br />
            어떤 사람 같아요?
          </h1>
          <p className="text-sm opacity-70">
            질문 20개에 답하면 그 답대로 캐릭터가 만들어져서
            <br />
            {owner}네 마을에 살게 돼요. 2~3분 걸려요.
          </p>
        </div>
        <button className="btn-primary w-full" onClick={() => setStage("survey")}>
          시작하기
        </button>
        <p className="text-xs opacity-50">누가 뭐라고 답했는지는 {owner}만 볼 수 있어요.</p>
      </main>
    );
  }

  if (stage === "survey") {
    return (
      <Survey
        owner={owner}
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

  return (
    <Done
      villageId={villageId}
      owner={owner}
      residentId={progress.residentId}
      parts={answersToParts(progress.answers)}
    />
  );
}

function Missing() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-lg font-bold">없는 마을이에요</p>
      <p className="text-sm opacity-70">링크를 한 번 더 확인해 주세요.</p>
      <Link href="/" className="btn-secondary">
        내 마을 만들기
      </Link>
    </main>
  );
}

/* ───────────────────────── 설문 ───────────────────────── */

function Survey({
  owner,
  progress,
  onChange,
  onFinish,
}: {
  owner: string;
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
      {/* 위쪽: 답할 때마다 파츠가 붙는 캐릭터 */}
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
              className="h-full rounded-full bg-[#F08A24] transition-all duration-300"
              style={{ width: `${((index + (answers[q.id] ? 1 : 0)) / QUESTIONS.length) * 100}%` }}
            />
          </div>
          <span className="w-12 text-right text-xs tabular-nums opacity-60">
            {index + 1} / {QUESTIONS.length}
          </span>
        </div>
        <div className="relative">
          <Character parts={parts} size={140} animateParts />
          {toast && (
            <span className="absolute top-1/2 left-full ml-1 animate-[toast_1.4s_ease-out] rounded-full bg-[#F08A24] px-2.5 py-1 text-xs font-bold whitespace-nowrap text-white">
              {toast}
            </span>
          )}
        </div>
      </div>

      {/* 문항 카드 */}
      <section key={q.id} className="flex flex-1 flex-col gap-4 px-5 pt-2 pb-8 animate-[card-in_240ms_ease-out]">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#C96A12]">
            Q{index + 1} · {SECTION_LABELS[q.section]}
          </span>
          <h2 className="text-xl leading-snug font-bold break-keep">{renderText(q.template, owner)}</h2>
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
                      ? "border-[#F08A24] bg-[#FFF4E6] text-[#4A3222]"
                      : "border-black/5 bg-white"
                  }`}
                >
                  {renderText(o.template, owner)}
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
          className="w-full rounded-2xl border-2 border-black/5 bg-white px-4 py-3.5 pr-14 text-[15px] outline-none focus:border-[#F08A24]"
        />
        <span className="absolute top-1/2 right-4 -translate-y-1/2 text-xs tabular-nums opacity-50">
          {length}/{maxLength}
        </span>
      </div>
      <p className="text-xs opacity-50">욕이나 너무 심한 말은 저장되지 않아요. 안 써도 괜찮아요.</p>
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
  const [text, setText] = useState<CharacterText | null>(null);
  const [name, setName] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [nickname, setNickname] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const locale = useLocale();

  // 이름 후보·소개·대사 (실패하면 기본 문구)
  useEffect(() => {
    let alive = true;
    generateCharacterText(answers, locale)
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
  }, [answers, locale]);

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
      setError(e instanceof Error ? e.message : "보내지 못했어요. 한 번 더 눌러 주세요.");
      setSending(false);
    }
  };

  return (
    <main className="flex flex-1 flex-col items-center gap-5 px-5 pt-6 pb-10">
      <div className="flex flex-col items-center gap-1 text-center">
        <p className="text-sm font-semibold text-[#C96A12]">내가 본 {owner}</p>
        <h1 className="text-xl font-bold">완성! 이렇게 생겼어요</h1>
      </div>

      {/* 마지막 답을 내면 통통 튀면서 완성을 알린다 */}
      <Character parts={parts} size={210} bounce />

      {text && (
        <p className="rounded-2xl bg-white px-4 py-2 text-center text-sm">“{text.intro}”</p>
      )}

      <section className="flex w-full flex-col gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-sm font-bold">캐릭터 이름 지어 주기</h2>
          <p className="text-xs opacity-60">내 이름 말고, 방금 그린 {owner} 캐릭터에 붙일 이름이에요.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(text?.nameCandidates ?? []).map((c) => (
            <button
              key={c}
              onClick={() => setName(c)}
              className={`rounded-full border-2 px-3.5 py-1.5 text-sm ${
                trimmedName === c ? "border-[#F08A24] bg-[#FFF4E6] font-bold" : "border-black/5 bg-white"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <input
          value={name}
          onChange={(e) => setName([...e.target.value].slice(0, NAME_MAX).join(""))}
          placeholder="직접 써도 돼요"
          className="rounded-2xl border-2 border-black/5 bg-white px-4 py-3 text-[15px] outline-none focus:border-[#F08A24]"
        />
      </section>

      <section className="flex w-full flex-col gap-2">
        <h2 className="text-sm font-bold">보낸 사람</h2>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: true, label: "익명" },
            { value: false, label: "닉네임 공개" },
          ].map((o) => (
            <button
              key={o.label}
              onClick={() => setAnonymous(o.value)}
              className={`rounded-2xl border-2 py-3 text-sm font-medium ${
                anonymous === o.value ? "border-[#F08A24] bg-[#FFF4E6] font-bold" : "border-black/5 bg-white"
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
            className="rounded-2xl border-2 border-black/5 bg-white px-4 py-3 text-[15px] outline-none focus:border-[#F08A24]"
          />
        )}
        <p className="text-xs opacity-50">
          {anonymous ? "누가 그렸는지 안 보여요." : "캐릭터 프로필에 'from. 닉네임'으로 나와요."}
        </p>
      </section>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex w-full flex-col gap-2">
        <button className="btn-primary" disabled={!canSend} onClick={send}>
          {sending ? "보내는 중…" : `${owner}네 마을로 보내기`}
        </button>
        <button className="py-2 text-sm opacity-60" onClick={onBack}>
          답 고치기
        </button>
      </div>
    </main>
  );
}

/* ───────────────────────── 완료 ───────────────────────── */

function Done({
  villageId,
  owner,
  residentId,
  parts,
}: {
  villageId: string;
  owner: string;
  residentId: string | null;
  parts: Parts;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
      <div className="animate-[bounce-in_600ms_ease-out]">
        <Character parts={parts} size={160} />
      </div>
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-bold">보냈어요</h1>
        <p className="text-sm opacity-70">
          내 캐릭터가 {owner}네 마을에 들어갔어요.
        </p>
      </div>
      <div className="flex w-full flex-col gap-2">
        <Link
          href={residentId ? `/v/${villageId}?welcome=${residentId}` : `/v/${villageId}`}
          className="btn-secondary"
        >
          마을 보러 가기
        </Link>
      </div>
      {/* 주인에게 입주 알리기: 리포트 조건을 채운 순간 주인을 다시 불러온다 */}
      <NotifyOwnerCard villageId={villageId} owner={owner} />
      <div className="mt-4 flex w-full flex-col gap-2 rounded-3xl bg-white p-5">
        <p className="text-sm font-bold">내 마을도 만들어 볼래요?</p>
        <p className="text-xs opacity-60">링크를 보내면 친구들이 내 캐릭터를 만들어 줘요.</p>
        <Link href="/" className="btn-primary">
          나도 마을 만들기
        </Link>
      </div>
    </main>
  );
}
