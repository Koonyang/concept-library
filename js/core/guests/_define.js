/* 손님 파일 모음(2026-12-23). 새 손님 = js/core/guests/<id>.js 하나 + index.html 의 <script> 한 줄(실린 순서 = 게임 안 순서).
   테스트 화면·검사·시뮬은 index.html 의 목록을 그대로 읽는다(tools/lib/core.mjs, tests/core-scripts.js).
   defineGuest({
     guest:        손님 + 문제 + 적 무리 (WEAK_POINTS 한 항목)
     keyQuestions: 핵심 문제 [k0, k1]
     concepts:     개념 지도 [{id, name, q:["q0","k1"], needs, twin}] — 모든 문제가 하나 이상에 들어야 한다(js/core/concepts.js)
     combat:       적 책장 {names, bigName, atk, alt, pages, big} — pages·big 의 of = 정화되면 될 사서 책장 id(적 책장은 그 오류판, docs/content.md)
     bodies:       적 key → "human" | "machine" | "puppet"
     gifts:        E.G.O 기프트 3개
     pages:        이 손님 책에서 나오는 사서 책장
     keyPages:     장서복
     imprint:      각인 카드 {name, good, stain, bad} — 보스 빼고 꼭 하나(형식은 js/core/imprint.js)
     pool:         책 소각 풀 [{k:"page"|"key", id, w}] (다른 손님 파일의 책장 id 도 쓸 수 있다)
   }) */
const GUEST_FILES=[];
function defineGuest(f){ GUEST_FILES.push(f); }
const gatherGuests=k=>GUEST_FILES.flatMap(f=>f[k]||[]);
const gatherGuestMap=k=>Object.fromEntries(GUEST_FILES.filter(f=>f[k]).map(f=>[f.guest.id,f[k]]));
