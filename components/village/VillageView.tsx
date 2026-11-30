"use client";
/**
 * 2D 마을 화면 (담당: B). 주민 산책, 말풍선, 프로필 카드, 빈 집, 이장님 집, 공유.
 * 주민 목록은 처음에 한 번만 불러온다 (Firestore 하루 읽기 제한).
 */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Character } from "@/components/character/Character";
import { SaveVillageStoryButton } from "@/components/share/StoryButtons";
import "@/components/survey/survey.css";
import { MIN_RESIDENTS_FOR_REPORT } from "@/lib/constants";
import { getVillage, listResidents, mayorHouseState, newResidentsSinceReport } from "@/lib/data";
import { useLocale, useMessages } from "@/lib/i18n/context";
import { HOME_PATH, type Locale } from "@/lib/i18n/locale";
import { keepWords } from "@/lib/i18n/messages/common";
import { villageText } from "@/lib/i18n/messages/village";
import { optionLabel } from "@/lib/survey/questions";
import { ROLE, TAG_QUESTIONS } from "@/lib/survey/roles";
import type { Resident, Village } from "@/lib/types";
import { useIsOwner } from "@/lib/useOwnerVillage";
import { chatChance, MAYOR_SPOT, placeResidents, type Placed, seeded } from "./layout";
import { House, MayorHouse, RecruitSign, SceneBackground } from "./scene";
import "./village.css";

type Loaded = { village: Village; residents: Resident[] };

/** 이장님 말풍선 키 (주민 id 와 겹치지 않는 값) */
const MAYOR_ID = "__mayor__";
/** 2초마다 이장님이 인사할 확률 */
const MAYOR_CHAT_CHANCE = 0.25;

/** 성격 태그 id → 글 (태그 문항 중 그 id를 가진 문항에서 찾는다) */
function tagLabel(id: string, locale: Locale) {
  for (const q of TAG_QUESTIONS) {
    const label = optionLabel(q, id, locale);
    if (label !== id) return label;
  }
  return id;
}

export function VillageView({ villageId }: { villageId: string }) {
  const [data, setData] = useState<Loaded | null | "missing">(null);
  const [selected, setSelected] = useState<Resident | null>(null);
  const [welcomeId, setWelcomeId] = useState<string | null>(null);
  const [bubbles, setBubbles] = useState<Record<string, { text: string; key: number }>>({});
  const [copied, setCopied] = useState(false);
  const locale = useLocale();
  const t = useMessages(villageText);
  const { welcomeBubble } = t;

  useEffect(() => {
    let alive = true;
    Promise.all([getVillage(villageId), listResidents(villageId)]).then(([village, residents]) => {
      if (!alive) return;
      setData(village ? { village, residents } : "missing");
      // 방금 입주한 주민 등장 연출 (?welcome=주민id)
      const welcome = new URLSearchParams(window.location.search).get("welcome");
      if (welcome && residents.some((r) => r.id === welcome)) {
        setWelcomeId(welcome);
        setBubbles({ [welcome]: { text: welcomeBubble, key: Date.now() } });
      }
    });
    return () => {
      alive = false;
    };
  }, [villageId, welcomeBubble]);

  const residents = data && data !== "missing" ? data.residents : null;

  // 이장님 (특별 캐릭터): 결제해서 리포트가 만들어지면 이장님 집 주변 광장을 산책하며 인사한다
  const mayorWalker = useMemo((): Placed | null => {
    if (!data || data === "missing") return null;
    const { village } = data;
    if (mayorHouseState(village) !== "done" || !village.specialParts) return null;
    return {
      resident: {
        id: MAYOR_ID,
        villageId: village.id,
        parts: village.specialParts,
        name: t.mayorName(village.ownerName),
        intro: "",
        lines: t.mayorLines(village.ownerName),
        title: "",
        tags: [],
        scene: null,
        chatStyle: "",
        closeness: "",
        nickname: null,
        createdAt: 0,
      },
      // 집 바로 앞 광장에서 시작해 그 주변을 거닌다
      home: { x: MAYOR_SPOT.x + 12, y: MAYOR_SPOT.y + 6 },
      hasHouse: false,
    };
  }, [data, t]);

  // 말풍선: 타이머 하나로 2초마다 주민별 확률(Q5 단톡방)에 따라 한 명씩 말하게 한다. 이장님은 고정 확률로 인사
  useEffect(() => {
    if (!residents?.length && !mayorWalker) return;
    const timer = setInterval(() => {
      const speakers = (residents ?? []).filter((r) => r.lines.length && Math.random() < chatChance(r.chatStyle));
      if (mayorWalker && Math.random() < MAYOR_CHAT_CHANCE) speakers.push(mayorWalker.resident);
      if (!speakers.length) return;
      const r = speakers[Math.floor(Math.random() * speakers.length)];
      const text = r.lines[Math.floor(Math.random() * r.lines.length)];
      setBubbles((b) => ({ ...b, [r.id]: { text, key: Date.now() } }));
    }, 2000);
    return () => clearInterval(timer);
  }, [residents, mayorWalker]);

  const greetMayor = () => {
    if (!mayorWalker) return;
    const lines = mayorWalker.resident.lines;
    const text = lines[Math.floor(Math.random() * lines.length)];
    setBubbles((b) => ({ ...b, [MAYOR_ID]: { text, key: Date.now() } }));
  };

  const layout = useMemo(() => (residents ? placeResidents(residents) : null), [residents]);
  const owner = useIsOwner(villageId);

  if (data === null) return <main className="flex-1" />;
  if (data === "missing") {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-lg font-bold">{t.missingTitle}</p>
        <Link href={HOME_PATH[locale]} className="btn-secondary">
          {t.makeMyVillage}
        </Link>
      </main>
    );
  }

  const { village } = data;
  const count = data.residents.length;
  const mayor = mayorHouseState(village);
  const newCount = newResidentsSinceReport(village);
  /** 위 칸에 주인이 할 일(주황 버튼)이 있는지: 리포트 열기, 리포트 다시 받기 */
  const ownerTask = owner && (mayor === "building" || (mayor === "done" && newCount > 0));
  const left = Math.max(0, MIN_RESIDENTS_FOR_REPORT - count);
  const joinUrl = typeof window === "undefined" ? "" : `${window.location.origin}/v/${villageId}/join`;
  const newSince = t.newSince(newCount);

  const share = async () => {
    // 링크만 공유한다. 문구를 같이 넘기면 공유 창의 "복사"가 문구+링크를 한꺼번에 복사한다.
    // 카톡·인스타는 링크 미리보기 제목("○○네 마을 주민 모집 중")이 따로 뜬다
    const shareData = {
      url: joinUrl,
    };
    try {
      if (navigator.share) return await navigator.share(shareData);
    } catch {
      return; // 공유 창을 닫은 경우
    }
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt(t.copyPrompt, joinUrl);
    }
  };

  return (
    <main className="flex flex-1 flex-col">
      <header className="flex items-end justify-between px-5 pt-5 pb-3">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo.webp" alt={t.logoAlt} width={960} height={355} className="mb-0.5 h-9 w-auto" />
          <h1 className="text-xl font-bold">{t.villageTitle(village.ownerName)}</h1>
        </div>
        <span className="shrink-0 rounded-full bg-white px-3 py-1 text-sm font-bold">{t.residentCount(count)}</span>
      </header>

      {/* 마을 지도 */}
      <div className="relative mx-3 aspect-[300/440] overflow-hidden rounded-3xl border-4 border-white shadow-sm">
        <SceneBackground />

        {/* 빈 집 자리 */}
        {layout?.emptyLots.map((s) => (
          <Abs key={`${s.x}-${s.y}`} x={s.x} y={s.y} z={1}>
            <House empty size={44} />
          </Abs>
        ))}

        {/* 이장님 집 */}
        <Abs x={MAYOR_SPOT.x} y={MAYOR_SPOT.y} z={Math.round(MAYOR_SPOT.y)}>
          <div className="flex flex-col items-center">
            <MayorHouse state={mayor} size={84} locale={locale} />
            <span className="-mt-1 rounded-full bg-white/85 px-2 text-[10px] font-bold whitespace-nowrap">{t.mayorHouse}</span>
          </div>
        </Abs>

        {count === 0 && (
          <Abs x={50} y={70} z={60}>
            <RecruitSign locale={locale} />
          </Abs>
        )}

        {/* 주민 집 */}
        {layout?.placed
          .filter((p) => p.hasHouse)
          .map((p, i) => (
            <Abs key={`h-${p.resident.id}`} x={p.home.x} y={p.home.y} z={Math.round(p.home.y)}>
              <House color={i} size={48} />
            </Abs>
          ))}

        {/* 주민 */}
        {layout?.placed.map((p) => (
          <Walker
            key={p.resident.id}
            placed={p}
            arriving={p.resident.id === welcomeId}
            bubble={bubbles[p.resident.id]}
            onTap={() => setSelected(p.resident)}
          />
        ))}

        {mayorWalker && (
          <Walker
            placed={mayorWalker}
            arriving={false}
            bubble={bubbles[MAYOR_ID]}
            onTap={greetMayor}
            crown
          />
        )}
      </div>

      {/* 리포트까지 남은 인원 · 이장님 집 상태. 주인에게는 할 일을 버튼으로, 손님에게는 작은 링크로 */}
      <section className="mx-5 mt-4 flex flex-col gap-2 rounded-2xl bg-white p-4">
        {mayor === "empty" && (
          <>
            <p className="text-sm font-bold">{t.leftToBuild(left)}</p>
            <div className="flex gap-1.5">
              {Array.from({ length: MIN_RESIDENTS_FOR_REPORT }, (_, i) => (
                <span key={i} className={`h-2.5 flex-1 rounded-full ${i < count ? "bg-[#F08A24]" : "bg-black/10"}`} />
              ))}
            </div>
            <p className={`text-xs ${keepWords(locale)} opacity-60`}>{t.minHint(MIN_RESIDENTS_FOR_REPORT)}</p>
          </>
        )}
        {mayor === "building" && (
          <>
            <p className="text-sm font-bold">{t.building}</p>
            <p className={`text-xs ${keepWords(locale)} opacity-60`}>{t.buildingDesc(count)}</p>
            {owner ? (
              <Link href={`/v/${villageId}/report`} className="btn-primary mt-1">
                {t.openReport}
              </Link>
            ) : (
              <OwnerHint href={`/v/${villageId}/report`}>{t.hintOpenReport}</OwnerHint>
            )}
          </>
        )}
        {mayor === "done" && (
          <>
            <p className="text-sm font-bold">{t.mayorMovedIn}</p>
            {newCount > 0 ? (
              <>
                <p className={`text-xs ${keepWords(locale)} opacity-60`}>
                  {newSince[0]}
                  <b className="text-[#C96A12]">{newSince[1]}</b>
                  {newSince[2]}
                  {owner && t.newSinceOwner}
                </p>
                {owner ? (
                  <>
                    <Link href={`/v/${villageId}/unlock`} className="btn-primary mt-1">
                      {t.reportAgain}
                    </Link>
                    <Link
                      href={`/v/${villageId}/report`}
                      className="self-center py-1 text-xs font-semibold text-[#8A7360] underline underline-offset-2"
                    >
                      {t.lastReport}
                    </Link>
                  </>
                ) : (
                  <OwnerHint href={`/v/${villageId}/unlock`}>{t.hintReportAgain}</OwnerHint>
                )}
              </>
            ) : owner ? (
              <Link href={`/v/${villageId}/report`} className="btn-secondary mt-1">
                {t.seeReport}
              </Link>
            ) : (
              <OwnerHint href={`/v/${villageId}/report`}>{t.hintSeeReport}</OwnerHint>
            )}
          </>
        )}
      </section>

      <div className="flex flex-col gap-2 px-5 pt-4 pb-8">
        <button className={ownerTask ? "btn-secondary" : "btn-primary"} onClick={share}>
          {copied ? t.linkCopied : t.shareLink}
        </button>
        <SaveVillageStoryButton
          villageId={villageId}
          ownerName={village.ownerName}
          residents={data.residents}
          mayor={mayor}
        />
        {owner ? (
          <Link href={`/v/${villageId}/owner`} className="btn-secondary">
            {t.manage}
          </Link>
        ) : (
          <Link href={`/v/${villageId}/join`} className="btn-secondary">
            {t.joinThis}
          </Link>
        )}

        {/* 구경 온 친구를 새 마을 주인으로: 설문 완료 화면의 "내 마을도 만들어 볼래요?" 카드와 같은 모양 */}
        {!owner && (
          <div className="mt-4 flex flex-col gap-2 rounded-3xl bg-white p-5">
            <p className="text-base font-bold">{t.ctaTitle}</p>
            <p className="text-xs leading-relaxed opacity-60">{t.ctaDesc(MIN_RESIDENTS_FOR_REPORT)}</p>
            <Link href={HOME_PATH[locale]} className="btn-primary">
              {t.ctaButton}
            </Link>
          </div>
        )}
      </div>

      {selected && <ProfileCard resident={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}

/** 지도 위 % 좌표에 가운데-아래 기준으로 놓는다 */
function Abs({ x, y, z, children }: { x: number; y: number; z: number; children: React.ReactNode }) {
  return (
    <div className="absolute" style={{ left: `${x}%`, top: `${y}%`, zIndex: z, transform: "translate(-50%, -85%)" }}>
      {children}
    </div>
  );
}

function Walker({
  placed,
  arriving,
  bubble,
  onTap,
  crown = false,
}: {
  placed: Placed;
  arriving: boolean;
  bubble?: { text: string; key: number };
  onTap: () => void;
  /** 이장님 (특별 캐릭터) */
  crown?: boolean;
}) {
  const { resident, home } = placed;
  const locale = useLocale();
  const t = villageText[locale];
  // 집 앞에서 시작해 주변을 랜덤하게 거닌다 (id로 정해져서 늘 같은 경로)
  const motion = useMemo(() => {
    const r = seeded(resident.id);
    // ±25px: 가장자리 집 주민도 지도 밖으로 나가지 않을 만큼
    const d = () => `${Math.round((r() - 0.5) * 50)}px`;
    return {
      "--x1": d(),
      "--y1": d(),
      "--x2": d(),
      "--y2": d(),
      "--x3": d(),
      "--y3": d(),
      "--dur": `${7 + r() * 6}s`,
      "--delay": `${-r() * 6}s`,
    } as React.CSSProperties;
  }, [resident.id]);
  const y = Math.min(home.y + (placed.hasHouse ? 7 : 0), 97);

  return (
    <div className="absolute" style={{ left: `${home.x}%`, top: `${y}%`, zIndex: 100 + Math.round(y) }}>
      <div className="vl-walker" style={motion}>
        <button
          onClick={onTap}
          aria-label={crown ? t.greetAria(resident.name) : t.profileAria(resident.name)}
          className={`relative block -translate-x-1/2 -translate-y-full ${arriving ? "vl-arrive" : ""}`}
        >
          {bubble && (
            <span
              key={bubble.key}
              // 영어·일본어 대사는 길어서(영어 최대 40자) 한 줄로 두면 지도 밖으로 나간다. 한국어 말고는 말풍선 폭에서 접는다
              className={`vl-bubble pointer-events-none absolute bottom-full left-1/2 mb-0.5 max-w-36 rounded-xl bg-white px-2 py-1 text-[11px] leading-tight font-medium shadow ${
                locale === "ko" ? "whitespace-nowrap" : "w-max text-center"
              }`}
            >
              {bubble.text}
            </span>
          )}
          <span className="vl-bob block">
            <Character parts={resident.parts} size={crown ? 68 : 60} crown={crown} title={resident.name} />
          </span>
          <span className="absolute top-full left-1/2 -translate-x-1/2 rounded-full bg-white/80 px-1.5 text-[9px] font-bold whitespace-nowrap">
            {resident.name}
          </span>
        </button>
      </div>
    </div>
  );
}

function ProfileCard({ resident, onClose }: { resident: Resident; onClose: () => void }) {
  const locale = useLocale();
  const t = villageText[locale];
  const title = resident.title ? optionLabel(ROLE.award, resident.title, locale) : null;
  return (
    <div className="fixed inset-0 z-[1000] flex items-end justify-center bg-black/40" onClick={onClose}>
      <div
        className="vl-sheet flex w-full max-w-md flex-col items-center gap-3 rounded-t-3xl bg-background px-6 pt-6 pb-[calc(5rem+env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={t.profileDialog(resident.name)}
      >
        <Character parts={resident.parts} size={150} />
        {title && (
          <span className="rounded-full bg-[#F08A24] px-3 py-0.5 text-xs font-bold text-white">{title}</span>
        )}
        <h2 className="text-xl font-bold">{resident.name}</h2>
        <p className="text-center text-sm">“{resident.intro}”</p>
        {resident.tags.length > 0 && (
          <div className="flex flex-wrap justify-center gap-1.5">
            {resident.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-white px-2.5 py-1 text-xs">
                #{tagLabel(tag, locale)}
              </span>
            ))}
          </div>
        )}
        {resident.scene && (
          <div className="w-full rounded-2xl bg-white px-4 py-3 text-center">
            <p className="text-[11px] opacity-50">{t.sceneOfYear}</p>
            <p className="text-sm font-bold">{resident.scene}</p>
          </div>
        )}
        <p className="rounded-full bg-[#FFE3C2] px-3.5 py-1 text-sm font-bold text-[#B45A0C]">
          {resident.nickname ? t.from(resident.nickname) : t.anonymousFriend}
        </p>
        <button className="btn-secondary w-full" onClick={onClose}>
          {t.close}
        </button>
      </div>
    </div>
  );
}

/** 손님 화면에서 주인에게만 필요한 작은 링크 (다른 기기에서 로그인 없이 연 주인을 위해 남겨 둔다) */
function OwnerHint({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="self-start pt-0.5 text-xs font-semibold text-[#8A7360] underline underline-offset-2">
      {children}
    </Link>
  );
}
