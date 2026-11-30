/** 스토리 이미지 공유·저장 문구 (components/share/StoryButtons.tsx, stories.tsx) */
import { defineMessages } from "../messages";

type Steps = string[];

export const shareText = defineMessages({
  ko: {
    busy: "이미지 만드는 중…",
    error: "다시 눌러 주세요",
    instagram: "인스타 스토리에 올리기",
    save: "이미지 저장",
    /** 미리보기 창 이름 (화면 읽기 프로그램) */
    previewLabel: "스토리 이미지",
    ready: "이미지가 준비됐어요",
    longPress: "이미지를 길게 눌러 저장하세요",
    shareSheetGuide: "공유 창에서 Instagram → 스토리를 고르세요",
    share: "공유하기",
    shareClosed: "공유를 닫았어요. 이미지를 길게 눌러 저장할 수도 있어요.",
    download: "파일로 받기",
    downloaded: "파일로 받았어요. 다운로드 폴더를 확인해 주세요.",
    close: "닫기",
    /** 파일 공유가 안 되는 휴대폰 브라우저 (카카오톡·인스타 인앱 등) */
    manualSteps: [
      "1. 이미지를 길게 눌러 사진에 저장",
      "2. 인스타그램에서 + → 스토리",
      "3. 방금 저장한 사진을 고르면 끝!",
    ] as Steps,
    /** 컴퓨터 */
    desktopSteps: [
      "인스타 스토리는 휴대폰에서 올릴 수 있어요.",
      "파일로 받아 휴대폰으로 옮긴 뒤 인스타그램에서 + → 스토리로 올려 주세요.",
    ] as Steps,
    inAppHint: "저장이 안 되면 메뉴(⋮ 또는 ···)에서 다른 브라우저로 열어 주세요.",

    /** 저장 파일 이름 (이름 부분은 파일 이름에 못 쓰는 글자를 뺀 뒤 넣는다) */
    villageFile: (owner: string) => `${owner}네-마을.png`,
    specialFile: (owner: string) => `${owner}-특별캐릭터.png`,
    villageAlt: (owner: string, n: number) => `${owner}네 마을 주민 ${n}명`,

    /** 마을 스토리 이미지 안 글 */
    storyTitle: (owner: string) => `${owner}네 마을`,
    storyCount: (n: number) => `주민 ${n}명${n === 0 ? " 모집 중" : ""}`,
    storyFooter: (owner: string) => `${owner}네 마을 주민 구해요`,
  },
  en: {
    busy: "Making your image…",
    error: "Tap again",
    instagram: "Share to Instagram Story",
    save: "Save image",
    previewLabel: "Story image",
    ready: "Your image is ready",
    longPress: "Press and hold the image to save it",
    shareSheetGuide: "In the share sheet, pick Instagram → Story",
    share: "Share",
    shareClosed: "Share closed. You can also press and hold the image to save it.",
    download: "Download",
    downloaded: "Downloaded! Check your Downloads folder.",
    close: "Close",
    manualSteps: [
      "1. Press and hold the image to save it",
      "2. In Instagram, tap + → Story",
      "3. Pick the photo you just saved — done!",
    ],
    desktopSteps: [
      "Instagram Stories can only be posted from your phone.",
      "Download the image, send it to your phone, then post it via + → Story in Instagram.",
    ],
    inAppHint: "Can't save? Open this page in your browser from the menu (⋮ or ···).",

    villageFile: (owner: string) => `${owner}-village.png`,
    specialFile: (owner: string) => `${owner}-special-card.png`,
    villageAlt: (owner: string, n: number) => `${owner}'s village · ${n} ${n === 1 ? "resident" : "residents"}`,

    storyTitle: (owner: string) => `${owner}'s Village`,
    storyCount: (n: number) =>
      n === 0 ? "Now recruiting residents" : `${n} ${n === 1 ? "resident" : "residents"}`,
    storyFooter: (owner: string) => `Come live in ${owner}'s village`,
  },
  ja: {
    busy: "画像をつくっています…",
    error: "もう一度タップしてください",
    instagram: "インスタのストーリーズに投稿",
    save: "画像を保存",
    previewLabel: "ストーリー画像",
    ready: "画像ができました",
    longPress: "画像を長押しして保存してください",
    shareSheetGuide: "共有メニューで Instagram → ストーリーズ を選んでね",
    share: "共有する",
    shareClosed: "共有を閉じました。画像を長押しして保存することもできます。",
    download: "ダウンロード",
    downloaded: "ダウンロードしました。ダウンロードフォルダを確認してください。",
    close: "閉じる",
    manualSteps: [
      "1. 画像を長押しして写真に保存",
      "2. インスタで ＋ → ストーリーズ",
      "3. 保存した写真を選んだら完成！",
    ],
    desktopSteps: [
      "インスタのストーリーズはスマホから投稿できます。",
      "画像をダウンロードしてスマホに送り、インスタの ＋ → ストーリーズ から投稿してね。",
    ],
    inAppHint: "保存できないときは、メニュー（⋮ や ···）からブラウザで開いてください。",

    villageFile: (owner: string) => `${owner}の村.png`,
    specialFile: (owner: string) => `${owner}のスペシャルキャラ.png`,
    villageAlt: (owner: string, n: number) => `${owner}の村・住民${n}人`,

    storyTitle: (owner: string) => `${owner}の村`,
    storyCount: (n: number) => (n === 0 ? "住民募集中" : `住民${n}人`),
    storyFooter: (owner: string) => `${owner}の村、住民募集中！`,
  },
});
