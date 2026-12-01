/** 구글 로그인·계정 연결 문구 (GoogleLoginButton, LinkAccountCard, lib/firebase-client) */
import { defineMessages } from "../messages";

export const authText = defineMessages({
  ko: {
    login: "구글로 로그인",
    loggingIn: "로그인하는 중…",
    inAppTitle: "앱 안 브라우저에서는 구글 로그인이 안 돼요",
    inAppKakao: "아래 버튼으로 바깥 브라우저에서 열어 주세요.",
    inAppOther: "오른쪽 위 메뉴에서 ‘다른 브라우저로 열기’를 누르거나, 주소를 복사해 크롬·사파리에 붙여 넣어 주세요.",
    // 인스타그램 앱 안: 오른쪽 위 ⋯ 메뉴에 바깥 브라우저로 여는 항목이 있다
    inAppInstagramSteps: ["오른쪽 위 ⋯ 를 눌러요", "‘외부 브라우저에서 열기’를 눌러요", "열린 브라우저에서 구글로 시작하기"],
    inAppAndroid: "아래 버튼을 누르면 크롬에서 열려요.",
    inAppIos: "아래 버튼으로 사파리에서 열 수 있어요. 안 열리면 이렇게 해 주세요.",
    openInBrowser: "브라우저로 열기",
    openInChrome: "크롬으로 열기",
    openInSafari: "사파리로 열기",
    copyUrl: "주소 복사하기",
    urlCopied: "주소를 복사했어요",
    copyUrlPrompt: "이 주소를 복사해 주세요",
    popupBlocked: "팝업이 막혔어요. 팝업을 허용한 뒤 다시 눌러 주세요.",
    loginFailed: "로그인하지 못했어요. 다시 시도해 주세요.",
    unavailable: "로그인을 쓸 수 없어요.",
    // 계정 연결 카드
    linkTitle: "내 계정에 연결",
    linkBody: "구글 계정에 연결하면 다음부터 관리 링크 없이 첫 화면에서 로그인만 하면 들어올 수 있어요.",
    linking: "연결하는 중…",
    linkThis: "이 마을을 내 계정에 연결",
    loginAndLink: "구글로 로그인하고 연결",
  },
});
