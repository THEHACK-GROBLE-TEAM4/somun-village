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
});
