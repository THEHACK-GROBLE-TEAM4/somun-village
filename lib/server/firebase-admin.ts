import "server-only";
import type { App } from "firebase-admin/app";

/**
 * Firebase Admin (로그인 ID 토큰 확인용).
 *
 * firebase-admin 은 파일 맨 위에서 불러오지 않고 쓸 때 불러온다.
 * 배포(Netlify)에서 맨 위에서 불러오자 이 파일을 쓰는 서버 API 전체가 불러오기 단계에서 500으로 죽었다.
 * 쓸 때 불러오면 실패해도 로그인 확인만 안 되고 나머지 API는 동작한다.
 */

/** 서버에 Firebase 서비스 계정 설정이 있는지 (없으면 로컬 개발: 로그인 없이 동작) */
export function adminConfigured(): boolean {
  return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
}

let appPromise: Promise<App | null> | undefined;

/** Firebase Admin 앱. 설정이 없거나 불러오지 못하면 null */
export function getAdminApp(): Promise<App | null> {
  appPromise ??= (async () => {
    const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!json) return null;
    try {
      const { cert, getApps, initializeApp } = await import("firebase-admin/app");
      return getApps()[0] ?? initializeApp({ credential: cert(JSON.parse(json)) });
    } catch (error) {
      console.error("[auth] firebase-admin/app 불러오기 실패", error);
      appPromise = undefined; // 다음 요청에서 다시 시도
      return null;
    }
  })();
  return appPromise;
}

/**
 * 브라우저가 보낸 구글 로그인 ID 토큰을 확인하고 uid 를 돌려준다.
 * 토큰이 없거나 틀렸거나 서버에 Firebase 설정이 없으면 null (관리 링크 방식으로만 주인을 확인한다).
 */
export async function uidFromIdToken(idToken: unknown): Promise<string | null> {
  if (typeof idToken !== "string" || !idToken || idToken.length > 5000) return null;
  const admin = await getAdminApp();
  if (!admin) return null;
  let getAuth: typeof import("firebase-admin/auth").getAuth;
  try {
    ({ getAuth } = await import("firebase-admin/auth"));
  } catch (error) {
    console.error("[auth] firebase-admin/auth 불러오기 실패", error);
    return null;
  }
  try {
    const decoded = await getAuth(admin).verifyIdToken(idToken);
    return decoded.uid;
  } catch (error) {
    console.warn("[auth] ID 토큰 확인 실패", error instanceof Error ? error.message : error);
    return null;
  }
}
