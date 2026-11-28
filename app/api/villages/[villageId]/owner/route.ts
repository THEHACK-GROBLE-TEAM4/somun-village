import { readJson, respond } from "@/lib/server/http";
import {
  analyzeReport,
  AppError,
  getReport,
  isOwner,
  redeemCode,
  startCheckout,
} from "@/lib/server/service";

// 마을 주인만 하는 일: 주인 확인, 잠금 해제, 리포트 열람
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/villages/[villageId]/owner">,
) {
  return respond(async () => {
    const { villageId } = await ctx.params;
    const { action, ownerToken, code } = await readJson(request);
    switch (action) {
      case "verify":
        return { ok: await isOwner(villageId, ownerToken) };
      case "redeem":
        return { village: await redeemCode(villageId, ownerToken, code) };
      case "report":
        return { report: await getReport(villageId, ownerToken) };
      case "analyze":
        return { report: await analyzeReport(villageId, ownerToken) };
      case "checkout":
        return startCheckout(villageId, ownerToken);
      default:
        throw new AppError("알 수 없는 요청이에요.");
    }
  });
}
