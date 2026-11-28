/**
 * 리포트 분석 본문을 쓰는 Netlify 백그라운드 함수 (이름 끝 -background: 최대 15분, 부르면 바로 202).
 *
 * Next 서버 함수는 스트리밍 응답이라 10초 실행 제한이 있어서 30초짜리 Opus 작성을 요청 안에서 기다릴 수 없다.
 * 리포트 화면이 분석을 요청하면 서버(lib/server/service.ts analyzeReport)가 이 함수를 깨우고,
 * 화면은 몇 초마다 리포트 상태를 다시 읽는다.
 *
 * 보호: 서버만 아는 ANALYSIS_TRIGGER_SECRET 을 x-trigger-secret 헤더로 받는다. 틀리면 아무것도 하지 않는다.
 * 같은 리포트를 두 번 쓰지 않는 것은 runAnalysis 안의 claim 이 맡는다.
 */
import { runAnalysis } from "../../lib/server/analysis-job";

const analyzeReportBackground = async (req: Request) => {
  const secret = process.env.ANALYSIS_TRIGGER_SECRET?.trim();
  if (!secret || req.headers.get("x-trigger-secret") !== secret) {
    console.warn("[report-bg] 비밀 헤더가 맞지 않아 무시해요");
    return;
  }
  let body: { villageId?: unknown; version?: unknown };
  try {
    body = await req.json();
  } catch {
    console.warn("[report-bg] 본문을 읽지 못했어요");
    return;
  }
  const villageId = typeof body.villageId === "string" ? body.villageId : "";
  const version = Number(body.version);
  if (!/^[a-z0-9]{8}$/.test(villageId) || !Number.isInteger(version) || version < 1) {
    console.warn("[report-bg] 잘못된 요청", villageId, body.version);
    return;
  }
  console.log(`[report-bg] ${villageId} v${version} 분석 시작`);
  await runAnalysis(villageId, version);
};

export default analyzeReportBackground;
