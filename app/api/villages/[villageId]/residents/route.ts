import { readJson, respond } from "@/lib/server/http";
import { addResident } from "@/lib/server/service";

// 캐릭터 입주
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/villages/[villageId]/residents">,
) {
  return respond(request, async () => {
    const { villageId } = await ctx.params;
    return addResident(villageId, await readJson(request));
  });
}
