// 리포트 잠금 화면 / 리포트 (담당: A)
import { Suspense } from "react";
import { ReportGate } from "./ReportGate";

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
  return <ReportGate villageId={villageId} />;
}
