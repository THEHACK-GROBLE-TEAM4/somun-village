/**
 * 마을 주인의 관리용 토큰을 브라우저에 보관한다.
 * 관리용 비밀 링크는 /v/{마을id}/owner#k={토큰} 모양이다. 토큰을 # 뒤에 두면 서버 기록에 남지 않는다.
 */
const key = (villageId: string) => `somun-village:owner:${villageId}`;

export function getOwnerToken(villageId: string): string | null {
  try {
    return window.localStorage.getItem(key(villageId));
  } catch {
    return null;
  }
}

export function saveOwnerToken(villageId: string, ownerToken: string) {
  try {
    window.localStorage.setItem(key(villageId), ownerToken);
  } catch {
    // 저장이 막힌 브라우저에서는 비밀 링크로 다시 들어오면 된다.
  }
}

/** 지금 주소의 # 뒤에서 토큰을 읽는다. 없으면 null */
export function readOwnerTokenFromHash(): string | null {
  const match = window.location.hash.match(/k=([a-z0-9]+)/);
  return match ? match[1] : null;
}

export const ownerPath = (villageId: string, ownerToken: string) =>
  `/v/${villageId}/owner#k=${ownerToken}`;

/** 친구에게 보내는 주민 모집 링크 (설문 시작 화면) */
export const joinPath = (villageId: string) => `/v/${villageId}/join`;
