# 명령 모음 (CLAUDE.md 에서 옮김)

## 테스트·검사
- Playwright(`playwright-core`) + 시스템 Chrome으로 로컬 서버를 띄워 화면을 찍고 검사한다.
- 작업 중엔 `node tests/run.mjs --changed`(origin/main 이후 바뀐 파일에 맞는 테스트만, `--dry` 면 고르기만). 배포 전엔 전부.
- 화면 확인: `node tools/shot.mjs [floors|library|moon|battle|assign|aim|resolve|faces|outfit:<id>|deploy] [--size land|port|both]` → `shots/shot/*.png` 를 Read. 일회용 Playwright 스크립트를 새로 쓰지 말고 이것부터.
- 테스트: `npm install` 후 `node tests/run.mjs`(= `npm test`): core, libs, mbdata, sim, assets, stage, ui, app, library, moon, landscape, sw, overlap-check(기본 3개씩 동시 실행, 약 5분 반). 옛 화면 테스트는 `legacy/tests/`(참고용, 안 돔). 3D는 `--use-gl=swiftshader`로 그려 느리다. 골라 돌리기 `node tests/run.mjs core mbdata`. 브라우저는 `tests/lib/browser.mjs`가 찾는다(`CHROME_PATH` 우선). 자세한 건 `docs/battle.md`.
- 사서 책장 세기 검수: `npm run check:pages`(표), `npm run check:content` 가 ✗로 잡는다. 기준 `docs/battle.md` 6-1.
  `data.js`·`assets/data/` 를 Edit/Write 하면 훅(`.claude/hooks/check-content.sh`)이 `check:content` 를 바로 돌려 ✗ 가 있을 때만 알려 준다.
- 오프라인 캐시 `sw.js`(https 에서만, 로컬 확인은 `?sw=1`). build 표시가 바뀌면 모델·그림을 서버에 다시 확인(바뀐 것만 새로 받음)하므로 배포 스킬의 build 올리기를 빠뜨리지 않는다.
- 밸런스 시뮬레이션: `npm run sim`(`tools/sim/balance.mjs`), 체력표 `npm run sim:hp`(`tools/sim/hp.mjs`).
- 큐 양 플레이 기록: 큐 양이 붙여넣은 기록(설정 → [플레이 기록] → 복사)을 파일로 저장해 `npm run playlog -- <파일>`. 실제 정답률로 시뮬 비교는 `ACC=0.8 GUESTS=<id> npm run sim`.
- 겹침 검사 `tests/overlap-check.mjs`(새 UI 기준): 전투 UI끼리(주사위·체력/흐트러짐 막대·화살표·손패·[개막]·상태판·문제) 겹침은 0건이어야 하고, 하나라도 있으면 배포하지 않는다. 무대·캐릭터는 배경층이라 세지 않는다. 배포 전 844×390·390×844 스크린샷을 직접 눈으로 본다.
- 캐릭터 에셋 다시 만들기: `npm run assets:characters`(KayKit 원본을 받아 줄임).
- 3D 모델은 meshopt 압축(빌드 스크립트가 끝에 `tools/assets/pack.mjs` 를 부름, 따로 `npm run assets:pack`). 로더는 `js/stage/characters.js` 의 `newLoader()`.
- three.js 작업 참고 스킬: `.claude/skills/threejs-*`(animation·asset-pipeline·loaders·materials·lighting·shaders·postprocessing·performance, r186 기준 → 우리는 r180이라 API 확인 후 사용).

