/**
 * 9:16 스토리 이미지 그림 (담당: B). 1080 x 1920 SVG.
 * 하단에 서비스 주소를 넣어서 공유 자체가 주민 모집 광고가 되게 한다 (기획서 "공유와 확산").
 *
 * 이미지는 화면과 따로(createRoot) 그려서 useLocale() 이 닿지 않는다. 그래서 locale 을 props 로 받는다 (안 주면 한국어).
 * SVG 글자는 줄바꿈이 없어서 글이 긴 영어·일본어는 어림 폭(textWidth)으로 글자 크기를 정한다. 한국어는 예전 글자 수 기준 그대로.
 */
import { Character, CHARACTER_VIEWBOX } from "@/components/character/Character";
import {
  abilityRows,
  CARD_YEAR,
  SnowGlyph,
  specialTitle,
  SunGlyph,
} from "@/components/character/SpecialCard";
import { MAYOR_SPOT, placeResidents, SCENE } from "@/components/village/layout";
import { House, MayorHouse, SceneBackground } from "@/components/village/scene";
import type { Locale } from "@/lib/i18n/locale";
import { cardText } from "@/lib/i18n/messages/card";
import { shareText } from "@/lib/i18n/messages/share";
import { warmthLabel } from "@/lib/report/card";
import { choiceText } from "@/lib/report/labels";
import type { MayorHouseState, QuestionId, Resident, SpecialCharacter, TopChoice } from "@/lib/types";
import { ROLE } from "@/lib/survey/roles";
import { STORY, storyFont } from "./exportStory";

const INK = "#5A3E2B";
const charHeight = (w: number) => (w * CHARACTER_VIEWBOX.height) / CHARACTER_VIEWBOX.width;

/**
 * 어림 글자 폭 (px). 그려 보기 전에는 폭을 알 수 없어서 굵은 글씨 기준으로 넉넉히 어림한다.
 * 한글·한자·가나·전각은 1em, 공백 0.3em, 대문자·숫자 0.68em, 나머지 라틴 0.58em
 */
function textWidth(text: string, size: number): number {
  let em = 0;
  for (const c of text) {
    if (/[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/.test(c)) em += 1;
    else if (c === " ") em += 0.3;
    else if (/[A-Z0-9]/.test(c)) em += 0.68;
    else em += 0.58;
  }
  return em * size;
}

/** maxWidth 안에 한 줄로 들어가는 가장 큰 글자 크기 (max ~ min) */
function fitWidth(text: string, maxWidth: number, max: number, min: number): number {
  const perPx = textWidth(text, 1);
  if (perPx === 0) return max;
  return Math.max(min, Math.min(max, Math.floor(maxWidth / perPx)));
}

/** 가장 작은 글자로도 넘치면 폭에 맞춰 눌러 담는다 (SVG textLength) */
function squeeze(text: string, size: number, maxWidth: number) {
  return textWidth(text, size) > maxWidth
    ? { textLength: maxWidth, lengthAdjust: "spacingAndGlyphs" as const }
    : {};
}

/**
 * 두 줄까지 접기 (영어·일본어 선택지처럼 긴 글). 영어는 단어 단위, 공백 없는 글은 글자 단위로 나눈다.
 * 한 줄에 들어가면 [글], 아니면 앞줄이 maxWidth 를 넘지 않게 가장 길게 자른 [앞, 뒤]
 */
function wrapTwo(text: string, size: number, maxWidth: number): string[] {
  if (textWidth(text, size) <= maxWidth) return [text];
  const spaced = text.includes(" ");
  const words = spaced ? text.split(" ") : [...text];
  const joiner = spaced ? " " : "";
  let cut = 1;
  for (let i = 1; i < words.length; i++) {
    if (textWidth(words.slice(0, i).join(joiner), size) <= maxWidth) cut = i;
    else break;
  }
  return [words.slice(0, cut).join(joiner), words.slice(cut).join(joiner)];
}

function Frame({ bg, locale, children }: { bg: string; locale: Locale; children: React.ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${STORY.width} ${STORY.height}`}
      width={STORY.width}
      height={STORY.height}
      fontFamily={storyFont(locale)}
    >
      <rect width={STORY.width} height={STORY.height} fill={bg} />
      {children}
    </svg>
  );
}

function Footer({ line1, site, y = 1790 }: { line1: string; site: string; y?: number }) {
  // 카드 안쪽 폭(912)에 들어가게 (한국어 문구는 늘 40)
  const size = fitWidth(line1, 860, 40, 28);
  return (
    <g textAnchor="middle">
      <text x={540} y={y} fontSize={size} fontWeight={800} fill={INK} {...squeeze(line1, size, 860)}>
        {line1}
      </text>
      <text x={540} y={y + 62} fontSize={34} fill={INK} opacity={0.6}>
        {site}
      </text>
    </g>
  );
}

/** 마을 전경: "○○네 마을 주민 N명" + 주민 모집 링크 */
export function VillageStory({
  ownerName,
  residents,
  mayor,
  site,
  locale = "ko",
}: {
  ownerName: string;
  residents: Resident[];
  mayor: MayorHouseState;
  site: string;
  locale?: Locale;
}) {
  const t = shareText[locale];
  const title = t.storyTitle(ownerName);
  const titleSize = locale === "ko" ? 88 : fitWidth(title, 940, 88, 56);
  const map = { x: 90, y: 330, w: 900, h: (900 * SCENE.height) / SCENE.width };
  const at = (xPct: number, yPct: number) => ({ x: map.x + (xPct / 100) * map.w, y: map.y + (yPct / 100) * map.h });
  const { placed, emptyLots } = placeResidents(residents);
  const charW = 150;
  const houseW = 140;
  const houseH = (houseW * 52) / 60;

  return (
    <Frame bg="#FDF8EE" locale={locale}>
      <g textAnchor="middle">
        <text
          x={540}
          y={180}
          fontSize={titleSize}
          fontWeight={900}
          fill={INK}
          {...(locale === "ko" ? {} : squeeze(title, titleSize, 940))}
        >
          {title}
        </text>
        <text x={540} y={268} fontSize={50} fontWeight={800} fill="#E07B12">
          {t.storyCount(residents.length)}
        </text>
      </g>

      <rect x={map.x - 12} y={map.y - 12} width={map.w + 24} height={map.h + 24} rx={56} fill="#fff" />
      <svg x={map.x} y={map.y} width={map.w} height={map.h} viewBox={`0 0 ${map.w} ${map.h}`}>
        <defs>
          <clipPath id="story-map">
            <rect width={map.w} height={map.h} rx={44} />
          </clipPath>
        </defs>
        <g clipPath="url(#story-map)">
          <SceneBackground x={0} y={0} width={map.w} height={map.h} className="" />
        </g>
      </svg>

      {emptyLots.map((s) => {
        const p = at(s.x, s.y);
        return (
          <g key={`e-${s.x}-${s.y}`} transform={`translate(${p.x - 60} ${p.y - 104 * 0.85})`}>
            <House empty size={120} />
          </g>
        );
      })}

      {(() => {
        const p = at(MAYOR_SPOT.x, MAYOR_SPOT.y);
        const w = 240;
        return (
          <g transform={`translate(${p.x - w / 2} ${p.y - (w * 92) / 100 * 0.85})`}>
            <MayorHouse state={mayor} size={w} locale={locale} />
          </g>
        );
      })()}

      {placed
        .filter((p) => p.hasHouse)
        .map((p, i) => {
          const c = at(p.home.x, p.home.y);
          return (
            <g key={`h-${p.resident.id}`} transform={`translate(${c.x - houseW / 2} ${c.y - houseH * 0.85})`}>
              <House color={i} size={houseW} />
            </g>
          );
        })}

      {[...placed]
        .sort((a, b) => a.home.y - b.home.y)
        .map((p) => {
          // 집 문을 가리지 않게 집 오른쪽 앞에 세운다
          const c = p.hasHouse
            ? at(Math.min(p.home.x + 6, 92), Math.min(p.home.y + 6, 97))
            : at(p.home.x, p.home.y);
          const h = charHeight(charW);
          // 이름표: 짧은 이름은 예전처럼 128, 긴 이름(영어 등)은 글 폭에 맞춰 늘린다
          const tagW = Math.max(128, Math.ceil(textWidth(p.resident.name, 26)) + 28);
          return (
            <g key={p.resident.id}>
              <g transform={`translate(${c.x - charW / 2} ${c.y - h})`}>
                <Character parts={p.resident.parts} size={charW} />
              </g>
              <rect x={c.x - tagW / 2} y={c.y + 2} width={tagW} height={38} rx={19} fill="#fff" opacity={0.9} />
              <text x={c.x} y={c.y + 31} textAnchor="middle" fontSize={26} fontWeight={800} fill={INK}>
                {p.resident.name}
              </text>
            </g>
          );
        })}

      <Footer line1={t.storyFooter(ownerName)} site={site} />
    </Frame>
  );
}

/** 특별 카드 스토리 배경 (등급 없이 한 가지) */
const SPECIAL_BG: [string, string] = ["#FFF3DC", "#FFD9A8"];
const ACCENT = "#C96A12";
const MUTED = "#8A7360";
const TRACK = "#EFE4D6";

/** 글자 수에 맞춰 줄이는 글자 크기 (SVG 글자는 줄바꿈이 없다). 한국어 기준 */
const fit = (text: string, sizes: [max: number, size: number][], min: number) =>
  sizes.find(([max]) => [...text].length <= max)?.[1] ?? min;

/** 특별 캐릭터 카드: 능력치 카드 모양, 하단에 "친구 N명이 만든 나" */
export function SpecialStory({
  special,
  ownerName,
  residentCount,
  site,
  title,
  locale = "ko",
}: {
  /** 예전 리포트는 withCardStats(report)로 빈 칸을 채워서 넘긴다 */
  special: SpecialCharacter;
  ownerName: string;
  residentCount: number;
  site: string;
  /** 리포트 분석 본문의 칭호. 없으면 키워드+어떤 사람 조합 */
  title?: string | null;
  locale?: Locale;
}) {
  const t = cardText[locale];
  const ko = locale === "ko";
  const [top, bottom] = SPECIAL_BG;
  const heading = title || specialTitle(special, locale) || t.defaultTitle;
  const charW = 520;
  const agreed = special.agreedCount ?? 0;
  const shift = special.impression ?? null;
  const abilities = special.abilities ?? null;
  const left = 130;
  const right = 950;

  const impressionBox = (x: number, label: string, pick: TopChoice | null, questionId: QuestionId) => {
    const answer = pick ? choiceText(questionId, pick.choiceId, ownerName, locale) : "—";
    const w = 360;
    const inner = w - 56;
    // 한국어는 예전 그대로 한 줄. 영어·일본어 선택지는 길어서, 한 줄에 안 들어가면 두 줄로 접는다
    const oneLine = ko ? fit(answer, [[8, 38], [10, 32]], 28) : fitWidth(answer, inner, 38, 30);
    const lines = ko || textWidth(answer, oneLine) <= inner ? [answer] : wrapTwo(answer, 26, inner);
    const answerSize = lines.length === 1 ? oneLine : 26;
    return (
      <g>
        <rect x={x} y={1050} width={w} height={180} rx={32} fill="#fff" />
        <text x={x + 28} y={1098} fontSize={28} fontWeight={700} fill={MUTED}>
          {label}
        </text>
        {lines.map((line, i) => (
          <text
            key={i}
            x={x + 28}
            y={lines.length === 1 ? 1152 : 1138 + i * 32}
            fontSize={answerSize}
            fontWeight={900}
            fill={INK}
            {...(ko ? {} : squeeze(line, answerSize, inner))}
          >
            {line}
          </text>
        ))}
        {pick && (
          <>
            <rect x={x + 28} y={1182} width={170} height={14} rx={7} fill={TRACK} />
            <rect
              x={x + 28}
              y={1182}
              width={(170 * pick.count) / Math.max(1, pick.answered)}
              height={14}
              rx={7}
              fill="#F5A04A"
            />
            <text x={x + w - 28} y={1196} textAnchor="end" fontSize={26} fill={MUTED}>
              {t.ratio(pick.answered, pick.count)}
            </text>
          </>
        )}
      </g>
    );
  };

  const barX = 205;
  const barW = 670;
  const warmth = abilities?.warmth ?? null;

  // 머리말: 찰떡 배지가 있으면 그 앞까지
  const header = t.yearHeader(CARD_YEAR, ownerName);
  const headerMax = (agreed > 0 ? right - 170 : right) - left;
  const headerSize = ko ? 36 : fitWidth(header, headerMax, 36, 26);
  const headingSize = ko ? fit(heading, [[9, 80], [12, 64]], 54) : fitWidth(heading, right - left, 80, 48);
  const agreedText = t.agreed(agreed);
  const agreedW = ko ? 150 : Math.max(150, Math.ceil(textWidth(agreedText, 32)) + 44);
  const friendsText = t.friendsBadge(residentCount);
  const friendsW = ko ? 200 : Math.max(200, Math.ceil(textWidth(friendsText, 26)) + 40);
  // 능력치 이름 칸: 영어·일본어 이름(Leadership, 不思議ちゃん度)은 길어서 막대를 오른쪽으로 민다
  const labelW = ko ? 155 : 255;
  const abilityBarX = left + labelW;
  const abilityBarW = 845 - abilityBarX;

  return (
    <Frame bg={top} locale={locale}>
      <defs>
        <linearGradient id="story-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <linearGradient id="story-frame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFD98A" />
          <stop offset="0.5" stopColor="#F5A04A" />
          <stop offset="1" stopColor="#F08A24" />
        </linearGradient>
        <radialGradient id="story-window" cx="0.5" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#FFF1D6" />
          <stop offset="1" stopColor="#FFD9A8" />
        </radialGradient>
        <linearGradient id="story-temp" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#BFE0FA" />
          <stop offset="0.5" stopColor="#FFE7B8" />
          <stop offset="1" stopColor="#F08A24" />
        </linearGradient>
        <linearGradient id="story-bar" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F5A04A" />
          <stop offset="1" stopColor="#F08A24" />
        </linearGradient>
      </defs>
      <rect width={STORY.width} height={STORY.height} fill="url(#story-bg)" />

      {/* 카드 테두리와 속지 */}
      <rect x={60} y={60} width={960} height={1800} rx={64} fill="url(#story-frame)" />
      <rect x={84} y={84} width={912} height={1752} rx={46} fill="#FFF8EC" />

      {/* 머리말: 연말 회고 + 칭호 + 찰떡 */}
      <text
        x={left}
        y={175}
        fontSize={headerSize}
        fontWeight={700}
        fill={MUTED}
        {...(ko ? {} : squeeze(header, headerSize, headerMax))}
      >
        {header}
      </text>
      {agreed > 0 && (
        <g textAnchor="middle">
          <rect x={right - agreedW} y={130} width={agreedW} height={62} rx={31} fill="#F08A24" />
          <text x={right - agreedW / 2} y={173} fontSize={32} fontWeight={800} fill="#fff">
            {agreedText}
          </text>
        </g>
      )}
      <text
        x={left}
        y={272}
        fontSize={headingSize}
        fontWeight={900}
        fill={INK}
        {...(ko ? {} : squeeze(heading, headingSize, right - left))}
      >
        {heading}
      </text>

      {/* 캐릭터 창 */}
      <rect x={left} y={320} width={right - left} height={660} rx={40} fill="url(#story-window)" stroke="#F5C98A" strokeWidth={5} />
      <g transform={`translate(${540 - charW / 2} 380)`}>
        <Character parts={special.parts} size={charW} crown />
      </g>
      <rect x={right - 20 - friendsW} y={910} width={friendsW} height={50} rx={25} fill="#fff" opacity={0.85} />
      <text x={right - 20 - friendsW / 2} y={944} textAnchor="middle" fontSize={26} fontWeight={700} fill={MUTED}>
        {friendsText}
      </text>

      {/* 첫인상 → 지금 */}
      {shift && (
        <g>
          <text x={left} y={1030} fontSize={30} fontWeight={800} fill={ACCENT}>
            {t.impressionTitle}
          </text>
          {impressionBox(left, t.before, shift.before, ROLE.impression)}
          <text x={540} y={1158} textAnchor="middle" fontSize={56} fontWeight={900} fill="#F08A24">
            →
          </text>
          {impressionBox(right - 360, t.after, shift.after, ROLE.now)}
        </g>
      )}

      {/* 성격 온도: 눈송이 ~ 해 */}
      {warmth !== null && (
        <g>
          <text x={left} y={1300} fontSize={30} fontWeight={800} fill={ACCENT}>
            {t.warmthTitle}
          </text>
          <text x={right} y={1300} textAnchor="end" fontSize={34} fontWeight={900} fill={INK}>
            {warmth}° · {warmthLabel(warmth, locale)}
          </text>
          <g transform={`translate(${left} 1322) scale(2.4)`}>
            <SnowGlyph />
          </g>
          <rect x={barX} y={1338} width={barW} height={26} rx={13} fill="url(#story-temp)" />
          <circle
            cx={barX + (barW * Math.min(100, Math.max(0, warmth))) / 100}
            cy={1351}
            r={24}
            fill={ACCENT}
            stroke="#fff"
            strokeWidth={8}
          />
          <g transform={`translate(${right - 58} 1322) scale(2.4)`}>
            <SunGlyph />
          </g>
        </g>
      )}

      {/* 능력치 */}
      {abilities && abilities.top.length > 0 && (
        <g>
          <text x={left} y={1440} fontSize={30} fontWeight={800} fill={ACCENT}>
            {t.abilitiesTitle}
          </text>
          {abilityRows(abilities, locale).map(({ label, value }, i) => {
            const y = 1480 + i * 62;
            if (value === null) return null;
            const labelSize = ko ? 32 : fitWidth(label, labelW - 20, 32, 24);
            return (
              <g key={i}>
                <text x={left} y={y + 22} fontSize={labelSize} fontWeight={800} fill={INK}>
                  {label}
                </text>
                <rect x={abilityBarX} y={y} width={abilityBarW} height={26} rx={13} fill={TRACK} />
                <rect
                  x={abilityBarX}
                  y={y}
                  width={(abilityBarW * value) / 100}
                  height={26}
                  rx={13}
                  fill="url(#story-bar)"
                />
                <text x={right} y={y + 25} textAnchor="end" fontSize={40} fontWeight={900} fill={INK}>
                  {value}
                </text>
              </g>
            );
          })}
        </g>
      )}

      <Footer line1={t.madeBy(residentCount, ownerName)} site={site} y={1720} />
    </Frame>
  );
}
