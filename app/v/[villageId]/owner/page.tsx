// 마을 관리 (담당: A) — 주민 수, 주민 모집 링크, 관리 링크, 리포트로 가기
import { Suspense } from "react";
import { OwnerHome } from "./OwnerHome";

type Props = PageProps<"/v/[villageId]/owner">;

export default function OwnerPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <Owner params={params} />
    </Suspense>
  );
}

async function Owner({ params }: Pick<Props, "params">) {
  const { villageId } = await params;
  return <OwnerHome villageId={villageId} />;
}
