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
import { useLocale, useMessages } from "@/lib/i18n/context";
import { HOME_PATH, type Locale, toLocale } from "@/lib/i18n/locale";
import { keepWords } from "@/lib/i18n/messages/common";
import { joinText, NAME_MAX, NICKNAME_MAX } from "@/lib/i18n/messages/survey";
import { isComplete, questionsFor, renderText, sectionLabel } from "@/lib/survey/questions";
import type { Answers, CharacterText, Parts, Village } from "@/lib/types";
import "./survey.css";
import { emptyProgress, type JoinProgress, loadProgress, saveProgress } from "./progress";

type Stage = "loading" | "missing" | "intro" | "survey" | "reveal" | "done";

/** 문항 수 (id·순서는 언어와 상관없이 같다) */
const QUESTION_COUNT = questionsFor("ko").length;

export function JoinFlow({ villageId }: { villageId: string }) {
  const [stage, setStage] = useState<Stage>("loading");
  const [village, setVillage] = useState<Village | null>(null);
  const [progress, setProgress] = useState<JoinProgress>(emptyProgress);
  const locale = useLocale();
  const t = useMessages(joinText);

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
    const [title1, title2] = t.introTitle(owner);
    const [desc1, desc2] = t.introDesc(owner);
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
        <Character parts={answersToParts({})} size={160} locale={locale} />
        <div className="flex flex-col gap-2">
          <p className="text-sm text-[#C96A12]">{t.recruiting(owner)}</p>
          <h1 className="text-2xl leading-snug font-bold">
            {title1}
            <br />
            {title2}
          </h1>
          <p className="text-sm opacity-70">
            {desc1}
            <br />
            {desc2}
          </p>
        </div>
        <button className="btn-primary w-full" onClick={() => setStage("survey")}>
          {t.start}
        </button>
        <p className="text-xs opacity-50">{t.privacy(owner)}</p>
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
        villageLocale={toLocale(village.locale)}
        owner={owner}
        answers={progress.answers as Answers}
        onBack={() => {
          update({ ...progress, index: QUESTION_COUNT - 1 });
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
  const locale = useLocale();
  const t = useMessages(joinText);
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-lg font-bold">{t.missingTitle}</p>
      <p className="text-sm opacity-70">{t.missingDesc}</p>
      <Link href={HOME_PATH[locale]} className="btn-secondary">
        {t.makeMyVillage}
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
  const locale = useLocale();
  const t = useMessages(joinText);
  const QUESTIONS = questionsFor(locale);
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
      setToast(t.partToast(t.partLabels[part], !!answers[q.id]));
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
            aria-label={t.prevQuestion}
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
          <Character parts={parts} size={140} animateParts locale={locale} />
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
            Q{index + 1} · {sectionLabel(q.section, locale)}
          </span>
          <h2 className={`text-xl leading-snug font-bold ${keepWords(locale)}`}>{renderText(q.template, owner)}</h2>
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
  const t = useMessages(joinText);
  const [value, setValue] = useState(initial);
  const length = [...value].length;
  const label = isLast ? t.finish : value.trim() ? t.next : t.skip;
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
      <p className="text-xs opacity-50">{t.textHint}</p>
      <button type="submit" className="btn-primary">
        {label}
      </button>
    </form>
  );
}

/* ─────────────────── 캐릭터 공개 + 보내기 ─────────────────── */

function Reveal({
  villageId,
  villageLocale,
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
  /** 글자 수 제한은 서버처럼 마을 언어 기준 (방문자가 언어를 바꿔 봐도 서버에서 막히지 않게) */
  villageLocale: Locale;
}) {
  const parts = answersToParts(answers);
  const [text, setText] = useState<CharacterText | null>(null);
  const [name, setName] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [nickname, setNickname] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const locale = useLocale();
  const t = useMessages(joinText);
  const fallback = t.fallbackText;

  // 이름 후보·소개·대사 (실패하면 기본 문구)
  useEffect(() => {
    let alive = true;
    generateCharacterText(answers, locale)
      .catch(() => fallback)
      .then((made) => {
        if (!alive) return;
        const safe = made?.nameCandidates?.length ? made : fallback;
        setText(safe);
        setName((n) => n || safe.nameCandidates[0]);
      });
    return () => {
      alive = false;
    };
  }, [answers, locale, fallback]);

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
      setError(e instanceof Error ? e.message : t.sendError);
      setSending(false);
    }
  };

  return (
    <main className="flex flex-1 flex-col items-center gap-5 px-5 pt-6 pb-10">
      <div className="flex flex-col items-center gap-1 text-center">
        <p className="text-sm font-semibold text-[#C96A12]">{t.revealEyebrow(owner)}</p>
        <h1 className="text-xl font-bold">{t.revealTitle}</h1>
      </div>

      {/* 마지막 답을 내면 통통 튀면서 완성을 알린다 */}
      <Character parts={parts} size={210} bounce locale={locale} />

      {text && (
        <p className="rounded-2xl bg-white px-4 py-2 text-center text-sm">“{text.intro}”</p>
      )}

      <section className="flex w-full flex-col gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-sm font-bold">{t.nameTitle}</h2>
          <p className="text-xs opacity-60">{t.nameDesc(owner)}</p>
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
          onChange={(e) => setName([...e.target.value].slice(0, NAME_MAX[villageLocale]).join(""))}
          placeholder={t.namePlaceholder}
          className="rounded-2xl border-2 border-black/5 bg-white px-4 py-3 text-[15px] outline-none focus:border-[#F08A24]"
        />
      </section>

      <section className="flex w-full flex-col gap-2">
        <h2 className="text-sm font-bold">{t.senderTitle}</h2>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: true, label: t.anonymous },
            { value: false, label: t.showNickname },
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
            onChange={(e) => setNickname([...e.target.value].slice(0, NICKNAME_MAX[villageLocale]).join(""))}
            placeholder={t.nicknamePlaceholder(owner)}
            className="rounded-2xl border-2 border-black/5 bg-white px-4 py-3 text-[15px] outline-none focus:border-[#F08A24]"
          />
        )}
        <p className="text-xs opacity-50">
          {anonymous ? t.anonymousHint : t.nicknameHint}
        </p>
      </section>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex w-full flex-col gap-2">
        <button className="btn-primary" disabled={!canSend} onClick={send}>
          {sending ? t.sending : t.send(owner)}
        </button>
        <button className="py-2 text-sm opacity-60" onClick={onBack}>
          {t.editAnswers}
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
  const locale = useLocale();
  const t = useMessages(joinText);
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
      <div className="animate-[bounce-in_600ms_ease-out]">
        <Character parts={parts} size={160} locale={locale} />
      </div>
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-bold">{t.doneTitle}</h1>
        <p className="text-sm opacity-70">{t.doneDesc(owner)}</p>
      </div>
      {/* 주인에게 입주 알리기: 리포트 조건을 채운 순간 주인을 다시 불러온다 */}
      <NotifyOwnerCard villageId={villageId} owner={owner} />
      {/* 친구를 새 마을 주인으로: 답을 마친 지금이 제일 해 보고 싶은 순간이라 마을 보러 가기보다 위에 둔다 */}
      <div className="flex w-full flex-col gap-2 rounded-3xl border-2 border-[#F5A04A] bg-white p-5">
        <p className="text-base font-bold">{t.ctaTitle}</p>
        <p className="text-xs leading-relaxed opacity-60">{t.ctaDesc}</p>
        <Link href={HOME_PATH[locale]} className="btn-primary">
          {t.ctaButton}
        </Link>
      </div>
      <Link
        href={residentId ? `/v/${villageId}?welcome=${residentId}` : `/v/${villageId}`}
        className="btn-secondary w-full"
      >
        {t.goVillage}
      </Link>
    </main>
  );
}
