# 개념의 서고 — 학습내용 인수인계

학습내용 담당이 맡았던 손님·문제·책장·장서복·어휘 데이터를 이어받을 사람을 위한 문서입니다. 전투 수치·엔진은 [docs/battle.md](battle.md), 화면·연출은 [docs/ui.md](ui.md), 전체 그림은 [docs/HANDOFF.md](HANDOFF.md), 저장소 규칙과 배포는 루트 `CLAUDE.md`를 보세요. 결정의 배경은 [docs/decisions.md](decisions.md)에 있습니다.

> **2026-12-23:** 손님 데이터는 손님마다 한 파일 `js/core/guests/<id>.js`(형식은 `_define.js` 머리). 아래 `WEAK_POINTS`·`COMBAT_PAGES`·`GUEST_COMBAT` 같은 이름은 그 파일들을 모은 결과다. 고칠 때는 손님 파일만 연다.
>
> **2026-11-19:** 새 강의 넣기 절차는 스킬 `.claude/skills/add-lecture/SKILL.md`(Claude Code에서 `/add-lecture`)와 빠른 검사 `npm run check:content`로 옮겼습니다. 데이터는 이제 `index.html`이 아니라 `js/core/data.js`(층·손님·책장·장서복·풀·기프트), `js/core/engine.js`(`KEY_QUESTIONS`·`GUEST_COMBAT`), `js/core/battle.js`(`ENEMY_BODY`)에 있고, 장서복 겉모습은 `OUTFITS`/`KEY_LOOK` 대신 `KEY_PAGES[].look`(docs/ui.md 9절)입니다. 아래 본문은 옛 위치 기준의 자세한 설명입니다.

대상은 맥락 없이 새 강의를 손님으로 넣는 사람입니다. 아래에 적은 필드 이름은 모두 `js/core/`와 `assets/data/`에 실제로 있는 이름입니다. 없는 필드를 만들지 말고, 강의 노트가 애매하면 큐 양에게 물으세요.

## 1. 데이터가 있는 곳

손님별 데이터는 `js/core/guests/<id>.js`, 층과 공용 책장은 `js/core/data.js`에 있습니다. 아래 상수는 그 파일들을 모은 결과입니다. 빌드 단계는 없습니다.

| 상수 / 파일 | 역할 |
|---|---|
| `FLOORS` | 층. 접대 로비에서 손님을 묶는 단위 |
| `WEAK_POINTS` | 손님(강의 하나). 표시 이름은 `concept`, 층은 `floorId` |
| `GUEST_BY` | `WEAK_POINTS`를 `id`로 찾는 표 |
| `KEY_QUESTIONS`(손님 파일의 `keyQuestions`) | 핵심 문항(`-k0`, `-k1` …). `keyQsOf(g)`가 `g.keyQuestions`가 있으면 그걸, 없으면 이 표를 씀 |
| `COMBAT_PAGES` / `PAGE_BY` | 사서가 쓰는 전투 책장. 손님 책(`BOOK_POOLS`)에서 나옴 |
| `KEY_PAGES` / `KEY_BY` | 장서복(핵심 책장). 효과(`perk`)와 이름 |
| `OUTFITS` | 장서복 `id`별 옷 그림(색·장식 SVG) |
| `KEY_LOOK` | 장서복 `id`별 짧은 외형 설명 |
| `BOOK_POOLS` | 손님 책을 소각하면 나오는 책장·장서복과 가중치 `w` |
| `EGO_GIFTS` / `EGO_BY` | 에고 기프트. 손님마다 `guestId`로 묶임 |
| `GUEST_COMBAT`(손님 파일의 `combat`) / `ARCH_COMBAT` | 적이 쓰는 책장 이름·주사위 뼈대 (`guestCombat()`) |
| `ENEMY_BODY` | 적 `key` → 몸 종류 |
| `LIB_UNLOCK_AT` | 장서복 개수로 사서 해금 |
| `assets/data/moon-words.js` | `window.MOON_WORDS`. 달의 계시 어휘 |
| `assets/data/moon-words.sample.js` | 예시 폴백(`window.MOON_WORDS_SAMPLE`). 실제 파일이 없을 때만 씀 |
| `assets/books/book-1.webp` … `book-90.webp` | 손님 책 표지 |

화면 그리기 함수 이름과 파일 배치는 [docs/ui.md](ui.md)를 보세요.

## 2. 층

`FLOORS` 순서 그대로 로비에 나옵니다. 손님은 `floorId`가 그 층의 `id`와 같으면 그 층에 붙습니다.

```js
const FLOORS = [
  { id:"crime", name:"범죄학의 층", subject:"범죄학의 기초", motto:"처벌은 복수가 아니라 예방이라는 오래된 문장들." },
  { id:"memory", name:"기억의 층 · 예시", subject:"학습법 (예시)", motto:"잊힐 때까지 기다리는 책장." },
  { id:"cognition", name:"인지의 층 · 예시", subject:"학습법 (예시)", motto:"알고 있는지, 아직 모르는지를 보는 창." },
  { id:"criminal-law", name:"형법의 층", subject:"형법", motto:"진실과 공익이 함께 설 때, 적시한 말은 벌하지 않는다." }
  // … 그 뒤로 인공지능의 층(ai). 지금 값은 js/core/data.js
];
```

`memory`와 `cognition`은 학습법 **예시** 층입니다. 2026-11-14 이후의 새 강의는 예시 층에 넣지 말고, 예시 층 **뒤에** 새 층을 추가하세요. `criminal-law`(형법의 층)가 그 방식의 선례입니다. 층 필드는 `id`, `name`, `subject`, `motto`뿐입니다.

## 3. 손님 (`WEAK_POINTS`)

손님 오브젝트에는 `name`이나 `floor` 필드가 없습니다. 이름은 `concept`, 층은 `floorId`입니다.

| 필드 | 뜻 |
|---|---|
| `id` | 영문 케밥. 문제·적·풀의 접두어 |
| `floorId` | `FLOORS[].id` |
| `concept` | 화면에 보이는 이름 |
| `subject` | 과목 이름(층 `subject`와 맞추는 편) |
| `weakness` | 난이도 `1`·`2`·`3`. 적 체력·주사위 배율에 쓰임(숫자는 [docs/battle.md](battle.md)) |
| `archetype` | `GUEST_ARCHETYPES`: `knight` `scholar` `beast` `puppet` `fixer` `mage` |
| `palette` | `GUEST_PALETTES` 키: `amber` `steel` `violet` `rust` `verdant` `bone` `crimson` `teal` |
| `accessory` | `GUEST_ACCESSORIES`: `lantern` `chain` `hourglass` `quill` `mirror` `watch` `banner` `gear` `cage` `orb` |
| `book` | 표지 번호 `1`–`90`. 없거나 범위 밖이면 `id` 해시로 고름 (`bookCoverIndex`) |
| `sourceNote` | 출처 한 줄(선택). 예: `"형법 · 명예에 관한 죄 (11/18)"` |
| `explanation` | 손님 시트에 나오는 해설 |
| `questions` | 일반 문항 배열 |
| `enemies` | 적 무리 |
| `keyQuestions` | 있으면 `KEY_QUESTIONS[id]`보다 우선(지금은 쓰는 손님이 없음) |
| `combat` | 있으면 `guestCombat()`이 `GUEST_COMBAT` 위에 덮어씀(지금은 없음) |
| `enemyMax` / `manyEnemies` | 적 수 상한 예외. 아래 6절 |

예시 — `defamation-truth`(명예훼손과 제310조), 형법의 층:

```js
{
  id:"defamation-truth", floorId:"criminal-law", concept:"명예훼손과 제310조",
  subject:"형법", weakness:2, archetype:"puppet", palette:"verdant",
  accessory:"lantern", book:6,
  sourceNote:"형법 · 명예에 관한 죄 (11/18)",
  explanation:"…",
  questions:[ /* q0–q11 */ ],
  enemies:[ /* 변론인·소문꾼·고발자 */ ]
}
```

책 표지(`assets/books/book-N.webp`, `BOOK_COVER_N=90`):

1. 별자리·달
2. 눈 삼각형
3. 생명의 나무
4. 번개
5. 톱니·열쇠
6. 파도·삼지창
7. 불새
8. 미로·방패

9. 아케인(룬 글자) 10. 용(파랑) 11. 지도·나침반(낡은 종이) 12. 은하 코덱스(금속·청록 빛) 13. 왕국 문장(빨강)
14. 약초·물약(초록) 15. 금지된 지식(봉랍) 16. 주문서(보라 다면체) 17. 발톱 자국(회색) 18. 주점 요리
19. 세계 설화(노란 글줄) 20. 여정의 끝(가죽 끈) 21. 천상 문장(남색·은 장식) 22. 해적 해골 23. 고대 룬(돌·청록 빛)
24. 주술 문양(갈색·초록) 25. 금빛 용 연대기 26. 사슬 해골(검정) 27. 그리핀(갈색) 28. 푸른 눈(금속 장식)
29. 탐험 지도(양피지) 30. 룬의 전승(별빛 파랑) 31. 물약 조합(빨강) 32. 대장장이(강철·톱니) 33. 요정 이야기(꽃)
34. 달·별자리(보라) 35. 광산 곡괭이(돌·철)

36 용암 용 / 37 눈꽃 / 38 뇌운·번개 / 39 바위 결정 / 40 숲의 나무 / 41 독약·뱀 / 42 갈비뼈 해골 / 43 날개 성검 / 44 보라 혼천의 / 45 사슬 감긴 눈 / 46 증류 실험 / 47 태엽 계기판 / 48 붉은 용 눈 / 49 모래시계 / 50 소라·삼지창 / 51 약초 지팡이 / 52 붉은 보석 / 53 단검·곁쇠 / 54 송곳니 / 55 이끼 석판·칼 / 56 뿔 악마 / 57 빛 나비 / 58 비둘기·구름 / 59 태양 / 60 초승달 / 61 검·방패 / 62 소 해골 / 63 소용돌이 눈 / 64 바늘 꽂힌 해골 / 65 모루·망치 / 66 풍뎅이·상형문자 / 67 리라 / 68 안경·깃펜 / 69 문어 눈 / 70 별자리 망원경 / 71 사슬 자물쇠
72 왕관 문장·자물쇠 / 73 쌍검·가죽띠 / 74 약초 십자가 / 75 불타는 오망성 / 76 삼지창·파도 / 77 호박빛 수정 바위 / 78 날개·깃털 / 79 풍뎅이(금) / 80 엑스선 손·측정기 / 81 은하 렌즈 / 82 거미줄 / 83 고리 속 삼각 수정 / 84 깃펜·잉크 가방 / 85 두루마리 봉랍 / 86 호박 속 벌레 화석 / 87 미로·암호통 / 88 잠수함 둥근 창 / 89 식물 표본 / 90 오팔 유리 수정

72~90은 큰 그림에서 `tools/assets/book-cut.py` 로 앞표지만 잘라 냄(가장 선명함). 36~71은 2027-01-02 시트에서 `tools/assets/book-sheet.py` 로 키워 잘라 냄. 9~35(글자가 뭉개진 옛 시트)는 지금 아무도 안 씀: 새 손님은 남은 새 표지(37·38·39·42·43·44·46·50·51·52·53·56·57·58·64·66·68·69·70·71·79) 먼저.
1~8은 첫 시트(9번째는 워터마크로 뺌), 9~35는 2026-12-16 두 시트에서 원근을 펴서 앞표지만 잘라 냄(만화풍 한 권은 뺌).
손님마다 되도록 겹치지 않게 고르세요.

적 외형 `form`은 손님 필드가 아닙니다. `enemyForm(guest, e, S)`이 적 책장·주사위에서 자동으로 정합니다. 우선순위는 코드 주석과 같습니다: `e.form`이 있으면 그대로 → 우두머리이고 `weakness >= 3`이면 `"chaos"` → 책장 절반 이상에 `effect`/`text`가 있으면 `"knowledge"` → 공격 주사위 비율 ≥ 0.9이면 `"basic"`, 방어·회피 비율 ≥ 0.5이면 `"ritual"` → 그다음 `MB_ARCH_FORM`(fixer·knight·beast → `basic`, scholar·mage → `knowledge`, puppet → `ritual`). 값은 `"basic"` `"ritual"` `"knowledge"` `"chaos"`입니다.

## 4. 책장, 핵심 책장, 장서복

### 사서 책장 (`COMBAT_PAGES`)

사서가 덱에 넣는 카드입니다. **이미 있는 책장 내용은 고치지 마세요.** 새 손님용으로만 새 항목을 추가합니다.

```js
{id:"reasonable-belief", name:"상당한 이유", cost:1, emotion:0,
 dice:[{type:"방어",min:4,max:8}],
 text:"…", rarity:"R", floorId:"criminal-law", subject:"형법",
 sourceGuest:"defamation-truth", flavor:"…"}
```

**세기 예산(인플레 관리, 2026-12-02):** 새 책장 수치는 비용·감정·등급에 맞는 세기로 정한다. 목표·기준점·피할 패턴은 스킬 `.claude/skills/add-lecture/SKILL.md` 1-1절, 식은 `docs/battle.md` 6-1, 확인은 `npm run check:pages`·`npm run check:content`(1.35 넘으면 ✗).

주사위 `type`은 `참격` `관통` `타격` `방어` `회피`. 기본 책장은 `starter:true`이고 `floorId:null`입니다. `acqAudit()`는 기본이 아닌 책장·장서복이 적어도 한 손님의 `BOOK_POOLS`에 있는지, 풀의 `id`가 실존하는지를 검사합니다.

### 소각 풀 (`BOOK_POOLS`)

```js
"defamation-truth":[
  {k:"page",id:"reasonable-belief",w:10},
  {k:"page",id:"public-interest",w:10},
  {k:"page",id:"defendant-burden",w:6},
  {k:"key",id:"classical-robe",w:4},
  {k:"key",id:"truth-robe",w:4}
]
```

`k`는 `"page"`(책장) 또는 `"key"`(장서복), `w`는 가중치입니다.

### 장서복 (`KEY_PAGES` + `OUTFITS`)

장서복이 곧 핵심 책장입니다. **새 손님은 장서복을 정확히 하나 새로 만드세요.** 풀에 이미 있는 장서복을 함께 넣는 것은 가능합니다(명예훼손은 새 `truth-robe`와 기존 `classical-robe`를 같이 넣음). 예전 손님은 장서복을 공유하는 경우가 있습니다(`classical-robe`, `panopticon-coat` 등). 기본 착장 `novice`는 처음부터 열려 있고 풀에 넣지 않습니다.

`KEY_PAGES` 필드: `id`, `name`, `text`, `perk`, `coat`. 지금 `perk`는 `"none"` `"light"` `"emotion"` `"recover"` `"hp10"` `"stagger10"`. `coat` 숫자는 현재 0–6로 적혀 있지만, 옷 그림은 `OUTFITS[id]`와 설명 `KEY_LOOK[id]`로 그립니다.

```js
{id:"truth-robe", name:"진실과 공익의 법복",
 text:"진실을 비추는 등불을 든다. 접대 시작 빛 +1.",
 perk:"light", coat:6}

OUTFITS["truth-robe"] = {
  coat:["#3a2440","#1e1024","#0a050c"],  // 옷 그라데이션 3색
  cape:["#5a1e2e","#14060c"],            // 망토 2색
  trim:"#e8e2f0",
  decor:()=>`<!-- 몸 장식 SVG -->`,
  hat:()=>`<!-- 모자 SVG -->`
}
```

사서 해금은 `unlockedKeyIds.length`와 `LIB_UNLOCK_AT = [0, 5, 10]`입니다. 장서복 5개면 두 번째 사서(`lib2`), 10개면 세 번째(`lib3`). `libUnlockedCount()`가 계산합니다.

### 에고 기프트 (`EGO_GIFTS`)

지금 손님은 각자 기프트 3개를 갖습니다. 필드: `id`, `guestId`, `name`, `slot`, `art`, `text`, 그리고 `perk`(초반 손님 18개: 수치) 또는 `eff`(나머지: 조건부 효과 `{on, n?, do, k, to?}`, 형식은 `js/core/data.js` 기프트 조건부 효과 구역·`npm run check:content` 가 검사). `slot`은 `EGO_GIFT_RULES.slots` — `"머리"` `"눈"` `"얼굴"` `"목"` `"가슴"` `"손"` `"등"` `"발"`. 예: `{ id:"truth-public-scale", guestId:"defamation-truth", name:"진실과 공익의 저울", slot:"머리", art:"scale", text:"…", perk:{ hp:1 } }`. 드롭·세트 보너스 숫자는 [docs/battle.md](battle.md)를 보세요.

### 적 책장 (`GUEST_COMBAT`)

적이 합에 쓰는 책장 이름은 여기(또는 `g.combat`)에 둡니다. 뼈대와 주사위 기본값은 `ARCH_COMBAT[archetype]`, 배율은 `GUEST_SCALE[weakness]`입니다. 필요한 이름만 적고, 수치 조정은 전투 문서를 따릅니다.

```js
"defamation-truth":{
  names:["허위의 소문","가벼운 전력 들추기","진실이라 우기기"],
  bigName:"입증 책임 떠넘기기", atk:"타격", alt:"참격"
}
```

**오류판 ↔ 정화판(2026-12-31, 필수):** 적 책장은 이 손님 책에서 나오는 사서 책장의 오류판이다. `pages:[{name, of:"<사서 책장 id>", dice, fx, text}…]`, `big:{…, of}`.
- 이름은 다르게: 적은 그 개념의 오해·남용, 사서 책장은 바로잡힌 개념(「잔혹한 고문」→「고문 반대 변론」).
- 주사위에는 정화판의 종류가 같은 순서로 들어 있어야 한다(앞뒤에 군더더기 하나는 됨). 정화판이 상태를 걸면 적도 같은 상태나 그 반대(힘↔허약, 보호↔무방비, 신속↔속박).
- 일반 3장 중 2장 이상 + 큰 일격은 `of` 필수, 가리키는 책장은 3종 이상(자기 책장이 적으면 그 수만큼). 화면은 `pageTaint(손님, 책장)` 로 정화 전 이름을 읽는다.

### 보스 손님 (`guest.boss`, 2026-12-02)
- 파트가 여럿인 개념(업무방해죄처럼)은 파트 손님들을 묶어 **보스 손님**을 하나 둔다. `boss:{parts:[하위 손님 id…], title}`. 확률로 겨루는 컨셉이면 `bgm:"gambit"` 도 넣는다(큐 양이 미리 뽑아 둔 보스전 곡, 없으면 보통 보스전 곡).
- **만드는 때**(2026-12-28 큐 양): 같은 주제의 3번째 손님을 만들 때 Claude 가 판단해 같이 만든다(같은 층이라는 것만으론 안 됨, 묻거나 따로 보고하지 않음). 절차는 스킬 `/add-lecture` 1-3.
- **열림**: 하위 손님 책의 책장·장서복을 모두 모으면(`bookMaxed`, 책장은 2장씩) 그 책들이 합쳐져 보스가 열린다(`bossOpen`). 열리기 전엔 보스가 목록에 아예 안 보이고 하위 손님 셋이 그대로 나온다. 마지막 소각 결과에 "세 권이 모두 찼어 · 층에 가면 합쳐져" 한 줄, 하위 손님 남은 책은 0권. 그 뒤 접대 화면에 들어가면 합쳐짐 연출(`stage.mergeBooks`) → `Game.boss.markMerged` → 보스만 목록에 나오고 하위 손님은 보스 정보 탭 서랍으로(`Game.boss.shown/pending`).
- **문제**: 파트 전 범위를 묻되 기존 문제를 그대로 쓰지 않고 변형(정답 뒤집기·보기 바꾸기·여러 파트를 섞은 묶음 문제). 적은 파트마다 1명(우두머리 = 첫 파트 + 핵심 문제).
- **판 길이**: 2026-12-09 Ruina 정렬부터 적 체력은 적마다 바탕 체력 + 문제당 조금이라 문제가 많아도 따로 배율이 필요 없다(업무방해죄 `enemyHpMul` 없앰). `guest.enemyHpMul` 은 기믹이 무거운 손님만. 목표: 사서 3명 정답률 70% 약 60~75%.
- **보상**: 보스 책(`BOOK_POOLS`)에는 **전설(L)이 장서복 또는 책장 중 하나만**(업무방해죄는 책장 `three-seals` 1장) + 준수한 등급(SR·R) 책장 3장. 인플레이션 방지(큐 양). 보스는 자기 기프트가 없고, 이기면 하위 손님마다 기프트를 한 번씩 굴린다(각자 원래 확률·천장).
- **전설 책장 설계**: SSR보다 약간 강한 수준. 고비용·파격 효과만 정답이 아니다 — `three-seals` 는 빛 1·감정 3, 주사위 3개(참격 2~4 · 방어 2~5 · 회피 2~4) + [합 승리] 보호 1 로 "아주 낮은 비용으로 2빛급 효과"(2026-12-02 책장 세기 검수로 주사위를 낮춤: 처음 값 3~6·3~6·3~5는 비용 3 SSR보다 셌다).
- **전설(L)**: 책장 `rarity:"L"`(장서복도 `rarity:"L"` + `perk:"legend"` = 시작 빛 +1 · 감정 1 · 체력 +10 를 쓸 수 있고 무대에서 금빛 오라 — 지금 전설 장서복은 없음). 색은 노랑. 책장마다 전용 연출을 `js/stage/legend.js` `LEGEND_RIGS`(교환 내내 이어지는 장치, 「세 갈래의 봉인」·「밤에 들어 올린 것」) 또는 `js/stage/fx.js` `LEGEND_FX`에 등록.
- **손님 정보 탭**: 접대 화면에서 손님(보스 포함)을 누르면 `Game.guestInfo(id)` 기반 정보 탭(적 무리·문항·내성·큰 공격·보상·해설) → [접대 시작]. 보스 하위 손님은 목록에서 빠지고 보스 탭의 서랍(`.drawer-row`)에서 고른다.
- 지금 보스: `business-boss`(업무방해죄의 대서고) = business-value + business-means + business-dispute. 신용훼손·입찰방해(credit-bid)는 넣지 않음(큐 양). 그 밖에 `theft-boss`·`robbery-boss`·`network-boss`(cnn + rnn-sequence + transformer, 2026-12-29)·`generative-boss`(llm + prompt + generative-ai, 2027-01-01).
  `theft-boss`(절도죄의 대서고, 2026-12-11) = property-theft + theft-intent + aggravated-theft. 강도죄(robbery)는 넣지 않음(절도가 아님).

## 5. 문제

일반 문항은 손님의 `questions`, 핵심 문항은 `KEY_QUESTIONS[손님id]`(또는 `g.keyQuestions`)에 둡니다.

- 일반: `<guestId>-q<n>` (`n`은 0부터). 예: `defamation-truth-q6`
- 핵심: `<guestId>-k<n>` (`n`은 0부터). 예: `defamation-truth-k0`. `hard:true`를 붙입니다.

`mbQuestionPool()`은 일반과 핵심을 합쳐 한 판의 문제 풀을 만듭니다. 핵심은 손님의 큰 공격 책장과 묶여 있습니다.

| `type` | 필드 | 채점 |
|---|---|---|
| `"mc"` | `prompt`, `options`(4지선다), `correctIndex` | 보기 인덱스 |
| `"ox"` | `prompt`, `options:["O","X"]`, `correctIndex` | `0`이 O, `1`이 X |
| `"short"` | `prompt`, `answer`, `accept`(동의어 배열, 선택) | `checkShort()` — 공백·문장부호·대소문자 무시, `answer`와 `accept` 허용(조사·"죄"·"함수" 같은 흔한 꼬리까지만, 답이 들어 있기만 한 글은 오답). 뜻이 같은 다른 말은 못 알아본다 → 이름이 하나로 굳은 답만, `term`(인명·고유명사·법률명·죄명·용어·숫자) 필수 |

모든 문제에 `why`(그 문제 하나의 해설, 85자까지)를 붙입니다. 틀리면 전투 화면에 내 답·정답과 함께 나옵니다(`Game.battle.explain()`). 바꿔 쓴 판에 안 맞으면 `alt` 에 `why` 를 따로 적습니다.

**판례 O/X 표**에서는 O = 유죄 / 피고인에게 불리, X = 무죄(불성립·조각) / 피고인에게 유리로 씁니다.

```js
{ id:"defamation-truth-q3", type:"ox",
  prompt:"판례: 사실이 아닌데 다른 사람을 '동성애자'라고 적시하면 명예훼손이 성립한다.",
  options:["O","X"], correctIndex:0 }  // 성립 → O
{ id:"defamation-truth-q5", type:"ox",
  prompt:"판례: 어떤 사람을 '돌싱'(과거 혼인 전력이 있음)이라고 적시한 것만으로 명예훼손이 성립한다.",
  options:["O","X"], correctIndex:1 }  // 불성립 → X
```

구성요건·조문처럼 판례 결론이 아닌 O/X는 문장 자체가 맞으면 O, 틀리면 X입니다(예: `defamation-truth-q8` 군형법 유추적용 → O).

핵심 문제(사례형 객관식) 예:

```js
{id:"aggravated-theft-k0", type:"mc", hard:true,
 prompt:"甲은 훔치려고 낮에 남의 집에 들어가 숨어 있다가 밤이 되자 노트북을 들고 나왔다. 甲의 죄책은?",
 options:["야간주거침입절도죄","특수절도죄","절도죄만","주거침입죄와 절도죄의 경합범"], correctIndex:3,
 why:"훔친 때가 아니라 침입한 때가 야간이어야 한다. 낮에 들어갔으니 주거침입과 절도를 각각 센다."}
```

모든 일반·핵심 문항 `id`는 적 한 명의 `q`에만 들어가야 합니다. 빠지거나 겹치면 안 됩니다.

### 문제 섞기와 바꿔 쓴 판 (`alt`, 2026-12-02)
다회차에도 같은 문제를 덜 겪도록, 접대마다 이렇게 바뀝니다(`mbPrepQ`, `mbNextQid`).
- **순서:** 처음 한 바퀴는 살아 있는 적의 문제 중에서 무작위(예전엔 그 적의 첫 문제부터 고정). 틀린 문제부터 다시 내는 규칙은 그대로.
- **보기:** 일반 객관식은 매번 보기를 섞습니다. 핵심 문제는 전처럼 재방문 접대에서만. 보기 순서에 뜻이 있으면(예: "①②③ 순서대로") 그 문제에 `fixed:true`.
- **바꿔 쓴 판 `alt`:** 같은 개념을 다르게 묻는 판을 붙이면, 접대마다 원래 판과 함께 하나를 고릅니다. `id`·채점 기록·적 배정은 원래 문제 그대로라 체력·문제 수는 안 바뀝니다.

```js
{ id:"x-q3", type:"ox", prompt:"판례: …하면 명예훼손이 성립한다.", options:["O","X"], correctIndex:0,
  alt:[ { prompt:"판례: …해도 명예훼손은 성립하지 않는다.", correctIndex:1 } ] }      // O/X 는 문장을 뒤집어 답도 뒤집기
{ id:"x-q6", type:"mc", prompt:"…요건은?", options:["정답","오답1","오답2","오답3"], correctIndex:0,
  alt:[ { prompt:"다음 중 …요건이 아닌 것은?", options:["오답1'","정답'","…","…"], correctIndex:1 } ] }   // 반대로 묻기·다른 오답 보기
{ id:"x-q9", type:"short", prompt:"…의 이름은?", answer:"A", accept:["A법"],
  alt:[ { prompt:"A가 정한 …는?", answer:"B", accept:["B조"] } ] }   // answer 를 바꾸면 accept 는 물려받지 않음
```
- 바꿔 쓴 판에 적은 필드만 원래 판을 덮습니다(`type`을 바꾸면 그 형식 필드를 다 적기). 노트에 있는 사실로만 씁니다.
- 검사: `npm run check:content` 가 `alt` 의 보기 수·`correctIndex`·단답 채점을 봅니다.

## 6. 적 무리

```js
enemies:[
  { key:"defamation-advocate", name:"제310조의 변론인",
    topic:"310조 입증·증명", leader:true,
    q:["defamation-truth-q6","defamation-truth-q7","defamation-truth-q8",
       "defamation-truth-k0","defamation-truth-k1"] },
  { key:"defamation-rumormonger", name:"허위의 소문꾼",
    topic:"허위 인식·사실 적시 판례",
    q:["defamation-truth-q0",/* …q1–q5… */,"defamation-truth-q10"] },
  { key:"defamation-accuser", name:"공익을 내건 고발자",
    topic:"상당한 이유·공익 범주",
    q:["defamation-truth-q9","defamation-truth-q11"] }
]
```

규칙:

- 우두머리(`leader:true`)를 배열 첫 칸에 둡니다. 한 명만 우두머리입니다.
- 적마다 속도 주사위 수는 `enemies[].dice`(1~5, 선택)로 정할 수 있다. 없으면 공식(2026-12-28). 새 손님은 앞 두 손님과 적 구성이 같으면 검사 ✗.
- 손님당 적은 **최대 3명**(3명 고정은 아님: 적 하나에 `solo:n` 을 주면 n명 몫의 체력·흐트러짐·속도 주사위를 한 몸에 몰아 받는 홀로 선 적, 2026-12-21). 지금 엔진 기본 상한은 `MB.ENEMY_MAX`(3)입니다. 넘기면 `mbEnemyCap()`이 우두머리는 남기고 앞에서부터 자르며, 잘린 적의 문제는 남은 적에게 넘깁니다.
- 3명을 넘기는 것은 기믹뿐이고, 큐 양이 그 손님에 기믹을 고른 뒤에만 만듭니다. 지금은 `guest.enemyMax`(1–5) 또는 `guest.manyEnemies===true`(상한 `MB.maxEnemies`=5)로만 예외가 열립니다. 계획된 `gimmick.extraUnits` / `unit.parentId`는 UI가 분신 칩으로 그릴 준비만 되어 있고, 엔진에는 아직 없습니다([docs/ui.md](ui.md), [docs/battle.md](battle.md)).
- 적 한 명 = 노트 소주제 하나(`topic`). 그 적이 맡은 문항이 `q`입니다.
- 적 체력은 그 적이 맡은 문제 수(`e.q.length`)에 비례합니다. 공식은 전투 엔진 몫이니 [docs/battle.md](battle.md)를 보세요.

겉모습 `model`(선택, 2026-11-25): 적을 괴물·동물·로봇·유령·슬라임·해골·꼭두각시 모델로 보이게 한다. 값은 `js/stage/monsters.js` `MONSTERS` 의 id(그림 `docs/monsters/`), 없으면 지금처럼 사람 모델. 규칙(체력·주사위)에는 영향 없음. 고르는 기준은 `/add-lecture` 스킬.

몸(`body`)은 `human`(사람), `machine`(장치·계산), `puppet`(착각·환상·함정)입니다. `enemyBody()` 우선순위: `e.body` → `ENEMY_BODY[e.key]` → 손님 `archetype==="puppet"`이면 `puppet` → `MB_FLOOR_BODY`(crime·criminal-law → `human`, cognition → `machine`, memory → `puppet`) → 손님 `id` 해시. 새 적은 `ENEMY_BODY` 표에 `key`를 꼭 넣으세요. 표는 `index.html`의 `const ENEMY_BODY`입니다.

```js
const ENEMY_BODY={};
for(const [b,ks] of Object.entries({
  human:["beccaria-author", /* … */ "defamation-advocate","defamation-accuser"],
  machine:["tc-fine-collector", /* … */ "meta-mirror"],
  puppet:["beccaria-rack-ghost", /* … */ "defamation-rumormonger"]
})) for(const k of ks) ENEMY_BODY[k]=b;
```

명예훼손 예: 변론인·고발자는 `human`, 소문꾼은 `puppet`.

## 7. 달의 계시 어휘

실제 데이터는 `assets/data/moon-words.js`입니다. `index.html`이 이 파일을 읽고, 없거나 비면 `moon-words.sample.js`를 씁니다.

```js
// 형식: {id, en, ko(대표 뜻 하나), pos: n|v|adj|adv|phr}
window.MOON_WORDS = [
  {id:"w0001", en:"consensus", ko:"합의", pos:"n"},
  // …
];
```

지금은 3000개(`w0001`–`w3000`), 하루 분량은 `MOON_PER_DAY`(30)개이고, 때가 된 복습 단어(최대 `MOON_REVIEW` 10개)에 새 단어를 배열 순서대로 채웁니다. `ko`에는 대표 뜻 하나만 적습니다.

`Moon.words()`는 `{id, en, ko, pos}`를 읽습니다(예전 `w`/`m` 형식도 읽힘). 예시 파일도 같은 `en`/`ko` 형식입니다.

## 8. 새 강의를 손님으로 넣는 순서

1. 강의 노트를 읽고, 애매한 부분은 큐 양에게 묻는다. 기존 손님의 책장·장서복·문제·적 데이터는 편집하지 않는다.
2. 새 과목이면 `FLOORS`에 층을 **예시 층 뒤에** 추가한다. 기존 층 `id`를 바꾸지 않는다. 새 층이면 `FLOORS`에 `stage:{kind, accent, props}`를 정한다(`kind`는 무대 세트 `FLOOR_KINDS`: court 법정 서고 · archive 등불 문서고 · clock 시계 기록실 · observatory 천문 열람실 · crypt 지하 서고 · greenhouse 온실 서고 · workshop 기계 공방 · scriptorium 필사실 · station 막차 대합실 · aquarium 수조 서고, 다른 층과 겹치지 않게 과목에 어울리는 것, `accent`는 포인트 색, 소품 이름은 `js/stage/props.js`의 `PROP_KIT`). 안 정하면 `floorStage()` 기본값이 쓰인다.
3. `WEAK_POINTS`에 손님을 추가한다. `id`, `floorId`, `concept`, `subject`, `weakness`, `archetype`, `palette`, `accessory`, `book`(1–8), `explanation`, 필요하면 `sourceNote`.
4. 일반 문항(`-q0`부터)과 핵심 문항(`KEY_QUESTIONS`, `-k0`부터. 보통 mc 하나 + short 하나)을 쓴다. 판례 O/X 표는 5절 규칙을 따른다.
5. `enemies`를 만든다. 우두머리 먼저, 최대 3명(1·2명도 섞는다, 소주제 여럿을 한 적이 맡아도 됨), 모든 문항 `id`를 정확히 한 적의 `q`에 넣는다. `ENEMY_BODY`에 `key`와 몸을 등록한다.
6. `GUEST_COMBAT`에 적 책장 이름을 넣는다.
7. 새 `COMBAT_PAGES`를 추가하고(기존 책장은 수정하지 않음) `BOOK_POOLS[손님id]`에 넣는다.
8. 장서복을 **하나** 새로 만든다: `KEY_PAGES` + `OUTFITS` + `KEY_LOOK`, 그리고 그 손님 풀에 `{k:"key", id, w}`.
9. 기프트는 기존 손님을 따라 3개(`EGO_GIFTS`, `guestId` 연결, 부위는 `slot` 중복 없이).
10. 적 무리 기믹(`gimmick`)은 Claude 재량(2026-12-05). 적 4명 이상(`manyEnemies` / `enemyMax`)·규칙 변경은 큐 양이 쓰자고 한 뒤에만. 모두 새 콘텐츠에만 넣는다.
11. 테스트를 돌리고, 배포는 9절을 따른다.

### 외부인이 만드는 손님(내 공부로 하기, 2026-12-25)
위 순서와 별개다. AI 답의 모양·한도는 `js/core/own/parse.js`(`OWN_LIMIT`), 지시문은 `prompt.js`(둘은 같이 고친다). 답 파일 검사: `OWN=<답.json> npm run check:content`. 세기: `npm run sim:own`.

## 9. 테스트와 배포

저장소 루트에서 테스트를 한 번에 돌립니다.

```bash
npm install        # 처음 한 번
node tests/run.mjs # 전부(약 5분). 바뀐 것만: node tests/run.mjs --changed
```

`LIB_ROOT`의 기본값은 저장소 루트입니다. 테스트 목록과 밸런스 시뮬(`tools/sim/`, `npm run sim`)은 [docs/battle.md](battle.md)와 `tests/`를 보세요. 화면 겹침은 [docs/ui.md](ui.md)입니다. 학습 데이터 쪽에서는 특히 `acqAudit()`(고아 책장·장서복 없음), 문제 `id`가 적 `q`에 빠짐없이 들어가는지, 주관식 `checkShort`가 `answer`/`accept`를 받는지 확인하면 됩니다.

배포는 스킬 `/deploy`를 따릅니다.

## 10. 규칙

- 이미 있는 책장(`COMBAT_PAGES`)과 그 내용, 이미 있는 손님의 풀·문제·적을 고치지 않는다.
- 기믹은 새 콘텐츠에만, 그리고 큐 양이 그 기믹을 고른 뒤에만 넣는다.
- 강의 노트가 불분명하거나 판례 결론이 여러 갈래면 추측하지 말고 큐 양에게 묻는다.
- 원작(Library of Ruina / Limbus Company) 에셋은 쓰지 않는다. 출처는 `CREDITS.md`, `LICENSES.md`.
