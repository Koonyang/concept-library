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
  status: { on:(u,st)=>mbSt(u,st)>0, tx:st=>`이 적에게 ${MB_STATUS[st].name}이 있을 때`, now:(u,st)=>`${MB_STATUS[st].name} ${mbSt(u,st)}` }
};
/* 효과: tx(값) 글 · run(적, 값, rule) 막 끝에 한 번(dice 는 그 막 내내라 없음). run 은 화면에 띄울 것 [{unit,kind,…}] 을 돌려준다 */
const GM_DO={
  dice: { tx:n=>`주사위 최솟값·최댓값 +${n}` },
  heal: { tx:r=>`막 끝에 체력 ${gmPct(r)} 회복`, run:(u,r)=>{ const cu=mb.x[u.id].cu, b=cu.hp; cu.hp=Math.min(u.maxHp,cu.hp+Math.max(1,Math.round(u.maxHp*r))); mbSync(u); return cu.hp>b?[{unit:u.id,kind:"heal",n:cu.hp-b}]:[]; } },
  give: { tx:v=>`${v.to==="foes"?"사서 모두 ":""}다음 막 ${MB_STATUS[v.st].name} ${v.n||1}`, run:(u,v)=>(v.to==="foes"?mbLive("ally"):[u]).map(x=>({unit:x.id,kind:"give",status:v.st,n:mbGive(x,v.st,v.n||1)})).filter(e=>e.n) },
  light:{ tx:n=>`빛이 가장 많은 사서의 다음 막 빛 −${n}`, run:(u,n)=>{ const a=mbLive("ally").sort((x,y)=>y.light-x.light)[0]; if(!a) return []; mb.x[a.id].pendingLight-=n; return [{unit:a.id,kind:"nextLight",n:-n}]; } },
  spawn:{ tx:v=>`다음 막 「${v.name}」 ${v.n||1}명이 나타남`, run:(u,v)=>mbSpawn(u,v) }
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
function mbGmDice(u){ return u&&u.side==="enemy"?mbNightAdd(u)+mbJointAdd(u)+mbFleeAdd(u)+mbHungerAdd(u)+mbMemoAdd(u)+mbTreatAdd(u)+mbRuleAdd(u):0; }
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
  const R=g.gimmick&&g.gimmick.rules, out=[]; if(!R) return out; const ids=new Set(), keys=(g.enemies||[]).map(e=>e.key);
  R.forEach((r,i)=>{ const at=`gimmick.rules[${i}]`; if(!r.id||ids.has(r.id)) out.push(at+": id 없음·중복"); ids.add(r.id); if(!r.name) out.push(at+": name 없음");
    if(r.key&&!keys.includes(r.key)) out.push(at+`: 없는 적 key "${r.key}"`); if(r.answer&&!["any","wrong"].includes(r.answer)) out.push(at+": answer 는 any·wrong");
    for(const [o,T,n] of [[r.when,GM_WHEN,"when"],[r.do,GM_DO,"do"]]){ const k=Object.keys(o||{}); if(!k.length) out.push(at+`: ${n} 비었음`); k.filter(x=>!T[x]).forEach(x=>out.push(at+`: 모르는 ${n} "${x}"`)); }
    const gv=r.do&&r.do.give; if(gv&&!MB_STATUS[gv.st]) out.push(at+`: 모르는 상태 "${gv.st}"`); if(r.do&&r.do.spawn&&!r.do.spawn.name) out.push(at+": spawn.name 없음"); });
  return out; }
