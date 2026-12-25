/* 내 공부로 하기(js/core/own): AI 답 읽기 → 손님 조립 → 별도 서고. 브라우저 없이 */
import { readFileSync } from "fs"; import { join } from "path"; import { ROOT, loadCore } from "../tools/lib/core.mjs";
let fails = 0; const ok = (c, n, o) => { if (!c) fails++; console.log(c ? "PASS" : "FAIL", n, o === undefined ? "" : JSON.stringify(o).slice(0, 600)); };
const good = readFileSync(join(ROOT, "tests/fixtures/own-good.json"), "utf8"), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const { ctx, run } = loadCore(), P = t => { ctx.__t = t; return JSON.parse(run("JSON.stringify(ownParse(__t))")); }, fix = t => { ctx.__t = t; return run("ownFixText(ownParse(__t))"); };
const edit = f => { const o = JSON.parse(good); f(o); return JSON.stringify(o); };
const G0 = P(good);
/* 1. 답 읽기 */
ok(G0.guests.length === 3 && !G0.issues.length && !G0.cut && G0.subject === "생물학", "잘 된 답: 손님 3명, 문제없음", G0.issues);
ok(same(P("네! 여기 있어요 {손님 3명}\n```json\n" + good + "\n```\n도움이 됐길 :}"), G0), "울타리·앞뒤 인사말");
ok(same(P(good.replace(/\]\s*}\s*$/, ",]}")), G0), "끝 쉼표");
ok(same(P(good.replace(/"([^"]*)"/g, "“$1”")), G0), "둥근 따옴표");
ok(P(good.replace("넘어야 할 언덕이", '넘어야 할 "언덕"이')).guests.length === 3, "글 안의 그대로 쓴 따옴표");
{ const r = P(good.slice(0, good.lastIndexOf('"cases"'))); ok(r.cut && r.guests.length === 2 && r.issues.some(i => /잘렸/.test(i.msg)), "잘린 답: 온전한 손님만", [r.guests.length, r.issues]); }
for (const t of ["", "안녕", "[]", "null", '{"guests":5}', '{"guests":[1,null,"a"]}', "[".repeat(5e4), "x".repeat(200001), undefined, 7]) { const r = P(t); ok(!r.guests.length && r.issues.length > 0, "못 읽는 글 " + String(t).slice(0, 20)); }
{ const r = P(edit(o => { const q = o.guests[0].topics[0].questions[0]; q.right = q.wrong[0]; })); ok(r.guests.length === 3 && r.guests[0].topics[0].questions.length === 5 && r.issues.length === 1 && r.issues[0].msg.includes("효소가 반응 속도를"), "보기가 겹친 문제만 빠짐", r.issues); }
{ const r = P(edit(o => { o.guests[0].topics[0].questions.length = 4; })); ok(r.guests.length === 2 && r.issues[0].guest === "효소", "문제가 모자란 손님은 빠짐", r.issues); }
{ const r = P(edit(o => { o.guests[0].cases = []; })); ok(r.guests.length === 2 && r.issues[0].guest === "효소", "사례가 없는 손님은 빠짐"); }
{ const r = P(edit(o => { const q = o.guests[2].topics[1].questions; delete q[0].why; q[2].answer = " . "; o.guests[2].topics[0].questions[1].answer = "참"; o.guests[2].topics[2].questions[0].q = "가".repeat(141); })); ok(r.issues.length === 4 && r.guests[2].topics.map(t => t.questions.length).join() === "2,2,2", "해설 없음·빈 단답·O/X 답 이상·너무 긴 문제", r.issues); }
{ const r = P(edit(o => { o.guests[1].topics[1].questions.forEach(q => delete q.why); o.guests[1].topics[0].questions.push({ type: "ox", q: "물은 삼투로 움직인다.", answer: "O", why: "물의 이동이 삼투다." }); })); ok(r.guests[1].topics.length === 1 && r.guests[1].topics[0].questions.length === 5, "문제가 안 남은 소주제는 빠지고 O 글자 답도 됨", r.guests[1].topics.length); }
{ const r = P(edit(o => { Object.assign(o.guests[0], { level: 9, shape: "xyz", hp: 999, enemies: [], pages: [{ cost: 0 }] }); delete o.guests[0].attacks; delete o.guests[0].cards; delete o.guests[0].coat; })), g = r.guests[0];
  ok(g.level === 2 && g.shape === "stages" && !("hp" in g) && !("pages" in g) && g.attacks.length === 3 && g.cards.length === 3 && g.cards.every(c => c.name) && g.coat, "이상한 값은 기본값, 모르는 칸은 버림, 빠진 이름은 채움", g.cards); }
{ const evil = '<img src=x onerror="window.__x=1">', r = P(edit(o => { o.subject = evil; const w = x => { for (const k in x) if (typeof x[k] === "string" && !["type", "shape"].includes(k)) x[k] = evil + x[k].slice(0, 20); else if (x[k] && typeof x[k] === "object") w(x[k]); }; w(o.guests[0]); }));
  const all = []; const w = x => typeof x === "string" ? all.push(x) : x && typeof x === "object" && Object.values(x).forEach(w); w(r); ok(r.guests.length === 3 && !all.some(t => /[<>"]/.test(t)), "태그 글자는 전각으로 바뀜", r.issues); }
ok(P(edit(o => { o.guests = Array.from({ length: 7 }, (_, i) => ({ ...o.guests[0], concept: "효소 " + i })); })).guests.length === 5, "한 번에 5명까지");
ok(P(edit(o => { o.guests[1].concept = "효소"; })).guests.length === 2, "같은 개념이 두 번이면 하나만");
ok(fix(good) === "" && fix(edit(o => { delete o.guests[0].topics[0].questions[1].why; })).includes("효소는 반응이 끝나면"), "수정 요청문에 빠진 문제가 들어감");
/* 2. 손님 조립 */
{ const SH = JSON.parse(run("JSON.stringify(OWN_SHAPES)")), g3 = G0.guests[2], ent = [];
  for (const shape of SH) for (const nT of [1, 2, 3]) for (const level of [1, 2, 3]) { const topics = g3.topics.slice(0, nT); ent.push({ id: `own-t${ent.length}`, subject: "생물학", floorId: "own-ftest", g: { ...g3, shape, level, topics } }); }
  ctx.__e = JSON.stringify(ent); ok(run("JSON.stringify(JSON.parse(__e).map(ownBuild))===JSON.stringify(JSON.parse(__e).map(ownBuild))"), "같은 입력이면 같은 손님");
  const files = JSON.parse(run("JSON.stringify(JSON.parse(__e).map(ownBuild))"));
  const T = loadCore({}, [], { "js/core/data.js": `GUEST_FILES.length=0; var OWN_FLOORS=[ownFloor("생물학","own-ftest")]; for(const e of ${JSON.stringify(ent)}) GUEST_FILES.push(ownBuild(e));` });
  const E = JSON.parse(T.run(`JSON.stringify({c:conceptErrors(),g:WEAK_POINTS.flatMap(gmRuleErrors),i:WEAK_POINTS.flatMap(imErrors),p:COMBAT_PAGES.flatMap(p=>pageFxErrors(p,true)),e:WEAK_POINTS.flatMap(w=>[...GUEST_COMBAT[w.id].pages,GUEST_COMBAT[w.id].big].flatMap(p=>pageFxErrors(p,false))),bad:acqAudit().bad,orph:acqAudit().orphans.filter(x=>x.includes("own-")),n:WEAK_POINTS.length,f:FLOORS.map(f=>f.name)})`));
  ok(E.n === 54 && ["c", "g", "i", "p", "e", "bad", "orph"].every(k => !E[k].length) && E.f.join() === "생물학의 층", "모양 6 × 소주제 1~3 × 난이도 1~3: 기존 검사 통과", E);
  const { pageRatio } = await import("../tools/content/page-power.mjs"), R = files.flatMap(f => f.pages).map(p => [p.id, +pageRatio(p).toFixed(3)]), out = R.filter(x => x[1] < .9 || x[1] > 1.15);
  ok(R.length === 162 && !out.length, "사서 책장 세기 0.90~1.15", out.slice(0, 9));
  const all = files.flatMap((f, i) => [...f.guest.questions, ...f.keyQuestions].filter(q => q.type === "mc").map(q => [q, ent[i].g])), src = {}; for (const g of G0.guests) for (const q of [...g.topics.flatMap(t => t.questions), ...g.cases]) src[q.q] = q;
  ok(all.every(([q]) => q.options[q.correctIndex] === src[q.prompt].right && q.options.length === 4) && new Set(all.map(([q]) => q.correctIndex)).size === 4, "정답 자리가 맞고 섞임");
  const one = files.find((f, i) => ent[i].g.shape === "list" && ent[i].g.topics.length === 1); ok(one.guest.gimmick.rules[0].when.every === 3, "적이 하나면 나열 대신 단계 기믹");
  ok(files.every(f => f.guest.enemies[0].leader && new Set(f.guest.enemies.map(e => e.model)).size === f.guest.enemies.length && f.guest.enemies[0].q.length >= f.guest.enemies.at(-1).q.length), "우두머리 하나, 모델 안 겹침");
}
/* 끝 */
console.log("fails", fails); process.exit(fails ? 1 : 0);
