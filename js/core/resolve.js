/* 개념의 서고 — 막 풀기: 속도 순으로 교환을 하나씩(mbResolveBegin → Next → End). battle.js 다음에 싣는다.
   책장 효과는 effects.js 표, 적 기믹은 gimmick.js 표가 맡고 여기서는 부르기만 한다 */
function mbDiceOf(u,i){ if(u.side!=="ally") return mb.x[u.id].diePages[i].dice;
  const ds=PAGE_BY[u.dice[i].card].dice, r=mb.x[u.id].relay[i], pet=mbPetOn(u); return r||pet?[...ds,...(r?[r]:[]),...(pet?[PET_DIE]:[])]:ds; }
/* 막 풀기: 모든 주사위를 속도 순(빠른 것부터)으로. 서로 노린 두 주사위는 합(기존 resolveScene), 아니면 일방 공격.
   한 번에 하나씩: mbResolveBegin() → mbResolveNext(R) (교환 하나를 풀어 상태에 반영하고 그 이벤트를 돌려줌, 끝이면 null) → mbResolveEnd(R).
   mbResolve() 는 이것을 한 번에 다 도는 동기 경로(테스트·즉시 진행).
   교환 이벤트 ev (kind "clash"|"one-sided"):
     a:{unit,die,card,values:[굴린 값…]}  — 먼저 움직인(더 빠른) 주사위
     b:{unit,die,card,values,reused?}|null — 합 상대. 일방 공격이면 null (맞는 쪽은 ev.target)
     reused:true                          — 맞는 쪽이 이 막에 남겨 둔 수비 주사위(b)가 맞선 교환 (kind "clash", steps 의 그쪽 주사위도 reused)
     target: 맞는 유닛 id (합이면 b.unit)
     steps:[{aVal,bVal,winner:"a"|"b"|"tie",dmg:{unit,hp,stagger}|null, …resolveScene 원래 필드(pd,gd,outcome,events,newStag)}]
     result:{staggered:[이번 교환에서 새로 흐트러진 id], dead:[이번 교환에서 쓰러진 id]}
     + 기존 필드 by,speed,ally,allyDie,enemy,enemyDie,allyCard,enemyCard,win("ally"|"enemy"|"tie"|null),snap  */
function mbResolveBegin(){
  const B=mb&&mb.battle; if(!B||B.phase!=="assign") return null;
  B.phase="resolve";
  if(mb.trace) for(const u of mbLive("ally")) for(const d of u.dice) if(d.card){ const c=PAGE_BY[d.card].copyOf||d.card; mb.trace.pages[c]=(mb.trace.pages[c]||0)+1; }   /* 플레이 기록: 쓴 책장 */
  const acts=[];
  for(const u of B.units){ if(u.hp<=0||mb.x[u.id].cu.stag>0) continue; u.dice.forEach((d,i)=>{ if(d.card&&!mbIsCounter(u,i)) acts.push({u,i,d}); }); }
  acts.sort((a,b)=>b.d.speed-a.d.speed||(a.u.side===b.u.side?0:a.u.side==="ally"?-1:1)||a.u.slot-b.u.slot||a.i-b.i);
  for(const u of B.units) mb.x[u.id].heldDice=[];
  /* 타인 점유의 장서복: 한 막에 빛 cost 이상 책장을 uses 번 쓰면 다음 막 책장 +draw */
  for(const u of mbLive("ally")){ const X=mb.x[u.id], hd=X.passive&&X.passive.heavyDraw; if(!hd) continue;
    const n=u.dice.filter(d=>d.card&&PAGE_BY[d.card]&&PAGE_BY[d.card].cost>=hd.cost).length;
    if(n>=hd.uses){ X.pendingDraw+=hd.draw; X.heavyDrew=(X.heavyDrew||0)+1; } }
  /* 반격 책장: 처음부터 "남은 수비 주사위" 자리에 둔다 → 이 사서를 일방 공격하는 교환에만 맞선다 */
  for(const u of mbLive("ally")){ if(mb.x[u.id].cu.stag>0) continue; u.dice.forEach((d,i)=>{ if(d.card&&mbIsCounter(u,i)) mb.x[u.id].heldDice.push({die:i,idx:0,counter:true}); }); }
  return {acts,k:0,done:new Set(),events:[],ended:false};
}
function mbResolveNext(R){
  const B=mb.battle, K=(id,i)=>id+":"+i, done=R.done, events=R.events;
  const snap=()=>Object.fromEntries(B.units.map(u=>[u.id,{hp:u.hp,stagger:u.stagger,staggered:u.staggered}]));
  while(R.k<R.acts.length){
    if(mb.outcome){ R.k=R.acts.length; break; }
    const a=R.acts[R.k++];
    if(done.has(K(a.u.id,a.i))) continue;
    done.add(K(a.u.id,a.i));
    if(a.u.hp<=0||mb.x[a.u.id].cu.stag>0){ const sk={kind:"skip",by:{unit:a.u.id,die:a.i},speed:a.d.speed}; events.push(sk); return sk; }
    if(a.u.side==="ally"&&mbPageOf(a.u,a.i).entrust){ const ev=mbEntrust(a,mbPageOf(a.u,a.i)); events.push(ev); return ev; }
    const t=a.d.target; let tu=t&&mbUnit(t.unit), partner=null;
    if(tu&&tu.hp>0&&t.die!=null&&tu.dice[t.die]&&!done.has(K(tu.id,t.die))&&mbIsClash(a.u.id,a.i)&&mb.x[tu.id].cu.stag===0) partner={u:tu,i:t.die};
    if(!tu||tu.hp<=0){ const pool=mbLive(a.u.side==="ally"?"enemy":"ally"); if(!pool.length) continue; tu=pool[Math.floor(mb.rng()*pool.length)]; partner=null; }
    if(partner) done.add(K(partner.u.id,partner.i));
    /* 남은 수비 주사위: 합 상대가 없는 공격이면, 맞는 쪽이 먼저 끝난 책장에서 남긴 방어(한 번)·회피(깨질 때까지)가 맞선다.
       같은 책장에서 남은 것은 함께 나온다. 공격 주사위가 없는 책장에는 쓰지 않는다(반격 책장의 공격 주사위는 예외) */
    let held=null, heldIdx=null;
    if(!partner&&tu&&tu.hp>0&&mb.x[tu.id].cu.stag===0){ const L=mb.x[tu.id].heldDice||[], hits=mbDiceOf(a.u,a.i).some(d=>isAttack(d.type));
      held=L.find(h=>hits||isAttack(mbDiceOf(tu,h.die)[h.idx].type))||null;
      if(held){ heldIdx=L.filter(h=>h.die===held.die).map(h=>h.idx); partner={u:tu,i:held.die}; } }
    const before=Object.fromEntries(B.units.map(u=>[u.id,{alive:u.hp>0,stag:mb.x[u.id].cu.stag>0}]));
    const ally=a.u.side==="ally"?a.u:tu, enemy=a.u.side==="ally"?tu:a.u;
    const allyDie=a.u.side==="ally"?a.i:(partner?partner.i:null), enemyDie=a.u.side==="enemy"?a.i:(partner?partner.i:null);
    const pDice=allyDie!=null?mbDiceOf(ally,allyDie):null, gDice=enemyDie!=null?mbDiceOf(enemy,enemyDie):null;
    const AX=mb.x[ally.id], EX=mb.x[enemy.id];
    const qc=mbQState();
    const pPage=allyDie!=null?mbPageOf(ally,allyDie):null, gPage=enemyDie!=null?mbPageOf(enemy,enemyDie):null;
    /* 굴림 범위 + 기믹: 힘·허약(공격 주사위), 조건부 위력(power), 마비(이번 막 남은 수만큼 최솟값) */
    const ent=mb.entrust&&mb.entrust.from!==ally.id?mb.entrust:null;   /* 찾아갈 수 있는 맡긴 값 */
    const fresh=u=>!(held&&tu===u), foc={}; for(const [u,pg] of [[ally,pPage],[enemy,gPage]]) foc[u.id]=!!pg&&(fresh(u)?mbSt(u,"focus")>=MB_FOCUS:!!held.focus);   /* 집중이 찬 쪽: 새로 내는 책장의 주사위가 모두 최댓값(그 책장에서 남은 수비 주사위도) */
    let numb=null;   /* 마비로 최솟값이 된 주사위: 최댓값을 굴린 게 아니니 폭주하지 않는다 */
    /* 베낄 주사위의 범위: 바탕 + 적 기믹 + 힘·허약(굴리기 전이라 표식·마비처럼 쓰면 사라지는 것은 안 봄) */
    const vsRange=(foe,v,base)=>{ let [lo,hi]=base(v); const n=mbGmDice(foe)+(isAttack(v.type)?mbSt(foe,"str")-mbSt(foe,"feeble"):0); lo=Math.max(1,lo+n); return [lo,Math.max(lo,hi+n)]; };
    const aim={};   /* 표식을 쓴 주사위(유닛마다 하나) */
    const wrap=(u,page,foe,base,vsBase)=>(d,steps,vs)=>{ if(d.relay) return [d.min,d.max];   /* 넘겨받은 주사위: 정해진 값 그대로 */
      let [lo,hi]=base(d); const X=mb.x[u.id];
      if(ent&&u===ally&&d.type===ent.type&&(!ent.die||ent.die===d)){ ent.die=d; lo+=ent.n; hi+=ent.n; }   /* 같은 주사위가 비겨서 다시 굴려도 그대로 */
      if(u.side==="ally"){ const cb=mbComboBonus(); lo+=cb; hi+=cb; }   /* 연속 정답 콤보 */
      { const na=mbGmDice(u); if(na){ lo+=na; hi+=na; } }   /* 적 기믹(gimmick.js) */
      if(isAttack(d.type)){ const k=mbSt(u,"str")-mbSt(u,"feeble"); if(k){ lo=Math.max(1,lo+k); hi=Math.max(lo,hi+k); } }
      if(page&&page.power&&mbPowerOn(page.power,u,foe)){ lo+=page.power.add||0; hi+=page.power.add||0; }
      if(u.side==="ally"&&X.passive){ const k=mbPassiveAdd(u,X.passive,page,foe,d); if(k){ lo+=k; hi+=k; } }   /* 장서복 효과 (2026-12-09) */
      if(u.side==="ally"&&!d.pet){ const k=pageFit(page,X.keyId); lo+=k; hi+=k; }   /* 적합(data.js) */
      if(u.side==="ally"&&X.passive&&X.passive.boomMin&&(d.boom||(mb.place&&mb.place.kind==="chance"))) lo=Math.min(hi,lo+X.passive.boomMin);   /* 표본 추출의 장서복: 폭주 주사위 범위를 좁혀 더 자주 터지게 */
      [lo,hi]=imAdd(u,foe,page,d,!!(pDice&&gDice),lo,hi);   /* 각인 */
      for(const k of DIE_KINDS) if(d[k]) [lo,hi]=DIE_FX[k].range(d,lo,hi,steps,u===ally?"P":"G",u===ally?"pd":"gd",{X,page,vs:d.forge&&vs?vsRange(foe,vs,vsBase):null});   /* 앞 주사위를 이어받는 주사위 */
      if(isAttack(d.type)&&(!aim[u.id]||aim[u.id]===d)){ const m=mbSt(foe,"mark"); if(m){ aim[u.id]=d; lo+=m; hi+=m; } }
      if(foc[u.id]) lo=hi;
      if((X.paraLeft||0)>0){ X.paraLeft--; hi=lo; if(u===ally) numb=d; }
      return [lo,hi]; };
    /* 흐트러짐 배율은 1:1 과 같다: 정답이면 사서→적 흐트러짐 피해만 ×correctStagger(핵심 ×keyCorrectStagger), 적→사서 는 ×1 (resolveScene 기본값) */
    const pBase=d=>playerDieRange(d,qc.correct,qc.isKey,ally.emotion||0,AX.mods&&AX.mods.dieMin), gBase=d=>guestDieRange(d,qc.correct,qc.isKey);
    const coverA=mbBarrierOpen(ally), coverE=mbBarrierOpen(enemy);   /* 덮개 */
    const steps=resolveScene({P:AX.cu,G:EX.cu,pDice,gDice,correct:qc.correct,isKey:qc.isKey,emotion:ally.emotion||0,rng:mb.rng,mods:AX.mods,
      pTaken:qc.correct?null:MB.WRONG,pHeld:held&&tu===ally?heldIdx:null,gHeld:held&&tu===enemy?heldIdx:null,
      pRangeFn:wrap(ally,pPage,enemy,pBase,gBase),
      gRangeFn:wrap(enemy,gPage,ally,gBase,pBase),
      pFlat:mbSt(ally,"frag")-mbSt(ally,"prot"), gFlat:mbSt(enemy,"frag")-mbSt(enemy,"prot"), gCut:mbCutAt(enemy),
      pPick:d=>d.pick?(qc.correct?2:1):0,
      pBoom:d=>d.relay||d===numb?0:Math.max(+d.boom||0,mb.place&&mb.place.kind==="chance"?MB.CHANCE.boom:0)});
    /* 기믹 발동: 출혈(굴린 공격 주사위 수만큼) → 책장 효과(fx). 결과는 res.fx=[{unit,kind:"bleed",hp}|{unit,kind:"give",status,n}|{unit,kind:"light",n}] */
    const fxOut=[];
    for(const [u,n,T] of [[ally,coverA,"P"],[enemy,coverE,"G"]]){ const k=mbBarrierClose(u,n,steps,T); if(k) fxOut.push({unit:u.id,kind:"cover",status:"barrier",n:k}); }
    for(const [u,foe] of [[ally,enemy],[enemy,ally]]){ if(aim[u.id]){ const n=mbSt(foe,"mark"); mbDrop(foe,"mark"); fxOut.push({unit:foe.id,kind:"marked",status:"mark",n}); } if(foc[u.id]&&fresh(u)){ mbDrop(u,"focus",MB_FOCUS); fxOut.push({unit:u.id,kind:"focused",status:"focus",n:MB_FOCUS}); } }
    if(ent&&ent.die){ mb.entrust=null; fxOut.push({unit:ally.id,kind:"claim",type:ent.type,n:ent.n,from:ent.from}); }
    { const nb=steps.reduce((t,st)=>t+(st.pd&&st.pd.booms?st.pd.booms.length:0),0); if(nb){ mb.boomAct=(mb.boomAct||0)+nb; fxOut.push({unit:ally.id,kind:"boom",n:nb});
        const pv=mb.x[ally.id].passive; if(pv&&pv.boomLight&&mb.x[ally.id].boomLit!==B.scene){ mb.x[ally.id].boomLit=B.scene; mb.x[ally.id].pendingLight+=pv.boomLight; fxOut.push({unit:ally.id,kind:"nextLight",n:pv.boomLight}); } } }   /* 폭주 · 표본 추출의 장서복 */
    for(const [u,key] of [[ally,"pd"],[enemy,"gd"]]){ const n=steps.filter(st=>st[key]&&isAttack(st[key].type)).length, cu=mb.x[u.id].cu; let lost=0;
      for(let k=0;k<n&&cu.hp>0;k++){ const e=(u.status||[]).find(x=>x.id==="bleed"&&!x.pending); if(!e||e.stacks<=0) break;
        const b=e.stacks; cu.hp=Math.max(0,cu.hp-b); lost+=b; e.stacks-=Math.ceil(b/3); }
      u.status=(u.status||[]).filter(x=>x.stacks>0); if(lost) fxOut.push({unit:u.id,kind:"bleed",hp:lost}); }
    { const clashNow=!!(pDice&&gDice), wins=steps.filter(st=>st.outcome==="P").length, loss=steps.filter(st=>st.outcome==="G").length;
      const winSide=clashNow?(wins>loss?"ally":loss>wins?"enemy":"tie"):null;
      for(const [u,foe,page,key,tgt,side] of [[ally,enemy,pPage,"pd","G","ally"],[enemy,ally,gPage,"gd","P","enemy"]]){ const kept=side==="ally"?steps.keptP:steps.keptG;
        if(!page||!page.fx||u.hp<=0) continue;
        /* [사용 시] 는 책장을 낸 첫 교환에서만: 남겨 둔 수비 주사위가 맞선 교환(held)에선 또 발동하지 않는다 (2026-12-09, 다시 숨 고르기 드로우 불어남) */
        const reusedHere=!!held&&(side==="ally"?tu===ally:tu===enemy);
        const used=!reusedHere&&(steps.some(st=>st[key])||kept.length>0), hit=steps.some(st=>st.events.some(e=>e.target===tgt&&e.kind==="hit"&&e.hp>0));
        mbFireFx({u,foe,page,steps,R,out:fxOut},{use:used,hit,win:winSide===side,lose:!!winSide&&winSide!==side&&winSide!=="tie"});
        if(side==="ally"&&!reusedHere&&steps.some(st=>st.pd&&pDice[st.pIdx]&&pDice[st.pIdx].pet&&st.events.some(e=>e.target==="G"&&e.kind==="hit"&&e.hp>0))) mbPetBite({u,foe,page,steps,R,out:fxOut}); }
      gmHook("exchange",{enemy,ally,page:pPage,winSide,out:fxOut});   /* 적 기믹(gimmick.js) */
      if(mb.place&&mb.place.kind==="garden") mbGardenHits(steps,ally,enemy,pPage,gPage,fxOut);
      /* 장서복 효과: 방어로 합 승리 → 다음 막 힘 / 합 패배 → 다음 막 힘 */
      { const pv=mb.x[ally.id].passive;
        if(pv&&ally.hp>0&&clashNow){
          if(pv.guardWinStr&&winSide==="ally"&&steps.some(st=>st.outcome==="P"&&st.pd&&st.pd.type==="방어")){ const n=mbGive(ally,"str",pv.guardWinStr); if(n) fxOut.push({unit:ally.id,kind:"give",status:"str",n}); }
          if(pv.loseStr&&winSide==="enemy"){ const n=mbGive(ally,"str",pv.loseStr); if(n) fxOut.push({unit:ally.id,kind:"give",status:"str",n}); }
        } } }
    /* 남은 수비 주사위 갱신: 이번에 쓴 것은 빼고(안 깨진 회피는 제자리에), 새로 남은 것은 뒤에 더한다. wait = 이번에 새로 남은 것(화면 표시) */
    const wait=[];
    for(const [u,die,kept] of [[ally,allyDie,steps.keptP],[enemy,enemyDie,steps.keptG]]){ if(die==null) continue; const X=mb.x[u.id], L=X.heldDice||[], old=L.find(e=>e.die===die), at=L.findIndex(e=>e.die===die);
      const now=kept.map(idx=>({die,idx,...(old&&old.counter?{counter:true}:{}),...(foc[u.id]?{focus:true}:{})})), rest=L.filter(e=>e.die!==die);
      rest.splice(at<0?rest.length:at,0,...now); X.heldDice=rest;
      if(fresh(u)&&kept.length){ const D=u===ally?pDice:gDice; wait.push({unit:u.id,types:[...new Set(kept.map(k=>D[k].type))]}); } }
    mbPaceHold(enemy);
    /* 기프트(사서 쪽만): 합 승패·적중·피격·흐트러뜨림·처치 */
    const giftPings=[];
    { const hpTo=t=>steps.some(st=>st.events.some(e=>e.kind==="hit"&&e.target===t&&e.hp>0)), w=steps.filter(st=>st.outcome==="P").length, l=steps.filter(st=>st.outcome==="G").length;
      const fire=on=>mbGiftFire(ally,on,enemy,giftPings);
      if(pDice&&gDice){ if(w>l) fire("win"); else if(l>w) fire("lose"); }
      if(hpTo("G")) fire("hit"); if(hpTo("P")) fire("hurt");
      if(!before[enemy.id].stag&&EX.cu.stag>0) fire("break");
      if(before[enemy.id].alive&&EX.cu.hp<=0) fire("kill"); }
    { const hpTo=t=>steps.some(st=>st.events.some(e=>e.kind==="hit"&&e.target===t&&e.hp>0)), w=steps.filter(st=>st.outcome==="P").length, l=steps.filter(st=>st.outcome==="G").length, clash=!!(pDice&&gDice);
      imExchange(ally,enemy,{clash,acted:!!pDice,win:clash&&w>l,lose:clash&&l>w,guard:clash&&w>l&&steps.some(st=>st.outcome==="P"&&st.pd&&st.pd.type==="방어"),hit:hpTo("G"),hurt:hpTo("P"),kill:before[enemy.id].alive&&EX.cu.hp<=0},fxOut); }   /* 각인 */
    for(const [u,foe,pg] of [[ally,enemy,pPage],[enemy,ally,gPage]]) if(pg&&fresh(u)&&(steps.length||steps.keptP.length||steps.keptG.length)){ const s=mb.x[foe.id].shots; mb.x[foe.id].shots={scene:B.scene,n:(s&&s.scene===B.scene?s.n:0)+1}; const w=mb.x[u.id].worn=mb.x[u.id].worn||{}; w[pg.id]=(w[pg.id]||0)+1; }   /* 견본: 이번 막 이 상대에게 쓰인 책장 수 · worn = 이 접대에서 그 책장을 쓴 횟수(grow) */
    mbSync(ally); mbSync(enemy); mbSpawnFall();
    const clash=!!(pDice&&gDice);
    const res={kind:clash?"clash":"one-sided",by:{unit:a.u.id,die:a.i},speed:a.d.speed,ally:ally.id,allyDie,enemy:enemy.id,enemyDie,
      allyCard:allyDie!=null?ally.dice[allyDie].card:null,enemyCard:enemyDie!=null?enemy.dice[enemyDie].card:null,
      win:clash?(w=>w>0?"ally":w<0?"enemy":"tie")(steps.reduce((n,s)=>n+(s.outcome==="P"?1:s.outcome==="G"?-1:0),0)):null,
      steps,snap:snap()};
    if(held) res.reused=true;   /* 남아 있던 수비 주사위가 맞선 교환 (b 가 그 주사위) */
    if(held&&held.counter) res.counter=true;   /* 반격 책장이 맞선 교환 */
    res.fx=fxOut; res.giftPings=giftPings; if(wait.length) res.wait=wait;
    /* 카메라·연출용 a/b 모양 */
    const aAlly=a.u.side==="ally", aKey=aAlly?"pd":"gd", bKey=aAlly?"gd":"pd", sideOf=w=>w==="P"?(aAlly?"a":"b"):w==="G"?(aAlly?"b":"a"):"tie";
    const vals=k=>steps.map(s=>s[k]&&s[k].roll).filter(v=>v!=null);
    const look=u=>u.side==="enemy"?{side:"enemy",body:u.body,form:u.form,leader:!!u.leader}:{side:"ally"};
    res.a={unit:a.u.id,die:a.i,card:a.d.card,values:vals(aKey),...look(a.u)};
    res.b=clash?{unit:partner.u.id,die:partner.i,card:partner.u.dice[partner.i].card,values:vals(bKey),...look(partner.u),...(held?{reused:true}:{})}:null;
    res.target=tu.id;
    /* 흐트러진 적을 상대로 방어·회피만 남은 교환: 합도 피해도 없어 연출할 게 없다 → idle(화면은 연출 없이 넘김, 책장 효과는 위에서 이미 적용).
       2026-11-25 큐 양: 막 진행 중 이런 교환이 시간을 잡아먹지 않게. 상대 없이 낸 방어·회피(모두 남음)도 같다 */
    res.idle=!clash&&(!steps.length||!!before[tu.id]&&before[tu.id].stag)&&steps.every(st=>!st.events.length&&!(st.pd&&isAttack(st.pd.type))&&!(st.gd&&isAttack(st.gd.type)));
    steps.forEach(s=>{ s.aVal=s[aKey]?s[aKey].roll:null; s.bVal=s[bKey]?s[bKey].roll:null; s.winner=sideOf(s.outcome);
      let dmg=null; for(const e of s.events){ if(e.kind!=="hit"&&e.kind!=="stag") continue; const uid=e.target==="P"?ally.id:enemy.id; dmg=dmg||{unit:uid,hp:0,stagger:0}; if(dmg.unit===uid){ dmg.hp+=e.hp||0; dmg.stagger+=e.st||0; } }
      s.dmg=dmg; });
    /* 합 연출용 단계 필드: aDie/bDie {type,min,max(이번에 적용된 범위),value,idx,reused, rolls(다시 굴린 주사위의 눈 전부), booms(폭주로 더 굴린 눈들)}, aResult/bResult, blocked(방어로 줄어든 체력 피해, 배율 반영), recovered(회피 성공 시 회복한 흐트러짐) */
    { const mulP=1+((AX.mods&&AX.mods.dmgPct)||0), mulG=(!qc.correct&&MB.WRONG&&MB.WRONG.hp)||1;
      const tierHp=(cu,type)=>TIER[(cu.resist&&cu.resist.hp&&cu.resist.hp[type])||"보통"];
      const dmgOf=(k,type,v)=>{ const def=k==="pd"?EX.cu:AX.cu, rh=tierHp(def,type); return v>0&&rh>0?Math.max(1,Math.floor(v*rh*(k==="pd"?mulP:mulG))):0; };
      const dieOf=(s,k)=>{ const d=s[k]; if(!d) return null; const r=k==="pd"?s.pRange:s.gRange; return {type:d.type,min:r?r[0]:d.roll,max:r?r[1]:d.roll,value:d.roll,idx:k==="pd"?s.pIdx:s.gIdx,reused:!!d.reused,retry:!!s.retry,...(d.rolls?{rolls:d.rolls}:{}),...(d.booms?{booms:d.booms}:{}),...(k==="pd"&&pDice&&pDice[s.pIdx]&&pDice[s.pIdx].relay?{relay:pDice[s.pIdx].relay}:{}),...(k==="pd"&&pDice&&pDice[s.pIdx]&&pDice[s.pIdx].pet?{pet:true}:{})}; };   /* retry: 비겨서 다시 굴린 줄 */
      steps.forEach(s=>{
        const res={pd:"none",gd:"none"}; let blocked=0, recovered=0;
        const pd=s.pd, gd=s.gd;
        if(pd&&gd){
          const pa=isAttack(pd.type), ga=isAttack(gd.type);
          if(s.outcome==="tie"){ res.pd=res.gd="draw"; }
          else if(s.outcome==="P"||s.outcome==="G"){
            const wk=s.outcome==="P"?"pd":"gd", lk=wk==="pd"?"gd":"pd", w=s[wk], l=s[lk];
            res[wk]=(!isAttack(w.type)&&isAttack(l.type))?(w.type==="방어"?"block":"evade"):"win"; res[lk]="lose"; }
          /* 방어 주사위가 공격을 상대: 이기거나 비기면 공격 값 전부, 지면 방어 값만큼 줄어든 체력 피해 */
          if(pa!==ga){ const ak=pa?"pd":"gd", dk=pa?"gd":"pd", A=s[ak], D=s[dk];
            if(D.type==="방어"){ blocked=A.roll>D.roll?dmgOf(ak,A.type,A.roll)-dmgOf(ak,A.type,A.roll-D.roll):dmgOf(ak,A.type,A.roll); }
            else if(D.type==="회피"&&res[dk]==="evade"){ for(const e of s.events) if(e.kind==="recover") recovered+=e.st||0; } }
        } else if(pd||gd){ const k=pd?"pd":"gd"; res[k]=(s.outcome==="P"||s.outcome==="G")?"win":"none"; res[k==="pd"?"gd":"pd"]=null; }
        s.aDie=dieOf(s,aKey); s.bDie=dieOf(s,bKey); s.aResult=res[aKey]; s.bResult=res[bKey]; s.blocked=blocked; s.recovered=recovered;
      }); }
    { const hit=new Set(), aSide=a.u.id, other=tu.id;
      steps.forEach(s=>{ const ex={}; ex[ally.id]="idle"; ex[enemy.id]="idle";
        if(s.outcome==="P") ex[ally.id]="win"; else if(s.outcome==="G") ex[enemy.id]="win";
        if(s.dmg){ ex[s.dmg.unit]="hurt"; hit.add(s.dmg.unit); }
        s.newStag.forEach(w=>{ ex[w==="P"?ally.id:enemy.id]="shock"; });
        s.expr=ex; });
      for(const u of [ally,enemy]){ if(u.staggered) u.expr="shock"; else if(hit.has(u.id)) u.expr="hurt";
        else u.expr=(clash&&((res.win==="ally"&&u===ally)||(res.win==="enemy"&&u===enemy)))||(!clash&&u.id===aSide&&steps.some(s=>s.dmg))?"win":"idle"; }
      res.a.expr=mbUnit(aSide).expr; if(res.b) res.b.expr=mbUnit(res.b.unit).expr;
      res.expr={[ally.id]:ally.expr,[enemy.id]:enemy.expr}; }
    res.result={staggered:B.units.filter(u=>!before[u.id].stag&&mb.x[u.id].cu.stag>0).map(u=>u.id),dead:B.units.filter(u=>before[u.id].alive&&u.hp<=0).map(u=>u.id)};
    steps.forEach(s=>s.newStag.forEach(w=>mb.log.push(`${(w==="P"?ally:enemy).name}이(가) 흐트러졌다!`)));
    /* 감정 코인(라오루식): 합 한 줄마다 승패, 교환마다 체력 피해 주고받기, 쓰러짐 */
    { if(clash) for(const st of steps){ if(st.outcome==="P"){ mbCoin(ally,1,true); mbCoin(enemy,1,false); } else if(st.outcome==="G"){ mbCoin(enemy,1,true); mbCoin(ally,1,false); } }
      const hpTo=t=>steps.some(st=>st.events.some(e=>e.kind==="hit"&&e.target===t&&e.hp>0));
      if(hpTo("G")){ mbCoin(ally,1,true); mbCoin(enemy,1,false); } if(hpTo("P")){ mbCoin(enemy,1,true); mbCoin(ally,1,false); }
      for(const id of res.result.dead){ const d=mbUnit(id), killer=d===ally?enemy:ally; mbCoin(killer,1,true); for(const m of mbLive(d.side)) mbCoin(m,1,false); } }
    events.push(res);
    if(clash) mbEmit("onClash",res);
    if(!mbLive("enemy").length) mb.outcome="win"; else if(!mbLive("ally").length) mb.outcome="lose";
    return res;
  }
  return null;
}
function mbResolveEnd(R){
  if(R.ended) return R.events; R.ended=true;
  const B=mb.battle, events=R.events;
  for(const u of B.units) mb.x[u.id].heldDice=[];   /* 남은 수비 주사위는 그 막에서만 */
  for(const u of mbSide("ally")){ const X=mb.x[u.id]; u.dice.forEach(d=>{ if(d.card){ if(mbBoundUnused(PAGE_BY[d.card])) X.handIds.push(d.card);   /* 제 차례 전에 흐트러져 못 연 [경계] 책장은 손패로 돌아온다(2026-12-28) */
      else if(!(PAGE_BY[d.card]&&(PAGE_BY[d.card].boundary||PAGE_BY[d.card].copyOf))) X.discardIds.push(d.card); if(d.card==="breathe") X.breathe++; } });
    X.handIds=X.handIds.filter(c=>!(PAGE_BY[c]&&PAGE_BY[c].copyOf)); }   /* 빌린 사본은 그 막뿐 */
  if(mb.entrust&&B.scene>mb.entrust.scene) mb.entrust=null;   /* 다음 막까지 안 찾아간 값은 사라진다 */
  if(mb.place&&mb.place.kind==="garden"&&!mb.outcome)mbGardenToll();
  for(const u of B.units) mbStatusEnd(u);
  mbRulesEnd();   /* 기믹 부품(gimmick.js): 막 끝 효과·소환 */
  if(!mb.outcome) (mb.gmEvents=mb.gmEvents||[]).unshift(...mbBurnTick());   /* 화상 */
  if(!mb.outcome) mbEmoLevel();   /* 감정 단계는 막 끝에 오른다(라오루식) */
  mb.events=events;
  if(!mb.outcome) mbPaceDrain(); else mb.pace.last=null;
  mbEmit("onSceneEnd",{scene:B.scene,events,pace:mb.pace.last});
  if(mb.outcome){ B.phase="end"; mbFinish(); }
  return events;
}
function mbResolve(){
  const R=mbResolveBegin(); if(!R) return null;
  while(mbResolveNext(R));
  return mbResolveEnd(R);
}
