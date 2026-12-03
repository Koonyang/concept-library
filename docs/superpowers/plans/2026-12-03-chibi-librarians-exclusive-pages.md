# 둥근 꼬마 사서 + 전용 책장 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 사서 셋을 자작 둥근 꼬마로 바꾸고, 장서복 전용 책장 규칙(사서 전체 장수 나눠 쓰기 포함)과 첫 전용 짝(위계와 위력 거울 막기)을 넣는다.

**Architecture:** 세 부분. A(코어 규칙: `js/core/data.js`·`save.js`·`api.js`·`battle.js`, 화면 없음) → B(무대: 꼬마 모델 에셋 + `js/stage/characters.js`·`looks.js`) → C(데이터 1장 + 무대 연출). A와 B는 서로 모르고, C가 둘을 잇는다. 부분마다 따로 돌아가고 테스트된다.

**Tech Stack:** 일반 `<script>` 코어(전역 공유), three.js(vendor importmap) 무대, Blender 5.3 `bpy`(pip, 머리 없이) 에셋, Playwright(`playwright-core`) 테스트.

**Spec:** `docs/superpowers/specs/2026-12-03-chibi-librarians-exclusive-pages-design.md`

## Global Constraints

- 막는 팝업·확인창 금지. 바뀌는 건 화면 안에서 바로(CLAUDE.md 규칙 1).
- 844×390 가로 기준, 390×844 세로도 똑같이(규칙 2). 전투 UI 겹침 0건(`tests/overlap-check.mjs`, 규칙 4).
- 새 에셋은 `CREDITS.md`·`LICENSES.md`에 적는다(규칙 5). 꼬마는 자작, 뼈 구조는 KayKit(CC0).
- 외곽선 두께는 지금 시험값 그대로(법선 방향 0.0075, BackSide, 색 `0x24170f`).
- 같은 책장은 **모든 사서 덱 합계** `ownedCount(s,id)`(최대 `DECK_MAX_COPIES`=2, 기본 책장도 2) 이하.
- 보스 책 전설(L)은 하나만(유지). 전용 짝 두 장의 등급은 달라도 된다.
- 커밋 메시지 한국어, 사용자 입장, 끝에 `[library-작업]` + 공동 작성 줄. 작업 브랜치 `claude/game-ui-ux-redesign-4l6p7o`에만 push.
- 결정마다 `docs/decisions.md`에 한 줄(날짜 2026-12-03).

## Review Focus

1. 옛 저장(사서 둘이 같은 `deckId`, 합계가 2장을 넘는 덱) 불러오기 → 잃는 책장 없이 앞 사서가 덱 유지, 뒤 사서는 새 덱, 넘는 장수는 뒤 사서 덱에서 빠지고 최소 장수는 자동으로 채워짐. (Task 1 테스트)
2. 장서복을 바꾸자마자(전투 밖) 전용 책장이 그 사서 덱에서 빠지고 장수가 `DECK_MIN` 아래면 채워짐 — 접대 시작 버튼이 막히지 않아야 함. (Task 2 테스트)
3. 사서가 하나뿐인 새 저장/가진 책장이 적은 저장에서 자동 채우기가 무한 반복·빈 덱을 만들지 않음(가진 책장 장수 합이 모자라면 있는 만큼). (Task 1 테스트)
4. 전용 책장 모션 중 빨리 감기·건너뛰기 → 사서가 뒤돌아 선 채로 남지 않고 정면으로 돌아옴. (Task 8 테스트)
5. 꼬마 모델을 못 받았을 때(네트워크 오류) 사서가 자리표시로 뜨고 전투가 계속됨. (Task 6 테스트)

---

## Part A — 코어 규칙 (스펙 덩어리 2)

### Task 1: 덱 사서별 분리 + 사서 전체 장수 나눠 쓰기 + 자동 채우기

**Files:**
- Modify: `js/core/save.js:205-249`(덱 함수들), `js/core/data.js:731-768`(`syncLibs`의 deckId 부분), `js/core/api.js:116-129`(`toggleDeckPage`), `js/core/battle.js:99-104`(`libDeckIds`)
- Create: `tests/decks.test.mjs`(libs.test.mjs와 같은 틀), `tests/run.mjs`에 `decks` 등록
- Modify: `tools/sim/balance.mjs:34`(사서마다 덱을 나눠 만듦)

**Interfaces:**
- Produces: `usedElsewhere(s, libId, pageId) → number`(다른 사서 덱에 든 장수), `deckRoom(s, libId, pageId) → number`(= `ownedCount − usedElsewhere − 내 덱 장수`, 0 이상), `fixDecks(s)`(분리·초과 제거·자동 채우기, 여러 번 불러도 같음), `Game.deck.room(id)`, `Game.deck.elsewhere(id) → [{libId, name, n}]`.
- 사서 덱 = 사서의 `deckId`가 가리키는 덱. 해금된 사서만 센다(파티 여부와 무관).

- [ ] **Step 1: 실패하는 테스트 작성** — `tests/decks.test.mjs`:
  - `shared`: 저장 `{librarians:{kyu:{deckId:"deck-1"},lib2:{deckId:"deck-1"}}, unlockedKeyIds:<5개>, decks:[{id:"deck-1",pageIds:[...6장]}]}` 불러오기 → `kyu.deckId==="deck-1"`, `lib2.deckId!=="deck-1"`, 두 덱 모두 `>=DECK_MIN`.
  - `cap`: kyu 덱에 A 2장, lib2 덱에 A 2장(A 보유 2) 저장 → 불러온 뒤 두 덱 A 합계 `===2`이고 kyu 덱은 A 2장 그대로.
  - `toggle`: kyu 덱에 A 2장인 상태에서 lib2를 활성으로 `Game.deck.toggle("A")` → `{ok:false}`이고 `Game.deck.room("A")===0`, `Game.deck.elsewhere("A")`에 `{libId:"kyu",n:2}`.
  - `fill`: 가진 책장이 7종뿐(기본 책장 6종 ×2 + 1)인 3사서 저장 → 세 덱 모두 `>=DECK_MIN`이 될 수 없으면 있는 만큼만, 어느 덱도 합계 규칙을 어기지 않음, 함수가 끝남(시간 제한 2초).
  - `noBorrow`: lib2 덱이 비었을 때 `__studyGame.battleApi`의 `libDeckIds("lib2")`가 kyu 덱을 돌려주지 않음.
- [ ] **Step 2: 실패 확인** — `node tests/run.mjs decks` → FAIL(shared/cap/toggle).
- [ ] **Step 3: 구현**
  - `fixDecks(s)`를 `save.js`에: (1) 해금 사서를 파티 순서→`LIB_ORDER` 순서로 돈다. (2) 앞 사서가 이미 쓴 `deckId`면 뒤 사서에게 새 덱(`{id:"deck-"+n, name:<사서 이름>+" 덱", pageIds:[]}`, `MAX_DECK_PRESETS` 넘으면 안 쓰는 덱 재사용). (3) 같은 순서로 장수를 세며 합계 초과분을 뒤 사서 덱에서 뺀다. (4) `DECK_MIN` 미만 덱은 `defaultDeckIds` 우선순위(기본 책장 먼저, 비용 낮은 순)로 `deckRoom>0`인 책장을 채운다(사용자 규칙 10: 아무거나 괜찮음).
  - `syncLibs` 끝(사서 정리 뒤)과 `loadSave` 이후, 장서복 바꾸기 뒤에서 `fixDecks` 호출. `syncLibs`의 `if(!A.deckId&&decks.size) A.deckId=(s.decks||[])[0].id;`는 `fixDecks`가 대신하므로 지운다.
  - `toggleDeckPage`: 넣기 한도를 `deckLimit` 대신 `내 장수 + deckRoom`으로. 꽉 찬 이유 `why:"다른 사서 덱에 있다"`.
  - `libDeckIds`: 큐 양 덱 빌려 쓰기 삭제, 그 사서 덱 그대로.
  - `balance.mjs`: `DECK`를 사서 수만큼 나눠 각 사서 덱으로(같은 책장 합계 2 이하), 나머지는 `fixDecks`로.
- [ ] **Step 4: 통과 확인** — `node tests/run.mjs decks libs core library sim` → 모두 PASS.
- [ ] **Step 5: 시뮬 비교** — `npm run sim` 전후 3사서 승률 표를 기록(`docs/battle.md` 시뮬 절에 한 줄). 기준(30% ≤36%, 70% 이김)을 벗어나면 커밋 전에 큐 양에게 수치와 함께 보고(수치 조정은 하지 않는다).
- [ ] **Step 6: 커밋** — `docs/decisions.md`에 결정 8·10 두 줄. `git commit -m "덱은 사서마다 따로, 같은 책장은 사서 셋이 합쳐 2장까지 [library-작업]"`

### Task 2: 전용 책장 규칙(데이터·드롭·덱 잠금·자동 빼기·손패 거르기)

**Files:**
- Modify: `js/core/data.js`(`KEY_PAGES[].exclusivePage`, `COMBAT_PAGES[].exclusiveKey` 필드 설명 주석), `js/core/save.js:28-38`(`poolEntries`), `fixDecks`(Task 1), `js/core/battle.js`(손패 뽑기), `tools/content/check.mjs`(짝 검사)
- Modify: `js/ui/library.js:94-124`(덱 탭 카드 표시)
- Test: `tests/decks.test.mjs`에 추가, `tools/content/check.mjs`

**Interfaces:**
- Consumes: `fixDecks`, `deckRoom`(Task 1)
- Produces: `exclusiveOk(s, libId, pageId) → boolean`(전용 아님 또는 그 사서가 짝 장서복 착용), `Game.deck.exclusiveOf(pageId) → keyId|null`.

- [ ] **Step 1: 실패하는 테스트 작성** — 테스트 전용 가짜 짝을 `page.evaluate`로 데이터에 끼워(실제 짝은 Task 7):
  - `drop`: 짝 장서복 미보유 → `poolEntries(s,gid)`에서 전용 책장 `w===0`; 보유 후 `w>0`.
  - `lock`: 다른 장서복 착용 사서로 `Game.deck.toggle(전용)` → `{ok:false, why:"전용 장서복이 아니다"}`; 착용하면 `{ok:true}`.
  - `autoRemove`: 착용 상태로 넣고 `Game.libs` 장서복을 다른 것으로 바꿈 → 그 사서 덱에 전용 책장 0장, 덱 `>=DECK_MIN`(Review Focus 2).
  - `hand`: 저장을 직접 고쳐 다른 장서복 사서 덱에 전용 책장을 넣고 접대 시작 → 그 사서 덱·손패에 전용 책장이 없음.
  - `check`: `npm run check:content`가 짝 한쪽만 적힌 데이터를 ✗로 잡음.
- [ ] **Step 2: 실패 확인** — `node tests/run.mjs decks` → 새 항목 FAIL.
- [ ] **Step 3: 구현** — `poolEntries`: `e.k==="page"&&PAGE_BY[e.id].exclusiveKey&&!unlockedKeyIds.includes(그 키)`면 `w=0`. `fixDecks`에서 `exclusiveOk` 아닌 책장 제거(채우기 전). `toggleDeckPage` 막기. 전투 덱 만들 때 `exclusiveOk`로 거르기. 덱 탭: 못 넣는 전용 카드는 `.locked`(흐리게) + 카드에 "전용: <장서복 이름>" 한 줄, 넣을 수 있을 때도 그 한 줄은 보임. `check.mjs`: 양쪽 필드가 서로를 가리키는지, 전용 책장이 그 장서복을 주는 손님 풀에 있는지.
- [ ] **Step 4: 통과 확인** — `node tests/run.mjs decks core library ui && npm run check:content` → PASS, ✗ 없음.
- [ ] **Step 5: 커밋** — `docs/decisions.md`에 결정 1·2·4와 "보스 전설 하나 유지, 짝 등급은 달라도 됨" 한 줄씩. 커밋 "장서복 전용 책장: 장서복을 얻어야 나오고, 그 옷을 입은 사서만 쓴다 [library-작업]".

---

## Part B — 새 꼬마 사서 (스펙 덩어리 1)

### Task 3: 꼬마 원본 스크립트를 저장소로

**Files:**
- Create: `tools/assets/chibi/build.py`, `tools/assets/chibi/rig-kaykit.py`, `tools/assets/chibi/land.txt`(스크래치패드 `chibi/` 최신본 복사), `tools/assets/build-chibi.mjs`(파이썬 실행 → `assets/models/characters/Chibi.glb`), `package.json` 스크립트 `assets:chibi`
- Modify: `CREDITS.md`, `LICENSES.md`

- [ ] **Step 1:** 스크래치패드 `/tmp/claude-0/-home-user-concept-library/f1560823-27b6-52f9-a029-831a7dd42674/scratchpad/chibi/` 의 `build.py`·`land.txt`·`rig-kaykit.py`를 복사하고, 경로를 인자/저장소 기준 상대경로로 바꾼다(KayKit 원본 `tools/assets/.cache/Mage.glb`).
- [ ] **Step 2:** `npm run assets:chibi` → `Chibi.glb` 생성, 뼈 이름이 `Mage.glb`와 같은지 `node -e`로 비교(이름 집합 같음).
- [ ] **Step 3:** 생성물과 지금 승인본 `shots/tmp/chibi.glb`의 정점 수가 ±1% 안. 
- [ ] **Step 4:** 커밋 "꼬마 사서 원본 스크립트 [library-작업]".

### Task 4: 머리카락 3종 시안 → 큐 양 확인 (멈춤 지점)

**Files:** Create `tools/assets/chibi/hair.py`(머리 메시를 `head` 뼈 고정 가중치로 붙임)

- [ ] **Step 1:** 사서마다 머리 모양 2안씩(총 6안) 만들고 색은 `LIB_PALETTE` 계열(kyu teal, lib2 steel, lib3 bone)에서 머리색을 고른다. 정면·3/4 렌더를 한 장으로 붙여 `shots/shot/hair-options.png`.
- [ ] **Step 2:** 큐 양에게 보내 고르게 한다. **답을 받기 전에는 Task 5 이후로 가지 않는다**(그동안 Part A 진행 가능).
- [ ] **Step 3:** 고른 3안을 `build-chibi.mjs`가 `Chibi_kyu.glb`·`Chibi_lib2.glb`·`Chibi_lib3.glb`(몸 공유, 머리만 다름) 또는 머리 메시 3개를 담은 한 파일로 내보내게 한다(빌더 판단: 한 파일 + 이름으로 보이기/숨기기 권장). 커밋.

### Task 5: 옷 껍질과 손 물건

**Files:** Create `tools/assets/chibi/outfits.py`; Modify `js/core/data.js:636-648`(`KEY_PAGES[].look`), `js/stage/looks.js`

**Interfaces:**
- Produces: 옷 메시 이름 `Outfit_Robe`·`Outfit_Coat`·`Outfit_Light`·`Outfit_Armor`(+ `Hat_*`, `Cape_*`), 손 물건 `look.hand ∈ {"book","wand","sword","knife","staff","orb","lantern"}`. 공격 동작 표 `HAND_ATTACK = {book:"magic", wand:"magic", orb:"magic", staff:"magic", sword:"slash", knife:"pierce", lantern:"blunt"}`(looks.js).
- `look.top`의 옛 값 매핑: Mage→Robe, Knight→Armor, Rogue→Light, Barbarian→Coat.

- [ ] **Step 1:** 몸 메시를 부풀린 껍질(같은 가중치 복사)로 옷 4종, 모자 2종, 망토 1종을 만든다.
- [ ] **Step 2:** 장서복 12벌(초보 포함)에 `hand`를 정한다: novice=book, 나머지는 이름·소품에 맞춰(예: 고전주의 재판관=staff, 파놉티콘 감시관=lantern이 이미 손에 있으면 hand 생략). `LIB_MODEL`·`WEAPONS`·`LIB_BOOK`·`MAGIC_MODELS`의 사서 부분 삭제.
- [ ] **Step 3:** 커밋.

### Task 6: 무대에 꼬마 사서 넣기(리타깃·툰·외곽선)

**Files:** Modify `js/stage/characters.js`(`loadCharacters`, `realFigure`, 새 `chibiFigure(look)`), `js/stage/looks.js`(`lookOf` 사서 분기), `tests/stage.test.mjs:138-229,425`

**Interfaces:**
- Consumes: Task 3·4·5 산출물, `anims.glb` 클립
- Produces: 사서 `makeFigure(look)`가 `F.obj`에 `Chibi` 뼈대를 쓰고 기존 F 인터페이스(`act`,`hand`,`height`,`update`) 그대로. `F.parts = {mirror?, hand}` — 장서복 소품 Object3D를 이름으로(Task 8가 씀).

- [ ] **Step 1: 실패하는 테스트로 바꾸기** — stage.test의 Mage 모자/지팡이/Spellbook 기대를: 사서 F에 `Chibi` 스킨 메시, 머리 메시 `Hair_<libId>`만 보임, 장서복 look의 옷 메시만 보임, `look.hand` 물건이 `handslot.r`에, 소품이 지정 뼈에, MeshToonMaterial + 외곽선 SkinnedMesh 존재. 꼬마 파일 404일 때 자리표시(`F.placeholder===true`) 후 전투 진행(Review Focus 5).
- [ ] **Step 2:** `node tests/run.mjs stage` → FAIL.
- [ ] **Step 3: 구현** — 리타깃: position 트랙 `newRest + (v − kkRest) × (newHips/kkHips)`, scale 트랙 버림(스크래치패드 `view/anim.html`의 코드를 옮김). 재질: MeshToonMaterial, 3단 그라데이션 DataTexture(90/190/255), emissive=색×0.18. 외곽선: 같은 스켈레톤 SkinnedMesh, BackSide, `0x24170f`, `transformed += normal*0.0075`(onBeforeCompile). 키는 지금 큐 양 머리 높이에 맞춤(결정 2026-11-25). 고개 숙임이 얼굴을 가리면 `head` 트랙 회전을 0.5배로(빌더 판단, 스크린샷으로 확인).
- [ ] **Step 4:** `node tests/run.mjs stage ui landscape overlap-check` → PASS, 겹침 0. `node tools/shot.mjs battle outfit:deception-coat --size both` 보기.
- [ ] **Step 5:** 커밋 "사서가 둥근 꼬마로 바뀜(머리카락·장서복 옷) [library-작업]" + 검수함 `updates/20261203-chibi`(live:false).

---

## Part C — 첫 전용 짝: 위계와 위력 거울 막기 (스펙 덩어리 3)

### Task 7: 전용 책장 데이터

**Files:** Modify `js/core/data.js`(`COMBAT_PAGES`에 1장, `KEY_PAGES` deception-coat에 `exclusivePage`, `BOOK_POOLS["business-means"]`에 항목)

- [ ] **Step 1:** 방어 책장 1장(id 예: `mirror-turn`, 이름은 빌더 판단): 첫 주사위 `방어`, `exclusiveKey:"deception-coat"`, `sourceGuest:"business-means"`, 효과는 기존 키워드만. 풀 가중치 6.
- [ ] **Step 2:** `npm run check:pages`(✗ 없음) · `GUESTS=business-means npm run sim` → 정답률 70% 혼자 승률 60~75% 유지, 한 방 사망 ≤5%.
- [ ] **Step 3:** 커밋 "위계와 위력의 장서복 전용 책장 [library-작업]".

### Task 8: 거울 막기 모션

**Files:** Modify `js/stage/stage.js:573`(막기 분기), Create `js/stage/moves.js`(전용 모션 표: `pageId → (F, o) => Promise`), Modify `js/stage/fx.js`(번쩍), `tests/stage.test.mjs`

**Interfaces:**
- Consumes: `F.parts.mirror`(Task 6), 합 단계 `st`의 그 쪽 책장 id(`ev`에서 얻음)
- Produces: `SPECIAL_MOVES = { "<page id>": mirrorBlock }`, `mirrorBlock(F, {speed}) → Promise`

- [ ] **Step 1: 실패하는 테스트** — 테스트 무대에서 전용 책장 막기 사건을 재생 → 0.15/speed 초 뒤 `F.obj.rotation.y`가 홈에서 약 π, 끝나면 홈 ±0.05; 거울 번쩍 오브젝트가 생겼다 사라짐. 중간에 빨리 감기(speed 2.2)와 건너뛰기를 걸어도 끝에 홈 방향(Review Focus 4). 일반 방어 책장은 여전히 `Block_Hit`.
- [ ] **Step 2:** `node tests/run.mjs stage` → FAIL.
- [ ] **Step 3: 구현** — 뒤로 돌기(0.15초) → `Block` 클립 + 척추·허벅지 뼈에 웅크림 회전 덧씌움 → 막는 순간 `fx` 거울 번쩍(흰 빛 + 짧은 흔들림) → 정면 복귀. `stage.js`의 막기 분기에서 그 쪽 책장이 `SPECIAL_MOVES`에 있으면 그것을, 아니면 `Block_Hit`. 건너뛰기/정리(`stage.js:595` Idle 복귀)에서 회전 리셋.
- [ ] **Step 4:** `node tests/run.mjs stage overlap-check` → PASS, 겹침 0. 스크린샷 가로·세로 확인, 큐 양에게 짧은 동작 캡처(3프레임) 보내기.
- [ ] **Step 5:** 커밋 "위계와 위력: 뒤돌아 웅크려 등의 거울로 막는 모션 [library-작업]" + 검수함 갱신.

---

전체 마무리: `node tests/run.mjs`(전부) PASS, 겹침 0. 배포는 큐 양이 말할 때 `/deploy`.
