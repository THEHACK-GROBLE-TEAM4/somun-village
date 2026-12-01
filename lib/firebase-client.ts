"use client";
/**
 * 마을 주인 구글 로그인 (Firebase Auth). 설문하는 친구는 로그인하지 않는다.
 * 브라우저는 Firestore에 직접 접근하지 않고, 로그인 ID 토큰을 서버 API에 실어 보내 주인을 확인한다.
 * NEXT_PUBLIC_FIREBASE_* 설정이 없으면 로그인 기능은 꺼지고 관리 링크 방식만 쓴다.
 */
import { type FirebaseApp, getApps, initializeApp } from "firebase/app";
import {
  type Auth,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { useEffect, useState } from "react";
import { requestLocale } from "@/lib/data/locale";
import { authText } from "@/lib/i18n/messages/auth";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const authEnabled = Boolean(config.apiKey && config.authDomain && config.projectId);

let auth: Auth | null = null;

function getClientAuth(): Auth | null {
  if (!authEnabled || typeof window === "undefined") return null;
  if (!auth) {
    const app: FirebaseApp = getApps()[0] ?? initializeApp(config);
    auth = getAuth(app);
  }
  return auth;
}

/** 구글 로그인 창을 연다. 버튼 클릭 안에서 바로 불러야 팝업이 막히지 않는다 */
export async function signInWithGoogle(): Promise<User> {
  const a = getClientAuth();
  if (!a) throw new Error(authText[requestLocale()].unavailable);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const result = await signInWithPopup(a, provider);
  return result.user;
}

export async function signOutGoogle() {
  const a = getClientAuth();
  if (a) await signOut(a);
}

/** 지금 로그인한 계정의 ID 토큰. 로그인 안 했거나 로그인 기능이 꺼져 있으면 null */
export async function currentIdToken(): Promise<string | null> {
  const a = getClientAuth();
  if (!a) return null;
  try {
    await a.authStateReady();
    return (await a.currentUser?.getIdToken()) ?? null;
  } catch {
    return null;
  }
}

export type AuthState =
  | { status: "disabled" }
  | { status: "loading" }
  | { status: "out" }
  | { status: "in"; name: string | null };

export function useAuthUser(): AuthState {
  const [state, setState] = useState<AuthState>(() =>
    authEnabled ? { status: "loading" } : { status: "disabled" },
  );
  useEffect(() => {
    const a = getClientAuth();
    if (!a) return;
    return onAuthStateChanged(a, (user) =>
      setState(user ? { status: "in", name: user.displayName } : { status: "out" }),
    );
  }, []);
  return state;
}

/** 앱 안 브라우저 종류. 인스타그램은 안내 문구가 달라서 따로 나눈다 */
export type InAppBrowser = "kakao" | "instagram" | "other";

/**
 * 구글은 앱 안 브라우저(웹뷰)에서 로그인을 막는다 (disallowed_useragent).
 * 카카오톡·인스타그램·페이스북·라인·네이버·에브리타임 앱 안이면 그 종류, 아니면 null
 */
export function inAppBrowser(): InAppBrowser | null {
  if (typeof navigator === "undefined") return null;
  const ua = navigator.userAgent;
  if (/KAKAOTALK/i.test(ua)) return "kakao";
  if (/Instagram/i.test(ua)) return "instagram";
  if (/FBAN|FBAV|Line\/|NAVER\(inapp|everytime|DaumApps|; wv\)/i.test(ua)) return "other";
  return null;
}

/** 휴대폰 종류 (앱 안 브라우저에서 바깥 브라우저로 넘기는 방법이 다르다) */
export function mobileOs(): "android" | "ios" | null {
  if (typeof navigator === "undefined") return null;
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return "android";
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  return null;
}

/**
 * 안드로이드 앱 안 브라우저에서 지금 주소를 크롬으로 여는 링크 (intent).
 * 크롬이 없으면 같은 주소를 그대로 다시 연다
 */
export function androidChromeUrl(): string {
  const { host, pathname, search, hash } = window.location;
  const fallback = encodeURIComponent(window.location.href);
  return `intent://${host}${pathname}${search}${hash}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${fallback};end`;
}

/** 아이폰(iOS 17 이상) 앱 안 브라우저에서 지금 주소를 사파리로 여는 링크. 예전 iOS 에서는 아무 일도 안 일어난다 */
export function iosSafariUrl(): string {
  return `x-safari-${window.location.href}`;
}

/** 카카오톡에서 지금 주소를 바깥 브라우저로 여는 링크 */
export function kakaoOpenExternalUrl(): string {
  return `kakaotalk://web/openExternal?url=${encodeURIComponent(window.location.href)}`;
}
