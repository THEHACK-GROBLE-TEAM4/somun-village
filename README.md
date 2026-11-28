# somun-village — 친구가 그린 나의 마을

친구들이 20문항 설문에 답하면 그 답으로 만든 캐릭터가 내 마을에 입주하고, 주민이 5명 모이면 마을 주인이 결제해서 리포트와 특별 캐릭터를 여는 모바일 웹 서비스.

## 실행

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
npm test        # 리포트 집계 테스트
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

## 문서

- [작업 시작용 프롬프트](docs/kickoff-prompts.md)
