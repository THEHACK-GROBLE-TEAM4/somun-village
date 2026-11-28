// 설문 → 캐릭터 공개 → 캐릭터 보내기 (담당: B)
import { Suspense } from "react";
import { JoinFlow } from "@/components/survey/JoinFlow";

type Props = PageProps<"/v/[villageId]/join">;

// 이 Next.js 버전은 params를 <Suspense> 안에서 읽어야 빌드된다.
export default function JoinPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <Join params={params} />
    </Suspense>
  );
}

async function Join({ params }: Pick<Props, "params">) {
  const { villageId } = await params;
  return <JoinFlow villageId={villageId} />;
}
