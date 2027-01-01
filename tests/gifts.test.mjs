import { chromium } from "playwright-core";
import { LIB_ROOT, launchBrowser } from "./lib/browser.mjs";
import { createServer } from "http";
import { readFileSync, existsSync } from "fs";
import { extname, join, normalize } from "path";
const ROOT=LIB_ROOT;
const MIME={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".woff2":"font/woff2",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".webp":"image/webp",".mp3":"audio/mpeg"};
const server=createServer((q,r)=>{const u=decodeURIComponent((q.url||"/").split("?")[0]);const a=normalize(join(ROOT,u==="/"?"/index.html":u));if(!a.startsWith(ROOT)||!existsSync(a)){r.writeHead(404);return r.end();}r.writeHead(200,{"content-type":MIME[extname(a)]||"application/octet-stream"});r.end(readFileSync(a));});
await new Promise(r=>server.listen(+(process.env.PORT||0),"127.0.0.1",r)); const URL="http://127.0.0.1:"+server.address().port+"/";
const b=await launchBrowser(chromium,{noDraw:true,args:["--no-sandbox"]});
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage(); const errs=[]; p.on("pageerror",e=>errs.push(e.message)); p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
let fails=0; const ok=(c,n,o)=>{if(!c)fails++;console.log(c?"PASS":"FAIL",n,o===undefined?"":JSON.stringify(o));};
const boot=async()=>{ await p.goto(URL); await p.waitForFunction(()=>window.__studyGame&&window.__studyGame.libs); };
await boot();
await p.evaluate(()=>{ localStorage.removeItem(__studyGame.acq.SAVE_KEY); }); await boot();
/* 기프트 조건부 효과 (2026-12-12) */
const STAT_GUESTS=["pomodoro","active-recall","spaced-repetition","metacognition","beccaria","three-conditions"];
const d=await p.evaluate((SG)=>{ const D=__studyGame.data, GF=__studyGame.gifts;
  const E=D.EGO_GIFTS, eff=E.filter(g=>g.eff), stat=E.filter(g=>!g.eff);
  const ON=["correct","key","wrong","combo","win","lose","hit","hurt","break","kill","low"], DO=["heal","calm","light","draw","emo","str","prot","haste","feeble","frag","bind","bleed","para"], EX=["win","lose","hit","break"];
  const bad=eff.filter(g=>{ const e=g.eff; return g.perk||!ON.includes(e.on)||!DO.includes(e.do)||!(e.k>=1&&e.k<=2)||(e.on==="combo"&&!(e.n>=2))||(e.to==="foe"&&!EX.includes(e.on))||(e.to&&!["self","foe"].includes(e.to)); }).map(g=>g.id);
  const texts=eff.map(g=>GF.giftEffText(g,false)), vtexts=eff.map(g=>GF.giftEffText(g,true));
  return {nEff:eff.length,nStat:stat.length,statOk:stat.every(g=>SG.includes(g.guestId)&&g.perk),effGuests:eff.every(g=>!SG.includes(g.guestId)),bad,big:eff.filter(g=>g.eff.k===2).length,
    textOk:texts.every(t=>t&&!/(해|하세요|요)$/.test(t)),vdiff:eff.every((g,i)=>g.eff.to==="foe"?texts[i]===vtexts[i]:texts[i]!==vtexts[i]),sample:[texts[0],vtexts[0]]}; },STAT_GUESTS);
ok(d.nEff===93&&d.nStat===18&&d.statOk&&d.effGuests,"data: 93 eff / 18 perk",d);
ok(d.bad.length===0&&d.big<=5,"data: eff 형식·크기",{bad:d.bad,big:d.big});
ok(d.textOk&&d.vdiff,"text: 효과 한 줄, 선명하면 자기 쪽 숫자만 다름",d.sample);
const e=await p.evaluate(()=>{ const s=__studyGame.save, GF=__studyGame.gifts, D=__studyGame.data, now=Date.now();
  const g=D.EGO_GIFTS.find(x=>x.id==="legal-scroll"), L=GF.libOf(s,"kyu"), set=D.EGO_GIFTS.filter(x=>x.guestId==="legality");
  L.gifts.owned=set.map(x=>x.id); L.gifts.equipped={[g.slot]:g.id};
  const one=GF.giftEffects(s,"kyu",now);
  s.vivid={legality:now+1000}; const vOn=GF.giftEffects(s,"kyu",now);
  s.vivid={legality:now-1}; const vOff=GF.giftEffects(s,"kyu",now);
  L.gifts.equipped=Object.fromEntries(set.map(x=>[x.slot,x.id])); const full=GF.giftEffects(s,"kyu",now), tot=GF.giftTotals(s,"kyu");
  s.vivid={legality:now+1000}; const both=GF.giftEffects(s,"kyu",now);
  delete s.vivid; L.gifts.equipped={손:"sand-heart"}; const old=GF.giftEffects(s,"kyu",now), oldT=GF.giftTotals(s,"kyu"), lab=__studyGame.bonusLabel(oldT);
  return {one:one.map(x=>[x.id,x.k]),base:g.eff.k,vOn:vOn[0]&&vOn[0].k,vOff:vOff[0]&&vOff[0].k,full:full.map(x=>x.k),fullBase:set.map(x=>x.eff.k),totHp:tot.hp,sets:tot.sets,both:both.map(x=>x.k),old:old.length,oldHp:oldT.hp,lab}; });
ok(e.one.length===1&&e.one[0][1]===e.base,"effects: equip → giftEffects",e.one);
ok(e.vOn===e.base+1&&e.vOff===e.base,"vivid: window",e);
ok(JSON.stringify(e.full)===JSON.stringify(e.fullBase.map(k=>k+1))&&!e.totHp,"vivid: full set (+1, setBonus 없음)",e);
ok(JSON.stringify(e.both)===JSON.stringify(e.full),"vivid: 겹쳐도 +1만",e);
ok(e.old===0&&e.oldHp===2&&/체력 \+2/.test(e.lab),"old save: perk 기프트는 예전 그대로",e);

/* 전투 발동 (Task 2) */
const setup=`(gid)=>{ const G=__studyGame, s=G.save, D=G.data, GF=G.gifts; let a=7; const rng=()=>{a=(a*16807)%2147483647; return a/2147483647;};
  G.libs.sync(s); G.libs.setParty(s,["kyu"]); const g=D.EGO_GIFTS.find(x=>x.id===gid), L=GF.libOf(s,"kyu"); L.gifts.owned=[gid]; L.gifts.equipped={[g.slot]:gid}; delete s.vivid;
  const A=G.battleApi; A.create("legality",{rng}); return A; }`;
const t2=await p.evaluate((S)=>{ const mk=eval(S), out={};
  let A=mk("kinship-knot"); let m=A.mb, u=m.battle.units.find(x=>x.side==="ally"), X=m.x[u.id];   /* key → heal 2 */
  X.cu.hp-=5; m.cur={...(m.cur||{}),isKey:true}; A.answer(true); out.keyHeal=X.cu.hp-(X.cu.hpMax-5); out.uHp=u.hp===X.cu.hp; out.ping=(m.giftPings||[]).slice();
  out.again=A.giftFire(u.id,"key"); out.log=m.log.some(l=>/기프트|핵심 정답 ·/.test(l));
  A=mk("kinship-knot"); m=A.mb; u=m.battle.units.find(x=>x.side==="ally"); X=m.x[u.id]; A.giftFire(u.id,"key"); out.cap=X.cu.hp===X.cu.hpMax;
  A=mk("protection-gear"); m=A.mb; u=m.battle.units.find(x=>x.side==="ally"); X=m.x[u.id]; X.cu.hp=0; A.giftFire(u.id,"hurt"); out.dead=X.cu.hp;
  A=mk("bid-fairness-scale"); m=A.mb; u=m.battle.units.find(x=>x.side==="ally"); X=m.x[u.id]; X.cu.st=X.cu.stMax-1; A.giftFire(u.id,"low"); out.calmCap=X.cu.st===X.cu.stMax;
  A=mk("legal-scroll"); m=A.mb; u=m.battle.units.find(x=>x.side==="ally"); X=m.x[u.id]; A.giftFire(u.id,"key"); out.draw=X.pendingDraw;
  A=mk("legal-tablet"); m=A.mb; u=m.battle.units.find(x=>x.side==="ally"); X=m.x[u.id]; A.giftFire(u.id,"hurt"); out.prot=(u.status||[]).filter(s=>s.id==="prot"&&s.pending).reduce((t,s)=>t+s.stacks,0);
  A=mk("door-knob-charm"); m=A.mb; out.fresh=m.x[m.battle.units.find(x=>x.side==="ally").id].gifts.length;   /* hit → haste: 실제 교환에서 */
  let hits=0, fxLeak=0, sc=0; while(!m.outcome&&sc<20){ sc++; A.answer(true); const al=m.battle.units.filter(x=>x.side==="ally"&&x.hp>0), en=m.battle.units.filter(x=>x.side==="enemy"&&x.hp>0);
    for(const a of al){ const hand=A.hand(a.id).slice(); a.dice.forEach((d,i)=>{ const c=hand.find(cid=>{ const P=A.cardOf(cid); return P&&P.cost<=a.light; }); if(c&&en[0]){ hand.splice(hand.indexOf(c),1); A.assign(a.id,i,c,{unit:en[0].id,die:0}); } }); }
    const ev=A.resolve()||[]; for(const r of ev){ if((r.giftPings||[]).length) hits++; for(const f of r.fx||[]) if(f.kind==="gift") fxLeak++; } if(!m.outcome) A.nextScene(); }
  out.exHits=hits; out.fxLeak=fxLeak; return out; },setup);
ok(t2.keyHeal===2&&t2.uHp&&t2.ping.length===1,"fire: key heal (+ ping)",t2);
ok(t2.again===false&&!t2.log,"fire: 막당 한 번, 로그 없음",t2);
ok(t2.cap&&t2.calmCap,"fire: cap",t2);
ok(t2.dead===0,"fire: dead",t2);
ok(t2.draw===1&&t2.prot===1,"fire: next scene (draw, 상태)",t2);
ok(t2.fresh===1&&t2.exHits>0&&t2.fxLeak===0,"silent: 교환 giftPings, fx 흔적 없음",t2);

/* 사서 한 명은 한 막에 하나만 · 기프트 상태는 겹치지 않음 (시뮬 2026-12-12) */
const one=await p.evaluate(()=>{ const G=__studyGame, s=G.save, D=G.data, GF=G.gifts, A=G.battleApi;
  G.libs.sync(s); G.libs.setParty(s,["kyu"]); const L=GF.libOf(s,"kyu"), ids=["greatest-badge","prefrontal-compass"]; L.gifts.owned=ids; L.gifts.equipped=Object.fromEntries(ids.map(id=>[D.EGO_GIFTS.find(g=>g.id===id).slot,id])); delete s.vivid;
  A.create("legality",{rng:Math.random}); const m=A.mb, u=m.battle.units.find(x=>x.side==="ally"), X=m.x[u.id]; A.answer(true); const used=X.giftUsed.size;
  A.nextScene(); const reset=X.giftUsed.size;
  const e=m.battle.units.find(x=>x.side==="enemy"); m.giftSt={}; X.gifts=[{id:"t1",on:"hit",do:"frag",k:1,to:"foe"}]; X.giftUsed=new Set(); A.giftFire(u.id,"hit",e.id);
  X.giftUsed=new Set(); A.giftFire(u.id,"hit",e.id); const frag=(e.status||[]).filter(x=>x.id==="frag").reduce((t,x)=>t+x.stacks,0);
  return {used,reset,frag}; });
ok(one.used===1&&one.reset===0,"한 막에 기프트 하나만, 다음 막 다시",one);
ok(one.frag===1,"기프트 상태는 한 막에 대상마다 겹치지 않음",one);
const noop=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi; A.create("legality",{rng:Math.random}); const m=A.mb, u=m.battle.units.find(x=>x.side==="ally"), X=m.x[u.id];
  X.gifts=[{id:"h",on:"correct",do:"heal",k:1,to:"self"},{id:"w",on:"win",do:"draw",k:1,to:"self"}]; X.giftUsed=new Set(); m.giftPings=[];
  const f1=A.giftFire(u.id,"correct"), used1=X.giftUsed.size, pings=m.giftPings.length; const f2=A.giftFire(u.id,"win"); return {f1,used1,pings,f2,draw:X.pendingDraw}; });
ok(!noop.f1&&noop.used1===0&&noop.pings===0&&noop.f2&&noop.draw===1,"아무것도 안 바뀌는 효과는 한 번을 쓰지 않고 빛도 없음",noop);
/* 선명함 기록 (Task 4) */
const t4=await p.evaluate(()=>{ const G=__studyGame, s=G.save, A=G.battleApi, DAY=864e5, out={};
  G.libs.sync(s); G.libs.setParty(s,["kyu"]);
  const win=(gid,due)=>{ if(!s.conqueredIds.includes(gid)) s.conqueredIds.push(gid); s.mastery={...(s.mastery||{}),[gid]:{stars:1,at:Date.now()-5*DAY,due:due}}; delete s.vivid;
    A.create(gid,{rng:Math.random}); A.mb.outcome="win"; const r=A.settle(); return {r:!!r,v:{...(s.vivid||{})}}; };
  const w1=win("legality",Date.now()-1000); out.revisit=Math.round(((w1.v.legality||0)-Date.now())/DAY);
  const w2=win("legality",Date.now()+5*DAY); out.notDue=w2.v.legality||0;
  s.conqueredIds=s.conqueredIds.filter(x=>x!=="bentham"); delete s.mastery.bentham; delete s.vivid; A.create("bentham",{rng:Math.random}); A.mb.outcome="win"; A.finish?A.finish():s.conqueredIds.push("bentham"); A.settle(); out.first=Math.round((((s.vivid||{}).bentham||0)-Date.now())/DAY);
  const w3=win("business-boss",Date.now()-1000); out.bossV=Object.keys(w3.v).sort();
  s.mastery={...s.mastery,legality:{stars:1,at:0,due:Date.now()-1000}}; delete s.vivid; A.create("legality",{rng:Math.random}); A.mb.outcome="lose"; A.settle(); out.lose=Object.keys(s.vivid||{}).length;
  return out; });
ok(t4.revisit===7,"settle: revisit win → 7일 선명",t4);
ok(t4.first===7,"settle: 처음 이긴 손님도 7일 선명",t4);
ok(t4.notDue===0&&t4.lose===0,"settle: 재방문 아님·짐 → 그대로",t4);
ok(t4.bossV.length>=3&&!t4.bossV.includes("business-boss"),"settle: boss → 하위 손님 모두",t4);
ok(errs.length===0,"no page errors",errs);
console.log("fails",fails); await b.close(); server.close(); process.exit(fails?1:0);
