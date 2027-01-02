/* 개념의 서고 — 상태와 책장 효과 부품(2026-12-25, 화면 없음). data.js·engine.js 다음, battle.js 앞에 싣는다.
   효과 한 종류 = 아래 표의 한 칸. 엔진(resolve.js)·책장 짧은 표시(pageTags)·책장 세기 검수(tools/content/page-power.mjs)·시뮬 AI(tools/sim/ai.js)·데이터 검사(check:content)가
   모두 이 표를 읽으므로, 새 효과는 여기 한 칸만 더하면 된다. (주사위를 안 굴리거나 순서를 바꾸는 반격·맡겨 두기·아공간의 규칙 자체는 표 밖: assign.js·resolve.js·place.js) */
/* ---------- 상태와 책장 필드(2026-11-23 큐 양: 라오루·림버스처럼 숫자놀이만이 아닌 책장) ----------
   상태 u.status=[{id,stacks,pending}]. pending 은 "다음 막부터"(막이 시작할 때 켜지고 그 막이 끝나면 사라짐). now 인 상태(출혈)는 바로 켜지고 남는다.
   책장(사서 COMBAT_PAGES·적 GUEST_COMBAT pages/big) 필드:
     fx:[{on:"use"|"win"|"lose"|"hit", give:상태id, n, to:"foe"|"self"} | {on, light:n}] | {on, nextLight:±n} | {on, draw:n}  — 교환 하나가 끝난 뒤 발동
        use=이 책장 주사위를 굴림 · win/lose=합에서 이김/짐 · hit=상대에게 체력 피해를 줌
     power:{when:"emotion"(n 이상)|"lastFoe"(살아 있는 상대가 하나)|"foeBleed"(상대에게 출혈), n, add}  — 조건이 맞으면 이 책장 주사위 모두 +add
     counter:true  — 반격 책장(사서만): 대상을 정하지 않는다. 이 사서를 일방 공격하는 상대가 있을 때만 맞선다(남은 회피처럼, 회피 주사위면 이기는 동안 계속)
     동료에게 건네는 책장(2026-12-24, 사서만. 동료가 없으면 아무 일도 없다):
     fx {on:"use", pet:n}       — 다음 막부터 n막, 정답 막에 내 책장 끝에 약한 주사위 하나(PET_DIE)
     fx {on:"hit", relay:true}  — 합동 연타: 다음 순서 동료가 같은 적을 치면 내 마지막 공격 주사위(굴린 값 절반, 올림)가 그 책장 끝에 붙는다. 붙은 주사위는 다시 안 넘어감
     fx {on:"use", lend:true}   — 빌려주기: 손패가 가장 적은 동료에게 덮인 사본. 다음 막 문제를 맞히면 그 막 손패로(「id~copy」, data.js), 틀리면 사라짐
     entrust:{cap}              — 맡겨 두기: 대상 없이 제 순서에 첫 주사위를 굴려 값의 절반(올림, 최대 cap)을 맡긴다. 같은 종류 공격 주사위를 먼저 굴리는 동료가 찾아감. 다음 막 끝까지, 한 번에 하나. fx 는 [사용 시] draw 만 */
/* worth = 책장 세기 1중첩 값(2026-12-20 실측: 사서 3명·정답률 70%, 손님마다 1000판, 막마다 걸어 순 체력 차이를 "사서 공격 주사위 하나 +1"과 견줌. 힘 0.98·허약 0.92. 출혈은 bleedWorth)
   sim = 시뮬 AI 가 보는 1중첩 값(체력 점수): foe 상대에게 걸 때, self 나에게 걸 때 */
const MB_STATUS={
  bleed:{name:"출혈",now:true,bad:true,text:"공격 주사위를 굴릴 때마다 그 수만큼 체력을 잃고, 수가 1/3 줄어든다",worth:0.5,sim:{foe:1.5,self:-1.5}},
  para:{name:"마비",bad:true,text:"이번 막, 그 수만큼의 주사위가 최솟값으로 굴러간다",worth:1.5,sim:{foe:2.6,self:-2.6}},
  str:{name:"힘",text:"이번 막, 공격 주사위 값 +",worth:1,sim:{foe:-2,self:2.4}},
  feeble:{name:"허약",bad:true,text:"이번 막, 공격 주사위 값 −",worth:1,sim:{foe:1.7,self:-2}},
  prot:{name:"보호",text:"이번 막, 맞을 때마다 받는 체력 피해 −",worth:1,sim:{foe:-1.6,self:1.6}},
  frag:{name:"무방비",bad:true,text:"이번 막, 맞을 때마다 받는 체력 피해 +",worth:1,sim:{foe:1.9,self:-1.8}},
  haste:{name:"신속",text:"이번 막, 속도 주사위 +",worth:0.6,sim:{foe:-.7,self:.8}},
  bind:{name:"속박",bad:true,text:"이번 막, 속도 주사위 −",worth:0.6,sim:{foe:.7,self:-.7}},
  /* 2026-12-25 작업장: 막이 바뀌어도 남는 상태 넷(now). 쓰임새가 서로 다르다 — 시간이 지나 아픔 · 미리 막음 · 동료가 이어받음 · 모았다 터뜨림 */
  burn:{name:"화상",now:true,bad:true,text:"막이 끝날 때 그 수만큼 체력을 잃고, 수가 절반이 된다. 쓰러뜨리지는 않는다",worth:1.1,sim:{foe:1.5,self:-1.5}},
  barrier:{name:"덮개",now:true,text:"맞을 때 체력 대신 깎이고, 다 깎이면 사라진다",worth:0.8,sim:{foe:-1.1,self:1.2}},
  mark:{name:"표식",now:true,bad:true,text:"이 상대를 노린 다음 공격 주사위 하나의 값 + 그 수. 쓰면 사라진다",worth:0.7,sim:{foe:1.2,self:-1.2}},
  focus:{name:"집중",now:true,text:"2가 되면 다음에 굴리는 책장의 주사위가 모두 최댓값. 쓰면 2 줄어든다",worth:1.4,sim:{foe:-1.6,self:1.8}}
};
const MB_FOCUS=2;   /* 4 → 2 (2027-01-01 큐 양: 값어치가 너무 낮음) */
const MB_STATUS_CAP=10;
function mbSt(u,id){ let n=0; for(const s of (u&&u.status)||[]) if(s.id===id&&!s.pending) n+=s.stacks; return n; }
function mbGive(u,id,n){
  if(!u||u.hp<=0||!MB_STATUS[id]||!(n>0)) return 0; u.status=u.status||[];
  const pending=!MB_STATUS[id].now, e=u.status.find(s=>s.id===id&&!!s.pending===pending);
  if(e) e.stacks=Math.min(MB_STATUS_CAP,e.stacks+n); else u.status.push({id,stacks:Math.min(MB_STATUS_CAP,n),pending});
  return n;
}
/* 막 시작: 지난 막에 켜져 있던 것(출혈 말고)은 끝나고, 기다리던 것이 켜진다 */
function mbStatusStart(u){ const out=[];
  for(const s of u.status||[]){ if(s.pending){ const e=out.find(x=>x.id===s.id); if(e) e.stacks=Math.min(MB_STATUS_CAP,e.stacks+s.stacks); else out.push({id:s.id,stacks:s.stacks,pending:false}); }
    else if(MB_STATUS[s.id]&&MB_STATUS[s.id].now&&s.stacks>0){ const e=out.find(x=>x.id===s.id); if(e) e.stacks+=s.stacks; else out.push({...s}); } }
  u.status=out; if(mb&&mb.x[u.id]) mb.x[u.id].paraLeft=mbSt(u,"para"); }
/* 막 끝: 출혈은 1/3 줄어든다(공격하지 않아도 저절로 아물지 않게, 하지만 끝없이 남지는 않게) */
function mbStatusEnd(u){ for(const s of u.status||[]) if(s.id==="bleed"&&!s.pending) s.stacks=Math.floor(s.stacks*2/3); u.status=(u.status||[]).filter(s=>s.stacks>0); }

/* 막 끝 화상: 수만큼 잃고(최소 1 남김) 절반으로. mbResolveEnd 가 mbStatusEnd 다음에 부른다. 돌려주는 것은 화면에 띄울 [{unit,kind:"burn",hp}] */
function mbBurnTick(){ const out=[]; for(const u of [...mbLive("ally"),...mbLive("enemy")]){ const n=mbSt(u,"burn"); if(!n) continue; const cu=mb.x[u.id].cu, lost=Math.min(n,cu.hp-1); if(lost>0){ cu.hp-=lost; mbSync(u); out.push({unit:u.id,kind:"burn",status:"burn",hp:lost}); }
    for(const s of u.status) if(s.id==="burn") s.stacks=Math.floor(s.stacks/2); u.status=u.status.filter(s=>s.stacks>0); } return out; }
const mbDrop=(u,id,n)=>{ for(const s of u.status||[]) if(s.id===id&&!s.pending) s.stacks-=n==null?s.stacks:n; u.status=(u.status||[]).filter(s=>s.stacks>0); };
/* 덮개: 교환 전에 체력에 얹어 두었다가(open), 끝난 뒤 맞은 피해를 앞에서부터 대신 깎는다(close). 돌려주는 것은 막은 양 */
function mbBarrierOpen(u){ const n=mbSt(u,"barrier"); if(n) mb.x[u.id].cu.hp+=n; return n; }
function mbBarrierClose(u,n,steps,T){ if(!n) return 0; let left=n; const k=T==="P"?"pHp":"gHp";
  for(const st of steps){ for(const e of st.events) if(e.kind==="hit"&&e.target===T&&e.hp>0&&left>0){ const t=Math.min(e.hp,left); e.hp-=t; left-=t; } if(st.snap) st.snap[k]=Math.max(0,st.snap[k]-left); }
  const cu=mb.x[u.id].cu; cu.hp=Math.max(0,cu.hp-left); if(n-left) mbDrop(u,"barrier",n-left); return n-left; }
const mbBad=u=>(u&&u.status||[]).filter(s=>!s.pending&&s.stacks>0&&MB_STATUS[s.id].bad);

/* ---------- 책장 효과 종류. fx 한 줄 f 에 이 이름의 칸이 있으면 그 효과 ----------
   run(C,f)    교환이 끝난 뒤 발동. C={u 낸 쪽, foe 상대, page, steps, R, out 화면에 띄울 것 [{unit,kind,…}]}
   foe:true    적 책장도 쓸 수 있음(없으면 사서만)
   tag(f,on,kw) 손패의 짧은 글. on = "적중 " 같은 앞말, kw(상태 id) = 상태 아이콘
   worth(f,p)  책장 세기 단위(공격 주사위 값 1 = 1). 발동 확률은 밖에서 곱한다
   sim(f,c)    시뮬 AI 가 보는 이득(체력 점수). c={u,foe,X,pv,ally,foeDies,mates 산 동료 수,LIGHT 빛 1,DRAW 책장 1장} */
const FX_ON={ use:{tag:"",p:1}, hit:{tag:"적중 ",p:.6}, win:{tag:"합승 ",p:.5}, lose:{tag:"합패 ",p:.5} };   /* p = 발동 확률 어림 */
const LIGHT_WORTH=2, DRAW_WORTH=1.5;   /* 빛 1 = 비용 1 = 예산 2 · 다음 막 책장 1장 */
/* 출혈 n을 한 번에 줄 때 중첩당 값. 1은 막 끝 ⌊×2/3⌋에 0이 돼 그 막 안에 상대가 공격하지 않으면 사라진다.
   실측 중첩당(막 시작에 건 경우 ~ 막 끝 감소를 먼저 겪은 경우): 1 → 0.33~0, 2 → 0.57~0.44, 3 → 0.68~0.56. 그 가운데 값 */
const bleedWorth=n=>n<=1?.25:n===2?.5:.6;
const PAGE_FX={
  give:{ foe:true,
    run(C,f){ const who=f.to==="self"?C.u:C.foe, pv=C.u.side==="ally"&&mb.x[C.u.id].passive, plus=(pv&&pv.bleedPlus&&f.give==="bleed"&&who!==C.u)?pv.bleedPlus:0, n=mbGive(who,f.give,(f.n||1)+plus); if(n) C.out.push({unit:who.id,kind:"give",status:f.give,n}); },
    tag:(f,on,kw)=>`${on}${kw(f.give)}${f.n||1}${f.to==="self"?"(나)":""}`,
    worth:f=>(f.give==="bleed"?bleedWorth(f.n||1):MB_STATUS[f.give].worth)*(f.n||1),
    sim(f,c){ const self=f.to==="self", S=MB_STATUS[f.give], who=self?c.u:c.foe, room=MB_STATUS_CAP-((who.status||[]).filter(s=>s.id===f.give).reduce((a,s)=>a+s.stacks,0));
      const n=Math.min(room,(f.n||1)+(c.pv&&c.pv.bleedPlus&&f.give==="bleed"&&!self?c.pv.bleedPlus:0)), later=!self&&(c.foeDies||(!S.now&&mb.x[c.foe.id].cu.stag===2));
      return later?0:n*S.sim[self?"self":"foe"]*(self?1:Math.min(1.6,.6+.4*(c.foe.dice||[]).length)); } },
  light:{
    run(C,f){ const u=C.u, b=u.light; u.light=Math.min(u.maxLight,u.light+f.light); if(u.light>b) C.out.push({unit:u.id,kind:"light",n:u.light-b}); },
    tag:(f,on)=>`${on}빛+${f.light}`, worth:f=>f.light*LIGHT_WORTH, sim:(f,c)=>f.light*c.LIGHT },
  nextLight:{   /* 다음 막 빛 ±n (빛 카드 2026-12-05) */
    run(C,f){ mb.x[C.u.id].pendingLight+=f.nextLight; C.out.push({unit:C.u.id,kind:"nextLight",n:f.nextLight}); },
    tag:(f,on)=>`${on}다음 막 빛${f.nextLight>0?"+":"−"}${Math.abs(f.nextLight)}`, worth:f=>f.nextLight*LIGHT_WORTH, sim:(f,c)=>f.nextLight*(c.u.light+COMBAT.lightPerTurn>=c.u.maxLight+1?.3:1)*c.LIGHT },
  draw:{   /* 다음 막 책장 n장 더 */
    run(C,f){ mb.x[C.u.id].pendingDraw+=f.draw; C.out.push({unit:C.u.id,kind:"draw",n:f.draw}); },
    tag:(f,on)=>`${on}책장+${f.draw}`, worth:f=>f.draw*DRAW_WORTH, sim:(f,c)=>f.draw*(c.X.handIds.length>=6?.3:1)*c.DRAW },
  place:{   /* 아공간(place.js). 이미 열려 있으면 아무 일도 없다 */
    run(C,f){ if(mb.place) return; mbPlaceOpen(f.place,C.u,C.page); C.out.push({unit:C.u.id,kind:"place",place:f.place}); },
    tag:()=>"", worth:()=>1, sim:()=>mb.place?0:12 },
  relay:{   /* 합동 연타. 세기: 절반 값 + 덤 주사위 1.5 를, 같은 적·다음 순서일 때(약 0.5) */
    run(C){ mbRelay(C.R,C.u,C.foe,C.page,C.steps,C.out); },
    tag:(f,on)=>`${on}합동 연타`, worth:(f,p)=>{ const d=p.dice[p.dice.length-1]; return ((d.min+d.max)/4+1.5)*.5; }, sim:(f,c)=>c.mates&&!c.foeDies?2:0 },
  lend:{   /* 빌려주기. 세기: 책장 1장 × 정답률 0.7 */
    run(C){ mbLend(C.u,C.page,C.out); },
    tag:()=>"사본 빌려줌", worth:()=>DRAW_WORTH*.7, sim:(f,c)=>c.mates?1.5:0 },
  pet:{   /* 따라다니는 것(2026-12-29 큐 양, docs/design-space.md 연습 ⑲): 다음 막부터 n막. 세기: 막마다 책장 1.3장 × 정답률 0.7 × (약한 주사위 1.5 + 되풀이 1) */
    run(C,f){ const X=mb.x[C.u.id], s=mb.battle.scene, on=X.pet&&s<=X.pet.until; X.pet={born:on?X.pet.born:s,until:s+f.pet}; C.out.push({unit:C.u.id,kind:"pet",n:f.pet}); },
    tag:(f,on)=>`${on}곁눈 ${f.pet}막`, worth:f=>f.pet*2.3, sim:(f,c)=>{ const X=c.X, had=X.pet?Math.max(0,X.pet.until-mb.battle.scene):0; return Math.max(0,f.pet-had)*2.4; } },
  /* 2026-12-25 작업장: 몸을 추스르는 것(heal·calm·cleanse)과 상태를 다루는 것(spread 옮겨 퍼뜨림 · detonate 터뜨림 · shift 떠넘김 · steal 빼앗음) */
  heal:{ foe:true,
    run(C,f){ const cu=mb.x[C.u.id].cu, b=cu.hp; if(b<=0) return; cu.hp=Math.min(C.u.maxHp,cu.hp+f.heal); if(cu.hp>b) C.out.push({unit:C.u.id,kind:"heal",n:cu.hp-b}); },
    tag:(f,on)=>`${on}회복${f.heal}`, worth:f=>f.heal*.8, sim:(f,c)=>Math.min(f.heal,c.u.maxHp-c.u.hp)*.8 },
  calm:{ foe:true,
    run(C,f){ const cu=mb.x[C.u.id].cu, b=cu.st; if(cu.stag>0) return; cu.st=Math.min(C.u.maxStagger,cu.st+f.calm); if(cu.st>b) C.out.push({unit:C.u.id,kind:"calm",n:cu.st-b}); },
    tag:(f,on)=>`${on}흐트러짐 회복${f.calm}`, worth:f=>f.calm*.4, sim:(f,c)=>Math.min(f.calm,c.u.maxStagger-c.u.stagger)*.35 },
  cleanse:{ foe:true,   /* 내게 걸린 나쁜 상태를 n 종류 지움(많이 쌓인 것부터) */
    run(C,f){ for(const s of mbBad(C.u).sort((a,b)=>b.stacks-a.stacks).slice(0,f.cleanse)){ const n=s.stacks; mbDrop(C.u,s.id); C.out.push({unit:C.u.id,kind:"cleanse",status:s.id,n}); } },
    tag:(f,on)=>`${on}정화${f.cleanse}`, worth:f=>.8*f.cleanse, sim:(f,c)=>mbBad(c.u).sort((a,b)=>b.stacks-a.stacks).slice(0,f.cleanse).reduce((t,s)=>t-s.stacks*MB_STATUS[s.id].sim.self,0) },
  shift:{   /* 내 나쁜 상태 하나를 상대에게 */
    run(C,f){ if(C.foe.hp<=0) return; const s=mbBad(C.u).sort((a,b)=>b.stacks-a.stacks)[0]; if(!s) return; const n=s.stacks, id=s.id; mbDrop(C.u,id); const k=mbGive(C.foe,id,n); if(k) C.out.push({unit:C.foe.id,kind:"give",status:id,n:k,from:C.u.id}); },
    tag:(f,on)=>`${on}나쁜 상태 떠넘김`, worth:()=>1.2, sim:(f,c)=>{ const s=mbBad(c.u).sort((a,b)=>b.stacks-a.stacks)[0]; return s&&!c.foeDies?s.stacks*(MB_STATUS[s.id].sim.foe-MB_STATUS[s.id].sim.self):0; } },
  spread:{   /* 상대에게 쌓인 그 상태의 절반(올림)을 다른 적 모두에게도 */
    run(C,f){ const n=Math.ceil(mbSt(C.foe,f.spread)/2); if(!n) return; for(const o of mbLive(C.foe.side)) if(o!==C.foe){ const k=mbGive(o,f.spread,n); if(k) C.out.push({unit:o.id,kind:"give",status:f.spread,n:k,from:C.foe.id}); } },
    tag:(f,on,kw)=>`${on}${kw(f.spread)}퍼짐`, worth:f=>MB_STATUS[f.spread].worth*1.6, sim:(f,c)=>Math.ceil(mbSt(c.foe,f.spread)/2)*MB_STATUS[f.spread].sim.foe*Math.max(0,mbLive("enemy").length-1) },
  detonate:{   /* 상대에게 쌓인 그 상태를 모두 없애고 수 × k 만큼 체력 피해(쓰러뜨릴 수 있음) */
    run(C,f){ const n=mbSt(C.foe,f.detonate), cu=mb.x[C.foe.id].cu; if(!n||cu.hp<=0) return; mbDrop(C.foe,f.detonate); const d=Math.min(cu.hp,Math.round(n*(f.k||2))); cu.hp-=d; C.out.push({unit:C.foe.id,kind:"detonate",status:f.detonate,hp:d}); },
    tag:(f,on,kw)=>`${on}${kw(f.detonate)}터짐 ×${f.k||2}`, worth:f=>(f.k||2)*1.6, sim:(f,c)=>mbSt(c.foe,f.detonate)*((f.k||2)-MB_STATUS[f.detonate].sim.foe) },
  steal:{   /* 상대의 좋은 상태 하나를 내 것으로 */
    run(C,f){ const s=(C.foe.status||[]).filter(s=>!s.pending&&s.stacks>0&&!MB_STATUS[s.id].bad).sort((a,b)=>b.stacks-a.stacks)[0]; if(!s) return; const n=s.stacks, id=s.id; mbDrop(C.foe,id); const k=mbGive(C.u,id,n); if(k) C.out.push({unit:C.u.id,kind:"give",status:id,n:k,from:C.foe.id}); },
    tag:(f,on)=>`${on}좋은 상태 빼앗음`, worth:()=>1.1, sim:(f,c)=>{ const s=(c.foe.status||[]).filter(s=>!s.pending&&!MB_STATUS[s.id].bad).sort((a,b)=>b.stacks-a.stacks)[0]; return s?s.stacks*(MB_STATUS[s.id].sim.self-MB_STATUS[s.id].sim.foe):0; } }
};
const FX_KINDS=Object.keys(PAGE_FX);
/* 교환 하나가 끝난 뒤 이 쪽 책장의 효과. when = {use,hit,win,lose} 참·거짓 */
function mbFireFx(C,when){ const ally=C.u.side==="ally"; for(const f of C.page.fx) if(when[f.on]) for(const k of FX_KINDS) if(f[k]&&(ally||PAGE_FX[k].foe)) PAGE_FX[k].run(C,f); }

/* 펫의 주사위: 불러낸 다음 막부터, 정답 막에만 내 책장 끝에 하나. 체력 피해를 주면 그 책장의 [적중] 상태가 한 번 더(빛·책장은 되풀이하지 않는다: 끝없이 돌지 않게) */
const PET_DIE={type:"관통",min:1,max:2,pet:true};
const mbPetLeft=u=>{ const p=u&&u.side==="ally"&&mb.x[u.id].pet; return p&&u.hp>0?Math.max(0,p.until-mb.battle.scene+(p.born<mb.battle.scene?1:0)):0; };
const mbPetOn=u=>mbPetLeft(u)>0&&mb.x[u.id].pet.born<mb.battle.scene&&!!mbQState().correct;
function mbPetBite(C){ for(const f of C.page.fx||[]) if(f.on==="hit"&&f.give) PAGE_FX.give.run(C,f); }

/* ---------- 조건부 위력 power:{when, n?, add}: 조건이 맞으면 이 책장 주사위 모두 +add. p = 조건이 서는 비율 어림(책장 세기용) ---------- */
const PAGE_POWER={
  emotion:{ on:(w,u)=>(u.emotion||0)>=(w.n||1), p:.5, tag:w=>`감정${w.n} +${w.add}` },
  lastFoe:{ on:(w,u)=>mbLive(u.side==="ally"?"enemy":"ally").length===1, p:.35, tag:w=>`혼자면 +${w.add}` },
  foeBleed:{ on:(w,u,foe)=>!!foe&&mbSt(foe,"bleed")>0, p:.35, tag:w=>`출혈이면 +${w.add}` },
  foeBad:{ on:(w,u,foe)=>mbBad(foe).length>=(w.n||1), p:.4, tag:w=>`나쁜 상태 ${w.n||1}종이면 +${w.add}` },
  hurt:{ on:(w,u)=>u.hp<=u.maxHp*(w.r||.5), p:.35, tag:w=>`내 체력 ${Math.round((w.r||.5)*100)}% 이하면 +${w.add}` },
  combo:{ on:w=>(mb.combo||0)>=(w.n||2), p:.4, tag:w=>`연속 정답 ${w.n||2} +${w.add}` },
  barrier:{ on:(w,u)=>mbSt(u,"barrier")>0, p:.35, tag:w=>`덮개가 있으면 +${w.add}` },
  shots:{ on:(w,u,foe)=>{ const s=foe&&mb.x[foe.id].shots; return !!s&&s.scene===mb.battle.scene&&s.n>=(w.n||1); }, p:.35, tag:w=>`먼저 쓰인 책장 ${w.n||1} +${w.add}` },   /* 이번 막 이 상대에게 먼저 쓰인 책장 수(resolve.js 가 셈) */
  outnumbered:{ on:(w,u)=>mbLive(u.side==="ally"?"enemy":"ally").length>mbLive(u.side).length, p:.3, tag:w=>`수가 밀리면 +${w.add}` }
};
/* ---------- 주사위 하나에 붙는 성질(die.rise·die.carry, 2026-12-25). 같은 책장의 앞 주사위를 이어받는다. steps = 이 교환에서 이미 굴린 단계, w 이긴 쪽 글자, k 내 주사위 칸 ----------
   grow:true  이번 접대에서 이 책장을 이미 쓴 횟수만큼 최솟값 +1(최댓값까지, 2027-01-01 확산 모델). C.X = 굴리는 쪽의 mb.x, 셈은 resolve.js
   pair:{at,add,sub}  앞 주사위가 at 이상 나왔으면 +add, 아니면 −sub(2027-01-01 F1). 앞 주사위를 굴리지 못했으면 그대로
   forge:true 맞선 주사위의 범위를 베껴 1씩 높인다(내 범위보다 낮은 끝은 그대로, 2027-01-01 생성형 AI 보스). C.vs = 맞선 주사위의 범위
   pick:true  두 번(정답 막엔 세 번) 굴려 가장 큰 눈(사서만, 2026-12-31)
   rise:n   이 교환에서 앞서 이긴 주사위마다 +n     carry:true  앞 주사위가 굴린 값이 이 주사위의 최솟값(최댓값은 넘지 않음) */
const DIE_FX={
  rise:{ range(d,lo,hi,steps,w){ const n=d.rise*steps.filter(s=>s.outcome===w).length; return [lo+n,hi+n]; }, tag:d=>`이길수록 +${d.rise}`, worth:(d,i)=>d.rise*i*.5 },
  carry:{ range(d,lo,hi,steps,w,k){ const p=steps.filter(s=>s[k]).pop(); return p?[Math.min(hi,Math.max(lo,p[k].roll)),hi]:[lo,hi]; }, tag:()=>"앞 눈 이어받음", worth:(d,i)=>i?(d.max-d.min)*.25:0 },
  grow:{ range:(d,lo,hi,steps,w,k,C)=>[Math.min(hi,lo+((C.X.worn||{})[C.page&&C.page.id]||0)),hi], tag:()=>"쓸수록 최솟값 +1", worth:()=>1.2 },   /* 세기: 한 접대에 두세 번 쓴다고 봄 */
  pair:{ range(d,lo,hi,steps,w,k){ const p=steps.filter(s=>s[k]).pop(); if(!p) return [lo,hi]; const n=p[k].roll>=d.pair.at?d.pair.add:-(d.pair.sub||0); return [Math.max(1,lo+n),Math.max(1,hi+n)]; }, tag:d=>`앞 눈 ${d.pair.at} 이상이면 +${d.pair.add}`, worth:d=>d.pair.add*.6-(d.pair.sub||0)*.4 },
  forge:{ range:(d,lo,hi,steps,w,k,C)=>C.vs?[Math.max(lo,C.vs[0]+1),Math.max(hi,C.vs[1]+1)]:[lo,hi], tag:()=>"맞선 눈 베끼기 +1", worth:()=>1 },
  pick:{ range:(d,lo,hi)=>[lo,hi], tag:()=>"나은 눈 고르기", worth:d=>(d.max-d.min+1)*.23 }   /* 굴리기는 engine.js o.pPick. 세기: 두 번 중 나은 눈 = 범위/6, 세 번 = 범위/4 */
};
const DIE_KINDS=Object.keys(DIE_FX);
function mbPowerOn(pw,u,foe){ const W=pw&&PAGE_POWER[pw.when]; return !!W&&W.on(pw,u,foe); }

/* 손패의 짧은 글 목록(화면이 · 로 잇는다) */
function pageTags(P,kw){ if(!P) return []; const t=[];
  if(P.boundary) t.push(`경계 : ${P.name}`); { const n=Math.max(0,...(P.dice||[]).map(d=>+d.boom||0)); if(n) t.push("폭주 "+n); } if(P.counter) t.push("반격"); if(P.copyOf) t.push("사본"); if(P.entrust) t.push("맡김 ½");
  for(const k of DIE_KINDS){ const d=(P.dice||[]).find(d=>d[k]); if(d) t.push(DIE_FX[k].tag(d)); }
  if(P.power) t.push(PAGE_POWER[P.power.when].tag(P.power));
  for(const f of P.fx||[]) for(const k of FX_KINDS) if(f[k]){ const s=PAGE_FX[k].tag(f,(FX_ON[f.on]||{tag:""}).tag,kw); if(s) t.push(s); }
  return t; }
/* 덱 필터·검색용 키워드(2026-12-28 큐 양): 상태 이름 + 책장 갈래. 상태는 효과 칸과 카드 글 둘 다에서 찾는다(경계 책장처럼 글에만 있는 것). 새 상태는 저절로 들어간다 */
const PAGE_KEYS={ "회복":P=>(P.fx||[]).some(f=>f.heal), "빛 얻기":P=>(P.fx||[]).some(f=>f.light>0||f.nextLight>0), "정화":P=>(P.fx||[]).some(f=>f.cleanse), "책장 뽑기":P=>(P.fx||[]).some(f=>f.draw>0),
  "반격":P=>!!P.counter, "폭주":P=>(P.dice||[]).some(d=>d.boom), "동료":P=>!!P.entrust||(P.fx||[]).some(f=>f.relay||f.lend), "경계":P=>!!P.boundary };
function pageKeywords(P){ if(!P) return []; const tx=P.text||"";
  return Object.keys(MB_STATUS).filter(id=>{ const nm=MB_STATUS[id].name; return (P.fx||[]).some(f=>FX_KINDS.some(k=>f[k]===id))||(nm.length>1?tx.includes(nm):new RegExp("(^|[\\s.])"+nm+" ?\\d").test(tx)); }).map(id=>MB_STATUS[id].name)
    .concat(Object.keys(PAGE_KEYS).filter(k=>PAGE_KEYS[k](P))); }
/* 카드 글의 키워드 뜻(2026-12-31 큐 양): 글을 [{t, k?}] 조각으로 나눈다. k = {id,name,text} 면 키워드. 전투 책장 상세·장서 목록·정화 결과가 같이 쓴다. 새 상태는 저절로 들어간다 */
const MB_TERMS={cleanse:{name:"정화",text:"내게 걸린 나쁜 상태를 많이 쌓인 것부터 그 수만큼 지운다"}};
for(const id in MB_STATUS) MB_TERMS[id]={name:MB_STATUS[id].name,text:MB_STATUS[id].text.replace(/[+−]$/,"$& 그 수")};
const MB_TERM_RE=new RegExp("("+Object.values(MB_TERMS).map(k=>k.name.length>1?k.name:k.name+"(?= ?\\d)").join("|")+")");   /* 한 글자(힘)는 뒤에 수가 붙을 때만 */
function pageTerms(P){ const tx=(P&&P.text)||""; if(!P||!(P.fx||P.power||P.counter||P.entrust||P.boundary)) return tx?[{t:tx}]:[];   /* 효과 없는 책장의 글은 묘사라 키워드가 아니다 */
  return tx.split(MB_TERM_RE).filter(Boolean).map(t=>{ const id=Object.keys(MB_TERMS).find(i=>MB_TERMS[i].name===t); return id?{t,k:{id,...MB_TERMS[id]}}:{t}; }); }
/* [경계] 책장 글을 둘로(2027-01-01 큐 양): deal = 경계 효과(언제 손패로), realm = 열린 공간의 효과. 전투 중 꾹 누르기엔 deal 만, realm 은 막 아래 이름을 누르면. 글 형식은 pageFxErrors 가 지킨다 */
const MB_BOUND_RE=/^\[경계\] (.+?) \[사용 시\] .+? 연다\((.+?)\)\. (.+)$/;
function pageBound(P){ const m=P&&P.boundary&&MB_BOUND_RE.exec(P.text||""); return m?{name:P.name,deal:m[1],realm:`${m[2]}. ${m[3]}`}:null; }
/* 효과의 세기(발동 확률까지) · 조건부 위력의 세기 — tools/content/page-power.mjs */
const pageFxWorth=P=>(P.fx||[]).reduce((t,f)=>t+FX_KINDS.reduce((s,k)=>s+(f[k]?PAGE_FX[k].worth(f,P):0),0)*FX_ON[f.on].p,0);
const pagePowerWorth=P=>P.power?(P.power.add||0)*(P.dice||[]).length*PAGE_POWER[P.power.when].p:0;
const pageDieWorth=P=>(P.dice||[]).reduce((t,d,i)=>t+DIE_KINDS.reduce((s,k)=>s+(d[k]?DIE_FX[k].worth(d,i):0),0),0);
/* 데이터 검사(check:content): 사서·적 책장 하나의 잘못된 곳 */
function pageFxErrors(P,ally){ const E=[];
  for(const f of P.fx||[]){ const ks=FX_KINDS.filter(k=>f[k]); if(!FX_ON[f.on]) E.push(`fx.on "${f.on}" (${Object.keys(FX_ON).join("|")})`); if(ks.length!==1) E.push(`fx 한 줄엔 효과 하나(${FX_KINDS.join("|")}): ${JSON.stringify(f)}`);
    const odd=Object.keys(f).filter(k=>!["on","n","to","k",...FX_KINDS].includes(k)); if(odd.length) E.push(`fx 모르는 칸 ${odd.join(",")}`);
    for(const k of ["give","spread","detonate"]) if(f[k]&&!MB_STATUS[f[k]]) E.push(`모르는 상태 "${f[k]}"`); if(!ally) ks.filter(k=>!PAGE_FX[k].foe).forEach(k=>E.push(`${k} 는 사서 책장만`)); }
  if(P.boundary&&!pageBound(P)) E.push("경계 책장 글은 \"[경계] 손패로 오는 조건. [사용 시] ○○을 연다(기간). 열린 동안 …\"");
  if(P.power&&!PAGE_POWER[P.power.when]) E.push(`power.when "${P.power.when}" (${Object.keys(PAGE_POWER).join("|")})`);
  return E; }

/* ---------- 동료에게 건네는 책장(2026-12-24) ---------- */
/* me 말고 다음에 움직일 동료와 그가 맞설 적 {u,i,foe}. 합은 적 주사위 차례에 풀릴 수도 있다 */
function mbNextAlly(R,me){
  for(let k=R.k;k<R.acts.length;k++){ const x=R.acts[k], t=x.d.target; if(!t||R.done.has(x.u.id+":"+x.i)) continue;
    const o=mbUnit(t.unit); if(!o||mb.x[x.u.id].cu.stag>0||mb.x[x.u.id].cu.hp<=0) continue;
    let r=null; if(x.u.side==="ally") r={u:x.u,i:x.i,foe:o}; else if(t.die!=null&&mbIsClash(x.u.id,x.i)&&!R.done.has(o.id+":"+t.die)) r={u:o,i:t.die,foe:x.u};
    if(r&&r.u!==me&&mb.x[r.u.id].cu.hp>0&&mb.x[r.u.id].cu.stag===0) return r; }
  return null;
}
/* 합동 연타: 다음 동료가 같은 적을 치면 마지막 공격 주사위의 절반을 그 책장 끝에 붙인다 */
function mbRelay(R,u,foe,page,steps,fxOut){
  if(mb.x[foe.id].cu.hp<=0) return;
  const last=steps.filter(s=>s.pd&&isAttack(s.pd.type)&&s.pIdx<page.dice.length).pop(), nx=last&&mbNextAlly(R,u); if(!nx||nx.foe!==foe) return;
  const n=Math.ceil(last.pd.roll/2); mb.x[nx.u.id].relay[nx.i]={type:last.pd.type,min:n,max:n,relay:u.id};
  fxOut.push({unit:nx.u.id,kind:"relay",type:last.pd.type,n,from:u.id});
}
/* 빌려주기: 손패가 가장 적은 동료에게 덮인 사본 → 다음 막 답에서 펼쳐지거나 사라짐 */
function mbLend(u,page,fxOut){
  const copy=page.id+"~copy", size=o=>mb.x[o.id].handIds.length+mb.x[o.id].lentIn.length;
  const to=mbLive("ally").filter(o=>o!==u).sort((a,b)=>size(a)-size(b)||a.slot-b.slot)[0]; if(!to||!PAGE_BY[copy]) return;
  mb.x[to.id].lentIn.push(copy); fxOut.push({unit:to.id,kind:"lend",n:1,from:u.id});
}
function mbLendOpen(correct){
  mb.partyFx=[];
  for(const u of mbSide("ally")){ const X=mb.x[u.id], L=X.lentIn; X.lentIn=[]; if(!L.length||u.hp<=0) continue;
    if(correct) X.handIds.push(...L); mb.partyFx.push({unit:u.id,kind:correct?"open":"gone",n:L.length}); }
}
/* 맡겨 두기: 공격하지 않고 첫 주사위 값의 절반을 맡긴다. 이미 맡긴 것이 있으면 새것으로 바뀐다 */
function mbEntrust(a,page){
  const B=mb.battle, u=a.u, X=mb.x[u.id], q=mbQState(), d=page.dice[0], fx=[];
  if(mbLive("ally").some(o=>o!==u)){
    const [lo,hi]=playerDieRange(d,q.correct,q.isKey,u.emotion||0,X.mods&&X.mods.dieMin), cb=mbComboBonus()+pageFit(page,X.keyId), roll=randInt(mb.rng,lo+cb,hi+cb), n=Math.min(page.entrust.cap,Math.ceil(roll/2));
    mb.entrust={from:u.id,type:d.type,n,scene:B.scene,die:null}; fx.push({unit:u.id,kind:"entrust",type:d.type,n,roll});
    for(const f of page.fx||[]) if(f.on==="use"&&f.draw){ X.pendingDraw+=f.draw; fx.push({unit:u.id,kind:"draw",n:f.draw}); } }   /* 맡겼을 때만 다음 막 책장 */
  return {kind:"entrust",by:{unit:u.id,die:a.i},speed:a.d.speed,ally:u.id,allyDie:a.i,allyCard:a.d.card,steps:[],fx,giftPings:[],result:{staggered:[],dead:[]}};
}
/* 체력바 칩: 맡긴 값(맡긴 사서)·덮인 사본(받은 사서). status 와 같은 모양 */
function mbMarks(uid){ const out=[], X=mb&&mb.x[uid], e=mb&&mb.entrust; if(!X) return out;
  if(e&&e.from===uid) out.push({id:"entrust",name:`맡긴 ${e.type}`,stacks:e.n,text:"같은 종류 주사위를 먼저 굴리는 동료가 찾아간다"});
  { const u=mbUnit(uid), n=mbPetLeft(u); if(n) out.push({id:"pet",name:"곁눈",stacks:n,text:"정답 막에 내 책장 끝에서 한 번 쪼고, 체력 피해를 주면 그 책장의 적중 효과가 한 번 더"}); }
  if(X.lentIn&&X.lentIn.length) out.push({id:"lent",name:"덮인 사본",stacks:X.lentIn.length,text:"문제를 맞히면 펼쳐지고 틀리면 사라진다"});
  return out; }
