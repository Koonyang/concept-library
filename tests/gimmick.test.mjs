/* 기믹 부품(js/core/gimmick.js): 모든 조건 × 모든 효과를 실제 전투에 끼워 본다 + 분신·소환 규칙. 브라우저 없이.
   GM_WHEN·GM_DO 에 줄을 더하면 저절로 같이 돈다(값 예시만 아래 WV·DV 에 추가). */
import { readFileSync } from "fs"; import { join } from "path"; import { ROOT, loadCore } from "../tools/lib/core.mjs";
let fails = 0; const ok = (c, n, o) => { if (!c) fails++; console.log(c ? "PASS" : "FAIL", n, o === undefined ? "" : JSON.stringify(o).slice(0, 600)); };
const { run } = loadCore(); run(readFileSync(join(ROOT, "tools/sim/ai.js"), "utf8"));
const J = code => JSON.parse(run(`JSON.stringify((()=>{${code}})())`));
run(`var T_seed=5; Math.random=()=>{T_seed=T_seed+0x6D2B79F5|0;let t=Math.imul(T_seed^T_seed>>>15,1|T_seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
var T_G=GUEST_BY.beccaria, T_old=T_G.gimmick;
function T_start(rules){ T_G.gimmick={rules}; mb=mbCreate("beccaria",{}); mbStartScene(); return mb; }
function T_scene(ok,act){ mbAnswer(ok); if(act) act(); else SimAI.act(); mbResolve(); const ev=(mb.gmEvents||[]).slice(); if(!mb.outcome) mbStartScene(); return ev; }`);
const r = J(`const WV={every:2,hpBelow:.9,hpAbove:.1,pals:1,lost:1,focus:1,ignored:true,type:"참격",cheap:1,light:1,combo:1,streak:1,own:true,emotion:1,status:"bleed",unhurt:true,hand:3,weary:.9,late:2,spreadOut:true}, DV={dice:1,calm:.2,shed:true,mend:.1,draw:1,infect:true,heal:.1,give:{st:"prot",n:1},light:1,spawn:{n:1,hp:.3,name:"조각"}};
  const out={miss:[],err:[],fired:{},n:0,bad:[]};
  for(const k in GM_WHEN) if(!(k in WV)) out.miss.push("when."+k); for(const k in GM_DO) if(!(k in DV)) out.miss.push("do."+k);
  for(const w in GM_WHEN) for(const d in GM_DO) for(const answer of [undefined,"any","wrong"]){ const rule={id:"t",name:"시험",when:{[w]:WV[w]},do:{[d]:DV[d]},answer}; out.n++;
    try{ T_start([rule]); const e=gmRuleErrors(T_G); if(e.length) out.err.push(...e);
      for(let s=0;s<6&&!mb.outcome;s++){ if(w==="status") mbGive(mbLive("enemy")[0],"bleed",3); for(const u of mbSide("enemy")) for(const x of mbGimmicks(u.id)) if(x.rows.some(r=>/undefined|NaN|null|object/.test(r.join())||!r[1])) out.bad.push(w+"×"+d+": "+x.rows.join(" | "));
        const ev=T_scene(s%3===2); if(ev.length) out.fired[w]=(out.fired[w]||0)+1; for(const u of mb.battle.units) if(!Number.isFinite(u.hp)||u.hp<0||u.hp>u.maxHp) out.bad.push("체력 "+u.hp); } }
    catch(e){ out.err.push(w+"×"+d+": "+e.message); } }
  return out;`);
ok(!r.miss.length, "시험 값 예시가 모든 부품에 있음", r.miss); ok(!r.err.length, `조건×효과 ${r.n}가지 오류 없음`, r.err); ok(!r.bad.length, "쪽지 글·체력 값이 멀쩡함", r.bad.slice(0, 3));
/* 짧은 판에서 저절로 서지 않는 조건은 상황을 만들어서 */
const c = J(`const o={}, ev=(when,prep)=>{ T_start([{id:"t",name:"시험",when,do:{give:{st:"prot",n:1}},answer:"any"}]); mbLive("ally").forEach(u=>{ mb.x[u.id].cu.hp=u.maxHp; }); mbAnswer(true); prep(); mbRulesEnd(); return mb.gmEvents.length; };
  o.lost=ev({lost:1},()=>{ const u=mbLive("enemy")[2]; mb.x[u.id].cu.hp=0; mbSync(u); }); o.combo=ev({combo:3},()=>{ mb.combo=3; }); o.emotion=ev({emotion:2},()=>{ mbLive("enemy")[0].emotion=2; }); o.status=ev({status:"bleed"},()=>{ const u=mbLive("enemy")[0]; u.status=[{id:"bleed",stacks:2}]; });
  o.unhurt=ev({unhurt:true},()=>{ const u=mbLive("enemy")[0]; mb.x[u.id].cu.hp--; mbSync(u); }); o.weary=ev({weary:.5},()=>{ const u=mbLive("ally")[0]; mb.x[u.id].cu.hp=1; mbSync(u); }); o.late=ev({late:3},()=>{ mb.battle.scene=3; }); o.hand=ev({hand:9},()=>{ mb.x[mbLive("ally")[0].id].handIds=Array(9).fill("turn-page"); });
  o.out=ev({spreadOut:true},()=>{ const E=mbLive("enemy"); mbLive("ally")[0].dice=E.map(e=>({card:"turn-page",target:{unit:e.id}})); });
  o.off=ev({lost:1},()=>{})+ev({combo:3},()=>{ mb.combo=2; }); return o;`);
ok(c.lost === 2 && c.combo === 3 && c.emotion === 1 && c.status === 1 && c.unhurt === 2 && c.weary === 3 && c.late === 3 && c.hand === 3 && c.out === 3 && c.off === 0, "만든 상황에서만 발동", c);
ok(new Set([...Object.keys(r.fired), "lost", "combo", "emotion", "status", "unhurt", "weary", "late", "hand", "spreadOut"]).size === J(`return Object.keys(GM_WHEN).length`), "모든 조건이 한 번은 발동함", r.fired);
/* 2026-12-25 새 효과: 하나씩 */
const n = J(`const o={}, go=(d,prep)=>{ T_start([{id:"t",name:"시험",key:mb0(),when:{every:1},do:d,answer:"any"}]); mbAnswer(true); const E=mbLive("enemy"), A=mbLive("ally"); prep(E,A); mbRulesEnd(); return {E,A,ev:mb.gmEvents}; }, mb0=()=>T_G.enemies[0].key;
  { const r=go({calm:.5},E=>{ mb.x[E[0].id].cu.st=1; mbSync(E[0]); }); o.calm=r.E[0].stagger>1&&r.ev[0].kind==="calm"; } { const r=go({shed:true},E=>{ mbGive(E[0],"bleed",3); mbGive(E[0],"focus",2); }); o.shed=mbSt(r.E[0],"bleed")===0&&mbSt(r.E[0],"focus")===2; }
  { const r=go({mend:.2},E=>{ mb.x[E[1].id].cu.hp=2; mbSync(E[1]); }); o.mend=r.E[1].hp>2; } { const r=go({draw:1},(E,A)=>{ mb.x[A.at(-1).id].handIds=Array(9).fill("turn-page"); }); o.draw=mb.x[r.A.at(-1).id].pendingDraw===-1; }
  { const r=go({infect:true},(E,A)=>{ mbGive(E[0],"bleed",4); A.forEach(a=>a.dice=[]); A.at(-1).dice=[{card:"turn-page",target:{unit:E[0].id}}]; }); o.infect=mbSt(r.A.at(-1),"bleed")===2&&mbSt(r.E[0],"bleed")===4; } return o;`);
ok(Object.values(n).every(Boolean), "흐트러짐 회복·털어냄·돌봄·책장 줄이기·옮김", n);
const s = J(`const o={}; T_start([{id:"split",name:"갈라짐",when:{hpBelow:.5},do:{spawn:{n:2,hp:.3,name:"조각"}},answer:"any"}]);
  const p=mbLive("enemy")[0]; mbLive("ally").forEach(u=>{ mb.x[u.id].cu.hp=u.maxHp; }); mb.x[p.id].cu.hp=Math.floor(p.maxHp*.5); mbSync(p); const live0=mbLive("enemy").length;
  const none=()=>{}; o.ev=T_scene(true,none).filter(e=>e.kind==="spawn"); const kids=mb.battle.units.filter(u=>u.parentId); o.live0=live0; o.live=mbLive("enemy").length; o.kids=kids.map(k=>[k.id,k.parentId===p.id,k.hp,k.dice.length,k.dice.every(d=>!!d.card),k.leader]);
  o.q=[]; for(let i=0;i<4&&!mb.outcome;i++){ o.q.push(!!(mb.battle.question.fromUnit&&mbUnit(mb.battle.question.fromUnit).parentId)); mbLive("ally").forEach(u=>{ mb.x[u.id].cu.hp=u.maxHp; }); T_scene(true,none); }
  o.once=mb.battle.units.filter(u=>u.parentId).length; mb.x[p.id].cu.hp=0; mbSync(p); mbSpawnFall(); o.after=mb.battle.units.filter(u=>u.parentId&&u.hp>0).length; o.ids=new Set(mb.battle.units.map(u=>u.id)).size===mb.battle.units.length; return o;`);
ok(s.ev.length >= 1 && s.live === Math.min(4, s.live0 + 2), "막 끝에 갈라져 나오고 살아 있는 적은 4명까지", s);
ok(s.kids.every(k => k[1] && k[2] > 0 && k[3] === 1 && k[4] && !k[5]), "분신은 다음 막부터 주사위 하나와 책장을 들고 싸움", s.kids);
ok(s.once === s.kids.length, "소환은 접대마다 한 번", s.once); ok(s.after === 0, "부모가 쓰러지면 흩어짐"); ok(s.ids, "id 안 겹침"); ok(s.q.every(x => !x), "분신은 문제를 내지 않음", s.q);
const a = J(`const val=(diff,ok,when)=>{ T_G.__d=mbGmTier; T_start([{id:"d",name:"단단",when,do:{dice:1}}]); const u=mbLive("enemy")[0], b=[mbGmDice(u)]; mbAnswer(ok); b.push(mbGmDice(u),mbGimmicks(u.id)[0].state,mbGimmicks(u.id)[0].add); return b; }; return {right:val(0,true,{every:1}),wrong:val(0,false,{every:1}),not:val(0,false,{every:3}),t:mbGmTier()};`);
ok(a.t >= 2 || a.right[1] === 0, "맞히면 풀림(낮은 난이도)", a); ok(a.wrong[1] >= 1 && a.wrong[2] === "on", "틀리면 켜짐, 칩도 같은 값", a.wrong); ok(a.not[1] === 0 && a.not[2] === "idle", "조건이 안 서면 안 켜짐", a.not);
const e = J(`return gmRuleErrors({enemies:[{key:"x"}],gimmick:{rules:[{id:"a",name:"a",key:"none",when:{nope:1},do:{give:{st:"없음"}}}]}});`); ok(e.length === 3, "잘못 적은 규칙을 잡음", e);
console.log("fails", fails); process.exit(fails ? 1 : 0);
