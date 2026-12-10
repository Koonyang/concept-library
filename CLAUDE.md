# 개념의 서고 (concept-library)

Library of Ruina에서 영감을 받은 **공부용 웹 게임**이다. 사용자(큐 양, 대학 신입생)가 인강에서 약한 개념을
"손님(guest)"으로 만들고, 사서(플레이어)가 퀴즈를 맞히며 주사위 합으로 싸워 손님을 책으로 만든다.
빌드 도구 없는 정적 사이트. 배포는 GitHub Pages(`main` 브랜치 루트).

**2026-11-18 새 UI: 로우폴리 3D 전투 무대.** 옛 화면은 `legacy/`에 보관(게임은 안 읽음). 세 층으로 나뉜다:
`js/core/`(규칙·데이터·엔진·저장, 전역 `Game`, 화면 없음) / `js/stage/`(three.js 무대, 규칙 모름) / `js/ui/`(DOM 화면, `Game`과 무대를 부름).
화면·무대 설명은 `docs/ui.md`, 역할 나눔(전투·학습내용·3D 무대·UI)은 `docs/ui.md` 7절.
- `js/core/data.js` 층·손님·문제·책장·핵심 책장·기프트·수치 / `engine.js` 1:1 엔진·채점·책 표지 경로 / `save.js` 저장·책·덱 /
  `battle.js` 다대다 엔진 / `moon.js` 달의 계시 규칙(`MoonCore`) / `api.js` `Game`·`__studyGame`. 일반 `<script>` 순서대로 싣는다(전역 공유).

- 저장소: https://github.com/Koonyang/concept-library
- 라이브: https://koonyang.github.io/concept-library/

## 꼭 지킬 규칙 (큐 양이 정함, 전체 목록은 docs/decisions.md)
1. **빠른 템포, 막는 팝업 금지.** 확인창·모달 대신 화면 안에서 바로 바뀌게. 연출은 탭=빨리 감기, 길게 누르기=건너뛰기.
2. **가로 전용.** 기준 844×390. 세로(390×844)는 맞추지 않고 확인도 안 한다. "가로로 돌려 주세요" 안내도 두지 않는다(2026-12-04, 큐 양 혼자 씀). 옛 세로 코드는 지우지 않고 그대로 둔다.
3. **미니멀하지만 싸구려처럼 보이지 않는 UI.** 세리프/궁서체 금지, 모던 산세리프(Pretendard·Space Grotesk).
4. **전투 정보 UI끼리 겹치면 안 된다**(주사위, 체력·흐트러짐 막대, 대상 화살표, 손패, [개막] 버튼, 상태판).
   무대·캐릭터는 배경층이라 화면 맨 아래까지 깔리고 UI 뒤로 가도 된다. 캐릭터 크기는 키우지 말고 여백으로 정리한다.
5. 새 에셋(그림·소리 등)은 출처·라이선스를 `CREDITS.md`, `LICENSES.md`에 적는다.
6. **이펙트·연출은 그림이 아니라 연출로 만든다**(2026-12-10). 만들기 전에 먼저 정한다:
   ① 어떻게 나타나고 사라지나(디졸브·페이드·조여듦 등, 한 프레임 번쩍 금지) ② 무엇을 어떤 방법으로 표현하나(예: 상대 몸 크기로 나타나 조여들며 상대 동작 정지 = 자물쇠로 잠금)
   ③ 단계가 여럿(주사위 여러 개)이면 단계마다 다른 역할로 쌓이고 마지막에 맺음(같은 이펙트 반복 금지) ④ 크기는 상대 몸 기준, 화면을 덮지 않게 ⑤ 쓰는 쪽 모션도 같이 설계.
   모델은 Blender(`bpy`)로 디테일 있게(예: `tools/assets/blender/legend-seal.py`). 확인은 순간별 스크린샷 여러 장(예: `node tools/shot.mjs legend`)으로 흐름을 본다. 예시 구현 `js/stage/legend.js`.
7. 큐 양이 정한 규칙을 바꿀 때는 먼저 물어본다. docs/decisions.md에 없는 새 결정은 그 파일에 한 줄로 추가한다.
- 게임 조작·규칙 안내 글(힌트·부제·규칙 설명)을 넣거나 고칠 때만 docs/decisions.md 전반의 "설명문 금지" 두 줄을 읽는다. 그 밖의 작업에선 꺼내지 않는다.

## 실행
```
python3 -m http.server 8000   # 저장소 루트에서. 그다음 http://localhost:8000/
```
- 옛 게임은 http://localhost:8000/legacy/ 에서 그대로 볼 수 있다.
- 전투는 다대다(`Game.battle`). 1:1 엔진(`resolveScene`)은 코어에 남아 있지만 화면은 없다.
- 저장: `localStorage["concept-library-game-v1"]`(`SAVE_KEY`). 콘솔 디버그 핸들: `window.__studyGame`
  (`battleApi`, `engine`, `data`, `gifts`, `libs`, `moon` …).

## 테스트
- Playwright(`playwright-core`) + 시스템 Chrome으로 로컬 서버를 띄워 화면을 찍고 검사한다.
- 작업 중엔 `node tests/run.mjs --changed`(origin/main 이후 바뀐 파일에 맞는 테스트만, `--dry` 면 고르기만). 배포 전엔 전부.
- 화면 확인: `node tools/shot.mjs [floors|library|moon|battle|assign|aim|resolve|faces|outfit:<id>|deploy] [--size land|port|both]` → `shots/shot/*.png` 를 Read. 일회용 Playwright 스크립트를 새로 쓰지 말고 이것부터.
- 테스트: `npm install` 후 `node tests/run.mjs`(= `npm test`): core, libs, mbdata, sim, assets, stage, ui, app, library, moon, landscape, sw, overlap-check(기본 3개씩 동시 실행, 약 5분 반). 옛 화면 테스트는 `legacy/tests/`(참고용, 안 돔). 3D는 `--use-gl=swiftshader`로 그려 느리다. 골라 돌리기 `node tests/run.mjs core mbdata`. 브라우저는 `tests/lib/browser.mjs`가 찾는다(`CHROME_PATH` 우선). 자세한 건 `docs/battle.md`.
- 사서 책장 세기 검수: `npm run check:pages`(표), `npm run check:content` 가 ✗로 잡는다. 기준 `docs/battle.md` 6-1.
  `data.js`·`assets/data/` 를 Edit/Write 하면 훅(`.claude/hooks/check-content.sh`)이 `check:content` 를 바로 돌려 ✗ 가 있을 때만 알려 준다.
- 오프라인 캐시 `sw.js`(https 에서만, 로컬 확인은 `?sw=1`). build 표시가 바뀌면 모델·그림을 새로 받으므로 배포 스킬의 build 올리기를 빠뜨리지 않는다.
- 밸런스 시뮬레이션: `npm run sim`(`tools/sim/balance.mjs`), 체력표 `npm run sim:hp`(`tools/sim/hp.mjs`).
- 큐 양 플레이 기록: 큐 양이 붙여넣은 기록(설정 → [플레이 기록] → 복사)을 파일로 저장해 `npm run playlog -- <파일>`. 실제 정답률로 시뮬 비교는 `ACC=0.8 GUESTS=<id> npm run sim`.
- 겹침 검사 `tests/overlap-check.mjs`(새 UI 기준): 전투 UI끼리(주사위·체력/흐트러짐 막대·화살표·손패·[개막]·상태판·문제) 겹침은 0건이어야 하고, 하나라도 있으면 배포하지 않는다. 무대·캐릭터는 배경층이라 세지 않는다. 배포 전 844×390·390×844 스크린샷을 직접 눈으로 본다.
- 캐릭터 에셋 다시 만들기: `npm run assets:characters`(KayKit 원본을 받아 줄임).
- 3D 모델은 meshopt 압축(빌드 스크립트가 끝에 `tools/assets/pack.mjs` 를 부름, 따로 `npm run assets:pack`). 로더는 `js/stage/characters.js` 의 `newLoader()`.
- three.js 작업 참고 스킬: `.claude/skills/threejs-*`(animation·asset-pipeline·loaders·materials·lighting·shaders·postprocessing·performance, r186 기준 → 우리는 r180이라 API 확인 후 사용).

## 큰 파일 읽기 (토큰 아끼기, 퀄리티는 그대로)
`js/core/data.js`(147KB)·`js/stage/stage.js`·`js/core/battle.js`·`js/ui/battle.js`·`js/stage/characters.js`·`js/stage/fx.js`·`js/core/engine.js`, `docs/*.md` 중 큰 것은 처음부터 통째로 읽지 않는다.
1. 먼저 목차: `node tools/outline.mjs <파일> [--ids]`(선언·구역·함수와 줄 범위, md 는 제목. `--ids` 는 data.js 손님·책장 id).
2. 고칠 곳은 **함수·구역·데이터 항목 하나를 통째로** 읽는다(몇 줄만 떼어 읽지 않는다).
3. 고치기 전에 그 id·함수·필드 이름을 저장소 전체에서 grep 해 쓰는 곳을 모두 확인한다.
4. 새 손님·책장·기프트를 만들 땐 비슷한 기존 항목 1~2개를 예시로 통째로 읽고 형식·수치를 맞춘다. 수치 비교는 `check:pages`·`sim` 으로.
5. `docs/decisions.md` 는 작업과 관련된 주제 절을 통째로 읽는다(규칙을 바꾸거나 UI를 손볼 땐 전반·해당 절 모두).
6. 통째로 읽는 경우: 파일 구조 자체를 바꿀 때, 목차로 위치를 못 찾을 때. 한 번 읽은 파일은 같은 대화에서 다시 읽지 않는다(바뀐 부분만).

## 일 나누기 (토큰 아끼기)
판단이 필요 없는 단순 반복 작업은 직접 하지 말고 Haiku 일꾼 **`runner`**(`.claude/agents/runner.md`)에게 맡긴다(Agent 도구, `subagent_type: "runner"`).
- 맡길 것: 긴 테스트·검사·시뮬 돌리고 요약 받기(`tests/run.mjs`, `check:content`, `check:pages`, `overlap-check`, `sim`), 정확히 정해 준 기계적 수정(여러 파일의 같은 문자열 바꾸기, 형식이 정해진 데이터 줄 채우기), 파일·위치 찾기.
- 맡기지 말 것: 설계·밸런스·문제 내용·UI 판단, 버그 원인 찾기, 스크린샷 눈으로 검수, 커밋·배포·검수함. 한두 번 명령으로 끝나는 일(맡기는 비용이 더 큼).
- 지시는 그대로 따라 할 수 있게 구체적으로(파일·명령·바꿀 문자열). 결과는 믿되 실패·"멈춤" 보고는 직접 확인한다.

## 배포
**자동 배포(2026-12-04 큐 양):** 작업이 끝나고 전체 테스트 통과·겹침 0건이면 묻지 않고 바로 배포한다. 큐 양이 "배포하지 마"·"보류"라고 하면 작업 브랜치에만 둔다. 고칠 때마다 올리는 실시간 반영은 하지 않는다(작업 단위로).
스킬 **`/deploy`**(`.claude/skills/deploy/SKILL.md`)를 따른다: 전체 테스트·겹침 0건 → `node tools/shot.mjs deploy` 스크린샷 보기 →
`node tools/deploy/next-build.mjs --write`(index.html build 표시를 서울 날짜 기준 다음 글자로) → main 에 합쳐 push → 검수함 갱신.
- 커밋 메시지는 한국어, 사용자 입장에서 바뀐 점, 끝에 `[library-…]`. 문서만 바꿀 때는 표시를 올리지 않는다.
- **검수함**(큐 양이 대화를 자주 지워서 꼭 한다): https://claude.ai/artifact/9sgvnqxxCFKEZ6g48XKBHs 의 db(`ArtifactData`).
  작업 브랜치에 올린 변경은 `updates/<id>`={…, build:"작업 브랜치", live:false} 로 먼저 적어 두고, 배포 때 라이브 문서로 옮긴다. 형식은 스킬에.

## 문서
- `docs/HANDOFF.md` — 전체 개요, 파일 지도, 게임 흐름, 현재 상태, 남은 일 (먼저 읽기)
- `docs/decisions.md` — 큐 양이 정한 규칙 전부 (주제별, 날짜)
- [`docs/battle.md`](docs/battle.md) — 전투 엔진·수치·저장 형식·시뮬레이션 (전투/시스템)
- `docs/ui.md` — 새 UI·3D 무대·전투 화면·테스트·역할 (UI/UX·3D 무대)
- `docs/superpowers/` — 이번 새 UI 설계(specs)와 작업 계획(plans)
- `legacy/README.md` — 보관한 옛 화면·에셋·테스트
- `docs/content.md` — 손님·문제·단어 데이터 자세한 설명 (학습내용)
- `docs/lore.md` — 손님 이야기 세계관·형식(`assets/data/lore.js`). 큐 양은 인게임에서만 읽는다: 내용을 보고에 옮기지 않는다
- `docs/gimmicks.md` — 다른 TCG·턴제 게임 기믹 자료집 + 새 책장·적 무리 기믹 고르는 절차·사용 기록 (새 손님 만들 때)
- `docs/design-space.md` — 기믹을 생각하는 법: 요소 엮기(엮임 문법·입출력 꼬리표), 없던 종류 열기(발명 연산자·사례집), 연습 후보 (기믹 회의·새 손님 후보 뽑을 때)
- 새 강의 넣기: 스킬 `/add-lecture`(`.claude/skills/add-lecture/SKILL.md`) + 빠른 검사 `npm run check:content [손님id]`
