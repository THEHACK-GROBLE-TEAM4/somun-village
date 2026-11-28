// 랜딩 (담당: A) — 프렌빌 워드마크, 서비스 소개, 로그인·마을 생성
import { MIN_RESIDENTS_FOR_REPORT } from "@/lib/constants";
import { HomeStart } from "./_components/HomeStart";

const steps = [
  ["마을 만들기", "구글로 로그인하고 닉네임만 넣으면 내 마을이 생겨요. 계정 하나에 마을 하나."],
  ["주민 모집", "링크를 받은 친구가 설문으로 “친구가 보는 나” 캐릭터를 그려요."],
  ["입주", "친구가 그린 캐릭터가 내 마을에 살기 시작해요."],
  [
    "이장님 등장",
    `주민이 ${MIN_RESIDENTS_FOR_REPORT}명 모이면 친구들이 본 나를 모은 리포트와 특별 캐릭터를 열 수 있어요.`,
  ],
];

export default function LandingPage() {
  return (
    <main className="flex flex-1 flex-col gap-8 p-6 pt-12">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="flex flex-col items-center leading-none">
          <span className="text-4xl font-black tracking-tight text-emerald-700">프렌빌</span>
          <span className="mt-1.5 text-xs font-bold tracking-[0.35em] text-emerald-700/70">
            FRIENDVILL
          </span>
        </h1>
        <p className="mt-2 text-xl font-bold">친구가 그린 나의 마을</p>
        <p className="text-sm text-stone-600">
          친구들 눈에 나는 어떤 캐릭터일까?
        </p>
      </header>

      <HomeStart />

      <ol className="flex flex-col gap-3">
        {steps.map(([title, body], index) => (
          <li
            key={title}
            className="flex gap-3 rounded-2xl border border-stone-200 bg-white p-4"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
              {index + 1}
            </span>
            <div>
              <p className="font-semibold">{title}</p>
              <p className="text-sm text-stone-600">{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}
