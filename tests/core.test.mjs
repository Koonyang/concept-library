/* 규칙 코어(js/core) 흐름: 빈 새 화면이 오류 없이 뜨고, Game API 로 접대 시작→정답→배치→개막→승리 정산→책 소각→덱→사서→달의 계시가 돈다 */
import { chromium } from "playwright-core";
import { LIB_ROOT, launchBrowser } from "./lib/browser.mjs";
import { createServer } from "http";
import { readFileSync, existsSync } from "fs";
import { extname, join, normalize } from "path";
const ROOT=LIB_ROOT;
const MIME={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".woff2":"font/woff2",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".webp":"image/webp",".mp3":"audio/mpeg"};
const server=createServer((q,r)=>{const u=decodeURIComponent((q.url||"/").split("?")[0]);const a=normalize(join(ROOT,u==="/"?"/index.html":u));if(!a.startsWith(ROOT)||!existsSync(a)){r.writeHead(404);return r.end();}r.writeHead(200,{"content-type":MIME[extname(a)]||"application/octet-stream"});r.end(readFileSync(a));});
await new Promise(r=>server.listen(0,"127.0.0.1",r)); const BASE="http://127.0.0.1:"+server.address().port+"/";
const b=await launchBrowser(chromium,{noDraw:true,args:["--no-sandbox"]});
let fails=0; const ok=(c,n,o)=>{if(!c)fails++;console.log(c?"PASS":"FAIL",n,o===undefined?"":JSON.stringify(o).slice(0,700));};
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage(); const errs=[]; p.on("pageerror",e=>errs.push(e.message)); p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
await p.goto(BASE); await p.waitForFunction(()=>window.__studyGame&&window.__studyGame.battleApi);
await p.goto(BASE); await p.evaluate(()=>localStorage.clear()); await p.goto(BASE); await p.waitForFunction(()=>window.Game&&window.__studyGame);

const r=await p.evaluate(()=>{
  const G=Game, out={};
  { let z=3; Math.random=()=>{z|=0;z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}; }   /* 소각 결과(책장/장서복)가 매번 같게 */
  { const D=G.data, arr=[D.FLOORS,D.WEAK_POINTS,D.COMBAT_PAGES,D.KEY_PAGES,D.EGO_GIFTS];
    /* 개수를 그대로 비교하지 않는다(강의를 넣을 때마다 테스트가 깨졌다, 2026-12-04). 최소 개수 + 데이터 짜임새만 본다 */
    const dupIds=arr.flatMap(a=>{ const seen=new Set(); return a.map(x=>x.id).filter(id=>seen.has(id)||!seen.add(id)); });
    const floorIds=new Set(D.FLOORS.map(f=>f.id)), noFloor=D.WEAK_POINTS.filter(g=>!floorIds.has(g.floorId)).map(g=>g.id);
    const badPool=D.BOOK_POOLS?Object.entries(D.BOOK_POOLS).flatMap(([g,l])=>[...(D.GUEST_BY[g]?[]:["guest:"+g]),...l.filter(e=>!(e.k==="page"?D.PAGE_BY[e.id]:e.k==="key"?D.KEY_BY[e.id]:true)).map(e=>g+":"+e.k+":"+e.id)]):["BOOK_POOLS 없음"];
    out.data={n:arr.map(a=>a.length),dupIds,noFloor,badPool}; }
  out.cover=G.data.bookCoverSrc(G.data.GUEST_BY.beccaria);
  /* 시드: 여기서는 이긴 판의 정산을 본다(밸런스는 sim). 이 단순한 두기는 혼자면 셋에 둘쯤 지므로(2027-01-01 400판 승률 37%) 이기는 시드를 쓴다. 문제 수가 바뀌어 지면 시드를 바꾸되, sim 으로 승률이 그대로인지 먼저 본다 */
  let s=10; const rng=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  out.begin=G.battle.begin("pomodoro",{rng}).ok; out.phase0=G.battle.state.phase; out.q=!!G.battle.question();
  out.early=G.battle.resolve();            /* 문제를 안 풀면 개막 안 됨 */
  let scenes=0;
  while(!G.battle.outcome&&scenes<60){
    scenes++; G.battle.answer(true);
    const B=G.battle.state, en=B.units.filter(u=>u.side==="enemy"&&u.hp>0);
    for(const u of B.units.filter(u=>u.side==="ally"&&u.hp>0)) u.dice.forEach((d,i)=>{
      const c=G.battle.hand(u.id).find(c=>G.battle.usable(u.id,c).usable); if(!c||!en[0]) return;
      G.battle.assign(u.id,i,c,{unit:en[0].id,die:0});
    });
    G.battle.resolve();
  }
  out.outcome=G.battle.outcome; out.scenes=scenes;
  const st=G.battle.settle(); out.settle={won:st.won,bookGain:st.bookGain,books:st.books,total:st.total,correct:st.correct};
  out.settleTwice=G.battle.settle()===st;
  out.conq=G.save.conqueredIds.slice(); out.recall=G.save.recallStats.pomodoro;
  { const L=G.playLog(); const r=L[L.length-1]; out.plog={n:L.length,g:r&&r.g,r:r&&r.r,a:r&&r.a.length,scenes,used:r?Object.values(r.p).reduce((t,x)=>t+x,0):0,deck:r&&Array.isArray(r.deck)&&r.deck[0].length>0}; }
  G.battle.leave(); out.left=G.battle.state===null;
  /* 도중에 나가면 "quit" 으로 한 줄, 내보내기 JSON */
  G.battle.begin("beccaria",{rng}); G.battle.answer(false); G.battle.leave(); { const L=G.playLog(); out.quit=L[L.length-1].r+":"+L[L.length-1].g+":"+L.length; const ex=JSON.parse(G.exportPlayLog()); out.exp=ex.kind+":"+ex.log.length; }
  /* 문제 섞기(2026-12-02): 일반 객관식 보기가 섞이고 정답 위치를 따라감, 바꿔 쓴 판 alt 를 고름 */
  { const A=__studyGame.battleApi; A.create("defamation-truth",{}); const prep=A.prepQ; const q=G.data.WEAK_POINTS.find(g=>g.id==="defamation-truth").questions.find(q=>q.type==="mc");
    const pos=new Set(); let okAns=true, alts=new Set();
    for(let i=0;i<60;i++){ const v=prep(q,false); pos.add(v.correctIndex); if(v.options[v.correctIndex]!==q.options[q.correctIndex]) okAns=false;
      const w=prep({id:"t",type:"ox",prompt:"A",options:["O","X"],correctIndex:0,alt:[{prompt:"B",correctIndex:1}]},false); alts.add(w.prompt+w.correctIndex); }
    out.shuffle={pos:pos.size,okAns,alts:[...alts].sort().join()}; G.battle.leave(); }
  out.next=(G.battle.nextGuest("pomodoro")||{}).id;
  out.burn=G.books.burn("pomodoro",1); out.burnNone=G.books.burn("pomodoro",1);
  const pc=out.burn.cards.find(c=>c.k==="page"); const pid=pc&&pc.id; out.burnKind=out.burn.cards.map(c=>c.k); out.owned=G.deck.owned().includes(pid);
  out.newRec={isNew:!!(pc&&pc.isNew),inNew:G.deck.newIds().includes(pid),got:G.deck.gotAt(pid)>0}; G.deck.seen([pid]); out.newRec.seen=!G.deck.newIds().includes(pid);
  const before=G.deck.active().pageIds.length; out.deckAdd=G.deck.toggle(pid).ok; out.deckLen=[before,G.deck.active().pageIds.length];
  out.party=G.libs.toggleParty(); out.libs=G.libs.list().length;
  G.moon.open(); const m=G.moon.start("reveal"); out.moonQ=m.qs.length;
  let k=0; while(G.moon.current()){ G.moon.answer(k++%2?G.moon.current().correctIndex:-1); }
  out.moonPhase=G.moon.state.phase; G.moon.skipReplay(); out.moonDone=G.moon.state.phase; out.moonSave=G.save.moon;
  return out;
});
ok([4,17,59,12,48].every((m,i)=>r.data.n[i]>=m)&&!r.data.dupIds.length&&!r.data.noFloor.length&&!r.data.badPool.length,"데이터 짜임새 (최소 개수 층 4·손님 17·책장 59·핵심 책장 12·기프트 48, id 중복 없음, 손님 층·소각 풀 참조가 모두 있음)",r.data);
ok(r.cover==="assets/books/book-7.webp","책 표지 경로 (guest.book)",r.cover);
ok(r.begin&&r.phase0==="question"&&r.q&&r.early===null,"접대 시작: 1막 문제 단계, 문제 전에는 개막 안 됨",r);
ok(r.outcome==="win"&&r.scenes>0,"정답만 내면 이긴다",{o:r.outcome,s:r.scenes});
ok(r.settle.won&&r.settle.bookGain===1&&r.settle.books===1&&r.settle.total===r.scenes&&r.settleTwice,"승리 정산: 첫 승리 책 1권, 정답 수 기록, 두 번 불러도 한 번만",r.settle);
ok(r.conq.includes("pomodoro")&&r.recall&&r.recall.wins===1&&r.left,"책이 된 손님·회상 기록 저장, 떠나면 전투 비움",{c:r.conq,rc:r.recall});
ok(r.next&&r.next!=="pomodoro","다음 손님",r.next);
ok(r.plog&&r.plog.g==="pomodoro"&&r.plog.r==="win"&&r.plog.a===r.plog.scenes&&r.plog.used>0&&r.plog.deck,"플레이 기록: 이긴 판 한 줄(문제 수 = 막 수, 쓴 책장, 덱)",r.plog);
ok(/^quit:beccaria:/.test(r.quit)&&r.exp==="concept-library-playlog:"+r.quit.split(":")[2],"플레이 기록: 도중에 나간 판은 quit, 내보내기 JSON",{q:r.quit,e:r.exp});
ok(r.shuffle&&r.shuffle.pos>=3&&r.shuffle.okAns&&r.shuffle.alts==="A0,B1","문제 섞기: 일반 객관식 보기 위치가 바뀌고 정답이 따라감, alt 판을 고름",r.shuffle);
ok(!r.newRec.isNew||(r.newRec.inNew&&r.newRec.got&&r.newRec.seen),"처음 얻은 책장 → NEW 목록·획득 시각 기록, 본 뒤엔 NEW 에서 빠짐",r.newRec);
ok(r.burn.ok&&r.burn.n===1&&r.burnNone.ok===false&&r.owned,"책 소각 → 책장 획득, 책이 없으면 소각 안 됨",r.burn);
ok(r.deckAdd&&r.deckLen[1]===r.deckLen[0]+1,"얻은 책장을 덱에 넣기",r.deckLen);
ok(r.party&&r.party.ok===false&&r.libs>=1,"사서 혼자면 명단에서 뺄 수 없음",r.party);
ok(r.moonQ===30&&r.moonPhase==="bridge"&&r.moonDone==="result"&&r.moonSave&&r.moonSave.used===false&&r.moonSave.reveal===15,"달의 계시: 30문제 → 재현시 다리 → 건너뛰기 → 오늘 기록",{q:r.moonQ,s:r.moonSave});

/* ---------- 층 무대 데이터 · 한 교환씩 진행 ---------- */
const fs=await p.evaluate(()=>{ const G=Game, D=G.data, o={};
  o.crime=D.floorStage("crime"); o.memory=D.floorStage("memory"); o.none=D.floorStage("없는층");
  const f0=D.FLOORS[0], keep=f0.stage; delete f0.stage; o.missing=D.floorStage(f0.id); f0.stage=keep;
  f0.stage={mood:"moon"}; o.legacyMood=D.floorStage(f0.id); f0.stage={kind:"없음"}; o.badKind=D.floorStage(f0.id); f0.stage={kind:"crypt"}; o.partial=D.floorStage(f0.id); f0.stage=keep;
  o.kinds=D.FLOOR_KINDS.slice(); o.names=D.FLOOR_KINDS.map(k=>D.FLOOR_KIND_NAME[k]); o.cog=D.floorStage("cognition").kind; o.law=D.floorStage("criminal-law").kind;
  return o; });
const DEF={kind:"archive",accent:"#d9a35a",props:["candles","bookpile"]};
ok(JSON.stringify(fs.crime)===JSON.stringify({kind:"archive",accent:"#d9a35a",props:["scales","candles"]}),"floorStage(crime) 처음 값(등불 문서고)",fs.crime);
ok(fs.memory.kind==="clock"&&fs.cog==="observatory"&&fs.law==="court","층 세트: 기억=시계·인지=천문·형법=법정",fs);
ok(fs.names.every(n=>typeof n==="string"&&n.length>1),"세트마다 이름(층 카드에 보임)",fs.names);
ok(fs.kinds.length===10&&["court","archive","clock","observatory","crypt","greenhouse","workshop","scriptorium","station","aquarium"].every(k=>fs.kinds.includes(k)),"세트 10종",fs.kinds);
ok(JSON.stringify(fs.none)===JSON.stringify(DEF)&&JSON.stringify(fs.missing)===JSON.stringify(DEF),"없는 층·stage 없는 층은 기본값",fs);
ok(fs.legacyMood.kind==="clock"&&fs.badKind.kind==="archive","옛 mood 만 있으면 moon→시계, 모르는 kind→문서고",fs);
ok(fs.partial.kind==="crypt"&&fs.partial.accent===DEF.accent&&JSON.stringify(fs.partial.props)===JSON.stringify(DEF.props),"일부만 있으면 빈 칸만 기본값",fs.partial);
const st=await p.evaluate(()=>{ const G=Game, o={};
  const mk=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const MR=Math.random, S0=JSON.stringify(G.save);   /* 두 판이 같은 저장에서 시작해야 같은 문제가 나온다(푼 문제는 뒤로 미룸) */
  const run=(useStep)=>{ for(const k of Object.keys(G.save)) delete G.save[k]; Object.assign(G.save,JSON.parse(S0)); Math.random=mk(5); G.battle.leave(); G.battle.begin("beccaria",{rng:mk(11)}); (o.qs=o.qs||[]).push(G.battle.question().prompt);
    o.qPhase=G.battle.stepBegin(); G.battle.answer(true);
    const B=G.battle.state, en=B.units.filter(u=>u.side==="enemy");
    for(const u of B.units.filter(u=>u.side==="ally")) u.dice.forEach((d,i)=>{ const c=G.battle.hand(u.id).find(c=>G.battle.usable(u.id,c).usable); if(c) G.battle.assign(u.id,i,c,{unit:en[0].id,die:0}); });
    if(useStep){ const R=G.battle.stepBegin(); let n=0; while(G.battle.stepNext(R)) n++; G.battle.stepEnd(R); o.n=n; } else G.battle.resolve();
    const r={hp:G.battle.state.units.map(u=>u.hp),scene:G.battle.state.scene,phase:G.battle.state.phase}; G.battle.leave(); return r; };
  o.a=run(false); o.b=run(true); Math.random=MR; return o; });
ok(st.qPhase===null,"문제 단계에서 stepBegin 은 null",st.qPhase);
ok(st.qs[0]===st.qs[1]&&JSON.stringify(st.a)===JSON.stringify(st.b)&&st.n>0,"한 교환씩 진행한 결과 = resolve() 결과",st);

/* ---------- 주관식 채점 · 지금 문제 정보 · 빛/감정 ---------- */
const qi=await p.evaluate(()=>{ const G=Game, o={};
  const sq=G.data.GUEST_BY.beccaria.questions.find(q=>q.type==="short");
  o.has=typeof G.checkShort==="function";
  if(o.has) o.short=[G.checkShort(sq.answer,sq),G.checkShort(sq.accept[0],sq),G.checkShort("  BECCARIA ",sq),G.checkShort("몽테스키외",sq),G.checkShort("",sq)];
  const mk=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  G.battle.leave(); o.none=G.battle.questionInfo?G.battle.questionInfo():"no-fn"; o.noLight=G.battle.lightOf?G.battle.lightOf("x"):"no-fn";
  G.battle.begin("beccaria",{rng:mk(3)});
  const B=G.battle.state; o.info=G.battle.questionInfo();
  o.infoOk=!!o.info&&o.info.q===G.battle.question()&&o.info.fromUnit===B.question.fromUnit&&B.units.some(u=>u.id===o.info.fromUnit&&u.side==="enemy")&&typeof o.info.isKey==="boolean";
  const ally=B.units.find(u=>u.side==="ally"); o.light=G.battle.lightOf(ally.id);
  o.lightOk=JSON.stringify(o.light)===JSON.stringify({light:ally.light,maxLight:ally.maxLight,emotion:ally.emotion,spent:0});
  o.badUnit=G.battle.lightOf("없는유닛");
  G.battle.answer(true); o.afterAnswer=G.battle.questionInfo();
  /* 빛을 쓰면 lightOf 가 따라 바뀐다 */
  const en=B.units.find(u=>u.side==="enemy"); const c=G.battle.hand(ally.id).find(c=>G.battle.usable(ally.id,c).usable&&(G.data.PAGE_BY[c].cost||0)>0);
  if(c){ const before=G.battle.lightOf(ally.id).light; G.battle.assign(ally.id,0,c,{unit:en.id,die:0}); o.spent=before-G.battle.lightOf(ally.id).light===G.data.PAGE_BY[c].cost; } else o.spent=true;
  /* 핵심 문제가 나오면 isKey true */
  /* 전투가 일찍 끝나지 않게: 사서는 공격하지 않고 체력을 크게 → 문제를 다 돌면 핵심 문제가 나온다 */
  let tries=0; o.keySeen=false; const X=__studyGame.battleApi.internals();
  for(const u of B.units.filter(u=>u.side==="ally")){ X[u.id].cu.hp=99999; u.hp=99999; }
  while(!G.battle.outcome&&tries<60&&!o.keySeen){ tries++; G.battle.resolve(); if(G.battle.state&&G.battle.state.phase==="imprint") G.battle.pickImprint(0); if(G.battle.state&&G.battle.state.phase==="question"){ const I=G.battle.questionInfo(); if(I&&I.isKey) o.keySeen=true; G.battle.answer(true); } }
  G.battle.leave(); return o; });
ok(qi.has&&JSON.stringify(qi.short)===JSON.stringify([true,true,true,false,false]),"Game.checkShort: 정답·accept·대소문자/공백 허용, 오답·빈 답은 false",qi.short);
ok(qi.none===null&&qi.noLight===null,"전투 없을 때 questionInfo·lightOf 는 null",{q:qi.none,l:qi.noLight});
ok(qi.infoOk,"questionInfo: 지금 문제·낸 적 유닛·핵심 여부",qi.info&&{from:qi.info.fromUnit,isKey:qi.info.isKey});
ok(qi.afterAnswer===null,"문제 단계가 아니면 questionInfo 는 null",qi.afterAnswer);
ok(qi.lightOk&&qi.badUnit===null&&qi.spent,"lightOf: 사서 빛·최대 빛·감정, 없는 유닛 null, 배치하면 빛이 줄어듦",qi.light);
/* 2026-12-05: 같은 책장이 다른 주사위에 놓여 있어도, 손패의 그 책장은 빛이 모자라면 꺼짐(감정은 충분해도) */
{ const lu=await p.evaluate(()=>{ const G=window.Game; G.battle.leave(); G.battle.begin("beccaria"); const B=G.battle.state; if(B.phase==="question") G.battle.answer(true);
    const u=B.units.find(x=>x.side==="ally"), en=B.units.find(x=>x.side==="enemy"), X=__studyGame.battleApi.internals()[u.id], P=G.data.PAGE_BY;
    const cid=G.data.COMBAT_PAGES.find(c=>(c.cost||0)>=1&&!c.exclusiveKey&&!(c.emotion>0)).id, cost=P[cid].cost;
    X.handIds.splice(0,X.handIds.length,cid,cid); u.light=cost; u.emotion=5;
    const a=G.battle.assign(u.id,0,cid,{unit:en.id,die:0});
    const o={assigned:a.ok,light:u.light,hand:X.handIds.slice(),info:G.battle.cardInfo(cid,u.id),usable:G.battle.usable(u.id,cid),tryAssign:G.battle.assign(u.id,1,cid,{unit:en.id,die:0}).reason,
      onSame:G.battle.cardInfo(cid,u.id,0).usable};   /* 같은 주사위(이미 놓인 곳)에 다시 놓기는 빛을 돌려받으니 가능 */
    G.battle.leave(); return o; });
  ok(lu.assigned&&lu.light===0&&lu.info.usable===false&&lu.info.reason==="light"&&lu.usable.usable===false&&lu.tryAssign==="light","감정 충분·빛 모자람 → 손패 책장 꺼짐(같은 책장이 이미 놓여 있어도)",lu);
  ok(lu.onSame===true,"이미 책장이 있는 주사위를 고르면 그 빛을 돌려받는 셈으로 켜짐",lu.onSame); }
ok(qi.keySeen,"핵심 문제 막에서 questionInfo.isKey === true");
const bk=await p.evaluate(()=>{ const s=__studyGame.save; __studyGame.acq.addBooks(s,"active-recall",3); return {count:Game.books.count("active-recall"),shown:Game.books.shown("active-recall"),total:Game.books.total(),maxed:Game.books.maxed("active-recall")}; });
ok(bk.count===3&&bk.shown===3&&bk.total>=3&&bk.maxed===false,"Game.books.count/shown/total/maxed 가 저장을 읽음",bk);
/* 소각 NEW(2026-12-16 큐 양): 2번째 장을 얻어도 NEW. 상한(2장)이면 나오지 않음 */
const nw=await p.evaluate(()=>{ const A=__studyGame.acq, s=__studyGame.save, gid="active-recall", pool=A.BOOK_POOLS[gid].filter(e=>e.k==="page"), pid=pool[0].id;
  s.pageCounts={...s.pageCounts,[pid]:1}; if(!s.unlockedPageIds.includes(pid)) s.unlockedPageIds=[...s.unlockedPageIds,pid]; s.pageNew=(s.pageNew||[]).filter(x=>x!==pid); A.addBooks(s,gid,1);
  const only=x=>{ for(const e of A.BOOK_POOLS[gid]) e._w=e._w??e.w, e.w=e.id===x?1:0; }, back=()=>{ for(const e of A.BOOK_POOLS[gid]) { e.w=e._w; delete e._w; } };
  only(pid); const r=A.burnBookOnce(s,gid,()=>0); back();
  return {ok:r.ok,id:r.entry&&r.entry.id,isNew:r.isNew,count:A.ownedCount(s,pid),inNew:(s.pageNew||[]).includes(pid)}; });
ok(nw.ok&&nw.isNew&&nw.count===2&&nw.inNew,"소각으로 얻은 2번째 장도 NEW(결과 카드·덱 탭)",nw);
/* 적 기믹 칩(2026-12-16): 준강도 도주 — 체력 절반 아래 + 답 전 wait → 오답 on(+1) / 정답 off. 기믹 없는 손님·사서는 빈 목록 */
const gmk=await p.evaluate(()=>{ const G=Game, o={}; const run=correct=>{ G.battle.leave(); G.battle.begin("quasi-robbery"); const B=G.battle.state, e=B.units.find(u=>u.side==="enemy"&&u.key==="quasi-robbery-cornered");
    const X=__studyGame.battleApi.internals()[e.id]; X.cu.hp=e.hp=Math.floor(e.maxHp*0.4); const w=G.battle.gimmicks(e.id).find(x=>x.id==="flee"); const wait=w&&w.state;
    if(B.phase==="question") G.battle.answer(correct); const x=G.battle.gimmicks(e.id).find(x=>x.id==="flee"); return {wait,after:x&&x.state,add:x&&x.add,ally:G.battle.gimmicks(B.units.find(u=>u.side==="ally").id).length}; };
  o.wrong=run(false); o.right=run(true); G.battle.leave(); G.battle.begin("pomodoro"); o.none=G.battle.gimmicks(G.battle.state.units.find(u=>u.side==="enemy").id).length; G.battle.leave(); return o; });
ok(gmk.wrong.wait==="wait"&&gmk.wrong.after==="on"&&gmk.wrong.add===1&&gmk.right.after==="off"&&gmk.wrong.ally===0&&gmk.none===0,"적 기믹 상태: 도주 wait → 오답 on +1 / 정답 off, 사서·기믹 없는 손님은 빈 목록",gmk);
/* 데이터 굶주림(2026-12-21 머신러닝 vs 딥러닝): 오답마다 딥러닝 적 +1 쌓임(최대 2), 그 적의 문제를 맞히면 −1 */
const hgr=await p.evaluate(()=>{ const G=Game, A=__studyGame.battleApi, o={}; G.battle.leave(); G.battle.begin("ml-vs-dl"); const B=G.battle.state, e=B.units.find(u=>u.side==="enemy"&&u.key==="ml-vs-dl-deep");
  const hg=()=>{ const x=G.battle.gimmicks(e.id).find(x=>x.id==="hunger"); return x?x.state+":"+x.add:"none"; };
  o.start=hg(); if(B.phase==="question") G.battle.answer(false); o.wrong1=hg();
  B.phase="question"; G.battle.answer(false); B.phase="question"; G.battle.answer(false); o.cap=hg();
  B.phase="question"; B.question.answered=false; B.question.fromUnit=e.id; G.battle.answer(true); o.fixed=hg();
  o.other=G.battle.gimmicks(B.units.find(u=>u.side==="enemy"&&u.key!=="ml-vs-dl-deep").id).length; G.battle.leave(); return o; });
ok(JSON.stringify(hgr)==='{"start":"idle:0","wrong1":"on:1","cap":"on:2","fixed":"on:1","other":0}',"데이터 굶주림: 오답 +1 · 최대 2 · 그 적 문제 정답 −1 · 다른 적엔 없음",hgr);
/* 통째로 외우기(2026-12-22 데이터와 학습): 지난 막에 맞선 책장으로 또 노리면 +2, 새 책장이면 없음, 정답이면 풀림 */
const mem=await p.evaluate(()=>{ const G=Game, o={}; G.battle.leave(); G.battle.begin("data-learning"); const B=G.battle.state, find=k=>B.units.find(u=>u.side==="enemy"&&u.key==="data-learning-"+k), e=find("swallower"), a=B.units.find(u=>u.side==="ally");
  const gm=u=>{ const x=G.battle.gimmicks(u.id).find(x=>x.id==="memo"); return x?x.state+":"+x.add:"none"; };
  const hand=__studyGame.battleApi.hand(a.id), c1=hand[0], c2=hand.find(c=>c!==c1);
  const go=(card,ok)=>{ B.phase="question"; B.question.answered=false; G.battle.answer(ok); a.dice[0].card=card; a.dice[0].target={unit:e.id,die:0}; return gm(e); };
  o.first=go(c1,false); B.units.filter(u=>u.side==="enemy").forEach(u=>{ u.dice=[]; }); a.dice[0].target.die=null; G.battle.resolve();
  o.scene=B.scene; o.again=go(c1,false); o.fresh=go(c2,false); o.right=go(c1,true); o.other=gm(find("labeler")); G.battle.leave(); return o; });
ok(mem.first==="idle:2"&&mem.scene===2&&mem.again==="on:2"&&mem.fresh==="idle:2"&&mem.right==="off:2"&&mem.other==="none","통째로 외우기: 같은 책장 on +2 · 새 책장 idle · 정답 off · 다른 적엔 없음",mem);
/* 간식(2026-12-22 지도·비지도·강화학습): 그 막 첫 합을 개가 이기면 다음 막 +2(정답이면 풀림), 사서가 이기면 개는 그대로 */
const trt=await p.evaluate(()=>{ const G=Game, o={dog:0,lib:0,bad:[]}; for(let n=0;n<12&&(o.dog<1||o.lib<1);n++){ G.battle.leave(); G.battle.begin("learning-types"); const B=G.battle.state, e=B.units.find(u=>u.side==="enemy"&&u.key==="learning-types-shiba"), a=B.units.find(u=>u.side==="ally");
    for(let t=0;t<4&&!G.battle.outcome&&e.hp>0&&a.hp>0;t++){ if(B.phase==="imprint") G.battle.pickImprint(0);   /* 감정이 차면 문제보다 먼저 각인을 고른다 */
      if(B.phase==="question") G.battle.answer(false); const c=__studyGame.battleApi.hand(a.id)[0]; if(!c||!a.dice[0]) break;
      a.dice[0].card=c; a.dice[0].target={unit:e.id,die:0}; if(e.dice[0]) e.dice[0].target={unit:a.id,die:0};
      const R=G.battle.stepBegin(); let ev, first=null; while((ev=G.battle.stepNext(R))) if(!first&&ev.enemy===e.id&&ev.kind==="clash"&&(ev.win==="ally"||ev.win==="enemy")) first=ev; G.battle.stepEnd(R);
      if(!first||G.battle.outcome||!(e.hp>0)) continue; const x=G.battle.gimmicks(e.id).find(x=>x.id==="treat"), want=first.win==="enemy"?"wait":"idle"; if(x.state!==want) o.bad.push([first.win,x.state]); o[first.win==="enemy"?"dog":"lib"]++;
      if(first.win==="ally"&&!first.fx.some(f=>f.kind==="nextLight"&&f.unit===first.ally)&&a.hp>0) o.bad.push("light"); } }
  G.battle.leave(); return o; });
ok(trt.dog>0&&trt.lib>0&&!trt.bad.length,"간식: 첫 합 승자에게 — 개는 다음 막 주사위, 사서는 다음 막 빛",trt);
/* 약한 신호 자르기(2026-12-23 신경망 기초): 문턱 이하 값은 체력 피해 0·흐트러짐은 들어감, 넘으면 그대로, 정답·흐트러짐이면 통함, 다른 적엔 없음 */
const cutr=await p.evaluate(()=>{ const G=Game, E=__studyGame.engine, o={}; G.battle.leave(); G.battle.begin("neural-network"); const B=G.battle.state, f=k=>B.units.find(u=>u.key==="neural-network-"+k), st=u=>{ const x=G.battle.gimmicks(u.id).find(x=>x.id==="cut"); return x?x.state:"none"; };
  B.phase="question"; B.question.answered=false; o.wait=st(f("gate")); G.battle.answer(false); o.wrong=st(f("gate")); B.phase="question"; B.question.answered=false; G.battle.answer(true); o.right=st(f("gate")); o.other=st(f("neuron")); G.battle.leave();
  const hit=(v,stag,cut)=>{ const g=E.mkUnit(100,100), a=E.mkUnit(100,100); g.stag=stag; E.resolveScene({P:a,G:g,pDice:[{type:"참격",min:v,max:v}],gDice:null,correct:false,isKey:false,rng:()=>0,pRangeFn:()=>[v,v],gCut:cut}); return [100-g.hp,100-g.st>0]; };
  o.low=hit(4,0,4); o.high=hit(5,0,4); o.stag=hit(4,1,4)[0]; o.off=hit(4,0,0)[0]; return o; });
ok(JSON.stringify(cutr)==='{"wait":"wait","wrong":"on","right":"off","other":"none","low":[0,true],"high":[5,true],"stag":8,"off":4}',"약한 신호 자르기: 4 이하 체력 0·흐트러짐은 들어감 · 5는 그대로 · 흐트러짐/정답이면 통함",cutr);
/* 적 기믹 쪽지 표(2026-12-24): 기믹 있는 손님 전부, 칸마다 글이 있고 undefined·NaN 없음, 답 전·오답·정답 모두 */
const gmr=await p.evaluate(()=>{ const G=Game, o={bad:[],n:0,ids:new Set()}; for(const g of G.data.WEAK_POINTS.filter(g=>g.gimmick)){ let seen=0; for(const ans of [null,false,true]){ G.battle.leave(); G.battle.begin(g.id); const B=G.battle.state; if(!B&&g.boss){ seen=1; break; }   /* 잠긴 보스 */ if(ans!==null) G.battle.answer(ans);
    for(const u of B.units.filter(u=>u.side==="enemy")) for(const x of G.battle.gimmicks(u.id)){ seen++; o.ids.add(x.id); const k=(x.rows||[]).map(r=>r[0]).join(); if(!/^조건,효과,정답이면(,오답이면)?,지금$/.test(k)||x.rows.some(r=>!r[1]||/undefined|NaN|null/.test(r[1]))) o.bad.push([g.id,x.id,x.rows]); } } o.n+=seen; if(!seen) o.bad.push([g.id,"없음"]); }
  G.battle.leave(); o.ids=[...o.ids].sort().join(); return o; });
ok(!gmr.bad.length&&gmr.ids==="confuse,cut,flee,hunger,joint,memo,night,rule-confident,rule-filter-dot,rule-filter-line,rule-one-side,rule-overshoot,rule-overtrain,rule-overwrite,rule-rival-hand,rule-rival-nose,rule-split-attention,rule-thin-ground,rule-tiny-step,rule-unchecked,rule-unsaid,treat","적 기믹마다 조건·효과·정답이면·지금 표",gmr);
/* 기믹 단계(2026-12-19 큐 양): weakness 1 정답 풀림 · 2 정답이어도 좁아진 조건(도주 25% 이하)에선 켜짐 · 3 오답이면 +1 더 */
const gtr=await p.evaluate(()=>{ const G=Game, GU=G.data.GUEST_BY["quasi-robbery"], w0=GU.weakness;
  const run=(w,frac,correct)=>{ GU.weakness=w; G.battle.leave(); G.battle.begin("quasi-robbery"); const B=G.battle.state, e=B.units.find(u=>u.side==="enemy"&&u.key==="quasi-robbery-cornered");
    const X=__studyGame.battleApi.internals()[e.id]; X.cu.hp=e.hp=Math.max(1,Math.floor(e.maxHp*frac)); if(B.phase==="question") G.battle.answer(correct);
    const x=G.battle.gimmicks(e.id).find(x=>x.id==="flee"); return (x&&x.state)+":"+(x&&x.add); };
  const o={t1deep:run(1,0.2,true),t2mid:run(2,0.4,true),t2deep:run(2,0.2,true),t2wrong:run(2,0.4,false),t3wrong:run(3,0.4,false),t3deep:run(3,0.2,true)};
  GU.weakness=w0; G.battle.leave(); return o; });
ok(JSON.stringify(gtr)==='{"t1deep":"off:1","t2mid":"off:1","t2deep":"on:1","t2wrong":"on:1","t3wrong":"on:2","t3deep":"on:1"}',"기믹 단계: 1 정답 풀림 · 2 정답이어도 좁은 조건이면 켜짐 · 3 오답 +2",gtr);
/* 회피 재사용 (2026-11-19): resolveScene — 이기거나 비기면 남고 지면 깨짐, 상대가 떨어지면 남은 회피 번호를 heldP/heldG 로 돌려줌, pHeld 로 다시 시작 */
const evr=await p.evaluate(()=>{ const E=__studyGame.engine, mk=()=>({P:E.mkUnit(999,999),G:E.mkUnit(999,999)}), ev=[{type:"회피",min:5,max:5}], a=v=>({type:"참격",min:v,max:v}), R=d=>[d.min,d.max];
  const o={pRangeFn:R,gRangeFn:R,rng:()=>0.5};
  let u=mk(); const s1=E.resolveScene({...o,P:u.P,G:u.G,pDice:ev,gDice:[a(1),a(5),a(3)]});
  u=mk(); const s2=E.resolveScene({...o,P:u.P,G:u.G,pDice:ev,gDice:[a(9)]});
  u=mk(); const s3=E.resolveScene({...o,P:u.P,G:u.G,pDice:[a(2),...ev,a(2)],gDice:[a(1)],pHeld:1});
  u=mk(); const s4=E.resolveScene({...o,P:u.P,G:u.G,pDice:[a(2)],gDice:[{type:"회피",min:5,max:5}]});
  u=mk(); const s5=E.resolveScene({...o,P:u.P,G:u.G,pDice:ev,gDice:null});   /* 합 상대 없이 발동한 회피도 남는다 */
  u=mk(); const s6=E.resolveScene({...o,P:u.P,G:u.G,pDice:ev,gDice:[{type:"방어",min:9,max:9}]});   /* 방어와 맞붙어 지지 않으면 남는다 */
  return {s1:{o:s1.map(s=>s.outcome),r:s1.map(s=>s.pd.reused),held:s1.heldP},s2:{o:s2.map(s=>s.outcome),held:s2.heldP},s3:{n:s3.length,t:s3[0].pd.type,r:s3[0].pd.reused,idx:s3[0].pIdx,held:s3.heldP},s4:{held:s4.heldG},s5:s5.heldP,s6:s6.heldP}; });
ok(JSON.stringify(evr.s1)==='{"o":["P","tie","P"],"r":[false,true,true],"held":0}',"회피: 이기고·비겨도 남아 다음 주사위와 다시 합, 끝나면 heldP=0",evr.s1);
ok(evr.s2.o[0]==="G"&&evr.s2.held===null,"회피: 지면 깨짐(heldP null)",evr.s2);
ok(evr.s3.n===1&&evr.s3.t==="회피"&&evr.s3.r===true&&evr.s3.idx===1&&evr.s3.held===1,"pHeld: 남은 회피 하나만으로 reused 로 시작, 책장의 다른 주사위는 다시 안 굴림",evr.s3);
ok(evr.s4.held===0,"적 회피도 같은 규칙(heldG)",evr.s4);
ok(evr.s5===0&&evr.s6===0,"회피: 합 상대 없이 발동하거나 방어와 맞붙어도(지지 않으면) 그 막 동안 남는다",{s5:evr.s5,s6:evr.s6});
ok(errs.length===0,"오류 없음",errs);
/* 적 모델 다양화: enemies[i].model 은 유닛에 실려 무대로 간다(규칙은 안 씀). 기존 적은 model=null */
{ const m=await p.evaluate(()=>{ const G=Game, g=Game.data.GUEST_BY["beccaria"], o={};
    G.battle.leave(); G.battle.begin("beccaria"); o.before=G.battle.state.units.filter(u=>u.side==="enemy").map(u=>u.model);
    const keep=g.enemies.map(e=>e.model); g.enemies[0].model="slime_pink";
    G.battle.leave(); G.battle.begin("beccaria"); const es=G.battle.state.units.filter(u=>u.side==="enemy"); o.first=es[0].model; o.rest=es.slice(1).map(u=>u.model);
    g.enemies.forEach((e,i)=>{ if(keep[i]===undefined) delete e.model; else e.model=keep[i]; }); G.battle.leave(); return o; });
  ok(m.before.length&&m.before.every(x=>x===null),"기존 손님 적은 model=null",m);
  ok(m.first==="slime_pink"&&m.rest.every(x=>x===null),"enemies[i].model 이 유닛에 실림",m); }
/* 2026-12-01 저장 옮기기: 홈 화면 앱·다른 브라우저는 저장 공간이 따로라 코드로 내보내고 가져온다 */
{ const r=await p.evaluate(async()=>{ const G=Game, K="concept-library-game-v1", o={}; const s=G.save; s.conqueredIds=["beccaria","marker-x"]; s.bookCounts={...s.bookCounts,beccaria:3}; G.persist();
    const code=await G.exportSave(); o.head=code.slice(0,4); o.len=code.length;
    localStorage.setItem(K,JSON.stringify({saveV:2,conqueredIds:[],librarians:{}}));   /* 다른 기기: 빈 저장 */
    const chk=await G.importSave(code,false); o.check=chk.ok&&chk.info; o.untouched=JSON.parse(localStorage.getItem(K)).conqueredIds.length===0;
    o.bad=[await G.importSave("hello",true),await G.importSave(code.slice(0,code.length-25),true),await G.importSave("CL1z.@@@@",true)].map(x=>x.ok);
    o.badUntouched=JSON.parse(localStorage.getItem(K)).conqueredIds.length===0;
    const ap=await G.importSave("  "+code.replace(/(.{60})/g,"$1\n")+"  ",true);   /* 줄바꿈·공백이 섞여 붙어도 됨 */
    const now=JSON.parse(localStorage.getItem(K)); o.apply=ap.ok&&ap.applied; o.now=now.conqueredIds.join(); o.book=now.bookCounts&&now.bookCounts.beccaria; o.backup=!!localStorage.getItem(K+"-backup");
    G.persist(); o.frozen=JSON.parse(localStorage.getItem(K)).conqueredIds.join();   /* 가져온 뒤엔 메모리 저장이 덮어쓰지 않는다 */
    return o; });
  ok(r.head==="CL1z"||r.head==="CL1p","저장 코드는 CL1 로 시작",r);
  ok(r.check&&r.check.conquered===2&&r.untouched,"가져오기 확인(적용 전)은 저장을 안 건드림",r);
  ok(r.bad.every(x=>x===false)&&r.badUntouched,"이상한·잘린 코드는 거절하고 저장은 그대로",r);
  ok(r.apply&&r.now==="beccaria,marker-x"&&r.book===3&&r.backup&&r.frozen===r.now,"가져오기 적용: 저장 교체 + 이전 저장 백업 + 메모리가 덮어쓰지 않음",r); }
await p.goto(BASE);   /* 가져온 뒤엔 저장을 얼려 두므로 다음 검사를 위해 새로 연다 */
/* 보스(2026-12-02): 하위 손님 책을 다 모으기 전엔 잠김 → 마지막 소각으로 합쳐져 열림 · 기프트는 하위 손님마다 · 전설 장서복 perk */
await p.evaluate(()=>localStorage.clear()); await p.goto(BASE); await p.waitForFunction(()=>window.Game&&window.__studyGame);
{ const r=await p.evaluate(()=>{ const G=Game, s=G.save, o={}, P=["business-value","business-means","business-dispute"];
    o.parts=G.boss.parts("business-boss").map(x=>x.id).join(); o.locked=!G.boss.open("business-boss"); o.beginLocked=G.battle.begin("business-boss").ok;
    o.next=(G.battle.nextGuest("business-dispute")||{}).id;
    /* 마지막 하나(쟁의 장서복)만 빼고 다 모음 → 쟁의 책 1권 소각(남은 건 장서복뿐) */
    for(const p of P) for(const e of G.data.BOOK_POOLS[p]){ if(p==="business-dispute"&&e.k==="key") continue; if(e.k==="page"){ s.pageCounts={...(s.pageCounts||{}),[e.id]:2}; if(!s.unlockedPageIds.includes(e.id)) s.unlockedPageIds.push(e.id); } else s.unlockedKeyIds.push(e.id); }
    s.bookCounts={...s.bookCounts,"business-dispute":2,"business-value":1}; o.stillLocked=!G.boss.open("business-boss");
    const br=G.books.burn("business-dispute",1); o.merged=(br.merged||[]).map(m=>m.id).join(); o.open=G.boss.open("business-boss"); o.partBooks=[G.books.count("business-dispute"),G.books.count("business-value")];
    o.bossPool=G.data.BOOK_POOLS["business-boss"].map(e=>e.k+":"+((e.k==="page"?G.data.PAGE_BY[e.id]:G.data.KEY_BY[e.id])||{}).rarity).join();
    /* 이기면 하위 손님 3곳의 기프트를 각각 굴린다(사서 1명 → 3번) */
    const st=G.battle.begin("business-boss"); o.begin=st.ok; let n=0;
    __studyGame.battleApi.mb.outcome="win"; o.win=G.battle.outcome;   /* 승리 정산만 본다 */
    const res=G.battle.settle(); o.giftLib=(G.battle.reception&&G.battle.reception.droppedGift||[]).length;
    G.battle.leave();
    o.info=G.guestInfo("business-boss"); o.infoPart=G.guestInfo("business-dispute");
    return o; });
  ok(r.parts==="business-value,business-means,business-dispute"&&r.locked&&r.beginLocked===false&&r.next!=="business-boss","보스: 하위 손님 책을 다 모으기 전엔 잠김(접대·다음 손님에서 빠짐)",r);
  ok(r.stillLocked&&r.merged==="business-boss"&&r.open&&r.partBooks.join()==="0,0","보스: 마지막 소각으로 책이 합쳐져 열리고 하위 손님 책은 0권",r);
  { const L=r.bossPool.split(",").filter(x=>x.endsWith(":L")).length; ok(L===1&&!/key:/.test(r.bossPool)&&r.bossPool.split(",").length>=3,"보스 책: 전설(L)은 책장 1장뿐, 장서복 없음, 나머지는 준수한 등급 책장",r.bossPool); }
  ok(r.info&&r.info.enemies.length===3&&r.info.questions===27&&r.info.boss&&["참격","관통","타격"].every(t=>r.info.resist.hp[t])&&r.infoPart.enemies.length===3,"Game.guestInfo: 적 무리·문항 수·내성",r.info);
  ok(r.begin&&r.win==="win"&&r.giftLib===3,"보스를 이기면 하위 손님 3곳의 기프트를 각각 굴림(사서 1명 → 3번)",r);
 }
console.log("fails",fails); await b.close(); server.close(); process.exit(fails?1:0);
