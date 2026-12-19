# 명령 모음 (CLAUDE.md 에서 옮김)

## 테스트·검사
- Playwright(`playwright-core`) + 시스템 Chrome으로 로컬 서버를 띄워 화면을 찍고 검사한다.
- 작업 중엔 `node tests/run.mjs --changed`(origin/main 이후 바뀐 파일에 맞는 테스트만, `--dry` 면 고르기만). 배포 전엔 전부.
- 화면 확인: `node tools/shot.mjs [floors|library|moon|battle|assign|aim|resolve|faces|outfit:<id>|deploy] [--size land|port|both]` → `shots/shot/*.png` 를 Read. 일회용 Playwright 스크립트를 새로 쓰지 말고 이것부터.
- 테스트: `npm install` 후 `node tests/run.mjs`(= `npm test`): core, libs, mbdata, sim, assets, stage, ui, app, library, moon, landscape, sw, overlap-check(기본 3개씩 동시 실행, 약 5분 반). 옛 화면 테스트는 `legacy/tests/`(참고용, 안 돔). 3D는 `--use-gl=swiftshader`로 그려 느리다. 골라 돌리기 `node tests/run.mjs core mbdata`. 브라우저는 `tests/lib/browser.mjs`가 찾는다(`CHROME_PATH` 우선). 자세한 건 `docs/battle.md`.
- 사서 책장 세기 검수: `npm run check:pages`(표), `npm run check:content` 가 ✗로 잡는다. 기준 `docs/battle.md` 6-1.
  `data.js`·`assets/data/` 를 Edit/Write 하면 훅(`.claude/hooks/check-content.sh`)이 `check:content` 를 바로 돌려 ✗ 가 있을 때만 알려 준다.
- 오프라인 캐시 `sw.js`(https 에서만, 로컬 확인은 `?sw=1`). build 표시가 바뀌면 모델·그림을 서버에 다시 확인(바뀐 것만 새로 받음)하므로 배포 스킬의 build 올리기를 빠뜨리지 않는다.
- 밸런스 시뮬레이션: `npm run sim`(`tools/sim/balance.mjs`, `CSV=<경로>` 면 한 판 한 행 원자료 CSV), 체력표 `npm run sim:hp`(`tools/sim/hp.mjs`).
- 큐 양 플레이 기록: 큐 양이 붙여넣은 기록(설정 → [플레이 기록] → 복사)을 파일로 저장해 `npm run playlog -- <파일>`. 실제 정답률로 시뮬 비교는 `ACC=0.8 GUESTS=<id> npm run sim`.
- 겹침 검사 `tests/overlap-check.mjs`(새 UI 기준): 전투 UI끼리(주사위·체력/흐트러짐 막대·화살표·손패·[개막]·상태판·문제) 겹침은 0건이어야 하고, 하나라도 있으면 배포하지 않는다. 무대·캐릭터는 배경층이라 세지 않는다. 배포 전 844×390·390×844 스크린샷을 직접 눈으로 본다.
- 캐릭터 에셋 다시 만들기: `npm run assets:characters`(KayKit 원본을 받아 줄임).
- 3D 모델은 meshopt 압축(빌드 스크립트가 끝에 `tools/assets/pack.mjs` 를 부름, 따로 `npm run assets:pack`). 로더는 `js/stage/characters.js` 의 `newLoader()`.
- three.js 작업 참고 스킬: `.claude/skills/threejs-*`(animation·asset-pipeline·loaders·materials·lighting·shaders·postprocessing·performance, r186 기준 → 우리는 r180이라 API 확인 후 사용).


## Axiom Engine(MCP, CSV 처리 서버, 큐 양이 운용) — 2026-12-19 검토·재검토
- 할 수 있는 것: CSV 올리기(`upload_dataset`, 본문을 인자로)·**공개 GitHub raw 주소에서 가져오기(`import_dataset_from_url`, 25MiB까지, 대화를 안 거침)**·요약·필터·정렬·그룹 집계(count/sum/mean/min/max)·열 고르기/상수 연산·구간 읽기(`read_dataset_chunk`, 열 이름 한 번+행 배열이라 짧음)·비동기(`submit_batch`→`get_task_result`→`acknowledge_task`)·사칙연산·행렬곱. 코드 실행은 꺼져 있음.
- 필터 숨은 인자(도구 정의엔 아직 없음, 서버는 받음): `include_preview:false`(미리보기 20행 끔), `conditions:[{column,operator,value},…]`(AND 여러 조건 한 번에).
- 쓰임(2026-12-19 큐 양: Axiom Engine만 적극 검토 — 큐 양이 직접 운용하는 서버라 고칠 수 있음, 막지 않음. 다른 외부 엔진·모델 중계는 해당 없음):
  - sim 절차: `CSV=tools/sim/out/battles.csv npm run sim`(ACC·GUESTS·CFG·N 은 평소대로) → 그 파일만 커밋·작업 브랜치 push → `import_dataset_from_url`(`https://raw.githubusercontent.com/Koonyang/concept-library/<커밋 해시>/tools/sim/out/battles.csv`) → `filter_dataset`(`conditions`, `include_preview:false`) → `group_dataset`. 열: gid,lv,party,acc,result(1승 0패 -1미결),win(승=1, 평균=승률),turns,qs,hp_pct, 그 밖 막당 피해·주사위(이름은 `tools/sim/balance.mjs` CSV 머리줄). 파일은 같은 경로에 덮어쓴다(새 이름 만들지 않음).
  - 플레이 기록도 CSV 로 만들어 같은 식으로(공개 허용, 2026-12-19). `upload_dataset` 은 몇 KB 짜리만.
  - 필터는 늘 `include_preview:false`, 조건 여럿은 `conditions` 로 한 번에. 결과는 그룹 집계·`read_dataset_chunk` 로 필요한 만큼만.
  - 도구는 필요한 것만 `ToolSearch` `select:` 로 부른다. 한 줄짜리 집계는 엔진 없이 `node -e`.
  - 다 쓰면 `delete_dataset`, 비동기는 `acknowledge_task`. 플레이 기록도 공개 저장소에 올려 raw 주소로 가져와도 된다(2026-12-19 큐 양).
- 같은 일(sim 원자료 11,520행 340KB → 정답률 70% 거르기 → 사서 수별·손님별 승률) 메인 맥락 토큰: 엔진 ≈2.5천(데이터 크기와 무관, 로컬 계산과 결과 일치) · `node -e` ≈1천 · runner(Haiku) 전체 ≈7.7만(메인엔 ≈0.6천). 개선 전 엔진은 같은 데이터에 ≈20만(본문을 대화로 올려야 했음).
- 남은 개선 바람: 도구 정의(inputSchema·설명)에 새 인자 반영, 그룹 결과도 `read_dataset_chunk` 처럼 열+행 배열(+소수 자리 반올림). 결과 파일(`data/output`)은 서버가 90일 뒤 자동 삭제하므로 따로 치우지 않는다.
