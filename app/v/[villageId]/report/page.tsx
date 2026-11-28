// 리포트 잠금 화면 / 리포트 (담당: A)
import { Suspense } from "react";

type Props = PageProps<"/v/[villageId]/report">;

// 이 Next.js 버전은 params를 <Suspense> 안에서 읽어야 빌드된다.
export default function ReportPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <Report params={params} />
    </Suspense>
  );
}

async function Report({ params }: Pick<Props, "params">) {
  const { villageId } = await params;
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <p className="text-sm opacity-70">리포트 화면 자리 ({villageId})</p>
    </main>
  );
}
