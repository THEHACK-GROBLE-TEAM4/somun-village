/** 마을 관리 화면 문구 (app/v/[villageId]/owner) 와 친구가 주인에게 보내는 알림 (NotifyOwnerCard) */
import { defineMessages } from "../messages";

export const ownerText = defineMessages({
  ko: {
    kicker: "마을 관리",
    residents: "입주한 주민",
    /** 큰 숫자 옆 단위 */
    countUnit: "명",
    mayorLives: "이장님이 마을에 살고 있어요.",
    residentsLeft: (n: number) => `${n}명만 더 모이면 이장님 집 공사를 시작해요.`,
    mayorBuilding: "이장님 집이 공사 중이에요. 리포트를 열면 완공돼요.",
    cheersWaiting: (n: number) => `친구들이 남긴 응원 ${n}개가 리포트에서 기다리고 있어요`,
    viewReportVersion: (v: number) => `리포트 보기 (v${v})`,
    checkReport: "리포트 확인하기",
    recruitTitle: "주민 모집 링크",
    /** 리포트 조건(주민 수)이 덜 찼을 때 모집 카드 제목 */
    recruitTitleLeft: (n: number) => `${n}명만 더 모이면 리포트를 열 수 있어요`,
    recruitBody: "카톡, 인스타 스토리, 에타에 올려 보세요. 친구가 설문을 마치면 캐릭터가 입주해요.",
    copyLink: "링크 복사",
    shareText: (owner: string) => `${owner}네 마을 주민 모집 중! 나를 캐릭터로 그려 줘`,
    manageTitle: "관리 링크",
    manageLinked:
      "구글 계정에 연결돼 있어서 첫 화면에서 로그인하면 들어올 수 있어요. 이 링크는 로그인 없이 들어오는 예비 열쇠예요.",
    manageUnlinked: "이 링크가 마을 열쇠예요. 다른 기기에서 관리하려면 이 링크로 들어오면 돼요.",
    manageKeepSecret: "나만 볼 수 있는 곳에 저장하고 남에게 보내지 마세요.",
    copyManageLink: "관리 링크 복사",
    ownerOnly: "마을 주인만 볼 수 있는 화면이에요.",
    ownerOnlyLinked: "마을을 연결한 구글 계정으로 로그인하거나 관리 링크로 들어와 주세요.",
    ownerOnlyUnlinked: "주인이라면 마을을 만들 때 저장한 관리 링크로 들어와 주세요.",
    loginToEnter: "구글로 로그인해서 들어가기",
  },
  en: {
    kicker: "Manage village",
    residents: "Residents moved in",
    countUnit: "",
    mayorLives: "The Mayor lives in your village now.",
    residentsLeft: (n: number) => `${n} more ${n === 1 ? "resident" : "residents"} and construction starts on the Mayor's house.`,
    mayorBuilding: "The Mayor's house is under construction. Unlock the report to finish it.",
    cheersWaiting: (n: number) => `${n} ${n === 1 ? "message" : "messages"} of cheer from friends ${n === 1 ? "is" : "are"} waiting in your report`,
    viewReportVersion: (v: number) => `View report (v${v})`,
    checkReport: "Check my report",
    recruitTitle: "Invite link",
    recruitTitleLeft: (n: number) => `${n} more ${n === 1 ? "friend" : "friends"} and you can open your report`,
    recruitBody: "Drop it in your group chats or IG stories. When a friend finishes the quiz, their character moves in.",
    copyLink: "Copy link",
    shareText: (owner: string) => `${owner}'s village is looking for residents! Draw me as a character`,
    manageTitle: "Owner link",
    manageLinked:
      "Your village is linked to your Google account, so you can get in by signing in on the home page. This link is a spare key that works without signing in.",
    manageUnlinked: "This link is the key to your village. Use it to manage your village from another device.",
    manageKeepSecret: "Keep it somewhere only you can see, and don't send it to anyone.",
    copyManageLink: "Copy owner link",
    ownerOnly: "Only the village owner can see this page.",
    ownerOnlyLinked: "Sign in with the Google account linked to this village, or open your owner link.",
    ownerOnlyUnlinked: "If this is your village, open the owner link you saved when you made it.",
    loginToEnter: "Sign in with Google to enter",
  },
  ja: {
    kicker: "村の管理",
    residents: "引っ越してきた住民",
    countUnit: "人",
    mayorLives: "村長さんが村に住んでいます。",
    residentsLeft: (n: number) => `あと${n}人集まると、村長さんの家の工事が始まります。`,
    mayorBuilding: "村長さんの家は工事中です。レポートを開くと完成します。",
    cheersWaiting: (n: number) => `友だちからの応援メッセージ${n}件がレポートで待っています`,
    viewReportVersion: (v: number) => `レポートを見る (v${v})`,
    checkReport: "レポートを確認する",
    recruitTitle: "住民募集リンク",
    recruitTitleLeft: (n: number) => `あと${n}人集まるとレポートを開けます`,
    recruitBody: "LINEやインスタのストーリーに載せてみよう。友だちが質問に答え終わると、キャラが引っ越してきます。",
    copyLink: "リンクをコピー",
    shareText: (owner: string) => `${owner}の村、住民募集中！わたしをキャラにして描いてね`,
    manageTitle: "管理リンク",
    manageLinked:
      "Googleアカウントに連携済みなので、トップ画面でログインすれば入れます。このリンクはログインなしで入れる予備のカギです。",
    manageUnlinked: "このリンクが村のカギです。ほかの端末で管理するときは、このリンクから入ってください。",
    manageKeepSecret: "自分だけが見られる場所に保存して、人には送らないでください。",
    copyManageLink: "管理リンクをコピー",
    ownerOnly: "村の持ち主だけが見られる画面です。",
    ownerOnlyLinked: "村に連携したGoogleアカウントでログインするか、管理リンクから入ってください。",
    ownerOnlyUnlinked: "持ち主の方は、村をつくったときに保存した管理リンクから入ってください。",
    loginToEnter: "Googleでログインして入る",
  },
});

/** 설문을 마친 친구가 마을 주인에게 "입주했어"라고 보내는 글 (NotifyOwnerCard) */
export const notifyOwnerMessages = defineMessages({
  ko: {
    movedIn: (owner: string) => `나 ${owner}네 마을에 입주했어! 내가 그린 너 보러 와`,
    movedInAfterReport: (owner: string) => `나 ${owner}네 마을에 새로 입주했어! 리포트 다시 받으면 내 답도 들어간대`,
    nthLeft: (owner: string, n: number, remaining: number) =>
      `나 ${owner}네 마을 ${n}번째 주민 됐어! ${remaining}명만 더 오면 친구들이 쓴 네 리포트 열 수 있대`,
    nthReady: (owner: string, n: number) =>
      `나 ${owner}네 마을 ${n}번째 주민 됐어! 이제 친구들이 쓴 네 리포트 열 수 있대, 빨리 봐 👀`,
    ask: (owner: string) => `${owner}에게 입주했다고 알려 줄까요?`,
    notify: (owner: string) => `${owner}에게 알리기`,
    copiedPaste: "복사했어요. 카톡에 붙여 넣어 주세요",
    copyPrompt: "아래 글을 복사해서 보내 주세요",
  },
  en: {
    movedIn: (owner: string) => `Hey ${owner}, I just moved into your village! Come see how I drew you`,
    movedInAfterReport: (owner: string) =>
      `Hey ${owner}, I just moved into your village! Get an updated report and my answers will be in it`,
    nthLeft: (owner: string, n: number, remaining: number) =>
      `Hey ${owner}, I'm resident #${n} in your village! ${remaining} more and you can unlock the report your friends wrote about you`,
    nthReady: (owner: string, n: number) =>
      `Hey ${owner}, I'm resident #${n} in your village! You can unlock the report your friends wrote about you now, go look 👀`,
    ask: (owner: string) => `Tell ${owner} you moved in?`,
    notify: (owner: string) => `Tell ${owner}`,
    copiedPaste: "Copied! Paste it into your chat",
    copyPrompt: "Copy this and send it",
  },
  ja: {
    movedIn: (owner: string) => `${owner}の村に引っ越したよ！わたしが描いたキミを見に来てね`,
    movedInAfterReport: (owner: string) =>
      `${owner}の村に新しく引っ越したよ！レポートを更新すると、わたしの答えも入るんだって`,
    nthLeft: (owner: string, n: number, remaining: number) =>
      `${owner}の村の${n}人目の住民になったよ！あと${remaining}人来たら、友だちが書いたキミのレポートが開けるって`,
    nthReady: (owner: string, n: number) =>
      `${owner}の村の${n}人目の住民になったよ！友だちが書いたキミのレポート、もう開けるって。早く見て 👀`,
    ask: (owner: string) => `${owner}に引っ越したことを知らせますか？`,
    notify: (owner: string) => `${owner}に知らせる`,
    copiedPaste: "コピーしました。LINEなどに貼り付けてね",
    copyPrompt: "下の文をコピーして送ってね",
  },
});
