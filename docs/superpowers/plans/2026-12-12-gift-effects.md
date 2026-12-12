# 기프트 조건부 효과 · 선명함 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 수치 기프트 45개를 막마다 한 번 발동하는 미미한 조건부 효과로 바꾸고, 복습(재방문 승리)·세트 착용으로 효과가 +1 되는 '선명함'을 더한다.

**Architecture:** 데이터는 `EGO_GIFTS[].eff`(js/core/data.js), 순수 계산(사서의 효과 목록·선명 여부·카드 글자)은 data.js 의 기프트 구역, 발동은 다대다 엔진(js/core/battle.js)의 세 지점(답, 교환 끝, 막 시작)에서 `mbGiftFire`. 화면은 기프트 카드 글자만 바뀌고 전투 화면엔 아무것도 띄우지 않는다.

**Tech Stack:** 빌드 없는 정적 JS(전역 공유 `<script>`), Playwright 테스트(tests/*.test.mjs), 시뮬 tools/sim/balance.mjs.

**Spec:** docs/superpowers/specs/2026-12-12-gift-effects-design.md

## Global Constraints
- 수치 기프트로 남는 것: 손님 pomodoro, active-recall, spaced-repetition, metacognition, beccaria, three-conditions 의 18개. 나머지 45개는 `perk` 를 지우고 `eff` 만 둔다.
- 한 기프트는 막마다 최대 한 번 발동. 효과 크기 1(45개 중 2는 다섯 개 이하), 선명하면 +1(겹쳐도 +1만).
- 선명: `save.vivid[손님id]` = 끝 시각(ms). 재방문(접대 시작 때 `masteryOf(g).dueNow`)으로 이기면 now+7일. 또는 그 손님 기프트 3종을 모두 착용.
- 조건부 기프트 손님의 세트는 `EGO_GIFT_RULES.setBonus` 를 받지 않는다(선명이 대신). 수치 손님 세트는 그대로.
- 전투에 숫자·글자·소리 없음(`fxOut`, `mb.log` 에 넣지 않는다). 발동 표시는 사서 몸의 작은 파티클 한 번뿐: 코어는 `mb.giftPings`(사서 unit id 목록)에 적고, 화면이 무대에 `stage.giftGlint(unitId)` 를 부른다. 자세히 안 보면 모를 정도로 희미하게.
- 카드 글자는 상태·숫자만("핵심 정답 · 체력 +1"), 조작 안내 문장 금지(decisions 12-05).
- 기프트별 효과 내용은 큐 양 보고·검수함에 옮기지 않는다.

## Review Focus
- 사서가 쓰러진 뒤(hp 0)엔 발동하지 않는다 — 특히 `hurt` 로 죽은 사서가 `heal` 로 살아나면 안 됨. Task 2 테스트.
- 회복이 최대 체력·흐트러짐 최대치를 넘지 않는다. Task 2 테스트.
- 예전 저장(`vivid` 없음)과 `eff` 없는 기프트가 섞여도 오류 없음. Task 1 테스트.
- 보스 접대 승리 시 하위 손님들 모두 선명해진다(기프트가 하위 손님 것이므로). Task 4 테스트.
- 1:1 엔진(`resolveScene` 경로)과 `giftTotals` 는 `eff` 기프트를 0으로 셈(오류 없음). Task 1 테스트.

---

### Task 1: 데이터 형식과 순수 계산

**Files:**
- Modify: `js/core/data.js` (EGO_GIFT_RULES, EGO_GIFTS 45개, 기프트 구역 ~1170-1240), `js/core/api.js`(gifts 핸들에 새 함수 노출)
- Test: `tests/gifts.test.mjs`(새로, tests/libs.test.mjs 의 서버·boot 머리 그대로)

**Interfaces:**
- Produces:
  - `EGO_GIFTS[].eff = {on, n?, do}` — on ∈ `correct|key|wrong|combo|win|lose|hit|hurt|break|kill|low`, combo 는 `n`(연속 수), do 는 키 하나: `{heal:k}|{calm:k}|{light:k}|{draw:k}|{emo:k}|{give:{st,k,to:"self"|"foe"}}`
  - `EGO_GIFT_RULES.vividDays = 7`
  - `giftVivid(s, guestId, libId, now) -> boolean` (vivid 기간 안이거나 그 사서가 3종 착용)
  - `giftEffects(s, libId, now) -> [{id, on, n, do, k}]` — 착용한 eff 기프트만, k = 기본 크기 + (선명?1:0)
  - `giftEffText(g, vivid) -> string` — 예 `"핵심 정답 · 체력 +1"`, 선명이면 숫자가 +1 된 글자
  - `activeSets` 는 그대로, `giftTotals` 는 eff 손님 세트에 setBonus 를 더하지 않음

- [ ] **Step 1: 실패하는 테스트** — `tests/gifts.test.mjs`:
  - `data: 45 eff / 18 perk` — `EGO_GIFTS.filter(g=>g.eff).length===45`, 남는 18개가 Global Constraints 의 손님들, eff 기프트엔 `perk` 없음, 모든 eff 의 on·do 가 허용 값, k(2인 것) ≤5.
  - `effects: equip → giftEffects` — 새 저장에서 kyu 에 eff 기프트 하나 착용 → 길이 1, k===기본.
  - `vivid: window` — `save.vivid={[gid]:now+1}` → k 기본+1; `now-1` → 기본.
  - `vivid: full set` — 그 손님 3종 착용 → 셋 다 k+1, `giftTotals(s,"kyu").hp` 에 setBonus 2 없음.
  - `old save` — `vivid` 없는 저장 + perk 기프트 착용 → `giftEffects` 빈 배열, `giftTotals` 오류 없음, `bonusLabel` 정상.
  - `text` — `giftEffText` 가 모든 eff 기프트에 빈 문자열 아님, "해" "하세요" 로 끝나지 않음.
- [ ] **Step 2:** `node tests/run.mjs gifts` → FAIL(함수 없음).
- [ ] **Step 3:** data.js 구현. 45개 효과 배정: 손님 주제와 이어지게(예: 강도=`hurt`→힘, 진실·공익=`key`→흐트러짐), 손님마다 on 이 서로 다르게, 전체 on 분포 고르게. 이름·부위·text 는 그대로.
- [ ] **Step 4:** `node tests/run.mjs gifts` → PASS, `npm run check:content` → 오류 0.
- [ ] **Step 5: Commit** `기프트 조건부 효과 데이터`

### Task 2: 전투 발동

**Files:**
- Modify: `js/core/battle.js` (`mbCreate` 사서 x 에 `gifts`, `mbAnswer`, `mbResolveNext` 교환 끝 — `mbSync(ally)` 바로 앞, `mbStartScene` 사서 처리), `js/core/api.js`(`battleApi` 에 테스트용 `giftFired` 노출 없음 — 상태로만 확인)
- Test: `tests/gifts.test.mjs`

**Interfaces:**
- Consumes: `giftEffects(save, libId, nowMs())`
- Produces: `mb.x[allyId].gifts = [{id,on,n,do,k}]`, `mb.x[allyId].giftUsed = Set` (막 시작 때 비움), `mbGiftFire(u, on, foe)`

- [ ] **Step 1: 실패하는 테스트** (`A=__studyGame.battleApi`, 고정 rng, `setNow` 사용):
  - `fire: key heal` — eff `{on:"key",do:{heal:1}}` 기프트만 착용, 체력 −5 해 둔 사서, 핵심 문제 정답 처리 → 체력 +1. 같은 막에 다시 → 그대로(막당 한 번).
  - `fire: cap` — 체력 가득일 때 heal → maxHp 넘지 않음; calm 도 maxStagger 넘지 않음.
  - `fire: dead` — hp 0 인 사서에 hurt/heal 기프트 → hp 0 그대로.
  - `fire: next scene` — light/draw 는 `pendingLight`/`pendingDraw` 로 다음 막에 반영, give 는 `mbGive`(다음 막 상태).
  - `silent` — 발동한 교환의 `res.fx`·`mb.log` 에 기프트 흔적 없음, 대신 `res.giftPings` / 답 뒤 `mb.giftPings` 에 그 사서 id.
- [ ] **Step 2:** `node tests/run.mjs gifts` → FAIL.
- [ ] **Step 3:** 구현. 지점: `mbAnswer` 끝 → 살아 있는 사서마다 `correct`/`wrong`, 핵심이면 `key`, `mb.combo>=n` 이면 `combo`. 교환 끝 → ally 기준 `win`/`lose`(clash 승패), `hit`(G 에 hp 피해), `hurt`(P 에 hp 피해, 살아 있을 때만), `break`(적 새로 흐트러짐), `kill`. 막 시작 → 사서 hp ≤ maxHp/2 면 `low`. heal/calm 은 `cu.hp`/`cu.st` 에 더하고 최대치로 자름(흐트러진 동안 calm 은 무시), emo 는 `mbCoin(u,k,true)`, give `to:"foe"` 는 교환 상대(없으면 무시).
- [ ] **Step 4:** `node tests/run.mjs gifts mbdata core` → PASS.
- [ ] **Step 5: Commit** `기프트 효과가 전투에서 조용히 발동`

### Task 3: 발동 빛 (무대)

**Files:**
- Modify: `js/stage/fx.js`(또는 stage-fx 스킬이 가리키는 자리), `js/stage/stage.js`(공개 메서드), `js/ui/battle.js`(답 처리 뒤·교환 연출 때 `giftPings` 읽어 부름)
- Test: `tests/stage.test.mjs`

**Interfaces:**
- Consumes: `mb.giftPings` / `res.giftPings` (Task 2)
- Produces: `stage.giftGlint(unitId)` — 그 사서 몸 둘레에 작은 빛 알갱이 몇 개가 약 0.6초 떠올랐다 사라짐. 겹쳐 불러도 하나만.

- [ ] **Step 1:** 스킬 `stage-fx` 읽고 그 절차대로.
- [ ] **Step 2: 실패하는 테스트** — `giftGlint("a1")` 뒤 활성 파티클 1 묶음, 1초 뒤 0, 모르는 id 는 오류 없음.
- [ ] **Step 3:** 구현. 크기·밝기는 타격 이펙트보다 훨씬 작고 흐리게(가산 혼합, 낮은 불투명도). 탭=빨리 감기 때도 막지 않는다.
- [ ] **Step 4:** `node tests/run.mjs stage ui` PASS, `node tools/shot.mjs` 전투 장면에서 눈으로 "자세히 봐야 보이는" 정도인지 확인.
- [ ] **Step 5: Commit** `기프트 발동 때 사서가 은은하게 반짝임`

### Task 4: 선명함 기록과 기프트 카드

**Files:**
- Modify: `js/core/api.js`(`battleSettle`), `js/ui/library.js`(`perkText`·세트 줄), `js/ui/style.css`(선명 표시 한 줄)
- Test: `tests/gifts.test.mjs`, `tests/library.test.mjs`

**Interfaces:**
- Consumes: `giftVivid`, `giftEffText`, `EGO_GIFT_RULES.vividDays`
- Produces: `save.vivid[guestId]`

- [ ] **Step 1: 실패하는 테스트:**
  - `settle: revisit win` — 정복·due 지난 손님 이기고 settle → `save.vivid[g] ≈ now+7일`. 재방문 아님 → 안 바뀜. 짐 → 안 바뀜.
  - `settle: boss` — 보스(`business-boss`) 재방문 승리 → `bossParts` 손님 모두 vivid.
  - library: eff 기프트 카드 `.perk` 가 `giftEffText` 와 같음, 선명하면 카드에 `.vivid` 클래스.
- [ ] **Step 2:** FAIL 확인.
- [ ] **Step 3:** 구현. 카드: eff 면 `giftEffText(g, vivid)`, perk 면 예전 `perkText`. 선명 표시는 카드 테두리 금박 빛 한 겹(새 글자 없음). 세트 줄: eff 손님 세트가 다 차면 기존 `.on` 그대로.
- [ ] **Step 4:** `node tests/run.mjs gifts library` → PASS, `node tools/shot.mjs` 로 도서관 기프트 탭 보고 겹침·잘림 없는지 눈으로.
- [ ] **Step 5: Commit** `복습으로 기프트가 선명해짐, 카드에 효과 표시`

### Task 5: 밸런스와 문서

**Files:**
- Modify: `tools/sim/balance.mjs`(GS 에 `e8` = 형법 층 eff 기프트 8개 착용 프리셋), `docs/battle.md`(기프트 절), `docs/decisions.md`(한 줄), `docs/content.md`·`.claude/skills/add-lecture/SKILL.md`(새 손님 기프트는 eff 형식), `docs/HANDOFF.md`

- [ ] **Step 1:** runner 에게 시뮬: 기프트 0 / 8(수치) / e8, 사서 1·3명, 정답률 70%·30% 승률.
- [ ] **Step 2:** 판정 — e8 승률이 8(수치)보다 +3%p 이상 높거나 30% 셋 승률이 35% 넘으면 효과를 깎고 다시.
- [ ] **Step 3:** 문서 갱신(decisions: "2026-12-12 · 기프트: 초반 18개만 수치, 나머지는 막당 한 번 미미한 조건부 효과. 재방문 승리 7일·세트 착용 = 선명(+1). 전투엔 숫자 없이 사서에 은은한 빛 한 번(큐 양)").
- [ ] **Step 4:** 전체 테스트·겹침 0건(runner), 그 뒤 /deploy.
- [ ] **Step 5: Commit** `기프트 밸런스·문서`
