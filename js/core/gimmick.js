/* 개념의 서고 — 적 기믹 부품 (2026-12-23, 화면 없음). 새 손님 기믹을 코드 없이 데이터로 조립한다.
   손님 파일에 gimmick:{ rules:[ {id, name, key?, when, do, answer?, once?} … ] }
     key    그 적 하나만(없으면 적 모두). when 조건(GM_WHEN 의 이름:값, 여러 개면 모두 서야 함). do 효과(GM_DO, 여러 개 가능)
     answer 없으면 기본 규칙: 그 막 문제를 맞히면 풀림(손님 난이도 2↑는 좁은 조건이 서 있으면 안 풀림, 3은 오답이면 주사위 +1 더 — mbGmAdd 와 같음)
            "any" = 답과 상관없음 · "wrong" = 틀린 막에만
     once   접대 동안 적마다 한 번(소환은 늘 한 번)
   예) 체력 절반에서 둘로 갈라짐:   {id:"split",name:"갈라짐",key:"x-lead",when:{hpBelow:.5},do:{spawn:{n:2,hp:.3,name:"갈라진 조각",model:"slime_pink"}},answer:"any"}
       몰아치면 웅크림:             {id:"curl",name:"웅크림",when:{focus:3},do:{give:{st:"prot",n:2}}}
       빛을 아끼면 빼앗음:          {id:"thief",name:"빛 도둑",key:"x-thief",when:{light:3},do:{light:1}}
   화면 칩·쪽지 글(조건/효과/정답이면/오답이면/지금)은 아래 표에서 저절로 만들어진다. 주사위 효과는 그 막 동안, 나머지 효과는 막 끝에.
   없는 종류가 필요하면 GM_WHEN·GM_DO 에 한 줄 더한다(검사·시험이 그 줄까지 저절로 돌린다: tests/gimmick.test.mjs). */
const gmFoes=u=>mbLive("ally"), gmDiceOn=u=>mbLive("ally").flatMap(a=>(a.dice||[]).filter(d=>d.card&&d.target&&d.target.unit===u.id));
const gmPct=x=>Math.round(x*100)+"%";

/* 기믹 단계(2026-12-19 큐 양 — 정답으로 기믹이 다 무력화되면 곤란): 손님 weakness 로 나눈다.
   1 쉬움 = 정답이면 풀림 · 2 보통 = 정답이어도 좁아진 조건(narrow)에선 그대로 켜짐 · 3 어려움 = 2 + 오답이면 +1 더(헷갈림 회복 1.5배).
   좁아진 조건: 밤 = 깊은 밤(every×2 막마다) · 합동 = 셋 이상 · 도주 = 체력 at/2 이하 · 헷갈림 = 짝이 체력 절반 이하 */
function mbGmTier(){ const w=(mb&&mb.guest&&mb.guest.weakness)||1; return w>=3?3:w>=2?2:1; }
/* 기믹 주사위 더하기: cond 기본 조건 · narrow 좁아진 조건 · needWrong 오답이어야 켜짐(밤) */
function mbGmAdd(cond,narrow,add,needWrong){
  if(!cond) return 0; const q=mb.battle.question||{}, ans=!!q.answered, ok=ans&&!!q.correct, t=mbGmTier();
  if(ok) return t>=2&&narrow?add:0;
  if(needWrong&&!ans) return 0;
  return add+(t>=3&&ans?1:0);
}
/* 이름 있는 기믹 종류(guest.gimmick.<이름>={…수치}). 한 종류 = 아래 한 칸. 엔진·화면 칩·시뮬 AI·검사는 표만 돈다.
   dice(u,g)    그 적 주사위 최솟값·최댓값에 더할 값(mbGmDice)        cut(u,g)      값이 이 이하인 공격은 체력 피해 0(mbCutAt)
   scene(g)     막이 열릴 때 · answer(g,맞음) 답한 뒤 · exchange(g,{enemy,ally,page,winSide,out}) 교환이 끝난 뒤
   said(g)      답한 뒤 로그 한 줄(없으면 "")                       guess(u,g,card,am) 시뮬 AI: 이 책장이 노리면 켜질 덤
   chip(u,g,S)  화면 칩·쪽지. S={add 칩 더하기, st 상태, up, R 정답·오답 칸, DICE, q, ans, ok, t} (gmChipKit)
   keys(g)      관련된 적 key(없는 key 검사)                        all:true      적 하나가 아니라 막 전체에 걸림(살았는지·누구인지 안 봄)
   새 기믹은 먼저 rules 로 조립해 보고, 접대 내내 남는 값이나 교환 순간이 필요할 때만 여기 한 칸을 더한다. */
const gmAdd1=g=>g.add||1;
const gmTargets=x=>new Set((x.dice||[]).map(d=>d&&d.target&&d.target.unit).filter(Boolean));
/* 합동 조건만(답과 상관없이): 살아 있고 흐트러지지 않은 다른 적 중 이번 막에 나와 같은 사서를 노리는 수(0이면 합동 아님) */
function mbJointPal(u){
  const mine=gmTargets(u); if(!mine.size) return 0;
  return mb.battle.units.filter(o=>o!==u&&o.side==="enemy"&&o.hp>0&&mb.x[o.id]&&mb.x[o.id].cu.stag===0&&[...gmTargets(o)].some(t=>mine.has(t))).length;
}
const gmMemoKnown=()=>(mb.memo||{})[mb.battle.scene-1]||[];
function mbMemoHit(u){ const known=gmMemoKnown(); return known.length>0&&gmDiceOn(u).some(d=>known.includes(d.card)); }
const GM_KINDS={
  /* 밤 막(docs/gimmicks.md 4-J, 2026-12-09 절도죄 착수·기수): night={every:2, add:1}. every 번째 막마다 밤(battle.night=true, 상태판 "N막 · 밤").
     밤인 막에 그 막 문제를 틀리면 적 주사위 +add(야간엔 착수가 앞당겨짐) */
  night:{ all:true,
    scene(g){ mb.battle.night=mb.battle.scene%(g.every||2)===0; },
    dice(u,g){ const B=mb.battle; return mbGmAdd(!!B.night,!!B.night&&B.scene%((g.every||2)*2)===0,gmAdd1(g),true); },
    said:g=>GM_KINDS.night.dice(null,g)?"막은 밤 — 손님 주사위가 커진다.":"",
    chip(u,g,S){ const B=mb.battle, a=gmAdd1(g), ev=g.every||2, deep=!!B.night&&B.scene%(ev*2)===0, next=B.scene+(ev-B.scene%ev);
      S.add("night","밤",S.up(a),S.st(!!B.night,!!B.night,deep),`${ev}막마다 밤이 오고, 밤에 오답일 때`,`모든 적의 ${S.DICE(a)}`,...S.R(`${ev*2}막마다 오는 깊은 밤에만 발동`,a),B.night?(deep?"깊은 밤":"밤"):`낮 · 다음 밤은 ${next}막`); } },
  /* 합동(docs/gimmicks.md 8절, 2026-12-11 특수절도 합동절도): joint={add:1}. 살아 있고 흐트러지지 않은 적 둘 이상이 이번 막에 같은 사서를 노리면
     그 적들 주사위 +add(가까이서 기다린 공범). 파훼: 정답 · 한쪽을 쓰러뜨리거나 흐트러뜨림 · 빠른 주사위로 적 주사위를 끌어와 대상을 갈라놓기 */
  joint:{
    dice(u,g){ const n=mbJointPal(u); return mbGmAdd(n>=1,n>=2,gmAdd1(g),false); },
    said:g=>mbLive("enemy").some(u=>gmKindDice("joint",u))?"막 — 같은 사서를 노린 공범들이 합동한다.":"",
    chip(u,g,S){ const a=gmAdd1(g), n=mbJointPal(u), mine=gmTargets(u);
      const both=mbSide("ally").filter(x=>mine.has(x.id)).map(x=>({x,k:1+mbLive("enemy").filter(o=>o!==u&&mb.x[o.id].cu.stag===0&&gmTargets(o).has(x.id)).length})).filter(o=>o.k>1);
      S.add("joint","합동",S.up(a),S.st(n>=1,n>=1,n>=2),"적 둘 이상이 같은 사서를 노릴 때",`함께 노린 적들의 ${S.DICE(a)}`,...S.R("적 셋 이상이 같은 사서를 노릴 때만 발동",a),both.length?both.map(o=>`${o.x.name} ← 적 ${o.k}명`).join(" · "):"이 적과 같은 사서를 노리는 적 없음"); } },
  /* 체포 면탈(docs/gimmicks.md 8절, 2026-12-16 준강도): flee={key, at:체력 비율, add}. 체력이 at 이하면 붙잡히지 않으려 폭행한다(절도가 준강도로) — 주사위 +add.
     파훼: 정답(신병 확보) · 절반 근처에서 한 막에 몰아쳐 쓰러뜨림 · 그 막엔 방어·회피로 받기 */
  flee:{ keys:g=>[g.key],
    dice(u,g){ const at=g.at||0.5; return mbGmAdd(u.hp<=u.maxHp*at,u.hp<=u.maxHp*at/2,gmAdd1(g),false); },
    said(g){ const f=mbLive("enemy").find(u=>gmKindDice("flee",u)); return f?`막 — ${f.name}이(가) 붙잡히지 않으려 폭행한다(준강도).`:""; },
    chip(u,g,S){ const a=gmAdd1(g), at=g.at||0.5, c=u.hp<=u.maxHp*at;
      S.add("flee","도주",S.up(a),S.st(c,c,u.hp<=u.maxHp*at/2),`이 적의 체력이 ${Math.floor(u.maxHp*at)} 이하일 때`,`이 적의 ${S.DICE(a)}`,...S.R(`체력 ${Math.floor(u.maxHp*at/2)} 이하일 때만 발동`,a),`체력 ${u.hp}/${u.maxHp}`); } },
  /* 데이터 굶주림(docs/gimmicks.md 8절, 2026-12-21 머신러닝 vs 딥러닝): hunger={key, per, max}. 오답마다 그 적이 데이터를 먹고 주사위 +per 씩 쌓인다
     (최대 max 겹, 접대 끝까지 mb.hunger). 그 적이 낸 문제를 맞히면 한 겹 덜어 낸다. 파훼: 정답(특히 그 적의 문제) · 먼저 쓰러뜨림 · 흐트러뜨려 주사위를 멈춤 */
  hunger:{ keys:g=>[g.key],
    dice:(u,g)=>(mb.hunger||0)*(g.per||1),
    answer(g,correct){ const lead=mbLive("enemy").find(u=>u.key===g.key); if(!lead) return;
      const from=mbUnit(mb.battle.question.fromUnit), n0=mb.hunger||0;
      if(!correct) mb.hunger=Math.min(g.max||2,n0+1); else if(from&&from.key===g.key) mb.hunger=Math.max(0,n0-1);
      if(mb.hunger!==n0) mb.log.push(correct?`${lead.name}이(가) 먹은 데이터 한 겹을 덜어 냈다.`:`${lead.name}이(가) 틀린 답을 데이터로 삼킨다.`); },
    chip(u,g,S){ const per=g.per||1, n=mb.hunger||0;
      S.add("hunger","데이터 굶주림",n*per,n>0?"on":"idle",`오답을 낼 때마다 한 겹씩 쌓임(최대 ${g.max||2}겹)`,`한 겹마다 이 적의 ${S.DICE(per)}`,"이 적이 낸 문제였다면 한 겹 줄어듦","",n?`${n}겹 · 주사위 +${n*per}`:"쌓인 것 없음"); } },
  /* 약한 신호 자르기(docs/gimmicks.md 8절, 2026-12-23 신경망 기초): cut={key, at}. 활성화 함수(ReLU)는 약한 신호를 0으로 — 그 적에게 들어온 공격 값(막히면 남은 값)이
     at 이하면 체력 피해 0(흐트러짐 피해는 들어감). 파훼: 큰 주사위 · 정답(문이 열림) · 흐트러뜨리기(흐트러진 동안은 다 통함) */
  cut:{ keys:g=>[g.key],
    cut:(u,g)=>mbGmAdd(true,false,g.at||3,false),
    chip(u,g,S){ const n=g.at||3;
      S.add("cut","약한 신호 자르기",0,S.st(true,true,false),`이 적에게 값 ${n} 이하로 들어온 공격(막히면 남은 값)`,"체력 피해 0 · 흐트러짐 피해는 그대로","이번 막은 풀림","",mb.x[u.id].cu.stag>0?"흐트러져서 모든 공격이 통함":S.ok?"모든 공격이 통함":`${n+1} 이상이거나 흐트러지면 통함`); } },
  /* 통째로 외우기(docs/gimmicks.md 8절, 2026-12-22 데이터와 학습): memo={key, add}. 훈련 데이터만 외운 적 — 지난 막에 맞선 책장으로 이번 막에도 노리면 주사위 +add.
     외운 것은 한 막만 간다(mb.memo[막]=책장 id 목록). 파훼: 책장 바꿔 내기 · 정답 · 다른 적을 먼저 노리기 */
  memo:{ keys:g=>[g.key],
    dice:(u,g)=>mbGmAdd(mbMemoHit(u),false,gmAdd1(g),false),
    exchange(g,x){ if(!x.page||x.enemy.key!==g.key) return; const m=mb.memo=mb.memo||{}, L=m[mb.battle.scene]=m[mb.battle.scene]||[]; if(!L.includes(x.page.id)) L.push(x.page.id); },
    guess:(u,g,card)=>card&&!mbMemoHit(u)&&gmMemoKnown().includes(card)?mbGmAdd(true,false,gmAdd1(g),false):0,
    chip(u,g,S){ const a=gmAdd1(g), c=mbMemoHit(u), known=gmMemoKnown().map(id=>(PAGE_BY[id]||{}).name).filter(Boolean);
      S.add("memo","통째로 외우기",S.up(a),S.st(c,c,false),"지난 막에 이 적과 맞붙은 책장으로 또 노릴 때",`이 적의 ${S.DICE(a)}`,"이번 막은 풀림","",known.length?"외운 책장: "+known.join(", "):"외운 책장 없음"); } },
  /* 간식(docs/gimmicks.md 8절, 2026-12-22 지도·비지도·강화학습): treat={key, add, light}. 막마다 그 적과의 승부가 난 첫 합에 간식이 걸린다. 사서가 이기면 그 사서 다음 막 빛 +light,
     적이 이기면 다음 막 그 적 주사위 +add(정답이면 풀림). 파훼: 첫 합을 이기는 책장을 빠른 주사위에 · 정답 · 먼저 쓰러뜨리기 */
  treat:{ keys:g=>[g.key],
    dice:(u,g)=>mbGmAdd(mb.treatOn===mb.battle.scene,false,gmAdd1(g),false),
    exchange(g,{enemy,ally,winSide,out}){ const sc=mb.battle.scene; if(enemy.key!==g.key||mb.treatAct===sc||(winSide!=="ally"&&winSide!=="enemy")) return;
      mb.treatAct=sc;
      if(winSide==="ally"){ if(ally.hp>0){ mb.x[ally.id].pendingLight+=g.light||1; out.push({unit:ally.id,kind:"nextLight",n:g.light||1}); mb.log.push(`${ally.name}이(가) 간식을 먼저 챙겼다. 다음 막 빛 +${g.light||1}.`); } }
      else if(enemy.hp>0){ mb.treatOn=sc+1; mb.log.push(`${enemy.name}이(가) 간식을 받아먹었다.`); } },
    chip(u,g,S){ const a=gmAdd1(g), c=mb.treatOn===mb.battle.scene;
      S.add("treat","간식",S.up(a),S.st(c,c,false),"막마다 이 적과 승부가 난 첫 합",`사서가 이기면 다음 막 빛 +${g.light||1} · 이 적이 이기면 다음 막 이 적의 ${S.DICE(a)}`,"이 적이 받은 주사위 보상은 이번 막 풀림","",c?"지난 막에 이 적이 간식을 받음":"이 적이 받은 간식 없음"); } },
  /* 헷갈림 쌍(docs/gimmicks.md 4-F, 2026-12-06): confuse={pair:[적 key 둘], heal:최대 체력 비율}. 쌍 한쪽이 낸 문제를 틀리면 살아 있는 다른 쪽이 체력을 회복한다.
     결과는 battle.question.heal={unit,hp}(화면이 머리 위에 띄움) */
  confuse:{ keys:g=>g.pair,
    answer(g,correct){ const B=mb.battle, t=mbGmTier(); if(correct&&t<2) return;
      const from=mbUnit(B.question.fromUnit); if(!from||!g.pair.includes(from.key)) return;
      const other=B.units.find(u=>u.side==="enemy"&&u.hp>0&&u.key!==from.key&&g.pair.includes(u.key)); if(!other) return;
      if(correct&&other.hp>other.maxHp*0.5) return;   /* 단계 2↑ 정답: 짝이 절반 아래일 때만 */
      const cu=mb.x[other.id].cu, b=cu.hp, r=(g.heal||0.15)*(!correct&&t>=3?1.5:1); cu.hp=Math.min(other.maxHp,cu.hp+Math.max(1,Math.round(other.maxHp*r))); mbSync(other);
      if(cu.hp>b){ B.question.heal={unit:other.id,hp:cu.hp-b}; mb.log.push(`${other.name}이(가) 헷갈림을 틈타 체력 ${cu.hp-b}을 되찾았다.`); } },
    chip(u,g,S){ const q=S.q, from=mbUnit(q.fromUnit), c=!!(from&&g.pair.includes(from.key)), healed=!!(q.heal&&q.heal.unit===u.id), h=Math.round((g.heal||0.15)*100);
      const josa=(w,a,b)=>w+((w.charCodeAt(w.length-1)-0xac00)%28?a:b), pal=mb.battle.units.find(x=>x.side==="enemy"&&x!==u&&g.pair.includes(x.key)), pn=pal?pal.name:"짝";
      S.add("confuse","헷갈림",0,healed?"on":S.st(c,false,false),`${josa(pn,"과","와")} 짝 · 둘 중 하나가 낸 문제를 틀릴 때`,`문제를 내지 않은 쪽이 체력 ${h}% 회복`,S.t>=2?"회복할 쪽의 체력이 절반 이하면 그대로 회복":"회복 없음",S.t>=3?`체력 ${Math.round(h*1.5)}% 회복으로 커짐`:"",
        healed?`체력 ${q.heal.hp} 회복함`:pal&&!(pal.hp>0)?"짝이 쓰러져 발동 안 함":c?`이번 문제는 ${josa(from.name,"이","가")} 냄`:"이번 문제는 짝이 아닌 적이 냄"); } }
};
/* 이 손님이 쓰는 종류 [[칸, 수치]] */
const gmKinds=()=>{ const G=mb&&mb.guest&&mb.guest.gimmick; return G?Object.keys(GM_KINDS).filter(k=>G[k]).map(k=>[GM_KINDS[k],G[k]]):[]; };
/* 이 적에게 걸리나: key 있는 종류는 그 적만 */
const gmHits=(K,g,u)=>!!u&&u.side==="enemy"&&(K.all||(u.hp>0&&!!mb.x[u.id]&&(!K.keys||K.keys(g).includes(u.key))));
const gmSum=(u,f)=>mb&&mb.battle?gmKinds().reduce((t,[K,g])=>t+(K[f]&&gmHits(K,g,u)?K[f](u,g):0),0):0;
const gmKindDice=(k,u)=>gmHits(GM_KINDS[k],mb.guest.gimmick[k],u)?GM_KINDS[k].dice(u,mb.guest.gimmick[k]):0;
const mbCutAt=u=>gmSum(u,"cut");
/* 어느 적인지 모를 때(1:1 카드 정보)는 막 전체에 걸린 것만 */
const gmAllDice=()=>gmSum({side:"enemy",hp:0},"dice");
const gmGuess=(u,card)=>gmKinds().reduce((t,[K,g])=>t+(K.guess&&gmHits(K,g,u)?K.guess(u,g,card):0),0);
/* 엔진이 부르는 순간 셋: "scene" 막 열림 · "answer" 답한 뒤(로그까지) · "exchange" 교환 뒤 */
function gmHook(at,x){
  if(at==="scene") mb.battle.night=false; if(at==="answer") mb.battle.question.heal=null;
  for(const [K,g] of gmKinds()) if(K[at]) K[at](g,x);
  if(at==="answer") for(const [K,g] of gmKinds()){ const s=K.said&&K.said(g); if(s) mb.log.push(mb.battle.scene+s); }
}
/* 적 기믹 표시(2026-12-16 큐 양: "적 기믹이 있는지도 모르겠다"): 그 적에게 걸린 손님 기믹과 지금 상태. 화면이 체력바 칩·주사위 표시로 그린다.
   state: on = 지금 발동(주사위 +add, 헷갈림은 이번 막 회복함) · wait = 조건이 섰고 이 막 답을 기다림(오답이면 on) · off = 이 막 정답으로 풀림 · idle = 조건 안 섬 */
function gmChipKit(out){
  const q=mb.battle.question||{}, ans=!!q.answered, ok=ans&&!!q.correct, t=mbGmTier();
  return {q,ans,ok,t,
    /* 단계 2↑: 정답이어도 좁아진 조건(nar)이 서면 켜짐. 단계 3: 오답이면 +1 더 */
    st:(cond,live,nar)=>!cond?"idle":ok?(t>=2&&nar?"on":"off"):!ans?"wait":live?"on":"idle", up:a=>a+(t>=3&&ans&&!ok?1:0),
    R:(nar,a)=>[t>=2?nar:"이번 막은 풀림",t>=3?`주사위 +${a+1}로 커짐`:""], DICE:a=>`주사위 최솟값·최댓값 +${a}`,
    /* 쪽지 표(2026-12-24 큐 양: 더 자세히): rows = [칸 이름, 글]. text = 한 줄 요약(읽기 도구용) */
    add:(id,name,n,state,cond,eff,right,wrong,now)=>out.push({id,name,add:n,state,text:cond+" · "+eff,
      rows:[["조건",cond],["효과",eff],["정답이면",right],...(wrong?[["오답이면",wrong]]:[]),["지금",now]]})};
}
function mbGimmicks(uid){
  const u=mbUnit(uid); if(!u||!mb.guest.gimmick||u.side!=="enemy"||!(u.hp>0)||!mb.x[u.id]) return [];
  const out=[], S=gmChipKit(out); for(const [K,g] of gmKinds()) if(gmHits(K,g,u)) K.chip(u,g,S);
  gmRuleChips(u,S.add); return out;
}

/* ---------- 데이터로 조립하는 기믹(rules). 위 머리말 설명 ---------- */
/* 조건: on(적, 값) 지금 섰나 · deep(값) 좁은 조건의 값(없으면 좁은 조건 없음) · tx(값) 글 · now(적, 값) 지금 상태 글 */
const GM_WHEN={
  every:  { on:(u,n)=>mb.battle.scene%n===0, deep:n=>n*2, tx:n=>`${n}막마다`, now:(u,n)=>{ const s=mb.battle.scene; return s%n===0?"이번 막":`다음은 ${s+n-s%n}막`; } },
  hpBelow:{ on:(u,r)=>u.hp<=u.maxHp*r, deep:r=>r/2, tx:r=>`이 적의 체력이 ${gmPct(r)} 이하일 때`, now:u=>`체력 ${u.hp}/${u.maxHp}` },
  hpAbove:{ on:(u,r)=>u.hp>=u.maxHp*r, tx:r=>`이 적의 체력이 ${gmPct(r)} 이상일 때`, now:u=>`체력 ${u.hp}/${u.maxHp}` },
  pals:   { on:(u,n)=>mbLive("enemy").length-1>=n, deep:n=>n+1, tx:n=>`살아 있는 다른 적이 ${n}명 이상일 때`, now:()=>`적 ${mbLive("enemy").length}명` },
  lost:   { on:(u,n)=>mbSide("enemy").filter(x=>x.hp<=0&&!x.parentId).length>=n, deep:n=>n+1, tx:n=>`쓰러진 적이 ${n}명 이상일 때`, now:()=>`쓰러진 적 ${mbSide("enemy").filter(x=>x.hp<=0&&!x.parentId).length}명` },
  focus:  { on:(u,n)=>gmDiceOn(u).length>=n, deep:n=>n+1, tx:n=>`사서 주사위 ${n}개 이상이 이 적을 노릴 때`, now:u=>`노리는 주사위 ${gmDiceOn(u).length}개` },
  ignored:{ on:u=>gmDiceOn(u).length===0, tx:()=>"이 적을 노리는 사서 주사위가 없을 때", now:u=>`노리는 주사위 ${gmDiceOn(u).length}개` },
  type:   { on:(u,t)=>gmDiceOn(u).some(d=>(PAGE_BY[d.card].dice||[]).some(x=>x.type===t)), tx:t=>`${t} 주사위가 든 책장이 이 적을 노릴 때`, now:(u,t)=>GM_WHEN.type.on(u,t)?`${t}이 노림`:`${t} 없음` },
  cheap:  { on:(u,n)=>gmDiceOn(u).some(d=>(PAGE_BY[d.card].cost||0)<=n), tx:n=>`빛 ${n} 이하 책장이 이 적을 노릴 때`, now:(u,n)=>GM_WHEN.cheap.on(u,n)?"가벼운 책장이 노림":"없음" },
  light:  { on:(u,n)=>gmFoes(u).some(a=>a.light>=n), deep:n=>n+1, tx:n=>`빛을 ${n} 이상 남긴 사서가 있을 때`, now:()=>"가장 많이 남은 빛 "+Math.max(0,...mbLive("ally").map(a=>a.light)) },
  combo:  { on:(u,n)=>(mb.combo||0)>=n, deep:n=>n+1, tx:n=>`연속 정답이 ${n} 이상일 때`, now:()=>`연속 ${mb.combo||0}` },
  streak: { on:(u,n)=>(mb.wrongRow||0)>=n, deep:n=>n+1, tx:n=>`연속 오답이 ${n} 이상일 때`, now:()=>`연속 오답 ${mb.wrongRow||0}` },
  own:    { on:u=>(mb.battle.question||{}).fromUnit===u.id, tx:()=>"이번 문제를 이 적이 냈을 때", now:u=>GM_WHEN.own.on(u)?"이 적의 문제":"다른 적의 문제" },
  emotion:{ on:(u,n)=>(u.emotion||0)>=n, deep:n=>n+1, tx:n=>`이 적의 감정 단계가 ${n} 이상일 때`, now:u=>`감정 ${u.emotion||0}` },
  status: { on:(u,st)=>mbSt(u,st)>0, tx:st=>`이 적에게 ${MB_STATUS[st].name}이 있을 때`, now:(u,st)=>`${MB_STATUS[st].name} ${mbSt(u,st)}` },
  /* 2026-12-25 작업장 */
  unhurt: { on:u=>{ const x=mb.x[u.id]; return x.hpWas!=null&&u.hp>=x.hpWas; }, tx:()=>"이 막에 체력을 잃지 않았을 때", now:u=>GM_WHEN.unhurt.on(u)?"아직 안 다침":"다침" },
  hand:   { on:(u,n)=>gmFoes(u).some(a=>mb.x[a.id].handIds.length>=n), deep:n=>n+1, tx:n=>`손패가 ${n}장 이상인 사서가 있을 때`, now:()=>"가장 많은 손패 "+Math.max(0,...mbLive("ally").map(a=>mb.x[a.id].handIds.length)) },
  weary:  { on:(u,r)=>gmFoes(u).some(a=>a.hp<=a.maxHp*r), deep:r=>r/2, tx:r=>`체력이 ${gmPct(r)} 이하인 사서가 있을 때`, now:()=>"가장 낮은 사서 체력 "+gmPct(Math.min(1,...mbLive("ally").map(a=>a.hp/a.maxHp))) },
  late:   { on:(u,n)=>mb.battle.scene>=n, deep:n=>n+2, tx:n=>`${n}막부터`, now:()=>`${mb.battle.scene}막` },
  spreadOut:{ on:u=>{ const L=mbLive("enemy"); return L.length>1&&L.every(e=>gmDiceOn(e).length>0); }, tx:()=>"사서 주사위가 모든 적에게 나뉘었을 때", now:()=>`노려진 적 ${mbLive("enemy").filter(e=>gmDiceOn(e).length).length}/${mbLive("enemy").length}` }
};
/* 효과: tx(값) 글 · run(적, 값, rule) 막 끝에 한 번(dice 는 그 막 내내라 없음). run 은 화면에 띄울 것 [{unit,kind,…}] 을 돌려준다 */
const GM_DO={
  dice: { tx:n=>`주사위 최솟값·최댓값 +${n}` },
  heal: { tx:r=>`막 끝에 체력 ${gmPct(r)} 회복`, run:(u,r)=>{ const cu=mb.x[u.id].cu, b=cu.hp; cu.hp=Math.min(u.maxHp,cu.hp+Math.max(1,Math.round(u.maxHp*r))); mbSync(u); return cu.hp>b?[{unit:u.id,kind:"heal",n:cu.hp-b}]:[]; } },
  give: { tx:v=>`${v.to==="foes"?"사서 모두 ":""}다음 막 ${MB_STATUS[v.st].name} ${v.n||1}`, run:(u,v)=>(v.to==="foes"?mbLive("ally"):[u]).map(x=>({unit:x.id,kind:"give",status:v.st,n:mbGive(x,v.st,v.n||1)})).filter(e=>e.n) },
  light:{ tx:n=>`빛이 가장 많은 사서의 다음 막 빛 −${n}`, run:(u,n)=>{ const a=mbLive("ally").sort((x,y)=>y.light-x.light)[0]; if(!a) return []; mb.x[a.id].pendingLight-=n; return [{unit:a.id,kind:"nextLight",n:-n}]; } },
  spawn:{ tx:v=>`다음 막 「${v.name}」 ${v.n||1}명이 나타남`, run:(u,v)=>mbSpawn(u,v) },
  /* 2026-12-25 작업장 */
  calm: { tx:r=>`막 끝에 흐트러짐 ${gmPct(r)} 회복`, run:(u,r)=>{ const cu=mb.x[u.id].cu, b=cu.st; if(cu.stag>0) return []; cu.st=Math.min(u.maxStagger,cu.st+Math.max(1,Math.round(u.maxStagger*r))); mbSync(u); return cu.st>b?[{unit:u.id,kind:"calm",n:cu.st-b}]:[]; } },
  shed: { tx:()=>"막 끝에 걸려 있던 나쁜 상태를 모두 털어냄", run:u=>mbBad(u).map(s=>{ const n=s.stacks; mbDrop(u,s.id); return {unit:u.id,kind:"cleanse",status:s.id,n}; }) },
  mend: { tx:r=>`막 끝에 가장 다친 다른 적의 체력 ${gmPct(r)} 회복`, run:(u,r)=>{ const o=mbLive("enemy").filter(x=>x!==u&&x.hp<x.maxHp).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0]; if(!o) return []; const cu=mb.x[o.id].cu, b=cu.hp; cu.hp=Math.min(o.maxHp,cu.hp+Math.max(1,Math.round(o.maxHp*r))); mbSync(o); return [{unit:o.id,kind:"heal",n:cu.hp-b,from:u.id}]; } },
  draw: { tx:n=>`손패가 가장 많은 사서가 다음 막에 뽑는 책장 −${n}`, run:(u,n)=>{ const a=mbLive("ally").sort((x,y)=>mb.x[y.id].handIds.length-mb.x[x.id].handIds.length)[0]; if(!a) return []; mb.x[a.id].pendingDraw-=n; return [{unit:a.id,kind:"draw",n:-n}]; } },
  infect:{ tx:()=>"막 끝에 이 적의 나쁜 상태를 가장 가까이 노린 사서에게도 옮김", run:u=>{ const a=mbLive("ally").filter(a=>(a.dice||[]).some(d=>d.target&&d.target.unit===u.id)).sort((x,y)=>x.slot-y.slot)[0]; if(!a) return []; return mbBad(u).map(s=>({unit:a.id,kind:"give",status:s.id,n:mbGive(a,s.id,Math.ceil(s.stacks/2)),from:u.id})).filter(e=>e.n); } }
};
const mbRules=()=>(mb&&mb.guest&&mb.guest.gimmick&&mb.guest.gimmick.rules)||[];
const gmMine=(u,r)=>u&&u.side==="enemy"&&u.hp>0&&!!mb.x[u.id]&&(!r.key||u.key===r.key)&&!(r.key==null&&u.parentId&&r.do.spawn);
const gmCond=(u,r,deep)=>Object.entries(r.when||{}).every(([k,v])=>{ const W=GM_WHEN[k]; if(deep){ if(!W.deep) return W.on(u,v); v=W.deep(v); } return W.on(u,v); });
const gmHasDeep=r=>Object.keys(r.when||{}).some(k=>GM_WHEN[k].deep);
const gmSpent=(u,r)=>(r.once||r.do.spawn)&&!!(mb.gmOnce||{})[r.id+":"+(u.parentId||u.id)];
/* 이 규칙이 지금 켜졌으면 더할 주사위 값(주사위 효과가 없으면 1), 꺼졌으면 0 */
function gmRuleVal(u,r){
  if(!gmMine(u,r)||gmSpent(u,r)) return 0; const c=gmCond(u,r), base=r.do.dice||1; if(!c) return 0;
  const q=mb.battle.question||{}; if(r.answer==="any") return base; if(r.answer==="wrong") return q.answered&&!q.correct?base:0;
  return mbGmAdd(true,gmHasDeep(r)&&gmCond(u,r,true),base,false); }
function mbRuleAdd(u){ let k=0; for(const r of mbRules()) if(r.do.dice) k+=gmRuleVal(u,r); return k; }
/* 이 적 주사위에 손님 기믹이 더하는 값 전부(엔진·카드 정보·시뮬 AI 가 함께 쓴다) */
function mbGmDice(u){ return u&&u.side==="enemy"?gmSum(u,"dice")+mbRuleAdd(u):0; }
/* 막 끝: 켜진 규칙의 효과를 한 번씩. 결과는 mb.gmEvents(화면이 머리 위에 띄움) */
function mbRulesEnd(){
  const out=[]; mb.gmEvents=out; if(mb.outcome) return; const fired=[];
  for(const r of mbRules()) for(const u of mbLive("enemy")) if(gmRuleVal(u,r)>0) fired.push([u,r]);   /* 먼저 다 재고 나서 발동(앞 규칙이 뒤 조건을 바꾸지 않게) */
  for(const [u,r] of fired){ let did=0; for(const k in r.do) if(GM_DO[k].run){ const e=GM_DO[k].run(u,r.do[k],r); e.forEach(x=>out.push({...x,rule:r.id})); did+=e.length; }
    if(did&&(r.once||r.do.spawn)) (mb.gmOnce=mb.gmOnce||{})[r.id+":"+(u.parentId||u.id)]=true; } }
/* 분신·소환: 부모 옆에 딸린 적을 세운다. spec {n, hp(부모 최대 체력 비율), name, model?, dice(속도 주사위, 기본 1), stay(true 면 부모가 쓰러져도 남음), max(살아 있는 적 상한, 기본 4)}
   딸린 적은 문제를 갖지 않고, 부모의 책장(큰 일격 빼고)을 쓴다. 살아 있는 적이 상한이면 남는 만큼만 */
function mbSpawn(p,spec){
  const B=mb.battle, X=mb.x[p.id], out=[], room=Math.max(0,(spec.max||4)-mbLive("enemy").length), n=Math.min(spec.n||1,room);
  for(let k=0;k<n;k++){ const no=B.units.filter(u=>u.side==="enemy").length+1, id="e"+no, hp=Math.max(MB.HP.minHp,Math.round(p.maxHp*(spec.hp||.3))), st=Math.max(MB.HP.minSt,Math.round(hp*MB.HP.followerSt));
    const S={...X.S,leader:false,maxHp:hp,maxStagger:st,speedDice:spec.dice||1,speed:MB.followerSpeed.slice(),big:null,bigEvery:0,resist:X.S.resist};
    B.units.push({...p,id,slot:no-1,key:p.key+"~"+no,parentId:p.id,topic:p.topic,name:spec.name||p.name,hp,maxHp:hp,stagger:st,maxStagger:st,staggered:false,emotion:0,emotionCharge:0,emoPos:0,emoNeg:0,chargesPerEmotion:mbEmoNeed(0),status:[],dice:[],leader:false,model:spec.model||p.model,expr:"idle"});
    mb.x[id]={cu:mkUnit(hp,st,S.resist),S,e:{key:p.key+"~"+no,name:spec.name||p.name,q:[],stay:!!spec.stay},pageIdx:k,qIdx:0,diePages:[],orig:[]};
    out.push({unit:id,kind:"spawn",from:p.id}); }
  if(out.length) mb.log.push(`${p.name}에게서 ${spec.name||p.name} ${out.length}명이 나타났다.`);
  return out; }
/* 부모가 쓰러지면 딸린 적도 흩어진다(stay 아니면) */
function mbSpawnFall(){ for(const u of mbLive("enemy")) if(u.parentId&&!mb.x[u.id].e.stay&&!(mbUnit(u.parentId).hp>0)){ mb.x[u.id].cu.hp=0; mbSync(u); } }
/* 화면 칩·쪽지(mbGimmicks 가 부른다) */
function gmRuleChips(u,add){
  for(const r of mbRules()){ if(!gmMine(u,r)||gmSpent(u,r)) continue; const q=mb.battle.question||{}, ans=!!q.answered, t=mbGmTier(), c=gmCond(u,r), v=gmRuleVal(u,r), W=Object.entries(r.when||{});
    const state=!c?"idle":r.answer==="any"?"on":!ans?"wait":v>0?"on":q.correct?"off":"idle", deep=gmHasDeep(r)&&t>=2;
    const right=r.answer==="any"?"그대로 발동":r.answer==="wrong"||!deep?"이번 막은 풀림":W.map(([k,x])=>GM_WHEN[k].tx(GM_WHEN[k].deep?GM_WHEN[k].deep(x):x)).join(", ")+"만 발동";
    add("rule-"+r.id,r.name,r.do.dice?(v||r.do.dice):0,state,W.map(([k,x])=>GM_WHEN[k].tx(x)).join(", "),Object.entries(r.do).map(([k,x])=>GM_DO[k].tx(x)).join(" · "),right,r.answer==null&&t>=3&&r.do.dice?`주사위 +${r.do.dice+1}로 커짐`:"",W.map(([k,x])=>GM_WHEN[k].now(u,x)).join(" · ")); } }
/* 데이터 검사(tools/content/check.mjs): 잘못된 곳 글 목록 */
function gmRuleErrors(g){
  const G=g.gimmick||{}, R=G.rules, out=[], ids=new Set(), keys=(g.enemies||[]).map(e=>e.key);
  for(const k in G) if(k!=="rules"){ const K=GM_KINDS[k]; if(!K) out.push(`모르는 기믹 "${k}" (rules|${Object.keys(GM_KINDS).join("|")})`); else if(K.keys) [].concat(K.keys(G[k])||[undefined]).forEach(x=>{ if(!keys.includes(x)) out.push(`gimmick.${k}: 없는 적 key "${x}"`); }); }
  if(!R) return out;
  R.forEach((r,i)=>{ const at=`gimmick.rules[${i}]`; if(!r.id||ids.has(r.id)) out.push(at+": id 없음·중복"); ids.add(r.id); if(!r.name) out.push(at+": name 없음");
    if(r.key&&!keys.includes(r.key)) out.push(at+`: 없는 적 key "${r.key}"`); if(r.answer&&!["any","wrong"].includes(r.answer)) out.push(at+": answer 는 any·wrong");
    for(const [o,T,n] of [[r.when,GM_WHEN,"when"],[r.do,GM_DO,"do"]]){ const k=Object.keys(o||{}); if(!k.length) out.push(at+`: ${n} 비었음`); k.filter(x=>!T[x]).forEach(x=>out.push(at+`: 모르는 ${n} "${x}"`)); }
    const gv=r.do&&r.do.give; if(gv&&!MB_STATUS[gv.st]) out.push(at+`: 모르는 상태 "${gv.st}"`); if(r.do&&r.do.spawn&&!r.do.spawn.name) out.push(at+": spawn.name 없음"); });
  return out; }
