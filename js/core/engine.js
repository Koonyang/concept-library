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
     상대 주사위가 떨어질 때 남아 있던 회피는 steps.heldP / steps.heldG(책장 안 주사위 번호)로 돌려준다 → 다대다는 그 막의 다음 공격 교환에 다시 쓴다.
     o.pHeld / o.gHeld (번호): 그 쪽은 이미 남아 있던 회피 주사위 하나(pDice[o.pHeld])만으로, 처음부터 reused 로 맞선다. */
  const pH=o.pHeld!=null&&pDice&&pDice[o.pHeld]?o.pHeld:null, gH=o.gHeld!=null&&gDice&&gDice[o.gHeld]?o.gHeld:null;
  const pEnd=pH!=null?pH+1:pn, gEnd=gH!=null?gH+1:gn;
  let i=pH!=null?pH:0, j=gH!=null?gH:0, heldP=pH!=null, heldG=gH!=null, carryP=null, carryG=null, guard=0, ties=0, retry=false;
  while((i<pEnd||j<gEnd)&&guard++<64){
    if(P.hp<=0||G.hp<=0) break;
    const pd=(pDice&&i<pEnd&&P.stag===0)?pDice[i]:null, gd=(gDice&&j<gEnd&&G.stag===0)?gDice[j]:null;
    if(!pd&&!gd){ i++; j++; heldP=heldG=false; continue; }
    /* 남은 상대 주사위가 없으면 회피는 남은 채로 이 교환을 끝낸다. 합 상대가 없는 채로 발동한 회피도 남는다(2026-12-02: 시전만 하면 그 막 동안 대기) */
    if(pd&&!gd&&(heldP||pd.type==="회피")){ carryP=i; i++; heldP=false; continue; }
    if(gd&&!pd&&(heldG||gd.type==="회피")){ carryG=j; j++; heldG=false; continue; }
    let pr=0,gr=0,pRange=null,gRange=null;
    if(pd){ pRange=o.pRangeFn?o.pRangeFn(pd):playerDieRange(pd,correct,isKey,o.emotion,mods.dieMin); pr=randInt(rng,pRange[0],pRange[1]); }
    if(gd){ gRange=o.gRangeFn?o.gRangeFn(gd):guestDieRange(gd,correct,isKey); gr=randInt(rng,gRange[0],gRange[1]); }
    /* 폭주(2026-12-21, [경계] 확률의 방 아키타입): 최댓값이 나오면 한 번 더 굴려 더한다(한 번만). o.pBoom/o.gBoom(d) 가 참인 주사위만 */
    let pBoom=0,gBoom=0;
    if(pd&&o.pBoom&&o.pBoom(pd)&&pr===pRange[1]){ pBoom=randInt(rng,pRange[0],pRange[1]); pr+=pBoom; }
    if(gd&&o.gBoom&&o.gBoom(gd)&&gr===gRange[1]){ gBoom=randInt(rng,gRange[0],gRange[1]); gr+=gBoom; }
    const st={pd:pd?{type:pd.type,roll:pr,reused:!!(pd&&heldP),...(pBoom?{boom:pBoom}:{})}:null, gd:gd?{type:gd.type,roll:gr,reused:!!(gd&&heldG),...(gBoom?{boom:gBoom}:{})}:null, outcome:"none", events:[], newStag:[]};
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
    st.pRange=pRange; st.gRange=gRange; st.pIdx=pd?i:null; st.gIdx=gd?j:null;   /* 책장 안 몇 번째 주사위(0부터) — 읽기 전용, 결과에 영향 없음 */
    st.snap={pHp:P.hp,pSt:P.st,pStag:P.stag,gHp:G.hp,gSt:G.st,gStag:G.stag};
    steps.push(st);
    if(reroll){ ties++; continue; } ties=0;
    if(keepP) heldP=true; else { heldP=false; i++; }
    if(keepG) heldG=true; else { heldG=false; j++; }
    if(keepP&&keepG){ carryP=i; carryG=j; heldP=heldG=false; i++; j++; }   /* 회피끼리 맞붙으면 둘 다 남는다 */
    /* 재사용 중인 쪽의 상대가 이미 한 칸 넘어갔다면 j/i는 위에서 증가했다 */
  }
  /* 누가 쓰러져 일찍 끝나도 남아 있던 회피는 남는다 (흐트러지면 위에서 이미 깨졌다) */
  if(heldP&&carryP==null&&i<pEnd&&P.hp>0&&P.stag===0) carryP=i;
  if(heldG&&carryG==null&&j<gEnd&&G.hp>0&&G.stag===0) carryG=j;
  steps.heldP=carryP; steps.heldG=carryG;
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
const GUEST_COMBAT={
  beccaria:{names:["판사의 재량","신분별 처벌","잔혹한 고문"],bigName:"고문대의 그림자",atk:"관통",alt:"참격"},
  "three-conditions":{names:["느려터진 재판","엄벌의 허상","단속 없는 과태료"],bigName:"일억 원의 허풍",atk:"참격",alt:"타격"},
  bentham:{names:["쾌락의 저울질","불균형한 계산","원형의 시선"],bigName:"감시탑의 외눈",atk:"관통",alt:"참격"},
  legality:{names:["법정의 망치","빈 조항 찌르기","재량의 칼날"],bigName:"선고의 철퇴",atk:"참격",alt:"타격"},
  deterrence:{names:["폭행의 일격","벌 없는 질주","더 큰 범죄로의 도약"],bigName:"확산의 포효",atk:"관통",alt:"참격"},
  limits:{names:["똑같다는 가정","흐려진 판단","전전두엽의 균열"],bigName:"1848년의 충격",atk:"참격",alt:"타격",big:{name:"1848년의 충격",dice:[{type:"참격",min:5,max:8},{type:"타격",min:2,max:4}]},pages:[{name:"똑같다는 가정",dice:[{type:"참격",min:2,max:4}]},{name:"흐려진 판단",dice:[{type:"타격",min:1,max:3},{type:"참격",min:2,max:4}]},{name:"전전두엽의 균열",dice:[{type:"방어",min:3,max:6},{type:"참격",min:2,max:4}]}]},
  pomodoro:{names:["알람 울리기","쪼개기 연타","휴식 거부"],bigName:"과집중의 늪",atk:"참격",alt:"관통",bigType:"타격"},
  "active-recall":{names:["다시 읽기의 유혹","형광펜 난사","익숙함의 착각"],bigName:"유창성의 착각",atk:"관통",alt:"참격"},
  "spaced-repetition":{names:["벼락치기 타작","줄 당기기","굳은 자세"],bigName:"몰아치기의 난타",atk:"타격",alt:"참격"},
  metacognition:{names:["흐릿한 확신","빗나간 점검","마나 장막"],bigName:"아는 척의 소용돌이",atk:"관통",alt:"참격"},
  "defamation-truth":{names:["허위의 소문","가벼운 전력 들추기","진실이라 우기기"],bigName:"입증 책임 떠넘기기",atk:"타격",alt:"참격"},
  /* 기믹 적 책장(2026-11-23): 적도 상태를 건다. fx·power 는 battle.js 머리 주석 */
  insult:{names:["순화 안 된 욕설","익명의 손가락질","확성기 보도"],bigName:"비방의 1면 기사",atk:"타격",alt:"참격",
    pages:[{name:"순화 안 된 욕설",dice:[{type:"참격",min:2,max:5}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."},
      {name:"익명의 손가락질",dice:[{type:"관통",min:2,max:4},{type:"타격",min:2,max:4}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1."},
      {name:"확성기 보도",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:5}],fx:[{on:"hit",give:"bleed",n:1}],text:"[적중] 출혈 1."}],
    big:{name:"비방의 1면 기사",dice:[{type:"타격",min:7,max:11},{type:"참격",min:3,max:6}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."}},
  "business-value":{names:["위력의 방해","만료된 가게의 항변","무허가 중개의 유혹"],bigName:"업무방해의 큰 소동",atk:"타격",alt:"참격",
    pages:[{name:"위력의 방해",dice:[{type:"타격",min:2,max:5}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."},
      {name:"만료된 가게의 항변",dice:[{type:"방어",min:3,max:6},{type:"참격",min:2,max:4}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"무허가 중개의 유혹",dice:[{type:"관통",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"use",give:"haste",n:1,to:"self"}],text:"[사용 시] 다음 막 신속 1."}],
    big:{name:"업무방해의 큰 소동",dice:[{type:"타격",min:7,max:11},{type:"관통",min:3,max:6}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."}},
  "credit-bid":{names:["지불 능력의 소문","비밀번호의 잠금","담합한 입찰표"],bigName:"공정을 해친 낙찰",atk:"관통",alt:"타격",
    pages:[{name:"지불 능력의 소문",dice:[{type:"참격",min:2,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"비밀번호의 잠금",dice:[{type:"방어",min:3,max:6},{type:"관통",min:2,max:4}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1."},
      {name:"담합한 입찰표",dice:[{type:"타격",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"hit",give:"bleed",n:1}],text:"[적중] 출혈 1."}],
    big:{name:"공정을 해친 낙찰",dice:[{type:"관통",min:6,max:10},{type:"타격",min:3,max:6}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."}},
  "business-means":{names:["공무를 사칭한 위계","구멍 난 심사","끊이지 않는 전화벨"],bigName:"압박과 속임의 합주",atk:"참격",alt:"타격",
    pages:[{name:"공무를 사칭한 위계",dice:[{type:"참격",min:2,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"구멍 난 심사",dice:[{type:"방어",min:3,max:6},{type:"회피",min:2,max:4}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"끊이지 않는 전화벨",dice:[{type:"타격",min:2,max:5},{type:"관통",min:2,max:4}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."}],
    big:{name:"압박과 속임의 합주",dice:[{type:"타격",min:7,max:11},{type:"참격",min:3,max:6}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."}},
  "business-dispute":{names:["구호를 외치는 깃발","멈춰 선 작업장","굳게 닫힌 철문"],bigName:"쟁의와 폐쇄의 대치",atk:"타격",alt:"참격",
    pages:[{name:"구호를 외치는 깃발",dice:[{type:"타격",min:2,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"멈춰 선 작업장",dice:[{type:"방어",min:3,max:6},{type:"참격",min:2,max:4}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"굳게 닫힌 철문",dice:[{type:"관통",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1."}],
    big:{name:"쟁의와 폐쇄의 대치",dice:[{type:"타격",min:7,max:11},{type:"관통",min:3,max:6}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."}},
  "residence-intrusion":{names:["평온을 깨는 불청객","문고리를 당기는 손","버티는 투숙객"],bigName:"평온을 무너뜨린 침입",atk:"관통",alt:"타격",
    pages:[{name:"평온을 깨는 불청객",dice:[{type:"관통",min:2,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"문고리를 당기는 손",dice:[{type:"관통",min:2,max:4},{type:"회피",min:3,max:5}],fx:[{on:"use",give:"haste",n:1,to:"self"}],text:"[사용 시] 다음 막 신속 1."},
      {name:"버티는 투숙객",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:4}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."}],
    big:{name:"평온을 무너뜨린 침입",dice:[{type:"관통",min:7,max:11},{type:"타격",min:3,max:6}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."}},
  "business-boss":{names:["보호가치의 군주","위계와 위력의 쌍두","쟁의의 철문"],bigName:"업무방해죄의 대심판",atk:"관통",alt:"타격",
    pages:[{name:"보호가치를 묻는 왕관",dice:[{type:"참격",min:2,max:5}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"속임과 압박의 두 얼굴",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:5}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"닫힌 철문의 파수",dice:[{type:"관통",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1."}],
    big:{name:"업무방해죄의 대심판",dice:[{type:"타격",min:7,max:11},{type:"참격",min:3,max:6}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."}},
  "property-theft":{names:["몰래 쥔 손","빼돌린 짐","남의 지배"],bigName:"불법영득의 의사",atk:"관통",alt:"참격"},
  "theft-intent":{names:["더듬는 손끝","돌려주지 않는 손","캐낸 입목"],bigName:"야간의 착수",atk:"관통",alt:"타격"},
  "aggravated-theft":{names:["해 진 뒤의 문고리","망보는 눈길","버릇이 된 손놀림"],bigName:"합동의 밤",atk:"참격",alt:"관통"},
  /* 강도죄(2026-12-11): 깔기 → 거두기 — 날치기·주먹이 출혈·허약을 깔고, 큰 일격 「강취」는 출혈 걸린 사서에게 위력 +3 */
  robbery:{names:["반항을 누르는 주먹","끌고 가는 날치기","인질을 쥔 손"],bigName:"강취",atk:"타격",alt:"관통",
    pages:[{name:"반항을 누르는 주먹",dice:[{type:"타격",min:3,max:6}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."},
      {name:"끌고 가는 날치기",dice:[{type:"관통",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."},
      {name:"인질을 쥔 손",dice:[{type:"방어",min:3,max:6},{type:"타격",min:3,max:6}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."}],
    big:{name:"강취",dice:[{type:"타격",min:7,max:11},{type:"관통",min:3,max:6}],power:{when:"foeBleed",add:3},text:"[상대 출혈] 위력 +3."}},
  /* 준강도·강도살인치사·강도강간(2026-12-16): 체포 면탈 — 우두머리가 체력 절반 아래면 주사위 +1(정답이면 신병 확보로 풀림), 적 책장은 마비·힘·속박 */
  "quasi-robbery":{names:["붙잡히자 휘두르는 손","면탈을 꾀한 살의","강도의 기회"],bigName:"체포 면탈",atk:"타격",alt:"참격",
    pages:[{name:"붙잡히자 휘두르는 손",dice:[{type:"타격",min:3,max:6}],fx:[{on:"hit",give:"para",n:1}],text:"[적중] 다음 막 마비 1."},
      {name:"면탈을 꾀한 살의",dice:[{type:"참격",min:2,max:5},{type:"방어",min:3,max:5}],fx:[{on:"win",give:"str",n:1,to:"self"}],text:"[합 승리] 다음 막 힘 1."},
      {name:"강도의 기회",dice:[{type:"관통",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1."}],
    big:{name:"체포 면탈",dice:[{type:"타격",min:7,max:11},{type:"참격",min:3,max:6}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."}},
  "robbery-boss":{names:["반항을 꺾는 붉은 손","흉기를 든 밤손님","면탈 끝의 해골"],bigName:"피로 치른 강취",atk:"타격",alt:"참격",
    pages:[{name:"억누르는 손아귀",dice:[{type:"타격",min:2,max:5}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."},
      {name:"밤의 칼날",dice:[{type:"참격",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"hit",give:"bleed",n:1}],text:"[적중] 출혈 1."},
      {name:"면탈의 일격",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:5}],fx:[{on:"win",give:"str",n:1,to:"self"}],text:"[합 승리] 다음 막 힘 1."}],
    big:{name:"피로 치른 강취",dice:[{type:"타격",min:7,max:11},{type:"참격",min:3,max:6}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."}},
  "theft-boss":{names:["점유를 삼키는 폭군","모래시계를 인 사슴","밤을 나눠 든 무리"],bigName:"절도죄의 대장부",atk:"관통",alt:"참격",
    pages:[{name:"남의 지배를 쥔 이빨",dice:[{type:"관통",min:2,max:5}],fx:[{on:"hit",give:"bind",n:1}],text:"[적중] 다음 막 속박 1."},
      {name:"거꾸로 흐르는 모래",dice:[{type:"방어",min:3,max:6},{type:"관통",min:2,max:5}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"나눠 든 등불",dice:[{type:"참격",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"hit",give:"bleed",n:1}],text:"[적중] 출혈 1."}],
    big:{name:"절도죄의 대장부",dice:[{type:"관통",min:7,max:11},{type:"참격",min:3,max:6}],fx:[{on:"hit",give:"bleed",n:2}],text:"[적중] 출혈 2."}},
  /* AI란 무엇인가(2026-12-19): 헷갈림 쌍 — 규칙 기반(자판기) ↔ 학습 기반(만 장을 본 눈), 한쪽 문제를 틀리면 다른 쪽 회복 */
  "what-is-ai":{names:["만 장을 본 눈","일일이 적힌 자판기","한 판만 아는 기계"],bigName:"그럴듯한 오답",atk:"관통",alt:"타격",
    pages:[{name:"패턴을 잡는 눈",dice:[{type:"관통",min:3,max:6}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"적힌 대로의 응답",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:5}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"한 수만 두는 팔",dice:[{type:"타격",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1."}],
    big:{name:"그럴듯한 오답",dice:[{type:"관통",min:6,max:10},{type:"타격",min:3,max:6}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."}},
  "ml-vs-dl":{names:["겹겹이 쌓인 신경망","단서를 받아 적는 조수","세 겹 인형"],bigName:"블랙박스",atk:"타격",alt:"관통",
    pages:[{name:"선에서 귀까지",dice:[{type:"관통",min:2,max:5},{type:"타격",min:2,max:4}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."},
      {name:"받아 적은 단서",dice:[{type:"방어",min:3,max:6}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"한 겹 더 연 인형",dice:[{type:"타격",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"use",give:"bind",n:1}],text:"[사용 시] 다음 막 속박 1."}],
    big:{name:"블랙박스",dice:[{type:"타격",min:6,max:10},{type:"관통",min:3,max:6}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."}},
  "data-learning":{names:["문제집을 삼킨 개구리","정답표를 붙이는 집게","다이얼을 맞추는 연습생"],bigName:"통째로 외운 답",atk:"타격",alt:"관통",
    pages:[{name:"본 적 있는 문제",dice:[{type:"타격",min:2,max:5},{type:"회피",min:3,max:5}],fx:[{on:"win",give:"haste",n:1,to:"self"}],text:"[합 승리] 다음 막 신속 1."},
      {name:"딱 붙은 정답표",dice:[{type:"관통",min:3,max:6}],fx:[{on:"hit",give:"bind",n:1}],text:"[적중] 다음 막 속박 1."},
      {name:"빗나간 만큼 한 칸",dice:[{type:"타격",min:2,max:5},{type:"방어",min:3,max:5}],fx:[{on:"lose",give:"str",n:1,to:"self"}],text:"[합 패배] 다음 막 힘 1."}],
    big:{name:"통째로 외운 답",dice:[{type:"타격",min:6,max:10},{type:"참격",min:3,max:6}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."}},
  "learning-types":{names:["정답지를 쥔 선생","단추를 삼킨 덩어리","간식을 기다리는 개"],bigName:"빨간 펜의 총채점",atk:"참격",alt:"타격",
    pages:[{name:"틀린 곳에 긋는 줄",dice:[{type:"참격",min:3,max:6}],fx:[{on:"hit",give:"feeble",n:1}],text:"[적중] 다음 막 허약 1."},
      {name:"비슷한 것끼리",dice:[{type:"방어",min:3,max:6},{type:"타격",min:2,max:4}],fx:[{on:"win",give:"prot",n:1,to:"self"}],text:"[합 승리] 다음 막 보호 1."},
      {name:"한 번 더 해 보기",dice:[{type:"타격",min:2,max:5},{type:"관통",min:2,max:4}],text:""}],
    big:{name:"빨간 펜의 총채점",dice:[{type:"참격",min:6,max:10},{type:"관통",min:3,max:6}],fx:[{on:"hit",give:"frag",n:1}],text:"[적중] 다음 막 무방비 1."}},
  "neural-network":{names:["소풍을 셈하는 계산기","작은 소리를 자르는 문","층층이 넘기는 서랍장"],bigName:"엉터리로 맞춘 다이얼",atk:"타격",alt:"관통",
    pages:[{name:"갈까, 말까",dice:[{type:"타격",min:2,max:5},{type:"방어",min:3,max:5}],fx:[{on:"win",give:"str",n:1,to:"self"}],text:"[합 승리] 다음 막 힘 1."},
      {name:"잘려 나간 신호",dice:[{type:"방어",min:3,max:6}],fx:[{on:"win",give:"feeble",n:1}],text:"[합 승리] 다음 막 허약 1."},
      {name:"다음 칸으로",dice:[{type:"관통",min:2,max:5},{type:"타격",min:2,max:4}],fx:[{on:"use",give:"haste",n:1,to:"self"}],text:"[사용 시] 다음 막 신속 1."}],
    big:{name:"엉터리로 맞춘 다이얼",dice:[{type:"타격",min:6,max:10},{type:"관통",min:3,max:6}],fx:[{on:"hit",give:"bind",n:1}],text:"[적중] 다음 막 속박 1."}}
};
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
function checkShort(input,q){
  const n=normAns(input); if(!n) return false;
  const list=[q.answer].concat(q.accept||[]).map(normAns).filter(Boolean);
  return list.some(a=>{
    if(n===a) return true;
    if(a.length<2) return false;
    const i=n.indexOf(a); if(i<0||n.length>a.length*2+2) return false;
    if(/\d/.test(a[0])&&i>0&&/\d/.test(n[i-1])) return false;
    if(/\d/.test(a[a.length-1])&&/\d/.test(n[i+a.length]||"")) return false;
    return true;
  });
}
/*ENGINE-END*/

/* 핵심/고난도 문항 (예시 데이터) — 손님의 큰 공격 책장과 묶여 있다.
   type:"mc" 는 헷갈리는 보기의 4지선다, type:"short" 는 주관식(answer + accept 동의어, 띄어쓰기/대소문자 무시). */
const KEY_QUESTIONS={
  beccaria:[
    {id:"beccaria-k0",type:"mc",hard:true,prompt:"다음 중 베카리아의 입장과 가장 거리가 먼 것은?",
      options:["형벌의 목적은 예방이다","고문과 사형에 반대한다","형벌의 목적은 복수(응보)다","인간은 비용과 이익을 따져 행동한다"],correctIndex:2},
    {id:"beccaria-k1",type:"short",hard:true,prompt:"1764년 『범죄와 형벌』을 쓴 고전주의 학파의 학자 이름은?",
      answer:"베카리아",accept:["체사레 베카리아","체사레베카리아","베까리아","beccaria","cesare beccaria"]}
  ],
  "three-conditions":[
    {id:"three-conditions-k0",type:"mc",hard:true,prompt:"억제 효과를 높이려는 방안으로 베카리아의 주장에 가장 잘 맞는 것은?",
      options:["형량을 두 배로 올린다","적발과 처벌이 확실하고 신속하게 이뤄지게 한다","판사의 재량을 넓힌다","공개적으로 고문한다"],correctIndex:1},
    {id:"three-conditions-k1",type:"short",hard:true,prompt:"형벌이 범죄의 무게에 맞아야 한다는 조건을 무엇이라 하는가? (○○성)",
      answer:"비례성",accept:["비례","비례의 원칙","비례원칙","proportionality"]}
  ],
  bentham:[
    {id:"bentham-k0",type:"mc",hard:true,prompt:"벤담의 쾌락 계산에 따라 범죄를 막으려면?",
      options:["형벌의 고통이 범죄의 쾌락을 조금 넘게 한다","형벌의 고통을 범죄 쾌락의 몇 배로 키운다","형벌을 없앤다","범죄자를 신분별로 나눈다"],correctIndex:0},
    {id:"bentham-k1",type:"short",hard:true,prompt:"벤담이 구상한, 한 명의 감시자가 모든 수감자를 볼 수 있는 원형 감옥의 이름은?",
      answer:"파놉티콘",accept:["판옵티콘","팬옵티콘","panopticon"]}
  ],
  legality:[
    {id:"legality-k0",type:"mc",hard:true,prompt:"다음 중 죄형법정주의에 가장 잘 맞는 판단은?",
      options:["법에 정해지지 않은 행위는 판사가 나쁘게 보더라도 처벌할 수 없다","판사가 사건마다 상황을 보고 형벌을 정한다","범죄가 일어난 뒤에 만든 법으로 형벌을 정한다","신분이 높은 사람은 형을 줄여 준다"],correctIndex:0},
    {id:"legality-k1",type:"short",hard:true,prompt:"범죄와 형벌은 미리 법률로 정해져 있어야 한다는 원칙의 이름은?",
      answer:"죄형법정주의",accept:["죄형법정","죄형 법정주의"]}
  ],
  deterrence:[
    {id:"deterrence-k0",type:"mc",hard:true,prompt:"억제 연구가 일관되게 더 효과적이라고 본 방법은?",
      options:["잡힐 확률(확실성)을 높인다","형량을 높인다","재판을 늦춘다","판사의 재량을 넓힌다"],correctIndex:0},
    {id:"deterrence-k1",type:"short",hard:true,prompt:"폭행에서 살인으로 나아가지 않도록 범죄의 무게에 비례해 처벌한다는 원리는?",
      answer:"한계 억제",accept:["한계억제","marginal deterrence"]}
  ],
  limits:[
    {id:"limits-k0",type:"mc",hard:true,prompt:"형법 제10조의 내용을 바르게 짝지은 것은?",
      options:["심신상실은 벌하지 않고, 심신미약은 형을 감경할 수 있다","심신상실은 형을 감경하고, 심신미약은 벌하지 않는다","심신상실과 심신미약 모두 벌하지 않는다","심신상실과 심신미약 모두 감경할 수 없다"],correctIndex:0},
    {id:"limits-k1",type:"short",hard:true,prompt:"1848년 전전두엽 손상 사례로 언급된 인물의 이름은?",
      answer:"피니어스 게이지",accept:["피니어스게이지","게이지","phineas gage","gage","피니아스 게이지"]}
  ],
  pomodoro:[
    {id:"pomodoro-k0",type:"mc",hard:true,prompt:"포모도로 집중 세트 도중 급한 메시지가 왔다. 기법에 가장 충실한 행동은?",
      options:["세트를 끝낸 뒤 쉬는 시간에 확인한다","타이머를 멈추고 1분만 답한 뒤 이어서 센다","급하면 세트를 유지한 채 틈틈이 답한다","세트를 버리고 처음부터 다시 센다"],correctIndex:0},
    {id:"pomodoro-k1",type:"short",hard:true,prompt:"포모도로에서 집중 세트 하나가 끝날 때마다 갖는 짧은 휴식은 보통 몇 분? (숫자+분)",
      answer:"5분",accept:["5","오분","5min","5분간","5분정도"]}
  ],
  "active-recall":[
    {id:"active-recall-k0",type:"mc",hard:true,prompt:"다음 중 '능동적 회상'에 해당하지 않는 것은?",
      options:["백지에 아는 것을 써 보기","스스로 문제를 만들어 풀기","형광펜으로 핵심 문장을 표시하기","책을 덮고 핵심 개념을 설명해 보기"],correctIndex:2},
    {id:"active-recall-k1",type:"short",hard:true,prompt:"자료를 덮고 기억에서 꺼내 보는 연습으로 기억을 강화하는 학습법의 이름은?",
      answer:"능동적 회상",accept:["능동회상","능동적회상","인출연습","인출 연습","active recall","retrieval practice"]}
  ],
  "spaced-repetition":[
    {id:"spaced-repetition-k0",type:"mc",hard:true,prompt:"간격 반복에서 효과적인 복습 간격으로 가장 알맞은 것은?",
      options:["처음에는 짧게, 점점 길게 늘린다","매일 똑같은 간격으로 유지한다","점점 짧게 줄여 나간다","시험 전날에 몰아서 한다"],correctIndex:0},
    {id:"spaced-repetition-k1",type:"short",hard:true,prompt:"1일 후, 3일 후, 1주일 후처럼 시간을 두고 다시 복습하는 학습법의 이름은?",
      answer:"간격 반복",accept:["간격반복","분산학습","분산 학습","분산복습","spaced repetition","spacedrepetition"]}
  ],
  metacognition:[
    {id:"metacognition-k0",type:"mc",hard:true,prompt:"메타인지가 높은 학습자의 행동으로 가장 알맞은 것은?",
      options:["다 읽었으니 안다고 느끼고 넘어간다","모르는 부분을 스스로 점검해 계획을 고친다","맞힌 문제만 다시 풀어 본다","어려운 부분은 건너뛰고 쉬운 곳만 반복한다"],correctIndex:1},
    {id:"metacognition-k1",type:"short",hard:true,prompt:"자신이 무엇을 알고 모르는지 스스로 점검하고 조절하는 사고를 한 단어로 하면?",
      answer:"메타인지",accept:["메타 인지","상위인지","metacognition","메타인지능력"]}
  ],
  "defamation-truth":[
    {id:"defamation-truth-k0",type:"mc",hard:true,prompt:"형법 제310조의 진실성·공익성 입증에 관한 설명으로 옳은 것은?",
      options:["검사가 엄격한 증명으로 입증해야 한다","피고인이 입증해야 하고, 자유로운 증명으로 족하다","피고인이 입증해야 하고, 엄격한 증명이 필요하다","검사가 입증하되, 자유로운 증명으로 족하다"],correctIndex:1},
    {id:"defamation-truth-k1",type:"short",hard:true,prompt:"형법 제310조가 상관 명예훼손(제64조 제3항)에 유추적용되는 법률의 이름은?",
      answer:"군형법",accept:["군 형법","군형법 제64조 제3항","군형법64조3항","군형법 제64조"]}
  ],
  insult:[
    {id:"insult-k0",type:"mc",hard:true,prompt:"\"자식을 범죄 방패로 쓰시다니 대~단하십니다\", \"기레기\" 같은 표현에 대한 설명으로 옳은 것은?",
      options:["공익 목적이 인정되어 무죄다","구체적 사실을 적시했으므로 명예훼손죄다","모욕적이어서 구성요건은 성립하지만, 사회상규 범위 안이라 위법성이 없어 무죄다","모욕적이지 않아 구성요건에 해당하지 않는다"],correctIndex:2},
    {id:"insult-k1",type:"short",hard:true,prompt:"모욕죄처럼 피해자의 고소가 있어야 공소를 제기할 수 있는 범죄를 무엇이라 하는가?",
      answer:"친고죄",accept:["친고","친고 죄"]}
  ],
  "business-value":[
    {id:"business-value-k0",type:"mc",hard:true,prompt:"다음 중 옳은 설명은?",
      options:["위력으로 공무를 방해하면 업무방해죄가 성립한다","의료 자격 없는 자의 의료행위를 방해하면 업무방해죄가 성립한다","업무의 기초가 된 계약이 적법하지 않으면 업무방해죄는 언제나 성립하지 않는다","의료자격 없는 자에게 고용된 의료인의 의료행위를 방해하면 업무방해죄가 성립한다"],correctIndex:3},
    {id:"business-value-k1",type:"short",hard:true,prompt:"업무의 기초가 된 계약·행정이 적법하지 않아도 성립할 수 있지만, 이것을 어긴 업무는 보호가치가 없어 업무방해죄가 성립하지 않는다. ‘이것’은 무엇인가?",
      answer:"형사법",accept:["형사법을 어김","형사법 위반","형사법위반"]}
  ],
  "credit-bid":[
    {id:"credit-bid-k0",type:"mc",hard:true,prompt:"다음 중 컴퓨터 등 장애업무방해죄가 성립하는 것은?",
      options:["동의로 설치된 프로그램이 그 컴퓨터에서 광고를 삽입한 경우","비밀번호를 알려 주지 않은 경우","허위 트래픽으로 순위를 조작한 경우(순위 변동이 없어도)","동의로 설치된 프로그램이 사이트에 이미 삽입된 광고를 대체한 경우"],correctIndex:2},
    {id:"credit-bid-k1",type:"short",hard:true,prompt:"컴퓨터 등 장애업무방해죄에서 컴퓨터 장애는 (    ) 발생해야 하지만, 그로 인한 업무방해는 위험만으로 충분하다.",
      answer:"실제로",accept:["실제","실제로 발생","실발생"]}
  ],
  "business-means":[
    {id:"business-means-k0",type:"mc",hard:true,prompt:"다음 중 옳은 설명은?",
      options:["국립대학의 업무를 위계로 조작하면 업무방해죄가 성립한다","사립대학의 업무를 위계로 조작하면 공무방해가 성립한다","논문에 공동저자를 끼워 넣어 부교수 임용 심사를 속이면 업무방해죄가 성립한다","외국 공무를 위계로 방해해도 업무방해죄는 성립하지 않는다"],correctIndex:2},
    {id:"business-means-k1",type:"short",hard:true,prompt:"대학의 업무를 위계로 조작한 경우, 사립대학은 업무방해로, 국립대학은 (    )방해로 다룬다.",
      answer:"공무",accept:["공무방해","공무집행","공무집행방해","공무 방해"]}
  ],
  "business-dispute":[
    {id:"business-dispute-k0",type:"mc",hard:true,prompt:"다음 중 옳은 설명은?",
      options:["서면 신고 의무를 지키지 않은 쟁의는 과태료와 별개로 업무방해죄도 당연히 성립한다","찬반투표를 위한 작업 중단은 업무방해죄가 성립한다","구조조정에 반대하는 목적의 쟁의는 업무방해죄가 성립한다","현재 판례는 쟁의행위를 구성요건에는 해당하지만 위법성이 조각된다고 본다"],correctIndex:2},
    {id:"business-dispute-k1",type:"short",hard:true,prompt:"쟁의에 대항한 적법한 직장폐쇄 뒤, 퇴거 요청에 불응하면 (    )죄, 침입하면 주거침입죄가 성립한다.",
      answer:"퇴거불응",accept:["퇴거불응죄","퇴거 불응","퇴거 불응죄"]}
  ],
  "residence-intrusion":[
    {id:"residence-intrusion-k0",type:"mc",hard:true,prompt:"다음 중 판례상 주거(건조물)침입죄가 성립하는 것은?",
      options:["도청장치를 설치하려고 손님인 척 들어간 경우","무인 편의점에 절도 목적으로 들어간 경우","매우 거대한 골리앗 크레인에 올라가 점거·농성한 경우","계약이 해제된 뒤 매수인이 잠가 둔 건물에 매도인이 들어간 경우"],correctIndex:2},
    {id:"residence-intrusion-k1",type:"short",hard:true,prompt:"주거침입죄의 보호법익은 주거권이 아니라 주거의 사실상 (    )이다.",answer:"평온",accept:["평온함"]}
  ],
  "business-boss":[
    {id:"business-boss-k0",type:"mc",hard:true,prompt:"업무방해죄가 성립하는 것끼리 묶은 것은? ① 대여 계약이 만료된 자영업을 방해 ② 우리나라 공무를 위계로 방해 ③ 구조조정에 반대하는 목적의 쟁의 ④ 찬반투표를 위한 작업 중단",
      options:["①③","①②","②④","③④"],correctIndex:0},
    {id:"business-boss-k1",type:"short",hard:true,prompt:"업무방해죄의 ‘업무’로 보호받으려면 (    )가 있어야 하며, 성매매 알선처럼 형사법을 어긴 업무에는 이것이 없다.",
      answer:"보호가치",accept:["보호 가치"]}
  ],
  "property-theft":[
    {id:"property-theft-k0",type:"mc",hard:true,prompt:"남의 현금카드를 빼앗아 현금을 인출했을 때, 인출한 현금에 대한 절도죄가 따로 성립하는지로 옳은 것은?",
      options:["강취면 따로 성립, 갈취면 따로 성립하지 않음","강취·갈취 모두 따로 성립","강취·갈취 모두 따로 성립하지 않음","갈취면 따로 성립, 강취면 따로 성립하지 않음"],correctIndex:0},
    {id:"property-theft-k1",type:"short",hard:true,prompt:"불법영득의사 없이 남의 물건을 잠깐 쓰고 돌려놓는 것으로, 신용카드·현금카드·도장은 여기에 해당해 절도가 아니지만 예금통장은 해당하지 않는다. 이것을 무엇이라 하나?",answer:"사용절도",accept:["사용 절도"]}
  ],
  "theft-intent":[
    {id:"theft-intent-k0",type:"mc",hard:true,prompt:"낮에 남의 집 문을 부수고 들어가 훔칠 물건을 찾던 중 붙잡혔다. 절도의 실행의 착수 시기는?",
      options:["문을 부수기 시작한 때","문을 다 부수고 집에 들어간 때","집 안에서 물색을 시작한 때","물건을 들어 올린 때"],correctIndex:2},
    {id:"theft-intent-k1",type:"short",hard:true,prompt:"살해 증거를 없애려고 피해자의 물건을 가져간 경우 절도죄가 되지 않는 것은 (    )가 없기 때문이다.",answer:"불법영득의사",accept:["불법영득의 의사","불법 영득 의사","영득의사"]}
  ],
  "aggravated-theft":[
    {id:"aggravated-theft-k0",type:"mc",hard:true,prompt:"다음 중 야간주거침입절도죄나 특수절도죄가 성립하는 것은?",
      options:["주간에 들어가 숨어 있다가 밤에 훔쳐 달아난 경우","야간에 창문과 방충망을 창틀에서 떼어 내고 들어가 훔친 경우","공범이 가까운 곳에서 대기하는 사이 훔친 경우","드라이버를 들고 들어가 훔친 경우"],correctIndex:2},
    {id:"aggravated-theft-k1",type:"short",hard:true,prompt:"상습절도를 저지르려고 주거에 침입했다면, 주거침입죄와 상습절도죄는 (    ) 관계다.",answer:"실체적 경합",accept:["실체적경합","실체적 경합범","경합범"]}
  ],
  robbery:[
    {id:"robbery-k0",type:"mc",hard:true,prompt:"다음 중 강도죄가 성립하는 것은?",
      options:["날치기 중 저지하던 피해자가 넘어진 경우","날치기 중 저지하는 피해자를 끌고 다닌 경우","강도의 의사 없이 폭행한 뒤 피해자 모르게 우발적으로 물건을 가져간 경우","현금카드를 갈취해 현금을 인출한 경우"],correctIndex:1},
    {id:"robbery-k1",type:"short",hard:true,prompt:"강도죄는 폭행·협박으로 상대의 (    )을 억압한 뒤 재물을 탈취해야 성립한다.",answer:"반항",accept:["반항의사","반항 의사"]}
  ],
  "quasi-robbery":[
    {id:"quasi-robbery-k0",type:"mc",hard:true,prompt:"준강도에서 기수·미수를 판정하는 시점과 흉기 소지를 판정하는 시점을 바르게 짝지은 것은?",
      options:["기수 — 절도할 때 / 흉기 — 폭행할 때","기수 — 폭행할 때 / 흉기 — 절도할 때","기수 — 절도할 때 / 흉기 — 절도할 때","기수 — 폭행할 때 / 흉기 — 폭행할 때"],correctIndex:0},
    {id:"quasi-robbery-k1",type:"short",hard:true,prompt:"준강도의 주체는 적어도 (    )의 실행에 착수한 이후여야 한다.",answer:"절도",accept:["절도죄"]}
  ],
  "robbery-boss":[
    {id:"robbery-boss-k0",type:"mc",hard:true,prompt:"죄책을 바르게 이은 것은?",options:["강간을 마친 뒤 재물을 빼앗음 — 강도강간죄","절도에 착수한 뒤 체포를 면하려 폭행함 — 준강도죄","술값을 면하려 도주하며 주인을 다치게 함 — 준강도상해죄","공범 1인의 살인을 다른 공범은 예견할 수만 있었음 — 강도살인죄"],correctIndex:1},
    {id:"robbery-boss-k1",type:"short",hard:true,prompt:"강도 공범 중 1인이 살인했고 다른 공범과 살의의 공모까지 있었다면, 다른 공범도 (    )죄다.",answer:"강도살인",accept:["강도 살인","강도살인죄"]}
  ],
  "theft-boss":[
    {id:"theft-boss-k0",type:"mc",hard:true,prompt:"절도죄가 성립하는 것끼리 묶은 것은? ① 당구장에 떨어진 남의 금반지를 가져감 ② 배달 기사가 배달 중인 음식을 빼돌림 ③ 남의 신용카드를 쓰고 제자리에 둠 ④ 수탁받은 화물의 포장을 풀고 일부를 빼냄",
      options:["①②","①④","②③","③④"],correctIndex:1,fixed:true},
    {id:"theft-boss-k1",type:"short",hard:true,prompt:"절도죄가 되려면 타인 소유·타인 점유의 물건이라는 것 말고도, 주관적으로 (    )가 있어야 한다.",answer:"불법영득의사",accept:["불법영득의 의사","불법 영득 의사","영득의사"]}
  ],
  "what-is-ai":[
    {id:"what-is-ai-k0",type:"mc",hard:true,prompt:"AI에 대한 설명으로 옳은 것은?",
      options:["바둑 AI처럼 한 분야에서 사람보다 잘하면 강한 AI다","규칙 기반 방식은 예시를 많이 보여 줄수록 스스로 규칙을 찾는다","요즘 AI는 대부분 예시에서 스스로 배우며, 지금 쓰는 AI는 전부 약한 AI다","지금 AI는 통계적 패턴을 쓰기 때문에 틀리는 일이 없다"],correctIndex:2},
    {id:"what-is-ai-k1",type:"short",hard:true,prompt:"AI의 3요소: 교재 = 데이터, 공부 방법 = 알고리즘, 체력 = (    )",answer:"컴퓨팅",accept:["GPU","컴퓨팅(GPU)","컴퓨팅 파워","컴퓨팅파워"]}
  ],
  "ml-vs-dl":[
    {id:"ml-vs-dl-k0",type:"mc",hard:true,prompt:"머신러닝과 딥러닝에 대한 설명으로 옳은 것은?",options:["딥러닝의 '딥'은 생각이 깊다는 뜻이다","딥러닝은 데이터가 아주 많이 필요하고 계산이 무거워 GPU가 필요하다","전통 머신러닝은 사진·소리·글에서 특히 강하다","머신러닝은 AI에 들어가지 않는 별개의 기술이다"],correctIndex:1},
    {id:"ml-vs-dl-k1",type:"short",hard:true,prompt:"머신러닝은 데이터로 배우고, 딥러닝은 (    ) 찾기까지 스스로 한다.",answer:"단서",accept:["특징","특징(feature)","feature","단서(특징)"]}
  ],
  "data-learning":[
    {id:"data-learning-k0",type:"mc",hard:true,prompt:"데이터와 학습에 대한 설명으로 옳은 것은?",options:["훈련 데이터에서 만점이면 새 문제에서도 만점이라고 봐도 된다","검증 데이터는 학습이 다 끝난 뒤 딱 한 번 보는 최종 시험이다","파라미터는 데이터에 붙은 정답표를 말한다","정답과 비교해 틀린 만큼 파라미터를 조정하기를 되풀이한 결과물이 모델이다"],correctIndex:3},
    {id:"data-learning-k1",type:"short",hard:true,prompt:"훈련 데이터는 문제집, 검증 데이터는 모의고사, 학습 중에 절대 보여 주지 않는 최종 수능은 (    ) 데이터다.",answer:"시험",accept:["test","테스트","시험 데이터","테스트 데이터","시험(test)"]}
  ],
  "learning-types":[
    {id:"learning-types-k0",type:"mc",hard:true,prompt:"세 가지 학습이 받는 것을 바르게 짝지은 것은?",options:["지도 = 문제만 / 비지도 = 문제 + 정답 / 강화 = 행동 + 보상","지도 = 문제 + 정답 / 비지도 = 문제만 / 강화 = 행동 + 보상","지도 = 행동 + 보상 / 비지도 = 문제만 / 강화 = 문제 + 정답","지도 = 문제 + 정답 / 비지도 = 행동 + 보상 / 강화 = 문제만"],correctIndex:1},
    {id:"learning-types-k1",type:"short",hard:true,prompt:"요즘 거대 언어 모델의 핵심으로, 정답을 데이터 자체에서 만들어 내는 방식은 (    )학습이다.",answer:"자기지도",accept:["자기지도학습","자기 지도 학습","self-supervised","self-supervised learning"]}
  ],
  "neural-network":[
    {id:"neural-network-k0",type:"mc",hard:true,prompt:"신경망에 대한 설명으로 옳은 것은?",options:["출력층은 데이터가 처음 들어오는 곳이다","활성화 함수가 없어도 층만 많으면 곡선 같은 패턴을 배운다","순전파는 답이 출력층에서 입력층으로 거꾸로 흐르는 과정이다","학습은 층 수가 아니라 가중치와 편향의 값을 맞추는 일이다"],correctIndex:3},
    {id:"neural-network-k1",type:"short",hard:true,prompt:"뉴런의 계산: (입력 × 가중치)를 다 더하고 + (    )",answer:"편향",accept:["bias","편향(bias)","바이어스"]}
  ]
};
function keyQsOf(g){
  const list=g.keyQuestions||KEY_QUESTIONS[g.id];
  if(list&&list.length) return list;
  const q=(g.questions||[]).filter(x=>x.type==="mc").slice(-1)[0]||g.questions[0];
  return [{...q,hard:true}];
}




/* ---------- Web Audio ---------- */

const BOOK_COVER_N=35; /* 1~8 첫 시트(9번째 워터마크 뺌), 9~35 2026-12-16 두 시트(만화풍 한 권 뺌) */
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
