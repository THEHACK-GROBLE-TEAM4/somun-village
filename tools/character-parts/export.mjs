// 캐릭터 파츠를 headless Chrome으로 렌더링해서 public/characters 에 저장한다.
//   node tools/character-parts/export.mjs winter   겨울 옷(winter_suit, winter_hat)만
//   node tools/character-parts/export.mjs          전부 (기존 파츠도 다시 그려서 덮어쓴다)
// Chrome 경로가 다르면 CHROME 환경 변수로 넘긴다.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, "..", "..", "public", "characters");
const chrome = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const only = process.argv[2];

const url = pathToFileURL(path.join(here, "index.html")).href + (only ? `?only=${only}` : "");
const html = execFileSync(
  chrome,
  ["--headless=new", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--virtual-time-budget=15000", "--dump-dom", url],
  { maxBuffer: 64 * 1024 * 1024, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
);
const m = html.match(/<textarea id="out" hidden="">([\s\S]*?)<\/textarea>/);
if (!m || !m[1]) throw new Error("렌더링 결과가 없어요");
const text = m[1].replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const { files } = JSON.parse(text);
for (const [name, data] of Object.entries(files)) fs.writeFileSync(path.join(outDir, name), Buffer.from(data.split(",")[1], "base64"));
console.log(`${Object.keys(files).length}장 저장: ${Object.keys(files).join(", ")}`);
