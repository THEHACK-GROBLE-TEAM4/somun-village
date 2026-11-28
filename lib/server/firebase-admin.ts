import "server-only";

/**
 * 구글 로그인(Firebase Auth) ID 토큰 확인.
 *
 * firebase-admin/auth 를 쓰지 않고 jose 로 직접 확인한다.
 * firebase-admin/auth → jwks-rsa 가 ESM 전용 jose 를 require() 해서, 배포(Netlify) 함수의 Node 에서
 * 모듈 불러오기가 실패했다 (ERR_REQUIRE_ESM, 서버 API 전부 500). jose 는 쓸 때 import() 로 불러온다.
 *
 * 확인 규칙 (Firebase 문서의 ID 토큰 확인 방법):
 * - 서명: 구글 공개 키(JWKS), 알고리즘 RS256
 * - iss: https://securetoken.google.com/{프로젝트 id}, aud: {프로젝트 id}
 * - 만료(exp)·발급 시각(iat): jose 가 확인
 * - sub(= uid) 가 비어 있지 않음, auth_time 이 지금보다 미래가 아님
 */

const JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

/** 서버에 Firebase 서비스 계정 설정이 있는지 (없으면 로컬 개발: 로그인 없이 마을을 만들 수 있다) */
export function adminConfigured(): boolean {
  return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
}

/** Firebase 프로젝트 id. 서비스 계정 JSON 의 project_id, 없으면 웹 앱 설정 값 */
function projectId(): string | null {
  const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (json) {
    try {
      const id = (JSON.parse(json) as { project_id?: unknown }).project_id;
      if (typeof id === "string" && id) return id;
    } catch {
      // 아래 값으로
    }
  }
  return process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() || null;
}

type Jose = typeof import("jose");
let jwks: ReturnType<Jose["createRemoteJWKSet"]> | undefined;

/**
 * 브라우저가 보낸 구글 로그인 ID 토큰을 확인하고 uid 를 돌려준다.
 * 토큰이 없거나 틀렸거나 프로젝트 설정이 없으면 null (관리 링크 방식으로만 주인을 확인한다).
 */
export async function uidFromIdToken(idToken: unknown): Promise<string | null> {
  if (typeof idToken !== "string" || !idToken || idToken.length > 5000) return null;
  const project = projectId();
  if (!project) return null;

  let jose: Jose;
  try {
    jose = await import("jose");
  } catch (error) {
    console.error("[auth] jose 불러오기 실패", error);
    return null;
  }

  try {
    // 구글 공개 키는 jose 가 받아서 잠시 기억해 둔다 (요청마다 받지 않음)
    jwks ??= jose.createRemoteJWKSet(new URL(JWKS_URL));
    const { payload } = await jose.jwtVerify(idToken, jwks, {
      algorithms: ["RS256"],
      issuer: `https://securetoken.google.com/${project}`,
      audience: project,
    });
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (typeof payload.sub !== "string" || !payload.sub) return null;
    if (typeof payload.auth_time !== "number" || payload.auth_time > nowSeconds + 60) return null;
    return payload.sub;
  } catch (error) {
    console.warn("[auth] ID 토큰 확인 실패", error instanceof Error ? error.message : error);
    return null;
  }
}
