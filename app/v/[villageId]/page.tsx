// 마을 화면 (담당: B) — 2D 맵, 주민 산책, 프로필 카드, 공유 버튼
import { Suspense } from "react";

type Props = PageProps<"/v/[villageId]">;

// 이 Next.js 버전은 params를 <Suspense> 안에서 읽어야 빌드된다.
export default function VillagePage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <Village params={params} />
    </Suspense>
  );
}

async function Village({ params }: Pick<Props, "params">) {
  const { villageId } = await params;
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <p className="text-sm opacity-70">마을 화면 자리 ({villageId})</p>
    </main>
  );
}
