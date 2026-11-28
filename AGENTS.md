<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## 팀 규칙

- 2명이 나눠 만든다. 담당 범위와 폴더 주인은 README.md의 표를 따르고, 상대 영역의 파일은 고치지 않는다.
- 문항과 선택지는 고정 id(q1~q20)로 다룬다. 문구는 바꿔도 id는 바꾸지 않는다.
- 화면은 Firestore를 직접 부르지 않고 `@/lib/data` 함수만 쓴다.
- `lib/types.ts`는 공용이다. 바꾸면 PR 설명에 적는다.
- 브랜치는 사람당 하나. main에 직접 push하지 않고 PR로 올린다. 강제 push 금지.
- 비밀 값은 서버 쪽 코드에서만 쓰고 저장소에 올리지 않는다.
