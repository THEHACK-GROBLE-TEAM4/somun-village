# 마을 그림

캐릭터 파츠(`tools/character-parts`)와 같은 조명·재질의 three.js로 마을 그림을 렌더링한다. 결과는 `public/village`에 들어가고, `components/village/scene.tsx`가 SVG `<image>`로 겹친다.

- 다시 만들기: `node tools/village-parts/export.mjs` (headless Chrome 필요). `index.html`을 브라우저로 열면 미리보기와 ZIP 다운로드도 된다.
- `ground.webp`: 위에서 내려다본 바닥. 마을 좌표(300 × 440) 그대로라서 길·광장·연못 위치가 `components/village/layout.ts`의 집 자리와 맞는다. 길이나 광장을 옮기면 두 파일을 같이 고친다.
- `house_0~5.png`(지붕 색 6가지), `house_empty.png`(빈 집터), `mayor_empty|building|done.png`(이장님 집), `tree_round|pine.png`, `sign.png`: 살짝(약 24도) 위에서 본 투명 PNG. 앞쪽 바닥이 그림 세로 85% 자리에 오게 그려서 마을 화면의 `translate(-50%, -85%)` 배치와 맞는다. 나무는 88%.
- `meta.json`: "공사 중", "주민 모집 중" 글자를 얹을 자리(그림 속 비율 좌표). 글자는 PNG에 굽지 않고 SVG `<text>`로 얹는다.
