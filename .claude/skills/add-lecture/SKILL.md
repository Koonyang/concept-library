---
name: add-lecture
description: 큐 양이 준 인강·강의 노트(텍스트, 사진, PDF)를 읽고 약한 개념을 손님으로 만들어 게임 데이터에 넣는다 — 층, 손님, 문제(일반·핵심), 적 무리, 적 책장, 사서 책장, 소각 풀, 장서복, 에고 기프트까지. "새 강의 넣어줘", "이 내용으로 손님 만들어", "강의 추가", "책장/적 만들어" 같은 요청에 쓴다.
---

# 새 강의 → 손님 넣기

이 문서만 따르면 된다. `docs/content.md`는 처음부터 읽지 말고, 아래에 없는 것이 필요할 때 그 절만 연다(`node tools/outline.mjs docs/content.md` 로 절을 찾아 그 절을 통째로).
예시 손님은 `defamation-truth`(형법의 층). 막히면 그 손님 데이터를 그대로 본뜬다.

## 0. 먼저 큐 양에게 확인 (한 번에 모아서)
**노트 찾기(2026-12-19):** 큐 양이 노트를 붙여 주지 않았으면(「오늘 강의」「N강」 등) 묻기 전에 `git fetch origin main` → `git ls-tree -r --name-only origin/main lectures/`. 다른 Claude 대화가 강의를 `lectures/<과목>/NN-*.md`(목차 `README.md`)로 main 에 올린다. 아직 책으로 안 만든 회차(손님 `sourceNote` 와 견줌)를 `git show origin/main:<경로>` 로 읽고, 작업 브랜치에 `git merge origin/main`.
**다 쓴 노트는 지운다(2026-12-28 큐 양):** 손님으로 만들어 검사까지 통과한 회차의 `NN-*.md` 는 같은 작업에서 `git rm`, 목차 `README.md` 줄은 남기고 링크만 뺀다. 아직 손님이 안 된 회차는 지우지 않는다. 지난 노트가 꼭 필요하면(보스·문제 보강) `git log --diff-filter=D --name-only -- lectures` 로 찾아 `git show <커밋>^:<경로>` 로 그 파일만 읽는다.
노트를 읽은 뒤, 아래 중 **노트로 정할 수 없는 것만** 한 메시지로 묻는다. 정할 수 있으면 묻지 않는다.
**순서(2026-12-12 큐 양): 노트 내용에 애매한 곳이 있으면 데이터를 하나도 만들기 전에 먼저 묻고, 답을 받아 전부 해결한 뒤에 인게임 반영을 시작한다.** 해석해서 만들어 놓고 나중에 "확인 부탁"으로 보고하지 않는다. 애매한 곳이 없으면 묻지 않고 바로 만든다.
- 어느 층(기존 층 / 새 과목이면 새 층 이름)
- 노트가 애매하거나 판례 결론이 갈리는 곳(추측해서 문제로 만들지 않는다)
- 기믹(적 4명 이상 등)은 큐 양이 먼저 말했을 때만. 기본은 적 최대 3명이되 **3명 고정이 아니다**: 강력한 개체 하나가 주사위를 몰아 받는 홀로 선 적(`solo:n`, decisions 2026-12-21)도 Claude 재량으로 고른다. 고르는 법은 1절 "적 구성".
- 적 무리 기믹은 묻지 않고 Claude가 고른다(2026-12-05). ✕(규칙 변경)인 기믹만 한 줄로 묻는다.

## 1. 노트 → 설계 (코드 쓰기 전에 머릿속으로)
- 손님 1명 = 강의 하나(또는 약한 개념 하나). `weakness`: 쉬움 1 / 보통 2 / 어려움 3.
- 소주제를 뽑고(보통 2–3개), **적 구성은 소주제 수와 따로** 정한다. 가장 중요한 적이 **우두머리**(첫 칸, `leader:true`).
- **적 구성(2026-12-28 큐 양: 3명·주사위 4개로 굳지 않게)**: 적 1·2·3명과 적마다의 속도 주사위 수를 개념 모양에 맞춰 고른다. 여러 소주제를 한 적이 맡아도 된다(`q` 에 다 넣는다). 주사위는 `enemies[].dice`(1~5, 없으면 공식: 우두머리 2(난이도 3은 3)·졸개 1), 합은 3~6.
  - 하나의 원리·거대한 개념 → 홀로 선 적(`solo:2~3`, 필요하면 `dice:3~5`) / 맞서는 두 개념·혼동 쌍 → 정예 둘(`dice` 2+2·3+2) / 원칙과 예외 → 약한 우두머리와 센 부하(1+3) / 나열·단계 → 셋(2+1+1 말고 1+2+2·3+1+1 등도)
  - 바로 앞 두 손님과 구성이 같거나 적 수가 세 손님 연속 같으면 검사 ✗. 주사위를 공식보다 늘리거나 줄였으면 5절 시뮬로 승률을 보고 `enemyHpMul` 로 맞춘다.
- 문제: 일반 8–12개(`-q0`부터) + 핵심 2개(`-k0`·`-k1` 둘 다 사례형 mc, `hard:true`). 적 체력이 맡은 문제 수에 비례하니 적끼리 2–7개로 나눈다.
- 이름 짓기: 손님 `concept`는 개념 이름 그대로. 적·책장·장서복·기프트 이름은 개념을 의인화한 짧은 한국어("허위의 소문꾼", "상당한 이유").
- 사서 책장 수치는 아래 **1-1 세기 예산**으로 먼저 정한다(검사에서 걸린 뒤 고치는 게 아니라 설계할 때부터).
- 기믹은 아래 **1-2 기믹 고르기**로 정한다(주사위 + 상태 하나만 반복하지 않게).

### 1-1. 사서 책장 세기 예산 — 인플레 관리 (2026-12-02 큐 양)
큐 양: "약간의 인플레는 환영, 가파르면 안 됨." 손님마다 책장이 조금씩 세지는 건 괜찮지만, 새 손님 책장이 앞 손님들보다 확 세지면 안 된다
(실제 사례: 비밀번호의 잠금이 빛 1·감정 0에 주사위 둘이라 세기 1.96 → 하향). 식·기준 전체는 `docs/battle.md` 6-1, 계산 코드는 `tools/content/page-power.mjs`.

**세기 = 값 ÷ 예산** (머릿속 어림으로 충분, 확인은 `npm run check:pages`)
- 값 = 주사위마다 (min+max)/2 × (공격 1, 방어·회피 0.8) + 두 번째 주사위부터 +1.5씩
  + 효과 n중첩 × 단가(마비 1.5 · 허약·무방비·보호·힘 1 · 신속·속박 0.6 · 출혈 0.5 · 빛 1 = 2) × 발동 확률(사용 시 1 · 적중 0.6 · 합 승리/패배 0.5)
  + 조건부 위력 더하는 값 × 주사위 수 × (감정 조건 0.5 · 마지막 적/출혈 0.35)
- 예산 = 2 + 비용×2 + 감정×0.75 + 등급(N 0 · R 0.5 · SR 1 · SSR 1.5 · L 2)

**목표 세기**
| 구분 | 목표 | 검사 |
|---|---|---|
| R·N 책장 | 0.9~1.15 | 1.20↑ △, 1.35↑ ✗ |
| SR·SSR (주사위 둘 이상) | 1.0~1.20 | 1.20↑ △(이유를 보고), 1.35↑ ✗ |
| 전설(L, 보스 책만) | 1.25~1.45 ("SSR보다 약간 강한 정도") | 1.45↑ △, 1.60↑ ✗ |
| 손님 평균(전설 제외) | 앞선 손님들 평균의 중앙값 + 0.10 이내 권장 | +0.20↑ △, +0.30↑ ✗ |

**기준점 책장 (이 근처에 맞춘다)**
| 칸 | 예시 | 세기 |
|---|---|---|
| R 빛1·감정0, 주사위 하나 3~6 + 작은 효과 | 지불 능력(관통 3~6, 적중 무방비 1) | 1.13 |
| R 빛1·감정0, 방어 하나 | 상당한 이유(방어 4~8) | 1.07 |
| R 빛2·감정1, 주사위 하나 5~8 | 공공의 이익(참격 5~8) | 0.90 |
| R 빛2·감정1, 주사위 둘(작게) | 비밀번호의 잠금(방어 3~6·관통 2~4, 합 승리 속박 1) | 1.16 |
| SR 빛2·감정2, 주사위 둘 | 피고인의 입증(관통 4~6·방어 3~5) | 1.14 |
| SSR 빛3·감정3, 주사위 둘 | 형법 제10조(방어 5~9·타격 4~7) | 1.07 |
| L 빛1·감정3, 주사위 셋(작게) | 세 갈래의 봉인(2~4·2~5·2~4, 합 승리 보호 1) | 1.42 |

**하지 말 것 (인플레가 생긴 패턴)**
- 빛 1·감정 0 책장에 주사위 둘 / 빛 0 책장에 큰 효과(신속 2 등). "싼데 센" 책장이 가장 빨리 인플레를 만든다.
- 주사위 둘인 SR을 감정 1로 내리기 — 원래 관례는 감정 2. 감정 1로 하려면 주사위를 줄인다.
- 새 손님 책장을 바로 앞 손님 책장과만 비교해 "조금 더"를 쌓기. 늘 위 기준점과 비교한다.
- 수치가 넘치면 고치는 순서: 감정 조건 ↑ → 비용 ↑ → 주사위 범위 ↓ → 효과 ↓ (개념 느낌은 지킨다).
- 보고할 때 새 책장마다 세기와 손님 평균(앞선 중앙값 대비 +몇)을 함께 적는다.

### 1-2. 기믹 고르기 (2026-12-02)
보스가 아닌 새 손님은 **각인 카드**(`imprint:{…}`, 형식 `js/core/imprint.js` 머리말, 2026-12-24)도 함께 만든다. 개념 모양의 효과 하나, 세기는 `IMSTAR=3 node tools/sim/imprint.mjs <손님id>` 로 +4~10%p(2026-12-28 너프 기준). ★3 이 ★1 의 두 배가 되지 않게.
적 기믹은 **기믹 부품**(`js/core/gimmick.js` 머리말, `gimmick:{rules:[…]}`)으로 되는지 먼저 본다 — 되면 새 엔진 코드가 없다.
자료집·절차는 `docs/gimmicks.md`·`docs/design-space.md` 지만 **통째로 읽지 않는다**(2026-12-10, 토큰 아끼기). 노트를 읽은 다음, 0단계 질문 **전에** 한다.
0. `node tools/gimmick/ask.mjs brief` 로 규칙·취향·패턴·생각하는 수·최근 손님을 본다. 조각은 `card gm:5`(개념 모양 표)·`find <낱말>`·`card <id>`, 발상 재료는 `seed`, 점검은 `check`, 기록할 자리는 `where`.
1. 개념의 모양(단계·예외·시간·누적·혼동 쌍…)을 `card gm:5` 표에서 고른다.
2. 그 줄의 기믹 중 8절 사용 기록에서 최근 3명이 안 쓴 것을 고른다. 퀴즈 연동(3-D·4-F)을 적어도 하나 검토한다.
   후보는 `docs/design-space.md` 5절대로 먼저 10개 이상 넓게 뽑고(엮임 패턴·발명 연산자, 예산으로 미리 자르지 않음) 거른다. 손님 안 엮임 2단(깔기→거두기 등) 하나는 기본, 새 요소마다 입출력 꼬리표(내놓는 것·읽는 것).
3. 예산: 사서 책장 기믹 1~2장 · 적 무리 기믹 최대 1개 · 새 엔진 재료(○ 이상) 합쳐서 1개까지.
4. 권한: 책장 기믹·적 무리 기믹(◎·○·△)은 Claude 재량으로 바로 넣는다(적 기믹은 `docs/gimmicks.md` 4-Z 파훼 수단 2개 이상). ✕(규칙 변경)·적 4명 이상만 0단계 질문으로 묻는다.
5. 7절 "기믹 카드"를 8절에 먼저 적고 구현한다. 새 효과는 `js/core/effects.js` 표 한 칸(발동·손패 글·세기 `worth`·시뮬 AI `sim`) — 세기 단가부터 정한다.

### 1-3. 보스를 만들 때인가 (2026-12-28 큐 양, 새 손님마다 꼭 본다)
새 손님까지 넣어 **같은 주제로 이어진 손님이 3명 이상**이고 그 주제의 보스가 아직 없으면, 이번 작업에서 그 손님들을 엮은 보스 손님도 함께 만든다.
- 같은 주제인지는 Claude 가 판단한다. 같은 층·과목이라는 것은 공통점으로 세지 않는다(예: 절도죄 세 파트 ○, "둘 다 형법" ✕). 기존 손님은 각 손님 파일의 `concept`·`sourceNote`·`concepts` 로 견준다.
- 이미 다른 보스의 `parts` 인 손님과, 큐 양이 보스에서 뺀 손님(`docs/decisions.md` 에서 "보스" 로 찾기)은 넣지 않는다.
- 만들지 묻지 않고, 보고·검수함에도 보스를 만들었다고 따로 적지 않는다.
- 만드는 법: `docs/content.md` "보스 손님" 절을 통째로 + 예시 `js/core/guests/theft-boss.js`. 우두머리 전용 모델은 `docs/ui.md` "보스 전용 모델", 전설 책장 연출은 스킬 `stage-fx`. 검사는 5절을 보스 id 로도 돌린다.

## 2. 고칠 곳 (이 순서, 기존 손님 데이터는 절대 수정하지 않는다)
**손님 하나 = 파일 하나**(2026-12-23): `js/core/guests/<guest>.js`. 형식 설명은 `js/core/guests/_define.js` 머리, 예시로 최근 손님 파일 하나(약 10KB)를 통째로 읽고 복사해 시작한다. 다른 손님 파일은 열 필요 없다.

| # | 파일 | 자리 | 넣는 것 |
|---|---|---|---|
| 1 | `js/core/data.js` | `FLOORS` | 새 과목일 때만. 예시 층(memory·cognition) **뒤에** |
| 2 | `js/core/guests/<guest>.js` | `guest` | 손님 + `questions` + `enemies` |
| 3 | 〃 | `keyQuestions` | `[k0, k1]` |
| 3-1 | 〃 | `concepts` | **개념 지도**(2026-12-25): 문제를 세부 개념 3~7개로 나눈다. 모든 문제가 하나 이상에. 앞 손님과 같은 개념이면 `name` 없이 그 id 로 문제만 보탬(`node tools/content/concepts.mjs <낱말>` 로 찾기). `needs` 먼저 알 개념 · `twin` 헷갈리는 짝. 보스는 하위 손님 개념에 문제만 |
| 4 | 〃 | `combat` | 적 책장 |
| 5 | 〃 | `bodies` | 적 `key` → `"human"`·`"machine"`·`"puppet"` |
| 6 | 〃 | `gifts` | 기프트 3개(부위 겹치지 않게) |
| 7 | 〃 | `pages` | 새 사서 책장 2–3장 |
| 8 | 〃 | `keyPages` | 새 장서복 **정확히 1벌**(`look` 포함) |
| 8-1 | `js/core/guests/<guest>.js` · `js/stage/moves.js` | `pages` · `SPECIAL_MOVES` | **전용 책장 뽑기**: `node tools/content/check.mjs --roll <guest>`. 뽑히면 그 장서복 짝 전용 책장 1장(`exclusiveKey`↔`exclusivePage`, 풀에 넣기) + 장서복 소품을 쓰는 특수 모션. 예시는 `mirror-turn`↔`deception-coat`(모션 `mirrorBlock`, 연출은 스킬 `stage-fx`). 안 뽑히면 만들지 않는다. 빠뜨리면 `check:content` 가 ✗ |
| 9 | 〃 | `pool` | 위 책장들 + 장서복 |
| 9-1 | `index.html` | `<script>` 목록 | `js/core/guests/<guest>.js` 한 줄(맨 끝 손님 뒤, `data.js` 앞). 빠뜨리면 `check:content` 가 ✗ |
| 10 | `assets/data/lore.js` | `GUEST_LORE` | 손님 이야기(탈출·도서관·기억·3회차). 세계관·형식·문체는 `docs/lore.md` — 그 문서를 통째로 읽고, 표본 `GUEST_LORE.beccaria`·`theft-intent` 도 읽어 같은 결로 쓴다. 끝에 lore.md 4절 점검표 |

새 과목 층은 `FLOORS` 마지막 항목 뒤에 붙인다. 아래 템플릿의 각 조각은 손님 파일의 그 자리(`guest`·`keyQuestions` …)에 들어간다. `keyQuestions`·`combat`·`pool` 은 `"<guest>":` 이름표 없이 값만.

## 3. 템플릿 (복사해서 채운다)
```js
// 1) FLOORS (새 층일 때만). kind = 무대 세트(FLOOR_KINDS, 아직 안 쓴 것 우선): court 법정 · archive 등불 문서고 · clock 시계 기록실 · observatory 천문 열람실
//    · crypt 지하 서고(무겁거나 어두운 주제) · greenhouse 온실(생물·환경) · workshop 기계 공방(공학·물리) · scriptorium 필사실(어학·역사·문학). props는 PROP_KIT에서 2개
{ id:"<floor>", name:"<과목>의 층", subject:"<과목>", motto:"<한 문장>", stage:{ kind:"crypt", accent:"#c4705a", props:["scales","scroll"] } },

// 2) WEAK_POINTS
{
  id:"<guest>", floorId:"<floor>", concept:"<개념 이름>", subject:"<과목>", weakness:2,
  archetype:"scholar",   // knight scholar beast puppet fixer mage
  palette:"teal",        // amber steel violet rust verdant bone crimson teal (같은 층 손님과 다르게)
  accessory:"quill",     // lantern chain hourglass quill mirror watch banner gear cage orb
  book:3,                // 표지 1~35(목록 docs/content.md), 다른 손님과 안 겹치게
  sourceNote:"<과목> · <단원> (MM/DD)",
  explanation:"<손님 시트 해설 2–4문장>",
  questions:[
    { id:"<guest>-q0", type:"mc", prompt:"…", options:["…","…","…","…"], correctIndex:0, why:"…" },
    { id:"<guest>-q1", type:"ox", prompt:"…", options:["O","X"], correctIndex:1, why:"…" },
    { id:"<guest>-q2", type:"short", prompt:"…", answer:"…", accept:["…"], term:"용어", why:"…" }
  ],
  enemies:[
    { key:"<guest>-<who>", name:"…", topic:"<소주제>", leader:true, q:["<guest>-q0","<guest>-k0","<guest>-k1"] },
    { key:"<guest>-<who2>", name:"…", topic:"<소주제>", model:"slime_pink", q:["<guest>-q1","<guest>-q2"] }   // model 은 선택: 아래 "적 모델 고르기"
  ]
},

// 3) KEY_QUESTIONS
"<guest>":[
  {id:"<guest>-k0",type:"mc",hard:true,prompt:"…",options:["…","…","…","…"],correctIndex:2,why:"…"},
  {id:"<guest>-k1",type:"mc",hard:true,prompt:"…",options:["…","…","…","…"],correctIndex:1,why:"…"}
],

// 4) GUEST_COMBAT — names 3개(약→강), bigName은 핵심 문제와 묶인 큰 공격. atk/alt: 참격 관통 타격
"<guest>":{names:["…","…","…"],bigName:"…",atk:"타격",alt:"참격"},

// 6) EGO_GIFTS — slot: 머리 눈 얼굴 목 가슴 손 등 발. 새 손님 기프트는 조건부 효과 eff 하나(perk 아님, 2026-12-12):
//    on: correct key wrong combo(n≥2) win lose hit hurt break kill low · do: heal calm light draw emo 또는 상태 str prot haste feeble frag bind bleed para
//    k 는 1(드물게 2). to:"foe" 는 win·lose·hit·break 에서만. 손님마다 on 을 서로 다르게, 주제와 이어지게. 막마다 한 번 발동 · 선명(재방문 승리 7일·3종 착용)이면 k+1
{ id:"<gift>", guestId:"<guest>", name:"…", slot:"머리", art:"scale", text:"<개념과 이어지는 한 줄>", eff:{ on:"key", do:"calm", k:1 } },

// 7) COMBAT_PAGES — rarity N/R/SR/SSR, 주사위 type 참격 관통 타격 방어 회피. 수치는 1-1 세기 예산·기준점 표로 정한다
{id:"<page>",name:"…",cost:1,emotion:0,dice:[{type:"방어",min:4,max:8}],text:"…",rarity:"R",floorId:"<floor>",subject:"<과목>",sourceGuest:"<guest>",flavor:"…"},

// 8) KEY_PAGES — perk: light(시작 빛+1) emotion(감정1로 시작) recover(매 턴 빛+1) hp10 stagger10. coat는 마지막 번호+1
//    look: model Knight|Barbarian|Mage|Rogue|Rogue_Hooded, props[].name은 PROP_KIT, bone head|back|hand.l|hand.r (자세히: docs/ui.md 9절)
{id:"<key>",name:"…의 장서복",text:"<한 줄>. 접대 시작 빛 +1.",perk:"light",coat:7,look:{cloth:"#3a5a8a",body:"#5a8c88",props:[{name:"quill",bone:"head",scale:0.4}]}},

// 9) BOOK_POOLS — 책장 w 6–10, 장서복 w 4
"<guest>":[ {k:"page",id:"<page>",w:10}, {k:"page",id:"<page2>",w:6}, {k:"key",id:"<key>",w:4} ],
```

### 적 모델 고르기 (`enemies[].model`, 선택 · 2026-11-25)
적은 사람이 아니어도 된다. `model` 을 적으면 그 모델로, 안 적으면 지금처럼 사람(archetype·몸으로 고름). **기존 손님 적에는 넣지 않는다**(큐 양: 앞으로 만드는 적만).
- 그림 보고 고르기: `docs/monsters/<분류>.png` (slime·monster·undead·robot·ghost·animal·puppet). id 목록은 `js/stage/monsters.js` `MONSTERS`.
- 기준: 이름·소주제 뜻과 어울리게(예: "벼락치기의 밤"→zombie, "끼어드는 알림"→bee, "원형 감옥의 간수"→외눈 robot_large) /
  우두머리는 크고 눈에 띄는 것 / 한 무리 안에서 겹치지 않게(같은 model 3명 이상이면 검사 경고) / 실존 인물·사람이어야 말이 되는 적은 `model` 생략.
- **보스 우두머리는 전용 모델을 새로 만든다**(2026-12-28 큐 양). 재고 모델을 고르지 않는다: 절차는 docs/ui.md "보스 전용 모델". 이름·이야기(lore)에 나온 모습 그대로.
- 슬라임(slime_*, blob_*)은 몸이 손님 `palette` 색으로 바뀐다 → 같은 모델도 손님마다 다르게 보인다.
- 꼭두각시(puppet_knight·barbarian·mage·rogue·hooded·skeleton): 착각·환상·조종당하는 개념에 어울린다.
- `npm run check:content <손님id>` 가 없는 model id 를 잡는다.

## 4. 문제 쓰는 규칙
- **판례 O/X**: O = 유죄·성립(피고인에게 불리), X = 무죄·불성립·조각(유리). 프롬프트를 `판례: `로 시작.
- 판례가 아닌 O/X는 문장이 맞으면 O. O와 X를 섞는다(한쪽으로 몰리면 검사가 경고).
- mc 보기 4개, 오답 보기는 노트에 나오는 헷갈리는 개념으로. 정답 위치(`correctIndex`)를 섞는다.
- **문제마다 `why`**(2026-12-24, 필수, 85자까지): 이 문제 하나의 해설. 정답인 이유 + 헷갈리는 것과의 차이. 문제 문장을 되풀이하거나 손님 `explanation` 을 옮기지 않는다. `alt` 판에서 읽어도 맞는 말로 쓴다("O다"·"이 문장은" 금지). 안 맞으면 alt 에 `why` 를 따로 적는다.
- **핵심 문제는 사례형 mc**(2026-12-24 큐 양, short 면 검사 ✗): 甲·乙이 나오는 짧은 사례, 수치 계산, 상황 판단처럼 배운 기준을 적용해야 풀리게 쓴다. "옳은 것은?" 나열이나 용어 이름 묻기는 안 된다. 오답 보기는 흔한 착각 하나씩(시점 혼동, 기준 바꿔치기). 결론은 노트에 있는 판례·기준으로만 정해지게 하고, 결론을 바꿀 사정은 사례에 다 적는다. 문제 90자·보기 30자 안팎까지.
- **short 는 이름이 하나로 굳은 답만**(2026-12-24): 채점은 `answer`·`accept` 와 글자를 견줄 뿐 뜻을 모른다. 쓰기 전에 "뜻이 같은 다른 말을 쓰면 억울한가?"를 묻고, 그렇다면(훔침·절취, 저항·반항, 진짜로·실제로) 객관식으로 낸다. 되는 것만 `term:"인명|고유명사|법률명|죄명|용어|숫자"` 를 적는다(없으면 검사 ✗).
- short `accept`에는 띄어쓰기·조문 번호 붙인 표기·약칭을 넣는다(공백·문장부호·대소문자는 자동 무시).
- 노트에 없는 사실로 문제를 만들지 않는다.
- **바꿔 쓴 판 `alt`**(2026-12-02, 다회차용): 일반 O/X는 문장을 뒤집은 판(답도 뒤집기), 객관식은 반대로 묻거나 오답 보기를 바꾼 판을 **하나씩** 붙인다(가능한 것만, 억지로 만들지 않는다). 형식은 `docs/content.md` 5절 "문제 섞기와 바꿔 쓴 판". 보기 순서에 뜻이 있는 객관식은 `fixed:true`(일반 객관식 보기는 매번 섞임).

## 5. 검사 (이 순서, 앞 단계가 통과해야 다음)
1. `npm run check:content <guest>` — 몇 초. ✗ 줄을 전부 고칠 때까지 반복. △는 의도한 것인지 확인.
   **책장 세기 검수**도 여기서 같이 나온다(✗ 세기 > 1.35, 전설 > 1.60, 손님 평균이 앞선 손님들보다 +0.30 넘게 오름). 전체 표는 `npm run check:pages`.
   △·✗가 나오면 1-1절 순서대로 고친다. `npm run check:pages` 아래쪽 "손님별 평균 세기" 줄에서 새 손님이 앞선 손님들보다 얼마나 올랐는지 본다.
2. `npm run check:content` — 전체(고아 책장·장서복, id 중복).
3. `GUESTS=<guest> N=100 npm run sim` — 승률이 같은 `weakness` 손님들과 비슷한지. 크게 어긋나면 문제 수 배분이나 책장 수치를 조정하고 보고.
4. `node tests/run.mjs core mbdata library` — 브라우저 테스트(몇 분). 실패하면 로그 `shots/test-logs/`.
- 데이터만 바꿨으면 겹침 검사·스크린샷은 생략해도 된다(화면 코드를 건드렸을 때만).

## 6. 마무리
- `docs/gimmicks.md` 8절 사용 기록에 이 손님의 기믹 카드 상태를 `구현`으로(배포 후 `라이브`).
- `docs/decisions.md`에 새로 정한 것이 있으면 한 줄(날짜 KST). 층·손님 목록이 문서에 있으면(`docs/HANDOFF.md`) 한 줄 추가.
- 배포는 루트 `CLAUDE.md` "배포" 절(빌드 표시 올리기, 한국어 커밋, `[library-…]`).
- 보스(1-3)를 만들었어도 보고에 따로 적지 않는다.
- 큐 양에게 보고: 전용 책장 뽑기 결과(뽑힘/안 뽑힘 한마디, 내용은 말하지 않음), 손님 이름·층, 적(이름·소주제·문제 수), 문제 수(일반/핵심), 검사 결과(세기는 "기준 안" 정도), 노트에서 애매해서 뺀 내용.
  **손님 이야기 내용도 알리지 않는다**(2026-12-09 큐 양: 인게임에서만). "이야기 넣음" 한 줄까지만.
  **새 책장·장서복·기프트의 이름·수치·효과·기믹은 알리지 않는다**(2026-12-05 큐 양: 인게임에서 보는 재미, 스포일러). "새 책장 N장·장서복 1벌"까지만. 검수함 items 도 같다.
