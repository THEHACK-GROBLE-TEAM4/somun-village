import { readJson, respond } from "@/lib/server/http";
import {
  analyzeReport,
  AppError,
  checkOwner,
  getReport,
  getReportTeaser,
  linkVillage,
  listReportVersions,
  redeemCode,
  startCheckout,
} from "@/lib/server/service";

// 마을 주인만 하는 일: 주인 확인, 계정 연결, 잠금 해제, 리포트 열람
// 주인 확인은 관리 링크 토큰(ownerToken) 또는 구글 로그인 ID 토큰(idToken) 중 하나로 한다.
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/villages/[villageId]/owner">,
) {
  return respond(request, async () => {
    const { villageId } = await ctx.params;
    const { action, ownerToken, idToken, code, version } = await readJson(request);
    const cred = { ownerToken, idToken };
    switch (action) {
      case "verify":
        return checkOwner(villageId, cred);
      case "link":
        return linkVillage(villageId, cred);
      case "redeem":
        return { village: await redeemCode(villageId, cred, code) };
      case "report":
        return { report: await getReport(villageId, cred, version) };
      case "teaser":
        return { teaser: await getReportTeaser(villageId, cred) };
      case "reports":
        return listReportVersions(villageId, cred);
      case "analyze":
        return { report: await analyzeReport(villageId, cred, new URL(request.url).origin) };
      case "checkout":
        return startCheckout(villageId, cred);
      default:
        throw new AppError("알 수 없는 요청이에요.");
    }
  });
}
