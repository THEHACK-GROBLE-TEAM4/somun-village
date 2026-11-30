/** 리포트 결제 화면(app/v/[villageId]/unlock)과 결제 후 돌아오는 화면(app/paid) 문구 */
import { formatPrice } from "../format";
import { defineMessages } from "../messages";

/**
 * 해외 사용자용 그로블 결제창 안내. 결제창은 한국어뿐이라 누를 버튼의 한국어 글자를 그대로 보여 주고 뜻을 붙인다.
 * (그로블은 언어 설정이 없고, 결제창 HTML은 우리가 바꿀 수 없다)
 */
export type CheckoutGuide = {
  title: string;
  intro: string;
  steps: { ko: string; text: string }[];
  translateTip: string;
};

export const unlockText = defineMessages({
  ko: {
    ownerOnly: "마을 주인만 리포트를 열 수 있어요.",
    upToDate: "지금 리포트가 최신이에요.",
    upToDateHint: "지난 리포트 이후 새 주민이 들어오면 리포트를 다시 받을 수 있어요.",
    viewReport: "리포트 보기",
    needResidents: (min: number, now: number) => `주민이 ${min}명 모이면 리포트를 열 수 있어요. (지금 ${now}명)`,
    titleAgain: (v: number) => `리포트 다시 받기 (v${v})`,
    titleFirst: "리포트 열기",
    productAgain: "새 리포트 + 진화한 특별 캐릭터",
    productFirst: "리포트 + 특별 캐릭터",
    againBody: (newCount: number, total: number) =>
      `지난 리포트 이후 새 주민 ${newCount}명. 친구 ${total}명의 답 전체로 리포트를 처음부터 새로 써요. 지난 리포트는 그대로 남아요.`,
    firstBody: "그로블 결제창에서 결제하면 리포트가 자동으로 열려요.",
    /** 해외 사용자에게 결제창 안내 (한국어 화면에는 없다) */
    checkoutGuide: null as CheckoutGuide | null,
    opening: "결제창 여는 중…",
    reopen: "결제창 다시 열기",
    pay: "그로블에서 결제하기",
    waiting: "결제를 기다리고 있어요. 결제를 마치면 리포트로 넘어가요.",
    codeQuestion: "운영자에게 받은 코드가 있나요?",
    codeLabel: "잠금 해제 코드",
    checking: "확인하는 중…",
    openWithCode: "코드로 열기",
  },
  en: {
    ownerOnly: "Only the village owner can unlock the report.",
    upToDate: "Your report is up to date.",
    upToDateHint: "Once new residents move in, you can get an updated report.",
    viewReport: "View report",
    needResidents: (min: number, now: number) =>
      `You can unlock the report once ${min} residents move in. (${now} so far)`,
    titleAgain: (v: number) => `Get an updated report (v${v})`,
    titleFirst: "Unlock your report",
    productAgain: "New report + evolved special character",
    productFirst: "Report + special character",
    againBody: (newCount: number, total: number) =>
      `${newCount} new ${newCount === 1 ? "resident" : "residents"} since your last report. We'll rewrite it from scratch using all ${total} friends' answers. Your previous report stays saved.`,
    firstBody: "Pay on the Groble checkout page and your report unlocks automatically.",
    checkoutGuide: {
      title: "Heads up: the checkout page is in Korean",
      intro: `Checkout runs on Groble, a Korean payment service, and charges ${formatPrice("en")} in KRW. Here's what to tap:`,
      steps: [
        { ko: "인증번호 받기", text: "Enter your phone number, tap this to get a code, then type the code in. A Korean mobile number may be required." },
        { ko: "카드번호 입력", text: "Pick this payment method and enter your card. Cards issued outside Korea may not be accepted." },
        { ko: "전체 동의", text: "Agree to the terms." },
        { ko: "리포트 열기", text: "This is the pay button. Your report unlocks automatically once you've paid." },
      ],
      translateTip: "Prefer English? Chrome offers to translate the page. In Safari, tap aA → Translate to English.",
    },
    opening: "Opening checkout…",
    reopen: "Reopen checkout",
    pay: "Pay with Groble",
    waiting: "Waiting for your payment. Once it goes through, we'll take you to your report.",
    codeQuestion: "Got a code from us?",
    codeLabel: "Unlock code",
    checking: "Checking…",
    openWithCode: "Unlock with code",
  },
  ja: {
    ownerOnly: "レポートを開けるのは村の持ち主だけです。",
    upToDate: "いまのレポートが最新です。",
    upToDateHint: "前回のレポートのあとに新しい住民が来たら、レポートを更新できます。",
    viewReport: "レポートを見る",
    needResidents: (min: number, now: number) => `住民が${min}人集まるとレポートを開けます。(いま${now}人)`,
    titleAgain: (v: number) => `レポートを更新する (v${v})`,
    titleFirst: "レポートを開く",
    productAgain: "新しいレポート + 進化したスペシャルキャラ",
    productFirst: "レポート + スペシャルキャラ",
    againBody: (newCount: number, total: number) =>
      `前回のレポートのあとに新しい住民が${newCount}人。友だち${total}人の答えすべてで、レポートを最初から書き直します。前回のレポートもそのまま残ります。`,
    firstBody: "Grobleの決済画面で支払うと、レポートが自動で開きます。",
    checkoutGuide: {
      title: "ご注意: 決済画面は韓国語です",
      intro: `決済は韓国の決済サービスGrobleで行い、${formatPrice("ja")}(韓国ウォン)が請求されます。押すところはこちら:`,
      steps: [
        { ko: "인증번호 받기", text: "電話番号を入れてここを押し、届いた認証番号を入力します。韓国の携帯番号が必要な場合があります。" },
        { ko: "카드번호 입력", text: "決済手段からこれを選び、カード番号を入力します。韓国以外で発行されたカードは使えない場合があります。" },
        { ko: "전체 동의", text: "規約にまとめて同意します。" },
        { ko: "리포트 열기", text: "これが支払いボタンです。支払いが終わるとレポートが自動で開きます。" },
      ],
      translateTip: "日本語で見たいときは、Chromeなら翻訳の案内が出ます。Safariは「ぁあ」→「日本語に翻訳」を押してください。",
    },
    opening: "決済画面を開いています…",
    reopen: "決済画面をもう一度開く",
    pay: "Grobleで支払う",
    waiting: "お支払いを待っています。完了したらレポートに進みます。",
    codeQuestion: "運営から受け取ったコードはありますか？",
    codeLabel: "ロック解除コード",
    checking: "確認中…",
    openWithCode: "コードで開く",
  },
});

export const paidText = defineMessages({
  ko: {
    pageTitle: "결제 확인 중 · 프렌빌",
    thanks: "결제해 주셔서 고마워요!",
    thanksHint: "리포트는 결제한 브라우저에서 마을 관리 링크로 들어가면 볼 수 있어요.",
    home: "처음 화면으로",
    slow: "결제 확인이 늦어지고 있어요.",
    slowHint: "확인되면 리포트가 자동으로 열려요.",
    toUnlock: "결제 확인 화면으로",
    checking: "결제를 확인하고 있어요…",
    checkingHint: "곧 리포트로 넘어가요.",
  },
  en: {
    pageTitle: "Confirming payment · FRIENDVILL",
    thanks: "Thanks for your payment!",
    thanksHint: "To see your report, open your owner link in the browser you paid with.",
    home: "Back to home",
    slow: "Payment confirmation is taking a bit longer.",
    slowHint: "Your report will unlock automatically once it's confirmed.",
    toUnlock: "Go to payment status",
    checking: "Confirming your payment…",
    checkingHint: "Taking you to your report in a sec.",
  },
  ja: {
    pageTitle: "決済を確認中 · FRIENDVILL",
    thanks: "お支払いありがとうございます！",
    thanksHint: "レポートは、支払ったブラウザで村の管理リンクから入ると見られます。",
    home: "トップへ",
    slow: "決済の確認に時間がかかっています。",
    slowHint: "確認できたらレポートが自動で開きます。",
    toUnlock: "決済確認画面へ",
    checking: "決済を確認しています…",
    checkingHint: "まもなくレポートに進みます。",
  },
});
