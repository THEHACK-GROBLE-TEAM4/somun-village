/** 리포트 결제 화면(app/v/[villageId]/unlock)과 결제 후 돌아오는 화면(app/paid) 문구 */
import { defineMessages } from "../messages";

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
    opening: "결제창 여는 중…",
    reopen: "결제창 다시 열기",
    pay: "그로블에서 결제하기",
    waiting: "결제를 기다리고 있어요. 결제를 마치면 리포트로 넘어가요.",
    codeQuestion: "운영자에게 받은 코드가 있나요?",
    codeLabel: "잠금 해제 코드",
    checking: "확인하는 중…",
    openWithCode: "코드로 열기",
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
});
