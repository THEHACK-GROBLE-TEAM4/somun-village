import { readJson, respond } from "@/lib/server/http";
import { createVillage } from "@/lib/server/service";

// 마을 생성
export async function POST(request: Request) {
  return respond(async () => {
    const body = await readJson(request);
    return createVillage(body.ownerName);
  });
}
