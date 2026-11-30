import { respond } from "@/lib/server/http";
import { getVillageWithResidents } from "@/lib/server/service";

// 마을과 주민 목록 (방문자에게 보여도 되는 정보만)
export async function GET(
  request: Request,
  ctx: RouteContext<"/api/villages/[villageId]">,
) {
  return respond(request, async () => {
    const { villageId } = await ctx.params;
    return getVillageWithResidents(villageId);
  });
}
