/**
 * 설문 진행 상태를 브라우저에 저장한다. 중간에 새로고침해도 답이 날아가지 않게 하고,
 * 입주를 마친 뒤에는 같은 브라우저에서 같은 마을에 다시 넣지 못하게 한다.
 */
import type { Answers } from "@/lib/types";

export type JoinProgress = {
  answers: Partial<Answers>;
  /** 지금 보고 있는 문항 번호 (0부터) */
  index: number;
  /** 입주를 마쳤으면 그 주민 id */
  residentId: string | null;
};

const key = (villageId: string) => `somun-village:join:${villageId}`;

export const emptyProgress = (): JoinProgress => ({ answers: {}, index: 0, residentId: null });

export function loadProgress(villageId: string): JoinProgress {
  try {
    const raw = window.localStorage.getItem(key(villageId));
    return raw ? { ...emptyProgress(), ...(JSON.parse(raw) as JoinProgress) } : emptyProgress();
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(villageId: string, progress: JoinProgress) {
  try {
    window.localStorage.setItem(key(villageId), JSON.stringify(progress));
  } catch {
    // 저장소를 못 쓰는 브라우저(사생활 보호 모드 등)에서는 저장 없이 진행한다
  }
}
