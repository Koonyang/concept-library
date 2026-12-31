/* 개념의 서고 — 배치 단계: 대상 다시 잇기, 책장 끼우고 빼기, 쓸 수 있나, 진행 순서 미리 보기, 카드 정보(mbCardInfo). battle.js 다음에 싣는다 */
/* 적 주사위 대상 다시 잇기: 원래 노린 대상으로 되돌린 뒤, 배치한 순서대로 "내 주사위가 더 빠르면 그 적 주사위를 나에게 끌어온다" */
function mbRelink(){
  for(const u of mbSide("enemy")){ const X=mb.x[u.id]; u.dice.forEach((d,k)=>{ const o=X.orig[k]; d.target=o?{unit:o.unit,die:o.die}:null; }); }
  const acts=[];
  for(const u of mbSide("ally")) u.dice.forEach((d,i)=>{ if(d.card&&d.target) acts.push({u,i,d,seq:mb.x[u.id].seq[i]||0}); });
  acts.sort((a,b)=>a.seq-b.seq);
  for(const a of acts){
    const t=a.d.target; if(t.die==null) continue;
    const tu=mbUnit(t.unit), td=tu&&tu.dice[t.die]; if(!td) continue;
    const already=td.target&&td.target.unit===a.u.id&&td.target.die===a.i;
    if(!already&&a.d.speed>td.speed) td.target={unit:a.u.id,die:a.i};
  }
  /* 몸을 노린 주사위(die:null)(2026-11-23 큐 양, 라오루 규칙): 그 적에게 합이 안 잡힌 주사위 중 나보다 느린 게 있으면
     일방 공격이 아니라 그 주사위를 끌어와 합이 된다(대상을 그 주사위로 바꿈). 나를 노리던 것 → 가장 빠른 것 순으로 고른다.
     합 안 잡힌 주사위가 없거나 모두 나보다 빠르면(또는 흐트러져 주사위가 없으면) 몸에 일방 공격 */
  for(const a of acts){
    const t=a.d.target; if(t.die!=null) continue;
    const tu=mbUnit(t.unit); if(!tu||tu.hp<=0) continue;
    const free=tu.dice.map((td,k)=>({td,k})).filter(({td,k})=>td.speed<a.d.speed&&!mbIsClash(tu.id,k));
    if(!free.length) continue;
    free.sort((x,y)=>((y.td.target&&y.td.target.unit===a.u.id)-(x.td.target&&x.td.target.unit===a.u.id))||y.td.speed-x.td.speed||x.k-y.k);
    const k=free[0].k; t.die=k; tu.dice[k].target={unit:a.u.id,die:a.i};
  }
}
function mbIsClash(uid,i){
  const u=mbUnit(uid), d=u&&u.dice[i]; if(!d||!d.target||d.target.die==null) return false;
  const tu=mbUnit(d.target.unit), td=tu&&tu.dice[d.target.die];
  return !!(td&&td.target&&td.target.unit===uid&&td.target.die===i);
}
/* 지금 이 사서가 이 책장을 쓸 때 드는 빛(2026-12-30). 책장에 costMod:(u,X,B)=>±n 이 있으면 적힌 비용에 더한다(0 밑으로는 안 내려감).
   놓을 때 낸 빛은 주사위 d.paid 에 적어 두고, 되돌릴 땐 그만큼만 돌려준다. 놓은 뒤 조건이 바뀌어도 더 받거나 돌려주지 않는다.
   「빛 n 이상·이하 책장」을 보는 각인·기믹·장서복은 책장에 적힌 비용(P.cost) 그대로 본다 */
function mbPageCost(u,P){ const c=P.cost||0; return P.costMod&&u&&mb&&mb.x[u.id]?Math.max(0,c+(P.costMod(u,mb.x[u.id],mb.battle)||0)):c; }
function mbAssign(unitId,dieIdx,cardId,target){
  const B=mb&&mb.battle; if(!B||B.phase!=="assign") return {ok:false,reason:"phase"};
  const u=mbUnit(unitId); if(!u||u.side!=="ally"||u.hp<=0) return {ok:false,reason:"unit"};
  const d=u.dice[dieIdx]; if(!d) return {ok:false,reason:"die"};
  const X=mb.x[u.id], page=PAGE_BY[cardId]; if(!page) return {ok:false,reason:"card"};
  const prev=d.card;
  if(!X.handIds.includes(cardId)&&prev!==cardId) return {ok:false,reason:"not-in-hand"};
  const refund=prev?(d.paid||0):0, cost=mbPageCost(u,page);
  if(pageEmotionReq(page)>(u.emotion||0)) return {ok:false,reason:"emotion"};   /* 감정 단계 부족이 먼저 (cardInfo.reason 과 같은 순서) */
  if(cost>u.light+refund) return {ok:false,reason:"light"};
  /* target 없이(null) 놓으면 책장만 끼운다(대상은 나중에 mbTarget). 그런 주사위가 남아 있으면 mbReady() 가 false */
  const tu=target?mbUnit(target.unit):null;
  if(target&&(!tu||tu.side!=="enemy"||tu.hp<=0)) return {ok:false,reason:"target"};
  const tdie=!target||target.die==null?null:+target.die;
  if(tdie!=null&&!tu.dice[tdie]) return {ok:false,reason:"target-die"};
  if(prev){ X.handIds.push(prev); u.light+=refund; }
  removeOne(X.handIds,cardId); u.light-=cost;
  const ctr=mbNoTarget(page);   /* 반격·맡겨 두기 책장은 대상을 두지 않는다 */
  d.card=cardId; d.paid=cost; d.target=tu&&!ctr?{unit:tu.id,die:tdie}:null; X.seq[dieIdx]=tu&&!ctr?++mb.seq:0;
  mbRelink();
  const res={ok:true,clash:mbIsClash(u.id,dieIdx)};
  mbEmit("onAssign",{unit:u.id,die:dieIdx,card:cardId,target:d.target?{...d.target}:null,prev:prev||null,clash:res.clash});
  return res;
}
/* 책장은 그대로 두고 대상만 정하거나(target) 지운다(null). 책장이 없는 주사위는 안 됨 */
function mbTarget(unitId,dieIdx,target){
  const B=mb&&mb.battle; if(!B||B.phase!=="assign") return {ok:false,reason:"phase"};
  const u=mbUnit(unitId), d=u&&u.dice[dieIdx]; if(!d||u.side!=="ally"||u.hp<=0) return {ok:false,reason:"die"};
  if(!d.card) return {ok:false,reason:"card"};
  if(target&&mbNoTarget(PAGE_BY[d.card])) return {ok:false,reason:"counter"};   /* 반격·맡겨 두기 책장은 대상을 정하지 않는다 */
  if(!target){ d.target=null; mb.x[u.id].seq[dieIdx]=0; mbRelink(); mbEmit("onAssign",{unit:u.id,die:dieIdx,card:d.card,target:null,prev:d.card,clash:false}); return {ok:true,clash:false}; }
  const tu=mbUnit(target.unit); if(!tu||tu.side!=="enemy"||tu.hp<=0) return {ok:false,reason:"target"};
  const tdie=target.die==null?null:+target.die; if(tdie!=null&&!tu.dice[tdie]) return {ok:false,reason:"target-die"};
  d.target={unit:tu.id,die:tdie}; mb.x[u.id].seq[dieIdx]=++mb.seq; mbRelink();
  const res={ok:true,clash:mbIsClash(u.id,dieIdx)};
  mbEmit("onAssign",{unit:u.id,die:dieIdx,card:d.card,target:{...d.target},prev:d.card,clash:res.clash});
  return res;
}
/* 개막해도 되나: 책장을 끼운 내 주사위는 모두 대상이 있어야 한다 */
function mbUntargeted(){ const B=mb&&mb.battle; if(!B) return []; const out=[];
  for(const u of B.units) if(u.side==="ally"&&u.hp>0) u.dice.forEach((d,i)=>{ if(d.card&&!d.target&&!mbNoTarget(mbPageOf(u,i))) out.push({unit:u.id,die:i}); }); return out; }
const mbReady=()=>mbUntargeted().length===0;
/* 이번 막 진행 순서 미리 보기(바닥 주사위 더미): mbResolveBegin 과 같은 정렬·합 짝으로
   [{a:{unit,die,side}, b:{unit,die,side}|null, target:유닛id}] (a 가 먼저 발동, 합이면 b 가 짝). 대상 없는 주사위는 빠진다 */
function mbPlan(){
  const B=mb&&mb.battle; if(!B) return [];
  const acts=[];
  for(const u of B.units){ if(u.hp<=0||mb.x[u.id].cu.stag>0) continue; u.dice.forEach((d,i)=>{ if(d.card&&d.target) acts.push({u,i,d}); }); }
  acts.sort((a,b)=>b.d.speed-a.d.speed||(a.u.side===b.u.side?0:a.u.side==="ally"?-1:1)||a.u.slot-b.u.slot||a.i-b.i);
  const done=new Set(), K=(id,i)=>id+":"+i, rows=[];
  for(const a of acts){ if(done.has(K(a.u.id,a.i))) continue; done.add(K(a.u.id,a.i));
    const t=a.d.target, tu=mbUnit(t.unit); let b=null;
    if(tu&&tu.hp>0&&t.die!=null&&!done.has(K(tu.id,t.die))&&mbIsClash(a.u.id,a.i)&&mb.x[tu.id].cu.stag===0){ b={unit:tu.id,die:t.die,side:tu.side}; done.add(K(tu.id,t.die)); }
    rows.push({a:{unit:a.u.id,die:a.i,side:a.u.side},b,target:t.unit}); }
  return rows;
}
function mbUnassign(unitId,dieIdx){
  const B=mb&&mb.battle; if(!B||B.phase!=="assign") return false;
  const u=mbUnit(unitId), d=u&&u.dice[dieIdx]; if(!d||!d.card||u.side!=="ally") return false;
  /* 배치 단계 동안은 언제든 되돌림: 카드는 손패로, 빛 환불 (합 진행 전까지 자동 진행 없음) */
  const X=mb.x[u.id], card=d.card, refund=d.paid||0; X.handIds.push(card); u.light+=refund;
  d.card=null; d.paid=0; d.target=null; X.seq[dieIdx]=0; mbRelink();
  mbEmit("onUnassign",{unit:u.id,die:dieIdx,card,refund});
  return true;
}
/* 이번 막 문제 상태: answered 전이면 correct=null (범위는 base) */
function mbQState(){ const q=mb&&mb.battle&&mb.battle.question; return {answered:!!(q&&q.answered),correct:!!(q&&q.answered&&q.correct),isKey:!!(mb&&mb.cur&&mb.cur.isKey)}; }
/* 사서가 이 책장을 지금 쓸 수 있나 (1:1 과 같은 규칙: 빛 비용, 감정 단계 — 둘 다 채워야 함).
   die(선택): 그 주사위에 놓을 때. 그 주사위에 이미 책장이 있으면 그 빛을 돌려받는 셈(mbAssign 과 같음).
   같은 책장이 다른 주사위에 놓여 있다고 빛 검사를 건너뛰지 않는다(2026-12-05: 같은 책장 두 번째 장이 빛 모자라도 켜져 보였음) */
function mbUsable(u,P,die){
  if(!u||!P) return {usable:false,reason:"card"};
  if(u.hp<=0||(mb.x[u.id]&&mb.x[u.id].cu.stag>0)) return {usable:false,reason:"unit"};
  const d=die!=null?u.dice[die]:null, refund=d&&d.card?(d.paid||0):0;
  if(pageEmotionReq(P)>(u.emotion||0)) return {usable:false,reason:"emotion"};
  if(mbPageCost(u,P)>u.light+refund) return {usable:false,reason:"light"};
  { const pf=P.fx&&P.fx.find(f=>f.place); if(pf&&mb){ if(mb.place||(mb.placeUsed&&mb.placeUsed[P.id])) return {usable:false,reason:"place"};
      if(pf.place==="garden"&&MB.GARDEN.openNeed&&!mbLive("enemy").every(e=>mbSt(e,"bleed")>0)) return {usable:false,reason:"bleed"}; } }   /* 아공간: 하나만, 접대당 한 번 */
  return {usable:true,reason:null};
}
/* 카드 정보. 사서 책장 id, 적 주사위 카드 id(e1@막.주사위), 또는 적 책장 이름+unitId.
   {id,name,cost(지금 드는 빛),baseCost(적힌 비용, 사서 책장만),emotionReq,usable,reason,dice:[{type,min,max,baseMin,baseMax,rightMin,rightMax,wrongMin,wrongMax,ko}],text,side,...}
   min/max = 이번 막 실제 범위(문제 답 전이면 base). rightMin~Max·wrongMin~Max = 정답/오답일 때 범위(덱 편성 표시용). base = 카드 값 그대로
   사서 범위는 unitId 의 감정·dieMin 반영(없으면 0). 적 부하의 책장은 주사위 −1 이 이미 반영된 값. type 은 무대와 같은 영어, ko 는 한국어 */
function mbCardInfo(cid,uid,die){
  const qs=mb?mbQState():{answered:false,correct:false,isKey:false};
  const P=PAGE_BY[cid];
  if(P){
    const u=mb&&uid?mbUnit(uid):null, X=u&&mb.x[u.id], emo=u?(u.emotion||0):0, dm=X&&X.mods?(X.mods.dieMin||0):0;
    const fit=X?pageFit(P,X.keyId):0, cb=(qs.answered?mbComboBonus():0)+fit;
    const dice=(P.dice||[]).map(d=>{ const r=playerDieRange(d,true,qs.isKey,emo,dm), w=playerDieRange(d,false,qs.isKey,emo,dm), c0=qs.answered?(qs.correct?r:w):[d.min,d.max], cur=imAdd(u,null,P,d,false,c0[0]+cb,c0[1]+cb);
      return {type:MB_TYPE_EN[d.type]||d.type,min:cur[0],max:cur[1],baseMin:d.min,baseMax:d.max,rightMin:r[0]+fit,rightMax:r[1]+fit,wrongMin:w[0]+fit,wrongMax:w[1]+fit,ko:d.type}; });
    const ent=mb&&mb.entrust, ei=ent&&u&&ent.from!==u.id&&!P.entrust?dice.findIndex(d=>d.ko===ent.type):-1; if(ei>=0) dice[ei].plus=ent.n;   /* 찾아갈 수 있는 맡긴 값 */
    const us=u?mbUsable(u,P,die):{usable:null,reason:null};
    return {id:P.id,name:P.name,cost:mbPageCost(u,P),baseCost:P.cost||0,emotionReq:pageEmotionReq(P),usable:us.usable,reason:us.reason,dice,text:P.text||"",side:"ally",emotion:pageEmotionReq(P),unit:u?u.id:null,counter:!!P.counter,gimmick:!!(P.fx||P.power||P.counter||P.entrust),copy:!!P.copyOf,fit:!!fit};
  }
  if(!mb) return null;
  const eu=uid?mbUnit(uid):(String(cid).includes("@")?mbUnit(String(cid).split("@")[0]):null), na=eu?mbGmDice(eu):gmAllDice();
  const edice=ds=>(ds||[]).map(d=>{ const r=guestDieRange(d,true,qs.isKey), w=guestDieRange(d,false,qs.isKey), c0=qs.answered?(qs.correct?r:w):[d.min,d.max], cur=imAdd({side:"enemy"},null,null,d,false,c0[0]+na,c0[1]+na);
    return {type:MB_TYPE_EN[d.type]||d.type,min:cur[0],max:cur[1],baseMin:d.min,baseMax:d.max,rightMin:r[0],rightMax:r[1],wrongMin:w[0],wrongMax:w[1],ko:d.type}; });
  const C=mb.cards[cid];
  if(C) return {id:cid,name:C.name,cost:0,emotionReq:0,usable:null,reason:null,dice:edice(C.dice),text:C.text||(C.big?"이 손님의 큰 일격":""),side:"enemy",big:!!C.big,unit:cid.split("@")[0]};
  const X=uid&&mb.x[uid];
  if(X&&X.S){ const pg=[...X.S.pages,...(X.S.big?[X.S.big]:[])].find(p=>p.name===cid);
    if(pg) return {id:cid,name:pg.name,cost:0,emotionReq:0,usable:null,reason:null,dice:edice(pg.dice),text:pg===X.S.big?"이 손님의 큰 일격":"",side:"enemy",big:pg===X.S.big,unit:uid}; }
  return null;
}
