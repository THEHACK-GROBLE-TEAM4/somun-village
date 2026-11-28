# 특별 캐릭터 카드: 일치도 표시 교체

- "영역별 일치도" 막대 → "모두가 인정한 나 / 알쏭달쏭한 나" (1~3절)
- "일치도 NN%" 배지 → "찰떡 N문항" (4절)

## 배경

특별 캐릭터 카드(`components/character/SpecialCard.tsx`)의 "영역별 일치도" 막대 4줄을 뺀다.

- 질문 18개를 영역별로 평균 내다 보니 친구들이 실제로 뭐라고 답했는지가 사라진다.
- 선택지가 5개라서, 친구 8명이면 아무리 흩어져도 25% 밑으로는 안 나온다. 그래서 대부분 25~35% 근처에 몰리고, 낮아 보이기만 한다.

대신 구체적인 문항과 답을 보여 주는 두 칸을 넣는다.

- **모두가 인정한 나**: 친구들의 답이 가장 많이 모인 문항과 그 답
- **알쏭달쏭한 나**: 친구들의 답이 가장 팽팽하게 갈린 문항과 상위 답들

## 완성 모습

```
┌ 모두가 인정한 나 ─────────────── [만장일치] ┐
│ 지우의 텐션 그래프 모양은?                    │
│ 친한 사람 앞에서만 급상승                     │
│ ■■■■■■□□                      8명 중 6명    │
├ 알쏭달쏭한 나 ─────────────────────────────┤
│ 지우를 동물로 치면?                           │
│ 강아지 3 · 고양이 3 · 곰 2                    │
└───────────────────────────────────────────┘
```

- `[만장일치]` 배지는 응답한 친구 전원이 같은 답일 때만 붙인다.
- 제목은 위 두 개로 고정한다. 문항마다 제목을 바꾸지 않는다.

## 1. 집계: `lib/report/aggregate.ts`

`buildReport`에서 `specialCharacter`에 필드 두 개를 추가한다. 숫자는 전부 여기서 계산한다(LLM에 맡기지 않음).

### 타입 (`lib/types.ts`)

```ts
export type ConsensusQuestion = {
  questionId: QuestionId;
  choiceId: string;
  count: number;     // 최다 답을 고른 친구 수
  answered: number;  // 이 문항에 답한 친구 수
};

export type MysteryQuestion = {
  questionId: QuestionId;
  top: { choiceId: string; count: number }[]; // 많은 순, 최대 3개
  answered: number;
};

// SpecialCharacter에 추가
consensus?: ConsensusQuestion | null; // 모두가 인정한 나
mystery?: MysteryQuestion | null;     // 알쏭달쏭한 나
```

두 필드를 optional(`?`)로 두는 이유: 이미 저장된 리포트에는 이 필드가 없다. 카드는 `undefined`도 "없음"으로 처리해야 한다.

### 후보 문항

- 객관식 문항 중에서 **카드에 이미 나오는 문항은 뺀다.** 같은 내용을 두 번 보여 주지 않기 위해서다.
  - `ROLE.keyword`(q15), `ROLE.award`(q17): 칭호
  - `ROLE.channel`(q12): 유튜브 채널
  - `ROLE.catchphrase`(q14): 말버릇
  - `ROLE.wish2027`(q18): 내년엔
- 제외 목록은 상수 하나(예: `CARD_SHOWN_QUESTIONS`)로 모은다. 카드 칸이 바뀌면 여기만 고치면 되게 한다.
- 답한 친구가 2명 미만인 문항은 뺀다.

### 모두가 인정한 나 (`consensus`)

1. 후보 문항마다 `최다 답 수 / 답한 수`를 구한다.
2. **1등이 동점인 문항(예: 3:3)은 뺀다.** 의견이 모인 게 아니기 때문이다.
3. 비율이 가장 높은 문항을 고른다.
   - 비율이 같으면 답한 친구가 더 많은 문항
   - 그래도 같으면 문항 번호가 앞선 문항
4. 가장 높은 비율도 `CONSENSUS_MIN_SHARE`(0.4) 미만이면 `null`로 둔다. 8명 중 3명 정도로는 "인정"이라고 하기 어렵다. 이 값도 상수 한 곳에 둔다.

### 알쏭달쏭한 나 (`mystery`)

1. 후보 문항 중 답이 2가지 이상이고, 최다 답 비율이 기존 `SPLIT_MAX_TOP_SHARE`(0.6) 이하인 문항만 남긴다.
2. `consensus`로 뽑힌 문항은 뺀다.
3. **1등과 2등의 표 차이가 가장 작은 문항**을 고른다. 최다 답 비율이 낮은 순으로 고르지 않는다.
   - 2·2·2·1·1(고르게 흩어짐)보다 3·3·1·1(두 답이 맞붙음)이 "갈렸다"는 느낌이 더 잘 산다.
   - 표 차이가 같으면 1등 + 2등 표 합이 큰 문항(더 큰 대결)
   - 그래도 같으면 문항 번호가 앞선 문항
4. `top`에는 상위 답을 최대 3개 넣는다. 많은 순이고, 같은 수면 먼저 나온 순이다.
5. 해당하는 문항이 없으면 `null`이다(예: 모두가 거의 같은 답을 한 경우).

### 건드리지 말 것

- 기존 `splitQuestions`는 리포트 본문(`ReportView`)과 LLM 입력(`service.ts`의 "의견이 갈린 문항")에서 쓰고 있다. 그대로 둔다.
- `domainMatch`, `overallMatch`도 LLM 입력(`service.ts`의 "영역별 일치도")에서 쓰고 있다. 데이터는 그대로 두고, 카드에서만 뺀다.

## 2. 카드: `components/character/SpecialCard.tsx`

- 115~129행의 "영역별 일치도" 블록과 `DOMAINS` 상수를 지운다.
- 같은 자리(흰 박스 `rounded-2xl bg-white/80 p-3`)에 위 두 칸을 넣는다.
  - 문항 문구: `questionText(questionId, ownerName)` (`lib/report/labels.ts`)
  - 답 문구: `choiceText(questionId, choiceId, ownerName)`
  - 인원 표기: 퍼센트가 아니라 **"8명 중 6명"**으로 쓴다(`count`/`answered`).
  - 막대 너비: `count / answered`
  - 만장일치(`count === answered`)면 제목 옆에 작은 배지를 붙인다.
  - 알쏭달쏭한 나: `top`을 `강아지 3 · 고양이 3 · 곰 2`처럼 한 줄로 이어 쓴다.
- 한 칸만 `null`/`undefined`면 그 칸만 숨긴다. 둘 다 없으면 흰 박스 전체를 숨긴다.
- 부정적인 표현은 쓰지 않는다("분열", "갈등" 등). 제목은 "알쏭달쏭한 나"로 고정한다.

## 3. 함께 고칠 곳

- `app/dev/share/page.tsx`: 목업 `specialCharacter`에 `consensus`, `mystery` 예시 값을 넣는다.
- `lib/report/aggregate.test.ts`: 테스트를 추가한다.
  - 카드에 나오는 문항(q12, q14, q15, q17, q18)은 만장일치여도 `consensus`로 뽑히지 않는다.
  - 1등이 동점인 문항은 `consensus` 후보에서 빠진다.
  - 최고 비율이 0.4 미만이면 `consensus === null`이다.
  - `mystery`는 1·2등 표 차이가 가장 작은 문항을 고른다(2·2·2·1·1보다 3·3·1·1).
  - `consensus`로 뽑힌 문항은 `mystery`로 다시 뽑히지 않는다.
  - 응답이 없으면 둘 다 `null`이다.
- `npm test`가 통과하는지 확인한다.

## 4. "일치도 NN%" 배지를 "찰떡 N문항"으로 교체

### 문제

카드 오른쪽 위 배지와 인스타 스토리 이미지에 나오는 "일치도 NN%"(`overallMatch`)는 전체 문항의 최다 답 비율 평균이다. 영역별 일치도와 같은 문제가 있다. 25%가 바닥이라 대부분 20~30%대로 나오고, 낮아 보이기만 하고 뜻이 전달되지 않는다.

### 바꿀 숫자

**찰떡 N문항** = 친구 절반 넘게 같은 답을 고른 객관식 문항 수

- 세는 범위: 객관식 문항 전체(q1~q18). 여기서는 카드에 나오는 문항을 빼지 않는다.
- 조건: `최다 답 수 > 답한 수 / 2` (절반을 넘어야 한다. 8명 중 4:4는 해당하지 않는다)
- 답한 친구가 2명 미만인 문항은 세지 않는다.

### 집계 (`lib/report/aggregate.ts`, `lib/types.ts`)

```ts
// SpecialCharacter에 추가
agreedCount?: number; // 찰떡 문항 수
```

- `buildReport`에서 이미 계산하는 문항별 `counts`로 센다.
- `overallMatch`는 LLM 입력(`service.ts`의 "전체 일치도")에서 쓰고 있다. 데이터는 그대로 두고, 화면에서만 뺀다.

### 표시

- `SpecialCard.tsx` 69행: `일치도 {pct(special.overallMatch)}` → `찰떡 {agreedCount}문항`
- `components/share/stories.tsx` 185행: `일치도 {Math.round(special.overallMatch * 100)}%` → `찰떡 {agreedCount}문항`
- **`agreedCount`가 0이거나 없으면(기존 리포트) 배지와 스토리의 알약 모양 칸을 숨긴다.** "찰떡 0문항"은 보여 주지 않는다. `overallMatch`로 되돌아가 보여 주지도 않는다.
- `app/dev/share/page.tsx` 목업에 `agreedCount` 예시 값(예: 7)을 넣는다.

### 테스트 (`lib/report/aggregate.test.ts`)

- 절반을 넘는 문항만 센다(8명 중 5:3은 세고, 4:4는 세지 않는다).
- 답한 친구가 1명뿐인 문항은 세지 않는다.
- 응답이 없으면 0이다.
