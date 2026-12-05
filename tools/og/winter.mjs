// 겨울 디자인 그림 두 장을 만든다 (lib/season.ts)
//  1. public/brand/logo_winter.webp: 로고 속 네 동물 머리에 산타 모자 (캐릭터 파츠 winter_hat 을 머리 크기에 맞춰 얹는다)
//  2. assets/og/base_winter.png: 링크 미리보기 바탕. 하늘색 하늘, 눈 덮인 언덕, 크리스마스트리, 겨울 로고, 눈송이
//   node tools/og/winter.mjs
// 먼저 겨울 파츠를 만들어 둔다: node tools/character-parts/export.mjs winter, node tools/village-parts/export.mjs winter
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const W = 1200, H = 630;

// 정해진 순서의 0~1 값 (다시 만들어도 같은 그림)
const pick = (i, salt) => { const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); };

const mounds = Array.from({ length: 26 }, (_, i) => {
  const x = pick(i, 1) * W, y = 360 + pick(i, 2) * 260, r = 22 + pick(i, 3) * 26;
  return `<g opacity="0.9"><ellipse cx="${x}" cy="${y}" rx="${r * 1.5}" ry="${r * 0.62}" fill="url(#mound)"/><ellipse cx="${x - r * 0.45}" cy="${y - r * 0.22}" rx="${r * 0.7}" ry="${r * 0.42}" fill="url(#mound)"/></g>`;
}).join("");
const flakes = Array.from({ length: 70 }, (_, i) => {
  const x = pick(i, 4) * W, y = pick(i, 5) * H, r = 2.5 + pick(i, 6) * 4.5;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${0.7 + pick(i, 7) * 0.3}" filter="url(#glow)"/>`;
}).join("");

const background = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFE5F8"/><stop offset="1" stop-color="#EEF6FD"/></linearGradient>
    <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E2ECF6"/></linearGradient>
    <radialGradient id="mound" cx="0.45" cy="0.35" r="0.7"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D9E5F1"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <path d="M0 340 Q600 270 1200 330 L1200 630 L0 630 Z" fill="#E8F0F8"/>
  <path d="M0 360 Q600 300 1200 350 L1200 630 L0 630 Z" fill="url(#hill)"/>
  ${mounds}
</svg>`);

const flakeLayer = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><filter id="glow" x="-1" y="-1" width="3" height="3"><feDropShadow dx="0" dy="0" stdDeviation="1.2" flood-color="#7FA2C8" flood-opacity="0.55"/></filter></defs>
  ${flakes}
</svg>`);

/* ── 1. 겨울 로고 ── */
// 로고(960x355) 속 머리: [중심 x, 중심 y, 지름]. 캐릭터 PNG(600x720)에서 머리는 중심 (300, 297), 지름 260
const HEADS = { cat: [150, 134, 168], dog: [412, 152, 176], rabbit: [694, 150, 168], bear: [862, 104, 168] };
const CROP = { left: 120, top: 0, width: 360, height: 300 }; // 모자(와 토끼 귀)가 있는 영역
const PAD = 80; // 모자가 로고 위로 넘쳐서 위쪽에 여백을 두고 나중에 잘라 낸다
const hatLayers = [];
for (const [name, [cx, cy, d]] of Object.entries(HEADS)) {
  const s = d / 260;
  const files = ["winter_hat.png", ...(name === "rabbit" ? ["winter_ears_rabbit.png"] : [])];
  for (const f of files) {
    const input = await sharp(path.join(root, "public/characters", f)).extract(CROP)
      .resize(Math.round(CROP.width * s), Math.round(CROP.height * s)).png().toBuffer();
    hatLayers.push({ input, left: Math.round(cx - (300 - CROP.left) * s), top: Math.round(cy - (297 - CROP.top) * s) + PAD });
  }
}
const padded = await sharp(path.join(root, "public/brand/logo.webp")).extend({ top: PAD, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
const logoWinter = await sharp(await sharp(padded).composite(hatLayers).png().toBuffer()).trim({ threshold: 1 }).png().toBuffer();
await sharp(logoWinter).webp({ quality: 92, alphaQuality: 100 }).toFile(path.join(root, "public/brand/logo_winter.webp"));
const logoMeta = await sharp(logoWinter).metadata();
console.log(`public/brand/logo_winter.webp ${logoMeta.width}x${logoMeta.height}`);

/* ── 2. 링크 미리보기 바탕 ── */
const sprite = (file, width) => sharp(path.join(root, "public/village", file)).resize({ width }).png().toBuffer();
// 원래 로고를 890px 로 놓던 자리에 맞춘다 (모자 때문에 위로 커진 만큼 올린다)
const LOGO_W = 890, scale = LOGO_W / 960;
const logo = await sharp(logoWinter).resize({ width: Math.round(logoMeta.width * scale) }).png().toBuffer();
const logoTop = Math.round(52 - (logoMeta.height - 355) * scale);

const layers = [
  { input: await sprite("tree_pine_winter.png", 150), left: 10, top: 230 },
  { input: await sprite("tree_round_winter.png", 120), left: 120, top: 300 },
  { input: await sprite("tree_pine_winter.png", 170), left: 1030, top: 215 },
  { input: await sprite("tree_round_winter.png", 115), left: 960, top: 310 },
  { input: logo, left: Math.round((W - logoMeta.width * scale) / 2), top: Math.max(0, logoTop) },
  { input: flakeLayer, left: 0, top: 0 },
];
await sharp(background).composite(layers).png({ compressionLevel: 9 }).toFile(path.join(root, "assets/og/base_winter.png"));
console.log("assets/og/base_winter.png");
