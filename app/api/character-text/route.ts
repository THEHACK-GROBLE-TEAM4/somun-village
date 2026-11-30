import { readJson, respond } from "@/lib/server/http";
import { generateCharacterText } from "@/lib/server/service";

// 캐릭터 이름 후보·한 줄 소개·대사
export async function POST(request: Request) {
  return respond(request, async () => {
    const body = await readJson(request);
    return generateCharacterText(body.answers, body.locale);
  });
}
