# 중앙 홀 · 화로 정화 컷신 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`).

**Goal:** 첫 화면·도서관 화면을 화로가 있는 "중앙 홀" 무대로 바꾸고, 소각을 카메라가 화로로 다가가는 정화 컷신(약 3초)으로 바꾼다.
**Architecture:** 새 세트 `js/stage/sets/hall.js`(층 세트 목록 `SET_KINDS` 엔 안 넣고 `SETS` 에만, `HUB_KIND="hall"`). 세트가 `furnace:{pos, mouth, surge(v)}` 를 돌려주면 `stage.burnBook` 이 화로 컷신(fx `furnaceBurn`)을, 없으면 지금 허공 소각을 그대로 쓴다. UI 는 `nav.home/library` 에서 홀을 띄우고 소각 동안 `#ui.burning` 으로 패널을 흐린다.
**Tech Stack:** three.js r180, 정적 ES 모듈, Playwright 테스트(`tests/*.test.mjs`).
**Spec:** `docs/superpowers/specs/2026-12-09-central-hall-furnace-design.md`

## Global Constraints
- 가로 844×390 기준. 막는 팝업 없음, 탭 = 빨리 감기·길게 = 건너뛰기(`#burn-skip`→`finishNow`).
- 세트 예산: 그리기 호출 ≤45, 삼각형 ≤3만. 빛 수는 다른 세트와 같게(세트 빛 3개).
- 새 외부 에셋 없음. 소각 규칙·수치 변경 없음.

## Review Focus
- 홀이 아닌 무대(층 무대)에서 burnBook → 예전 허공 연출 그대로(기존 테스트가 지킴).
- 컷신 중 건너뛰기 → 0.3초 안에 끝나고 카메라·불길·UI 흐림이 원래대로.
- 홀 ↔ 층 화면 왕복 → 무대가 제대로 바뀜(`shownFloor` 캐시).
- 소각 5번 반복 → 지오메트리·텍스처·ticker 안 늘어남.
- WebGL 없음 → 즉시 끝(기존).

---

### Task 1: 중앙 홀 세트
**Files:** Create `js/stage/sets/hall.js`; Modify `js/stage/sets/index.js`; Test `tests/stage.test.mjs`(세트 절 뒤)
**Produces:** `SETS.hall`, `export const HUB_KIND="hall"`; `build()` 반환 `{update, propSlots, furnace:{mouth:[x,y,z], surge(v:0..1)}}`; 스테이지 `debug.furnace` = mouth 좌표 배열 또는 null.
- [ ] 테스트: `setFloor({kind:"hall"})` → `debug.kind==="hall"`, `debug.furnace` 길이 3, 호출 ≤45·삼각형 ≤3만, 빛 수 = archive 와 같음, `SET_KINDS.length===8`(홀 미포함).
- [ ] 구현: 둥근 단, 뒤 가운데(z≈-5) 돌·놋쇠 화로, 아래 보라→위 주황 그라데이션 불꽃 원뿔 3겹(가산 혼합), 떠다니는 책 고리·불씨, 양옆 책장 벽·아치. 세트 빛 0번 = 화로 빛.
- [ ] stage `setFloor` 가 `built.furnace` 를 기억, frame 에서 세트 빛 0번 세기에 `1+2*heat` 곱함.
- [ ] `node tests/run.mjs stage` 통과, `node tools/shot.mjs set:hall` 눈으로 확인. 커밋.

### Task 2: 화로 정화 컷신
**Files:** Modify `js/stage/fx.js`(새 `furnaceBurn`), `js/stage/stage.js`(`burnBook`, `focus`), Test `tests/stage.test.mjs`
**Consumes:** Task 1 `furnace`. **Produces:** `burnBook({cover,n,fast})` 홀에서 `BURN_HALL_MS=3000`, fast `600`; `debug.burn.mode` = `"furnace"|"air"`, `debug.burn.papers`(정화된 낱장 수), `debug.burn.smudge`(오염 입자 수).
- [ ] 테스트(홀): 2.4~4.0초에 끝, 진행 중 focus.k>0.5·smudge>0·papers>0, 끝나면 focus.k 0으로 돌아감·papers 0, fast ≤0.9초×SLOW, finishNow 0.3초 안, 5번 반복 누수 없음, mode==="furnace". 층 무대에선 mode==="air".
- [ ] `focus` 에 `dz, dy, ly` 를 더해(기본 3.4·-0.7·0.15) 소각 동안 화로 쪽으로 가깝게 당긴다.
- [ ] `furnaceBurn(fx, from, mouth, coverUrl, n)` → `{info, set(k), end()}`: 0.05~0.42 책이 사서 앞에서 호를 그리며 화로 입구로 → 0.4~0.75 불길 치솟음(surge)·잿빛 오염 입자 올라가 사라짐 → 0.62~0.95 빛나는 낱장이 떠올라 카메라 쪽으로 → 0.85~ 카메라 복귀.
- [ ] `node tests/run.mjs stage` 통과. 커밋.

### Task 3: 화면 연결·문구·문서
**Files:** Modify `js/ui/app.js`, `js/ui/library.js`, `js/ui/style.css`, `tools/shot.mjs`, `tests/library.test.mjs`, `docs/ui.md`, `docs/decisions.md`
- [ ] 테스트(library): 도서관 화면에서 `__stage.debug.kind==="hall"`, 소각 중 `#ui.burning`, 결과 eyebrow 에 "정화".
- [ ] `nav.home`·`nav.library` → 홀(`showHall()`, `shownFloor="@hall"`). 소각 동안 `#ui.burning`(패널 opacity 0, `#burn-skip` 은 그대로). 결과 eyebrow `「개념」 N권 정화`.
- [ ] `tools/shot.mjs` 에 `set:hall`·`burn`(컷신 중간) 장면.
- [ ] 문서 한두 줄. `node tests/run.mjs --changed` 통과 → 전체 테스트·겹침 0 → 배포 스킬.
