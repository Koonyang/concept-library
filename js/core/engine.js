/* 개념의 서고 — 1:1 전투 엔진(순수 함수), 문제 채점, 핵심 문제 (화면 없음) */
/* ===== Library-of-Ruina-style combat engine (pure functions, no DOM) =====
   · HP + 흐트러짐 저항 gauge on BOTH sides; the gauge DEPLETES, 0 => staggered
   · 3 attack types 참격/관통/타격, per-type HP resist and stagger resist (tiers below)
   · clash = both roll real page dice; higher wins; tie = roll the same two dice again (up to TIE_REROLLS, then both spent); loser takes the winner's die
   · the quiz result is only a modifier on dice (correct: me +, guest -; wrong: me -)            */
const TIER={치명:2,취약:1.5,보통:1,견딤:.5,내성:.25,면역:0};
const TIER_ORDER=["치명","취약","보통","견딤","내성","면역"];
const ATK_TYPES=["참격","관통","타격"];
const isAttack=t=>ATK_TYPES.includes(t);
const FLAT_RESIST={hp:{참격:"보통",관통:"보통",타격:"보통"},st:{참격:"보통",관통:"보통",타격:"보통"}};
function mkUnit(hp,st,resist){ return {hp,hpMax:hp,st,stMax:st,stag:0,resist:resist||FLAT_RESIST}; }
/* stag: 0 normal · 2 staggered mid-scene (rest of this scene) · 1 staggered for the whole next scene; all resists = 치명 while >0 */
function resTier(u,kind,type){ return u.stag>0?"치명":((u.resist&&u.resist[kind]&&u.resist[kind][type])||"보통"); }
function hitUnit(u,type,value,m){
  m=m||{};
  const th=resTier(u,"hp",type), ts=resTier(u,"st",type), rh=TIER[th], rs=TIER[ts];
  let hp=value>0&&rh>0?Math.max(1,Math.floor(value*rh*(m.hp||1))):0;
  if(hp>0&&m.flat) hp=Math.max(0,hp+m.flat);   /* 보호(−)·무방비(+): 맞을 때마다 체력 피해에 더함(다대다 기믹, 2026-11-23) */
  const cut=!!(m.cut&&u.stag===0&&hp>0&&value<=m.cut); if(cut) hp=0;   /* 약한 신호 자르기(적 기믹 2026-12-23): 값이 문턱 이하면 체력 피해만 0 */
  let st=value>0&&rs>0?Math.max(1,Math.floor(value*rs*(m.st||1))):0;
  if(u.stag>0) st=0;
  u.hp=Math.max(0,u.hp-hp);
  let newStag=false;
  if(u.stag===0&&st>0){ u.st=Math.max(0,u.st-st); if(u.st===0){ u.stag=2; newStag=true; } }
  return {kind:"hit",type,hp,st,tagHp:th,tagSt:ts,newStag,...(cut?{cut:true}:{})};
}
function stagOnly(u,v,mul){
  if(v<=0||u.stag>0) return {kind:"stag",hp:0,st:0,newStag:false,tagHp:"보통",tagSt:"보통"};
  const st=Math.max(1,Math.floor(v*(mul||1))); u.st=Math.max(0,u.st-st);
  let newStag=false; if(u.st===0){ u.stag=2; newStag=true; }
  return {kind:"stag",hp:0,st,newStag,tagHp:"보통",tagSt:"보통"};
}
function recoverSt(u,v){ if(u.stag>0) return {kind:"recover",st:0}; const b=u.st; u.st=Math.min(u.stMax,u.st+v); return {kind:"recover",st:u.st-b}; }
const randInt=(rng,a,b)=>a+Math.floor(rng()*(b-a+1));
const TIE_REROLLS=3;   /* 비김 다시 굴리기 최대 횟수(2026-11-25) */
/* dice modifiers from the quiz */
/* 한 끝 값 v 를 비율 p 만큼 (p>0 늘림, p<0 줄임). 반올림, 변동 최소 1, 하한 1 */
function pctEnd(v,p){ if(!p) return v; let n=Math.round(v*(1+p)); if(n===v) n=v+(p>0?1:-1); return Math.max(1,n); }
function pctRange(d,p,add){ const lo=Math.max(1,pctEnd(d.min,p)+(add||0)), hi=Math.max(lo,pctEnd(d.max,p)); return [lo,hi]; }
/* 1:1·다대다·미리보기·cardInfo 가 모두 이 두 함수를 쓴다. dieMin 보정은 비율 뒤 하한(min)에만 더한다 (예전과 같음) */
function playerDieRange(d,correct,isKey,emotion,dieMin){
  const P=COMBAT.pct, p=correct?(isKey?P.keyRight:P.right)+P.emotionPer*(emotion||0):-(isKey?P.keyWrong:P.wrong);
  return pctRange(d,p,dieMin||0);
}
function guestDieRange(d,correct,isKey){
  const P=COMBAT.pct, p=correct?-P.guestRight:(isKey?P.guestKeyWrong:0);
  return pctRange(d,p,0);
}
const BOOM_MAX=2;   /* 폭주가 이어지는 최대 횟수: 더 굴린 눈도 최댓값이면 또 터진다(2027-01-02 큐 양, 1 → 2) */
function resolveScene(o){
  const P=o.P,G=o.G,pDice=o.pDice,gDice=o.gDice,correct=!!o.correct,isKey=!!o.isKey,rng=o.rng||Math.random,mods=o.mods||{};
  /* o.dmgScale: 상대(G)가 받는 피해·G 의 흐트러짐 회복에 곱하는 배율 (지금은 1:1·다대다 모두 안 씀=1. 2026-11-19 숨은 배율 없앰).
     o.pScale: 사서(P)가 받는 피해·P 의 회복 배율 (없으면 dmgScale 과 같음 — 1:1 은 둘 다 1, 다대다는 1).
     o.pTaken {hp,st}: 사서(P)가 받는 피해에만 더 곱하는 배율 (다대다 오답 막 벌점, 1:1 은 없음=1) */
  const sc=o.dmgScale||1, ps=o.pScale!=null?o.pScale:sc, pt=o.pTaken||{};
  const m={hp:(1+(mods.dmgPct||0))*sc, st:(1+(mods.staggerPct||0))*(o.stMul!=null?o.stMul:(correct?(isKey?COMBAT.keyCorrectStagger:COMBAT.correctStagger):1))*sc};
  const one={hp:ps*(pt.hp||1),st:ps*(pt.st||1),flat:o.pFlat||0}; m.flat=o.gFlat||0; m.cut=o.gCut||0;   /* 보호·무방비(다대다 상태): 맞는 쪽 기준 */
  const steps=[], pn=pDice?pDice.length:0, gn=gDice?gDice.length:0;
  /* 두 쪽의 주사위를 포인터로 맞붙인다. 회피 주사위가 공격 주사위와 합해 이기거나 비기면 소모되지 않고
     (매번 다시 굴려) 상대의 다음 주사위와 다시 맞붙는다 — 질 때까지(2026-11-19 큐 양: 비겨도 남음).
     맞설 상대 주사위가 없어 쓰이지 못한 수비 주사위(방어·회피)와 깨지지 않은 회피는 steps.keptP / steps.keptG(책장 안 주사위 번호 배열)로 돌려준다
     → 다대다는 그 막의 다음 일방 공격에 쓴다: 방어는 한 번, 회피는 깨질 때까지(2027-01-01). steps.heldP / heldG 는 그 첫 번째(없으면 null).
     o.pHeld / o.gHeld (번호 또는 번호 배열): 그 쪽은 이미 남아 있던 수비 주사위들만으로, 처음부터 reused 로 맞선다. 공격 주사위에만 맞서고 상대의 수비 주사위는 지나친다. */
  const pick=(h,D)=>{ const L=h==null||!D?[]:[].concat(h).filter(k=>D[k]); return L.length?L:null; }, pH=pick(o.pHeld,pDice), gH=pick(o.gHeld,gDice);
  const PI=pH||Array.from({length:pn},(_,k)=>k), GI=gH||Array.from({length:gn},(_,k)=>k), pEnd=PI.length, gEnd=GI.length, keptP=[], keptG=[], isGuard=d=>!isAttack(d.type);
  let i=0, j=0, heldP=!!pH, heldG=!!gH, guard=0, ties=0, retry=false;
  while((i<pEnd||j<gEnd)&&guard++<64){
    if(P.hp<=0||G.hp<=0) break;
    const pd=(pDice&&i<pEnd&&P.stag===0)?pDice[PI[i]]:null, gd=(gDice&&j<gEnd&&G.stag===0)?gDice[GI[j]]:null;
    if(!pd&&!gd){ i++; j++; heldP=!!pH; heldG=!!gH; continue; }
    /* 맞설 상대 주사위가 없는 방어·회피는 굴리지 않고 남긴다(합 상대 없이 낸 책장도 같다). 남아 있던 수비 주사위 앞의 상대 수비 주사위도 서로 쓰지 않고 남긴다 */
    if(pd&&isGuard(pd)&&!gd){ keptP.push(PI[i++]); heldP=!!pH; continue; }
    if(gd&&isGuard(gd)&&!pd){ keptG.push(GI[j++]); heldG=!!gH; continue; }
    if(pH&&pd&&gd&&isGuard(pd)&&isGuard(gd)){ keptG.push(GI[j++]); continue; }
    if(gH&&pd&&gd&&isGuard(pd)&&isGuard(gd)){ keptP.push(PI[i++]); continue; }
    let pr=0,gr=0,pRange=null,gRange=null,rolls=null;
    if(pd){ pRange=o.pRangeFn?o.pRangeFn(pd,steps,gd):playerDieRange(pd,correct,isKey,o.emotion,mods.dieMin); pr=randInt(rng,pRange[0],pRange[1]);
      for(let n=o.pPick?o.pPick(pd):0;n>0;n--){ const r=randInt(rng,pRange[0],pRange[1]); (rolls=rolls||[pr]).push(r); pr=Math.max(pr,r); } }   /* 골라 굴리기: n 번 더 굴려 나은 쪽. rolls = 굴린 눈 전부(연출용) */
    if(gd){ gRange=o.gRangeFn?o.gRangeFn(gd,steps,pd):guestDieRange(gd,correct,isKey); gr=randInt(rng,gRange[0],gRange[1]); }
    /* 폭주(2026-12-21, [경계] 확률의 방 아키타입): 최댓값이 나오면 한 번 더 굴려 더하고, 그 눈도 최댓값이면 또(BOOM_MAX 번까지). o.pBoom/o.gBoom(d) 가 참인 주사위만 */
    let pBoom=null,gBoom=0;   /* pBoom = 더 굴린 눈들 */
    if(pd&&o.pBoom&&o.pBoom(pd)){ if(pd.boom||pr===pRange[1]) rolls=rolls||[pr]; for(let r=pr;r===pRange[1]&&(pBoom?pBoom.length:0)<BOOM_MAX;){ r=randInt(rng,pRange[0],pRange[1]); (pBoom=pBoom||[]).push(r); pr+=r; } }
    if(gd&&o.gBoom&&o.gBoom(gd)&&gr===gRange[1]){ gBoom=randInt(rng,gRange[0],gRange[1]); gr+=gBoom; }
    const st={pd:pd?{type:pd.type,roll:pr,reused:!!(pd&&heldP),...(pBoom?{boom:pBoom.reduce((a,b)=>a+b,0),booms:pBoom}:{}),...(rolls?{rolls}:{})}:null, gd:gd?{type:gd.type,roll:gr,reused:!!(gd&&heldG),...(gBoom?{boom:gBoom}:{})}:null, outcome:"none", events:[], newStag:[]};
    const ev=(t,e)=>{ e.target=t; st.events.push(e); if(e.newStag) st.newStag.push(t); };
    if(pd&&gd){
      const pa=isAttack(pd.type), ga=isAttack(gd.type);
      const cmp=pr>gr?"P":pr<gr?"G":"tie";
      if(pa&&ga){
        if(cmp==="P"){ st.outcome="P"; ev("G",hitUnit(G,pd.type,pr,m)); }
        else if(cmp==="G"){ st.outcome="G"; ev("P",hitUnit(P,gd.type,gr,one)); } else st.outcome="tie";
      } else if(pa){
        if(gd.type==="방어"){
          if(cmp==="P"){ st.outcome="P"; ev("G",hitUnit(G,pd.type,pr-gr,m)); }
          else if(cmp==="G"){ st.outcome="G"; ev("P",stagOnly(P,gr-pr,one.st)); } else st.outcome="tie";
        } else {
          if(cmp==="G"){ st.outcome="G"; ev("G",recoverSt(G,Math.round(gr*sc))); }
          else if(cmp==="P"){ st.outcome="P"; ev("G",hitUnit(G,pd.type,pr,m)); } else st.outcome="tie";
        }
      } else if(ga){
        if(pd.type==="방어"){
          if(cmp==="P"){ st.outcome="P"; ev("G",stagOnly(G,pr-gr,m.st)); }
          else if(cmp==="G"){ st.outcome="G"; ev("P",hitUnit(P,gd.type,gr-pr,one)); } else st.outcome="tie";
        } else {
          if(cmp==="P"){ st.outcome="P"; ev("P",recoverSt(P,Math.round(pr*ps))); }
          else if(cmp==="G"){ st.outcome="G"; ev("P",hitUnit(P,gd.type,gr,one)); } else st.outcome="tie";
        }
      }
    } else if(pd){ if(isAttack(pd.type)){ st.outcome="P"; ev("G",hitUnit(G,pd.type,pr,m)); } }
    else if(gd){ if(isAttack(gd.type)){ st.outcome="G"; ev("P",hitUnit(P,gd.type,gr,one)); } }
    /* 회피 주사위 재사용: 공격 주사위를 상대로 이기거나 비긴 회피는 남는다 (지면 깨짐) */
    /* 2026-12-02: 지지 않는 한 남는다(방어·회피 같은 공격 아닌 주사위와 맞붙어 결판이 안 나도 남음) */
    const keepP=!!(pd&&gd&&pd.type==="회피"&&st.outcome!=="G");
    const keepG=!!(pd&&gd&&gd.type==="회피"&&st.outcome!=="P");
    if(st.pd) st.pd.keeps=keepP; if(st.gd) st.gd.keeps=keepG;
    /* 같은 눈(비김)이면 그 두 주사위로 다시 굴린다(2026-11-25 큐 양). 회피가 남는 비김은 예전 규칙 그대로, 공격이 없는 맞붙음(방어·회피끼리)은 다시 안 함.
       TIE_REROLLS 번 연속 비기면 둘 다 소모(무한 반복 방지). st.reroll = 이 단계 뒤 다시 굴림, st.retry = 다시 굴린 단계 */
    const reroll=st.outcome==="tie"&&!keepP&&!keepG&&pd&&gd&&(isAttack(pd.type)||isAttack(gd.type))&&ties<TIE_REROLLS;
    st.reroll=!!reroll; st.retry=retry; retry=!!reroll;
    st.pRange=pRange; st.gRange=gRange; st.pIdx=pd?PI[i]:null; st.gIdx=gd?GI[j]:null;   /* 책장 안 몇 번째 주사위(0부터) — 읽기 전용, 결과에 영향 없음 */
    st.snap={pHp:P.hp,pSt:P.st,pStag:P.stag,gHp:G.hp,gSt:G.st,gStag:G.stag};
    steps.push(st);
    if(reroll){ ties++; continue; } ties=0;
    if(keepP) heldP=true; else { heldP=!!pH; i++; }
    if(keepG) heldG=true; else { heldG=!!gH; j++; }
    if(keepP&&keepG){ keptP.push(PI[i++]); keptG.push(GI[j++]); heldP=!!pH; heldG=!!gH; }   /* 회피끼리 맞붙으면 둘 다 남는다 */
    /* 재사용 중인 쪽의 상대가 이미 한 칸 넘어갔다면 j/i는 위에서 증가했다 */
  }
  /* 상대가 쓰러져 일찍 끝나도 아직 안 쓴 수비 주사위는 남는다. 내가 쓰러지거나 흐트러지면 남지 않는다 */
  const rest=(U,D,I,at,kept)=>{ if(U.hp<=0||U.stag>0) return []; for(let k=at;k<I.length;k++) if(isGuard(D[I[k]])) kept.push(I[k]); return kept; };
  steps.keptP=rest(P,pDice,PI,i,keptP); steps.keptG=rest(G,gDice,GI,j,keptG);
  steps.heldP=steps.keptP.length?steps.keptP[0]:null; steps.heldG=steps.keptG.length?steps.keptG[0]:null;
  return steps;
}
/* ---- guest combat kits (derived from archetype + weakness, overridable per guest) ---- */
const ARCH_COMBAT={
  fixer:{atk:"참격",alt:"관통",names:["규칙적인 일격","쪼개기 연타","경계 태세"],bigName:"규율의 철퇴",
    resist:{hp:{참격:"보통",관통:"취약",타격:"견딤"},st:{참격:"견딤",관통:"보통",타격:"취약"}}},
  scholar:{atk:"관통",alt:"참격",names:["날 선 지적","형광펜 난사","방어적 해설"],bigName:"유창성의 착각",
    resist:{hp:{참격:"취약",관통:"견딤",타격:"보통"},st:{참격:"보통",관통:"내성",타격:"취약"}}},
  beast:{atk:"타격",alt:"참격",names:["앞발 내려치기","물어뜯기","웅크린 방어"],bigName:"광포한 돌진",
    resist:{hp:{참격:"보통",관통:"취약",타격:"견딤"},st:{참격:"취약",관통:"보통",타격:"내성"}}},
  puppet:{atk:"타격",alt:"참격",names:["줄 당기기","흔들리는 팔","굳은 자세"],bigName:"끊어진 줄의 난타",
    resist:{hp:{참격:"취약",관통:"보통",타격:"견딤"},st:{참격:"보통",관통:"견딤",타격:"치명"}}},
  knight:{atk:"참격",alt:"타격",names:["정직한 베기","방패 밀치기","방패 올리기"],bigName:"일격 필살",
    resist:{hp:{참격:"견딤",관통:"취약",타격:"보통"},st:{참격:"보통",관통:"보통",타격:"취약"}}},
  mage:{atk:"관통",alt:"참격",names:["마력의 화살","빛의 칼날","마나 장막"],bigName:"무한 사고의 소용돌이",
    resist:{hp:{참격:"견딤",관통:"내성",타격:"취약"},st:{참격:"취약",관통:"면역",타격:"치명"}}}
};
const GUEST_COMBAT=gatherGuestMap("combat");   /* 적 책장. 내용은 js/core/guests/<id>.js 의 combat */
const GUEST_SCALE=[0,1,1.2,1.45];
function guestCombat(g){
  const w=g.weakness||1, A=ARCH_COMBAT[g.archetype]||ARCH_COMBAT.fixer;
  const o=Object.assign({},A,GUEST_COMBAT[g.id]||{},g.combat||{});
  const sc=GUEST_SCALE[w]||1;
  const S=d=>({type:d.type,min:Math.max(1,Math.round(d.min*sc)),max:Math.max(2,Math.round(d.max*sc))});
  const atk=o.atk, alt=o.alt||o.atk;
  const pages=(o.pages||[
    {name:o.names[0],dice:[{type:atk,min:2,max:5}]},
    {name:o.names[1],dice:[{type:alt,min:2,max:4},{type:atk,min:2,max:4}]},
    {name:o.names[2],dice:[{type:"방어",min:3,max:6},{type:atk,min:2,max:5}]}
  ]).map(p=>({...p,dice:p.dice.map(S)}));   /* fx·power·text(기믹) 등 다른 필드는 그대로 */
  const bigDice=o.big&&o.big.dice?o.big.dice:[{type:o.bigType||atk,min:7,max:11}].concat(w>=2?[{type:alt,min:3,max:6}]:[]);
  return {hp:COMBAT.guestHp[w], st:COMBAT.guestStagger[w], resist:o.resist||A.resist, pages,
    big:{...(o.big||{}),name:(o.big&&o.big.name)||o.bigName,dice:bigDice.map(S)}, bigEvery:COMBAT.bigEvery[w]||3};
}
/* 이 손님 책에서 정화되기 전 이름: 사서 책장 pid 를 of 로 가리키는 적 책장(일반 먼저, 없으면 큰 일격). 없으면 "" */
function pageTaint(gid,pid){ const g=GUEST_BY[gid], c=g&&(g.combat||GUEST_COMBAT[gid]); if(!c) return ""; const p=[...(c.pages||[]),c.big].find(p=>p&&p.of===pid); return p?p.name:""; }
function planIntent(kit,rec){
  if(rec.g.stag>0) return null;
  const big=rec.turn%kit.bigEvery===0;
  const page=big?kit.big:kit.pages[(rec.normalIdx||0)%kit.pages.length];
  if(!big) rec.normalIdx=(rec.normalIdx||0)+1;
  return {name:page.name,dice:page.dice.map(d=>({...d})),big};
}
/* expected damage if the intent connects (after the target's resists) */
function expectedDamage(dice,u){
  const r={hpLo:0,hpHi:0,stLo:0,stHi:0};
  for(const d of dice){
    if(!isAttack(d.type)) continue;
    const rh=TIER[resTier(u,"hp",d.type)], rs=TIER[resTier(u,"st",d.type)];
    const f=(v,k)=>v>0&&k>0?Math.max(1,Math.floor(v*k)):0;
    r.hpLo+=f(d.min,rh); r.hpHi+=f(d.max,rh); r.stLo+=u.stag>0?0:f(d.min,rs); r.stHi+=u.stag>0?0:f(d.max,rs);
  }
  return r;
}
/* short-answer checking: whitespace / punctuation / case insensitive, synonym list */
function normAns(s){ return String(s==null?"":s).normalize("NFKC").toLowerCase().replace(/[\s\-_.,!?'"“”‘’·~()\[\]{}「」『』:;\/\\]/g,""); }
const SHORT_HEAD=/^(?:정답은|답은|정답|바로|약)/;
const SHORT_TAIL=/^(?:의?원칙|의?원리|죄|범|함수|학습|학습법|기법|방법|방식|이론|효과|현상|관계|상태|능력|값|층|네트워크|모델|구조|알고리즘|메커니즘|정도|쯤|간)?(?:이라고한다|라고한다|이라고|라고|이라|라|입니다|이에요|예요|이다|이야|이요|이|가|은|는|을|를|의|다|야|요|임)?$/;
function checkShort(input,q){
  const n=normAns(input); if(!n) return false;
  const list=[q.answer].concat(q.accept||[]).map(normAns).filter(Boolean);
  /* 앞뒤에 붙어도 되는 말만 떼고 견준다(2026-12-30). 전엔 답이 들어 있기만 하면 맞음이라 반대말·다른 개념도 정답이 됐다(비친고죄 → 친고죄, 상상적 경합범 → 경합범) */
  const m=n.replace(SHORT_HEAD,"");
  return list.some(a=>[n,m].some(x=>x===a||(a.length>1&&x.startsWith(a)&&(SHORT_TAIL.test(x.slice(a.length))||list.includes(x.slice(a.length))))));
}
/*ENGINE-END*/

/* 핵심/고난도 문항 (예시 데이터) — 손님의 큰 공격 책장과 묶여 있다.
   type:"mc" 는 헷갈리는 보기의 4지선다, type:"short" 는 주관식(answer + accept 동의어, 띄어쓰기/대소문자 무시). */
const KEY_QUESTIONS=gatherGuestMap("keyQuestions");   /* 핵심 문제. 내용은 js/core/guests/<id>.js 의 keyQuestions */
function keyQsOf(g){
  const list=g.keyQuestions||KEY_QUESTIONS[g.id];
  if(list&&list.length) return list;
  const q=(g.questions||[]).filter(x=>x.type==="mc").slice(-1)[0]||g.questions[0];
  return [{...q,hard:true}];
}




/* ---------- Web Audio ---------- */

const BOOK_COVER_N=90; /* 1~8 첫 시트(9번째 워터마크 뺌), 9~35 2026-12-16 두 시트(만화풍 한 권 뺌), 36~71 2027-01-02 시트, 72~90 2027-01-02 큰 그림 다섯 장(새김 무늬가 걸린 한 권 뺌) */
function bookCoverHash(id){
  const s=String(id||"");
  let h=2166136261;
  for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); }
  return (h>>>0)%BOOK_COVER_N;
}
function bookCoverIndex(guest){
  const g=(guest&&typeof guest==="object")?guest:{id:guest};
  const n=Number(g.book);
  if(Number.isInteger(n)&&n>=1&&n<=BOOK_COVER_N) return n;
  return bookCoverHash(g.id||"")+1;
}
function bookCoverSrc(guest){
  return "assets/books/book-"+bookCoverIndex(guest)+".webp";
}
