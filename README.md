# somun-village — 친구가 그린 나의 마을

친구들이 20문항 설문에 답하면 그 답으로 만든 캐릭터가 내 마을에 입주하고, 주민이 1명만 모여도 마을 주인이 결제해서 리포트와 특별 캐릭터를 여는 모바일 웹 서비스.

## 실행

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
npm test        # 리포트 집계·결제 반영 테스트
```

## 담당

| 담당 | 범위 |
|---|---|
| A | 뼈대, Firestore와 보안 규칙, 데이터 계층, 그로블 결제·잠금 해제, 리포트, 서버 쪽 LLM 호출, 배포 |
| B | 설문 문항, 답→파츠 매핑, 캐릭터 파츠 그림과 컴포넌트, 설문·캐릭터 보내기·마을 화면 |

## 폴더와 주인

| 경로 | 내용 | 담당 |
|---|---|---|
| `app/page.tsx` | 랜딩, 마을 생성 | A |
| `app/v/[villageId]/page.tsx` | 마을 화면 | B |
| `app/v/[villageId]/join/` | 설문 → 캐릭터 공개 → 캐릭터 보내기 | B |
| `app/v/[villageId]/report/` | 리포트 잠금 화면, 리포트 | A |
| `app/v/[villageId]/unlock/` | 그로블 결제 링크, 코드 입력 | A |
| `app/v/[villageId]/owner/` | 마을 관리 (관리용 비밀 링크로 들어오는 곳) | A |
| `app/api/` | 서버 API | A |
| `app/_components/` | 공용 버튼·카드 등 | A (B도 가져다 써도 됨) |
| `lib/payment/` | 그로블 결제창 링크·웹훅 서명·반영 규칙(순수 함수·테스트) | A |
| `app/api/webhooks/groble/` | 그로블 웹훅 받는 곳 | A |
| `lib/report/` | 리포트 집계(순수 함수·테스트), id→문구 변환 | A |
| `lib/server/` | 서버 전용: 저장소(Firestore / 로컬 파일), 검증, 필터 | A |
| `lib/owner.ts`, `lib/useOwnerVillage.ts` | 관리용 토큰 보관, 주인 확인 | A |
| `firestore.rules` | 브라우저의 Firestore 직접 접근 전부 거절 | A |
| `lib/types.ts` | 공용 타입 | 공용 (바꾸면 상대에게 알림) |
| `lib/constants.ts` | 최소 주민 수, 가격 | A |
| `lib/data/` | 데이터 계층 | A |
| `lib/survey/questions.ts` | 20문항 정의 (아직 없음) | B |
| `lib/character/parts.ts` | `answersToParts` (아직 없음) | B |
| `components/character/` | 캐릭터 컴포넌트, 파츠 그림 (아직 없음) | B |

## 약속

- 문항과 선택지는 고정 id(`q1`~`q20`)로 다룬다. 문구는 바꿔도 id는 바꾸지 않는다.
- 화면은 Firestore를 직접 부르지 않고 `@/lib/data` 함수만 쓴다.
- 방문자에게 보이는 `Resident`에는 응답 내용이 없다. 응답은 마을 주인만 본다.
- 브랜치는 사람당 하나. main에 직접 push하지 않고 PR로 합친다. 강제 push 금지.

## 데이터 계층 (`@/lib/data`)

함수는 서버 API(`/api/...`)를 부르고, 서버가 저장소를 읽고 쓴다. 브라우저는 Firestore에 직접 접근하지 않는다.

- `FIREBASE_SERVICE_ACCOUNT_JSON`이 있으면 Firestore에 저장한다.
- 없으면 로컬 개발용으로 `.data/store.json` 파일에 저장한다 (저장소에 올라가지 않음). `.env.local` 없이 `npm run dev`만 해도 여러 브라우저·기기에서 같은 마을을 볼 수 있다. 배포 환경에서는 키가 없으면 오류를 낸다.
- 실패하면 사용자에게 보여 줄 수 있는 메시지를 담은 `Error`를 던진다.

마을 주인은 로그인 대신 관리용 비밀 링크(`/v/{id}/owner#k={토큰}`)로 확인한다. 토큰은 주인 브라우저에 저장되고, 서버에는 해시만 남는다.

| 함수 | 하는 일 |
|---|---|
| `createVillage(ownerName)` | 마을 생성, `{ village, ownerToken }` 반환 |
| `getVillage(villageId)` | 마을 조회. 없으면 `null` |
| `getVillageWithResidents(villageId)` | 마을과 주민 목록을 한 번에 (요청 1번) |
| `listResidents(villageId)` | 주민 목록 (입주 순) |
| `addResident(villageId, input)` | 캐릭터 입주. 이름·닉네임에 욕설이 있으면 거절, 명장면(q17)은 걸리면 숨김 |
| `generateCharacterText(answers)` | 이름 후보 3개, 한 줄 소개, 대사 (지금은 고정 문구) |
| `mayorHouseState(village)` | 이장님 집 상태 `empty` / `building` / `done` |
| `verifyOwner(villageId, ownerToken)` | 주인 확인 |
| `redeemCode(villageId, ownerToken, code)` | 잠금 해제. 로컬 파일 저장소에서는 `TEST`, Firestore에서는 `unlocks` 컬렉션의 1회용 코드 |
| `getReport(villageId, ownerToken)` | 최신 리포트. 잠겨 있으면 `null`. 해제 뒤 처음 열 때 그 시점 응답으로 만들어 저장하고, 이후엔 저장된 것을 돌려준다 |

모두 브라우저에서 불러야 한다 (클라이언트 컴포넌트의 이벤트나 effect 안).

## 결제 (그로블)

1. 마을 주인이 결제 버튼을 누르면 서버가 주문을 만들고, `GROBLE_CHECKOUT_URL` 뒤에 `?ref=주문id`를 붙인 결제창을 새 탭으로 연다.
2. 결제가 끝나면 그로블이 `POST /api/webhooks/groble` 로 웹훅을 보낸다. 서명(`GROBLE_WEBHOOK_SECRET`)을 확인하고 `sellerReference`(= 주문 id)로 주문을 찾아 마을을 연다.
3. 결제 화면은 3초마다 마을을 확인하다가 열리면 리포트로 넘어간다.
4. 전체 환불 웹훅이 오면 주문을 환불 처리하고 마을을 다시 잠근다. 부분 환불·환불 요청·금액 불일치·ref 없는 결제는 반영하지 않고 `paymentEvents`에 "확인 필요"로 남긴다.

코드 입력은 운영자가 직접 만들어 준 1회용 코드(Firestore `unlocks/{코드}`)용 예비 수단이다. 그로블 자동 전달 내용에 코드를 넣으면 모든 구매자가 같은 코드를 받으므로 넣지 않는다.

## LLM (Claude)

`lib/server/llm.ts`. 숫자는 코드가 계산하고 LLM은 문장과 검열 판정만 한다. 키(`LLM_API_KEY`)가 없거나 호출이 실패하면 기본 문구·금칙어 필터로 대신한다.

| 용도 | 모델 | 실패하면 |
|---|---|---|
| 입주 글 검열 (이름·닉네임·명장면·응원) | claude-haiku-5-5 | 금칙어 목록만 |
| 캐릭터 이름 후보 3·한 줄 소개·대사 3 | claude-haiku-5-5 | 기본 문구 |
| 리포트 분석 본문 (칭호·총평·5개 절·강점·성장 포인트·2027 제언) | claude-opus-5-5, effort medium, 앞·뒤 두 부분을 동시에 (거절되면 서버가 다른 모델로 이어 씀) | 집계만으로 된 기본 리포트 + 다시 쓰기 버튼 |

### 리포트 분석 본문이 만들어지는 흐름

1. 결제(해제) 뒤 주인이 리포트를 열면 `getReport`가 숫자 집계만 저장한다 (`analysisStatus: "pending"`)
2. 화면이 `analyzeReport`를 부르면 서버가 "쓰는 중"으로 표시하고 Opus로 본문을 쓴다 (약 30초). 같은 리포트를 동시에 두 번 쓰지 않는다 (90초 안의 다른 요청은 기다림)
3. 다 쓰면 `ready`로 저장하고, 실패하면 `failed` — 화면은 기본 리포트와 "분석 글 다시 쓰기" 버튼을 보여 준다
4. Netlify 서버 함수 제한이 60초라서 한 번에 쓰지 않고 앞부분(칭호·총평·1~3절)과 뒷부분(4~5절·강점·성장·제언)을 나눠 동시에 쓴다

## 문서

- [작업 시작용 프롬프트](docs/kickoff-prompts.md)
