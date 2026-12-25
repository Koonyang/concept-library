/* 내 공부로 하기(js/core/own) 손님의 세기: 같은 난이도의 기존 손님과 견준다. npm run sim:own
   개념 모양 6 × 난이도 3, 소주제 2개·일반 10문제·사례 2문제. 내 서고의 첫 저장 그대로(사서 셋, 시작 책장 덱, 기프트 없음), 똑똑한 AI(tools/sim/ai.js).
   환경변수: TOPICS(소주제 = 적 수 1~3, 기본 2) KIT(1 = 옛 틀, 기본 2) N(칸마다 판 수, 기본 100) ACC(정답률, 기본 0.7)
   난이도 평균이 기준에서 승률 15%p, 모양 하나가 25%p 넘게 벗어나면 ✗(종료 코드 1). 맞출 땐 js/core/own/build.js 의 OWN_KIT 만 고친다. */
import { fork } from "child_process"; import { fileURLToPath } from "url"; import { readFileSync } from "fs"; import { join } from "path"; import { ROOT, loadCore } from "../lib/core.mjs";
/* 난이도마다 프로세스 하나씩 동시에 */
if (!process.env.LV) { const codes = await Promise.all([1, 2, 3].map(lv => new Promise(r => fork(fileURLToPath(import.meta.url), { env: { ...process.env, LV: lv } }).on("exit", r)))); const bad = codes.some(c => c); console.log(bad ? "✗ 벗어난 칸이 있음" : "모두 범위 안"); process.exit(bad ? 1 : 0); }
const TOP = Math.max(1, Math.min(3, +(process.env.TOPICS || 2)));
const N = +(process.env.N || 100), ACC = +(process.env.ACC || .7);
const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const good = readFileSync(join(ROOT, "tests/fixtures/own-good.json"), "utf8"), base = loadCore({ __t: good }), G = JSON.parse(base.run("JSON.stringify(ownParse(__t).guests)")), SH = JSON.parse(base.run("JSON.stringify(OWN_SHAPES)"));
const qs = G.flatMap(g => g.topics.flatMap(t => t.questions)).slice(0, 10), topics = Array.from({ length: TOP }, (_, i) => ({ name: "가나다"[i], enemy: "가나다"[i], questions: qs.filter((_, k) => k % TOP === i) }));
const own = SH.flatMap(shape => [1, 2, 3].map(level => ({ id: `own-${shape}-${level}`, subject: "시험", floorId: "crime", ...(process.env.KIT === "1" ? {} : { kit: 2 }), g: { ...G[0], shape, level, topics } })));
let rnd = Math.random; const M = Object.create(Math); for (const k of Object.getOwnPropertyNames(Math)) if (k !== "random") Object.defineProperty(M, k, { value: Math[k] }); M.random = () => rnd();
const AI = readFileSync(join(ROOT, "tools/sim/ai.js"), "utf8"), start = loadCore({ location: { search: "?own=1" } }).run("JSON.stringify(save)");
const { ctx, run } = loadCore({ Math: M, __s: start }, [], { "js/core/data.js": `for(const e of ${JSON.stringify(own)}) GUEST_FILES.push(ownBuild(e));` }); run(AI);
run("LIB_UNLOCK_AT[1]=LIB_UNLOCK_AT[2]=0; persist=function(){}; save=JSON.parse(__s); syncLibs(save)");
function cell(gid) { let win = 0, sc = 0; ctx.__g = gid;
  for (let k = 0; k < N; k++) { rnd = mul(k * 7919 + 1); run("mb=mbCreate(__g,{}); mbStartScene()"); let s = 0;
    if (!k && run('mbSide("ally").length') !== 3) throw new Error("사서가 셋이 아님");
    while (!run("mb.outcome") && s++ < 60) { ctx.__a = rnd() < ACC; run("mbAnswer(__a); SimAI.act(); mbResolve(); if(!mb.outcome) mbStartScene();"); }
    win += run('mb.outcome==="win"'); sc += run("mb.battle.scene"); }
  return [win / N * 100, sc / N]; }
const avg = a => a.reduce((t, x) => t + x, 0) / a.length; let bad = 0; const f = x => x.toFixed(0).padStart(4);
for (const lv of [+process.env.LV]) {
  const refs = run("WEAK_POINTS").filter(g => !g.id.startsWith("own-") && !g.boss && g.weakness === lv).map(g => cell(g.id)), R = avg(refs.map(x => x[0])), cells = SH.map(s => [s, ...cell(`own-${s}-${lv}`)]), A = avg(cells.map(c => c[1])), miss = Math.abs(A - R) > 15; bad += miss;
  console.log(`난이도 ${lv} | 기준 ${refs.length}명 승률${f(R)}% (${f(Math.min(...refs.map(x => x[0])))}~${f(Math.max(...refs.map(x => x[0])))}) 막 ${avg(refs.map(x => x[1])).toFixed(1)} | 내 손님${f(A)}% 막 ${avg(cells.map(c => c[2])).toFixed(1)}${miss ? " ✗" : ""} | ` + cells.map(c => { const w = Math.abs(c[1] - R) > 25; bad += w; return `${c[0]}${f(c[1])}${w ? "✗" : ""}`; }).join(" ")); }
process.exit(bad ? 1 : 0);
