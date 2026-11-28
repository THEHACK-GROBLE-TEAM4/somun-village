import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_TITLE = "프렌빌 FRIENDVILL — 친구가 그린 나의 마을";
const SITE_DESCRIPTION = "친구들이 그려 준 내 캐릭터가 입주하는 마을, 주민 모집 중";

export const metadata: Metadata = {
  // 미리보기 이미지 주소를 절대 주소로 만들 때 쓴다 (카카오톡은 절대 주소만 읽는다)
  metadataBase: new URL("https://somun-village.netlify.app"),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "프렌빌",
    locale: "ko_KR",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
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
