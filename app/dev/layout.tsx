// 확인용 페이지(/dev/...)는 개발 중(next dev)에만 연다. 배포(프로덕션 빌드)에서는 404.
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

export default function DevLayout({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
