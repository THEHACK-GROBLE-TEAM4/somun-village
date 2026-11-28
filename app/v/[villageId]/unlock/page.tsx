// 그로블 결제 링크 + 잠금 해제 코드 입력 (담당: A)
import { Suspense } from "react";

type Props = PageProps<"/v/[villageId]/unlock">;

// 이 Next.js 버전은 params를 <Suspense> 안에서 읽어야 빌드된다.
export default function UnlockPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <Unlock params={params} />
    </Suspense>
  );
}

async function Unlock({ params }: Pick<Props, "params">) {
  const { villageId } = await params;
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <p className="text-sm opacity-70">코드 입력 화면 자리 ({villageId})</p>
    </main>
  );
}
