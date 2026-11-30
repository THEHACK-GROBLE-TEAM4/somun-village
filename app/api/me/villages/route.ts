import { readJson, respond } from "@/lib/server/http";
import { myVillages } from "@/lib/server/service";

// 로그인한 계정에 연결된 마을 목록
export async function POST(request: Request) {
  return respond(request, async () => {
    const body = await readJson(request);
    return myVillages(body.idToken);
  });
}
