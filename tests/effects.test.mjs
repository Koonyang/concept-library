/* 책장 효과 표(js/core/effects.js): 모든 상태·효과·조건부 위력·이름 있는 적 기믹의 칸이 다 차 있고, 효과마다 실제 전투에서 발동하는지. 브라우저 없이.
   표에 칸을 더하면 저절로 같이 돈다(효과의 값 예시만 아래 V 에 추가). */
import { readFileSync } from "fs"; import { join } from "path"; import { ROOT, loadCore } from "../tools/lib/core.mjs";
let fails = 0; const ok = (c, n, o) => { if (!c) fails++; console.log(c ? "PASS" : "FAIL", n, o === undefined ? "" : JSON.stringify(o).slice(0, 600)); };
const { run } = loadCore(); run(readFileSync(join(ROOT, "tools/sim/ai.js"), "utf8"));
const J = code => JSON.parse(run(`JSON.stringify((()=>{${code}})())`));
const a = J(`const o=[]; const num=(x,w)=>{ if(!Number.isFinite(x)) o.push(w); }, fn=(x,w)=>{ if(typeof x!=="function") o.push(w); };
  for(const k in MB_STATUS){ const S=MB_STATUS[k]; num(S.worth,k+".worth"); num(S.sim&&S.sim.foe,k+".sim.foe"); num(S.sim&&S.sim.self,k+".sim.self"); }
  for(const k in PAGE_FX) for(const f of ["run","tag","worth","sim"]) fn(PAGE_FX[k][f],k+"."+f);
  for(const k in PAGE_POWER){ fn(PAGE_POWER[k].on,k+".on"); fn(PAGE_POWER[k].tag,k+".tag"); num(PAGE_POWER[k].p,k+".p"); }
  for(const k in GM_KINDS) fn(GM_KINDS[k].chip,k+".chip");
  const all=[...COMBAT_PAGES.map(p=>[p,true]),...WEAK_POINTS.flatMap(g=>{ const c=g.combat||GUEST_COMBAT[g.id]||{}; return [...(c.pages||[]),...(c.big?[c.big]:[])].map(p=>[p,false]); })];
  for(const [p,al] of all) o.push(...pageFxErrors(p,al).map(m=>(p.id||p.name)+": "+m)); for(const g of WEAK_POINTS) o.push(...gmRuleErrors(g).map(m=>g.id+": "+m)); return o;`);
ok(!a.length, "표의 모든 칸이 차 있고 모든 책장·기믹이 표에 있는 것만 씀", a);
const b = J(`const V={give:{give:"bleed",n:2},light:{light:1},nextLight:{nextLight:1},draw:{draw:1},place:{place:"garden"},relay:{relay:true},lend:{lend:true}}, o={miss:FX_KINDS.filter(k=>!V[k]),fired:{},bad:[]};
  save.unlockedKeyIds=KEY_PAGES.map(k=>k.id); save.pageCounts=Object.fromEntries(COMBAT_PAGES.map(p=>[p.id,2])); syncLibs(save); ["kyu","lib2","lib3"].forEach((id,i)=>libsEquipKey(save,id,KEY_PAGES[i].id)); libsSetParty(save,["kyu","lib2","lib3"]);
  for(const k of FX_KINDS){ const P={id:"t-"+k,name:"시험",cost:0,dice:[{type:"참격",min:20,max:20}],fx:[{on:"use",...V[k]}]}; PAGE_BY[P.id]=P; PAGE_BY[P.id+"~copy"]={...P,id:P.id+"~copy",copyOf:P.id};
    const T=pageTags(P,x=>x).join(" · "), w=pageFxWorth(P); if(/undefined|NaN|object/.test(T)) o.bad.push(k+" 글 "+T); if(!Number.isFinite(w)) o.bad.push(k+" 세기");
    mb=mbCreate("beccaria",{}); mbStartScene(); mbAnswer(true); const L=mbLive("ally"), e=mbLive("enemy")[0]; mb.x[e.id].cu.hp=e.hp=e.maxHp=999;
    L.forEach(u=>{ u.light=1; mb.x[u.id].handIds=[P.id]; u.dice.forEach((d,i)=>{ if(!i) mbAssign(u.id,0,P.id,{unit:e.id,die:null}); }); });
    const ev=mbResolve(); o.fired[k]=ev.flatMap(x=>x.fx||[]).filter(x=>x.kind===k).length; delete PAGE_BY[P.id]; delete PAGE_BY[P.id+"~copy"]; }
  return o;`);
ok(!b.miss.length, "값 예시가 모든 효과에 있음", b.miss); ok(Object.values(b.fired).every(n => n > 0) && !b.bad.length, "모든 효과가 실제 교환에서 발동하고 글·세기가 멀쩡함", b);
const c = J(`return [pageFxErrors({fx:[{on:"hit",give:"없는상태"}]},true),pageFxErrors({fx:[{on:"언제",light:1}]},true),pageFxErrors({fx:[{on:"use",draw:1}]},false),pageFxErrors({fx:[{on:"use",dorw:1}]},true),pageFxErrors({power:{when:"x"}},true),gmRuleErrors({gimmick:{nigth:{}},enemies:[]}),gmRuleErrors({gimmick:{flee:{key:"없음"}},enemies:[{key:"a"}]})].map(x=>x.length);`);
ok(c.every(n => n > 0), "잘못 적은 책장·기믹을 검사가 잡음", c);
console.log("fails", fails); process.exitCode = fails ? 1 : 0;
