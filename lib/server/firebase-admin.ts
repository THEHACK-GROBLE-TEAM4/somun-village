import "server-only";
import { type App, cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

let app: App | null | undefined;

/** Firebase Admin 앱. FIREBASE_SERVICE_ACCOUNT_JSON 이 없으면 null (로컬 파일 저장소로 개발할 때) */
export function getAdminApp(): App | null {
  if (app !== undefined) return app;
  const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  app = json
    ? (getApps()[0] ?? initializeApp({ credential: cert(JSON.parse(json)) }))
    : null;
  return app;
}

/**
 * 브라우저가 보낸 구글 로그인 ID 토큰을 확인하고 uid 를 돌려준다.
 * 토큰이 없거나 틀렸거나 서버에 Firebase 설정이 없으면 null (관리 링크 방식으로만 주인을 확인한다).
 */
export async function uidFromIdToken(idToken: unknown): Promise<string | null> {
  if (typeof idToken !== "string" || !idToken || idToken.length > 5000) return null;
  const admin = getAdminApp();
  if (!admin) return null;
  try {
    const decoded = await getAuth(admin).verifyIdToken(idToken);
    return decoded.uid;
  } catch (error) {
    console.warn("[auth] ID 토큰 확인 실패", error instanceof Error ? error.message : error);
    return null;
  }
}
