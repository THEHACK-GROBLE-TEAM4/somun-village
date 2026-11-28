/**
 * 9:16 스토리 이미지 그림 (담당: B). 1080 x 1920 SVG.
 * 하단에 서비스 주소를 넣어서 공유 자체가 주민 모집 광고가 되게 한다 (기획서 "공유와 확산").
 */
import { Character, CHARACTER_VIEWBOX } from "@/components/character/Character";
import { choiceLabel, specialTitle } from "@/components/character/SpecialCard";
import { MAYOR_SPOT, placeResidents, SCENE } from "@/components/village/layout";
import { House, MayorHouse, SceneBackground } from "@/components/village/scene";
import type { MayorHouseState, Resident, SpecialCharacter } from "@/lib/types";
import { ROLE } from "@/lib/survey/roles";
import { STORY, STORY_FONT } from "./exportStory";

const INK = "#5A3E2B";
const charHeight = (w: number) => (w * CHARACTER_VIEWBOX.height) / CHARACTER_VIEWBOX.width;

function Frame({ bg, children }: { bg: string; children: React.ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${STORY.width} ${STORY.height}`}
      width={STORY.width}
      height={STORY.height}
      fontFamily={STORY_FONT}
    >
      <rect width={STORY.width} height={STORY.height} fill={bg} />
      {children}
    </svg>
  );
}

function Footer({ line1, site, y = 1790 }: { line1: string; site: string; y?: number }) {
  return (
    <g textAnchor="middle">
      <text x={540} y={y} fontSize={40} fontWeight={800} fill={INK}>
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
}: {
  ownerName: string;
  residents: Resident[];
  mayor: MayorHouseState;
  site: string;
}) {
  const map = { x: 90, y: 330, w: 900, h: (900 * SCENE.height) / SCENE.width };
  const at = (xPct: number, yPct: number) => ({ x: map.x + (xPct / 100) * map.w, y: map.y + (yPct / 100) * map.h });
  const { placed, emptyLots } = placeResidents(residents);
  const charW = 150;
  const houseW = 140;
  const houseH = (houseW * 52) / 60;

  return (
    <Frame bg="#FDF8EE">
      <g textAnchor="middle">
        <text x={540} y={180} fontSize={88} fontWeight={900} fill={INK}>
          {ownerName}네 마을
        </text>
        <text x={540} y={268} fontSize={50} fontWeight={800} fill="#E07B12">
          주민 {residents.length}명{residents.length === 0 ? " 모집 중" : ""}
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
            <MayorHouse state={mayor} size={w} />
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
          return (
            <g key={p.resident.id}>
              <g transform={`translate(${c.x - charW / 2} ${c.y - h})`}>
                <Character parts={p.resident.parts} size={charW} />
              </g>
              <rect x={c.x - 64} y={c.y + 2} width={128} height={38} rx={19} fill="#fff" opacity={0.9} />
              <text x={c.x} y={c.y + 31} textAnchor="middle" fontSize={26} fontWeight={800} fill={INK}>
                {p.resident.name}
              </text>
            </g>
          );
        })}

      <Footer line1={`${ownerName}네 마을 주민 구해요`} site={site} />
    </Frame>
  );
}

/** 특별 카드 스토리 배경 (등급 없이 한 가지) */
const SPECIAL_BG: [string, string] = ["#FFF3DC", "#FFD9A8"];

/** 특별 캐릭터 카드: 하단에 "친구 N명이 만든 나" */
export function SpecialStory({
  special,
  ownerName,
  residentCount,
  site,
  title,
}: {
  special: SpecialCharacter;
  ownerName: string;
  residentCount: number;
  site: string;
  /** 리포트 분석 본문의 칭호. 없으면 키워드+어떤 사람 조합 */
  title?: string | null;
}) {
  const [top, bottom] = SPECIAL_BG;
  const heading = title || specialTitle(special) || "우리 마을 이장님";
  const charW = 560;
  const rows: [string, string][] = [
    ["유튜브 채널", choiceLabel(ROLE.channel, special.genre)],
    ["말버릇", choiceLabel(ROLE.catchphrase, special.catchphrase)],
    ["내년엔", choiceLabel(ROLE.wish2027, special.keyword2027)],
  ];
  return (
    <Frame bg={top}>
      <defs>
        <linearGradient id="story-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width={STORY.width} height={STORY.height} fill="url(#story-bg)" />
      <rect x={60} y={60} width={960} height={1800} rx={64} fill="none" stroke="#fff" strokeWidth={14} />

      <g textAnchor="middle">
        <text x={540} y={210} fontSize={44} fontWeight={700} fill={INK} opacity={0.7}>
          친구들이 본 {ownerName}
        </text>
        {/* 찰떡 문항 수. 0이거나 예전 리포트(값 없음)면 알약 칸째 숨긴다 */}
        {(special.agreedCount ?? 0) > 0 && (
          <>
            <rect x={380} y={250} width={320} height={70} rx={35} fill={INK} />
            <text x={540} y={298} fontSize={36} fontWeight={800} fill="#fff">
              찰떡 {special.agreedCount}문항
            </text>
          </>
        )}
      </g>

      <g transform={`translate(${540 - charW / 2} 340)`}>
        <Character parts={special.parts} size={charW} crown />
      </g>

      <text
        x={540}
        y={1230}
        textAnchor="middle"
        fontSize={heading.length > 9 ? 72 : 96}
        fontWeight={900}
        fill={INK}
      >
        {heading}
      </text>

      {rows.map(([k, v], i) => {
        const x = 110 + i * 300;
        return (
          <g key={k} textAnchor="middle">
            <rect x={x} y={1300} width={260} height={180} rx={36} fill="#fff" opacity={0.85} />
            <text x={x + 130} y={1360} fontSize={30} fill={INK} opacity={0.6}>
              {k}
            </text>
            <text x={x + 130} y={1430} fontSize={v.length > 6 ? 34 : 44} fontWeight={900} fill={INK}>
              {v}
            </text>
          </g>
        );
      })}

      <Footer line1={`친구 ${residentCount}명이 만든 ${ownerName}`} site={site} y={1640} />
    </Frame>
  );
}
