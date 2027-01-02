/* 시뮬 AI「똑똑이」(2026-12-23): 책장 효과·상태·기믹·장서복까지 셈해 한 막을 둔다. balance.mjs 가 화면에 끼워 넣는 일반 <script>(js/core 전역을 그대로 씀).
   고르는 법: (사서 주사위 × 손패 × 적 주사위/몸)마다 "이 교환이 얼마나 이득인가"를 체력 1점 단위로 셈하고, 가장 이득인 것부터 하나씩 둔다.
     이득 = 준 피해(남은 체력까지만, 처치 덤) + 흐트러짐 − 받는 피해 + 합으로 막아 준 피해 + 책장 효과 − 빛 값
   교환 결과는 진짜 엔진 resolveScene 을 ROLLS 번 굴린 평균(같은 주사위 짝은 기억해 두고 다시 안 굴림)이라, 규칙이 바뀌면 저절로 따라간다.
   옛 AI(피해량만 보는 것)는 AI=basic. 새 효과·기믹을 엔진에 넣으면: 주사위 값·피해를 바꾸는 것은 대개 여기 고칠 게 없고,
   새 상태·새 fx 종류의 값은 효과 표(js/core/effects.js 의 sim)에 함께 적혀 있어 여기 고칠 게 없다. */
const SimAI=(()=>{
  const ROLLS=48, memo=new Map();
  const LIGHT=1.5, DRAW=1.1, COST=.55, ST=.55, KILL=5;
  let seed=1; const rng=()=>{ seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
  const cnt=u=>(u.dice||[]).length;

  /* 이번 막 이 쪽 주사위의 실제 범위(mbResolveNext 의 wrap 과 같은 순서) */
  function rangeOf(u,page,foe,d,card,clash){
    const X=mb.x[u.id], q=mbQState(); let lo,hi;
    if(u.side==="ally"){ [lo,hi]=playerDieRange(d,q.correct,q.isKey,u.emotion||0,X.mods&&X.mods.dieMin); const cb=mbComboBonus()+(d.pet?0:pageFit(page,X.keyId)); lo+=cb; hi+=cb; }
    else { [lo,hi]=guestDieRange(d,q.correct,q.isKey); let na=mbGmDice(u);
      na+=gmGuess(u,card);   /* 이 책장을 노리면 켜질 기믹(통째로 외우기) */
      lo+=na; hi+=na; }
    if(isAttack(d.type)){ const k=mbSt(u,"str")-mbSt(u,"feeble"); if(k){ lo=Math.max(1,lo+k); hi=Math.max(lo,hi+k); } }
    if(page&&page.power&&mbPowerOn(page.power,u,foe)){ lo+=page.power.add||0; hi+=page.power.add||0; }
    if(u.side==="ally"&&X.passive){ const pv=X.passive; if(pv.guardAdd&&(d.type==="방어"||(page&&page.counter))){ lo+=pv.guardAdd; hi+=pv.guardAdd; }
      if(pv.exclusiveAdd&&pv.page&&page&&page.id===pv.page&&isAttack(d.type)){ lo+=pv.exclusiveAdd; hi+=pv.exclusiveAdd; }
      if(pv.boomMin&&d.boom) lo=Math.min(hi,lo+pv.boomMin); }
    { const e=mb.entrust; if(e&&u.side==="ally"&&e.from!==u.id&&page&&page.dice&&page.dice.find(x=>x.type===e.type)===d){ lo+=e.n; hi+=e.n; } }   /* 찾아갈 맡긴 값 */
    return imAdd(u,foe,page,d,clash,lo,hi); }

  /* 교환 하나의 평균 결과: dh/ds 적이 받는 체력·흐트러짐, th/ts 사서가 받는 것, win/lose 합 결과, hit/hurt 체력 피해를 준·받은 비율 */
  function exch(ally,aPage,enemy,ePage,card){
    const AX=mb.x[ally.id], EX=mb.x[enemy.id], q=mbQState();
    const pd=aPage?aPage.dice.map(d=>({type:d.type,pick:!!d.pick,boom:Math.max(+d.boom||0,mb.place&&mb.place.kind==="chance"?MB.CHANCE.boom:0),r:rangeOf(ally,aPage,enemy,d,null,!!ePage)})):null;
    const gd=ePage?ePage.dice.map(d=>({type:d.type,r:rangeOf(enemy,ePage,ally,d,card,!!aPage)})):null;
    if(pd) pd.forEach((x,i)=>{ const d=aPage.dice[i], n=d.grow&&AX.worn?AX.worn[aPage.id]||0:0, v=d.forge&&gd&&gd[i]; if(n) x.r=[Math.min(x.r[1],x.r[0]+n),x.r[1]]; if(v) x.r=[Math.max(x.r[0],v.r[0]+1),Math.max(x.r[1],v.r[1]+1)]; if(d.pair&&i) x.r=x.r.map(k=>k+1); });   /* 쓸수록·베끼기·앞 눈 조건은 어림 */
    const pf=mbSt(ally,"frag")-mbSt(ally,"prot"), gf=mbSt(enemy,"frag")-mbSt(enemy,"prot"), cut=mbCutAt(enemy), es=EX.cu.stag>0, as=AX.cu.stag>0;
    const D=L=>L?L.map(d=>d.type[0]+d.type[1]+d.r[0]+"-"+d.r[1]+(d.boom?"b"+d.boom:"")+(d.pick?"p":"")).join(","):"_", m=AX.mods||{};
    const R=u=>u._rk||(u._rk=ATK_TYPES.map(t=>u.resist.hp[t]+u.resist.st[t]).join(""));
    const key=D(pd)+"|"+D(gd)+"|"+(q.correct?1:0)+(q.isKey?1:0)+(es?1:0)+(as?1:0)+"|"+pf+","+gf+","+cut+"|"+(m.dmgPct||0)+","+(m.staggerPct||0)+"|"+R(AX.cu)+R(EX.cu);
    let o=memo.get(key); if(o) return o;
    seed=7; o={dh:0,ds:0,th:0,ts:0,win:0,lose:0,hit:0,hurt:0,n:0};
    for(let k=0;k<ROLLS;k++){
      const P=mkUnit(9999,9999,AX.cu.resist), G=mkUnit(9999,9999,EX.cu.resist); if(es) G.stag=1; if(as) P.stag=1;
      const st=resolveScene({P,G,pDice:pd,gDice:gd,correct:q.correct,isKey:q.isKey,emotion:0,rng,mods:m,pTaken:q.correct?null:MB.WRONG,pRangeFn:d=>d.r,gRangeFn:d=>d.r,pFlat:pf,gFlat:gf,gCut:cut,pPick:d=>d.pick?(q.correct?2:1):0,pBoom:d=>d.boom});
      const dh=9999-P.hp; o.th+=dh; o.dh+=9999-G.hp; o.ts+=9999-P.st; o.ds+=9999-G.st; if(9999-G.hp>0) o.hit++; if(dh>0) o.hurt++;
      if(pd&&gd){ const w=st.filter(s=>s.outcome==="P").length, l=st.filter(s=>s.outcome==="G").length; if(w>l) o.win++; else if(w+l) o.lose++; o.n+=w+l; } }
    for(const k in o) o[k]/=ROLLS;
    if(memo.size>4e5) memo.clear(); memo.set(key,o); return o; }

  /* 책장 효과의 값. side "ally" 면 사서 책장(클수록 사서에게 좋음), "enemy" 면 적 책장(사서에게 나쁜 만큼 빼려고 양수) */
  function fxValue(u,foe,page,E,side,foeDies){
    if(!page||!page.fx) return 0; let v=0; const X=mb.x[u.id], pv=side==="ally"&&X.passive;
    const P={use:1,hit:side==="ally"?E.hit:E.hurt,win:side==="ally"?E.win:E.lose,lose:side==="ally"?E.lose:E.win};
    const c={u,foe,X,pv,foeDies,LIGHT,DRAW,mates:side==="ally"?mb.battle.units.filter(o=>o.side==="ally"&&o!==u&&o.hp>0).length:0};
    for(const f of page.fx){ const p=P[f.on]||0; if(p) for(const k of FX_KINDS) if(f[k]&&(side==="ally"||PAGE_FX[k].foe)) v+=p*PAGE_FX[k].sim(f,c); }   /* 값은 효과 표(js/core/effects.js) */
    return v; }

  function act(){
    const B=mb.battle, live=B.units.filter(u=>u.side==="enemy"&&u.hp>0), plan={}; for(const e of live) plan[e.id]={hp:0,st:0};
    const freeDie=(u,i)=>!u.dice[i].card, danger=u=>1+.9*(1-u.hp/u.maxHp);
    const vHp=(e,dh)=>{ const left=Math.max(0,mb.x[e.id].cu.hp-plan[e.id].hp); if(left<=0) return -1; const g=Math.min(dh,left); return g*(1+.35*(1-left/e.maxHp))+(dh>=left?KILL+2*cnt(e):0)+(e.leader?0:.1*g); };
    const vSt=(e,ds)=>{ const c=mb.x[e.id].cu; if(c.stag>0) return 0; const left=c.st-plan[e.id].st; if(left<=0) return 0; const g=Math.min(ds,left); return g*ST+(ds>=left?4+2*cnt(e):0); };
    const edPage=(e,k)=>mbPageOf(e,k);
    const incoming=(e,k)=>{ const d=e.dice[k], v=d.target&&mbUnit(d.target.unit); if(!v||v.side!=="ally"||v.hp<=0) return 0; const pg=edPage(e,k); if(!pg) return 0; const E=exch(v,null,e,pg); return E.th*danger(v)+E.ts*ST+fxValue(e,v,pg,E,"enemy",false)+(E.th>=v.hp?8:0); };
    for(let guard=0;guard<16;guard++){
      let best=null; const inc={};
      for(const u of B.units){ if(u.side!=="ally"||u.hp<=0||mb.x[u.id].cu.stag>0) continue;
        const idx=u.dice.map((d,i)=>i).filter(i=>freeDie(u,i)); if(!idx.length) continue;
        const hand=[...new Set(mb.x[u.id].handIds)].map(c=>PAGE_BY[c]).filter(P=>P&&mbUsable(u,P).usable); if(!hand.length) continue;
        const nCards=mb.x[u.id].handIds.length, seen=new Set();
        for(const i of idx){ const sp=u.dice[i].speed, k0=sp+":"+live.map(e=>e.dice.map(d=>d.target&&d.target.unit===u.id&&d.target.die===i?1:0).join("")).join(); if(seen.has(k0)) continue; seen.add(k0);
          const T=[]; for(const e of live){ let pull=false;
              e.dice.forEach((d,k)=>{ if(mb.x[e.id].cu.stag>0||mbIsClash(e.id,k)) return; const mine=d.target&&d.target.unit===u.id&&d.target.die===i; if(sp>d.speed) pull=true; if(mine||sp>d.speed) T.push({e,k}); });
              if(!pull) T.push({e,k:null}); }
          for(const P of hand){ const base=-(P.cost||0)*COST-(nCards<=idx.length?0:.2*(P.cost||0));
            if(P.counter){ let v=0; for(const e of live) e.dice.forEach((d,k)=>{ if(d.target&&d.target.unit===u.id&&!mbIsClash(e.id,k)){ const pg=edPage(e,k); if(!pg) return; const E=exch(u,P,e,pg,P.id), x=incoming(e,k)-E.th*danger(u)+E.dh+E.ds*ST+fxValue(u,e,P,E,"ally",false); v=Math.max(v,x*.75); } }); v+=base; if(!best||v>best.v) best={v,u,i,P,t:{unit:live[0].id,die:null}}; continue; }
            if(P.entrust){ const L=B.units.filter(o=>o.side==="ally"&&o!==u&&o.hp>0&&[...mb.x[o.id].handIds,...o.dice.map(d=>d.card)].some(c=>c&&PAGE_BY[c]&&PAGE_BY[c].dice.some(d=>d.type===P.dice[0].type)));   /* 맡겨 두기: 찾아갈 동료가 있고 지금 맡긴 것이 없을 때만 */
              const v=L.length&&!mb.entrust&&!B.units.some(o=>o.dice.some(d=>d.card===P.id))?base+P.entrust.cap*.75*1.2+1:-9; if(!best||v>best.v) best={v,u,i,P,t:{unit:live[0].id,die:null}}; continue; }
            for(const t of T){ const pg=t.k!=null?edPage(t.e,t.k):null, E=exch(u,P,t.e,pg,P.id), hpv=vHp(t.e,E.dh); let v=base;
              v+=hpv<0?-3:hpv; v+=vSt(t.e,E.ds)-E.th*danger(u)-E.ts*ST; v+=fxValue(u,t.e,P,E,"ally",E.dh>=mb.x[t.e.id].cu.hp-plan[t.e.id].hp);
              if(pg){ const ik=t.e.id+t.k; if(inc[ik]==null) inc[ik]=incoming(t.e,t.k); v+=inc[ik]-fxValue(t.e,u,pg,E,"enemy",false); v+=.35*(E.win-E.lose); }
              const bl=mbSt(u,"bleed"); if(bl) v-=Math.min(u.hp,bl)*P.dice.filter(d=>isAttack(d.type)).length*.6;
              const pv=mb.x[u.id].passive; if(pv&&pv.focusAdd&&B.units.some(o=>o.side==="ally"&&o!==u&&o.dice.some(d=>d.card&&d.target&&d.target.unit===t.e.id))) v+=pv.focusAdd;
              if(B.units.some(o=>o.side==="ally"&&o!==u&&o.dice.some(d=>d.card&&d.target&&d.target.unit===t.e.id&&d.speed>sp&&(PAGE_BY[d.card].fx||[]).some(f=>f.relay)))) v+=3;   /* 합동 연타를 이어받을 자리 */
              if(!best||v>best.v) best={v,u,i,P,t:{unit:t.e.id,die:t.k},E}; } } } }
      if(!best||best.v<-1.5) break;
      const r=mbAssign(best.u.id,best.i,best.P.id,best.t); if(!r.ok) throw new Error("시뮬 AI 배치 실패: "+r.reason+" "+best.P.id);
      if(best.E&&best.t.unit){ plan[best.t.unit].hp+=best.E.dh; plan[best.t.unit].st+=best.E.ds; }
    } }
  return {act,memo};
})();
window.SimAI=SimAI;
