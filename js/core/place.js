/* 개념의 서고 — 아공간 [경계] 책장(핏빛 정원·확률의 방). battle.js 다음에 싣는다. 수치는 battle.js 의 MB.GARDEN·MB.CHANCE */
/* 아공간(2026-12-20, MB.GARDEN 주석). mb.place = {kind, by, page, at, flowers, credit:{unitId:n}, last} */
function mbPlaceOpen(kind,u,page){
  mb.placeUsed=mb.placeUsed||{}; if(page) mb.placeUsed[page.id]=1;
  mb.place={kind,by:u.id,page:page&&page.id,at:mb.battle.scene,flowers:0,credit:{},last:null};
  if(mb.trace) mb.trace.place=(mb.trace.place||0)+1;
  mb.log.push(`${mb.battle.scene}막 — ${u.name}이(가) ${page?page.name:"핏빛 정원"}을 열었다.`);
}
/* 사서 책장 page 의 주사위 d 가 지금 몇 번까지 폭주하나(MB.CHANCE 주석). 덧붙은 주사위(합동 연타·곁눈)는 책장의 것이 아니라 세지 않는다 */
function mbBoomOf(d,page){
  const n=+d.boom||0, C=MB.CHANCE; if(!mb.place||mb.place.kind!=="chance") return n;
  const D=(page&&page.dice)||[]; return n?n+C.up:D.length>1&&D[0]===d?C.boom:0;
}
/* 지금 닫히면 산 적마다 터질 피해(꽃이 없으면 0) */
const mbFlowerEach=()=>{ const n=mbLive("enemy").length, F=mb.place?mb.place.flowers:0; return F>0&&n?Math.max(1,Math.floor(F/n)):0; };
const mbGivesBleed=P=>!!(P&&P.fx&&P.fx.some(f=>f.give==="bleed"&&f.to!=="self"));
/* [경계] 책장(2026-12-20 큐 양): 아공간 책장. 덱에서 뽑지 않고, 접대에서 처음 쓸 조건이 갖춰진 막에 손패로 따로 들어온다
   (손패 상한과 따로). 쓴 뒤엔 버린 더미로 가지 않는다. 조건: mbBoundReady — 핏빛 정원은 조건이 없어 1막에 바로 */
function mbBoundReady(P){
  const pf=P&&P.fx&&P.fx.find(f=>f.place); if(!pf) return true;
  if(mb.place||(mb.placeUsed&&mb.placeUsed[P.id])) return false;
  if(pf.place==="garden"&&MB.GARDEN.openNeed&&!mbLive("enemy").every(e=>mbSt(e,"bleed")>0)) return false;
  if(pf.place==="chance"&&(mb.boomLast||0)<MB.CHANCE.need) return false;   /* 지난 막 폭주 수 */
  return true;
}
/* 냈지만 아공간을 열지 못한 [경계] 책장(제 차례 전에 흐트러짐, 다른 아공간이 먼저 열림). 버린 더미로 안 가니 돌려주지 않으면 접대에서 사라진다 */
const mbBoundUnused=P=>!!(P&&P.boundary&&!P.copyOf&&P.fx&&P.fx.some(f=>f.place)&&!(mb.placeUsed&&mb.placeUsed[P.id]));
function mbBoundDeal(u,X){
  X.boundIn=[];
  for(const pid of (X.boundIds||[]).slice()){ if(!mbBoundReady(PAGE_BY[pid])) continue;
    X.boundIds=X.boundIds.filter(i=>i!==pid); X.handIds.push(pid); X.boundIn.push(pid); }
}
function mbGardenHits(steps,ally,enemy,pPage,gPage,fxOut){
  const G=MB.GARDEN, P=mb.place;
  for(const [who,tgt,atk] of [[enemy,"G",pPage],[ally,"P",gPage]]){
    if(!who||who.hp<=0||(who.side==="ally"&&G.allyBleed===0)||!steps.some(st=>st.events.some(e=>e.target===tgt&&e.kind==="hit"&&e.hp>0))) continue;
    const bp=mbGivesBleed(atk); let n=G.hit;
    if(bp&&G.mode==="swap") n=G.bleedHit; else if(bp&&G.mode==="stack") n=G.hit+G.bleedHit;
    if(bp&&G.mode==="keep"&&who.side==="enemy"){ const f=atk.fx.find(f=>f.give==="bleed"); P.credit[who.id]=(P.credit[who.id]||0)+(f.n||1); }
    if(bp&&G.mode==="bloom"&&who.side==="enemy") P.flowers+=1;
    const k=mbGive(who,"bleed",n); if(k) fxOut.push({unit:who.id,kind:"give",status:"bleed",n:k,place:"garden"});
  }
}
function mbGardenToll(){
  const G=MB.GARDEN, P=mb.place, B=mb.battle, L=mbLive("enemy"); if(!L.length) return;
  if(P.at===B.scene){ P.credit={}; P.last={scene:B.scene,grace:true}; return; }   /* 연 막은 통행세 없음(출혈을 깔 시간) */
  const need=u=>Math.max(0,G.toll-(P.credit[u.id]||0));
  let ex=null; if(G.exempt&&L.length>1&&B.question&&B.question.correct) ex=L.slice().sort((a,b)=>(mbSt(a,"bleed")-need(a))-(mbSt(b,"bleed")-need(b)))[0];   /* 정답 막: 가장 모자란 적 면제. 적이 하나만 남으면 면제 없음(2026-12-28 큐 양: 정답만 맞히면 영영 안 터진다) */
  const pay=[], fail=[];
  for(const u of L){ if(u===ex){ P.flowers+=G.toll; pay.push({unit:u.id,n:0,exempt:true}); continue; }   /* 면제받은 몫도 꽃에 쌓인다(2026-12-29 큐 양: 정답이 손해면 안 된다) */
    const n=need(u), e=(u.status||[]).find(s=>s.id==="bleed"&&!s.pending);
    if(mbSt(u,"bleed")>=n){ if(n&&e) e.stacks-=n; P.flowers+=G.toll; pay.push({unit:u.id,n}); } else fail.push(u.id); }
  for(const u of L) u.status=(u.status||[]).filter(s=>s.stacks>0);
  P.credit={};
  P.last={scene:B.scene,pay,fail,exempt:ex&&ex.id};
  if(!fail.length) return;
  /* 닫힘: 꽃이 적 전원에게 나눠 터진다 */
  const d=mbFlowerEach(), burst=[];
  if(P.flowers>0) for(const u of L){ const X=mb.x[u.id]; X.cu.hp=Math.max(0,X.cu.hp-d); mbSync(u); burst.push({unit:u.id,hp:d}); }
  P.last.burst=burst; P.last.closed=true;
  mb.placeClosed={...P,closedAt:B.scene}; if(mb.trace) mb.trace.placeActs=(mb.trace.placeActs||0)+(B.scene-P.at+1);
  mb.log.push(`${B.scene}막 — 출혈을 바치지 못해 핏빛 정원이 닫혔다. 꽃이 터진다(${d}씩).`);
  mb.place=null; mbSpawnFall();
  if(!mbLive("enemy").length) mb.outcome="win";
}
