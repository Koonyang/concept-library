# 내 공부로 하기 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 외부인이 자기 AI 의 답을 붙여넣으면 게임이 손님·적·책장을 조립해 별도 서고에서 바로 접대할 수 있게 한다.

**Architecture:** `js/core/own/` 의 순수 규칙 파일들이 `data.js` 직전에 실려, 내 서고일 때만 `GUEST_FILES` 와 층 목록을 바꿔 끼운다. 저장되는 것은 정리된 글뿐이고 손님 파일 모양은 켤 때마다 만든다. 화면은 `js/ui/own.js` 하나.

**Tech Stack:** 빌드 없는 일반 `<script>` + ES 모듈 화면, node 테스트(`tests/lib`, `tools/lib/core.mjs`), playwright-core.

**Spec:** `docs/superpowers/specs/2026-12-25-own-library-design.md`

## Global Constraints
- 큐 양 서고: 손님·층·수치·저장 키 `concept-library-game-v1` 그대로. 화면은 첫 화면 버튼 하나만 늘어난다.
- 가로 844×390 만 맞춘다. 막는 팝업·확인창 금지(지우기는 버튼을 한 번 더 누르는 방식). 전투 UI 겹침 0건.
- 새 의존성·서버·외부 요청 없음. 산세리프만.
- 저장 키: 내 서고 글 `concept-library-own-v1`, 내 서고 진행 `concept-library-own-save-v1`, 지금 서고 `concept-library-mode`(`"own"` 이면 내 서고).
- 한도: 한 번에 손님 5명, 전체 30명, 손님당 일반 문제 5~14개·사례 1~2개, 소주제 1~3개. 글 길이: 개념 30, 문제 140, 보기 60, 해설 85, 손님 해설 400, 이름 20, 짧은 글 60자(해설 이하 글은 자르고, 문제·보기는 넘치면 그 문제를 뺀다). 붙여넣기 전체 200,000자.
- 사서 책장 세기 0.90~1.15(`pageRatio`).
- 커밋은 한국어, 끝에 `[library-…]`. 브랜치 `claude/game-ui-ux-redesign-4l6p7o`.

## Review Focus
1. AI 답이 ```` ```json ```` 울타리·앞뒤 인사말·끝 쉼표·둥근 따옴표를 달고 옴 → 그대로 읽힌다 (Task 1).
2. 답이 길어 중간에 잘림 → 온전한 손님은 살리고, 잘렸다고 알린다 (Task 1).
3. 같은 답을 두 번 붙여넣음 → 손님이 둘로 늘지 않고 진행도 남는다 (Task 3).
4. 붙여넣은 글에 `<img src=x onerror=…>` → 모든 화면에 글자로만 보인다 (Task 5).
5. 저장이 막혔거나 가득 참 → 만들었다고 하지 않고 이유를 보여 준다 (Task 3).

---

### Task 1: 답 읽기와 검사
**Files:** Create `js/core/own/parse.js`, `tests/own.test.mjs`, `tests/fixtures/own-good.json`(손님 3명: level 1·2·3, 소주제 1·2·3개, shape 서로 다르게, 과목은 생물); Modify `index.html`(마지막 손님 파일 뒤, `data.js` 앞에 `<script>`)

**Interfaces — Produces** (전역, 화면·저장소 모름):
- `OWN_LIMIT` 위 한도를 담은 객체 · `OWN_SHAPES` 이름 배열 6개
- `ownParse(text) → {subject, guests:[G], issues:[{guest:string|null, msg:string}], cut:boolean}`. 절대 throw 하지 않는다.
- `G = {concept, summary, level, shape, topics:[{name, enemy, questions:[Q]}], cases:[Q], attacks[3], bigAttack, cards:[{name,flavor}]×3, coat, gifts:[{name,text}]×3, imprint}` (빠진 이름은 기본값으로 채워짐)
- `Q = {type:"mc",q,right,wrong[3],why} | {type:"ox",q,answer:boolean,why} | {type:"short",q,answer,accept[],why}`
- `ownFixText(result) → string` AI 에 다시 줄 수정 요청문. issues 가 없으면 `""`.

- [ ] **Step 1: 실패하는 테스트** — `tests/own.test.mjs` 에 `loadCore()` 로 아래를 확인
```js
ok(P(good).guests.length===3 && !P(good).issues.length)
ok(same(P("네! 여기 있어요\n```json\n"+good+"\n```\n도움이 됐길"), P(good)))
ok(same(P(good.replace(/\]\s*}\s*$/,",]}")), P(good)))            // 끝 쉼표
ok(P(smartQuoted).guests.length===3)                               // 구조 따옴표가 “ ”
{ const r=P(good.slice(0, good.lastIndexOf('"cases"'))); ok(r.cut && r.guests.length===2) }
for (const t of ["", "안녕", "[]", "null", '{"guests":5}', "x".repeat(200001)]) ok(P(t).guests.length===0 && P(t).issues.length>0)
ok(문제 하나의 right 를 wrong[0] 과 같게 → 그 문제만 빠지고 issues 에 그 문제 글이 들어 있음)
ok(일반 문제가 4개뿐인 손님 → guests 에 없고 issues[0].guest 가 그 개념 이름)
ok(why 없는 문제·answer 가 "참" 인 ox·답이 빈 short → 각각 빠짐)
ok(level:9 → 2, shape:"xyz" → "stages", hp:999 같은 모르는 칸 → 결과에 없음)
ok(!/[<>"]/.test(모든 글자 칸 of P(good 에 '<img src=x onerror=1>' 을 개념·문제·보기·이름에 넣은 것)))
ok(ownFixText(나쁜 것).includes(빠진 문제 글) && ownFixText(P(good))==="")
```
- [ ] **Step 2:** `node tests/own.test.mjs` → FAIL (`ownParse is not defined`)
- [ ] **Step 3: 구현.** 첫 `{` 부터 읽는다. 순서: 그대로 `JSON.parse` → 문자열 밖의 둥근 따옴표·끝 쉼표를 고쳐 다시 → 실패하면 `"guests":[` 안에서 괄호 짝이 맞는 객체만 하나씩 건지고 `cut:true`. `eval`·`Function` 금지. `ox` 의 answer 는 `true/false/"O"/"X"` 만 받는다. short 의 답은 `normAns` 규칙으로 비지 않아야 한다(`engine.js` 가 뒤에 실리므로 부를 때 참조).
- [ ] **Step 4:** `node tests/own.test.mjs` → PASS
- [ ] **Step 5:** 커밋

### Task 2: 손님 조립
**Files:** Create `js/core/own/build.js`; Modify `index.html`, `tests/own.test.mjs`, `tools/content/check.mjs`

**Interfaces — Consumes** `ownParse`, `G`. **Produces:**
- `ownHash(str) → string` 소문자 영숫자 7자
- `ownBuild(entry:{id, subject, floorId, g:G}) → GuestFile` (`_define.js` 의 모양, `boss` 없음). 같은 입력이면 늘 같은 결과
- `ownFloor(subject, floorId) → FLOORS 항목`
- id 규칙: 문제 `<id>-q0…`·`<id>-k0…`, 적 `<id>-e0…`, 책장 `<id>-p0…2`, 장서복 `<id>-coat`, 기프트 `<id>-g0…2`, 개념 `<id>-c0…`

조립 규칙:
- 소주제 하나 = 적 하나, 문제가 가장 많은 소주제가 우두머리(첫 칸). 사례 문제는 우두머리, 두 번째 사례는 적이 둘 이상이면 둘째 적. 개념 지도도 소주제대로.
- 객관식 보기는 문제 id 로 정한 순서로 섞는다. short 는 `term:"용어"`.
- 기믹은 spec 의 표. 기믹 이름은 소주제 이름이 아니라 shape 별 고정 이름(단계·예외·혼동·누적·여파·나열).
- 적 모델·palette·archetype·accessory·표지·층 무대(`FLOOR_KINDS` 중)·소품은 id 해시로, 코드 안 허용 목록에서 고른다. 한 무리 안에서 모델이 겹치지 않는다.
- 사서 책장: 틀 묶음 6개(shape 마다 하나), 각 R·R·SR 3장(빛1감정0 / 빛2감정1 / 빛2감정2). 효과는 `PAGE_FX` 에 있는 것만, shape 와 이어지게. 기프트·각인·적 책장 틀도 shape 마다 하나. 기존 손님 파일의 값을 본뜬다.
- 장서복: `perk` 는 light·emotion·recover 중, `stats` 는 `{hp:65,st:26,speed:[2,5]}`, `coat` 는 이미 있는 번호, `look` 은 `data-learning.js` 의 모양.
- 풀: 책장 w 10·10·6, 장서복 w 4.

- [ ] **Step 1: 실패하는 테스트**
```js
ok(same(ownBuild(e), ownBuild(e)))
ok(모든 shape 6 × 소주제 1·2·3 × level 1·2·3 조합에서: conceptErrors·gmRuleErrors·imErrors·pageFxErrors 가 비고, acqAudit().ok)
ok(그 책장 전부 0.90 <= pageRatio(p) && pageRatio(p) <= 1.15)
ok(mc 마다 options[correctIndex] === 원래 right, 40문제에서 correctIndex 가 0~3 모두 나옴)
ok(shape "list" + 소주제 1개 → 기믹 when 이 {every:3})
```
- [ ] **Step 2:** `node tests/own.test.mjs` → FAIL (`ownBuild is not defined`)
- [ ] **Step 3: 구현** (위 규칙)
- [ ] **Step 4:** `check.mjs` 에 환경변수 `OWN=<답 파일>` 을 더한다: `loadCore` 의 `before["js/core/data.js"]` 로 조립한 손님·층을 끼워 기존 검사를 그대로 돌린다. 이때 전용 책장 뽑기와 손님 평균 인플레 검사는 건너뛴다. 층은 Task 3 의 `OWN_FLOORS` 이름으로 넣는다(`data.js` 의 `FLOORS` 를 `const FLOORS = typeof OWN_FLOORS!=="undefined"&&OWN_FLOORS ? OWN_FLOORS : [ …지금 것… ]` 로 이 단계에서 바꾼다).
- [ ] **Step 5:** `node tests/own.test.mjs` → PASS, `OWN=tests/fixtures/own-good.json npm run check:content` → 오류 0, `npm run check:content` → 오류 수가 고치기 전과 같음
- [ ] **Step 6:** 커밋

### Task 3: 내 서고 저장과 갈아 끼우기
**Files:** Create `js/core/own/store.js`; Modify `index.html`, `js/core/data.js`(SAVE_KEY·공용 책장), `js/core/save.js`(첫 사서 이름), `js/core/api.js`, `tests/own.test.mjs`

**Interfaces — Consumes** `ownParse`, `ownBuild`, `ownFloor`, `ownHash`. **Produces:**
- 전역 `OWN_ON:boolean`, `OWN_FLOORS:Array|null`. `store.js` 가 실릴 때 정해진다. `OWN_ON` 이면 `GUEST_FILES` 를 비우고 내 손님으로 채운다.
- `Game.own = { on, list() → [{id, concept, subject, questions:number, won:boolean}], preview(text) → ownParse 결과, add(result) → {ok, added, updated, why?}, remove(id) → {ok,why?}, clear() → {ok,why?}, exportText() → string, enter() , leave() , fixText(result) }`. `enter`·`leave` 는 `concept-library-mode` 만 바꾸고 새로고침은 화면이 한다.
- 저장 모양: `{v:1, guests:[{id, subject, floorId, g}]}`. `floorId = "own-f"+ownHash(subject)`, `id = "own-"+ownHash(subject+"|"+concept)`(같은 과목·개념이면 바꿔 넣기).
- 내보낸 글도 `ownParse` 가 읽는다: 여러 과목이면 `{v:1, packs:[{subject,guests}]}`, `ownParse` 결과의 각 G 에 `subject` 를 넣고 `add` 는 `g.subject || result.subject` 를 쓴다(이 갈래를 Task 1 파일에 더한다). 가져오기는 한 번에 5명 한도 대신 전체 30명 한도만 본다.

- [ ] **Step 1: 실패하는 테스트** (`loadCore` 에 가짜 `localStorage`·`location` 을 넘김)
```js
ok(모드 없음 → OWN_ON false, WEAK_POINTS 첫 id "beccaria", SAVE_KEY "concept-library-game-v1")
ok(큐 양 저장을 넣어 두고 내 서고에서 add·접대 승리·clear 를 해도 "concept-library-game-v1" 글자가 그대로)
ok(add(P(good)) → {ok:true, added:3, updated:0}; 다시 add → {added:0, updated:3}, list().length===3)
ok(다시 실으면 WEAK_POINTS 3명·FLOORS 1개, COMBAT_PAGES 중 starter 가 아닌 것은 모두 own- 로 시작, acqAudit().ok)
ok(다른 손님을 하나 더해도 앞 손님의 conqueredIds·pageCounts 가 남음)
ok(내보낸 글을 빈 저장소에서 preview→add → list 가 같음, 과목 2개일 때도)
ok(setItem 이 throw → add 가 {ok:false, why:/저장/} 이고 list() 는 그대로)
ok(저장 글자가 깨졌음 "{oops" → 오류 없이 실리고 list() 는 [])
ok(손님 30명일 때 하나 더 → {ok:false, why:/30/})
ok(내 서고 손님 0명으로도 모든 core 파일이 오류 없이 실림)
ok(내 서고 첫 사서 이름 "사서", 큐 양 서고는 "큐 양")
```
- [ ] **Step 2:** `node tests/own.test.mjs` → FAIL
- [ ] **Step 3: 구현.** `OWN_ON` = 모드가 `"own"` 이거나 주소에 `own=1`(있으면 모드도 저장). `location`·`localStorage` 가 없거나 막혀도 큐 양 서고로 켜진다. `data.js`: `OWN_ON` 이면 `SAVE_KEY` 를 바꾸고, 공용 책장·장서복 중 기본(starter·novice)이 아닌 것은 뺀다. `remove`·`clear` 는 진행(별·기록)을 건드리지 않는다. `clear` 만 `concept-library-own-save-v1` 도 지우고 `saveFrozen` 을 켠다.
- [ ] **Step 4:** `node tests/own.test.mjs` 와 `node tests/run.mjs core mbdata decks library libs` → PASS
- [ ] **Step 5:** 커밋

### Task 4: 균형 재기
**Files:** Create `tools/sim/own.mjs`; Modify `package.json`(`"sim:own"`), `js/core/own/build.js`(틀 수치만), `docs/tools.md`

**Interfaces — Consumes** `ownBuild`, `tools/sim/ai.js` 의 `SimAI.act()`(부르는 법은 `tools/sim/career.mjs` `fight`).

- [ ] **Step 1:** `tools/sim/own.mjs`: 내 손님(shape 6 × level 3, 소주제 2개, 문제 10+2)과 같은 `weakness` 의 보스 아닌 기존 손님을 같은 조건(기본 덱, 사서 1명·3명, 정답률 0.7, 손님마다 `N` 판 기본 100, 시드 고정)으로 싸우게 하고 승률·평균 막 수 표를 낸다. level 마다 평균이 기준 평균에서 승률 ±15%p, 또는 shape 하나가 ±25%p 를 벗어나면 `✗` 와 종료 코드 1.
- [ ] **Step 2:** `npm run sim:own` → 벗어난 칸을 `build.js` 의 적 책장·기믹 수치로 맞춘다(엔진 상수와 기존 손님은 안 건드림). 종료 코드 0 이 될 때까지.
- [ ] **Step 3:** `node tests/own.test.mjs` → PASS(책장 세기 범위 유지), 커밋

### Task 5: 화면
**Files:** Create `js/core/own/prompt.js`(`OWN_PROMPT` 문자열), `js/ui/own.js`, `tests/own-ui.test.mjs`; Modify `index.html`, `js/ui/app.js`, `js/ui/screens.js`(`renderHome`), `js/ui/nav.js`, `js/ui/style.css`, `tools/shot.mjs`(장면 `own`), `tests/run.mjs`(`AFFECTS`: `js/core/own/`·`js/ui/own.js` → `own`)

**Interfaces — Consumes** `Game.own`. **Produces** `renderOwn(root, nav)`, `nav.own()`, `root.dataset.screen==="own"`.

`OWN_PROMPT` 에 꼭 들어갈 것: spec 의 JSON 모양 전체, shape 6개의 뜻, 한도, "JSON 만 출력", "노트에 없는 사실은 쓰지 말 것", "애매한 내용은 문제로 만들지 말 것", 사례는 상황에 적용해야 풀리게, 오답 보기는 흔한 착각으로, short 는 이름이 하나로 굳은 답만, O 와 X 섞기, 손님 1~5명은 노트 분량에 맞게, 마지막 줄 "아래가 내 노트다:".

화면(왼쪽 = 만들기, 오른쪽 = 내 손님):

    ← 처음으로            내 공부로 하기
    [① 지시문 복사]                          생물의 층
    ② 내 AI에 지시문과 노트를 함께 붙여넣기      세포막 수송 · 12문제   [지우기]
    ③ [ AI의 답을 여기에 붙여넣기      ]       효소 · 10문제         [지우기]
    [손님 만들기]
    손님 2명 · 문제 1개 뺌 [수정 요청 복사]     [접대하러 가기] [파일로 내보내기] [파일 가져오기]
    AI가 쓴 문제라 틀릴 수 있어요               [모두 지우기] [개념의 서고로 돌아가기]

- 붙여넣으면 바로 `preview` 로 결과 줄을 보여 주고, [손님 만들기]가 `add` 한 뒤 내 서고로 새로고침해 이 화면으로 돌아온다. 결과 줄·지우기는 화면 안에서만.
- 첫 화면: 큐 양 서고에는 작은 [내 공부로 하기], 내 서고에는 [손님 만들기]. 내 서고 메뉴엔 "계시"가 없고 본편도 안 나온다. 손님이 0명이면 어떤 이동도 이 화면으로 온다. 내 서고의 층 저장 키는 `concept-library-floor-own`.
- 복사 실패 때는 설정의 저장 옮기기와 같은 방식(글을 칸에 보여 줌).

- [ ] **Step 1: 실패하는 테스트** (`tests/own-ui.test.mjs`, `app.test.mjs` 방식, 844×390)
```js
ok(첫 화면 → [내 공부로 하기] → dataset.screen "own")
ok(?own=1 첫 방문 → 곧장 "own", 큐 양 손님 이름이 화면에 없음, pageerror 0)
ok(good 붙여넣기 → "손님 3명" → 만들기 → 새로고침 뒤 목록 3줄)
ok(접대하러 가기 → 층 → 손님 → 접대 시작 → 문제 답 → 한 막 진행, 오류 0)
ok(나쁜 답 → 이유가 보이고 [수정 요청 복사] 있음, [손님 만들기] 는 disabled)
ok('<img src=x onerror="window.__x=1">' 을 모든 글자 칸에 넣은 손님으로 층·손님 정보·전투·결과·도서관 탭 전부 → window.__x 없음)
ok([모두 지우기] 한 번 = 글자만 바뀜, 두 번 = 0명)
ok([개념의 서고로 돌아가기] → 큐 양 층 5개, 저장 그대로)
ok(own 화면에서 보이는 버튼·칸끼리 겹침 0, 화면 밖으로 나간 것 0)
```
- [ ] **Step 2:** `node tests/own-ui.test.mjs` → FAIL
- [ ] **Step 3: 구현**
- [ ] **Step 4:** `node tests/own-ui.test.mjs` → PASS, `node tools/shot.mjs own` 사진을 눈으로 확인
- [ ] **Step 5:** 커밋

### Task 6: 실제 답으로 확인, 문서, 배포
**Files:** Modify `docs/decisions.md`, `docs/HANDOFF.md`, `docs/ui.md`, `docs/content.md`; Create `tests/fixtures/own-real.json`

- [ ] **Step 1:** `lectures/ai-intro/` 노트 한 편으로 `OWN_PROMPT` 를 그대로 따라 답을 써서 `own-real.json` 으로 둔다. `ownParse` 이슈 0, `OWN=… npm run check:content` 오류 0. 막히는 곳은 지시문을 고친다. 다른 회사 AI 의 답은 여기서 확인할 수 없으니 보고에 그렇게 적는다.
- [ ] **Step 2:** decisions.md 에 네 줄: 방식 A, 별도 서고, 안내 글 예외, 자동 손님은 수치를 AI 에게서 받지 않음. 나머지 문서엔 파일·흐름·`npm run sim:own`.
- [ ] **Step 3:** `npm test` 전부 통과 + 겹침 0건
- [ ] **Step 4:** 스킬 `/deploy` 로 배포하고 검수함 갱신. `?own=1` 라이브 주소를 보고에 적는다.
