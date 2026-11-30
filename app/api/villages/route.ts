import { readJson, respond } from "@/lib/server/http";
import { createVillage } from "@/lib/server/service";

// 마을 생성. 로그인한 상태면 idToken 으로 그 계정에 바로 연결한다
export async function POST(request: Request) {
  return respond(request, async () => {
    const body = await readJson(request);
    return createVillage(body.ownerName, body.idToken, body.locale);
  });
}
