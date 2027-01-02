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
const b = J(`const V={give:{give:"bleed",n:2},light:{light:1},nextLight:{nextLight:1},draw:{draw:1},place:{place:"garden"},relay:{relay:true},lend:{lend:true},heal:{heal:3},calm:{calm:3},cleanse:{cleanse:1},shift:{shift:true},spread:{spread:"burn"},detonate:{detonate:"burn",k:2},steal:{steal:true},pet:{pet:3}}, o={miss:FX_KINDS.filter(k=>!V[k]),fired:{},bad:[]};
  save.unlockedKeyIds=KEY_PAGES.map(k=>k.id); save.pageCounts=Object.fromEntries(COMBAT_PAGES.map(p=>[p.id,2])); syncLibs(save); ["kyu","lib2","lib3"].forEach((id,i)=>libsEquipKey(save,id,KEY_PAGES[i].id)); libsSetParty(save,["kyu","lib2","lib3"]);
  for(const k of FX_KINDS){ const P={id:"t-"+k,name:"시험",cost:0,dice:[{type:"참격",min:20,max:20}],fx:[{on:"use",...V[k]}]}; PAGE_BY[P.id]=P; PAGE_BY[P.id+"~copy"]={...P,id:P.id+"~copy",copyOf:P.id};
    const T=pageTags(P,x=>x).join(" · "), w=pageFxWorth(P); if(/undefined|NaN|object/.test(T)) o.bad.push(k+" 글 "+T); if(!Number.isFinite(w)) o.bad.push(k+" 세기");
    mb=mbCreate("beccaria",{}); mbStartScene(); mbAnswer(true); const L=mbLive("ally"), e=mbLive("enemy")[0]; mb.x[e.id].cu.hp=e.hp=e.maxHp=999; mbGive(e,"burn",4); mbGive(e,"focus",1);
    L.forEach(u=>{ u.light=1; mb.x[u.id].cu.hp-=9; mb.x[u.id].cu.st-=6; if(k==="cleanse"||k==="shift") mbGive(u,"burn",2); mbSync(u); mb.x[u.id].handIds=[P.id]; u.dice.forEach((d,i)=>{ if(!i) mbAssign(u.id,0,P.id,{unit:e.id,die:null}); }); });
    const ev=mbResolve(); o.fired[k]=ev.flatMap(x=>x.fx||[]).filter(x=>x.kind===k||(k==="shift"||k==="spread"||k==="steal")&&x.kind==="give"&&x.from).length; delete PAGE_BY[P.id]; delete PAGE_BY[P.id+"~copy"]; }
  return o;`);
ok(!b.miss.length, "값 예시가 모든 효과에 있음", b.miss); ok(Object.values(b.fired).every(n => n > 0) && !b.bad.length, "모든 효과가 실제 교환에서 발동하고 글·세기가 멀쩡함", b);
/* 2026-12-25 새 상태 넷·주사위 성질 둘: 실제 교환에서 */
const d = J(`const o={}; const go=(dice,prep,extra)=>{ const P={id:"t-x",name:"시험",cost:0,dice,...(extra||{})}; PAGE_BY[P.id]=P; mb=mbCreate("beccaria",{}); mbStartScene(); mbAnswer(true); const L=mbLive("ally"), e=mbLive("enemy")[0]; mb.x[e.id].cu.hp=e.hp=e.maxHp=999; mbLive("enemy").forEach(x=>x.dice=[]); mb.x[e.id].cu.st=mb.x[e.id].cu.stMax=e.maxStagger=999; mbLive("enemy").forEach(x=>x.dice=[]);
    prep&&prep(L,e); mb.x[L[0].id].handIds=[P.id]; mbAssign(L[0].id,0,P.id,{unit:e.id,die:null}); const ev=mbResolve(); delete PAGE_BY[P.id]; return {ev:ev.filter(x=>x.steps&&x.steps.length),fx:ev.flatMap(x=>x.fx||[]),u:L[0],e,gm:(mb.gmEvents||[]).slice()}; };
  const cut={type:"참격",min:5,max:5}, dmg=r=>r.ev.flatMap(x=>x.steps).reduce((t,s)=>t+s.events.filter(e=>e.kind==="hit"&&e.target==="G").reduce((a,e)=>a+e.hp,0),0);
  const plain=go([cut]); let base=dmg(plain); o.base=base;
  { const r=go([cut],(L,e)=>mbGive(e,"barrier",3)), c=r.fx.filter(f=>f.kind==="cover").reduce((t,f)=>t+f.n,0); o.barrier=[c===3,dmg(r)>0,r.e.hp===999-dmg(r),mbSt(r.e,"barrier")===0,r.ev[0].steps[0].snap.gHp===r.e.hp]; }
  { const r=go([{type:"참격",min:1,max:1}],(L,e)=>{ mbGive(e,"barrier",10); }), c=r.fx.filter(f=>f.kind==="cover").reduce((t,f)=>t+f.n,0); o.barrierKeep=[dmg(r)===0,r.e.hp===999,c>0&&mbSt(r.e,"barrier")===10-c]; }
  { const r=go([cut,{...cut}],(L,e)=>mbGive(e,"mark",4)); const v=r.ev[0].steps.map(s=>s.pRange[0]); o.mark=[v[0]-v[1]===4,mbSt(r.e,"mark")===0]; }
  { const r=go([{type:"참격",min:1,max:9},{type:"방어",min:1,max:9}],(L,e)=>mbGive(L[0],"focus",3)); o.focus=[r.ev[0].steps.length===1,r.ev[0].steps.every(s=>s.pd.roll===s.pRange[1]&&s.pRange[1]>=9),mbSt(r.u,"focus")===1]; }
  { const r=go([cut],(L,e)=>mbGive(e,"burn",5)); o.burn=[r.e.hp===999-dmg(r)-5,mbSt(r.e,"burn")===2,r.gm.some(g=>g.kind==="burn"&&g.hp===5)]; }
  { const r=go([cut],(L,e)=>{ mbGive(L[1],"burn",9); mb.x[L[1].id].cu.hp=L[1].hp=4; }); o.burnSafe=[mbLive("ally")[1].hp===1,!mb.outcome]; }
  { const r=go([cut,{...cut,rise:2},{...cut,rise:2}]); const v=r.ev[0].steps.map(s=>s.pRange[0]); o.rise=[v[1]-v[0]===2,v[2]-v[0]===4]; }
  { let good=true; for(let i=0;i<30;i++){ const r=go([{type:"참격",min:1,max:9},{type:"관통",min:1,max:9,carry:true}]); const v=r.ev[0].steps.map(s=>s.pd.roll); if(v[1]<v[0]) good=false; } o.carry=[good]; }
  { let L0,e0; go([cut],(L,e)=>{ L0=L[0]; e0=e; const w=x=>mbPowerOn(x,L[0],e); o.power=[!w({when:"foeBad"}),!w({when:"hurt"}),!w({when:"barrier"}),!w({when:"combo",n:2})]; mbGive(e,"burn",1); mbGive(L[0],"barrier",1); L[0].hp=1; mb.combo=2; o.power.push(w({when:"foeBad"}),!w({when:"foeBad",n:2}),w({when:"hurt"}),w({when:"barrier"}),w({when:"combo",n:2}),w({when:"outnumbered"})===(mbLive("enemy").length>mbLive("ally").length)); L[0].hp=L[0].maxHp; }); }
  o.tags=pageTags({dice:[cut,{...cut,rise:2},{...cut,carry:true}],fx:[]},x=>x).join(" · "); o.die=pageDieWorth({dice:[cut,{...cut,rise:2},{...cut,carry:true}]}); return o;`);
ok(Object.entries(d).every(([k, v]) => !Array.isArray(v) || v.every(Boolean)) && d.base > 0 && d.tags.includes("이길수록") && d.die > 0, "화상·덮개·표식·집중과 이어받는 주사위(rise·carry)", d);
/* 2026-12-31 적합: 같은 손님 책에서 나온 장서복을 입으면 책장 주사위 +1. 보스 책장·다른 손님 책장은 그대로 */
const ft = J(`const bossBad=[],none=[]; for(const g of WEAK_POINTS){ const l=BOOK_POOLS[g.id]; for(const e of l) if(e.k==="page"){ const n=KEY_PAGES.filter(k=>pageFit(PAGE_BY[e.id],k.id)).length; if(g.boss?n>0&&PAGE_BY[e.id].sourceGuest===g.id:n<1) (g.boss?bossBad:none).push(e.id); } }
  const go=kid=>{ libsEquipKey(save,"kyu",kid); mb=mbCreate("beccaria",{rng:()=>.4}); mbStartScene(); const u=mbLive("ally").find(x=>x.libId==="kyu"), e=mbLive("enemy")[0], id="crime-and-punishment"; u.light=u.maxLight=9; u.emotion=5; const pre=mbCardInfo(id,u.id).dice[0]; mbAnswer(true); u.emotion=0; e.hp=e.maxHp=mb.x[e.id].cu.hp=999;
    u.emotion=5; mb.x[u.id].handIds=[id]; mbAssign(u.id,0,id,{unit:e.id,die:null}); const c=mbCardInfo(id,u.id), s=mbResolve().filter(x=>x.steps).flatMap(x=>x.steps).find(s=>s.pRange); return {pre:pre.min,c:c.dice[0].min,fit:c.fit,r:s&&s.pRange[0]}; };
  return {bossBad,none,a:go("novice"),b:go("classical-robe")};`);
ok(!ft.bossBad.length && !ft.none.length && !ft.a.fit && ft.b.fit && ft.b.pre === ft.a.pre + 1 && ft.b.c === ft.a.c + 1 && ft.b.r === ft.a.r + 1 && ft.b.c === ft.b.r, "적합: 맞는 장서복이면 +1(손패 표시 = 실제 굴림), 보스 책장은 맞는 옷이 없음", ft);
/* 2026-12-29 펫(곁눈): 부른 다음 막부터 3막, 정답 막에만, [적중] 상태 한 번 더 */
const pt = J(`const o={}, one=(right,n,fx,setup)=>{ const P={id:"t-p",name:"시험",cost:0,dice:[{type:"참격",min:5,max:5}],fx}; PAGE_BY[P.id]=P; mb=mbCreate("beccaria",{}); const res=[]; let u,e;
    for(let s=0;s<n;s++){ mbStartScene(); mbAnswer(s===0||right); u=mbLive("ally")[0]; e=mbLive("enemy")[0]; for(const x of mb.battle.units){ if(x.side==="enemy"){ x.dice=[]; x.maxHp=x.maxStagger=999; const c=mb.x[x.id].cu; c.hp=c.hpMax=x.hp=999; c.st=c.stMax=999; c.stag=0; x.status=[]; } }
      if(s===0) PAGE_FX.pet.run({u,out:[]},{pet:3}); mb.x[u.id].handIds=[P.id]; mbAssign(u.id,0,P.id,{unit:e.id,die:null}); setup&&setup(u); const ev=mbResolve().filter(x=>x.steps&&x.steps.length)[0];
      res.push({n:ev.steps.length,pet:!!(ev.steps[ev.steps.length-1].aDie||{}).pet,give:ev.fx.filter(f=>f.kind==="give").reduce((a,f)=>a+f.n,0),light:ev.fx.filter(f=>f.kind==="light").length,left:mbPetLeft(u)}); }
    delete PAGE_BY[P.id]; return res; };
  const bleed=[{on:"hit",give:"bleed",n:2}]; o.right=one(true,5,bleed); o.wrong=one(false,3,bleed); o.light=one(true,2,[{on:"hit",light:1}],u=>u.light=0); return o;`);
ok(pt.right.map(r => r.n).join() === "1,2,2,2,1" && pt.right.map(r => r.give).join() === "2,4,4,4,2" && pt.right[1].pet && pt.right.map(r => r.left).join() === "3,3,2,1,0" && pt.wrong.every(r => r.n === 1 && r.give === 2) && pt.light[1].n === 2 && pt.light[1].light === 1, "곁눈: 다음 막부터 3막·정답 막에만 끝 주사위, [적중] 상태는 한 번 더·빛은 그대로", pt);
/* 2026-12-31 골라 굴리기(pick)·견본(shots) */
const ps = J(`const o={}, run=(right,dice,power)=>{ const P={id:"t-q",name:"시험",cost:0,dice,...(power?{power}:{})}; PAGE_BY[P.id]=P; mb=mbCreate("beccaria",{}); mbStartScene(); mbAnswer(right); const L=mbLive("ally"), e=mbLive("enemy")[0]; mbLive("enemy").forEach(x=>x.dice=[]); const c=mb.x[e.id].cu; c.hp=e.hp=e.maxHp=999; c.st=c.stMax=e.maxStagger=999;
    for(const a of L){ mb.x[a.id].handIds=[P.id]; mbAssign(a.id,0,P.id,{unit:e.id,die:null}); } const ev=mbResolve().filter(x=>x.steps&&x.steps.length); delete PAGE_BY[P.id]; return ev.map(x=>x.steps[0]); };
  const mean=(right,pick)=>{ let t=0,n=0; for(let i=0;i<150;i++) for(const s of run(right,[{type:"참격",min:1,max:9,...(pick?{pick:true}:{})}])){ t+=(s.pd.roll-s.pRange[0])/(s.pRange[1]-s.pRange[0]); n++; } return t/n; };
  o.mean=[mean(false,false),mean(false,true),mean(true,true)]; o.rolls=[false,true].flatMap(r=>run(r,[{type:"참격",min:1,max:9,pick:true}]).map(s=>[s.aDie.rolls.length,Math.max(...s.aDie.rolls)===s.aDie.value,r])); o.lows=run(true,[{type:"참격",min:5,max:5}],{when:"shots",n:2,add:2}).map(s=>s.pRange[0]); return o;`);
ok(Math.abs(ps.mean[0] - .5) < .06 && ps.mean[1] > ps.mean[0] + .08 && ps.mean[2] > ps.mean[1] + .02, "골라 굴리기: 두 번 중 나은 눈, 정답 막엔 세 번", ps.mean);
ok(ps.rolls.length && ps.rolls.every(([n, top, r]) => n === (r ? 3 : 2) && top), "골라 굴리기: 굴린 눈이 모두 남고 값은 그중 가장 큰 눈", ps.rolls);
ok(ps.lows.length >= 3 && ps.lows[0] === ps.lows[1] && ps.lows[2] === ps.lows[0] + 2, "견본: 이번 막 먼저 쓰인 책장이 둘이면 셋째부터 위력", ps.lows);
/* 2027-01-01 쓸수록(grow)·앞 눈에 따라(pair)·맞선 눈 베끼기(forge) */
const gp = J(`const o={}, P={id:"t-g",name:"시험",cost:0,fx:[]}; PAGE_BY[P.id]=P;
  const run=(dice,n)=>{ P.dice=dice; mb=mbCreate("beccaria",{}); const out=[]; for(let s=0;s<n;s++){ mbStartScene(); mb.cur.isKey=false; /* 핵심 문제는 오답 벌점이 커서 범위가 달라진다 */ mbAnswer(false); const u=mbLive("ally")[0], e=mbLive("enemy")[0]; for(const x of mb.battle.units){ x.status=[]; x.emotion=0; if(x.side==="enemy"){ x.dice=[]; x.maxHp=x.maxStagger=999; const c=mb.x[x.id].cu; c.hp=c.hpMax=x.hp=999; c.st=c.stMax=999; c.stag=0; } }
      mb.x[u.id].handIds=[P.id]; mbAssign(u.id,0,P.id,{unit:e.id,die:null}); const ev=mbResolve().filter(x=>x.ally===u.id&&x.steps&&x.steps.some(s=>s.pd))[0]; out.push(ev.steps.filter(s=>s.pd)); } return out; };
  o.grow=run([{type:"참격",min:2,max:4,grow:true}],4).map(s=>s[0].pRange);
  o.hi=run([{type:"참격",min:9,max:9},{type:"참격",min:4,max:6,pair:{at:5,add:2,sub:1}}],1)[0].map(s=>s.pRange); o.lo=run([{type:"참격",min:1,max:1},{type:"참격",min:4,max:6,pair:{at:5,add:2,sub:1}}],1)[0].map(s=>s.pRange);
  o.alone=run([{type:"참격",min:2,max:4,forge:true}],1)[0][0].pRange; const f=DIE_FX.forge.range({},2,4,[],"P","pd",{vs:[5,9]}); o.forge=[f,DIE_FX.forge.range({},2,12,[],"P","pd",{vs:[1,3]})];
  { mb=mbCreate("beccaria",{}); mbStartScene(); mbAnswer(true); P.dice=[{type:"참격",min:1,max:1,forge:true}]; const u=mbLive("ally")[0]; const e=mbLive("enemy").find(x=>x.dice.length); mb.x[u.id].handIds=[P.id]; u.dice[0].speed=99; mbAssign(u.id,0,P.id,{unit:e.id,die:0}); const s=mbResolve().filter(x=>x.steps&&x.ally===u.id).flatMap(x=>x.steps).find(s=>s.pRange&&s.gRange); o.clash=s&&s.gRange?[s.pRange,s.gRange]:null; }
  delete PAGE_BY[P.id]; return o;`);
ok(gp.grow.map(r => r.join("~")).join() === "1~3,2~3,3~3,3~3", "쓸수록: 쓴 횟수만큼 최솟값, 최댓값은 그대로", gp.grow);
ok(gp.hi[1][0] - gp.lo[1][0] === 3 && gp.hi[1][1] - gp.lo[1][1] === 3, "앞 눈에 따라: 높으면 +2, 낮으면 −1", [gp.hi, gp.lo]);
ok(gp.alone.join() === "1,3" && gp.forge.map(r => r.join("~")).join() === "6~10,2~12" && gp.clash && gp.clash[0][0] === gp.clash[1][0] + 1 && gp.clash[0][1] === gp.clash[1][1] + 1, "맞선 눈 베끼기: 범위 +1, 내 범위가 높으면 그대로, 맞설 주사위가 없으면 그대로", [gp.alone, gp.forge, gp.clash]);
const c = J(`return [pageFxErrors({fx:[{on:"hit",give:"없는상태"}]},true),pageFxErrors({fx:[{on:"언제",light:1}]},true),pageFxErrors({fx:[{on:"use",draw:1}]},false),pageFxErrors({fx:[{on:"use",dorw:1}]},true),pageFxErrors({power:{when:"x"}},true),gmRuleErrors({gimmick:{nigth:{}},enemies:[]}),gmRuleErrors({gimmick:{flee:{key:"없음"}},enemies:[{key:"a"}]})].map(x=>x.length);`);
ok(c.every(n => n > 0), "잘못 적은 책장·기믹을 검사가 잡음", c);
console.log("fails", fails); process.exitCode = fails ? 1 : 0;
