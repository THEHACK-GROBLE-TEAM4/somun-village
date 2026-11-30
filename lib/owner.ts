/**
 * 마을 주인의 관리용 토큰을 브라우저에 보관한다.
 * 관리용 비밀 링크는 /v/{마을id}/owner#k={토큰} 모양이다. 토큰을 # 뒤에 두면 서버 기록에 남지 않는다.
 */
import { isLocale, type Locale } from "@/lib/i18n/locale";

const key = (villageId: string) => `somun-village:owner:${villageId}`;

/**
 * 관리 링크 토큰 없이 구글 로그인 계정으로만 주인일 때 ownerToken 자리에 넣는 값.
 * 서버에서 토큰으로는 맞지 않고, 함께 보내는 로그인 토큰으로 주인이 확인된다.
 */
export const ACCOUNT_OWNER = "account";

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

const LAST_CHECKOUT_KEY = "somun-village:lastCheckout";
/** 결제 뒤 돌아온 화면(/paid)이 이 시간 안의 결제만 이어 준다 */
const LAST_CHECKOUT_MAX_AGE_MS = 60 * 60 * 1000;

/**
 * 결제창으로 떠나기 전에 어느 마을을, 몇 번째 버전에서 결제하는지 남긴다 (그로블 결제 후 이동 페이지 /paid 가 읽는다).
 * fromVersion: 결제 전 리포트 버전. 이보다 올라가면 결제가 반영된 것이다
 * locale: 결제한 화면 언어. /paid 는 마을 밖이라 이 언어로 안내한다
 */
export function saveLastCheckout(villageId: string, fromVersion: number, locale: Locale) {
  try {
    window.localStorage.setItem(
      LAST_CHECKOUT_KEY,
      JSON.stringify({ villageId, fromVersion, locale, at: Date.now() }),
    );
  } catch {
    // 저장이 막힌 브라우저: /paid 에서 안내 문구를 보여 준다
  }
}

export function readLastCheckout(): { villageId: string; fromVersion: number; locale: Locale | null } | null {
  try {
    const raw = window.localStorage.getItem(LAST_CHECKOUT_KEY);
    if (!raw) return null;
    const { villageId, fromVersion, locale, at } = JSON.parse(raw) as {
      villageId?: unknown;
      fromVersion?: unknown;
      locale?: unknown;
      at?: unknown;
    };
    if (typeof villageId !== "string" || typeof at !== "number") return null;
    if (Date.now() - at >= LAST_CHECKOUT_MAX_AGE_MS) return null;
    return {
      villageId,
      fromVersion: typeof fromVersion === "number" ? fromVersion : 0,
      // 예전 기록에는 언어가 없다
      locale: isLocale(locale) ? locale : null,
    };
  } catch {
    return null;
  }
}

/** 친구에게 보내는 주민 모집 링크 (설문 시작 화면) */
export const joinPath = (villageId: string) => `/v/${villageId}/join`;
