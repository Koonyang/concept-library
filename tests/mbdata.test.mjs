/* 주사위 비율 변동(COMBAT.pct, 1:1·다대다 공통), 다대다 카드 데이터(cardInfo usable/reason/emotionReq), 감정 단계 거부, 배치 되돌리기(unassign 빛 환불·onUnassign·자동 진행 없음) */
import { chromium } from "playwright-core";
import { LIB_ROOT, launchBrowser } from "./lib/browser.mjs";
import { createServer } from "http";
import { readFileSync, existsSync } from "fs";
import { extname, join, normalize } from "path";
const ROOT=LIB_ROOT;
const MIME={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".woff2":"font/woff2",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".webp":"image/webp",".mp3":"audio/mpeg"};
const server=createServer((q,r)=>{const u=decodeURIComponent((q.url||"/").split("?")[0]);const a=normalize(join(ROOT,u==="/"?"/index.html":u));if(!a.startsWith(ROOT)||!existsSync(a)){r.writeHead(404);return r.end();}r.writeHead(200,{"content-type":MIME[extname(a)]||"application/octet-stream"});r.end(readFileSync(a));});
await new Promise(r=>server.listen(0,"127.0.0.1",r)); const BASE="http://127.0.0.1:"+server.address().port+"/";
const b=await launchBrowser(chromium,{noDraw:true,joinSaves:true,args:["--no-sandbox"]});
let fails=0; const ok=(c,n,o)=>{if(!c)fails++;console.log(c?"PASS":"FAIL",n,o===undefined?"":JSON.stringify(o).slice(0,700));};
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage(); const errs=[]; p.on("pageerror",e=>errs.push(e.message)); p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
await p.goto(BASE); await p.waitForFunction(()=>window.__studyGame&&window.__studyGame.battleApi);
await p.evaluate(()=>localStorage.clear()); await p.goto(BASE); await p.waitForFunction(()=>window.__studyGame&&window.__studyGame.battleApi);

/* ---------- 1) 비율 변동 ---------- */
const r=await p.evaluate(()=>{ const E=__studyGame.engine, P=E.playerDieRange, G=E.guestDieRange, d={type:"참격",min:6,max:9};
  return {pct:E.COMBAT.pct, right:P(d,true,false,0,0), wrong:P(d,false,false,0,0), keyRight:P(d,true,true,0,0), keyWrong:P(d,false,true,0,0), emo2:P(d,true,false,2,0), emoWrong:P(d,false,false,4,0),
    dieMin:P(d,true,false,0,1), small:P({min:1,max:2},true,false,0,0), smallW:P({min:1,max:2},false,false,0,0),
    gRight:G(d,true,false), gWrong:G(d,false,false), gKeyWrong:G(d,false,true), gKeyRight:G(d,true,true)}; });
const eq=(a,b)=>a&&a[0]===b[0]&&a[1]===b[1];
ok(JSON.stringify(r.pct)===JSON.stringify({right:0.2,wrong:0.2,keyRight:0.3,keyWrong:0.3,emotionPer:0.05,guestRight:0.2,guestKeyWrong:0.2}),"COMBAT.pct constants",r.pct);
ok(eq(r.right,[7,11]),"6~9 normal correct (emotion 0) → 7~11",r.right);
ok(eq(r.wrong,[5,7]),"6~9 normal wrong → 5~7",r.wrong);
ok(eq(r.keyRight,[8,12])&&eq(r.keyWrong,[4,6]),"key: correct 8~12, wrong 4~6",{kr:r.keyRight,kw:r.keyWrong});
ok(eq(r.emo2,[8,12])&&eq(r.emoWrong,[5,7]),"emotion adds 5%/stage only when correct",{e2:r.emo2,ew:r.emoWrong});
ok(eq(r.dieMin,[8,11]),"dieMin still adds to the low end",r.dieMin);
ok(eq(r.small,[2,3])&&eq(r.smallW,[1,1]),"each end moves at least 1, floor 1, hi≥lo",{s:r.small,w:r.smallW});
ok(eq(r.gRight,[5,7])&&eq(r.gWrong,[6,9])&&eq(r.gKeyWrong,[7,11])&&eq(r.gKeyRight,[5,7]),"guest: correct −20%, normal wrong unchanged, key wrong +20%",{r:r.gRight,w:r.gWrong,kw:r.gKeyWrong});

/* ---------- 2) 다대다 카드 데이터 ---------- */
await p.evaluate(()=>{ const G=__studyGame, s=G.save; s.unlockedKeyIds=["novice","reading-room","midnight","archivist","classical-robe"]; G.libs.equipKey(s,"lib2","archivist"); G.libs.setParty(s,["kyu","lib2"]); G.battleApi.begin("beccaria"); });
await p.waitForTimeout(900);
const c=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, B=G.battle, U=id=>B.units.find(u=>u.id===id), X=A.internals().a1, E=G.engine;
  const emoCard=E.COMBAT_PAGES.find(x=>(x.emotion||0)>=2), cheap=E.COMBAT_PAGES.find(x=>!(x.emotion||0)&&(x.cost||0)>=2);
  A.answer(true); X.handIds.splice(0,X.handIds.length,"turn-page",emoCard.id,cheap.id); const u=U("a1"); u.emotion=0; u.light=1;
  const i1=A.cardInfo(emoCard.id,"a1"), i2=A.cardInfo(cheap.id,"a1"), i3=A.cardInfo("turn-page","a1");
  const rej=A.assign("a1",0,emoCard.id,{unit:"e1",die:0});
  u.emotion=2; u.light=9; const i4=A.cardInfo(emoCard.id,"a1"); const acc=A.assign("a1",0,emoCard.id,{unit:"e1",die:0}); if(acc.ok) A.unassign("a1",0);
  return {emo:{id:emoCard.id,req:emoCard.emotion},i1:{req:i1.emotionReq,u:i1.usable,r:i1.reason},i2:{u:i2.usable,r:i2.reason,cost:i2.cost},i3:{u:i3.usable,r:i3.reason},rej,i4:{u:i4.usable,r:i4.reason},acc,emotion:u.emotion}; });
ok(c.i1.req===c.emo.req&&c.i1.u===false&&c.i1.r==="emotion","emotion-locked card: emotionReq, usable:false, reason 'emotion'",c);
ok(c.i2.u===false&&c.i2.r==="light"&&c.i3.u===true&&c.i3.r===null,"light check: too expensive → 'light', affordable → usable",c);
ok(c.rej.ok===false&&c.rej.reason==="emotion"&&c.i4.u===true&&c.acc.ok===true,"assign refuses below the emotion stage; allowed once unit.emotion reaches it",c);

/* ---------- 3) 배치 되돌리기 ---------- */
const un=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, B=G.battle, U=id=>B.units.find(u=>u.id===id), X=A.internals().a1, X2=A.internals().a2;
  if(!A.internals().a2) return {noA2:Object.keys(A.internals()),party:G.save.party}; const got=[]; A.hooks.onUnassign.push((m,e)=>got.push(e)); const as=[]; A.hooks.onAssign.push((m,e)=>as.push(e));
  X.handIds.splice(0,X.handIds.length,"turn-page","cover-slam"); X2.handIds.splice(0,X2.handIds.length,"turn-page","focus-line");
  U("a1").emotion=0; U("a1").light=3; U("a2").light=3;
  const l0=U("a1").light;
  const r1=A.assign("a1",0,"cover-slam",{unit:"e1",die:0}), r2=A.assign("a1",1,"turn-page",{unit:"e1",die:null}), r3=A.assign("a2",0,"turn-page",{unit:"e1",die:null}), r4=A.assign("a2",1,"focus-line",{unit:"e1",die:null});
  const after=U("a1").light, phaseAll=B.phase;
  const u1=A.unassign("a1",0);
  return {r:[r1.ok,r2.ok,r3.ok,r4.ok],l0,after,back:U("a1").light,cost:G.engine.PAGE_BY["cover-slam"].cost,u1,inHand:X.handIds.includes("cover-slam"),die:U("a1").dice[0],got,as:as.length,phaseAll,phase:B.phase}; });
ok(un.r.every(Boolean)&&un.phaseAll==="assign","assigning every die does not auto-advance (phase stays 'assign')",un);
ok(un.u1===true&&un.back===un.after+un.cost&&un.inHand&&un.die.card===null&&un.die.target===null,"unassign: card back to hand, light refunded, die cleared",un);
ok(un.got.length===1&&un.got[0].unit==="a1"&&un.got[0].die===0&&un.got[0].card==="cover-slam"&&un.got[0].refund===un.cost&&un.as===4,"onUnassign hook {unit,die,card,refund}; onAssign per assign",{got:un.got,as:un.as});
/* 조건부 비용(costMod, 2026-12-30): 표시·쓸 수 있나·낸 빛·되돌림이 모두 바뀐 비용으로. 놓은 뒤 조건이 바뀌어도 낸 만큼만 돌려받는다 */
const cm=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, B=G.battle, u=B.units.find(x=>x.id==="a1"), X=A.internals().a1, P=G.engine.PAGE_BY["cover-slam"], c0=P.cost, o={};
  u.dice.forEach((d,i)=>{ if(d.card) A.unassign("a1",i); }); X.handIds.splice(0,X.handIds.length,"cover-slam","turn-page"); u.maxLight=6; let on=true;
  P.cost=2; P.costMod=()=>on?-1:0;
  u.light=1; const i=A.cardInfo("cover-slam","a1"); o.info=[i.cost,i.baseCost,i.usable];
  o.ok=A.assign("a1",0,"cover-slam",{unit:"e1",die:0}).ok; o.after=u.light; o.spent=Game.battle.lightOf("a1").spent;
  on=false; o.swap=A.cardInfo("cover-slam","a1",0).usable; A.unassign("a1",0); o.back=u.light; o.spent0=Game.battle.lightOf("a1").spent; o.off=A.cardInfo("cover-slam","a1").usable; o.no=A.assign("a1",0,"cover-slam",{unit:"e1",die:0}).reason;
  P.costMod=()=>-9; u.light=0; o.free=A.cardInfo("cover-slam","a1").cost; o.freeOk=A.assign("a1",0,"cover-slam",{unit:"e1",die:0}).ok; A.unassign("a1",0); o.freeBack=u.light;
  P.costMod=()=>1; o.up=A.cardInfo("cover-slam","a1").cost; P.cost=c0; delete P.costMod; return o; });
ok(JSON.stringify(cm)===JSON.stringify({info:[1,2,true],ok:true,after:0,spent:1,swap:false,back:1,spent0:0,off:false,no:"light",free:0,freeOk:true,freeBack:0,up:3}),"costMod: info/usable/pay/refund all use the changed cost; refund = paid",cm);
/* ---------- 4) 정답 흐트러짐 배율 (1:1 과 같음: 사서→적 만 ×1.25 / 핵심 ×1.75, 적→사서 ×1) ---------- */
const stg=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, E=G.engine, out={c:E.COMBAT.correctStagger,k:E.COMBAT.keyCorrectStagger};
  const run=(correct,isKey)=>{ A.begin("beccaria"); const B=G.battle, U=id=>B.units.find(u=>u.id===id), X=A.internals();
    A.setRng(()=>0.5); if(A.mb.cur) A.mb.cur.isKey=isKey; A.answer(correct);
    X.a1.handIds.splice(0,X.a1.handIds.length,"turn-page"); U("a1").light=3; U("a1").emotion=0; X.a1.mods={...X.a1.mods,staggerPct:0,dmgPct:0};
    B.units.filter(u=>u.side==="enemy").forEach(e=>e.dice.forEach((d,k)=>A.setEnemyTarget(e.id,k,{unit:"a2",die:null})));
    A.setEnemyTarget("e1",0,{unit:"a1",die:null});
    U("e1").dice.forEach(d=>{ d.speed=99; }); U("a1").dice[0].speed=9; A.assign("a1",0,"turn-page",{unit:"e1",die:null});   /* 적 주사위가 더 빨라 몸에 일방 공격(느린 적 주사위가 있으면 끌어와 합이 됨) */
    const pre=JSON.parse(JSON.stringify(X.e1.cu)), preA=JSON.parse(JSON.stringify(X.a1.cu));
    const ev=A.resolveOnly(); const mine=ev.find(e=>e.by&&e.by.unit==="a1"&&e.by.die===0), theirs=ev.find(e=>e.kind==="one-sided"&&e.by&&e.by.unit==="e1"&&e.target==="a1");
    /* 피해 = 주사위 값 × 이름 있는 보정만(숨은 배율 없음, 2026-11-19). 사서가 받는 피해는 오답 막만 MB.WRONG 배 (다대다 전용) */
    const S=1, W=correct?{hp:1,st:1}:A.MB.WRONG;
    const st=mine.steps[0], exp=E.hitUnit({...pre},st.pd.type,st.pd.roll,{hp:S,st:S*(correct?(isKey?E.COMBAT.keyCorrectStagger:E.COMBAT.correctStagger):1)}).st;
    let expA=null, gotA=null; if(theirs){ const s2=theirs.steps.find(s=>s.dmg&&s.dmg.unit==="a1"); if(s2){ gotA=s2.dmg.stagger; expA=E.hitUnit({...preA},s2.gd.type,s2.gd.roll,{hp:W.hp,st:W.st}).st; } }
    return {got:st.dmg&&st.dmg.stagger,exp,expNoMul:E.hitUnit({...pre},st.pd.type,st.pd.roll,{hp:S,st:S}).st,gotA,expA}; };
  out.right=run(true,false); out.key=run(true,true); out.wrong=run(false,false); return out; });
ok(stg.c===1.25&&stg.k===1.75,"COMBAT.correctStagger 1.25 / keyCorrectStagger 1.75",{c:stg.c,k:stg.k});
ok(stg.right.got===stg.right.exp&&stg.right.exp>stg.right.expNoMul,"correct: librarian→enemy stagger ×1.25",stg.right);
ok(stg.key.got===stg.key.exp&&stg.key.exp>stg.key.expNoMul&&stg.key.exp>=stg.right.exp,"key correct: librarian→enemy stagger ×1.75",stg.key);
ok(stg.wrong.got===stg.wrong.exp&&stg.wrong.exp===stg.wrong.expNoMul,"wrong: no stagger multiplier",stg.wrong);
ok([stg.right,stg.key].every(r=>r.gotA!=null&&r.gotA===r.expA),"enemy→librarian stagger is never multiplied (1:1 와 같음)",{r:[stg.right.gotA,stg.right.expA],k:[stg.key.gotA,stg.key.expA]});
/* ---------- 4b) 회피 재사용 (2026-11-19): 한 번 시전한 회피는 합에서 질 때까지 그 막 동안 남아, 그 유닛을 노린 다음 공격 교환에 다시 맞선다.
   이기거나 비기면 남고(reused), 지면 깨진다. 사서·적 모두. 시드·주사위 범위·속도·대상은 시험용으로 고정 ---------- */
const ev4=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, E=G.engine;
  E.PAGE_BY["t-evade"]={id:"t-evade",name:"시험 회피",cost:0,dice:[{type:"회피",min:10,max:10}],fx:[{on:"use",draw:1}]};   /* [사용 시] 는 다시 맞서도 한 번만 */   /* 정답 막 → 12 */
  E.PAGE_BY["t-hit"]={id:"t-hit",name:"시험 일격",cost:0,dice:[{type:"참격",min:1,max:1},{type:"참격",min:1,max:1}]};
  /* 시험 판: a1 의 주사위(카드·속도·대상)와 e1 의 주사위(책장·속도·대상)를 직접 정하고, 나머지 유닛 주사위는 비운다 */
  const setup=(allyDice,enemyDice)=>{ A.begin("beccaria"); const B=G.battle, X=A.internals(), U=id=>B.units.find(u=>u.id===id);
    A.setRng(()=>0.5); if(A.mb.cur) A.mb.cur.isKey=false; A.answer(true);
    for(const u of B.units) if(u.id!=="a1"&&u.id!=="e1") u.dice=[];
    const a1=U("a1"), e1=U("e1"), XA=X.a1, XE=X.e1; U("a1").emotion=0; a1.light=9; XA.mods={...XA.mods,dmgPct:0,staggerPct:0,dieMin:0};
    XE.cu.resist=E.FLAT_RESIST; XE.cu.hp=XE.cu.hpMax=999; XE.cu.st=XE.cu.stMax=999; XA.cu.hp=XA.cu.hpMax=999; XA.cu.st=XA.cu.stMax=999;
    XE.diePages=enemyDice.map(d=>({name:"시험",dice:d.dice})); e1.dice=enemyDice.map((d,k)=>{ const cid="e1@t."+k; A.mb.cards[cid]=XE.diePages[k]; return {speed:d.speed,card:cid,target:null}; }); XE.orig=enemyDice.map(d=>d.target);
    a1.dice=allyDice.map(d=>({speed:d.speed,card:null,target:null})); XA.handIds.splice(0,XA.handIds.length,...allyDice.map(d=>d.card));
    allyDice.forEach((d,i)=>A.assign("a1",i,d.card,d.target));
    const hp0={a1:XA.cu.hp,e1:XE.cu.hp}; const pd0=XA.pendingDraw||0, lv0=a1.emotion||0; const ev=A.resolveOnly();   /* 감정 단계가 오르면 책장 +1 도 붙으므로 빼고 센다(2026-12-12) */
    const sh=e=>({kind:e.kind,by:e.by,a:e.a&&{unit:e.a.unit,die:e.a.die},b:e.b&&{unit:e.b.unit,die:e.b.die},reused:!!e.reused,
      steps:(e.steps||[]).map(s=>({pd:s.pd&&{t:s.pd.type,v:s.pd.roll,r:!!s.pd.reused},gd:s.gd&&{t:s.gd.type,v:s.gd.roll,r:!!s.gd.reused},o:s.outcome,aR:s.aDie&&s.aDie.reused,bR:s.bDie&&s.bDie.reused}))});
    return {ev:ev.filter(e=>e.kind!=="skip").map(sh),hpA:hp0.a1-XA.cu.hp,hpE:hp0.e1-XE.cu.hp,heldA:(XA.heldDice||[]).length,heldE:(XE.heldDice||[]).length,drawA:(XA.pendingDraw||0)-pd0-((a1.emotion||0)-lv0)}; };
  const atk=v=>[{type:"참격",min:v,max:v}];
  /* ① 사서 회피 하나가 같은 막 e1 의 공격 교환 3개(그중 하나는 주사위 2개)를 연달아 막는다 */
  const s1=setup([{speed:99,card:"t-evade",target:{unit:"e1",die:0}}],
    [{speed:5,dice:atk(1),target:{unit:"a1",die:0}},{speed:4,dice:[...atk(1),...atk(1)],target:{unit:"a1",die:null}},{speed:3,dice:atk(1),target:{unit:"a1",die:null}},{speed:2,dice:atk(1),target:{unit:"a1",die:null}}]);
  /* ② 회피 12 : 첫 합 1(이김) → 다음 15→12(비김, 남음) → 30→24(짐, 깨짐) → 1 은 그냥 맞는다 */
  const s2=setup([{speed:99,card:"t-evade",target:{unit:"e1",die:0}}],
    [{speed:5,dice:atk(1),target:{unit:"a1",die:0}},{speed:4,dice:atk(15),target:{unit:"a1",die:null}},{speed:3,dice:atk(30),target:{unit:"a1",die:null}},{speed:2,dice:atk(1),target:{unit:"a1",die:null}}]);
  /* ③ 적 회피(50→정답 막 40)가 사서의 다음 일방 공격 두 교환(주사위 2개씩)을 막는다 */
  const s3=setup([{speed:9,card:"t-hit",target:{unit:"e1",die:0}},{speed:8,card:"t-hit",target:{unit:"e1",die:null}},{speed:7,card:"t-hit",target:{unit:"e1",die:null}}],
    [{speed:1,dice:[{type:"회피",min:50,max:50}],target:{unit:"a1",die:0}}]);
  /* 남은 수비 주사위 (2027-01-01): 맞설 주사위가 없어 안 쓰인 방어는 한 번, 회피는 깨질 때까지. 그 책장의 합이 끝난 뒤에 오는 일방 공격에만 */
  E.PAGE_BY["t-hg"]={id:"t-hg",name:"시험 치고 막기",cost:0,dice:[{type:"참격",min:9,max:9},{type:"방어",min:10,max:10}]};
  E.PAGE_BY["t-hge"]={id:"t-hge",name:"시험 치고 막고 피하기",cost:0,dice:[{type:"참격",min:9,max:9},{type:"방어",min:10,max:10},{type:"회피",min:10,max:10}]};
  E.PAGE_BY["t-g"]={id:"t-g",name:"시험 막기",cost:0,dice:[{type:"방어",min:10,max:10}],fx:[{on:"use",draw:1}]};
  const one=(speed,dice)=>({speed,dice,target:{unit:"a1",die:null}}), first={speed:5,dice:atk(1),target:{unit:"a1",die:0}}, meet={unit:"e1",die:0}, grd=[{type:"방어",min:5,max:5}];
  const g1=setup([{speed:6,card:"t-hg",target:meet}],[first,one(4,atk(1)),one(3,atk(1))]);
  const g2=setup([{speed:6,card:"t-hg",target:meet}],[first,one(9,atk(1)),one(3,atk(1))]);
  const g3=setup([{speed:6,card:"t-hge",target:meet}],[first,one(4,[...atk(1),...atk(1),...atk(1)]),one(3,atk(1))]);
  const g4=setup([{speed:6,card:"t-hg",target:meet}],[first,one(4,grd),one(3,[...grd,...atk(1)])]);
  const g5=setup([{speed:9,card:"t-hit",target:meet},{speed:3,card:"t-hit",target:{unit:"e1",die:null}}],[{speed:1,dice:[...atk(50),...atk(50),{type:"방어",min:50,max:50}],target:{unit:"a1",die:0}}]);
  const g6=setup([{speed:6,card:"t-g",target:{unit:"e1",die:null}}],[one(9,atk(1))]);
  for(const k of ["t-evade","t-hit","t-hg","t-hge","t-g"]) delete E.PAGE_BY[k]; A.begin("beccaria");
  return {s1,s2,s3,g:[g1,g2,g3,g4,g5,g6]}; });
{ const [g1,g2,g3,g4,g5,g6]=ev4.g, kinds=s=>s.ev.map(e=>e.reused?"held":e.kind).join();
  ok(kinds(g1)==="clash,held,one-sided"&&g1.ev[1].steps[0].pd.t==="방어"&&g1.hpA===1,"남은 방어: 합 뒤의 일방 공격을 한 번 막고 사라진다",g1);
  ok(kinds(g2)==="one-sided,clash,held"&&g2.hpA===1,"남은 방어: 그 책장의 합보다 먼저 온 일방 공격은 못 막는다",g2);
  ok(kinds(g3)==="clash,held,held"&&g3.ev[1].steps.map(s=>s.pd.t).join()==="방어,회피,회피"&&g3.ev[2].steps[0].pd.t==="회피"&&g3.hpA===0,"남은 방어·회피가 이어서 맞서고 회피는 깨질 때까지 남는다",g3);
  ok(kinds(g4)==="clash,one-sided,held"&&g4.ev[2].steps.length===1&&g4.ev[2].steps[0].gd.t==="참격"&&g4.hpA===0,"남은 방어는 공격 주사위에만 쓴다(상대의 방어에 헛쓰지 않음)",g4);
  ok(kinds(g5)==="clash,held"||(g5.ev[1]&&g5.ev[1].reused&&g5.ev[1].b.unit==="e1"),"적의 남은 방어도 같은 규칙",g5);
  ok(kinds(g6)==="one-sided,one-sided"&&g6.ev[1].by.unit==="a1"&&g6.ev[1].steps.length===0&&g6.drawA===1&&g6.hpA===1,"상대 없이 낸 방어: 굴리지 않고 남고, [사용 시]는 한 번",g6); }
{ const {s1,s2,s3}=ev4, wonBy=(e,side)=>e.steps.every(s=>side==="P"?s.o==="P":s.o==="G");
  const r1=s1.ev.slice(1);
  ok(s1.ev.length===4&&s1.ev[0].kind==="clash"&&s1.ev[0].steps[0].pd.r===false&&wonBy(s1.ev[0],"P"),"evade reuse ①: first clash — librarian evade wins, not reused yet",s1);
  ok(r1.every(e=>e.kind==="clash"&&e.reused&&e.b&&e.b.unit==="a1"&&e.b.die===0&&e.steps.every(s=>s.pd&&s.pd.t==="회피"&&s.pd.r&&s.bR===true)&&wonBy(e,"P"))&&r1.reduce((t,e)=>t+e.steps.length,0)===4,
    "evade reuse ①: the same evade meets the next 3 attack exchanges on that librarian (4 dice), reused:true on ev and steps",r1);
  ok(s1.drawA===1,"evade reuse ①: [사용 시] draw fires once, not again on each reuse",{draw:s1.drawA});
  ok(s1.hpA===0&&s1.heldA===0,"evade reuse ①: librarian takes no damage; held evades cleared at scene end",{hp:s1.hpA,held:s1.heldA});
  const [c0,c1,c2,c3]=s2.ev;
  ok(s2.ev.length===4&&c1&&c1.reused&&c1.steps[0].o==="tie"&&c1.steps[0].pd.v===c1.steps[0].gd.v,"evade reuse ②: a tie keeps the evade (both values equal)",s2.ev);
  ok(c2&&c2.reused&&c2.steps[0].o==="G"&&c2.steps[0].pd.r,"evade reuse ②: reused evade that loses breaks",c2);
  ok(c3&&c3.kind==="one-sided"&&!c3.reused&&!c3.b&&c3.steps[0].pd===null&&s2.hpA===c2.steps[0].gd.v+c3.steps[0].gd.v,"evade reuse ②: after breaking, the next attack is one-sided and hits",{c3,hp:s2.hpA});
  const e1r=s3.ev.slice(1);
  ok(s3.ev.length===3&&s3.ev[0].kind==="clash"&&wonBy(s3.ev[0],"G")&&e1r.every(e=>e.kind==="clash"&&e.reused&&e.b&&e.b.unit==="e1"&&e.b.die===0&&e.steps.length===2&&e.steps.every(s=>s.gd&&s.gd.t==="회피"&&s.gd.r&&s.bR===true)&&wonBy(e,"G"))&&s3.hpE===0,
    "evade reuse ③: enemy evade follows the same rule (blocks the librarian's next one-sided pages)",s3); }

/* ---------- 5) 적 수 상한 3 (manyEnemies / enemyMax 만 4~5), 우두머리 유지, 빠진 적의 문제는 남은 적에게 ---------- */
const cap=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, out={MB:A.MB.ENEMY_MAX,rows:[],bad:[]};
  for(const g of G.data.WEAK_POINTS){ if(g.boss) A.create(g.id); else A.begin(g.id); const m=A.mb, en=A.mb.battle.units.filter(u=>u.side==="enemy"), X=A.internals();   /* 보스는 잠겨 있어 begin 이 안 되므로 create */
    const orig=(g.enemies||[]), origQ=new Set(orig.flatMap(e=>e.q||[])), nowQ=new Set(en.flatMap(u=>X[u.id].e.q||[]));
    const leadKey=(orig.find(e=>e.leader)||{}).key;
    if(en.length>A.enemyCap(g.id)) out.bad.push(g.id+":count");
    if(orig.length&&leadKey&&!en.some(u=>u.key===leadKey)) out.bad.push(g.id+":leader");
    if(orig.length&&[...origQ].some(q=>!nowQ.has(q))) out.bad.push(g.id+":qlost");
    if(orig.length>3) out.rows.push({g:g.id,n:orig.length,shown:en.map(u=>u.key),dropped:m.droppedEnemies}); }
  /* 시험용 무리: 실제 데이터엔 이제 4명 이상 손님이 없으므로, 한 손님을 잠깐 6명(우두머리는 뒤쪽 5번째) + 적마다 q 를 나눠 단 가짜 무리로 바꿔 검사 후 되돌림 */
  const g=G.data.WEAK_POINTS.find(x=>(x.enemies||[]).some(e=>e.leader)&&new Set((x.enemies||[]).flatMap(e=>e.q||[])).size>=3), save={en:g.enemies,me:g.manyEnemies,em:g.enemyMax};
  const qs=[...new Set(save.en.flatMap(e=>e.q||[]))], base=save.en.find(e=>e.leader), oth=save.en.find(e=>!e.leader)||base;
  const fake=[0,1,2,3,4,5].map(i=>({...(i===4?base:oth),key:i===4?base.key:"fake-foe-"+i,leader:i===4,q:qs.filter((_,k)=>k%6===i)}));
  const allQ=new Set(fake.flatMap(e=>e.q)), run=()=>{ A.begin(g.id); const X=A.internals(), en=G.battle.units.filter(u=>u.side==="enemy"), now=new Set(en.flatMap(u=>X[u.id].e.q||[]));
    return {shown:en.length,keys:en.map(u=>u.key),lead:en.some(u=>u.key===base.key),qSame:now.size===allQ.size&&[...allQ].every(q=>now.has(q)),dropped:A.mb.droppedEnemies}; };
  g.enemies=fake; g.manyEnemies=undefined; g.enemyMax=undefined; out.def=run(); out.defCap=A.enemyCap(g.id);
  g.manyEnemies=true; out.many=run(); out.many.cap=A.enemyCap(g.id);
  g.manyEnemies=undefined; g.enemyMax=4; out.em4=run();
  g.enemies=save.en; g.manyEnemies=save.me; g.enemyMax=save.em; A.begin(g.id); out.back=G.battle.units.filter(u=>u.side==="enemy").length; out.backN=save.en.length;
  return out; });
ok(cap.MB===3&&cap.bad.length===0,"default cap 3: leader always kept, every original question id still reachable",cap);
ok(cap.defCap===3&&cap.def.shown===3&&cap.def.lead&&cap.def.qSame&&cap.def.dropped.length===3&&cap.def.dropped.every(d=>d.moved.every(m=>cap.def.keys.includes(m.to))),"fake 6-squad, default → 3 shown, leader (5th) kept, dropped questions moved to kept enemies, q-id set unchanged",cap.def);
ok(cap.many.cap===5&&cap.many.shown===5&&cap.many.lead&&cap.many.qSame,"manyEnemies → 5 shown, leader kept, q-id set unchanged",cap.many);
ok(cap.em4.shown===4&&cap.em4.lead&&cap.em4.qSame,"enemyMax:4 → 4 shown, q-id set unchanged",cap.em4);
ok(cap.back===Math.min(3,cap.backN),"restored guest back to its own count",{back:cap.back,n:cap.backN});
console.log("TRUNCATED",JSON.stringify(cap.rows));

/* ---------- 6) 다대다 체력 밸런스: MB.HP(문제 수 비례)·1:1 값 그대로·판 길이 보정(MB.PACE)·간이 시뮬레이션 ---------- */
await p.evaluate(()=>localStorage.clear()); await p.goto(BASE); await p.waitForFunction(()=>window.__studyGame&&window.__studyGame.battleApi);   /* 깨끗한 저장으로 */
const bal=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, C=G.engine.COMBAT, s=G.save, out={bad:[]};
  out.c11={hp:C.playerStartHp,ps:C.playerStagger,psMax:G.engine.playerStaggerMax?G.engine.playerStaggerMax(12):null,noLv:C.hpPerLevel===undefined&&C.playerStaggerPerLevel===undefined&&C.xpByWeakness===undefined,gh:C.guestHp,gs:C.guestStagger};
  out.hasHP=!!(A.MB.HP&&A.MB.PACE&&A.MB.DICE);
  const H=A.MB.HP; out.noOld=A.MB.SCALE===undefined&&A.MB.SCALE_ENEMY===undefined&&A.enemyScale===undefined; out.pace={hold:A.MB.PACE.hold,drain:A.MB.PACE.drain};
  for(const g of G.data.WEAK_POINTS){ A.create(g.id); const B=A.mb.battle, en=B.units.filter(u=>u.side==="enemy"), al=B.units.filter(u=>u.side==="ally"), Q=A.questionCount(g.id), S=1;
    const X=A.internals(), qn=u=>Math.max(1,(X[u.id].e.q||[]).length), fi=Math.max(0,G.data.FLOORS.findIndex(f=>f.id===g.floorId));
    for(const u of en){ const sn=Math.max(1,X[u.id].e.solo|0), exp=Math.max(H.minHp,Math.round((H.unitHp*sn+H.perQ*qn(u))*((u.leader?H.leaderHp:1)+sn-1)/sn*(H.weakHp[g.weakness]||1)*(1+H.floorStep*fi)*(g.enemyHpMul||1)));
      if(u.maxHp!==exp) out.bad.push(g.id+":"+u.key+" hp "+u.maxHp+"≠"+exp+" (q "+qn(u)+")"); }
    if(!A.mb.droppedEnemies.length&&Math.abs(en.reduce((t,u)=>t+u.maxHp,0)-A.enemyHpTotal(g.id))>en.length) out.bad.push(g.id+":total");
    if(g.id==="defamation-truth") out.dt=en.map(u=>({key:u.key,q:qn(u),hp:u.maxHp,st:u.maxStagger,leader:u.leader}));
    if(al.some(u=>u.maxHp!==A.allyStats(A.libMods(u.libId),g.id,al.length,u.libId).hp)) out.bad.push(g.id+":allyHp");
    if(A.mb.pace.Q!==Q||A.mb.pace.minScene!==Math.ceil(A.MB.PACE.minRatio*Q)) out.bad.push(g.id+":pace"); }
  const g7=G.data.WEAK_POINTS.find(g=>A.questionCount(g.id)>=6&&A.questionCount(g.id)<=8)||G.data.WEAK_POINTS[0], g14=G.data.WEAK_POINTS.slice().sort((a,b)=>A.questionCount(b.id)-A.questionCount(a.id))[0];
  s.level=12; out.lv={h7:A.allyStats({},g7.id).hp,s7:A.allyStats({},g7.id).st,long:A.allyStats({},g14.id).hp,q7:A.questionCount(g7.id),q14:A.questionCount(g14.id)}; A.create(g7.id); out.lv.unitIgnoresLevel=A.mb.battle.units.filter(u=>u.side==="ally").every(u=>u.maxStagger===A.allyStats({},g7.id,1,u.libId).st); delete s.level;
  /* 2026-12-09 Ruina 정렬: 적은 사서 수와 무관(사서 3명 기준 고정), 사서 능력치는 장서복에서 */
  { const pick=n=>{ s.unlockedKeyIds=G.data.KEY_PAGES.map(k=>k.id); G.libs.sync(s); G.libs.setParty(s,["kyu","lib2","lib3"].slice(0,n)); A.create(g7.id); const X=A.internals();
      return A.mb.battle.units.filter(u=>u.side==="enemy").map(u=>[u.maxHp,u.maxStagger,X[u.id].S.speedDice,JSON.stringify(X[u.id].S.pages)]); };
    const k0=(s.unlockedKeyIds||[]).slice(), p0=(s.party||[]).slice(); out.party=[pick(1),pick(3)].map(x=>JSON.stringify(x)); s.unlockedKeyIds=k0; G.libs.sync(s); if(p0.length) G.libs.setParty(s,p0); }
  const pace0={...A.MB.PACE}; A.MB.PACE.hold=true; A.MB.PACE.drain=true;   /* 기본은 둘 다 꺼짐 — 켰을 때 동작만 확인 */
  /* 보정 ①: minScene 전 우두머리는 1에서 버팀 */
  A.create(g7.id); { const m=A.mb, L=m.battle.units.find(u=>u.side==="enemy"&&u.leader), X=m.x[L.id]; X.cu.hp=1; X.cu.st=99;
    A.answer(true); for(const u of m.battle.units.filter(u=>u.side==="enemy")) if(u!==L){ m.x[u.id].cu.hp=0; u.hp=0; u.dice=[]; }
    const a=m.battle.units.find(u=>u.side==="ally"); const c=A.hand(a.id).find(c=>A.usable(a.id,c).usable&&A.cardOf(c).dice.some(d=>d.type!=="방어"&&d.type!=="회피"));
    L.dice=[]; if(c) A.assign(a.id,0,c,{unit:L.id,die:null}); A.resolveOnly();
    out.hold={card:!!c,hp:L.hp,outcome:m.outcome,held:m.pace.held,scene:m.battle.scene,min:m.pace.minScene}; }
  /* 보정 ②: Q 막째 끝부터 양쪽 모두 drain×n */
  A.create(g7.id); { const m=A.mb; m.battle.scene=m.pace.Q-1; A.nextScene(); A.answer(true);
    const pre=Object.fromEntries(m.battle.units.map(u=>[u.id,u.hp])); for(const u of m.battle.units) u.dice.forEach(d=>{ d.target=null; });
    for(const u of m.battle.units.filter(u=>u.side==="enemy")) u.dice=[]; A.resolveOnly();
    out.drain={scene:m.battle.scene,Q:m.pace.Q,last:m.pace.last,pre,ok:(m.pace.last||[]).length===m.battle.units.length&&(m.pace.last||[]).every(d=>d.hp===Math.max(1,Math.ceil(m.battle.units.find(u=>u.id===d.unit).maxHp*A.MB.PACE.drainPct)))}; }
  Object.assign(A.MB.PACE,pace0);
  /* 오답 벌점 WRONG: 같은 시드로 resolveScene 을 벌점 없음/있음으로 (숨은 배율 dmgScale 은 다대다에서 안 씀) */
  { const E=G.engine, mk=()=>({P:E.mkUnit(100000,100000),G:E.mkUnit(100000,100000)}), dice=[{type:"참격",min:3,max:8},{type:"관통",min:2,max:6}];
    const run=(o)=>{ const u=mk(); let a=12345; const rng=()=>{a=(a*16807)%2147483647; return a/2147483647;}; const st=E.resolveScene({P:u.P,G:u.G,pDice:dice,gDice:dice,correct:false,isKey:false,rng,...o});
      return {pHp:100000-u.P.hp,pSt:100000-u.P.st,gHp:100000-u.G.hp,gSt:100000-u.G.st,evHp:st.reduce((t,x)=>t+x.events.reduce((q,e)=>q+(e.hp||0),0),0)}; };
    const r1=run({}), rW=run({pTaken:A.MB.WRONG});
    out.dmg={r1,rW,wrong:A.MB.WRONG}; }
  /* 피해 = 주사위 값 그대로: ① 보정 없는 한 방(보통 상성·dmgPct 0·흐트러지지 않은 적, 일방 공격)은 dmg.hp === 굴린 값
     ② 실제 다대다 판의 모든 체력 피해 = max(1, floor(값 × TIER[상성] × 이름 있는 보정)) — 사서→적: (1+dmgPct), 적→사서: 오답 막이면 WRONG.hp */
  { const E=G.engine; A.begin("beccaria"); const B=G.battle, U=id=>B.units.find(u=>u.id===id), X=A.internals();
    A.setRng(()=>0.5); A.answer(true);
    X.a1.handIds.splice(0,X.a1.handIds.length,"turn-page"); U("a1").light=3; X.a1.mods={...X.a1.mods,dmgPct:0,staggerPct:0}; X.e1.cu.resist=E.FLAT_RESIST;
    B.units.filter(u=>u.side==="enemy").forEach(e=>e.dice.forEach((d,k)=>A.setEnemyTarget(e.id,k,{unit:"a2",die:null})));
    U("e1").dice.forEach(d=>{ d.speed=99; }); U("a1").dice[0].speed=9; A.assign("a1",0,"turn-page",{unit:"e1",die:null});   /* 적 주사위가 더 빨라 몸에 일방 공격(느린 적 주사위가 있으면 끌어와 합이 됨) */
    const ev=A.resolveOnly(), mine=ev.find(e=>e.by&&e.by.unit==="a1"&&e.by.die===0), st=mine&&mine.steps[0];
    out.plain={kind:mine&&mine.kind,roll:st&&st.pd&&st.pd.roll,hp:st&&st.dmg&&st.dmg.hp,unit:st&&st.dmg&&st.dmg.unit,maxHp:U("e1").maxHp}; }
  { const E=G.engine, T=E.TIER, rngX=(a=>()=>{a=(a*16807)%2147483647; return a/2147483647;})(4242), bad=[]; let n=0, cutN=0, flatN=0, plainN=0, plainEq=0;
    const score=cid=>{ const P=A.cardOf(cid); return P&&P.dice?P.dice.reduce((t,d)=>t+((d.min+d.max)/2),0):0; };
    for(const g of G.data.WEAK_POINTS) for(let i=0;i<3;i++){ A.create(g.id,{rng:rngX}); const m=A.mb; let k=0;
      while(!m.outcome&&k<30){ k++; const correct=rngX()<0.6; A.answer(correct); const Bt=m.battle, en=Bt.units.filter(u=>u.side==="enemy"&&u.hp>0);
        for(const u of Bt.units.filter(u=>u.side==="ally"&&u.hp>0)) u.dice.forEach((d,j)=>{ const h=A.hand(u.id).filter(c=>A.usable(u.id,c).usable).sort((x,y)=>score(y)-score(x)); const e=en[j%Math.max(1,en.length)]; if(h.length&&e) A.assign(u.id,j,h[0],{unit:e.id,die:e.dice.length?0:null}); });
        const dmgPct=Object.fromEntries(Bt.units.filter(u=>u.side==="ally").map(u=>[u.id,(m.x[u.id].mods&&m.x[u.id].mods.dmgPct)||0]));
        const stOf=(u,id)=>(u.status||[]).filter(x=>x.id===id&&!x.pending).reduce((t,x)=>t+x.stacks,0), flatOf=Object.fromEntries(Bt.units.map(u=>[u.id,stOf(u,"frag")-stOf(u,"prot")]));   /* 무방비(+)·보호(−): 맞는 쪽, 막 시작에 켜진 것만 */
        for(const e of A.resolveOnly()||[]){ const cover={}; for(const f of e.fx||[]) if(f.kind==="cover") cover[f.unit]=(cover[f.unit]||0)+f.n;   /* 덮개가 대신 깎은 양: 앞 타격부터 */
          for(const s2 of e.steps||[]) for(const x of s2.events){ if(x.kind!=="hit") continue;
          const toEnemy=x.target==="G", atk=toEnemy?s2.pd:s2.gd, def=toEnemy?s2.gd:s2.pd; if(!atk) continue;
          const v=def&&def.type==="방어"?atk.roll-def.roll:atk.roll;   /* 방어에 막히면 차이만큼 */
          const mul=toEnemy?(1+dmgPct[e.ally]):(correct?1:A.MB.WRONG.hp), flat=flatOf[toEnemy?e.enemy:e.ally]||0, raw=v>0&&T[x.tagHp]>0?Math.max(0,Math.max(1,Math.floor(v*T[x.tagHp]*mul))+flat):0, hitId=toEnemy?e.enemy:e.ally, cov=Math.min(raw,cover[hitId]||0), exp=raw-cov, cutG=g.gimmick&&g.gimmick.cut, cut=!!(cutG&&toEnemy&&!correct&&x.tagHp!=="치명"&&v<=cutG.at&&(Bt.units.find(u=>u.id===e.enemy)||{}).key===cutG.key);
          cover[hitId]=(cover[hitId]||0)-cov;
          if(cut){ cutN++; if(x.hp!==0) bad.push({g:g.id,v,hp:x.hp,cut:1}); continue; }   /* 약한 신호 자르기 */
          n++; if(flat) flatN++; if(x.hp!==exp) bad.push({g:g.id,toEnemy,v,flat,tag:x.tagHp,mul,hp:x.hp,exp});
          if(x.tagHp==="보통"&&mul===1&&!flat&&!cov){ plainN++; if(x.hp===v) plainEq++; } } }
        if(!m.outcome){ if(i===2) for(const u of m.battle.units) Game.battle.give(u.id,k%2?"frag":"prot",1);   /* 셋째 판은 무방비·보호를 번갈아 걸어 더하기·빼기도 본다 */ A.nextScene(); } } }
    out.rule={n,flatN,cutN,bad:bad.slice(0,5),nBad:bad.length,plainN,plainEq}; }
  const mul=a=>function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  /* 문제 순서: 처음 Q 막은 모든 문제를 한 번씩(죽은 적 문제는 산 적이 대신), 그다음 틀린 문제부터 */
  { const g=G.data.WEAK_POINTS.find(x=>x.id==="defamation-truth")||g14; A.create(g.id,{rng:mul(99)}); const m=A.mb, B=m.battle, X=A.internals();
    const en=B.units.filter(u=>u.side==="enemy"), dead=en[en.length-1]; X[dead.id].cu.hp=0; dead.hp=0; dead.dice=[];
    const Q=A.questionCount(g.id), seq=[], from=[], wrong=[];
    for(let i=0;i<Q+4&&!m.outcome;i++){ if(i) A.nextScene(); const qid=B.question.id; seq.push(qid); from.push(B.question.fromUnit); const c=!(i%3===1); if(!c&&i<Q) wrong.push(qid); A.answer(c);
      for(const u of B.units) u.dice.forEach(d=>{ d.target=null; }); for(const u of B.units.filter(u=>u.side==="enemy")) u.dice=[]; A.resolveOnly(); }
    const first=seq.slice(0,Q);
    /* 첫 막 문제는 쓰러뜨리기 전에 이미 나와 있으니 누가 냈는지는 둘째 막부터 */ out.qorder={Q,first,uniq:new Set(first).size,pool:Object.keys(m.qpool).length,deadQs:(X[dead.id].e.q||[]),deadAskedBy:first.map((q,i)=>(X[dead.id].e.q||[]).includes(q)&&i>0?from[i]:null).filter(Boolean),dead:dead.id,
      next:seq.slice(Q,Q+wrong.length),wrong,noAdjRepeat:seq.every((q,i)=>!i||q!==seq[i-1])}; }
  /* 간이 시뮬레이션 (사서 1명 Lv1, 고정 시드, 손님마다 20판) */
  function mulX(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  const score=cid=>{ const P=A.cardOf(cid); return P&&P.dice?P.dice.reduce((t,d)=>t+((d.min+d.max)/2)*(d.type==="방어"||d.type==="회피"?0.6:1),0):0; };
  /* 한 방 기록: 사서가 적을 때린 체력 피해 하나 ÷ 그 적 최대 체력, 체력이 가득한 적이 그 한 방에 쓰러졌는지 (A안: 중앙 25~30%, 한 방 사망 ≤5%) */
  const HIT={r:[],fullN:0,fullK:0}, resolveTrack=(m,H)=>{ const cur=Object.fromEntries(m.battle.units.map(u=>[u.id,u.hp])), mx=Object.fromEntries(m.battle.units.map(u=>[u.id,u.maxHp]));
    for(const e of A.resolveOnly()||[]) for(const st of e.steps||[]){ const d=st.dmg; if(!d||!(d.hp>0)) continue; const b=cur[d.unit]; cur[d.unit]=Math.max(0,b-d.hp);
      if(d.unit[0]!=="e"||!H) continue; H.r.push(d.hp/mx[d.unit]); if(b>=mx[d.unit]){ H.fullN++; if(d.hp>=mx[d.unit]) H.fullK++; } } };
  const party0=(s.party||[]).slice(); G.libs.setParty(s,["kyu"]);
  function run(acc,seed,H){ const rng=mul(seed), R=[];
    for(const g of G.data.WEAK_POINTS.filter(g=>!g.boss&&A.questionCount(g.id)<20)) for(let i=0;i<20;i++){ s.conqueredIds=[]; s.imprints=[]; A.create(g.id,{rng});   /* 보스·고난이도(문제 20개 이상)는 한 방 비율이 낮은 게 정상(2026-12-02) → 따로 npm run sim */ const m=A.mb; let n=0;
      while(!m.outcome&&n<40){ n++; A.answer(rng()<acc); const B=m.battle, en=B.units.filter(u=>u.side==="enemy"&&u.hp>0);
        for(const u of B.units.filter(u=>u.side==="ally"&&u.hp>0)) u.dice.forEach((d,k)=>{ const h=A.hand(u.id).filter(c=>A.usable(u.id,c).usable).sort((x,y)=>score(y)-score(x)); if(!h.length) return;
          let t=null; for(const e of en) e.dice.forEach((ed,j)=>{ if(!t&&ed.target&&ed.target.unit===u.id&&ed.target.die===k) t={unit:e.id,die:j}; }); for(const e of en) e.dice.forEach((ed,j)=>{ if(!t&&ed.target&&ed.target.unit===u.id) t={unit:e.id,die:j}; });
          if(!t){ const e=en.slice().sort((x,y)=>x.hp-y.hp)[0]; if(!e) return; t={unit:e.id,die:e.dice.length?0:null}; } A.assign(u.id,k,h[0],t); });
        resolveTrack(m,H); if(!m.outcome) A.nextScene(); }
      R.push({win:m.outcome==="win",r:n/m.pace.Q}); }
    const rs=R.map(x=>x.r).sort((a,b)=>a-b); return {n:R.length,win:+(R.filter(x=>x.win).length/R.length).toFixed(2),med:+rs[rs.length>>1].toFixed(2),band:+(rs.filter(x=>x>=0.8&&x<=1.2).length/R.length).toFixed(2)}; }
  out.sim70=run(0.7,7,HIT); run(0.7,11,HIT); run(0.7,23,HIT);   /* 한 방 중앙값은 시드 셋을 합쳐 잰다: 값이 계단처럼 띄엄띄엄이라 시드 하나면 경계에서 흔들림(2026-12-02 큐 양) */
  out.sim30=run(0.3,3); out.simParty=A.mb.battle.units.filter(u=>u.side==="ally").length;
  /* 사서 3명(레벨 없음), 기프트 보통 수준(사서마다 4부위 착용)·핵심 책장 장착, 정답률 30% — 오답 벌점으로 대부분 진다 */
  /* 장서복 10벌이면 책도 여러 권 태웠다: 시작 책장(8종×2) 말고도 몇 종 가짐 — 사서 셋 덱이 다 6장 이상(모자라면 그 사서는 쉰다) */
  s.pageCounts=Object.assign(s.pageCounts||{},Object.fromEntries(G.data.COMBAT_PAGES.filter(x=>!x.starter&&!x.exclusiveKey&&x.rarity==="R").slice(0,4).map(x=>[x.id,2])));
  s.unlockedKeyIds=["novice","reading-room","midnight","archivist","classical-robe","panopticon-coat","truth-robe","pad8","pad9","pad10"]; G.libs.sync(s); G.libs.equipKey(s,"lib2","archivist"); G.libs.equipKey(s,"lib3","classical-robe");
  out.deckLens=["kyu","lib2","lib3"].map(id=>{ const d=s.decks.find(d=>d.id===s.librarians[id].deckId); return d?d.pageIds.length:0; });
  const GS={머리:"fading-ribbon",눈:"recall-lens",손:"sand-heart",발:"blind-spot-pin"}, gift0={};
  for(const id of ["kyu","lib2","lib3"]){ const L=G.gifts.libOf(s,id); gift0[id]=JSON.stringify(L.gifts); L.gifts.owned=Object.values(GS); L.gifts.equipped={...GS}; }
  out.giftHp=A.libMods("kyu").hp;
  G.libs.setParty(s,["kyu","lib2","lib3"]); { const runL=(acc,seed,H)=>{ const rng=mul(seed), R=[];
    for(const g of G.data.WEAK_POINTS.filter(g=>!g.boss)) for(let i=0;i<36;i++){ s.conqueredIds=[]; s.imprints=[]; A.create(g.id,{rng});   /* 각인 없는 처음 저장으로(각인 낀 승률은 tools/sim/balance.mjs IM=rand) · 36판×손님: 표본이 작으면 30% 승률이 경계(0.35) 근처에서 흔들림 */ const m=A.mb; let n=0;
      while(!m.outcome&&n<40){ n++; A.answer(rng()<acc); const B=m.battle, en=B.units.filter(u=>u.side==="enemy"&&u.hp>0);
        for(const u of B.units.filter(u=>u.side==="ally"&&u.hp>0)) u.dice.forEach((d,k)=>{ const h=A.hand(u.id).filter(c=>A.usable(u.id,c).usable).sort((x,y)=>score(y)-score(x)); if(!h.length) return;
          let t=null; for(const e of en) e.dice.forEach((ed,j)=>{ if(!t&&ed.target&&ed.target.unit===u.id&&ed.target.die===k) t={unit:e.id,die:j}; }); for(const e of en) e.dice.forEach((ed,j)=>{ if(!t&&ed.target&&ed.target.unit===u.id) t={unit:e.id,die:j}; });
          if(!t){ const e=en.slice().sort((x,y)=>x.hp-y.hp)[0]; if(!e) return; t={unit:e.id,die:e.dice.length?0:null}; } A.assign(u.id,k,h[0],t); });
        resolveTrack(m,A.questionCount(g.id)<20?H:null); if(!m.outcome) A.nextScene(); }   /* 한 방 비율은 문제 20개 미만 손님만(위 사서 1명 판과 같은 기준, 2026-12-02) */
      R.push([m.outcome==="win",A.questionCount(g.id)>=20]); }
    return R; }, rate=R=>({n:R.length,win:+(R.filter(r=>r[0]).length/Math.max(1,R.length)).toFixed(3)});
    out.sim30x3=rate(runL(0.3,31));
    const R7=[71,73,79].flatMap(x=>runL(0.7,x,HIT)); out.sim70x3=rate(R7.filter(r=>!r[1])); out.sim70x3hard=rate(R7.filter(r=>r[1])); }   /* 기준 docs/battle.md 6절: 보통 손님 75%↑ · 문제 20개 이상 60%↑. 시드 셋을 합침(하나면 ±1.2%p 흔들림) */
  { const r=HIT.r.slice().sort((a,b)=>a-b); out.hit={n:r.length,med:+r[r.length>>1].toFixed(3),q1:+r[r.length>>2].toFixed(3),q3:+r[(r.length*3)>>2].toFixed(3),fullN:HIT.fullN,fullK:HIT.fullK,oneShot:+(HIT.fullK/Math.max(1,HIT.fullN)).toFixed(3)}; }
  for(const id in gift0) G.gifts.libOf(s,id).gifts=JSON.parse(gift0[id]);
  if(party0.length) G.libs.setParty(s,party0);
  return out; });
ok(bal.c11.hp===100&&bal.c11.ps===26&&bal.c11.psMax===26&&bal.c11.noLv&&JSON.stringify(bal.c11.gh)==='{"1":28,"2":44,"3":64}'&&JSON.stringify(bal.c11.gs)==='{"1":12,"2":16,"3":22}',"1:1 COMBAT: librarian HP 100 / stagger 26 fixed (no level terms), guest values untouched",bal.c11);
ok(bal.hasHP&&bal.bad.length===0,"multi enemy HP = (unitHp×n + perQ × own questions) × (leader+n−1)/n × weakness × floor (× guest.enemyHpMul), ally HP = allyStats (outfit), pace Q/minScene",{bad:bal.bad,dt:bal.dt});
ok(bal.lv.unitIgnoresLevel&&bal.lv.long===bal.lv.h7,"librarian multi HP/stagger fixed by outfit (no level, no question-count scaling)",bal.lv);
ok(bal.party[0]===bal.party[1],"enemies are the same whatever the party size (HP, stagger, speed dice, pages) — Ruina alignment 2026-12-09",bal.party);
ok(bal.hold.card&&bal.hold.hp===1&&bal.hold.outcome!=="win"&&bal.hold.held>=1&&bal.hold.scene<bal.hold.min,"pace ①: leader holds at 1 HP before minScene",bal.hold);
ok(bal.drain.scene===bal.drain.Q&&bal.drain.ok,"pace ②: from scene Q, both sides lose drain×n of max HP at scene end",bal.drain);
ok(bal.pace.hold===false&&bal.pace.drain===false,"PACE hold / drain are separate switches, both off by default",bal.pace);
const D=bal.dmg, near=(a,b)=>Math.abs(a-b)<=Math.max(2,b*0.08);
ok(bal.noOld&&D.r1.gHp>0&&D.r1.pHp>0&&D.r1.evHp===D.r1.pHp+D.r1.gHp,"no hidden damage multiplier (MB.SCALE_ENEMY / enemyScale gone); event hp = applied hp",{noOld:bal.noOld,D});
ok(D.rW.gHp===D.r1.gHp&&D.rW.pHp>D.r1.pHp&&D.rW.pSt>D.r1.pSt,"MB.WRONG raises damage taken by librarians only (hp & stagger)",D);
ok(bal.plain.kind==="one-sided"&&bal.plain.unit==="e1"&&bal.plain.roll>0&&bal.plain.hp===bal.plain.roll,"no modifiers (보통 resist, dmgPct 0, enemy not staggered): enemy takes exactly the die value (dmg.hp === roll)",bal.plain);
ok(bal.rule.n>200&&bal.rule.flatN>50&&bal.rule.nBad===0&&bal.rule.plainN>50&&bal.rule.plainEq===bal.rule.plainN,"every hit in real multi battles = floor(die value × TIER × named modifiers only) (dmgPct for librarians, WRONG for wrong scenes)",bal.rule);
const QO=bal.qorder;
ok(QO.Q===QO.pool&&QO.uniq===QO.Q,"first Q scenes ask every question exactly once (no repeats)",QO);
ok(QO.deadQs.length>0&&QO.deadQs.every(q=>QO.first.includes(q))&&QO.deadAskedBy.every(u=>u!==QO.dead),"a downed enemy's questions are still asked, by a living enemy",QO);
ok(QO.next.length>0&&JSON.stringify(QO.next)===JSON.stringify(QO.wrong.slice(0,QO.next.length))&&QO.noAdjRepeat,"after all questions: wrong ones first (in the order missed), no back-to-back repeat",{next:QO.next,wrong:QO.wrong});
/* 2026-12-09 Ruina 정렬: 사서 1명 승률은 기준 아님(그냥 어렵다, 기록만). 적 크기 ≈ 사서 크기라 한 방 ≈ 10%(7~10방) */
ok(bal.simParty===1&&bal.sim30.win<=0.36,"sim solo 30%: win ≤ 36% (solo 70% is recorded only: "+bal.sim70.win+")",{s70:bal.sim70,s30:bal.sim30});
ok(bal.hit.n>500&&bal.hit.med>=0.07&&bal.hit.med<=0.16,"Ruina-size enemies: one librarian hit ≈ 7~16% of that enemy's max HP (median)",bal.hit);
ok(bal.hit.fullN>100&&bal.hit.oneShot<=0.05,"a full-HP enemy is one-shot by a single hit ≤ 5% of the time",bal.hit);
ok(bal.giftHp>0&&bal.sim30x3.win<=0.36&&bal.sim70x3.win>=0.75&&bal.sim70x3hard.win>=0.6,"sim three librarians with normal gifts: 30% → mostly loses (≤36% target), 70% → wins (20문제 미만 75%↑ · 20문제 이상 60%↑)",{giftHp:bal.giftHp,s30:bal.sim30x3,s70:bal.sim70x3,hard:bal.sim70x3hard});

/* ---------- 6-b) 장서복 능력치·효과·감정 4 주사위 (2026-12-09 Ruina 정렬) ---------- */
const kp=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, s=G.save, o={}, X0=()=>A.internals();
  const k0=(s.unlockedKeyIds||[]).slice(), p0=(s.party||[]).slice(), eq0=G.libs.keyOf?null:null;
  s.unlockedKeyIds=G.data.KEY_PAGES.map(k=>k.id); G.libs.sync(s); G.libs.setParty(s,["kyu"]);
  G.libs.equipKey(s,"kyu","nightfall-coat"); A.create("beccaria"); { const u=A.mb.battle.units.find(u=>u.side==="ally"), X=X0()[u.id], K=A.keyStats("nightfall-coat");
    o.nf={hp:u.maxHp,exp:K.hp+(A.libMods("kyu").hp||0),st:u.maxStagger,kst:K.st,speed:X.speed,kspeed:K.speed,n:X.nDice,bleed:(u.status||[]).filter(x=>x.id==="bleed").reduce((t,x)=>t+x.stacks,0)}; }
  G.libs.equipKey(s,"kyu","novice"); A.create("beccaria"); { const u=A.mb.battle.units.find(u=>u.side==="ally"); o.nov={hp:u.maxHp,base:A.MB.KEY_BASE.hp+(A.libMods("kyu").hp||0),bleed:(u.status||[]).length};
    A.answer(true); A.resolveOnly(); u.emotion=A.MB.emoDieAt; A.nextScene(); o.emo={dice:u.dice.length,n:X0()[u.id].nDice}; }
  /* 효과 계산(mbPassiveAdd): 방어·반격 / 같은 적 노리기 / 전용 책장 */
  { const foe={id:"e1"}, mk=(dice)=>({id:"a1",side:"ally",dice}), att={type:"참격"}, grd={type:"방어"};
    o.guard=[mbPassiveAdd(mk([]),{guardAdd:2},null,foe,grd),mbPassiveAdd(mk([]),{guardAdd:2},{counter:true},foe,{type:"회피"}),mbPassiveAdd(mk([]),{guardAdd:2},null,foe,att)];
    A.create("beccaria"); const B=A.mb.battle, al=B.units.filter(u=>u.side==="ally");
    const me=al[0]; me.dice=[{card:"turn-page",target:{unit:"e1",die:null}}];
    o.focusAlone=mbPassiveAdd(me,{focusAdd:2},null,foe,att);
    o.excl=[mbPassiveAdd(mk([{card:"mirror-turn"}]),{exclusiveAdd:2,page:"mirror-turn"},null,foe,att),mbPassiveAdd(mk([{card:"turn-page"}]),{exclusiveAdd:2,page:"mirror-turn"},null,foe,att),mbPassiveAdd(mk([{card:"mirror-turn"}]),{exclusiveAdd:2,page:"mirror-turn"},null,foe,grd)]; }
  /* 타인 점유: 빛 2 이상 책장 2장 → 다음 막 책장 +1 */
  G.libs.equipKey(s,"kyu","possession-coat"); A.create("beccaria"); { const u=A.mb.battle.units.find(u=>u.side==="ally"), X=X0()[u.id]; A.answer(true);
    u.dice.forEach(d=>{ d.card="stamp-seal"; d.target=null; }); const h0=X.handIds.length; A.resolveOnly(); o.heavy={drew:X.heavyDrew||0,pending:X.pendingDraw};
    A.nextScene(); o.heavy.hand=X.handIds.length; o.heavy.h0=h0; }
  G.libs.equipKey(s,"kyu","novice"); s.unlockedKeyIds=k0; G.libs.sync(s); if(p0.length) G.libs.setParty(s,p0);
  return o; });
ok(kp.nf.hp===kp.nf.exp&&kp.nf.st===kp.nf.kst&&JSON.stringify(kp.nf.speed)===JSON.stringify(kp.nf.kspeed)&&kp.nf.n===2,"outfit stats: HP / stagger / speed range / speed dice come from the equipped outfit",kp.nf);
ok(kp.nov.hp===kp.nov.base&&kp.nov.bleed===0,"novice outfit uses KEY_BASE",kp.nov);
ok(kp.nf.bleed>=2,"밤과 낮: librarian starts each scene with bleed 2 on self",kp.nf);
ok(kp.emo.dice===kp.emo.n+1,"emotion ≥ emoDieAt gives +1 speed die",kp.emo);
ok(JSON.stringify(kp.guard)==="[2,2,0]","주거의 평온: +2 on guard dice and counter pages only",kp.guard);
ok(kp.focusAlone===0,"쟁의 현장: no bonus when no other librarian targets the same enemy",kp);
ok(JSON.stringify(kp.excl)==="[2,0,0]","위계와 위력: attack dice +2 only in a scene using 「등 뒤의 거울」",kp.excl);
ok(kp.heavy.drew===1&&kp.heavy.hand>kp.heavy.h0-2+1,"타인 점유: two cost-2 pages in one scene → draw 1 more next scene",kp.heavy);

/* ---------- 7) 저장 v2: 사서 레벨 제거 — 예전 저장(level/xp/maxHp)을 불러도 문제없고 필드는 사라진다 ---------- */
await p.evaluate(()=>{ const G=__studyGame, K=G.gifts.SAVE_KEY, cur=JSON.parse(localStorage.getItem(K)||"{}");
  localStorage.setItem(K,JSON.stringify({...cur,hp:150,maxHp:188,level:12,xp:77,exp:5,receptionsWon:3,conqueredIds:["pomodoro"]})); });
await p.goto(BASE); await p.waitForFunction(()=>window.__studyGame&&window.__studyGame.battleApi);
const mig=await p.evaluate(()=>{ const G=__studyGame, s=G.save, K=G.gifts.SAVE_KEY; const o={};
  o.fields=["level","xp","exp","maxHp"].filter(k=>k in s); o.saveV=s.saveV; o.kept={won:s.receptionsWon,conq:s.conqueredIds};
  o.eff=G.gifts.effectiveMaxHp(s); o.base=G.engine.COMBAT.playerStartHp+G.gifts.withKeyMods(G.gifts.giftTotals(s),s).hp;
  
  try{ localStorage.setItem(K,JSON.stringify(s)); }catch(e){} const st=JSON.parse(localStorage.getItem(K)); o.stored=["level","xp","exp","maxHp"].filter(k=>k in st);
  const fresh=G.gifts.loadSave(); o.freshFields=["level","xp","exp","maxHp"].filter(k=>k in fresh); o.freshV=fresh.saveV;
  { const A=G.battleApi; A.create("pomodoro"); o.ally=A.mb.battle.units.filter(u=>u.side==="ally").map(u=>[u.maxHp,u.maxStagger]); o.allyExp=[A.allyStats(A.libMods("kyu"),"pomodoro").hp,A.allyStats(A.libMods("kyu"),"pomodoro").st]; }
  return o; });
ok(mig.fields.length===0&&mig.saveV===2&&mig.stored.length===0&&mig.freshFields.length===0&&mig.freshV===2,"old save with level/xp/maxHp loads; those fields are dropped, saveV=2",mig);
ok(mig.kept.won===3&&JSON.stringify(mig.kept.conq)==='["pomodoro"]'&&mig.eff===mig.base&&!mig.lobbyUndef,"other progress kept; 1:1 max HP = fixed base + gifts/key page (no level)",mig);
ok(mig.ally.length>0&&mig.ally[0][0]===mig.allyExp[0]&&mig.ally[0][1]===mig.allyExp[1],"multi librarian stats after migration = fixed allyStats",mig);
/* 몸 노리기(die:null) — 라오루 규칙(2026-11-23): 그 적에게 합이 안 잡힌 나보다 느린 주사위가 있으면 끌어와 합, 없으면 몸에 일방 공격 */
const body=await p.evaluate(()=>{ const G=Game.battle, out={};
  const prep=(mySpeed,enemySpeeds)=>{ G.leave(); G.begin("beccaria"); const q=G.question(); G.answer(q.type==="short"?String(q.answer):q.correctIndex);
    const B=G.state, a=B.units.find(u=>u.side==="ally"), e=B.units.find(u=>u.side==="enemy"&&u.dice.length>=1);
    a.dice[0].speed=mySpeed; e.dice.forEach((d,k)=>{ d.speed=enemySpeeds[k%enemySpeeds.length]; });
    const c=G.hand(a.id).find(c=>G.usable(a.id,c).usable); return {B,a,e,c}; };
  { const {a,e,c}=prep(9,[1]); const r=G.assign(a.id,0,c,{unit:e.id,die:null}); out.slower={r,t:{...a.dice[0].target},clash:G.isClash(a.id,0)}; }
  { const {a,e,c}=prep(2,[99]); const r=G.assign(a.id,0,c,{unit:e.id,die:null}); out.faster={r,t:{...a.dice[0].target},clash:G.isClash(a.id,0)}; }
  G.leave(); return out; });
ok(body.slower.r.ok&&body.slower.clash&&body.slower.t.die!=null,"몸 노리기: 합 안 잡힌 적 주사위가 나보다 느리면 끌어와 합",body.slower);
ok(body.faster.r.ok&&!body.faster.clash&&body.faster.t.die==null,"몸 노리기: 적 주사위가 모두 나보다 빠르면 몸에 일방 공격",body.faster);
/* ---------- 기믹(2026-11-23): 상태·책장 효과 ---------- */
const gm=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, out={};
  /* 준비: insult 손님, 사서 하나, 정답, 손패를 원하는 책장으로 */
  const prep=(hand,gid="insult")=>{ A.begin(gid); const B=G.battle, X=A.internals(), U=id=>B.units.find(u=>u.id===id); A.setRng(()=>0.5); A.answer(true);
    X.a1.handIds.splice(0,X.a1.handIds.length,...hand); U("a1").light=9; U("a1").maxLight=9; U("a1").emotion=3; return {B,X,U}; };
  /* ① 출혈: 공격 주사위를 굴릴 때마다 그만큼 잃고 1/3 줄어듦 */
  { const {B,X,U}=prep(["turn-page"]); const e=B.units.find(u=>u.side==="enemy"&&u.dice.length&&mbDiceAtk(u));
    function mbDiceAtk(u){ return true; }
    Game.battle.give(e.id,"bleed",6); const st0=Game.battle.status(e.id); B.units.filter(u=>u.side==="enemy").forEach(x=>x.dice.forEach((d,k)=>A.setEnemyTarget(x.id,k,{unit:"a1",die:null})));
    const hp0=X[e.id].cu.hp; const ev=A.resolveOnly(); const mine=ev.filter(v=>v.fx&&v.fx.some(f=>f.kind==="bleed"&&f.unit===e.id));
    out.bleed={st0,hp0,events:mine.length,lost:mine.reduce((t,v)=>t+v.fx.filter(f=>f.kind==="bleed"&&f.unit===e.id).reduce((a,f)=>a+f.hp,0),0),left:Game.battle.status(e.id).map(s=>s.id+s.stacks)}; }
  /* ② 다음 막 상태: 주면 대기 → 다음 막에 켜짐 → 그다음 막엔 사라짐. 신속은 속도 주사위 + */
  { const {B,U}=prep(["turn-page"]); Game.battle.give("a1","haste",4); const s0=Game.battle.status("a1").map(s=>s.id+(s.pending?"?":"")+s.stacks);
    A.resolveOnly(); A.nextScene(); const s1=Game.battle.status("a1").map(s=>s.id+(s.pending?"?":"")+s.stacks), sp1=U("a1").dice.map(d=>d.speed);
    A.answer(true); A.resolveOnly(); A.nextScene(); const s2=Game.battle.status("a1").length;
    out.pend={s0,s1,sp1,s2,minSpeed:G.battleApi.MB?G.battleApi.MB.allySpeed[0]:2}; }
  /* ③ 조건부 위력: 특정된 한 사람 — 살아 있는 적이 하나면 +4 */
  { const {B,X,U}=prep(["singled-out"]); const foes=B.units.filter(u=>u.side==="enemy"); foes.slice(1).forEach(f=>{ X[f.id].cu.hp=0; f.hp=0; });
    const e=foes[0]; A.assign("a1",0,"singled-out",{unit:e.id,die:null}); const ev=A.resolveOnly(), mine=ev.find(v=>v.by&&v.by.unit==="a1");
    const base=G.engine.playerDieRange({type:"참격",min:3,max:6},true,false,3,0); const baseK=G.engine.playerDieRange({type:"참격",min:3,max:6},true,true,3,0); out.power={range:mine&&mine.steps[0].pRange,base,baseK}; }   /* 무작위 문제가 핵심 문제면 baseK */
  /* ④ [적중] 출혈 3: 출판물의 확성기 */
  { const {B,X}=prep(["press-megaphone"]); const e=B.units.find(u=>u.side==="enemy"); B.units.filter(u=>u.side==="enemy").forEach(x=>x.dice.forEach((d,k)=>A.setEnemyTarget(x.id,k,{unit:"a1",die:null})));
    e.dice.forEach(d=>d.speed=1); A.assign("a1",0,"press-megaphone",{unit:e.id,die:null}); const ev=A.resolveOnly(), mine=ev.find(v=>v.by&&v.by.unit==="a1"&&v.by.die===0);
    out.hitFx={hit:!!(mine&&mine.steps.some(s=>s.dmg&&s.dmg.unit===e.id&&s.dmg.hp>0)),fx:mine&&mine.fx}; }
  /* ⑤ 반격(친고죄): 대상 없이 놓아도 개막 가능, 나를 일방 공격하는 교환에만 맞선다 */
  { const {B,X}=prep(["complaint-only"]); const r=A.assign("a1",0,"complaint-only",{unit:B.units.find(u=>u.side==="enemy").id,die:null});
    const tgt=B.units.find(u=>u.id==="a1").dice[0].target, ready=Game.battle.ready();
    B.units.filter(u=>u.side==="enemy").forEach(x=>x.dice.forEach((d,k)=>A.setEnemyTarget(x.id,k,{unit:"a1",die:null})));
    const ev=A.resolveOnly(); out.counter={ok:r.ok,tgt,ready,counterEv:ev.filter(v=>v.counter).length,firstCounter:(ev.find(v=>v.counter)||{}).kind}; }
  /* ⑥ 마비: 이번 막 그 수만큼 주사위가 최솟값 */
  { const {B,X,U}=prep(["turn-page"]); const e=B.units.find(u=>u.side==="enemy"&&u.dice.length); Game.battle.give(e.id,"para",9); A.resolveOnly(); A.nextScene(); A.answer(true);
    const e2=B.units.find(u=>u.id===e.id); B.units.filter(u=>u.side==="enemy").forEach(x=>x.dice.forEach((d,k)=>A.setEnemyTarget(x.id,k,{unit:"a1",die:null})));
    const ev=A.resolveOnly(), rs=ev.filter(v=>v.by&&v.by.unit===e.id).flatMap(v=>v.steps.map(s=>s.gRange)).filter(Boolean); out.para={n:rs.length,flat:rs.every(r=>r[0]===r[1])}; }
  /* ⑦ 보호: 맞을 때마다 체력 피해 −(엔진 hitUnit) */
  { const E=G.engine, u1=E.mkUnit(100,50), u2=E.mkUnit(100,50); const a=E.hitUnit(u1,"참격",6,{}), b=E.hitUnit(u2,"참격",6,{flat:-2}); out.prot={a:a.hp,b:b.hp}; }
  /* ⑧ 밤 막(절도죄 착수·기수 손님): 짝수 막이 밤, 밤에 틀리면 적 주사위 +1 */
  { const {B}=prep(["turn-page"],"theft-intent"); const e=B.units.find(u=>u.side==="enemy"&&u.dice.length&&u.dice[0].card);
    const d1=Game.battle.cardInfo(e.dice[0].card).dice[0]; out.night={n1:!!B.night,day:[d1.min,d1.rightMin]};
    A.resolveOnly(); A.nextScene(); out.night.n2=!!B.night; A.answer(false);
    const e2=B.units.find(u=>u.side==="enemy"&&u.dice.length&&u.dice[0].card); const d2=Game.battle.cardInfo(e2.dice[0].card).dice[0]; out.night.wrong=[d2.min,d2.wrongMin,d2.max,d2.wrongMax]; }
  A.begin("beccaria"); return out; });
ok(!gm.night.n1&&gm.night.n2&&gm.night.day[0]===gm.night.day[1]&&gm.night.wrong[0]===gm.night.wrong[1]+1&&gm.night.wrong[2]===gm.night.wrong[3]+1,"기믹 밤 막: 2막이 밤, 밤에 틀리면 적 주사위 +1",gm.night);
ok(gm.bleed.st0.some(s=>s.id==="bleed"&&s.stacks===6&&!s.pending)&&gm.bleed.events>=1&&gm.bleed.lost>=6,"기믹 출혈: 바로 켜지고, 공격 주사위를 굴리면 그만큼 체력을 잃고 줄어듦",gm.bleed);
ok(gm.pend.s0.join()==="haste?4"&&gm.pend.s1.join()==="haste4"&&gm.pend.sp1.every(v=>v>=5)&&gm.pend.s2===0,"기믹 다음 막 상태: 대기 → 다음 막 켜짐(신속 +4) → 그다음 막 사라짐",gm.pend);
ok(gm.power.range&&[gm.power.base,gm.power.baseK].some(b=>gm.power.range[0]===b[0]+4&&gm.power.range[1]===b[1]+4),"기믹 조건부 위력: 특정된 한 사람 — 적이 하나면 +4",gm.power);
ok(!gm.hitFx.hit||(gm.hitFx.fx||[]).some(f=>f.kind==="give"&&f.status==="bleed"&&f.n===3),"기믹 [적중] 출혈 3",gm.hitFx);
ok(gm.counter.ok&&gm.counter.tgt===null&&gm.counter.ready&&gm.counter.counterEv>=1&&gm.counter.firstCounter==="clash","기믹 반격: 대상 없이 개막 가능, 나를 일방 공격하면 맞섬",gm.counter);
ok(gm.para.n>=1&&gm.para.flat,"기믹 마비: 그 막 주사위가 최솟값",gm.para);
ok(gm.prot.a-gm.prot.b===2,"기믹 보호: 맞을 때 체력 피해 −2",gm.prot);
ok(errs.length===0,"no errors",errs);
/* 2026-11-25 큐 양: 같은 눈(비김)이면 그 합을 다시 굴린다(회피의 비김 남음 규칙은 그대로). 3번 연속 비기면 둘 다 소모 */
{ const tie=await p.evaluate(()=>{ const E=__studyGame.engine, o={};
    const seq=a=>{ let i=0; return ()=>a[i++%a.length]; };
    const run=(pd,gd,vals)=>{ const P=E.mkUnit(1000,1000), G=E.mkUnit(1000,1000); const st=E.resolveScene({P,G,pDice:pd,gDice:gd,correct:true,isKey:false,rng:seq(vals),pRangeFn:d=>[d.min,d.max],gRangeFn:d=>[d.min,d.max]});
      return {n:st.length,out:st.map(x=>x.outcome),idx:st.map(x=>[x.pIdx,x.gIdx]),retry:st.map(x=>!!x.retry),gHp:1000-G.hp,pHp:1000-P.hp}; };
    const A=[{type:"참격",min:1,max:2}], D=[{type:"방어",min:1,max:2}], V=[{type:"회피",min:1,max:2}];
    o.aa=run(A,A,[0.1,0.1,0.9,0.1]);          /* 1:1 비김 → 다시 2:1 → 사서 승 */
    o.ad=run(A,D,[0.1,0.1,0.1,0.9]);          /* 공격 대 방어 비김 → 다시 1:2 → 방어 승 */
    o.cap=run(A,A,[0.1]);                     /* 계속 비기면 처음 + 다시 3번 = 4단계 뒤 둘 다 소모 */
    o.ev=run(A,V,[0.1,0.1]);                  /* 회피 비김: 예전대로 회피가 남고 공격 주사위만 소모(다시 굴리지 않음) */
    return o; });
  ok(tie.aa.n===2&&tie.aa.out.join()==="tie,P"&&tie.aa.idx[1].join()==="0,0"&&tie.aa.retry[1]&&tie.aa.gHp>0,"비김 → 같은 주사위로 다시 굴려 승패",tie.aa);
  ok(tie.ad.n===2&&tie.ad.out.join()==="tie,G"&&tie.ad.retry[1],"공격 대 방어 비김도 다시",tie.ad);
  ok(tie.cap.n===4&&tie.cap.out.every(x=>x==="tie")&&tie.cap.gHp===0&&tie.cap.pHp===0,"3번 다시 비기면 둘 다 소모(무한 반복 없음)",tie.cap);
  ok(tie.ev.n===1&&tie.ev.out[0]==="tie"&&!tie.ev.retry[0],"회피 비김은 예전대로(다시 굴리지 않음)",tie.ev); }
/* 2026-11-25 큐 양: 흐트러진 적에게도 방어·회피 책장은 댈 수 있다(부가효과는 받음). 다만 막 진행 중 흐트러진 적을 상대로
   방어·회피만 남은 교환은 연출할 게 없으니 ev.idle=true(무대·화면은 연출 없이 넘김) */
{ const sg=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, o={};
    A.begin("beccaria"); A.setRng(()=>0.5); A.answer(true); const B=G.battle, U=id=>B.units.find(u=>u.id===id), X=A.internals();
    X.e1.cu.stag=1; U("e1").staggered=true; U("e1").dice=[]; X.e1.cu.hp=U("e1").hp=U("e1").maxHp=9999;   /* 공격 책장에 먼저 쓰러지면 방어 주사위가 다른 적으로 옮겨 간다 → 버티게 */ U("a1").light=9; U("a1").emotion=5; X.a1.handIds.splice(0,X.a1.handIds.length,"silence","turn-page");   /* 흐트러진 적은 그 막 주사위가 없다 */
    B.units.filter(u=>u.side==="enemy").forEach(e=>e.dice.forEach((d,k)=>A.setEnemyTarget(e.id,k,{unit:"a2",die:null})));
    o.def=A.assign("a1",0,"silence",{unit:"e1",die:null}); o.atk=A.assign("a1",1,"turn-page",{unit:"e1",die:null});
    const evs=A.resolveOnly(), mine=i=>evs.find(e=>e.by&&e.by.unit==="a1"&&e.by.die===i);
    o.defEv=mine(0)&&{kind:mine(0).kind,idle:mine(0).idle,target:mine(0).target};
    o.atkEv=mine(1)&&{kind:mine(1).kind,idle:!!mine(1).idle};
    o.others=evs.filter(e=>e.by&&e.by.unit!=="a1").every(e=>!e.idle);
    return o; });
  ok(sg.def.ok&&sg.atk.ok,"흐트러진 적에게도 방어·회피·공격 책장을 댈 수 있음",sg);
  ok(sg.defEv&&sg.defEv.target==="e1"&&sg.defEv.idle===true,"흐트러진 적 상대 방어·회피만 교환 → idle(연출 없이 넘김)",sg);
  ok(sg.atkEv&&sg.atkEv.idle===false&&sg.others,"공격 교환·다른 교환은 idle 아님",sg); }
/* 2026-11-28 연속 정답 콤보·숙달 별·재방문 손님 */
{ const r=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, o={}; const DAY=864e5; let now=Date.UTC(2026,10,1); A.setNow(()=>now);
    /* 콤보: 연속 정답 3번째 막부터 사서 주사위 +1, 오답이면 0 */
    A.create("beccaria",{rng:()=>0.5}); const u="a1", cid=A.hand(u)[0];
    const rng=()=>{ const i=Game.battle.cardInfo(cid,u); const d=i&&i.dice&&i.dice[0]; return d?[d.min,d.max]:null; };
    o.c=[]; for(let k=0;k<3;k++){ A.answer(true); o.c.push(Game.battle.combo()); if(k<2){ A.resolveOnly(); A.nextScene(); } }
    o.r3=rng(); A.mb.combo=2; o.r2=rng(); A.mb.combo=3;            /* 같은 순간 콤보 2 와 3 비교 */
    A.resolveOnly(); A.nextScene(); A.answer(false); o.after=Game.battle.combo();
    /* 숙달: 저장 초기화 후 시계를 돌리며 */
    const s=G.save, win=(gid,acc)=>{ A.create(gid,{rng:()=>0.5}); const rec=A.reception; rec.sessionTotal=10; rec.sessionCorrect=Math.round(acc*10); A.mb.outcome="win";
      const first=!s.conqueredIds.includes(gid); if(first) s.conqueredIds=[...s.conqueredIds,gid]; if(first) A.reception.isRecall=false; const res=Game.battle.settle(); Game.battle.leave(); return res; };
    s.conqueredIds=s.conqueredIds.filter(x=>x!=="pomodoro"); delete (s.mastery||{}).pomodoro;
    const M=()=>Game.mastery("pomodoro");
    o.m0=M(); const r1=win("pomodoro",0.6); o.m1=M(); o.r1=r1.mastery;
    now+=DAY*0.5; win("pomodoro",0.9); o.m1b=M();                 /* 하루 안 지남 → 그대로 */
    now+=DAY*0.6; o.due1=M().dueNow; win("pomodoro",0.6); o.m1c=M(); o.gap1=(M().due-now)/DAY; /* 정답률 60% → 별 그대로, 손님은 돌아감 */
    win("pomodoro",0.75); o.m2=M();                                 /* 하루 지남 + 70% → ★2 */
    now+=DAY*3.1; o.due2=M().dueNow; win("pomodoro",0.7); o.m2b=M(); o.gap2=(M().due-now)/DAY; win("pomodoro",0.85); o.m3=M();
    now+=DAY*7.1; o.due3=M().dueNow; win("pomodoro",0.5); o.m3b=M();   /* ★3 유지 관리: 이기면 30일 뒤로 */
    /* 예전 저장(정복했지만 숙달 기록 없음) → ★1, 바로 다시 찾아옴 */
    s.conqueredIds=[...new Set([...s.conqueredIds,"bentham"])]; delete s.mastery.bentham; o.legacy=Game.mastery("bentham");
    /* 다시 찾아온 날 접대하면 기프트 확률이 오른다(회상 기본보다 크게, 상한 안) */
    o.rate={due:A.giftRate("bentham",true), notDue:A.giftRate("pomodoro",true)};
    A.setNow(null); return o; });
  ok(r.c.join()==="1,2,3"&&r.r3[0]===r.r2[0]+1&&r.r3[1]===r.r2[1]+1,"콤보: 3연속 정답부터 사서 주사위 +1",r);
  ok(r.after===0,"오답이면 콤보 0",r.after);
  ok(r.m0.stars===0&&r.m1.stars===1&&r.r1&&r.r1.after===1,"첫 정복 → ★1(결과에 실림)",r);
  ok(r.m1b.stars===1&&!r.due1===false&&r.m1c.stars===1&&r.m2.stars===2,"★2: 하루 지나고 정답률 70% 이상",r);
  ok(r.due2===true&&r.m2b.stars===2&&r.m3.stars===3,"★3: 3일 지나고 80% 이상",r);
  ok(r.m1c.dueNow===false&&r.gap1===1&&r.m2b.dueNow===false&&r.gap2===3,"다시 찾아온 손님을 이기면 정답률이 모자라 별이 안 올라도 표식은 사라짐(★1 1일·★2 3일 뒤 다시)",r);
  ok(r.due3===true&&r.m3b.stars===3&&r.m3b.dueNow===false,"★3 뒤엔 7일마다 찾아오고, 이기면 다음으로",r);
  ok(r.legacy.stars===1&&r.legacy.dueNow===true,"예전 저장의 정복 손님은 ★1·다시 찾아옴",r.legacy);
  ok(r.rate.due>r.rate.notDue,"다시 찾아온 손님은 기프트 확률↑",r.rate); }
/* 2026-12-22 본편: 날짜·숙달 별로 한 장씩, 4월 1일부터 별 조건 없음. 본문은 출력하지 않는다(스포일러) */
{ const r=await p.evaluate(()=>{ const s=__studyGame.save, T=Game.story, W=Game.data.WEAK_POINTS, o={}, keep={m:s.mastery,c:s.conqueredIds,st:s.story};
    const stars=n=>{ s.conqueredIds=[]; s.mastery={}; W.forEach(g=>{ const k=Math.min(3,n); n-=k; if(k) s.mastery[g.id]={stars:k,at:1,due:9e15}; }); };
    const nx=d=>{ const c=T.next(d); return c?c.n:null; }, max=W.length*3;
    o.bad=STORY.filter((c,i)=>c.n!==i||!c.title||![1,2,3].includes(c.narrator)||!/^\d{4}-\d\d-\d\d$/.test(c.from)||(i&&c.from<=STORY[i-1].from)||!c.paras.length||c.paras.some(x=>x.length>160||x.length<10||/["]|시험|\d월/.test(x))).map(c=>c.n);
    s.story=undefined; stars(0); o.before=nx("2026-12-21"); o.pro=nx("2026-12-22"); o.book0=T.book().length;
    stars(4); T.seen(0); o.at=s.story.starsAt; o.early=nx("2027-01-04"); o.few=nx("2027-01-05"); stars(6); o.few2=nx("2027-01-05"); stars(7); o.one=nx("2027-01-05");
    T.seen(0); o.dup=s.story.seen.length; stars(0); o.april=nx("2027-04-01"); o.march=nx("2027-03-31");
    stars(max-1); s.story={seen:[0],starsAt:max-1}; o.almost0=nx("2027-01-05"); stars(max); o.almost1=nx("2027-01-05");
    s.story={seen:[0],starsAt:max}; o.full=nx("2027-01-05");
    s.story={seen:STORY.map(c=>c.n),starsAt:0}; o.end=nx("2027-05-01"); o.bookAll=T.book().length===STORY.length;
    s.story={seen:"x",starsAt:"y"}; o.broken=nx("2026-12-22");
    const K=__studyGame.acq.SAVE_KEY, old=localStorage.getItem(K); localStorage.setItem(K,JSON.stringify({...JSON.parse(JSON.stringify(s)),story:{seen:[0,"a",1],starsAt:5,finaleWon:1}})); o.load=__studyGame.acq.loadSave().story;
    if(old) localStorage.setItem(K,old); else localStorage.removeItem(K);
    s.mastery=keep.m; s.conqueredIds=keep.c; s.story=keep.st; return o; });
  ok(r.bad.length===0,"본편 장마다 번호·제목·서술 사서·날짜 순서·문단 길이",r.bad);
  ok(r.before===null&&r.pro===0&&r.book0===0,"서장은 첫날부터 별 없이",r);
  ok(r.at===4&&r.early===null&&r.few===null&&r.few2===null&&r.one===1&&r.dup===1,"다음 장: 날짜가 되고 새 별 3개가 모여야",r);
  ok(r.april===1&&r.march===null,"4월 1일부터는 별이 없어도 열림",r);
  ok(r.almost0===null&&r.almost1===1&&r.full===1,"남은 별이 모자라면 남은 만큼만 요구",r);
  ok(r.end===null&&r.bookAll&&r.broken===0,"다 봤으면 없음, 깨진 저장은 처음부터",r);
  ok(JSON.stringify(r.load)===JSON.stringify({seen:[0,1],starsAt:5,finaleWon:true}),"본편 저장 불러오기",r.load); }
/* 2026-12-09 손님 이야기: 모든 손님에 3회차, 회차 = 숙달 별, 발현은 회차마다 한 번, 기억은 ★3 */
{ const r=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, o={}; const DAY=864e5; let now=Date.UTC(2026,11,1); A.setNow(()=>now);
    const L=typeof GUEST_LORE!=="undefined"?GUEST_LORE:{}, nz=a=>Array.isArray(a)&&a.length>0&&a.every(x=>typeof x==="string"&&x.length>10&&x.length<=160);
    o.bad=Game.data.WEAK_POINTS.filter(g=>{ const l=L[g.id]; return !l||!nz(l.escape)||!nz(l.hall)||!nz(l.memory)||!Array.isArray(l.acts)||l.acts.length!==3||!l.acts.every(a=>nz(a.rise)&&nz(a.seal)); }).map(g=>g.id);
    const s=G.save, gid="pomodoro", win=acc=>{ A.create(gid,{rng:()=>0.5}); const rec=A.reception; rec.sessionTotal=10; rec.sessionCorrect=Math.round(acc*10); A.mb.outcome="win";
      const first=!s.conqueredIds.includes(gid); if(first){ s.conqueredIds=[...s.conqueredIds,gid]; A.reception.isRecall=false; } const res=Game.battle.settle(); Game.battle.leave(); return res; };
    s.conqueredIds=s.conqueredIds.filter(x=>x!==gid); delete (s.mastery||{})[gid]; s.loreSeen={};
    o.book0=Game.lore.book(gid).length; o.peek=Game.lore.intro(gid,true); o.seen0=(s.loreSeen||{})[gid]|0;
    const i1=Game.lore.intro(gid); o.i1={act:i1&&i1.act,n:i1&&i1.paras.length,want:L[gid].escape.length+L[gid].hall.length+L[gid].acts[0].rise.length}; o.i1b=Game.lore.intro(gid);
    const w1=win(0.9); o.seal1=Game.lore.seal(gid,w1.mastery.after); o.i2early=Game.lore.intro(gid);
    now+=DAY*1.1; o.i2=Game.lore.intro(gid); o.i2b=Game.lore.intro(gid); win(0.9); o.st2=Game.mastery(gid).stars;
    o.bookMid=Game.lore.book(gid).map(e=>e.k+(e.act||""));
    now+=DAY*3.1; o.i3=Game.lore.intro(gid); win(0.9); o.bookEnd=Game.lore.book(gid).map(e=>e.k+(e.act||""));
    now+=DAY*7.1; o.i4=Game.lore.intro(gid);
    A.setNow(null); return o; });
  ok(r.bad.length===0,"손님마다 이야기(탈출·도서관·기억·3회차 발현/잠재움)",r.bad);
  ok(r.book0===0&&r.peek&&r.peek.act===1&&r.seen0===0,"처음엔 기록 없음, 미리 보기(peek)는 본 것으로 치지 않음",r);
  ok(r.i1.act===1&&r.i1.n===r.i1.want&&r.i1b===null,"1차: 탈출·도서관·발현을 한 번만",r.i1);
  ok(r.seal1&&r.seal1.act===1&&r.seal1.paras.length>0&&r.i2early===null,"첫 정복 → 1차 각인, 다시 찾아오기 전엔 발현 없음",r);
  ok(r.i2&&r.i2.act===2&&r.i2b===null&&r.st2===2,"다시 찾아온 ★1 → 2차 발현 한 번",r);
  ok(r.bookMid.join()==="escape,rise1,seal1,rise2,seal2","★2 기록: 탈출~2차 각인까지, 기억은 아직",r.bookMid);
  ok(r.i3&&r.i3.act===3&&r.bookEnd.join()==="escape,rise1,seal1,rise2,seal2,rise3,seal3,memory"&&r.i4===null,"★3 → 3차 발현·각인 + 갇히기 전의 기억, 그 뒤엔 발현 없음",r); }
/* 2026-12-09 재발현: 다시 찾아온 손님은 지난번 마지막으로 틀린 문제를 먼저(틀린 순서대로), 맞히면 목록에서 빠짐 */
{ const r=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, s=G.save, o={}, gid="beccaria", now=Date.now();
    const ids=Game.data.GUEST_BY[gid].questions.map(q=>q.id), want=[ids[ids.length-1],ids[ids.length-2]];
    s.conqueredIds=[...new Set([...s.conqueredIds,gid])];
    s.missed={...(s.missed||{}),[gid]:want.slice()}; s.mastery={...s.mastery,[gid]:{stars:1,at:0,due:now-1000}};
    o.first=[]; A.create(gid,{rng:()=>0.3}); for(let k=0;k<2;k++){ o.first.push(Game.battle.state.question.id); A.answer(k===0); if(k===0){ A.resolveOnly(); A.nextScene(); } }
    o.after=(s.missed[gid]||[]).slice(); Game.battle.leave();
    s.missed={...s.missed,[gid]:want.slice()}; s.mastery={...s.mastery,[gid]:{stars:1,at:now,due:now+864e5}};
    A.create(gid,{rng:()=>0.3}); o.notDue=Game.battle.state.question.id; Game.battle.leave();
    return {...o,want}; });
  ok(r.first.join()===r.want.join(),"다시 찾아온 손님: 지난번 틀린 문제를 먼저",r);
  ok(r.after.join()===r.want[1],"맞힌 문제는 틀린 목록에서 빠지고, 또 틀린 건 남음",r.after);
  ok(r.notDue!==r.want[0]||r.want[0]===undefined,"다시 찾아온 날이 아니면 원래 순서(무작위)",r.notDue); }
/* ---------- 감정 = 라오루식 코인 + 정답 덤(2026-12-12 큐 양 B안) ---------- */
{ const r=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, o={}, U=id=>A.mb.battle.units.find(u=>u.id===id);
    A.create("beccaria"); A.answer(true); o.quiz=A.mb.battle.units.filter(u=>u.side==="ally").map(u=>u.emotionCharge);
    A.create("beccaria"); A.answer(false); o.wrong=A.mb.battle.units.filter(u=>u.side==="ally").map(u=>u.emotionCharge);
    A.resolveOnly(); o.after=A.mb.battle.units.map(u=>({id:u.id,side:u.side,c:u.emotionCharge,pos:u.emoPos,neg:u.emoNeg,lv:u.emotion}));
    A.create("beccaria"); const a=U("a1"), e=U("e1"), X=A.internals(); const N=A.MB.EMO.need; a.emotion=0; a.emotionCharge=N[0]+1; const pd=X.a1.pendingDraw; e.emotion=3; e.emotionCharge=N[3]; mbEmoLevel();
    o.lv={a:[a.emotion,a.emotionCharge,a.chargesPerEmotion,X.a1.pendingDraw-pd],e:[e.emotion,e.emotionCharge,e.chargesPerEmotion],need:A.MB.EMO.need};
    const n0=X.e1.S.speedDice; A.answer(true); A.resolveOnly(); if(!A.mb.outcome&&U("e1").hp>0&&!X.e1.cu.stag){ A.nextScene(); o.edice=[U("e1").dice.length,n0]; }
    return o; });
  ok(r.quiz.every(c=>c===1),"정답이면 사서마다 감정 코인 +1",r.quiz);
  ok(r.wrong.every(c=>c===0),"오답은 코인 덤 없음(깎지도 않음)",r.wrong);
  ok(r.after.some(u=>u.side==="enemy"&&u.c>0)&&r.after.some(u=>u.side==="ally"&&u.neg>0),"교환 뒤 적도 감정 코인을 모으고, 맞은 사서는 부정 코인",r.after);
  ok(r.lv.a.join()===[1,1,r.lv.need[1],1].join()&&r.lv.e.join()===[4,0,r.lv.need[4]].join(),"막 끝: 코인이 need 를 넘으면 단계 오름(넘친 코인 이어짐), 사서는 다음 막 책장 +1",r.lv);
  ok(!r.edice||r.edice[0]===r.edice[1]+1,"적도 감정 4 이상이면 속도 주사위 +1",r.edice); }
/* ---------- 아공간 핏빛 정원(2026-12-20, MB.GARDEN) ---------- */
{ await p.evaluate(()=>{ const G=__studyGame, s=G.save; s.unlockedKeyIds=["novice","reading-room","midnight","archivist","classical-robe"]; G.libs.setParty(s,["kyu"]); });
  const g=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, o={}; A.create("beccaria",{rng:()=>0.5}); const m=A.mb, B=m.battle, X=A.internals().a1, u=B.units.find(x=>x.id==="a1");
    o.cfg={...A.MB.GARDEN};
    A.answer(true); X.handIds.unshift("blood-garden"); u.emotion=2; u.light=9;
    o.usable=A.usable("a1","blood-garden").usable;
    const en=B.units.filter(x=>x.side==="enemy"&&x.hp>0); A.assign("a1",0,"blood-garden",{unit:en[0].id,die:en[0].dice.length?0:null});
    if(u.dice[1]) A.assign("a1",1,X.handIds.find(c=>c!=="blood-garden"&&A.usable("a1",c).usable),{unit:en[0].id,die:null});
    A.resolveOnly(); o.open=!!m.place; o.grace=m.place&&m.place.last&&m.place.last.grace; o.again=A.usable("a1","blood-garden").reason;
    /* 통행세: 출혈 없는 적이 있으면 닫히고 꽃이 터진다 */
    if(!m.outcome){ A.nextScene(); A.answer(false); const live=B.units.filter(x=>x.side==="enemy"&&x.hp>0); for(const e of live){ e.status=(e.status||[]).filter(s=>s.id!=="bleed"); }
      Game.battle.give(live[0].id,"bleed",3); m.place.flowers=6; const hp0=live.map(e=>e.hp);
      for(const x of B.units.filter(x=>x.side==="ally")){ const I=A.internals()[x.id]; I.cu.hp=x.hp=x.maxHp=9999; }   /* 사서가 이 막에 쓰러지지 않게(통행세는 승패가 안 났을 때만) */
      for(const x of B.units.filter(x=>x.side==="ally")) x.dice.forEach((d,i)=>{ if(d.card) A.unassign(x.id,i); });
      A.resolveOnly(); o.last=m.placeClosed&&m.placeClosed.last; o.closed=!m.place; o.burstHp=live.map((e,i)=>hp0[i]-e.hp); o.api=Game.battle.place(); }
    return o; });
  ok(g.cfg.mode==="stack"&&g.cfg.toll===1&&g.cfg.openNeed===0,"정원 수치: 겹침·통행세 1·여는 조건 없음",g.cfg);
  ok(g.usable&&g.open&&g.grace&&g.again==="place","정원 책장: 쓰면 열림, 연 막은 통행세 없음, 접대당 한 번",g);
  ok(g.closed&&g.last&&g.last.fail.length>=1&&g.last.burst&&g.burstHp.every(x=>x>=2),"못 바친 적이 있으면 닫히고 꽃(거둔 출혈)이 적 전원에게 나눠 터짐",g);
  ok(g.api&&g.api.open===false&&g.api.last.closed,"Game.battle.place(): 닫힌 뒤 마지막 통행세",g.api); }
/* ---------- [경계] 책장(2026-12-20 큐 양): 1장 상한, 덱에서 빼서 조건 갖춘 첫 막에 손패로 따로 ---------- */
{ const k=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, s=G.save, o={};
    s.unlockedPageIds=[...new Set([...(s.unlockedPageIds||[]),"blood-garden"])]; s.pageCounts={...(s.pageCounts||{}),"blood-garden":2};
    o.cap=[G.acq.ownedCount(s,"blood-garden"),G.acq.deckLimit(s,"blood-garden")];
    const d=s.decks.find(x=>x.id===s.librarians.kyu.deckId); d.pageIds=d.pageIds.filter(x=>x!=="blood-garden"); d.pageIds.push("blood-garden");
    A.create("beccaria",{rng:()=>0.5}); const X=A.internals().a1, u=A.mb.battle.units.find(x=>x.id==="a1");
    o.deck=X.deckIds.includes("blood-garden"); o.hand=X.handIds.filter(c=>c==="blood-garden").length; o.n=X.handIds.length; o.boundIn=Game.battle.boundIn("a1");
    o.tag=G.engine.PAGE_BY["blood-garden"].boundary===true;
    A.answer(true); u.emotion=2; u.light=9; const en=A.mb.battle.units.filter(x=>x.side==="enemy"&&x.hp>0);
    A.assign("a1",0,"blood-garden",{unit:en[0].id,die:en[0].dice.length?0:null}); A.resolveOnly();
    o.discard=X.discardIds.includes("blood-garden"); o.gone=!X.handIds.includes("blood-garden")&&!X.deckIds.includes("blood-garden");
    return o; });
  ok(k.cap.join()==="1,1"&&k.tag,"[경계] 책장은 2장 얻었어도 1장으로(보유·덱 상한 1)",k.cap);
  ok(!k.deck&&k.hand===1&&k.n===5&&k.boundIn&&k.boundIn.includes("blood-garden"),"[경계] 책장은 덱에서 뽑지 않고 1막에 손패로 따로 들어옴(시작 손패 4 + 1)",k);
  ok(!k.discard&&k.gone,"쓴 [경계] 책장은 버린 더미로 가지 않음",k); }
{ /* 2026-12-28 큐 양: 1막 감정 0 에 바로 쓰고, 합에서 져도 열리고, 제 차례 전에 흐트러지면 손패로 돌아온다 */
  const k=await p.evaluate(()=>{ const A=__studyGame.battleApi, o={};
    for(const c of ["lose","before"]){ A.create("theft-intent",{rng:()=>0.5}); const m=A.mb, B=m.battle, X=A.internals().a1, u=B.units.find(x=>x.id==="a1"), e=B.units.find(x=>x.side==="enemy"&&x.dice.length), EX=A.internals()[e.id];
      if(!X.handIds.includes("blood-garden")) X.handIds.push("blood-garden"); A.answer(true); if(c==="lose") o.first=[u.emotion,A.usable("a1","blood-garden").usable];
      X.cu.hp=u.hp=u.maxHp=9999; X.cu.st=c==="lose"?9999:1; EX.diePages[0]={...EX.diePages[0],dice:[{type:"참격",min:90,max:90}]};
      for(const x of B.units) if(x.side==="enemy"&&x!==e) x.dice=[];
      e.dice.length=1; u.dice[0].speed=c==="lose"?99:1; A.assign("a1",0,"blood-garden",{unit:e.id,die:0});
      if(c==="before"){ u.dice[0].target={unit:e.id,die:null}; e.dice[0].target={unit:"a1",die:null}; e.dice[0].speed=99; }
      A.resolveOnly(); const cl=m.events.find(v=>v.allyCard==="blood-garden"); o[c]={open:!!m.place,win:cl&&cl.win,skip:m.events.some(v=>v.kind==="skip"),hand:X.handIds.filter(i=>i==="blood-garden").length}; }
    return o; });
  ok(k.first[0]===0&&k.first[1],"핏빛 정원: 1막 감정 0 에 바로 쓸 수 있음",k.first);
  ok(k.lose.win==="enemy"&&k.lose.open&&k.lose.hand===0,"핏빛 정원: 합에서 져도 열림",k.lose);
  ok(k.before.skip&&!k.before.open&&k.before.hand===1,"[경계] 책장: 제 차례 전에 흐트러지면 사라지지 않고 손패로 돌아옴",k.before); }
{ /* 2026-12-28 큐 양: 적이 하나만 남으면 정답 막 면제 없음(면제면 정답만 맞히는 동안 영영 안 터진다) */
  const k=await p.evaluate(()=>{ const A=__studyGame.battleApi, run=(n,blood)=>{ A.create("beccaria",{rng:()=>0.5}); const m=A.mb, B=m.battle; A.answer(true);
      B.units.filter(u=>u.side==="enemy").forEach((e,i)=>{ A.internals()[e.id].cu.hp=e.hp=i<n?5:0; e.status=blood?[{id:"bleed",stacks:blood,pending:false}]:[]; }); for(const u of B.units) u.dice=[];
      m.place={kind:"garden",by:"a1",page:"blood-garden",at:B.scene-1,flowers:30,credit:{},last:null}; A.resolveOnly(); const P=m.place||m.placeClosed;
      return {open:!!m.place,win:m.outcome,fl:P.flowers,ex:P.last.exempt||null,fail:P.last.fail.length}; };
    return {dry:run(1,0),wet:run(1,3),two:run(2,3)}; });
  ok(!k.dry.open&&k.dry.win==="win"&&k.dry.fail===1&&!k.dry.ex,"핏빛 정원: 정답 막이라도 홀로 남은 적이 피가 없으면 터지고, 쓰러지면 승리",k.dry);
  ok(k.wet.open&&k.wet.fl===31&&!k.wet.ex,"핏빛 정원: 정답 막이라도 홀로 남은 적은 출혈을 바침(꽃 +1)",k.wet);
  ok(k.two.open&&k.two.ex&&k.two.fl===32,"핏빛 정원: 적이 둘 이상이면 정답 막 면제 하나, 면제받은 몫도 꽃에 쌓임",k.two); }
/* ---------- 폭주 + [경계] 확률의 방(2026-12-21, 상주형) ---------- */
{ const c=await p.evaluate(()=>{ const G=__studyGame, E=G.engine, A=G.battleApi, s=G.save, o={};
    const mk=()=>E.mkUnit(99,99,E.FLAT_RESIST), rs=(boom)=>E.resolveScene({P:mk(),G:mk(),pDice:[{type:"타격",min:1,max:3}],gDice:[{type:"방어",min:1,max:2}],correct:false,rng:()=>0.99,
      pRangeFn:d=>[d.min,d.max],gRangeFn:d=>[d.min,d.max],pBoom:boom?()=>+boom:null});
    const a=rs(true)[0], n=rs(false)[0]; o.boom=[a.pd.roll,a.pd.boom||0,n.pd.roll,n.pd.boom||0]; o.rolls=[a.pd.rolls.join(),n.pd.rolls||0,a.pd.booms.join(),rs(2)[0].pd.booms.join(),rs(3)[0].pd.roll]; o.dice=["random-init","stochastic-step","confidence-interval","chance-room"].map(i=>E.PAGE_BY[i]).map(x=>x.dice[0].boom+":"+/\[폭주 (\d)\]/.exec(x.text)?.[1]);
    s.unlockedPageIds=[...new Set([...(s.unlockedPageIds||[]),"chance-room","random-init"])]; s.pageCounts={...(s.pageCounts||{}),"chance-room":1,"random-init":2};
    const d=s.decks.find(x=>x.id===s.librarians.kyu.deckId); d.pageIds=d.pageIds.filter(x=>x!=="chance-room"&&x!=="blood-garden"); d.pageIds.push("chance-room");
    A.create("beccaria",{rng:()=>0.5}); const m=A.mb, X=A.internals().a1, u=m.battle.units.find(x=>x.id==="a1");
    o.notYet=X.handIds.includes("chance-room"); o.inBound=X.boundIds.includes("chance-room");
    A.answer(true); A.resolveOnly(); for(const x of m.battle.units.filter(x=>x.side==="ally")){ const I=A.internals()[x.id]; I.cu.hp=x.hp=x.maxHp=9999; }
    if(!m.outcome){ m.boomAct=A.MB.CHANCE.need; A.nextScene(); o.dealt=X.handIds.includes("chance-room");
      A.answer(true); u.light=9; const en=m.battle.units.filter(x=>x.side==="enemy"&&x.hp>0);
      for(const x of m.battle.units.filter(x=>x.side==="ally")) x.dice.forEach((dd,i)=>{ if(dd.card) A.unassign(x.id,i); });
      A.assign("a1",0,"chance-room",{unit:en[0].id,die:en[0].dice.length?0:null}); A.resolveOnly(); o.open=m.place&&m.place.kind;
      if(!m.outcome){ A.nextScene(); A.answer(false); A.resolveOnly(); o.stay=m.place&&m.place.kind; } o.api=Game.battle.place(); }
    /* 열린 방의 폭주(2027-01-02): 둘 이상이면 첫 주사위만 1, 원래 폭주는 +1, 하나뿐인 보통 책장은 그대로 */
    { const keep=m.place, two=G.data.COMBAT_PAGES.find(x=>x.dice.length>1&&!x.dice.some(d=>d.boom)), one=G.data.COMBAT_PAGES.find(x=>x.dice.length===1&&!x.dice[0].boom), ri=E.PAGE_BY["random-init"], f=x=>x.dice.map(d=>mbBoomOf(d,x)).join("");
      m.place={kind:"chance"}; o.room=[f(two),f(one),f(ri),mbBoomOf({type:"타격",min:1,max:1,relay:"a2"},one)]; m.place=null; o.shut=[f(two),f(ri)]; m.place=keep; }
    return o; });
  ok(c.boom[0]>3&&c.boom[1]>0&&c.boom[2]===3&&!c.boom[3],"폭주: 최댓값이면 한 번 더 굴려 더함(폭주 없으면 그대로)",c.boom);
  ok(c.rolls[2]==="3"&&c.rolls[3]==="3,3"&&c.rolls[4]===12,"폭주 n: 더 굴린 눈도 최댓값이면 또 터지고 n 번에서 멈춤",c.rolls);
  ok(c.dice.every(x=>x.split(":")[0]===x.split(":")[1]),"폭주 숫자: 카드 글 = 실제",c.dice);
  ok(c.rolls[0]==="3"&&!c.rolls[1],"폭주: 첫 눈이 연출용으로 남음(다시 굴리지 않는 주사위엔 없음)",c.rolls);
  ok(!c.notYet&&c.inBound&&c.dealt,"확률의 방: 처음엔 손패에 없고, 한 막 폭주 need 번 뒤 다음 막 손패로",c);
  ok(c.open==="chance"&&(c.stay===undefined||c.stay==="chance"),"확률의 방: 쓰면 열리고 닫히지 않음(상주형)",c);
  ok(/^10+$/.test(c.room[0])&&c.room[1]==="0"&&c.room[2]==="3"&&c.room[3]===0&&/^0+$/.test(c.shut[0])&&c.shut[1]==="2","확률의 방이 열리면 여러 주사위 책장의 첫 주사위만 폭주 1, 원래 폭주는 +1",c); }
/* ---------- 표본 추출의 장서복(2026-12-21): 폭주 주사위 최솟값 +1, 폭주가 터지면 다음 막 빛 +1(막마다 한 번) ---------- */
{ const k=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, s=G.save, o={};
    s.unlockedKeyIds=[...new Set([...(s.unlockedKeyIds||[]),"sampling-coat"])]; G.libs.setParty(s,["kyu"]); G.libs.equipKey(s,"kyu","sampling-coat");
    const kp=G.data.KEY_PAGES.find(x=>x.id==="sampling-coat"); o.excl=kp.exclusivePage==="confidence-interval"&&G.engine.PAGE_BY["confidence-interval"].exclusiveKey==="sampling-coat";
    A.create("beccaria",{rng:()=>0.99}); const m=A.mb, X=A.internals().a1, u=m.battle.units.find(x=>x.id==="a1");
    o.passive=X.passive; A.answer(true); X.handIds.unshift("random-init"); u.light=9; const en=m.battle.units.filter(x=>x.side==="enemy"&&x.hp>0);
    for(let i=0;i<u.dice.length;i++) if(u.dice[i].card) A.unassign("a1",i);
    A.assign("a1",0,"random-init",{unit:en[0].id,die:null}); const pl0=X.pendingLight; A.resolveOnly(); o.boom=m.boomLast!=null?(m.boomAct||0):0; o.light=X.pendingLight-pl0;
    o.ev=(m.events||[]).flatMap(e=>e.fx||[]).filter(f=>f.kind==="boom"||f.kind==="nextLight").map(f=>f.kind);
    return o; });
  ok(k.excl&&k.passive&&k.passive.boomMin===1&&k.passive.boomLight===1,"표본 추출의 장서복: 수치·전용 책장 신뢰 구간 짝",k);
  ok(k.boom===2&&k.light>=1&&k.ev.filter(x=>x==="nextLight").length===1,"폭주가 터지면 다음 막 빛 +1(여러 번 터져도 막마다 한 번)",k); }
{ /* 홀로 선 적(2026-12-21): solo:3 → 적 셋 몫의 체력·속도 주사위를 한 몸에, 보스 책에서 전설 [경계] 핏빛 정원 */
  const k=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, g=G.data.WEAK_POINTS.find(x=>x.id==="robbery-boss"), e=g.enemies[0];
    const S=A.enemyStats(g,e,0), g2={...g,enemies:[{...e,solo:0}]}, S1=A.enemyStats(g2,g2.enemies[0],0);
    const P=G.engine.PAGE_BY["blood-garden"], pool=G.acq.BOOK_POOLS;
    const DW=(d,i)=>A.enemyStats(g,{key:"t"+i,q:[],leader:i===0,solo:0,dice:d},i).speedDice;
    return {own:[DW(1,0),DW(3,1),DW(5,0),DW(9,1),DW(undefined,0),DW(undefined,1)].join(),n:g.enemies.length,dice:S.speedDice,dice1:S1.speedDice,hp:S.maxHp,hp1:S1.maxHp,st:S.maxStagger,
      L:P.rarity==="L"&&P.boundary===true, inBoss:pool["robbery-boss"].some(x=>x.id==="blood-garden"), inPart:pool["quasi-robbery"].some(x=>x.id==="blood-garden")}; });
  ok(k.n===1&&k.dice===k.dice1+2&&k.dice<=5&&k.hp>k.hp1*1.8&&k.st<k.hp,"홀로 선 적: 적 셋 몫의 주사위·체력을 한 몸에",k);
  ok(k.own==="1,3,5,5,2,1","적마다 정한 주사위 수(dice)가 공식보다 먼저, 최대 5",k.own);
  ok(k.L&&k.inBoss&&!k.inPart,"핏빛 정원은 전설, 강도죄 보스 책에서만",k); }
/* ---------- 동료에게 건네는 책장(2026-12-24): 합동 연타·맡겨 두기·빌려주기 ---------- */
{ const k=await p.evaluate(()=>{ const G=__studyGame, A=G.battleApi, S=G.save, o={};
    S.unlockedKeyIds=G.data.KEY_PAGES.map(k=>k.id); S.pageCounts=Object.assign(S.pageCounts||{},Object.fromEntries(G.data.COMBAT_PAGES.filter(x=>!x.starter&&!x.exclusiveKey&&x.rarity==="R").slice(0,4).map(x=>[x.id,2]))); G.libs.sync(S);
    /* n명으로 시작, 답을 하고 손패·빛을 정함. 적은 죽지 않게 크게, 적 주사위는 비움(일방 공격만) */
    const prep=(n,hands,correct=true)=>{ G.libs.setParty(S,["kyu","lib2","lib3"].slice(0,n)); A.begin("insult"); A.setRng(()=>0.5); return go(hands,correct); };
    const go=(hands,correct=true)=>{ A.answer(correct); const B=G.battle, X=A.internals(), al=B.units.filter(u=>u.side==="ally"), en=B.units.filter(u=>u.side==="enemy");
      en.forEach(e=>{ e.dice=[]; X[e.id].cu.hp=X[e.id].cu.hpMax=999; e.hp=999; X[e.id].cu.st=X[e.id].cu.stMax=999; });
      al.forEach((u,i)=>{ X[u.id].handIds.splice(0,99,...(hands[i]||[])); u.light=9; u.maxLight=9; u.emotion=3; u.dice.forEach((d,j)=>d.speed=9-i*2-j); }); return {B,X,al,en}; };
    const put=(id,c,e)=>A.assign(id,0,c,{unit:e.id,die:null}).ok, kinds=(ev,k)=>ev.flatMap(v=>(v.fx||[]).filter(f=>f.kind===k));
    /* ① 같은 적 → 붙음, 다른 적·혼자·적중 없음 → 안 붙음, 이어받은 쪽도 같은 책장이면 제 주사위만 넘김 */
    { const c="same-time-same-place", one=(n,same)=>{ const {al,en}=prep(n,[[c],["cover-slam"]]); const okA=put("a1",c,en[0]); if(n>1) put("a2","cover-slam",en[same?0:1]); const ev=A.resolveOnly(), m=ev.find(v=>v.by&&v.by.unit==="a1"), r=ev.find(v=>v.by&&v.by.unit==="a2");
        return {okA,k:kinds(ev,"relay").map(f=>[f.unit,f.n]),half:Math.ceil(m.steps[1].aVal/2),last:r&&r.steps[r.steps.length-1].aDie,n:r&&r.steps.length,base:G.engine.PAGE_BY["cover-slam"].dice.length}; };
      o.same=one(2,true); o.diff=one(2,false); o.solo=one(1,true);
      const {al,en}=prep(3,[[c],[c],["cover-slam"]]); put("a1",c,en[0]); put("a2",c,en[0]); put("a3","cover-slam",en[0]); const ev=A.resolveOnly(); o.chain={n:ev.filter(v=>v.by).map(v=>v.steps.length),v:kinds(ev,"relay").map(f=>[f.unit,f.n]),own:Math.ceil(ev[1].steps[1].aVal/2)}; }
    /* ② 맡기기: 대상 없음 · 절반(최대 4) · 같은 종류 첫 주사위에 더하고 한 번뿐 · 다른 종류는 그대로 · 다음 막 끝에 사라짐 · 혼자면 없음 */
    { const c="left-in-keeping", pierce=G.data.COMBAT_PAGES.find(p=>p.dice.length===1&&p.dice[0].type==="관통"&&!p.power&&p.cost<=1&&!p.boundary&&!p.entrust&&!(p.fx||[]).some(f=>f.lend)).id;
      let {al,en,X}=prep(2,[[c],[pierce]]); o.noT={ok:put("a1",c,en[0]),t:al[0].dice[0].target,ready:Game.battle.ready()}; put("a2",pierce,en[0]); const m=A.mb;
      let ev=A.resolveOnly(); const en0=kinds(ev,"entrust")[0], cl=kinds(ev,"claim")[0], hit=ev.find(v=>v.by&&v.by.unit==="a2"), D=G.engine.PAGE_BY[pierce].dice[0], q=m.cur.isKey;
      o.ent={n:en0&&en0.n,want:en0&&Math.min(4,Math.ceil(en0.roll/2)),cl:cl&&[cl.unit,cl.n],gone:!m.entrust,range:hit.steps[0].pRange,base:G.engine.playerDieRange(D,true,q,3,0).map(v=>v+(m.combo>1?0:0)),ehp:ev[0].steps.length};
      ({al,en}=prep(2,[[c],["cover-slam"]])); put("a1",c,en[0]); put("a2","cover-slam",en[0]); A.resolveOnly(); o.keep=[!!A.mb.entrust,Game.battle.marks("a1").length]; A.nextScene(); go([[],[pierce]]); o.plus=[Game.battle.cardInfo(pierce,"a2").dice[0].plus||0,Game.battle.cardInfo(pierce,"a1").dice[0].plus||0]; A.resolveOnly(); o.expire=!A.mb.entrust;
      ({al,en}=prep(1,[[c]])); put("a1",c,en[0]); ev=A.resolveOnly(); o.entSolo=[ev.length,ev[0].fx.length,!!A.mb.entrust]; }
    /* ③ 빌려주기: 손패 가장 적은 동료 → 정답이면 손패로·오답이면 사라짐 → 막 끝에 버린 더미 없이 사라짐, 사본은 다시 안 빌려줌 */
    { const c="brief-borrowing", cp=c+"~copy", lend=(n,correct)=>{ const {en,X}=prep(n,[[c],["turn-page","turn-page"],["turn-page"]]); put("a1",c,en[0]); const ev=A.resolveOnly(), to=kinds(ev,"lend").map(f=>f.unit), hid=A.internals().a3?A.internals().a3.handIds.includes(cp):false; A.nextScene(); A.answer(correct); return {to,hid,X:A.internals(),fx:Game.battle.partyFx().map(f=>f.kind)}; };
      let r=lend(3,false); o.wrong={to:r.to,hid:r.hid,has:r.X.a3.handIds.includes(cp),left:r.X.a3.lentIn.length,fx:r.fx};
      r=lend(3,true); const X=r.X, a3=G.battle.units.find(u=>u.id==="a3"), e=G.battle.units.find(u=>u.side==="enemy"); a3.light=9; a3.maxLight=9; o.right={has:X.a3.handIds.includes(cp),fx:r.fx,put:A.assign("a3",0,cp,{unit:e.id,die:null}).ok};
      A.unassign("a3",0); o.right.back=X.a3.handIds.includes(cp); A.assign("a3",0,cp,{unit:e.id,die:null}); const ev=A.resolveOnly(); o.right.again=kinds(ev,"lend").length; o.right.left=[...X.a3.handIds,...X.a3.discardIds,...X.a3.deckIds].filter(x=>x===cp).length;
      r=lend(1,true); o.lendSolo=[r.to.length,r.fx.length]; o.listed=G.data.COMBAT_PAGES.some(p=>p.copyOf)||Object.keys(G.engine.PAGE_BY).some(k=>k.includes("~")); }
    G.libs.setParty(S,["kyu"]); A.begin("beccaria"); return o; });
  const s=k.same; ok(s.okA&&s.k.length===1&&s.k[0][0]==="a2"&&s.k[0][1]===s.half&&s.n===s.base+1&&s.last.relay==="a1"&&s.last.value===s.half,"합동 연타: 다음 동료가 같은 적을 치면 마지막 주사위 절반이 끝에 붙음",s);
  ok(!k.diff.k.length&&k.diff.n===k.diff.base&&!k.solo.k.length,"합동 연타: 다른 적을 치거나 혼자면 없음",{d:k.diff,s:k.solo});
  ok(k.chain.n.join()==="2,3,"+(s.base+1)&&k.chain.v.length===2&&k.chain.v[1][1]===k.chain.own,"합동 연타: 이어받은 주사위는 다시 안 넘어감",k.chain);
  ok(k.noT.ok&&k.noT.t===null&&k.noT.ready,"맡겨 두기: 대상 없이 개막 가능",k.noT);
  ok(k.ent.n>0&&k.ent.n===k.ent.want&&k.ent.n<=4&&k.ent.cl&&k.ent.cl[0]==="a2"&&k.ent.cl[1]===k.ent.n&&k.ent.gone&&k.ent.range[0]===k.ent.base[0]+k.ent.n&&k.ent.range[1]===k.ent.base[1]+k.ent.n&&k.ent.ehp===0,"맡겨 두기: 절반(최대 4)을 같은 종류 주사위가 찾아감, 맡기는 책장은 공격 안 함",k.ent);
  ok(k.keep[0]&&k.keep[1]===1&&k.plus[0]>0&&k.plus[1]===0&&k.expire&&k.entSolo.join()==="1,0,false","맡겨 두기: 다른 종류면 남고 동료 손패에만 +, 다음 막 끝에 사라짐, 혼자면 없음",{keep:k.keep,plus:k.plus,exp:k.expire,solo:k.entSolo});
  ok(k.wrong.to.join()==="a3"&&!k.wrong.hid&&!k.wrong.has&&!k.wrong.left&&k.wrong.fx.join()==="gone","빌려주기: 손패 가장 적은 동료에게 덮인 채, 다음 막 오답이면 사라짐",k.wrong);
  ok(k.right.has&&k.right.put&&k.right.back&&k.right.fx.join()==="open"&&k.right.again===0&&k.right.left===0&&k.lendSolo.join()==="0,0"&&!k.listed,"빌려주기: 정답이면 펼쳐지고 한 번 쓰면 사라짐, 다시 안 빌려줌, 혼자면 없음, 책장 목록엔 없음",{r:k.right,solo:k.lendSolo,l:k.listed}); }
console.log("fails",fails); await b.close(); server.close(); process.exit(fails?1:0);
