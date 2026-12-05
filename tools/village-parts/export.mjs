// 마을 그림을 headless Chrome으로 렌더링해서 public/village 에 저장한다.
//   node tools/village-parts/export.mjs
// Chrome 경로가 다르면 CHROME 환경 변수로 넘긴다.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, "..", "..", "public", "village");
const chrome = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const winter = process.argv[2] === "winter";

const html = execFileSync(
  chrome,
  ["--headless=new", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--virtual-time-budget=15000", "--dump-dom", pathToFileURL(path.join(here, "index.html")).href + (winter ? "?season=winter" : "")],
  { maxBuffer: 64 * 1024 * 1024, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
);
const m = html.match(/<textarea id="out">([\s\S]*?)<\/textarea>/);
if (!m || !m[1]) throw new Error("렌더링 결과가 없어요");
const text = m[1].replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const { files, meta } = JSON.parse(text);
fs.mkdirSync(outDir, { recursive: true });
for (const [name, url] of Object.entries(files)) fs.writeFileSync(path.join(outDir, name), Buffer.from(url.split(",")[1], "base64"));
// 글자 자리는 계절과 상관없이 같아서 겨울엔 meta.json 을 덮어쓰지 않는다
if (!winter) fs.writeFileSync(path.join(outDir, "meta.json"), JSON.stringify(meta, null, 2) + "\n");
console.log(`${Object.keys(files).length}장 저장: ${outDir}`);
console.log(meta);
