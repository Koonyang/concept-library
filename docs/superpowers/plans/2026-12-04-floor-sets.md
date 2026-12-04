# 층별 무대 세트 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 층 무대를 색만 바꾸는 한 벌에서, 생김새가 다른 세트 8종(`kind`)으로 바꾸고 커튼을 뺀다.

**Architecture:** `js/stage/sets/` 에 세트 하나 = 파일 하나(색 묶음 `T` + `build(world, ctx)`), 공통 부품은 `sets/kit.js`. `stage.js setFloor` 는 kind 로 세트를 골라 공통 바닥·책장 인스턴스·풋라이트·핀 조명과 세트 부품을 세우고, 세트가 돌려준 `update(t)` 를 매 프레임 부른다. 코어는 `floorStage()` 가 `{kind, accent, props}` 를 돌려준다.

**Tech Stack:** three.js r180(ES 모듈, 코드로 만든 로우폴리 flatShading), 일반 script 코어(`js/core`), Playwright 테스트(`tests/run.mjs`).

**Spec:** `docs/superpowers/specs/2026-12-04-floor-sets-design.md`

## Global Constraints
- kind 8종: `court` `archive` `clock` `observatory` `crypt` `greenhouse` `workshop` `scriptorium`. 모르거나 없으면 `archive`. `kind` 없이 `mood` 만: lamp→`archive`, moon→`clock`.
- 층 배정: crime→archive, criminal-law→court, memory→clock, cognition→observatory, 계시 화면→observatory.
- 커튼·휘장·묶은 끈 없음. 풋라이트·핀 조명 웅덩이·먼지·accent·props 유지.
- 카메라(`CAM`, `CAM_TALL`)·`placeUnits` 좌표 불변. 단 윗면 y=0, 둘레 바닥은 y ≥ -0.25.
- 세트 PointLight 정확히 3개(+ 소품 ≤3, 효과 1 그대로). 진짜 SpotLight 안 씀.
- 그리기 호출 ≤45, 삼각형 ≤5만(세트마다, 가로 화면, 유닛 없음).
- 세트의 "얼굴"(알아볼 모양)은 뒤 가운데(|x| ≤ 3, z ≈ -6~-9)에 둔다(세로 화면은 양옆이 잘림).
- 높이: 카메라 위 끝 근처(y ≤ ~5.5, 뒤쪽)까지만 의미 있음.
- 새 외부 에셋 없음.

## Review Focus
- 층을 빠르게 여러 번 바꿈 → 지오메트리·빛·업데이트 함수가 쌓이지 않아야 함 (Task 2 테스트 `geoGrow`·`updates`).
- 층을 바꿔도 셰이더 새로 안 만듦(빛 개수 동일) → Task 2 테스트 `progsAfterSwitch`.
- 세로 390×844 에서 세트를 알아볼 수 있음 → Task 10 스크린샷 눈 검수.
- 배경이 너무 밝아 캐릭터·주사위가 묻힘 → Task 10 battle 스크린샷 검수(배경 평균 밝기는 지금 수준).
- 옛 저장/데이터에 `mood` 만 있는 층 → Task 1 테스트 `legacyMood`.

---

### Task 1: 코어 데이터 `kind`

**Files:** Modify `js/core/data.js:2-7`, `js/core/api.js:63-68`, `js/ui/app.js:105`, `tools/content/check.mjs:48-51`, `tests/core.test.mjs:85-91`, `tests/app.test.mjs:20,27`

**Interfaces:** Produces `Game.data.floorStage(id) -> {kind:string, accent:string, props:string[]}`; `Game.data.FLOOR_KINDS` = 8개 배열.

- [ ] core 테스트를 고친다: `floorStage(crime)` = `{kind:"archive",accent:"#d9a35a",props:["scales","candles"]}`, memory.kind==="clock", `stage={mood:"moon"}` → kind "clock"(legacyMood), `stage={kind:"없음"}` → "archive", 빈 칸 기본값.
- [ ] `node tests/run.mjs core` 실패 확인 → 구현 → 통과.
- [ ] check.mjs: `kind` 가 FLOOR_KINDS 밖이면 ✗, `mood` 는 lamp|moon 이면 허용(경고 "kind 로 바꾸세요").
- [ ] app.js moon(): `stage.setFloor({kind:"observatory",accent:"#a99be0",props:["orb","bookpile"]})`. app.test: `debug.kind` "clock"/"archive" 로.
- [ ] 커밋.

### Task 2: 세트 틀 + 공통 부품 + `archive`

**Files:** Create `js/stage/sets/index.js`, `js/stage/sets/kit.js`, `js/stage/sets/archive.js`; Modify `js/stage/stage.js` (setFloor·frame), Delete `js/stage/theater.js`, `js/stage/moods.js`; Modify `tests/stage.test.mjs` (theater 묶음 → 세트 묶음, `debug.mood` 쓰는 곳 → `debug.kind`).

**Interfaces:**
- `sets/index.js`: `export const SETS = {kind: {name, T, build}}`, `export const SET_KINDS`, `export function resolveKind(cfg) -> string`.
- 세트 파일: `export const T = {bg, fog:[c,near,far], amb:[c,i], key:[c,i], rim:[c,i], floor, floorEdge, shelf, books:[...], spark, dust, foot, spot, lights:[[x,y,z,color,intensity,dist],×3], flicker:bool}`; `export function build(g, ctx) -> {update?(t:number):void, propSlots?:[x,z][], bookShelves?:Object3D[]}`. `ctx = {T, accent:THREE.Color, R:rnd, kit}`.
- `kit.js`: `lam(c,o)`, `box`(공유 단위 상자), `merge(geos)`, `addBooks(shelves:Object3D[], T, accent, R) -> InstancedMesh`(책장 행 채우기, 지금 stage.js 코드 이동), `shelfParts(shelves, T)`, `footlights(g,T)`, `spotPool(g,T)`, `dais(g, shape:"oct"|"square"|"round", T, accent)`(윗면 y=0, 둘레 바닥 y=-0.2).
- stage.js: `debug.kind`, `debug.mood` 는 kind 이름과 같게 남겨 기존 테스트 호환. `debug.setUpdates` = 활성 update 수.

- [ ] stage 테스트 새 묶음: 모든 SET_KINDS 마다 setFloor({kind}) → `debug.kind===kind`, `curtainL` 없음, `footlights`·`spotPool` 있음, 세트 빛 3개(`world` 아래 PointLight 중 이름 `setLight`), calls≤45, tris≤50000. 층 8번 바꾼 뒤 geoGrow≤2, setUpdates≤1. 두 kind 를 오가도 `renderer.info.programs` 수 증가 없음(소품 빛 같게).
- [ ] 실패 확인 → archive 구현, 나머지 kind 는 index 에서 archive 로 임시 연결 → 통과(`node tests/run.mjs stage`).
- [ ] `node tools/shot.mjs floors` 로 archive 확인. 커밋.

### Task 3–9: 세트 하나씩 (court, clock, observatory, crypt, greenhouse, workshop, scriptorium)

**Files:** Create `js/stage/sets/<kind>.js`, Modify `js/stage/sets/index.js`(임시 연결 → 진짜)

스펙 표의 생김새·빛·움직이는 것을 구현. 각 세트 완료 기준: Task 2 테스트가 그 kind 에서 통과 + `node tools/shot.mjs set:<kind> --size both` 스크린샷이 다른 세트와 실루엣부터 다름(눈 검수) + 커밋.

### Task 10: 확인 도구·문서

**Files:** Modify `tools/shot.mjs`(장면 `set:<kind>`: 층 화면에서 `__app.stage.setFloor({kind,…})` 후 찍음, `sets` = 8개 전부), `docs/decisions.md`, `docs/ui.md` 7-4, `docs/content.md`, `.claude/skills/add-lecture/SKILL.md`, `docs/HANDOFF.md`(파일 지도).

- [ ] `node tools/shot.mjs sets --size both` 16장 눈 검수, battle·floors 도.
- [ ] `node tests/run.mjs --changed` 통과(runner 에게), overlap-check 0건.
- [ ] 문서 갱신, 커밋·push, 검수함 `updates/<id>` 기록.
