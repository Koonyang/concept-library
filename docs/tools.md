# 명령 모음 (CLAUDE.md 에서 옮김)

## 테스트·검사
- Playwright(`playwright-core`) + 시스템 Chrome으로 로컬 서버를 띄워 화면을 찍고 검사한다.
- 작업 중엔 `node tests/run.mjs --changed`(origin/main 이후 바뀐 파일에 맞는 테스트만, `--dry` 면 고르기만). 배포 전엔 전부.
- 화면 확인: `node tools/shot.mjs [floors|library|moon|battle|assign|aim|resolve|faces|outfit:<id>|deploy] [--size land|port|both]` → `shots/shot/*.png` 를 Read. 일회용 Playwright 스크립트를 새로 쓰지 말고 이것부터.
- 테스트: `npm install` 후 `node tests/run.mjs`(= `npm test`): core, libs, mbdata, sim, assets, stage, stage-fx, ui, app, library, moon, landscape, sw, overlap-check(기본 3개씩 동시 실행, 약 5분). 옛 화면 테스트는 `legacy/tests/`(참고용, 안 돔). 3D는 `--use-gl=swiftshader`로 그려 느리다. 골라 돌리기 `node tests/run.mjs core mbdata`. 브라우저는 `tests/lib/browser.mjs`가 찾는다(`CHROME_PATH` 우선). 자세한 건 `docs/battle.md`.
- 새 손님 요약본: `docs/guest-kit.md`(만드는 법) + `node tools/content/kit.mjs`(부품·빈 번호·최근 손님 표, `lore <사서>` 최근 이야기 한 편, `counts` 시험 개수 맞출 줄, `--stamp` 원본과 맞췄다는 표시).
- 사서 책장 세기 검수: `npm run check:pages`(표), `npm run check:content` 가 ✗로 잡는다. 기준 `docs/battle.md` 6-1.
  `data.js`·`js/core/guests/`·`assets/data/` 를 Edit/Write 하면 훅(`.claude/hooks/check-content.sh`)이 `check:content` 를 바로 돌려 ✗ 가 있을 때만 알려 준다.
- 오프라인 캐시 `sw.js`(https 에서만, 로컬 확인은 `?sw=1`). build 표시가 바뀌면 모델·그림을 서버에 다시 확인(바뀐 것만 새로 받음)하므로 배포 스킬의 build 올리기를 빠뜨리지 않는다.
- 코드 미리 받기 목록: `index.html` 의 `<!-- preload -->` 사이는 `node tools/deploy/preload.mjs --write` 가 만든다(`next-build.mjs --write` 도 부름). 모듈을 새로 만들거나 지웠으면 다시 돌린다. 어긋나면 `tests/save.test.mjs` 가 실패.
- 성장 전체 시뮬: `npm run sim:career`(첫 손님부터 끝까지 가는 가상 플레이, 정답률 50·70·85%). `GUESTS=50` 이면 시험용 손님으로 50명까지. 읽는 법은 파일 머리말.
- GitHub 자동 검사: 작업 브랜치에 코드가 올라가면 저절로. 결과 `gh api 'repos/koonyang/concept-library/commits/<커밋>/check-runs' --jq '.check_runs[]|[.name,.status,.conclusion]|@csv'`.
- 엔진 고치기 전후 비교: `npm run golden save` → 고침 → `npm run golden check`(7초, 동작이 그대로여야 하는 정리 작업용).
- 밸런스 시뮬레이션: `npm run sim`(`tools/sim/balance.mjs`, `CSV=<경로>` 면 한 판 한 행 원자료 CSV), 체력표 `npm run sim:hp`(`tools/sim/hp.mjs`). 기본 AI 는 똑똑한 AI(`tools/sim/ai.js`), 옛 수치와 견주려면 `AI=basic`, 나란히는 `AI=both`. 새 상태를 넣으면 `ai.js` 의 `W` 에 값을 넣어야 돈다.
- 묶음(아키타입) 덱 시험: `npm run sim:deck -- red-underline,lifted-moment`(약 20초. 씨앗 책장 → 관련 지도로 사서 셋의 덱, 비용·공격 비율·세기가 비슷한 안 이어진 덱 둘과 승률·막 수 비교. `DRY=1` 덱만, `OUTFITS`·`ACC`·`GUESTS`·`N`). "씨앗과 이어진 책장 n/24" 가 낮으면 그 묶음은 아직 책장이 모자란 것. 첫 결과(2027-01-02, 정답률 0.7, 1050판씩): 출혈 98.9%·5.1막 / 견줄 덱 96.4%·6.4막, 99.1%·5.5막. 폭주(7/24) 95.5%·7.5막 / 92.8%·8.2막, 94.4%·8.5막. 승률이 높은 쪽에 몰려 있으니 막 수·남은 체력도 본다.
- 내 공부로 하기 손님의 세기: `npm run sim:own`(약 30초, 소주제 수 `TOPICS=1~3`). 난이도마다 기존 손님 평균과 견줘 벗어나면 종료 코드 1 → `js/core/own/build.js` 의 `OWN_KIT` 을 고친다.
- 화면 비교: `npm run visual`(주요 화면을 `tests/visual/` 기준 사진과 비교, 달라진 화면만 `shots/visual/diff.png`). 일부러 바꾼 화면은 diff 를 본 뒤 `npm run visual -- --update <화면…>`. 새 화면은 `tools/shot.mjs` 에 장면을 넣고 `tools/visual.mjs` `SCENES` 에 이름 추가.
- 책장 연출 조립 확인: `node tools/shot.mjs compose:<책장 id>`(12 순간 한 장).
- 적 모델 만들면서 보기: `node tools/assets/sheet.mjs <id …> [--out 이름]` → `shots/shot/sheet-<이름>.png`(앞·비스듬·옆 + 동작 7순간). 무대 순간: `shot.mjs aura`·`unravel[:ally]`·`levelup[:단계[:neg]]`·`moves:<종류>`. 셋 넘게 한꺼번에 띄우면 브라우저가 멈춘다(4코어).
- 큐 양 플레이 기록: 큐 양이 붙여넣은 기록(설정 → [플레이 기록] → 복사)을 파일로 저장해 `npm run playlog -- <파일>`. 한 문제 = 한 행 CSV 는 `CSV=1`(Axiom 절). 실제 정답률로 시뮬 비교는 `ACC=0.8 GUESTS=<id> npm run sim`.
- 겹침 검사 `tests/overlap-check.mjs`(새 UI 기준): 전투 UI끼리(주사위·체력/흐트러짐 막대·화살표·손패·[개막]·상태판·문제) 겹침은 0건이어야 하고, 하나라도 있으면 배포하지 않는다. 무대·캐릭터는 배경층이라 세지 않는다. 배포 전 844×390·390×844 스크린샷을 직접 눈으로 본다.
- 캐릭터 에셋 다시 만들기: `npm run assets:characters`(KayKit 원본을 받아 줄임).
- 3D 모델은 meshopt 압축(빌드 스크립트가 끝에 `tools/assets/pack.mjs` 를 부름, 따로 `npm run assets:pack`). 로더는 `js/stage/characters.js` 의 `newLoader()`.
- three.js 작업 참고 스킬: `.claude/skills/threejs-*`(animation·asset-pipeline·loaders·materials·lighting·shaders·postprocessing·performance, r186 기준 → 우리는 r180이라 API 확인 후 사용).


## Axiom Engine(MCP, CSV 처리 서버, 큐 양이 운용) — 2026-12-19 검토·재검토·실측
- 할 수 있는 것: CSV 올리기(`upload_dataset`, 본문을 인자로)·**공개 GitHub raw 주소에서 가져오기(`import_dataset_from_url`, 25MiB까지, 대화를 안 거침)**·요약·필터·정렬·그룹 집계(count/sum/mean/min/max)·**한 번에 거르기→묶기→정렬(`pipeline_dataset`)**·열 고르기/상수 연산·구간 읽기(`read_dataset_chunk`, 열 이름 한 번+행 배열)·비동기(`submit_batch`→`get_task_result`→`acknowledge_task`)·사칙연산·행렬곱. 코드 실행은 꺼져 있음.
- 도구 정의(2026-12-19 확인, 모두 정의에 나옴):
  - `filter_dataset`: `conditions:[{column,operator,value}]`(최대 20, value 는 문자열)·`condition_logic`(and/or)·`include_preview`·`preview_limit`(≤20)·`response_format`(json/csv).
  - `group_dataset`: `aggregations:[{operation,numeric_column}]`(최대 10, 한 번에 여러 집계)·`response_format:"compact"`(columns+행 배열)·`decimal_places`. 결과 열 이름은 `count`, `<열>_mean` 식.
  - `pipeline_dataset`: `file`·`filters`(=conditions 형식)·`condition_logic`·`group:{group_column,aggregations,decimal_places}`·`sort:{column,sort_type:numeric|text,order}`. 결과는 **앞 10행만 미리보기**(값은 문자열), 나머지는 `output_file` 을 `read_dataset_chunk`(offset 10).
- 쓰임(2026-12-19 큐 양: Axiom Engine만 적극 검토 — 큐 양이 직접 운용하는 서버라 고칠 수 있음, 막지 않음. 다른 외부 엔진·모델 중계는 해당 없음):
  - sim 절차: `CSV=tools/sim/out/battles.csv npm run sim`(ACC·GUESTS·CFG·N 은 평소대로) → 그 파일만 커밋·작업 브랜치 push → `import_dataset_from_url`(`https://raw.githubusercontent.com/Koonyang/concept-library/<커밋 해시>/tools/sim/out/battles.csv`) → **`pipeline_dataset` 한 번**. 예(정답률 0.7·사서 3명 → 손님별 승률·평균 막): `filters:[{column:"acc",operator:"==",value:"0.7"},{column:"party",operator:"==",value:"3"}]`, `group:{group_column:"gid",aggregations:[{operation:"count"},{operation:"mean",numeric_column:"win"},{operation:"mean",numeric_column:"turns"}],decimal_places:3}`, `sort:{column:"win_mean",sort_type:"numeric",order:"asc"}`(약한 손님이 미리보기 10행에 들게). 열: gid,lv,party,acc,result(1승 0패 -1미결),win(승=1, 평균=승률),turns(막 수),qs,hp_pct, 그 밖 막당 피해·주사위(이름은 `tools/sim/balance.mjs` CSV 머리줄). 파일은 같은 경로에 덮어쓴다(새 이름 만들지 않음).
  - 플레이 기록: 큐 양 기록 파일로 `CSV=1 npm run playlog -- <파일>`(또는 `CSV=<경로>`; 기본 `tools/playlog/out/answers.csv`) → 커밋·push → 같은 식. 한 문제 = 한 행, 열: date(서울 날짜),at(판 시작 ISO),play(판 번호),gid,result(win/lose/quit),win,re(재방문),scenes(막 수),party,hp,ehp,seq(낸 순서),qid,ok(맞음=1),key(핵심=1),var(바꾼판). 예: 손님별 정답률 = `group_column:"gid"`, `mean ok`; 많이 틀린 문제 = `group_column:"qid"` + `mean ok` 오름차순. 공개 저장소에 시각까지 올려도 된다(2026-12-19 큐 양). `upload_dataset` 은 몇 KB 짜리만.
  - 단계별로 할 땐 필터는 `include_preview:false`+`conditions`, 그룹은 `response_format:"compact"`+`decimal_places`.
  - 도구는 필요한 것만 `ToolSearch` `select:` 로 부른다. 한 줄짜리 집계는 엔진 없이 `node -e`.
  - 다 쓰면 `delete_dataset`(입력 파일), 비동기는 `acknowledge_task`. 결과 파일(`data/output`)은 서버가 90일 뒤 자동 삭제하므로 따로 치우지 않는다.
- 실측(같은 일: sim 원자료 11,520행 843KB → 정답률 0.7·사서 3명 1,920행 → 손님 24명 승률·평균 막, 로컬 계산과 일치), 메인 맥락 토큰(호출 인자+결과):

  | 방식 | 단계 | 토큰 | 시간(호출만) |
  |---|---|---|---|
  | 지난번(미리보기·긴 json 그룹) | 4 | ≈2.5천 | - |
  | 가져오기→필터(미리보기 끔)→그룹(compact) | 3 | ≈1.0천 | 필터+그룹 ≈4.7초 |
  | 가져오기→pipeline(정렬, 미리보기 10행) | 2 | ≈0.65천 | ≈2.4초 |
  | 위 + 나머지 14행 `read_dataset_chunk` | 3 | ≈0.9천 | - |
  | 참고: `node -e` 로컬 | 1 | ≈1천 | - |
- 남은 개선 바람: `pipeline_dataset` 에 미리보기 행 수 인자(`preview_limit`, 지금 10 고정)와 숫자를 숫자로(지금 문자열 "0.563") 돌려주기.
