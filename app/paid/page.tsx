// 그로블 결제 후 이동 페이지 (담당: A). 그로블 결제창 설정의 "이동 페이지"에 https://{배포 주소}/paid 를 넣는다.
import type { Metadata } from "next";
import { PaidRedirect } from "./PaidRedirect";

export const metadata: Metadata = { title: "결제 확인 중 · 친구가 그린 나의 마을" };

export default function PaidPage() {
  return <PaidRedirect />;
}
