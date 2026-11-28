import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "친구가 그린 나의 마을",
  description: "친구들이 그려 준 내 캐릭터가 입주하는 마을, 주민 모집 중",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full">
        {/* 모바일 웹 기준: 넓은 화면에서도 휴대폰 너비로 가운데 정렬 */}
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
