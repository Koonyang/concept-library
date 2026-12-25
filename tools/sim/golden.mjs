/* 엔진을 고쳤는데 "동작은 그대로"여야 할 때: 고치기 전후의 전투를 통째로 견준다(약 20초).
     node tools/sim/golden.mjs save     지금 코드의 기록을 shots/golden.json 에 남김(고치기 전에)
     node tools/sim/golden.mjs check    다시 싸워 보고 처음 어긋난 곳(손님·시드·막·필드)을 알려 줌
   모든 손님을 시드 고정으로, 책장 전부 중 무작위 덱·무작위 배치로 싸운다(드문 책장·기믹까지 섞이게). 몇 판은 시뮬 AI 로.
   막마다 전투 상태·교환 이벤트·로그·기믹 칩·책장 정보를 해시로. 수치·새 책장을 바꾸면 당연히 달라진다 → 그때는 쓰지 않는다. */
import { createHash } from "crypto"; import { readFileSync, writeFileSync, mkdirSync } from "fs"; import { join } from "path"; import vm from "vm";
import { ROOT, loadCore } from "../lib/core.mjs";
import { pageValue } from "../content/page-power.mjs";
const FILE = join(ROOT, "shots", "golden.json"), mode = process.argv[2] || "check", SEEDS = +(process.env.SEEDS || 9);
const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let rnd = mul(1); const M = Object.create(Math); for (const k of Object.getOwnPropertyNames(Math)) if (k !== "random") Object.defineProperty(M, k, { value: Math[k] }); M.random = () => rnd();
class D extends Date { constructor(...a) { a.length ? super(...a) : super(1798000000000); } static now() { return 1798000000000; } }
const { ctx, run } = loadCore({ Math: M, Date: D });
vm.runInContext(readFileSync(join(ROOT, "tools/sim/ai.js"), "utf8"), ctx);
const h = o => createHash("sha1").update(typeof o === "string" ? o : JSON.stringify(o)).digest("hex").slice(0, 12);
ctx.__pick = n => Math.floor(rnd() * n);
run(`var GOLD0=JSON.stringify(save);
function goldBegin(gid,seed){ for(const k in save) delete save[k]; Object.assign(save,JSON.parse(GOLD0));
  save.unlockedKeyIds=KEY_PAGES.map(k=>k.id); save.unlockedPageIds=COMBAT_PAGES.map(p=>p.id); save.pageCounts=Object.fromEntries(COMBAT_PAGES.map(p=>[p.id,2])); if(seed%3===2) save.conqueredIds=WEAK_POINTS.filter(g=>!g.boss&&g.id!==gid).map(g=>g.id);
  syncLibs(save); ["kyu","lib2","lib3"].forEach((id,i)=>libsEquipKey(save,id,KEY_PAGES[i].id)); const p=libsSetParty(save,["kyu","lib2","lib3"]); if(!p.ok) throw new Error("편성 "+p.reason);
  const r=Game.battle.begin(gid); if(!r.ok) throw new Error(gid+" "+r.why); if(mbSide("ally").length!==3) throw new Error("사서 "+mbSide("ally").length+"명");
  const any=()=>COMBAT_PAGES[__pick(COMBAT_PAGES.length)];
  for(const u of mbSide("ally")){ const X=mb.x[u.id], K=KEY_PAGES[__pick(KEY_PAGES.length)]; X.passive=K.passive||null; X.handIds=Array.from({length:5},()=>any().id); X.deckIds=Array.from({length:14},()=>any().id); u.maxLight=u.light=6; u.emotion=__pick(5); } }
function goldPlay(ai){ if(ai){ SimAI.act(); return; }
  const B=mb.battle; for(const u of mbLive("ally")) u.dice.forEach((d,i)=>{ const H=mb.x[u.id].handIds.filter(c=>mbUsable(u,PAGE_BY[c]).usable); if(!H.length||__pick(10)===0) return; const E=mbLive("enemy"), e=E[__pick(E.length)];
    mbAssign(u.id,i,H[__pick(H.length)],{unit:e.id,die:e.dice.length&&__pick(4)?__pick(e.dice.length):null}); }); }
function goldSnap(ev){ const B=mb.battle; return {b:B,ev:ev||null,fx:mb.partyFx||null,ent:mb.entrust,place:mb.place||null,log:mb.log.length+":"+(mb.log[mb.log.length-1]||""),chips:B.units.map(u=>mbGimmicks(u.id)),marks:B.units.map(u=>mbMarks(u.id)),
  x:B.units.map(u=>{ const X=mb.x[u.id]; return [X.cu,X.handIds,X.pendingDraw,X.pendingLight,X.relay,X.lentIn]; }),
  info:B.units.flatMap(u=>u.dice.map((d,i)=>d.card?mbCardInfo(d.card,u.id,i):null)),hand:mbSide("ally").map(u=>mb.x[u.id].handIds.map(c=>mbCardInfo(c,u.id)))}; }`);
const out = {}, t0 = Date.now();
out.pages = run("COMBAT_PAGES").map(p => [p.id, +pageValue(p).toFixed(6)]);
for (const gid of run("WEAK_POINTS.map(g=>g.id)")) for (let s = 0; s < SEEDS; s++) {
  rnd = mul(s * 7919 + gid.length * 31 + gid.charCodeAt(1)); ctx.__g = gid; ctx.__s = s; run("goldBegin(__g,__s)"); const rows = [], ai = s === SEEDS - 1; ctx.__ai = ai; const acc = [.3, .7, 1][s % 3];
  for (let k = 0; k < 14 && !run("mb.outcome"); k++) {
    if (run("mb.battle.phase") === "imprint") run("imPick(0)");
    rows.push(h(run("goldSnap()"))); ctx.__ok = rnd() < acc; run("mbAnswer(__ok)"); rows.push(h(run("goldSnap()"))); run("goldPlay(__ai)"); rows.push(h(run("goldSnap()")));
    ctx.__ev = run("mbResolve()"); rows.push(h(run("goldSnap(__ev)"))); if (!run("mb.outcome")) run("mbStartScene()");
  }
  out[gid + "#" + s] = rows; run("Game.battle.leave()");
}
const n = Object.values(out).flat().length, sec = ((Date.now() - t0) / 1000).toFixed(0);
if (mode === "save") { mkdirSync(join(ROOT, "shots"), { recursive: true }); writeFileSync(FILE, JSON.stringify(out)); console.log(`기록 ${n}칸 저장(${sec}초) → ${FILE}`); }
else { const was = JSON.parse(readFileSync(FILE, "utf8")); let bad = 0; const STEP = ["막 시작", "답 뒤", "배치 뒤", "막 끝"];
  for (const k in was) { const a = was[k], b = out[k] || []; const i = a.findIndex((x, i) => JSON.stringify(x) !== JSON.stringify(b[i])); if (i >= 0 || a.length !== b.length) { if (bad++ < 12) console.log(`✗ ${k} ${k === "pages" ? JSON.stringify([a[i], b[i]]) : `${1 + (i >> 2)}막 ${STEP[i & 3]}`}`); } }
  console.log(bad ? `어긋남 ${bad}판` : `모두 같음: ${Object.keys(was).length - 1}판 ${n}칸(${sec}초)`); process.exitCode = bad ? 1 : 0; }
