# 개념의 서고 — 인수인계 (총괄)

이 대화를 본 적 없는 사람이 저장소만 보고 이어서 개발할 수 있게 쓴 문서다.
규칙 요약은 `CLAUDE.md`, 큐 양이 정한 규칙 전체는 `docs/decisions.md`.

## 1. 프로젝트 개요
- 사용자: 큐 양(대학 신입생, 한국어로 편하게 말함). 인강 노트에서 약한 개념을 뽑아 게임 속 "손님"으로 만들고,
  퀴즈를 풀며 싸워서 복습한다. 모델은 Library of Ruina(접대 층, 손님, 책장, 합, 책 소각, 감정 단계, 빛).
- 지금까지는 봇 4명이 나눠 만들었다: 도서관 총괄(조율·결정 정리), UI/UX 담당, 전투/시스템 담당, 학습내용 담당.
  앞으로는 Claude Code가 이어서 개발한다.
- 정적 사이트. 빌드·번들러·패키지 없음. GitHub Pages가 `main` 브랜치 루트(`/`)를 그대로 올린다.

## 2. 파일 지도

> **2026-11-18 새 UI:** 아래 표·묶음 설명은 옛 구조다. 지금 구조·화면·무대 API·역할은 `docs/ui.md`를 먼저 읽는다.
> 규칙 이름(`FLOORS`, `WEAK_POINTS`, `mbCreate` …)은 `js/core/`에 그대로 있다. 옛 화면 함수는 `legacy/`에만 있다.

`index.html` 안의 주요 묶음(이름으로 검색할 것):
- 데이터: `FLOORS`(층 5개: crime, memory, cognition, criminal-law, ai — 2026-12-19 인공지능의 층), `WEAK_POINTS`(손님 30명, 문제 `questions`),
  `KEY_QUESTIONS`(핵심 문제), `COMBAT_PAGES`(책장 33장), `KEY_PAGES`(핵심 책장 = 장서복 7개), `EGO_GIFTS`(33개), `COSMETIC_ITEMS`.
- 수치: `COMBAT`(1:1 수치, 주사위 비율 `COMBAT.pct`, 흐트러짐 배율 `correctStagger`/`keyCorrectStagger`), `MB`(다대다, `MB.ENEMY_MAX=3`, `MB.HP`, `MB.WRONG`; 2026-11-19부터 `SCALE_ENEMY` 없음),
  `ENEMY_STATS`, `DECK_MIN=6`/`DECK_MAX=20`, `DECK_MAX_COPIES=2`, `HAND_MAX=8`, `PARTY_MAX=3`, `LIB_UNLOCK_AT=[0,5,10]`.
- 주사위 변동: `pctEnd`, `pctRange`. 1:1 엔진: `resolveScene`. 다대다 엔진: `mbCreate`, `mbStartScene`, `mbAssign`/`mbUnassign`,
  `mbAnswer`, `mbResolve`, `mbRunResolve`, `mbQuestionCount`, `mbEnemyCap`, `mbCardInfo`. 화면: `renderMulti`.
- 적 그림: `ENEMY_BODY`(손님 적 key → human/machine/puppet), `MB_ARCH_FORM`, `enemyBody`, `GXN_BODY`/`GXN_FORM`/`GXN_EXPR`, `mbEnemyFigure`.
- 책 표지: `bookCoverIndex(guest)`(guest.book 1~35, 없으면 id 해시), `bookCoverSrc`, `bookArt`.
- 저장: `SAVE_KEY="concept-library-game-v1"`, `defaultSave`, `loadSave`, `persist`, `migrateAcq`, `migrateLibrarians`, `sanitizeLibrarians`. 지금 `saveV=2`.
- 화면: `showScene`, `transit`, `renderTitle`, `renderLobby`, `renderBattle`, `renderShelf`, `renderDeckEditor`, `openResult`, `botNav`, `setDrawer`, `syncSettingsBookmark`.
- 달의 계시: `const Moon=(()=>{…})()`.
- 디버그·테스트 핸들: `window.__studyGame`(`battleApi`, `engine`, `data`, `acq`, `gifts`, `libs`, `moon`, `setScene` …).

## 3. 게임 흐름
- 기본 화면 3개(왼쪽 위 책갈피 서랍 `.botnav`): **[접대]**(`lobby`), **[도서관]**(`shelf`: 책·덱 편성·사서/장서복·기프트), **[계시]**(`moon`).
  오른쪽 위 **[설정]** 책갈피(`#set-bm`, BGM/효과음)는 이 기본 화면에만 보인다.
- **접대:** 층을 고르고 손님을 골라 전투. 이긴 손님은 책이 되고(`conqueredIds`), 다시 싸우면 **회상**(`isRecall`)이다.
  책은 소각해서 그 손님의 책장·핵심 책장·기프트를 얻는다(`burnBookOnce`, `BOOK_POOLS`). 다 모은 책은 목록·개수에서 빠진다.
- **전투(다대다가 기본):** 사서 최대 3명(`PARTY_MAX`) 대 적 최대 3명(`MB.ENEMY_MAX`). 한 막(scene)마다:
  속도 주사위 → 문제 1개 → 정답/오답에 따라 주사위 범위 변동 → 손패에서 책장을 주사위에 끼우고 상대 주사위로 끌어다 놓기(합 짝은 가운데 바닥 더미, [전황] 수정구슬로 전체 순서) → [개막] → 합 연출.
  `?multi=0` 또는 `save.multiBattle===false`면 예전 1:1 전투(`multiEnabled()`; `?multi=1`은 저장값보다 우선).
- **성장:** 사서 레벨·경험치는 없다(저장 v2에서 삭제). 성장은 책장, 핵심 책장(=장서복), E.G.O 기프트로만.
  핵심 책장 5개마다 사서가 한 명 늘어난다(`LIB_UNLOCK_AT=[0,5,10]`, 사서 `kyu`, `lib2`, `lib3`). 전투마다 체력은 가득 찬 채 시작.
- **달의 계시:** 하루 한 번 영단어 퀴즈(`MOON_PER_DAY`). 끝나면 `save.moon={date,reveal,replay,used:false}`가 생기고,
  그날 첫 접대에 보너스가 적용되면서 `used=true`가 된다.

## 4. 담당 문서 나눔
- [`docs/battle.md`](battle.md)(전투/시스템): 엔진 구조, `battleApi`, `ev`/`steps` 필드, 다대다·1:1 수치와 배율, 퍼센트 주사위, 저장 형식·버전·이전 저장 처리, 시뮬레이션, 테스트 실행.
- [`docs/ui.md`](ui.md)(UI/UX·3D 무대): 새 화면 구조, 무대 API(`createStage`·`play`·`registerFx`), 전투 화면 조작, 겹침 검사, 테스트, 역할 나눔. 옛 UI 설명은 `legacy/ui-old.md`.
- [`docs/content.md`](content.md)(학습내용): 손님 데이터 형식, 문제·핵심 문제·단어, `ENEMY_BODY`, `guest.book`, 새 손님 추가 순서.
- [`docs/decisions.md`](decisions.md)(총괄): 큐 양이 정한 규칙. 다른 문서와 어긋나면 **decisions.md가 우선**이고, 어긋난 문서를 고친다.

## 5. 현재 상태 (마지막 배포 기준)
**2026-12-25 파일 나누기:** `stage.js`·`js/ui/battle.js` 도 역할별 파일로(지도는 `docs/ui.md` 2절). **자동 검사:** 작업 브랜치에 올리면 GitHub 가 테스트를 나눠 돌린다(`.github/workflows/check.yml`). **성장 시뮬:** `npm run sim:career`.
**2026-12-25 효과 한 곳:** 책장 효과·상태는 `js/core/effects.js`, 적 기믹은 `js/core/gimmick.js` 의 표 한 칸이면 엔진·글·세기·시뮬 AI·검사가 따라온다. 전투 엔진도 역할별 파일로 나눔. 동작이 그대로인지는 `npm run golden`.
**2026-12-25 개념 지도:** 모든 문제에 세부 개념(123개)·먼저 알 것·헷갈리는 짝(`js/core/concepts.js`, 데이터는 손님 파일 `concepts`). 복습 접대가 최근 틀린 문제의 형제 문제를 함께 내고, 도서관 [개념] 탭·손님 정보에 보인다. 종장 총복습 문제도 여기서 뽑는다(`conceptList`).
**2026-12-23 바탕 작업(한 번 해 두고 계속 쓰는 것):** 손님은 파일 하나(`js/core/guests/<id>.js`) · 문제별 기억과 복습 접대(`review.js`) · 적 기믹 부품과 분신(`gimmick.js`, 아직 쓰는 손님 없음) ·
책장 연출 조립 세트(`compose.js`, 아직 쓰는 책장 없음) · 똑똑한 시뮬 AI(`tools/sim/ai.js`) · 화면 비교(`npm run visual`). 쓰는 법은 각 파일 머리말과 `docs/battle.md` 2절·`docs/ui.md` 7-5b·`docs/tools.md`.
열린 결정: 똑똑한 AI 기준으로는 기준보다 쉬움(정답률 70% 승률 96%) — 수치를 조일지 큐 양이 정한다.

최근 배포(`git log origin/main`):
- `zi` 다대다 배치: 캐릭터는 가운데 높이, 아군 왼쪽 끝·적 오른쪽 끝, 가운데 비움, 바닥 원판은 발 아래.
- `zj` 다대다 밸런스(판 길이 보정 규칙 없음), 문제 순서(전부 한 번 → 틀린 것 먼저), 오답 벌점(오답 막 사서 체력 피해 ×1.7, 흐트러짐 ×2),
  사서 레벨 삭제(다대다 사서 157/39, 1:1 100/26 고정), 합 단계 필드 `s.aDie`/`s.bDie`/`s.aResult`/`s.bResult`/`s.blocked`/`s.recovered`.
- `zk` 결과 화면 한 화면 맞춤(844×390), 기프트는 받은 사서만, 대상 선 강조(말풍선이 열린 주사위의 선을 흰 실선으로 맨 위에).
- `zl` 합 클로즈업에서 양쪽 책장 카드 대결(승/패/무승부/방어/회피, "피해 0", "흐트러짐 +N", "N 막음", "재사용", "일방 공격"). 합 1.0초, 최대 1.6초.
- `zm`(최신, `77299d6`) 다대다 숫자 크기: 사서 쪽 ×20 배율 제거. 사서 체력은 `MB.HP.allyHp`(157) × 문제 수 배율
  (`mbQuestionCount/qRef(7)`, 0.85~2로 제한) + 기프트·장서복, 흐트러짐 `allySt`(39). 적은 `MB.SCALE_ENEMY={1:20,2:10,3:7}`(사서 수별)로
  체력·흐트러짐과 적이 받는 피해만 키워 적 하나가 대략 100~300(`mbEnemyScale`, `battleApi.enemyScale(n)`). 적이 주는 피해는 ×1.
- 같은 시기 문서·데이터: `docs/ui.md`, `docs/content.md` 추가, `ab02d81`에서 달의 계시 화면이 단어 형식 `{id, en, ko, pos}`의 `en`/`ko`를 직접 읽게 함. (계시가 빈 화면이었던 적은 없다: `assets/data/moon-words.js` 끝에서 `w`/`m` 별칭을 채운다.)

`zm` 시뮬레이션(전투/시스템 담당 보고; 정답률 70%, 손님마다 200판, 막 수는 중앙값; 사서 혼자 / 셋):
- 명예훼손(문제 14개): 18막 71% / 15막 71%
- 베카리아(7개): 8막 87% / 6막 74%
- 뽀모도로(6개): 6막 95% / 5막 93%
- 전체 승률 혼자 81%, 셋 85%(`zj`는 80% / 84%). 정답률 30%면 혼자 32%, 셋+기프트 24%(목표 35% 이하).
- 막 수가 문제 수의 0.8~1.2배 안에 드는 판은 32~43%.

수치: **2026-12-09 Ruina 정렬**로 아래 2026-11-19 수치도 옛것이다(`docs/battle.md` 2절). 그 전: **2026-11-19 재조정**으로 위 `zm` 수치는 옛것이다. 피해량 = 주사위 값(숨은 배율 없음), 적 하나 3~4방, 사서 100/24(혼자 기준, 사서 수 배율 `MB.HP.allyParty`). 공식과 시뮬 결과는 `docs/battle.md` 2·6절.
- 1:1 사서는 100/26 그대로.

## 6. 남은 일
0. **본편 1부 2단계(2027-04-01 전, 늦어도 3월 중순):** 서장~6장은 들어감(2026-12-22). 종장·특별 접대·맺음이 아직 없다 → `docs/superpowers/plans/2026-12-22-story-part1.md` 2단계. 안 넣으면 6장에서 끊긴다.
1. **Ruina 정렬 재설계 뒤처리**(재설계는 2026-12-09 끝남, 수치 `docs/battle.md` 2·6절, 설계서 `docs/superpowers/specs/2026-12-09-ruina-alignment-design.md`):
   나머지 9벌 장서복도 덱 틀 효과로 바꿀지, 시뮬 AI가 장서복 효과를 의식하게. 사서 1명은 정답률 100%여도 승률 13%(그냥 어렵다). 빛 카드 5장(`glance` 등)은 기본 덱에 안 넣음.
   기각: 빛 당겨 쓰기, 원호방어, 일방 공격 연출 묶기, 사서 스펙 단순 너프, A안(적 주사위 적게·크게). 손님별 `ENEMY_STATS` 덮어쓰기는 꼭 필요할 때만.
2. **판 길이 맞춤:** 막 수가 문제 수의 0.8~1.2배인 판은 약 32~43%(`zm`, 대부분 ±1막). 보정 규칙은 큐 양이 뺐으니 체력·피해 수치로만 맞춘다.
3. **각인(2026-12-24):** 정화한 손님의 책 6권을 꽂아 접대 중 두 번 고르는 힘. `js/core/imprint.js`, 새 손님마다 카드 하나(보스 제외). `docs/battle.md` 각인 절.
3. **기믹 부품:** 새 적 기믹은 `gimmick.rules`(`js/core/gimmick.js`)로 조립, 분신·소환도 여기(살아 있는 적 4명까지). `guest.enemyMax`(최대 5)·`manyEnemies`는 처음부터 많은 무리용(`mbEnemyCap`).
4. **기믹 고르기:** 추천 기믹 10개 중 큐 양이 아직 안 고름. 새 손님마다 `/add-lecture` 0단계에서 `docs/gimmicks.md` 후보를 묻는다.
5. **열린 질문:** 달의 계시 라운드를 끝내지 않으면 그날 계시를 "쓴" 것으로 칠지(지금은 끝내야 `save.moon` 생김). 큐 양에게 물을 것.
6. 새 손님은 `docs/content.md` 순서. 유틸·퀴즈 기믹 책장은 새 강의에만, 기존 책장은 안 바꿈.
7. 적 모델 `enemies[].model`(괴물·동물·로봇·유령·슬라임·해골·꼭두각시, `docs/ui.md` 7-1절)은 아직 쓰는 손님 없음.

들어간 손님 기록(자세한 건 `docs/content.md`): 보스 `business-boss`(업무방해죄 3파트 책 → 전설 책장 2·장서복 1, 2026-12-02) /
`property-theft`(문제 30, `enemyHpMul:0.55`, 헷갈림 쌍 기믹, 12-06) / `theft-intent`(문제 33, `enemyHpMul:0.5`, 밤 막 기믹, 12-09) /
`aggravated-theft`(문제 17, 합동 기믹, 12-11) / `robbery`(문제 15, 적 책장 깔기→거두기, 12-11) / 보스 `theft-boss`(절도죄 3파트 → 전설 책장 1, 합동, 12-11) / `quasi-robbery`(준강도·강도살인치사·강도강간·상습강도, 문제 17, 체포 면탈 기믹, 12-16) / 보스 `robbery-boss`(강도죄 2파트, 문제 20, 홀로 선 적 solo:3, 전설 [경계] 핏빛 정원, 12-21).
인공지능의 층: `what-is-ai`(1강, 문제 14, 헷갈림 쌍, 12-19) / `ml-vs-dl`(2강 머신러닝 vs 딥러닝, 문제 15, 데이터 굶주림, 12-21) / `data-learning`(3강 데이터와 학습, 문제 16, 통째로 외우기, 12-22) / `learning-types`(4강 지도·비지도·강화학습, 문제 16, 간식, 12-22) / `neural-network`(5강 신경망 기초, 문제 17, 약한 신호 자르기, 12-23) / `loss-gradient`(6강 손실함수와 경사하강법, 문제 19, 알맞은 보폭 = 기믹 부품 `rules` 첫 사용, 12-24).

## 7. 작업 방식 팁
- 큐 양은 결과를 라이브 사이트에서 휴대폰 가로로 확인한다. 배포 후 "무엇을 새로고침해서 무엇을 보면 되는지" 짧게 알려 준다.
- 바뀐 점은 사용자 말로 짧게. 큐 양이 정한 규칙은 임의로 바꾸지 말고, 새 결정은 `docs/decisions.md`에 한 줄로 남긴다.

## 8. 문서끼리 어긋난 곳 (총괄 확인)
- 겹침 기준(총괄 결정): 전투 UI끼리 겹침 0건은 배포 조건이다. `fighter-front-ui`(캐릭터 대 앞쪽 UI)는 참고용이라 `tests/overlap-check.mjs`가 개수만 출력하고 실패로 치지 않는다.
- 봇 공용 컴퓨터의 로컬 설정 `.git/info/exclude`가 `*.mjs`를 무시했었다. 새로 clone한 저장소에는 해당 없지만, 그런 환경이면 `git add -f`가 필요하다.
- 참고(어긋남 아님): "캐릭터 크기 그대로"는 `zi`에서 캐릭터를 키우지 않았다는 뜻이다. 깊이 원근(`sc = 0.8 + 0.2×t`, 뒷줄 최대 20% 작게, `br:1`로 어둡게 하지 않음)은 의도된 것이고 `docs/ui.md`(`ec9fa93`)와 맞다.
