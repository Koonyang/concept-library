# 개념의 서고 — UI/UX · 3D 무대 인수인계 (2026-11-18 새 UI)

옛 UI 설명은 `legacy/ui-old.md`, 옛 화면 코드는 `legacy/`. 설계는 `docs/superpowers/specs/2026-11-18-3d-stage-design.md`,
작업 계획은 `docs/superpowers/plans/2026-11-18-3d-stage.md`.

## 1. 꼭 지킬 규칙 (큐 양이 정함)
- 휴대폰 가로 전용(844×390, 2026-12-04). 세로는 맞추지도 확인하지도 않는다. 아래에 남은 세로 설명은 지우지 않은 옛 코드의 기록이다.
- (2026-11-19 Project Moon 에셋 금지 규칙 폐지, `docs/decisions.md`) 새 에셋은 `CREDITS.md`·`LICENSES.md`에 적는다.
- 막는 팝업 금지. 연출은 탭 = 빨리 감기, 길게 누르기 = 건너뛰기(화면에 힌트 글은 없음, 2026-12-05 설명문 금지). 결과 안내는 80% 이상 불투명한 검은 화면이나 카드로 보인다.
- 글꼴은 Pretendard·Space Grotesk만 쓴다. 세리프·궁서체 금지.
- 전투 UI끼리 겹침 0건이어야 배포한다(주사위, 체력·흐트러짐 막대, 대상 화살표, 손패, [개막], 상태판, 문제 패널). 무대·캐릭터는 배경층이라 UI 뒤로 가도 된다.

## 2. 층 구조
```
index.html            <canvas id="stage"> + <div id="ui">, importmap(three), 코어 <script>들, js/ui/app.js(module)
js/core/*             규칙·데이터·엔진·저장 (전역 Game). 화면 없음 — docs/battle.md
js/stage/*            3D 무대 (규칙 모름)
  stage.js            createStage(canvas) → Stage: 장면·층·카메라·프레임·감정 빛. 나머지는 역할별 파일을 불러 붙인다(2026-12-25, 함께 쓰는 값은 hub.이름)
  stage-units.js      유닛 세우기·일상·움찔 / stage-play.js 교환 연출(playDefault·killUnit) / stage-books.js 소각·합치기·오답
  stage-wave.js       최후의 일격 충격파 / stage-arrows.js 대상 화살표 / stage-place.js 아공간 / stage-common.js 상수·고리
  camwork.js          카메라 연출(휘돌기·다가가기·시선, 책장별 표 BY_CARD)
  sets/               무대 세트 10종(index.js 표, kit.js 공통 부품, <kind>.js 하나씩) — 7-4절
  props.js            공용 소품 PROP_KIT, buildProp(name, accent)
  looks.js            유닛 → 모델·색·장신구 (lookOf)
  characters.js       KayKit 모델 로드·복제·동작, 실패하면 자리표시 도형
  fx.js               불꽃·섬광·고리·조각·책 낙하, registerFx(pageId, fn)
js/ui/*               DOM 화면
  app.js              진입점: 무대 만들고 화면 오가기, 설정(BGM·효과음), BGM
  bgm.js              배경음 재생: 곡 바꿀 때 페이드 아웃 → 페이드 인(Web Audio 게인), `cross` = 겹쳐 넘기기(아공간 곡, `stage.onPlace` → app.js)
  screens.js          층 고르기·손님 고르기·결과
  star-fx.js          결과 화면의 별이 차오르는 연출(캔버스, 시각의 함수)
  battle.js           전투 화면 mountBattle(root, stage, guestId, {onEnd}): 뼈대·손패·문제. 나머지는 역할별(함께 쓰는 값은 hub.이름)
  battle-board.js     막대·주사위·더미·화살표 / battle-assign.js 배정(끌어다 놓기·정보·전황) / battle-clash.js 합 표시
  battle-open.js      개막 진행 / battle-imprint.js 각인 / battle-common.js 공용
  sfx.js              도서관 효과음(assets/audio/sfx, ElevenLabs, `npm run sfx`로 다시 만듦). 못 받으면 합성음
  style.css           토큰(:root) + 화면별 스타일
vendor/three/         three.js 0.180.0 (MIT), GLTFLoader·SkeletonUtils
assets/models/characters/  KayKit Adventurers 5종 + anims.glb (tools/assets/build-characters.mjs 로 만듦)
```

## 3. 화면
`#ui[data-screen]`: `home`(첫 화면: 중앙 홀 무대·제목·서랍만, 2026-12-05·12-09) → 서랍 [접대] → `floors` → `guests` → `battle` → `result` → (다시 접대 | 다음 손님 | 층으로), 그리고 `library`, `moon`.
- 겉모습(2026-12-12 장정): `style.css` 토큰 `--glass`(가죽)·`--line`(금박 선)·`--grain`(가죽 결)·`--paper-grain`·`--gilt`·`--ribbon`, 모서리 `--r` 4px. 파일 끝 "장정" 절이 판·버튼·전투 UI 겉모습을 한데 모음. 덜 중요한 글은 `.peek`(숨김) + 칸에 `.has-peek` → 길게 눌러 쪽지(`js/ui/peek.js`). 확인 `node tools/shot.mjs nav gifts peek`.
- 메뉴는 왼쪽 위 책갈피 서랍(`js/ui/nav.js`, `NAV_ITEMS` 배열에 항목 추가): 접대·도서관·계시. 서랍 단추는 진홍 리본 「목차」, 설정도 같은 리본 「설정」. 기본 화면에만 있고 전투·퀴즈 진행·결과에선 숨긴다(큐 양 결정).
- 층 고르기 `floors`(2026-12-25): 왼쪽 안내판 `.floor-row`(층마다 한 줄 `.floor-card`, 맨 아래 `.review-card`, 넘치면 판 안에서 넘김) + 무대 `stage.showParty(save.party)`(오른쪽에 최대 셋, 전투 고리 숨김). 확인 `node tools/shot.mjs review`.
- 보스의 낌새(2027-01-02): `Game.boss.hint(보스id)`(`save.js bossHint`) → 손님 카드 책등의 실 `.thread`(`.lit` = 완성) · 한 권 남으면 목록 끝 `.veil-card`(`???`, 누를 수 없음). 색 `--silk`는 층 안 보스 차례(`.t0`~`.t3`). 확인 `node tools/shot.mjs hint hint:top`.
- 도서관(`js/ui/library.js`): 하위 탭 책(소각) · 덱(서고 모양: 왼쪽 책 더미 = 덱, 서랍 = 여러 개 고르는 필터(층·종류·빛·등급·키워드 `Game.battle.pageKeywords`), 검색 칸, 색인 탭 = 정렬, 펼친 책 = 목록, NEW 도장 `save.pageNew`·획득 시각 `save.pageGot`, 정답·오답 범위) · 사서(고르기·접대 명단·장서복) · 기프트(부위 칸·착용·세트) · 각인 · 개념 · 기록(본편). 장착·덱을 바꿔도 목록 스크롤은 그대로(`keepScroll`). 무대엔 지금 사서 한 명(`stage.showLibrarian`).
- 도서관 탭 겉모습(2026-12-24): 탭마다 도서관 물건 — 책 = 두 권씩 선 나무 책꽂이 + 종이 도서 카드, 사서 = 사서증(이름·명단 도장, 얼굴 그림 없음) + 등급 색 천 띠 이름표, 기프트 = 벨벳 진열함 + 부위 그림, 각인 = 놋쇠 칸막이 책받침 + 종이 카드(얼룩 = 진홍 번짐). CSS 는 `style.css` 맨 끝 구역, 작은 그림은 `js/ui/library-art.js`(`slotIcon`). 확인 `node tools/shot.mjs books libs gifts imprint-lib`.
- 버프·디버프 아이콘(2026-12-24): `js/ui/status-icons.js` 의 `statusIcon(id)` — 키워드마다 그림 하나. 체력 띠 칩(그림+수, 누르면 이름·효과 쪽지)·손패 효과 줄·머리 위 글자가 같이 쓴다. 새 상태를 만들면 그림도 하나 넣는다.
- 비밀 책서랍(2027-01-02): 꾹 누르기 `bindHold`(library.js) → `picks`(작은 서랍) → 당기면 `relSeeds` 로 굳혀 `Game.battle.pageRelated(고른 id들, 가진 책장)`(`js/core/relate.js`, 표 `REL_FX`·`REL_POWER`·`REL_DIE`). 필터는 목록마다 따로(`mainF`·`relF`, `filt` = 지금 보이는 쪽). 새 효과 종류를 만들면 relate.js 표에 한 칸. 화면 확인은 `node tools/shot.mjs deck-rel deck-rel-open`.
- 키워드 뜻(2026-12-31): `Game.battle.pageTerms(책장)` 이 카드 글을 조각으로 나누고 뜻을 붙인다(표 `MB_TERMS`, `js/core/effects.js`). 화면은 `pageinfo.js` 의 `fxHtml`(누르는 키워드 → `peek.js` 쪽지)·`kwList`(전투 꾹 누르기).
- 본편(2026-12-22): 본문 `assets/data/story.js`(`STORY`), 규칙 `Game.story`(`js/core/api.js`, 앞 장·열리는 날·새 별 3개, 2027-04-01 부터 별 조건 없음), 재생 `playStory`(`js/ui/lore.js`)는 첫 화면에 들어오거나 앱으로 돌아올 때 한 장. 끝까지 보거나 건너뛰어야 저장(`save.story={seen,starsAt,finaleWon}`). 다시 읽기는 도서관 [기록] 탭(본 장이 있을 때만). 자동 테스트에선 `?story=on`, 한 장만 보기는 `?story=<번호>`, 장면 `story`·`story-book`. 내용은 스포일러라 큐 양에게 옮기지 않는다.
- 내 공부로 하기 `own`(`js/ui/own.js`, 2026-12-25): 왼쪽 = 1 지시문 복사 → 2 AI 에 보내기 → 3 답 붙여넣기(바로 검사) → [손님 만들기], 오른쪽 = 내 손님·파일·지우기. 더하고 지운 것은 `reloadTo()` 로 다시 열 때 게임에 들어온다. 내 서고에 손님이 없으면 모든 이동이 이 화면으로 온다. 사진: `node tools/shot.mjs own-empty own own-list own-home`.
- 달의 계시(`js/ui/moon.js`): intro → quiz(시간 막대, 정답 0.17초·오답 0.65초 표시 중 시계 멈춤) → bridge(재현시/건너뛰기) → result. 떠나면 시계를 정리한다.
- 서고의 편린(2026-11-19): 그날 끝내 정답이 못 된 단어(재현시에서 틀림·못 품, 재현시를 건너뛰면 계시에서 틀린 것)는 `save.moonShards`(단어 열쇠 목록)에 쌓이고, 정화할 때까지 계시·재현시에 안 나온다(오늘 묶음은 다음 단어로 채워 30개, `MoonCore.todaysWords`). 시작·결과 카드의 [서고의 편린 N] → 단어 카드 목록(시간 제한 없음, 눌러 고름, 전부 고르기) → [정화] = 고른 단어만 보상 없는 재현시(`MoonCore.startPurify(ids)`, 단어당 2.5초) → 맞힌 단어만 편린에서 빠짐(`phase "purified"`). 오늘 점수·보너스(`save.moon`)는 그대로.
- 첫 화면 [이어하기](2026-12-31, `#btn-resume`): 도중에 꺼진 접대가 있을 때만. `nav.resume()` → `mountBattle(…,{resume:true})` 가 처음 무리를 세운 뒤 분신·아공간을 연출 없이 다시 세운다.
- 층을 고르면 `stage.setFloor(Game.data.floorStage(id))`. 층 겉모습은 `FLOORS[].stage {kind, accent, props}` 한 줄이다(무대 세트, 7-4절)(`docs/content.md`). `accent`가 UI의 `--accent`도 된다.
- 설정(오른쪽 위)은 층·손님 화면에만 있다. 배경음은 기본 꺼짐이다(`save.bgmMuted`). [저장 옮기기]·[플레이 기록](접대 기록 복사, 2026-12-02)은 설정 칸 안에서 펼쳐진다(팝업 없음).

## 4. 무대 API (`js/stage/stage.js`)
| 호출 | 하는 일 |
|---|---|
| `await createStage(canvas)` | WebGL 실패면 `ok:false`인 빈 무대(모든 호출이 아무것도 안 함, `play`는 바로 끝남) |
| `setFloor({mood, accent, props})` | 팔각 단, 책장 9개(책 색 = 분위기 + accent), 소품은 가장자리 슬롯 6곳 |
| `await setUnits(units, guest)` | `Game.battle.state.units` 그대로. 사서는 왼쪽, 적은 오른쪽(우두머리 가운데·조금 크게), 발밑 편 색 고리 |
| `await play(ev, {fast, onStep, onHit, final})` | 교환 하나 연출(ev 모양은 `docs/battle.md` 4절). 합 1.0초(+단계당 0.2초, 최대 1.6초), fast 0.35초. 맞는 순간(40%)부터 단계마다 `onStep(i)`(늘), 이어서 피해가 있으면 `onHit(i)`. 맞는 순간 0.15초 슬로우(0.25배, `SLOW_MS`·`SLOW_SCALE`, fast면 없음). 쓰러진 적은 조각으로 흩어지고 책(손님 표지)이 떨어진다 |
| `await sceneEnd({fast})` | 막 끝: 합 치러 나갔던 유닛을 제자리·원래 방향으로(0.35초, fast는 바로), 카메라도 원래대로. UI가 막의 교환을 다 튼 뒤 부른다 |
| (합 이동 규칙) | 교환마다 한쪽은 제자리, 다가가는 쪽만 상대 옆(자기 편 쪽 1.25)으로 걸어간다(`clashMover`): 일방 공격은 공격하는 쪽, 합은 공격 주사위(참격·관통·타격) 쪽이 수비 주사위(방어·회피) 쪽으로, 같은 갈래면 무작위. 걸어가고 카메라가 그 합 자리로 옮겨 간다. 이번 합에 안 끼는 앞 합의 유닛은 그때 같이 제자리로. 교환 뒤 돌아가지 않고 막이 끝날 때 `sceneEnd` |
| (카메라) | 전투(유닛 있음) 중에는 대기 흔들림 없음(머리 위 주사위가 막대에 부딪혀 튀지 않게). 층·도서관 화면만 흔들림. 세로 화면은 좌우 자리를 0.86배로 좁힘. 뒷줄을 따로 줄이지 않는다 |
| `finishNow()` | 진행 중 연출을 바로 끝냄(길게 누르기) |
| `await burnBook({cover, n, fast})` | 도서관 책 소각: 사서 앞 공중에 그 손님 책(표지 `cover`)이 떠올라 빛나다가 낱장이 흩날리고 불씨와 함께 오그라들어 사라짐, 끝에 사서 cheer. 1.4초(fast 0.4초), `finishNow()`로 바로 끝. 종이 14장+권당 3장(최대 36). 중앙 홀이면 화로 컷신(아래 중앙 홀 `hall`). 빈 무대는 바로 끝 |
| `await wrongBonk(ids?)` | 오답: 살아 있는 사서(유닛 id 목록, 없으면 전부) 머리 위에서 코드로 만든 작은 책(진한 표지)이 떨어져 "콩" 맞고 옆으로 튕겨 사라짐. 맞는 순간(32%) 사서 Hit_A 움찔 + 짧은 카메라 흔들림, 끝나면 Idle. 0.6초 뒤 resolve, 입력을 막지 않음. 겹쳐 부르면 앞의 것은 바로 치움, `finishNow()`로 바로 끝, 빈 무대는 바로 끝 |
| `unitPoint(id)` | 유닛 머리 위 화면 좌표(CSS px). UI가 주사위·숫자를 붙인다 |
| `setStaggered(id, on)` | 머리 위 별 고리 |
| `setCharging(id, on)` · `chargingIds()` | 큰 일격 준비 경고(2026-12-05): 발밑 붉은 고리 + 퍼지는 물결 2개 + 아래서 오르는 붉은 기운(열린 원기둥, 세로 그라데이션 질감) + 몸으로 빨려 드는 불씨 12개. 가산 혼합, 새 빛 없음. `debug.charging` 은 켜진 수 |
| `registerFx(pageId, async ctx => …)` | 그 책장만의 전용 연출. 없으면 등급 연출: N 기본, R 불꽃 2배, SR 클로즈업+어둡게, SSR 크게 어둡게+클로즈업+감속+고리. 적 카드는 큰 일격(`big`)이 SR |

성능: 그리기는 최대 약 60fps(120Hz 휴대폰은 한 장씩 건너뜀, `MIN_FRAME_MS`), 픽셀 비율 ≤ 1.5, 느린 기기는 1.0까지 자동으로 내림, 실시간 그림자 없음, 책은 InstancedMesh, 연출 빛은 1개를 돌려 씀. 참고 측정 `node tests/perf.mjs`. 세트별 무게는 `node tests/perf-sets.mjs`(고치기 앞뒤 비교용).
- 최적화(2026-12-24): ① 요철 있는 무대 재질은 `cheapBump(m)`(`sets/textures.js`, map = bumpMap 일 때)을 꼭 붙인다 — three 기본 요철은 질감을 세 번 더 읽어 그리기 시간의 40% 였다. 요철이 0 이면 bumpMap 을 넣지 않는다. ② 무대를 바꿀 때 셰이더 종류마다 재질 하나는 버리지 않는다(`disposeWorld`·`heldPrograms`) → 다시 만드는 멈칫 없음. ③ 소품 빛 자리 1개(`MAX_PROP_LIGHTS`): 꺼진 빛도 모든 픽셀이 계산한다. 한 층에 빛나는 소품을 둘 두면 첫 것만 빛난다. ④ 화살표는 선·카메라가 바뀔 때만 다시 만든다.

## 5. 전투 화면 (`js/ui/battle.js`)
- 자리(가로, 2026-12-23 재배치): 체력은 위 한 줄 띠(`#hud-bars .side`, 칸 순서 = 무대 왼쪽 → 오른쪽 `homeX`, 번호 = `standOrder`), 그 사이가 막(`#status .scene`), 막 아래 글자 = 장소·연속·안내(`#status .sub`, 있으면 `#ui.has-sub` 로 적 정보창이 한 줄 내려감), 오답 해설·적 정보창은 위 가운데 폭 200px(양옆 주사위를 밀지 않는 폭). 속도 주사위는 머리 위(막대·상태판 아래로, 다른 유닛 주사위와 안 겹치게 밀어냄), 손패 띠 `#hand` = 왼쪽 빛(`.info`)+가운데 부채꼴(`.cards`, `--n` 장수·`--o` 가운데에서 몇 번째), [개막]·전황은 아래 오른쪽, 문제는 아래 가운데. 글자 뒤 어둠은 `#hud-scrim`.
  - 속도 주사위 모양은 `HEX` svg, 색은 `.speed-die` 의 `--bd`(테두리)·`--in`(속). 가장 붐비는 화면 확인 `node tools/shot.mjs hand8 gm spawn`.
- 세로: 막대 위 두 줄, 상태판·해설 그 아래, 무대 가운데, 손패·[개막]·문제는 아래.
- 조작(2026-11-19): 문제를 풀고 → 내 주사위 탭 → 책장 탭(대상 없이 끼워짐) → 그 주사위를 적 주사위나 적 몸으로 **끌어다 놓기**(끌지 않고 적 주사위를 탭해도 됨). 노릴 적이 하나면 책장만 눌러도 대상까지 정해진다.
  - 대상이 있는 내 주사위를 탭 = 대상만 해제(책장 그대로, 다시 끌어 놓으면 됨). 대상 없이 책장만 끼운 주사위를 탭 = 책장 해제. 책장을 바꿔 끼워도 대상은 유지.
  - 책장은 끼웠는데 대상이 없는 주사위가 있으면 [개막]이 흐려지고 눌러도 안내만 뜬다(`Game.battle.ready()`). 책장 없는 주사위는 개막하면 그냥 사라진다.
  - **바닥 더미**(`#dice-stack`): 합이 맞물린 주사위 짝(`Game.battle.plan()`의 `b`가 있는 줄)은 주인 머리에서 떨어져 가운데(손패 위)에 쌓인다. 아군 왼쪽 · 적 오른쪽, 먼저 발동하는 짝이 맨 아래. 일방 공격은 머리 위에 남아 화살표로 대상을 보인다. 내 화살표 끝은 대상의 **몸통**(`stage.unitPoint(id, "body")`, 키의 0.4): 노린 적 주사위가 다른 합으로 더미에 내려가도 허공을 가리키지 않는다. 적 화살표 끝은 노린 **내 주사위**(머리 위에 있을 때), 그 주사위가 더미에 내려갔으면 몸통(2026-11-23).
  - 적 몸통 자리(`.enemy-target`, 가운데 = 몸통): 여기 놓으면 몸을 노린다(`target.die = null`): 그 적에게 합이 안 잡힌 나보다 느린 주사위가 있으면 엔진이 그 주사위와 합으로 바꾸고, 없으면 몸에 일방 공격. 흐트러져 주사위가 없는 적도 여기로.
  - 화살표는 3D 무대가 그린다(`stage.setArrows`, 배경·바닥 다음·캐릭터 앞 순서, 깊이 검사 없음) → 캐릭터가 선을 덮는다. `#target-arrows` SVG 는 `.via-stage` 로 숨긴 채 자리만 남는다(테스트·겹침 검사가 path 를 잼). 무대가 없으면 SVG 가 보인다.
  - 누가 누군지: 체력바 왼쪽 번호(`.unit-bar .no`) = 무대에 선 순서(우두머리 먼저, `standOrder`). 체력바를 누르면 `stage.flashUnit(id)` 로 발밑 고리가 0.9초 반짝. 기프트가 발동하면 `stage.giftGlint(id)` 로 그 사서 몸 둘레에 희미한 빛 알갱이가 1.1초(`fx.js giftMotes`, 숫자·글자 없음, 2026-12-12).
  - 발밑 감정 고리(2026-12-12): 고리 앞 숫자(`ring-number` Sprite) = 감정 단계, 고리 = `chargesPerEmotion` 조각 중 `emotionCharge` 만큼 밝음(최고 단계면 전부). `stage.syncEmotion(units)` 를 UI `render()` 가 부르고, 바뀐 것만 텍스처를 바꾼다(`ring.userData.emo`, 텍스처는 조합별 공유).
  - **감정 빛**(2026-12-16, `js/stage/emolight.js`): UI `dropEmo()` 가 유닛 코인 누계(`emoPos`·`emoNeg`)의 늘어난 만큼 `stage.emoDrop(id,pos,neg)` → 그 캐릭터 발치에 빛이 떨어져(긍정 금빛·부정 푸른빛, 바닥 물결) 숨 쉬며 머문다. 막 끝 `stage.emoAbsorb()` 를 `sceneEnd` 와 같이 돌려 빛이 호를 그리며 각자 발밑 고리로 빨려 들고, 하나마다 고리가 한 조각 차며 톡 부푼다. 빛이 남은 동안 그 캐릭터 고리는 막 시작 때 모습으로 멈춰 있다(`emoHeld`). 건너뛰기는 바로 넣음, 막 중간 `finishNow` 는 바닥 빛을 안 건드림. 확인 `node tools/shot.mjs emo emo-in`.
  - **각인 고르기**(2026-12-24): `#imprint` — 문제 자리에 책 3권, 탭 한 번으로 고르고 바로 문제. 입장과 겹치면 입장이 끝날 때까지 기다림(`hub.entering`, battle.js). **컷신**(2026-12-31, `js/stage/choose.js` `S.cutChoose(사서, {covers, spots, onReady, onCue})` → `{pick(i), stop}`): 카메라가 감정이 가장 찬 사서를 휘감아 들어옴(1.75초, 도는 각과 거리가 한 진행도라 함께 끝남. 등 뒤에선 `hub.cutNear` 로 벽을 잘라 냄) → 책이 허공에 펼쳐지고 그 위에 글 카드(`#imprint.fan`, 자리 `FAN`) → 사서만 움직이며 고민(책·카드는 자리·밝기 고정) → 남은 책과 낱장이 곧은 줄로 고른 책에 빨려 듦 → 책이 탁 덮이는 순간 돌지 않고 곧장 물러나 전투 자리로(1.56초). 누르면 빨리, 길게 누르면 건너뜀. 무대가 없거나 움직임을 줄인 기기는 예전 아래 카드. 확인 `node tools/shot.mjs cut:imprint`. 얼룩 면은 번진 진홍 잉크 + 대가. 고른 책은 `#status .ims` 작은 표지(누르면 쪽지), 켜지면 `.fire` 반짝 + 머리 위 글자(`imShow`). 도서관 탭 「각인」은 `library.js` `paneImprint`. 장면 `imprint`·`imprint-on`·`imprint-lib`
  - **적 기믹 칩**(2026-12-16): `Game.battle.gimmicks(uid)` → `[{id,name,add,state,text,rows}]`(rows = 칩을 누르면 뜨는 쪽지 표 [조건·효과·정답이면·(오답이면)·지금], 2026-12-24, `gmNote`·`peek.js` 의 `.peek-rich`; state on·wait·off·idle; 2026-12-19 기믹 단계: weakness 2↑는 정답이어도 좁아진 조건이면 on, 3은 오답이면 add+1). 적 체력바 칩 줄 맨 앞에 금박 테 칩(`.sts i.gm.gm-<state>`, on 진홍 +N · wait 숨 쉬듯 · off 줄 그음 · idle 흐림, 길게 누르면 한 줄 효과 쪽지). 켜진 적 주사위는 `.speed-die.gm-on` + 왼쪽 위 `.gm-add` "+N". 상태가 켜지면 머리 위 "합동 +1"(막마다 한 번), 정답으로 풀리면 "합동 풀림"(`gmWatch`). 확인 `node tools/shot.mjs gm`.
  - 접대 중 뒤로가기(2026-12-12, `app.js`): 접대에 들어갈 때 `history.pushState` 한 칸, `popstate`·Esc 면 `#pause-menu`(계속하기·재도전·나가기). 전투 root 리스너는 `rootAC` 로 unmount 때 뗀다.
  - **큰 일격**(2026-12-05): 큰 일격을 장착한 적 주사위 `.speed-die.big`(붉은 테두리·안쪽 물듦·1.4초 빛·오른쪽 위 마름모, 크기 그대로). 그 적은 무대 경고(`stage.setCharging`, `syncCharge`): 배치 중 주사위에 맞추고, 개막 중엔 그 일격 교환이 시작될 때·막이 끝날 때 끈다. 확인 `node tools/shot.mjs big`.
  - 적 주사위를 누르면 정보창(책장·주사위·속도)과 함께 그 주사위의 대상 선만 실선(`path.enemy.focus`)이 된다. "노림 →" 글은 없앰(2026-11-23).
  - **[전황] 수정구슬**(`#btn-orb`, 배치 중에만, 가로는 개막 위·세로는 개막 오른쪽): 누르고 있는 동안 일방 공격까지 모두 더미로 떨어져 번호(1 = 맨 아래 = 먼저)로 진행 순서를 보여 준다. 떼면 돌아간다.
  - [개막]을 누르면 남은 주사위가 모두 더미로 떨어지고, 교환이 하나 끝날 때마다 아래 줄부터 빠진다(가로 화면 겹침 때문에 다음 4줄만, 나머지는 "+N").
- 합 판(`#clash-panel`): 양쪽 책장 판 `.cp-side.l`(내 쪽)·`.cp-side.r`이 각 캐릭터 옆(가로: 내 판은 캐릭터 왼쪽, 상대 판은 오른쪽 / 세로: 머리 위, 화면 반씩)을 따라다닌다(`placeClash`, 막대·상태판 아래로). 단계마다 숫자 공개(`.cp-die.shown`) + 튀어 오름(`.pop`), 이긴 판 `.hit`·피해 받은 판 `.hurt` 0.18초. 대응 없는 쪽은 `.cp-side.none`. 합 연출 중 `#dice-layer`는 숨김. 위쪽 막대는 결과를 미리 보이지 않는다(2027-01-02): 체력·흐트러짐은 단계마다 `hub.snapStep`(엔진 `step.snap`)까지만, 상태 칩은 교환이 끝날 때. 비겨서 다시 굴린 줄(`.again`)·재사용 꼬리표(`.late`)도 그 차례에 보인다.
- **합 판정**(2026-12-12, `verdict()`): 가장자리 빛 `#clash-edge`(이긴 판 쪽 화면 끝, 그 편 색, 0.34초·빨리 감기 0.2초). 합일 때만. 가로에서 판은 몸통(`pointOf(id,"body")`) 바깥쪽. 확인 `node tools/shot.mjs verdict`(`VERDICT_MS`로 순간 지정, `window.__verdictHold` 로 합 하나 뒤 멈춤). 두 숫자가 몸통 사이에서 부딪히던 `#clash-verdict` 는 2026-12-16 뺌.
- [개막] → `Game.battle.stepBegin/stepNext/stepEnd`로 교환마다 `stage.play`. 진행 중에는 입력이 잠기고, 화면을 탭하면 빨리 감기, 450ms 넘게 누르면 남은 교환을 연출 없이 처리한다.
- DOM id·클래스(테스트와 겹침 검사가 씀): `.unit-bar[data-unit]`, `.die-row`, `.speed-die[data-unit][data-die][data-side]`, `.enemy-target`, `#target-arrows`, `#hand .card[data-card]`, `#btn-open`, `#status`, `#learn`, `#question .q-opt[data-i]` / `#q-short` `#q-submit`, `#skip-layer`, `#clash-panel .cp-side[data-unit]`.

## 6. 테스트
- `node tests/run.mjs`: `tests/*.test.mjs` 와 overlap-check 전부. 모두 통과해야 배포한다.
- 오프라인 캐시 `sw.js`: https 에서만 등록(로컬·자동 테스트는 `?sw=1` 일 때만). `index.html` 은 네트워크 먼저, 코드(js·css)는 그 build 에서 확인한 것이면 바로 저장한 것·build 가 바뀌면 하나씩 확인(2026-12-27), `assets/` 는 build 와 상관없이 두고 새 build 에서 처음 쓸 때 "바뀌었나?"만 물음(304 면 저장한 것)(저장한 것이 있으면 확인은 2.5초까지만 기다림), `vendor/`·폰트는 계속 보관, 소리는 손대지 않음.
- `tests/battle.html?guest=<id>`: 전투만 띄우는 페이지. `tests/stage.html`: 무대만 띄우는 페이지.
- 겹침 검사 `node tests/overlap-check.mjs`: 844×390 × (사서 1:적 3, 3:3) × (문제, 배정, 손패 8장, 전황 누름, 개막 중). 바닥 더미 줄·수정구슬도 전투 UI로 센다. 겹치면 `shots/overlap/`에 스크린샷.
- 그림을 안 보는 테스트는 `launchBrowser(chromium,{noDraw:true,…})`(2026-12-25): 무대 논리는 그대로 돌고 WebGL 그리기 호출만 빈 동작. 무대 검사(`stage`·`stage-fx`·`cutscene`·`entrance`·`moments`·`gestures`·`alive`·`workshop`, 공통 준비 `tests/lib/stage-page.mjs`)도 2027-01-01 부터 안 그리고, 픽셀을 읽거나 사진을 찍기 직전에만 페이지에서 `window.__noDraw=false`(CPU 로 그리면 느린 기계에서 한 장이 2초씩 걸려 시간 검사가 흔들린다). 늘 그리는 것은 `overlap-check`·`perf`·`tools/shot.mjs`·`npm run visual`. `DRAW=1` 이면 전부 그린다. 한 `evaluate` 안에서 수만 판을 돌리면 `joinSaves:true`(저장이 쌓여 메모리 12GB). 전투에 들어간 뒤 누르는 검사는 입장 연출(`.mo-open`)이 사라진 뒤에 누른다.
- Chromium은 `--use-gl=swiftshader`로 3D를 그린다(느리다). 배포 전 844×390 스크린샷을 직접 본다.

## 7. 역할 (2026-11-18 큐 양 결정)
| 역할 | 파일 |
|---|---|
| 전투/시스템 | `js/core/`(battle·effects·resolve·gimmick·engine·save·api …), `tools/sim`, `docs/battle.md` |
| 학습내용 | `js/core/guests/<id>.js`, `js/core/data.js`의 층·공용 책장, `FLOORS[].stage` 값, `docs/content.md` |
| 3D 무대 | `js/stage/*`, `assets/models/`, `tools/assets/`, `vendor/three/` |
| UI/UX | `js/ui/*`, `index.html`, `tests/overlap-check.mjs`, 이 문서 |

서로 맞춰야 하는 곳: 교환 이벤트 `ev`(전투가 만들고 무대가 연출하고 UI가 넘김), 층 무대 이름(학습내용이 값을 정하고 무대가 이름 목록을 관리), `data.js`(전투·학습내용이 같이 씀).

## 7-1. 적 모델 (괴물·동물·로봇·유령·슬라임·해골·꼭두각시, 2026-11-25)
- 적 데이터 `enemies[i].model` → 코어 유닛 `model` → `lookOf` 가 `look.monster` 로. 없거나 모르는 id 면 지금처럼 사람 모델(모르는 id 는 콘솔 경고 1번).
- 표: `js/stage/monsters.js`(순수 데이터, `tools/content/check.mjs` 도 읽음). 파일: `assets/models/monsters/`(만들기 `npm run assets:monsters`, Quaternius CC0 npm 사본 + KayKit 해골).
  빌드가 동작 이름을 Idle·Run·Attack·Attack2·Hit·Death·Block·Dodge 로 바꿔 둔다(환호 클립은 버림). 꼭 있는 건 Idle 뿐.
- figure(`characters.js` `monsterFigure`): 무대가 부르는 이름(`Hit_A`, `Death_A`…)을 표준 클립으로 짝짓고, 없으면 코드 동작(공격=들이받기, 맞음=흔들기, 쓰러짐=옆으로 눕기)으로 대신해 연출이 멈추지 않는다. `F.current` 는 무대가 부른 이름 그대로.
- 크기: 표의 키 `h`(≤ 1.9) 에 맞추고, Idle 여러 순간을 합친 폭이 `maxW`(기본 1.9, 길쭉한 짐승 2.2, 공룡 2.6)를 넘으면 더 줄인다. 우두머리 1.1·따르는 적 0.9 배는 사람과 같음.
- 색: 슬라임은 `Main` 재질만 손님 색(눈·이빨 그대로), 나머지는 원래 색을 손님 색으로 15% 물들임. 손님 장신구는 몸 밖 옆자리.
- 꼭두각시(`puppet.js`): 사람·해골 모델(같은 뼈대)에 나무색·머리 위 십자 막대(키+0.35)·실 4줄(머리·두 손·가슴을 따라감)·관절 구슬 6개.
- 켜기(2026-12-27): 메뉴를 먼저 그리고 → 홀(`setFloor` 의 `lazyWarm`) → 사서 → `stage.warmRest()` 가 이펙트 셰이더를 한 프레임에 한 조각씩 데운다(`debug.warm` wait·run·done). 다른 층으로 가면 예전처럼 `setFloor` 가 한 번에.
- 로딩: `setUnits` 가 그 전투에 나오는 몬스터만 `loadMonsters` 로 받고, 못 받으면 사람 모델.
- 확인: `node tools/shot.mjs monsters monsters-assign`, 겹침 `node tests/overlap-check.mjs --monsters`, 카탈로그 그림 `node tools/assets/catalog.mjs` → `docs/monsters/`.
- **자작 물건 적(2026-12-17~, 분류 `object`)**: 이름이 물건인 손님을 Blender 스크립트로 직접 만든다(꼬마 몸은 사서 전용으로 남김). 만들기 `npm run assets:made [id…]`(`tools/assets/build-made.mjs` 의 `MADE` 표: id → 스크립트 `tools/assets/blender/monster-<이름>.py` + 인자), 공용 도구 `mkit.py`(begin·mat·add·blend·부품·tube·catmull·slope_frame·rig·clip·rattle·merge·pivot·finish, 맨 위 주석에 좌표·포즈 규칙).
- **보스 전용 모델(2026-12-28~, 분류 `boss`)**: 보스 우두머리는 그 보스만 쓰는 모델. 공용 도구 `tools/assets/blender/bosskit.py`(facekit 위에: `organic` 덩어리를 이음매 없는 살로 녹임 · `near` 뼈 거리 가중치 · `paint` 면마다 재질 · `chain` 사슬 · `tome` 몸이 솟아나는 펼친 대서 = 보스 공통 표식), 예시 `monster-redhand.py`·`monster-peacock.py`(꼬리 깃눈은 `gaze_feather`)·`monster-painter.py`. 절차: 스크립트 → `build-made.mjs` `MADE` 한 줄 → `monsters.js` 에 `q("boss", 1.9, { tint: 0, … })`(전투에선 옆으로 서므로 `rotY` 로 얼굴을 화면 쪽으로) → `npm run assets:made <id>` → `node tools/assets/sheet.mjs <id>` 와 `node tools/shot.mjs assign --guest <보스>` 로 보기. `check:content` 가 새 보스에 전용 모델이 없거나 다른 손님과 나눠 쓰면 오류.
- **늦은 적 모델(2026-12-28)**: 손님 정보 탭이 `stage.preloadGuest(guest)` 로 미리 받음 → 전투는 `MON_WAIT_MS` 까지 기다림 → 그 뒤엔 `characters.js lateFigure`(몸을 숨긴 자리, 오면 같은 F 안에서 몸만 바뀜) → `MON_LATE_MS` 가 지나거나 못 받으면 사람 모델로 끝까지.
  - `phone` 「끊이지 않는 전화벨」: 다이얼 눈·들썩이는 수화기·벨과 망치·꼬인 전화선 / 공격 수화기 던지기·뛰어 찍기
  - `server` 「멈춰 선 서버」(우두머리): 바퀴 랙·화면 빨간 눈·케이블 팔 플러그·팬 / 케이블 채찍·서버 칸 내지르기
  - `gate` 「굳게 닫힌 철문」 / `gate_boss` 「쟁의의 철문」(같은 스크립트 `boss`: 더 크고 붉은 틀·빨간 눈·기둥 현수막·가시철사): 문 열었다 쾅 닫기·몸통 박치기
  - `banner` 「구호를 외치는 깃발」(우두머리): 세 발 받침 깃대·얼굴 그린 깃발(뼈 셋으로 펄럭임)·머리띠·확성기 / 깃대로 후려치기·확성기 외침
  - `kinlock` 「핏줄의 자물쇠」: 핏빛 자물쇠(열쇠 구멍 입·핏줄)가 사슬 끝에 작은 자물쇠(가족)를 매닮 / 고리로 물기·작은 자물쇠 휘두르기
  - 작업장 26종(2026-12-25, 아직 쓰는 손님 없음 — 새 손님이 `model` 로 고른다. 내 공부로 하기 `kit:2` 는 무작위로 씀): 물건 `scales dictionary watcher hourglass candelabra gramophone inkpot jackbox vending mirror grandclock typewriter safe gavel chessking umbrella glassknight lantern signpost dicebeast loco` · 동물 `owl bookmoth crane` · 괴물 `neuron angler`. 얼굴 공용 부품 `facekit.py`(눈·이빨·판·막대·유리·빛). 한눈에 보기 `node tools/assets/sheet.mjs <id …> [--out 이름]`(앞·옆·동작을 한 장에).
  - `checkpoint` 「구멍 난 심사대」: 구멍 난 관공서 책상·전등 머리(전구 눈)·도장 팔 / 도장 쾅·전등 째려보기
  - `workshop` 「멈춰 선 작업장」: 무한궤도 노란 기계·압력계 눈 둘(바늘)·걸린 톱니·굴뚝·망치 팔·작업 중지 테이프 / 망치 내리찍기·들이받기
  형식: 뼈 몇 개(Root > Body > 부품)에 메시 하나, 늘어나는 부분(다리·선)은 두 뼈 사이로 가중치 나눔. 동작 8개(Idle·Run·Attack·Attack2·Hit·Block·Dodge·Death, 적 환호는 안 만듦)를 스크립트가 키로 넣음. 재질 이름 아무거나(무대가 phong, 손님 색 15%). 미리보기는 Cycles CPU(이 컨테이너엔 EGL 이 없어 Workbench 불가).

## 7-2. 종류별 타격 이펙트 (2026-11-25)
- `fx.js` `typeFx(fx, kind, pos, dir)`: 참격·관통·타격·방어·회피 로우폴리 파티클(공유 지오메트리, 재질만 매번). `stage-play.js` `typeFxStep` 이 교환 단계마다 맞은 쪽(이긴 주사위 종류)·막은/흘린 쪽에 붙인다. 비김엔 없음.
- 2026-12-18 Blender VFX: 모델 `assets/models/fx/hit-fx.glb`(`npm run assets:hit`, `tools/assets/blender/hit-fx.py`) + 셰이더 하나 `fxSweep`(uv.x 꼬리~머리 사이만 보임·머리 밝음, 잡음 디졸브). 모델을 받기 전엔 옛 도형(`typeFxBasic`).
  **공격(참격·관통·타격)은 공격자 기준**: `typeFx(fx, kind, 공격자 몸, dir, onEnd, 맞는 쪽 몸)` — 칼자국은 공격자 앞에서 휘둘러 맞는 쪽 앞면까지, 창은 공격자 앞에서 맞는 쪽 등 뒤까지 꿰뚫고 뒤에서 충격 원뿔, 타격은 맞는 쪽 앞면에서 별·고리. 방어(육각 타일 방패, 공격 오는 쪽)·회피(몸을 감는 바람 띠)는 수비자 기준.
- 처음 쓸 때 멈칫하지 않게 무대 생성 때 `renderer.compile` 로 미리 데운다(`warmHitFx`). 확인: `node tools/shot.mjs fx:참격:0.2` (진행 k 에 멈춘 모습, 사서→적. 0.08·0.2·0.4·0.65·0.85 여러 장으로 흐름 보기).

## 7-3. 최후의 일격 (2026-11-26)
- `stage-wave.js` `finisher(pos, fast)`: `o.final` 교환에서 쓰러질 적에게 들어가는 마지막 한 방에. 슬로우 `FINISH_SLOW`(0.2) × `FINISH_HOLD_MS`(700ms) → 0.5배 200ms → 1. 충격파는 `renderOut` 이 그동안만 장면을 렌더 타깃에 그린 뒤 고리 둘레를 굴절·색 갈라짐 셰이더로(`FINISH_WAVE_S` 0.9초, 실제 시간). 빨리 감기는 0.35초 충격파만.
- 확인: `node tools/shot.mjs finisher`, 테스트 `stage`(최후의 일격 묶음).

## 7-4. 무대 세트 (2026-12-04, `js/stage/sets/`)
- 층 겉모습 = `{kind, accent, props}`. `kind` 10종(2026-12-25 `station` 막차 대합실·`aquarium` 수조 서고 추가, 아직 쓰는 층 없음 — 새 강의에서 고른다): `court` 법정 서고 · `archive` 등불 문서고 · `clock` 시계 기록실 · `observatory` 천문 열람실 · `crypt` 지하 서고 · `greenhouse` 온실 서고 · `workshop` 기계 공방 · `scriptorium` 필사실. 모르는 값은 archive, 옛 `mood` 만 있으면 lamp→archive·moon→clock.
- 세트 하나 = 파일 하나: `export const T`(배경·안개·빛·바닥·책장·책·먼지·불꽃 색, `lights` 점광원 정확히 3개, `flicker`) + `export function build(g, K)` → `{update(now), propSlots}`. 표는 `sets/index.js`(새 세트 = 파일 + 표 한 줄, `data.js FLOOR_KINDS` 에도).
- 공통 부품 `sets/kit.js`: 같은 재질 부품은 정점 색을 구워 한 메시로 합친다(`K.P` 보통, `K.G` 빛남). `K.shelf`(책은 인스턴스 하나), `K.dais("oct"|"round"|"square")`(윗면 y=0, 둘레 바닥 -0.22), `K.arch`, `K.column`, `K.planks`·`K.grid`·`K.rings`, `gearInto`. 끝에 풋라이트·핀 조명 웅덩이를 붙인다. 커튼은 없다.
- 재질: `K.W` 나무 · `K.S` 돌 · `K.M` 금속 · `K.C` 천(`sets/textures.js` 캔버스 질감 + bumpMap + 세트 빛으로 만든 반사 환경 `makeEnv`). `K.P` 에 넣은 부품도 색으로 자동 배정(갈색→나무, 회색→돌, 밝은 놋쇠→금속, 나머지 그대로; `T.autoMat:false` 면 끔). 그림자는 꺼 둠(`stage.js SHADOWS`, 켜면 왼쪽 위 key 빛 하나 PCFSoft 1024 · 세트는 받기만 · 캐릭터와 소품이 드리움). P·소품도 나무·돌과 같은 기능(지도·bump·반사·정점 색)이라 셰이더 하나를 같이 씀. 소프트웨어 렌더러 테스트는 시간 기준 ×2.5(`tests/stage.test.mjs SLOW`). 그래픽 카드 없는 브라우저(SwiftShader 등)에선 무대를 절반 해상도(픽셀 비율 0.5)로 그린다(`softwareGL`, 스크린샷은 `window.__stageFullRes=true` 로 원래 해상도).
- KayKit 소품(CC0): `K.kk("D:barrel_large", x, z, {h, ry, y, s})` 로 자리만 적으면 `sets/kaykit.js` 가 팩 파일(`assets/models/props/<팩>.glb`, `npm run assets:props`)을 받아 팩마다 하나로 합쳐 붙인다(팩 = 텍스처 하나 = 그리기 1번). h 는 높이(미터). 앞 글자 D 던전·F 가구·H 할로윈·R 식당·M 중세, 쓸 수 있는 이름은 `tools/assets/build-props.mjs` 의 PACKS(더 쓰려면 이름 넣고 다시 빌드). 받기 전엔 안 보이다 나타난다. `debug.kkReady`(Promise)·`debug.kk`(개수).
- **중앙 홀 일상**(2026-12-10, `js/stage/life.js`): 첫 화면 `stage.showLife(ids)` — 가진 사서 전원(자리 수 − 1 까지)이 세트 `spots`(hall.js: chair·floor·shelf·warm·talk·desk 11곳)에서 지내고 8~18초마다 빈 자리로 걸어감(동시에 2명까지, 화로는 `avoid` 원으로 돌아감). 동작은 KayKit 클립(Sit_Chair_*·Sit_Floor_*·Walking_A·Interact·PickUp·Use_Item·Spellcast_Long, `build-characters.mjs ANIMS`). 자리 없는 무대면 한 명(`showLibrarian`). 4번째 사서부터 겉모습은 `looks.js libStyle`(머리 모양 3종 × 머리색 × 옷 색). 확인 `node tools/shot.mjs life:9 --libs 8`.
  - 몸짓·물건(2026-12-30, `js/stage/hall-acts.js` `ACTS`): 자리 kind 마다 동작 여럿(읽기·졸기·차·종이새·책 꺼내기·원고 태우기·깃펜·둘이 대화·동작 연습·책 돌리기·빗자루질), 자리 14곳. 물건 `ITEMS` 는 코드 로우폴리, 끝나면 `life.js perform` 이 치운다. 가끔 책 한 아름을 안고 걷는다. 사서를 톡 누르면 반응(`life.poke`, orbit 의 짧은 탭). 새 동작 = 표 한 줄 + `node tools/shot.mjs hallact:<자리>=<동작>`.
- **몸짓**(`js/stage/gestures.js`, 2026-12-31): `VICTORY`(사람 = 머리 모양마다 하나)·`IDLE`(잔몸짓) 표. `S.victory()`·`S.gestStop(초)`·`S.gestPlay(유닛 id, 이름)`. 교환이 시작되거나 몸 동작이 바뀌면 바로 비킨다. 확인 `node tools/shot.mjs gest:kyu+lib2+lib3`, 검사 `tests/gestures.test.mjs`. `debug.still = true` 면 잔몸짓이 저절로 시작되지 않는다. 적은 `FOE`·`FOES`(괴물 종류마다 세 가지, 우두머리는 `loom`)로 몸통(`F.rig`)만 움직인다. 묵직한 한 방에는 `S.watch(맞은 쪽, 싸우는 id들)` — 맞은 편 구경꾼은 움찔, 사서는 폴짝. 사진: `shot.mjs foe:<모델>=<몸짓>+…`. 답을 낸 순간은 `S.react(맞음, 늦춤ms)`(`ANSWER` 표): 맞히면 사서가 기뻐하고 우두머리가 움찔, 틀리면 책이 떨어진 뒤 사서가 풀이 죽고 우두머리가 웃는다. 실제 한 판 사진: `shot.mjs flow:<손님>`.
- **무대에 사는 것들**(`js/stage/sets/alive.js`, 2026-12-31): `LIVES[kind]` 한 줄 = 날것(book·tin·fly·wisp)·앉을 자리·깃펜·유성·불티. 앉을 자리 높이는 `RAY="x,z;…" node tools/shot.mjs set:<kind>` 로 잰다. 홀은 날짜로 계절(`seasonOf`)·연말연시(`isNewYear`). 확인 `node tools/shot.mjs alive:court`, 홀은 `DAY=2026-04-10 … alive:hall`. 검사 `tests/alive.test.mjs`.
- **전투 컷신**(`js/stage/cutscene.js` + 화면 `js/ui/cut.js`, 2026-12-31): 우두머리 등장(그 손님의 책이 떠 표지를 보이고, 떨다가 바닥에 내리꽂혀 펼쳐지며, 넘어가는 책장 속에서 솟은 낱장이 몸이 됨. 책 모형·넘어가는 낱장·새는 빛은 `choose.js` `tome`(`flip`·`blaze`)·`gleam`, 컷신 안 흔들림은 `quake`. `enterUnits({boss:{title,sub,tap}, hold})`, 같은 손님 바로 재도전·이어하기엔 없음, 이야기를 읽는 동안은 `hold` → `enterGo(true)`) · **시전**(적의 큰 일격 · 전설·최상급 책장, 한 접대에서 그 책장을 처음 쓸 때 한 번. `play(ev, {cast:{unit, kind:"big"|"legend", ctl, info:{face}}})` → 달려간 뒤 휘두르기 직전에 `S.cutIn`: 책장 한 장이 화면의 주인공으로 떠 주사위가 하나씩 찍히고 → 읽을 멈춤 → 화면을 덮고 첫 주사위 종류대로 갈라져 그 틈으로 실제 타격. 책장 그림·갈라짐 `js/stage/castpage.js`(`ART` 책장마다 판화, `TYPE_ART` 종류별, `CUTS` 다섯 갈라짐), 개막 때 `S.castPrep(face)` 로 미리 그림) · 마지막 적(`play(ev, {final, cine:{quick, skip}})`: 책으로 엮임 → 놓인 책 → 카메라가 물러남). 카메라는 평소 카메라 위에 섞이는 `hub.placeCut`, 막는 유닛은 도는 동안만 숨김. 누르면 4배, 길게 누르면 바로 끝(`cutHurry`·`cutStop`·`finishNow`). 시작·끝은 `S.onCut(정보|null)` → `#ui[data-cut]` 이면 전투 UI 가 물러나고 위아래 띠·이름만. 확인 `node tools/shot.mjs cut:boss|big[:종류]|legend[:책장 id]|finale`, 검사 `tests/cutscene.test.mjs`. `window.__noCut` 이면 우두머리 등장·컷인을 뺀다(도구용)
- **타격 순간의 종이 연출**(`js/stage/moments.js`, 2026-12-31): `shatter` 흐트러질 때 둘러싼 표지가 깨져 벗겨짐(교환이 0.5초쯤 길어짐, 빨리 감기는 안 기다림) · `tear` 비기면 책장 두 장이 맞부딪혀 찢어짐 · `kickup` 큰 한 방에 발밑 종이가 튐 · 연타의 마무리엔 때리는 몸 뒤로 잔상. 확인 `node tools/shot.mjs moment:shatter|tear|kickup`. 마지막 사서가 쓰러지면 컷신 `cutFall`(`play(ev, {lost, cine})`, 확인 `cut:fall`)
- **타격 흔적**(`js/stage/marks.js`, 2026-12-31): 때린 쪽이 누군지 보이게 맞은 몸에 하나 얹는다. 적은 모델 종류마다(`MARKS`, 사람 모양은 없음), 사서는 든 물건마다(`HANDS`, 없으면 책). 전용 장치가 도는 책장엔 안 나온다. 확인 `node tools/shot.mjs moment:mark-<종류>`, 검사 `tests/moments.test.mjs`
- **등장·갈아입기**(`js/stage/entrance.js`, 2026-12-31): `S.enterUnits()`(유닛을 숨겨 두고 `glide("in")` 때 적은 책장이 모여 몸이 되고 사서는 걸어 들어옴. 이어하기엔 없음, 교환·유닛 교체가 오면 바로 끝자리) · `S.changeOutfit(사서)`(책장이 몸을 감싼 사이 옷이 바뀌고 승리 몸짓 한 번). 사진: `shot.mjs enter:<손님>`·`dress:<번호>`. 층 소품은 `mergeProp` 으로 재질마다 한 메시(그리기 예산 여유 4번 이상).
- **중앙 홀의 시간대**(`js/stage/sets/hall-sky.js`, 2026-12-31): 기기 시계로 새벽(5~8)·낮(8~17)·저녁(17~20)·밤. 화로 뒤 아치와 옆 창의 하늘, 홀 빛, 바닥 창빛이 바뀐다. `PHASES` 한 줄 = 한 시간대, 밤이 원래 홀. 테스트는 `setFloor({kind:"hall", date})`, 사진은 `HOUR=18 node tools/shot.mjs home`.
- **첫 화면 돌려 보기**(2026-12-22, `js/stage/orbit.js`): `stage.orbit(true)` 는 `nav.home` 에서만, 화면을 떠나면 `leaveBattle` 이 끈다. 세트가 `view:{pivotZ, room, backZ, back, front}` 를 줄 때만 동작(중앙 홀). 카메라는 둥근 방 안쪽 한계(`reach`)를 따라 벽을 안 뚫고, 화로 뒤에선 높이 떠서 정문 쪽을 본다. 정면(az 0)이면 원래 카메라와 똑같고 앞쪽 홀 묶음 `hallFront`(정문·밤하늘 창·책장·쉼터, `K.sub`)는 숨겨 그리기 비용이 없다. 확인 `node tools/shot.mjs orbit:<도>:<높이>:<줌>`.
- **중앙 홀 `hall`**(2026-12-09, `sets/hall.js`): 첫 화면·도서관 화면 무대. 층 세트가 아니라 `SET_KINDS`(10종) 밖, `SETS.hall`·`HUB_KIND`. 뒤 가운데 화로(z -5.8, 아래 보라→위 주황 불꽃 혀 8개 가산 혼합, 떠 있는 고리·책·불씨). `build` 가 `furnace:{mouth, surge(v)}` 를 돌려주면 `stage.burnBook` 이 화로 소각 컷신 "불 속으로"(4.8초, 전설 +0.7초, fast 0.6초, `js/stage/burncut.js` `furnaceCut`·단계 `BEAT`): 책이 떠오름 → 카메라가 화로로 뛰어듦(`focus.hold` 동안 컷신이 `focus.k` 를 직접 몬다) → 불 장막이 화면을 덮음(그 사이 카메라는 제자리로) → 얼룩이 달아오르고 `addDissolve` 로 탐 → 고요 → 얻은 책장(`o.pages` 등급들) → 장막이 걷힘. 전부 카메라 앞 좌표에 그린다(셰이더 색은 화면에 보이는 값으로 적고 끝에 선형으로 바꿈). 소리 자리 `o.onCue("burn"|"pages")`. 화로 없는 무대는 예전 허공 소각. 동안 UI 는 `#ui.burning` 으로 물러남. 확인 `node tools/shot.mjs burnk:0.2,0.4,0.7,0.87:3:SSR,R`(진행도들:권수:등급들 → `burn-sheet.png`).
- **전투 층 리뉴얼**(2026-12-24): 층 세트 8종도 홀과 같은 방식. 세트 `build` 끝에서 `sets/dress.js` `dress(g, K, kind, { list, lamps, pools, shadows, tint })` 한 번 = 바닥 문장(`sets/floor-art.js` `FLOORS[kind]`, 사분면 1024 거울 반복, GPU 에는 한 층 것만) + 접지 그림자(책장·KayKit 소품은 자동, 나머지는 `shadows`) + 등불 빛 + 책장 빈칸 소품 + 조각 모델 `floors.glb`(Blender `floors-set.py`, `npm run assets:floors`, 공용 도구 `setkit.py`; 돌·나무는 `tint` 로 층 색). 자리는 `put(K, x, z, ry, 크기, y)` — 단 밖이면 낮은 바닥(-0.22)까지 저절로 내린다. 시계판·밤하늘·색유리·온실 밖은 `facePanels`. 새 세트: `FLOORS` 에 바닥 그림 하나 + `dress` 호출. 상한은 그대로 호출 ≤45·삼각형 ≤3만(시계·공방은 호출 44~45 라 재질 묶음을 더 늘리지 않는다).
- **중앙 홀 리뉴얼**(2026-12-24): 바닥 `sets/hall-floor.js`(쪽매 나무 + 금박 문장 원은 사분면 하나를 거울 반복, 둘레 돌판은 단과 같은 높이, `groundShadows` 가구 밑 접지 그림자 · `lightPools` 빛 웅덩이는 각각 메시 하나), 불 `sets/hall-fire.js`(카메라를 마주 보는 판 3겹 셰이더, `update(t, heat)`, 불 바로 앞이면 옅어짐), 부품 `sets/set-models.js` `attachModels(g, K, [[이름, Matrix4]])` ← `assets/models/sets/hall.glb`(Blender `tools/assets/blender/hall-set.py`, `npm run assets:hall`, 재질 이름 첫 글자 = 재질 묶음). 책장은 `K.shelf` 의 `deco:true`(눕힌 책·빈틈·소품 자리 `K.gaps`), 앞에 2층 복도 `gallery`. 모델을 못 받으면 단순한 화로. 홀만 삼각형 ≤5만(지금 약 3.9만, 호출 33). 소품을 더할 땐 `spots` 둘레 0.4m 를 비운다(테스트).
- **아공간 「핏빛 정원」**(2026-12-20, `sets/garden.js`, 층 세트가 아님 → `PLACE_KINDS`): 사서 책장 「핏빛 정원」(`blood-garden`)을 쓴 교환이 끝나면 UI 가 `stage.setPlace("garden", {from})` — 연 사서 발밑에서 핏물 원판이 번지며 어두워짐(0.72초) → 세트 교체 → 밝아짐(0.72초), 연 사서 `Spellcast_Long`, 산 적 발밑에 장미(빛 받는 붉은 꽃, 몸 크기 기준)가 피어남. 막 끝 `placeEnd`: 바친 적 장미 맥박·머리 위 "출혈 n 바침"/"면제"/"못 바침", 닫히면 장미가 터지며 꽃잎·번쩍임 + 피해 숫자 → `setPlace(null)` 원래 층(`floorCfg`). **닫힘**(2026-12-28, `garden-close.js`, `stage.placeClose({fail,burst},{quick,skip,onBurst,onCue})`, 3.5초): 장미가 시들며 꽃잎이 떠오름 → 적마다 감싸 봉오리로 조여듦 → 1.8초에 터짐(피해 숫자·체력 막대·앞 곡으로) → 꽃잎이 화면을 덮은 사이 원래 층으로 → 아래로 쏟아져 내림. 앞에서 빨리 감았어도 제 박자로 시작하고, 탭 4배속·길게 누르면 바로. 확인 `node tools/shot.mjs cam:close`. 여는 쪽 빨리 감기 0.24초씩, 건너뛰기 바로. 상태판 "N막 · 핏빛 정원 · 꽃 수"(`#status .flowers`, 누르면 닫힐 때 피해). 모델 `assets/models/sets/blood-garden.glb`(Blender `tools/assets/blender/garden-set.py`, `npm run assets:garden`): 분수(얼굴)·아치·덤불·가시·장미·꽃잎(인스턴스 46장). 그리기 9·삼각형 2.2만. 확인 `node tools/shot.mjs garden`·`set:garden`.
- 세트의 얼굴(알아볼 모양)은 뒤 가운데(z≈-9, y≤4.3: 가로 화면 위 끝)에, 세로 화면은 더 위(y~9)까지 보이므로 뒷벽을 높이 올린다.
- 빛: 세트 3 + 소품 3(안 쓰면 꺼 둠) + 연출 1 이 늘 같아 층을 바꿔도 셰이더를 다시 만들지 않는다.
- 그리기 호출 ≤45, 삼각형 ≤3만(테스트, 지금 세트마다 18~24 · 0.7~1.8만). 공유 단위 상자는 `userData.keep`. 확인: `node tools/shot.mjs set:<kind>` / `sets`(8종, UI 숨김).

## 7-5. 전설(L) 등급·보스·손패 (2026-12-02)
- 등급 색: N 갈색 · R 파랑 · SR 보라 · SSR 진한 자주 · **L 전설 노랑**(`--legend`). 손패 카드는 양피지(접힌 모서리·위쪽 띠 없음), 희귀도는 왼쪽 제본 색. L 카드는 금박 장정(2026-12-30): 제본·판면 선·귀퉁이에만 금박, 등불 빛이 금박 위로만 9초에 한 번 천천히 지나감(`legend-gilt`).
- 무대: `TIERS`에 L(rank 4) — SSR 연출보다 더 어둡게(0.8)·더 느리게(0.25배) + 금빛 불꽃 + 책장 전용 연출 `LEGEND_FX[pageId]`(없으면 판결 기둥). `debug.legend` 는 발동 횟수.
- **전설 장치(2026-12-10)** `js/stage/legend.js` `LEGEND_RIGS[pageId]`: 교환 하나 동안 이어지는 연출. 「세 갈래의 봉인」= 상대 발밑 세 갈래 문양(살 셋 = 주사위 셋) → 주사위마다 금 띠 하나가 몸 크기 1.75배로 디졸브되며 나타나 조여들어 가슴·허리·무릎에 물림(상대 동작 정지 `f.frozenUntil`, 살 하나 켜짐), 그 주사위를 지면 띠가 금 가며 부서짐 → 마지막 단계 뒤 가슴 앞 작은 자물쇠가 나타나 고리가 내리꽂히며 잠김(사서 `Spellcast_Long`, 상대 더 길게 정지) → 가장자리부터 금빛으로 타며 사라짐. 장치가 있는 교환은 단계 사이 `SEAL_BEAT_MS`(620ms), 찰나 슬로우·SSR 고리·큰 번쩍임 대신 장치가 말한다. 모델 `assets/models/fx/legend-seal.glb`(Blender `tools/assets/blender/legend-seal.py`, `npm run assets:legend`). 확인 `node tools/shot.mjs legend`(9 순간), `debug.legendRig`.
  「밤에 들어 올린 것」(`lifted-at-night`, 절도죄 보스, 2026-12-12) `nightRig` = 상대 머리 위 초승달 + 발밑 별 박힌 밤 웅덩이가 디졸브로 깔림 → 착수(첫 주사위): 달에서 금빛 손이 내려와 가슴 앞에서 말아 쥐고 붉은 보석을 뽑음(상대 정지·붉은 불티), 지면 닿기 전에 손이 모래처럼 부서짐 → 기수(둘째): 쥔 손이 달까지 들어 올려 보석이 박힘, 지면 보석이 떨어져 깨짐(첫 주사위를 졌으면 둘째가 다시 착수) → 맺음: 달의 빈 쪽이 차올라 보름달, 밤 웅덩이가 달로 빨려 올라가고 상대 더 길게 정지 → 금빛으로 타며 사라짐. 모델 `assets/models/fx/legend-night.glb`(`tools/assets/blender/legend-night.py`, `npm run assets:legend-night`). 확인 `node tools/shot.mjs legendn`(9 순간, `:fail`·`:fail1`).
- 전설 장서복(`rarity:"L"`)을 입은 사서: `lookOf` 가 `aura:"gold"` → `attachAura`(발밑 금빛 고리 + 몸을 감고 오르는 금 조각). `debug.auras`.
- 빛(2026-12-30): 알갱이 `.lamp`(`on` · `use` · 없음 = 꺼짐) 하나를 모두 같이 쓴다. 사서 빛 = `#hand .info .lamps`(`use` = `lightOf().spent`), 책장 비용 = 책장 위 띠 `.card .cost`(알갱이 + `b` 숫자 + `.emo` 감정 조건, `down`·`up` 은 숫자 색만), 덱 `.slot-card .c`·장서 목록 `.pool-card .cost`. 띠 자리(14px)는 `#hand .cards` 위쪽 여백이라 바닥 더미가 알아서 그 위에 놓인다. 확인 `node tools/shot.mjs cost --scale 2`.
- 손패: 꾹 누르기(0.42초) = `#card-detail`(이름·등급·비용·주사위·효과 전문·플레이버), 떼면 닫힘·고르지 않음. 주사위 3개 이상 카드(`.many`)는 글자를 줄이고 기믹 줄은 상세로.
- 주사위 연결 표시: 고른 내 주사위를 노리는 적 주사위 / 정보창을 연 적 주사위가 노리는 내 주사위 = `.linked`(파랑 `--link`).
- 손님 정보 탭(`.guest-detail`, screens.js `renderGuests` 안): 손님 카드를 누르면 같은 자리(오른쪽 열, 세로는 아래 64vh)에 정보 탭 → [접대 시작]. 보스는 "합쳐진 책" 서랍 행으로 하위 손님 탭을 연다(← 로 보스에 돌아옴).
- 보스 책 합쳐짐 연출(`stage.mergeBooks({covers, boss})`, fx.js `mergeBooks`, 3.6초): 하위 책 셋이 떠올라 표지가 열리고 → 낱장이 소용돌이치며 가운데로 → 번쩍 → 보스 책. 탭 = 건너뛰기(`#merge-skip`). `debug.merge.phase`(rise·open·swirl·flash·boss), `debug.merges`.
- 접대 화면 보스 카드: `.guest-card.boss`(잠김 `.locked` = 점선·흑백 표지·"봉인"), 합쳐진 하위 손님 카드는 `.merged`.

## 7-5a. 손맛과 화면 전환 (2026-12-24, `js/ui/motion.js`)
- 새 화면으로 옮길 땐 `change(root, kind, render)` 안에서 그린다(kind: in 깊게 · out 얕게 · next/prev 탭). 앞 화면은 `.mo-host` 섀도 DOM 으로 **옮겨져** 물러나므로 id 가 겹치지 않는다. 새 종류의 카드는 `ITEMS` 에 넣으면 차례로 들어온다. app.js `turn(화면)` 이 깊이(`DEPTH`)로 방향을 정한다.
- 무대: `stage.snapshot()`(지금 무대 한 장) + `stage.glide(kind)`(카메라가 제자리로) 를 `stageSwap` 이 묶는다.
- 꽂기: 다시 그리기 전 `pickUp(el)`, 뒤 `putDown(f, 칸)`. 소리는 `sfx.slot`. 누르기는 `bindPress` 하나가 모든 버튼을 맡는다(따로 안 붙여도 됨).
- 전투 입장 `openBook` 은 전투 화면이 설 때까지(`mountBattle` 의 `onReady`, 최대 4초) 빛 속에서 기다린다. `prefers-reduced-motion` 이면 전부 꺼짐.
- 확인: `node tools/shot.mjs motion:<tab|back|floor|im|deck|book|pick>:<ms>`.

## 7-5b. 연출 조립 세트 (2026-12-23, `js/stage/compose.js`)
- `PAGE_RIGS[책장 id] = composeRig(표)`: 부품(`SHAPES`·Blender `geo`) + 큐(`CUES`: show move hide shatter shards wave glow flash burst light shake hold ghost cam sound)를 주사위마다(`beats`)·진 주사위(`lose`)·맺음(`finish`)에 시각표로. 등급과 상관없이 그 책장이 든 교환에서 `LEGEND_RIGS` 와 같은 자리(playDefault)로 불린다. 지금 등록된 책장은 없음(만들어 두기만).
- 소리 큐는 무대가 `play(ev,{onCue})` 로 UI 에 알리고 `sfx.js` 이름을 낸다. 잔상(`afterimage`)은 지금 자세를 굳힌 메시.
- 전투 도중 나타나는 적: `stage.addUnits(units,{fast,skip})` — 부모(`parentId`) 몸에서 갈라져 빈자리로.

## 7-5c. 타격감 (2026-12-23, `stage-play.js` `playDefault`·`hitlag`·`knockOf`·`kickCam`)
- 순서: 공격 이펙트 출발(`fx.js HIT_LEAD` ms 먼저) → 맞는 순간 피격 자세(`HIT_POSE_S`)로 꺾고 멈춤(`HITLAG_*`) + 소리·숫자 + 화면 반동(`KICK_*`) → 풀리며 밀려남(`KNOCK_*`). 세기 = 피해 ÷ (최대 체력 × `HEAVY_HIT`), 0~1.
- 새 공격 이펙트의 닿는 시점을 바꾸면 `HIT_LEAD` 도 맞춘다. 확인 `node tools/shot.mjs hit:참격` (가짜 시계로 12 순간), 값은 `debug.hitClock·knock·kick`.
- 소리 `sfx.hit(종류, 세기, 큰 한 방)`: `hit-slash·pierce·blunt-1·2`, `hit-heavy`. 목각인형을 치는 나무 소리(만드는 요령은 `tools/sfx/prompts.json` 의 `_note`).

## 7-6. 전용 책장 모션 (2026-12-03, `js/stage/moves.js`)
- `SPECIAL_MOVES[pageId] = (F, ctx) => Promise` — 그 책장으로 막을 때 `Block_Hit` 대신. `ctx = {speed, tween, flash}`, 건너뛰기·빨리 감기에도 끝나면 몸 방향·크기 원래대로. `debug.special`(n·flash·live).
- `mirror-turn`(등 뒤의 거울, 위계와 위력 장서복 전용): 적에게 등을 돌려 웅크림 → 등의 거울 번쩍 → 정면으로.
- `step-in-fog`(안개 속의 한 걸음, 하산 장서복 전용): 웅크려 등불로 발밑을 좌우로 비춤 → 디디며 막고 번쩍 → 출렁임이 잦아듦.
- `written-steps`(적어 가며 푸는 식, 주문서 장서복 전용): 한 줄씩 적듯 세 번 훑으며 한 칸씩 낮아짐 → 막고 두루마리 번쩍 → 일어섬.
- **카메라 연출**(2026-12-26, `js/stage/camwork.js`): `focus`(합 자리로 다가감) 위에 덧붙는 층. `to({yaw,pitch,push,roll,aim,lift}, ms, {ease,creep})`·`jab`(한 방)·`home`·`cut`(건너뛰기). 책장 표 `BY_CARD`(three-seals·lifted-at-night), 없으면 SR 이상은 등급 세기 `rigCam`. 새 전설은 여기에 `open/beat/lock/click` 한 벌을 더한다. 보통 공격은 안 움직임, 최대 체력 25% 이상 한 방 = 확 다가갔다 풀림, 최후의 일격 = 휘돌기, 아공간 열기 = 연 사서에게 내려다보며 다가갔다 물러남. 무대 가장자리 쪽은 덜 돈다(세트 끝 빈 곳). 합 자리 이동은 `spot` 이 이어서 옮긴다. 확인 `node tools/shot.mjs cam:<책장 id>[:final|:foe]`·`cam:place`.
- **희귀 책장 전용 연출**(2026-12-25, `js/stage/page-rigs.js` `PAGE_RIGS`): SR·SSR 책장마다 `composeRig` 하나. 그 책장 이름의 물건이 나타나 단계마다 다른 일을 하고 맺는다. 확인 `node tools/shot.mjs compose:<책장 id>`.
- **걸린 상태 그림**(2026-12-25, `js/stage/status-aura.js`): 상태마다 작은 물건이 몸 곁에 떠 있다(글자·수 없음, 수는 체력 띠 칩). 확인 `shot.mjs aura`.
- **상태가 일을 하는 순간**(2026-12-25, `js/stage/status-act.js`, `stage.statusAct(f)`): 터뜨림·씻김·덮개·표식·집중·회복·흐트러짐 회복·막 끝 화상·옮겨 감마다 움직임이 다르다. 머리 위 글자가 뜰 때 같이 나온다. 확인 `shot.mjs acts[:종류+종류]`(한 번에 2~3종).
- **곁눈**(2026-12-29, `js/stage/pet.js`, `stage.syncPets([{unit,left,sulk}])`): 사서를 따라다니는 작은 몸(모델 `sidelong`). 위에서 떨어져 통통 → 곁을 따라다님 → 책장 끝 주사위(`die.pet`)마다 달려들어 쪼기(`hub.petStrike`, 주인은 그 주사위에 휘두르지 않음) → 오답 막엔 돌아앉음 → 막이 다하면 떠오르며 사라짐. 전투 화면이 `Game.battle.pets()` 로 맞춘다(`battle.js syncPets`, 덱에 그 책장이 있으면 모델을 미리 받음). 확인 `node tools/shot.mjs pet`.
- **다시 굴리는 주사위**(2027-01-02, `js/stage/die-roll.js`, `hub.dieRoll`): 폭주·골라 굴리기 주사위는 치기 직전에 사서가 던져 굴린다. 골라 굴리기 = 굴린 수만큼 구르고 작은 눈은 굴러떨어짐, 폭주 = 달아올라 터지며 한 개 더 구르고 맞부딪혀 더한 눈이 됨(두 번 터지면 셋이), 최댓값이 아닌 폭주 주사위는 짧게 한 번. 순간은 `rollPlan`(0.5~2초), 그만큼 교환 시계를 미룬다. 합 패널의 큰 숫자와 범위 자리(`rollClash`·`rollTrace`)가 같은 순간에 바뀐다. 눈은 엔진 단계의 `rolls`·`booms`. 빨리 감기는 패널에 눈만 남는다. 확인 `node tools/shot.mjs dice:boom|boom2|pick|pick3|pickboom|miss`, 실제 화면 `reroll`·`reroll:pick`.
- **동료를 돕는 책장**(2026-12-28, `js/stage/party-act.js`, `stage.partyAct(f)`): 맡겨 두기(상자에 힘을 담아 닫음)·찾아감(상자에서 튀어나와 달리는 동료에게, 안 기다림)·빌려줌(책장이 갈라져 사본을 던짐)·이어받음(친 힘을 낮게 던짐)·사본 펼침·사본 사라짐. 건네는 쪽·받는 쪽 몸동작은 `PARTY` 표(`libMove` 형식). 0.7~1초, 빨리 감기 1/3. 소리는 같은 표의 `cues`(`sfx["party-…"]`, 화면이 `onCue` 로 넘김). 확인 `shot.mjs support[:종류+종류]`.
- **쓰러짐·감정 단계**(2026-12-25, `js/stage/unravel.js`): `unravel` 몸이 발끝부터 머리까지 종이로 바래 뜯겨 나가고(2027-01-01, `ash.js` 셰이더 — `makeFigure` 가 모든 캐릭터 재질에 미리 심어 둠, 평소 꺼짐) 뜯긴 낱장은 떨어지는 책에 모이며 몇 장은 바닥에 앉는다. 사서는 모두 흩날린다. 몸 크기는 줄이지 않는다. `levelUp` 감정 단계 수만큼 조각이 떠올라 몸을 감고 스민다(글자 없음). 확인 `shot.mjs unravel[:ally]` · `levelup[:단계[:neg]]`.

## 7-7. 사서 전투 몸동작 (2026-12-04, 다양화 2026-12-23, `js/stage/moves.js`)
- 사서(꼬마)는 합의 **단계마다 그 주사위 종류**의 동작을 한다: KayKit 클립 + 몸 전체 움직임(`F.body`, holder→body→뼈대 사이에 낀 그룹, 사서만). 손님(적)은 예전대로 `attackClip`.
- `LIB_MOVES[종류]` = 동작 목록(참격 10 · 관통 9 · 마법 손의 관통 9 · 타격 10 · 막기 6 · 회피 7). **동작 추가 = 한 줄**(클립, 닿는 순간 `at`, 준비 `wind`·닿는 `hit` 자세, 회전 `turn`·공중제비 `flip`). 새 클립은 `tools/assets/build-characters.mjs` `ANIMS` 와 `tests/assets.test.mjs` 에도.
- `pickMove`: 사서·종류마다 주머니를 섞어 하나씩 — 같은 동작이 이어지지 않고, 새 주머니의 첫 동작은 그 사서의 버릇(id 로 정해짐). 무기 갈래(`hands`)에 안 맞는 동작은 뺀다.
- `big` 동작(회전베기·공중제비 내려찍기 등)은 마무리에만: 주사위 여러 개의 마지막 단계에서 맞히거나 그 단계로 상대를 쓰러뜨릴 때(`stage-play.js bigStep`).
- **연타**(2026-12-24) `COMBOS["참격>타격"]`: 공격 주사위가 이어진 책장은 첫 동작 + 이어지는 동작이 한 벌(조합마다 2~3벌, 마법 손은 `관통_magic`). 첫 동작이 닿은 자세(`thru`)에서 제자리로 안 돌아오고 바로 다음 동작으로. 셋이면 끝까지 잇고, 앞 합에서 지거나 비기거나 수비 주사위가 끼면 끊긴다(`pickCombo`, `stage.js libStep`). 한 벌 추가 = 한 줄. 화면 확인 `node tools/shot.mjs combo:참격+타격`.
- 공격이 합에서 지거나 비기면 휘두르다 튕긴다(`RECOIL`). 막기·회피 주사위인데 못 막/못 피하면 준비 자세만.
- 박자: 첫 동작은 달려가는 끝자락(맞기 0.25초 전)부터 시작하고, 클립은 닿는 순간(`at`)이 맞는 순간에 오도록 중간부터 틀거나 느리게 튼다. 교환 길이는 그대로. 끝나면(건너뛰기 포함) body 는 0.
- 전용 책장 모션이 나올 막기 단계는 하지 않는다. `debug.libMoves`(종류)·`debug.libMoveIds`(동작 id). 화면 확인 `node tools/shot.mjs moves:<종류>[:lose|draw]`(동작 전부 한 장), 클립 하나는 `pose:<클립>@0.4`.

## 8. 남은 일
`docs/HANDOFF.md` 6절에 모아 둔다.

## 9. 복장 추가법 (장서복 `look`, 3D 무대)
복장 하나 = `js/core/data.js`의 `KEY_PAGES[i]`에 `look` 한 줄. 무대 코드는 고치지 않는다. 사서가 그 장서복을 입으면 전투(`setUnits`)와 도서관(`showLibrarian`)에서 바로 보인다.
**사서 = 자작 꼬마(2026-12-03, `assets/models/characters/Chibi.glb`, 만들기 `npm run assets:chibi`)**: 큰 머리 2등신 몸 하나 + 사서별 머리카락(`Hair_kyu` 투블럭·`Hair_lib2` 단발·`Hair_lib3` 옆넘김) — 모자를 쓰면 머리에 눌린 `Hair_<모양>_hat`(hair.py `hatted`, 2026-12-10: 부푼 머리가 모자를 뚫지 않게) + 옷 5벌(`Outfit_Basic/Robe/Coat/Light/Armor`) + 모자(`Hat_Wizard/Helmet`) + `Cape`. 툰 재질 + 외곽선, 키 1.4(`CHIBI_H`). 동작은 KayKit `anims.glb`를 꼬마 뼈에 옮겨 쓴다. glb 를 못 받으면 자리표시 도형. 손님(적)은 KayKit 그대로.
```js
look: { top:"Knight",                     // 옷: Mage→Robe · Knight→Armor · Rogue→Light · Barbarian→Coat (없으면 Novice = 초보 사서 앞치마)
        hand:"sword",                     // 손 물건: book(기본)·wand·staff·orb·sword·knife·axe·lantern — book·wand·staff·orb 는 마법(관통 = Spellcast_Shoot, 7-7)
        show:["Knight_Helmet","Knight_Cape"], // 모자(Mage_Hat→마법사 모자, Knight_Helmet·Barbarian_Hat→투구), *_Cape → 망토
        cloth:"#3a5a8a", body:"#5a8c88",  // 옷 주색·보조색
        props:[{name:"lantern", bone:"back", scale:0.5}] }  // 공용 소품을 뼈에 붙이기
```
- **장서복 전용 옷(2026-12-10~)**: `look.outfit:"Reading"`(Chibi.glb 의 `Outfit_Reading`)·`look.hat:"Judge"`(`Hat_Judge`, `null`=모자 없음)가 있으면 `top`·`show` 보다 먼저 쓴다. 옷은 `tools/assets/chibi/wardrobe.py` 에 장서복마다 하나, 부품 도구는 `garments.py`(말린 밑단·끝동 `band`, 둥근 판 `slab` = 주머니·깃·버클, 단추 `button`, 표면 리본 `strip`, 나팔 소매 `tube`; 가중치는 몸 메시에서 옮겨 옴 `bind`). 장서복 15벌 전부 전용 옷(`Novice`·`Reading`·`Midnight`·`Archivist`·`Judge`·`Panopticon`·`Truth`·`Social`·`Dwelling`·`Protection`·`Bid`·`Deception`·`Dispute`·`Possession`·`Nightfall`), 모자 `Hat_Judge·Night·Watch·Top·Cap`. 옛 5종 껍질(`Basic/Robe/Coat/Light/Armor`)은 `top` 만 적은 새 장서복용으로 남김. 새 장서복은 `wardrobe.py` 에 함수 하나 + `look.outfit` 한 줄. Chibi.glb 약 2MB(meshopt). 재질 역할 `shirt·sock·sole·gold·ink` 는 `characters.js ROLE`. 가까이서 확인 `node tools/shot.mjs outfit:<id> --close [--yaw 1.3]`.
- 등(`back`) 소품은 꼬마 등 한가운데에 몸 방향으로 세워 붙는다(`CHIBI_BACK`, `pos`는 무시 — 옛 KayKit 몸 기준 값). 위계와 위력 장서복의 거울은 `F.parts.mirror`.
- `props[]`: `name`(PROP_KIT), `bone`(아래 4개), 선택 `scale`(기본: head 0.35, back 0.5, 손 0.4), `pos`(키 1.9 기준 단위, 뼈 좌표계), `rot`(라디안). 모르는 소품·뼈는 경고 한 줄 뒤 건너뛴다. 모델을 못 받으면(자리표시 도형) 몸통 근처에 붙는다.

| 뼈 | 실제 뼈 | 좌표계 |
|---|---|---|
| `head` | `head` | 위 +y, 앞 +z. 기본 `pos` [0, 0.9, 0] = 머리 위 |
| `back` | `chest` | 같음. 기본 [0, 0.1, -0.34] = 등 뒤 |
| `hand.l` / `hand.r` | `handslot.l` / `handslot.r` | 무기가 뻗는 쪽 +y. 기본 [0, 0.05, 0] |

모델별 켜고 끌 수 있는 부품(`assets/models/characters/*.glb` 노드 이름):

| 모델 | 무기·방패·소지품 | 모자·망토 |
|---|---|---|
| Knight | `1H_Sword`, `1H_Sword_Offhand`, `2H_Sword`, `Badge_Shield`, `Rectangle_Shield`, `Round_Shield`, `Spike_Shield` | `Knight_Helmet`, `Knight_Cape` |
| Barbarian | `1H_Axe`, `1H_Axe_Offhand`, `2H_Axe`, `Barbarian_Round_Shield`, `Mug` | `Barbarian_Hat`, `Barbarian_Cape` |
| Mage | `1H_Wand`, `2H_Staff`, `Spellbook`, `Spellbook_open` | `Mage_Hat`, `Mage_Cape` |
| Rogue | `Knife`, `Knife_Offhand`, `1H_Crossbow`, `2H_Crossbow`, `Throwable` | `Rogue_Cape` |
| Rogue_Hooded | Rogue와 같음 | `Rogue_Cape` (두건은 머리 `Rogue_Head_Hooded`와 한 덩어리) |

몸 부품(`<모델>_Body`, `_Head`, `_ArmLeft/Right`, `_LegLeft/Right`)은 숨기지 않는다.

`PROP_KIT`(`js/stage/props.js`): scales, candles, hourglass, globe, clock, bookpile, scroll, lantern, chain, quill, mirror, watch, banner, gear, cage, orb. 새 소품은 `MAKERS`에 하나 추가한다.

예시: `{id:"…", …, look:{model:"Knight", cloth:"#3a5a8a", hide:["Knight_Helmet"], show:["Round_Shield"], props:[{name:"lantern", bone:"back"}]}}`

무대 API(도서관): `await stage.showLibrarian(libId)` — 유닛 없이 그 사서 한 명을 정면 약간 비스듬히 Idle로 세운다. 목록 패널을 피해 가로 화면(aspect ≥ 1)은 왼쪽 1/3 가운데(x=-2.6, 머리가 폭 15~30%), 세로는 가로 가운데·위쪽 25~45%에 선다(창 크기가 바뀌면 다시 맞춤). 장서복·복장을 바꾼 뒤 다시 부르면 반영된다. `await stage.cheer()` — 서 있는 사서가 Cheer 한 번 하고 Idle로.
