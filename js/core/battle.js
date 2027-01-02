/* 개념의 서고 — 다대다 전투 엔진(화면 없음). 화면은 이 파일의 함수·Game.battle 만 부른다. */
/* ===================== 다대다 접대 (Library of Ruina식) — 전투/시스템 담당 =====================
   켜기: URL ?multi=1 또는 save.multiBattle=true (__studyGame.battleApi.enable(true)). 꺼져 있으면 기존 1:1 접대 그대로.
   막 순서: question → assign → resolve → (다음 막 question | end)
   공개 상태 모양(방에 알린 그대로): window.__studyGame.battle
     {scene, phase, question:{fromUnit,id,answered,correct},
      units:[{id, side, slot, libId?, key?, topic?, name, hp, maxHp, stagger, maxStagger, staggered, light, maxLight, emotion,
              status:[{id,stacks,turns}], dice:[{speed, card, target:{unit,die}|null}]}]}
   무대 그리기·조작은 assets/ui/battle-stage.js (UI/UX 담당). 기믹 훅: MB_HOOKS.onSceneStart/onSceneEnd/onAnswer/onClash */
const MB={ allyDice:2, allySpeed:[2,5], leaderSpeed:[2,6], followerSpeed:[1,5], followerHp:.5, followerSt:.6, followerDie:-1,
  maxEnemies:5, ENEMY_MAX:3, stepMs:520,
  /* 다대다 전용 체력·흐트러짐 (1:1 COMBAT.playerStartHp/guestHp 등과 별개).
     2026-12-09 Ruina 정렬 재설계(docs/superpowers/specs/2026-12-09-ruina-alignment-design.md): 사서 수 보정 전부 없음. 적은 손님마다 고정(사서 3명 기준),
       사서 1~2명이면 그냥 어렵다. 숫자는 모두 주사위 단위, 적 하나 체력 ≈ 사서 체력의 0.5~1.5배.
     사서: 장서복(핵심 책장) stats {hp, st, speed, dice} (없으면 KEY_BASE) + 기프트·장서복 효과 hp. 감정 emoDieAt 이상이면 속도 주사위 +1.
     적 하나 체력 = (unitHp + perQ × 그 적이 맡은 문제 수) × (우두머리 leaderHp) × weakHp[weakness] × (1 + floorStep×층 순서) × guest.enemyHpMul(특별한 손님만).
       문제를 나눠 갖는 대신 적마다 바탕 체력이 있어 작은 손님의 적도 사서와 비슷한 크기(옛 방식은 8~20).
     흐트러짐 = 체력 × leaderSt / followerSt (우두머리는 한 판에 한 번쯤 흐트러지게). */
  KEY_BASE:{ hp:60, st:25, speed:[2,5], dice:2 }, emoDieAt:4, allyDiceMax:4,
  /* 감정(2026-12-12 큐 양: 라오루식 + 문제 B안). 사서·적 모두 감정 코인을 모은다:
     긍정 = 합 한 줄 승리·체력 피해 주기(교환당 1)·적 처치, 부정 = 합 한 줄 패배·체력 피해 받기(교환당 1)·같은 편 쓰러짐.
     정답이면 산 사서마다 긍정 quiz 개 덤. 오답이어도 코인은 그대로. 막이 끝날 때 코인이 need[지금 단계] 이상이면 한 단계 오름(넘친 코인은 이어짐).
     사서: 단계마다 최대 빛 +1·다음 막 빛 +1·책장 +1, emoDieAt 이상이면 속도 주사위 +1. 적: enemyDieAt 이상이면 속도 주사위 +1 */
  EMO:{ need:[6,8,10,12,14], quiz:1, enemyDieAt:4 },   /* need 는 시뮬로: 사서 3·정답률 70% 승률 82%·10.4막(옛 정답 충전 79%·10.9막). 라오루 원래 값 3,3,5,7,9 는 너무 빨라 88%·8.0막 */
  HP:{ unitHp:28, perQ:1, leaderHp:1.2, weakHp:{1:1,2:1,3:0.95}, floorStep:0.05,
       leaderSt:1.1, followerSt:0.7, minHp:6, minSt:4 },
  /* 적 속도 주사위 수: 우두머리 leaderDice[weakness], 졸개 followerDice (최대 3). 사서 수와 무관 */
  /* 값은 시뮬레이션(npm run sim)으로 맞춤. 결과표는 docs/battle.md */
  DICE:{ leaderDice:{1:2,2:2,3:3}, followerDice:1, soloMax:5,
    /* 적 책장 주사위 크기: 1:1 은 GUEST_SCALE[weakness] (1·1.2·1.45). 다대다는 scale[weakness] */
    scale:{1:1,2:1,3:1.15}, bigScale:0.9 },
  /* 각인(2026-12-24)으로 사서가 세지는 만큼 적도: 쓸 수 있는 각인 0→6권에 맞춰 체력·주사위가 이만큼까지 커진다(처음 시작한 저장은 그대로) */
  IM_FOE:{ hp:0.2, dice:0.1 },
  /* 판 길이 보정 (문제 수 Q 기준, 한 막 = 문제 1개). 기본 둘 다 끔 — hold / drain 을 따로 켤 수 있다.
     ① 우두머리는 minRatio×Q 막(올림) 전에는 체력 1에서 버틴다 — 문제가 남았는데 무리가 다 녹지 않게.
     ② Q+grace 막째부터 막이 끝날 때마다 양쪽 모두(사서·적) 최대 체력의 drain×(넘긴 막 수) 를 잃는다 — 문제를 다 냈는데 질질 끌지 않게.
        양쪽에 똑같이 걸어 잘 푼 쪽(체력이 남은 쪽)이 이긴다. 적이 먼저 다 쓰러지면 승리 */
  PACE:{ hold:false, drain:false, minRatio:0.8, grace:0, drainPct:0.15 },
  /* 피해량 = 주사위 값 그대로 (2026-11-19). 숨은 배율 없음: 적·사서 모두 이름 있는 보정(상성 TIER·정답/오답 주사위 범위·
     흐트러짐 중 ×2(치명)·기프트/장서복 dmgPct·staggerPct·정답 흐트러짐 배율·오답 벌점 WRONG)만 곱한다. 체력·흐트러짐도 주사위 단위 */
  /* 오답 막 벌점(다대다 전용, COMBAT.pct 는 그대로): 그 막에 사서가 받는 체력/흐트러짐 피해 × hp / st */
  WRONG:{ hp:2.3, st:2 },
  /* [경계] 「확률의 방」(2026-12-21, 폭주 아키타입, 상주형): 한 막에 사서 폭주가 need 번 이상 터지면 다음 막 손패로. 열리면 접대 끝까지:
     주사위가 둘 이상인 책장은 첫 주사위가 폭주 boom, 원래 폭주 주사위는 폭주 +up(2027-01-02 큐 양: 쉽게 열리게 된 만큼 낮춤). 계산은 place.js mbBoomOf */
  CHANCE:{ need:3, boom:1, up:1 },
  /* 아공간 「핏빛 정원」(2026-12-20 큐 양, docs/design-space.md 연습 ⑱). 책장 fx {on:"use",place:"garden"} 로 연다(적 전원 출혈 중일 때, 접대당 한 번).
     열린 동안: 공격에 맞은 쪽(사서·적 모두, 교환당 한 번) 출혈 +hit, 출혈을 거는 책장에 맞으면 +hit 대신 +bleedHit.
     막 끝(출혈이 줄기 전) 산 적마다 출혈 toll 을 거둔다(정답 막엔 가장 모자란 적 한 명 면제, 면제받은 몫도 꽃에 쌓임, 적이 하나뿐이면 면제 없음). 한 명이라도 못 내면 닫히고, 거둔 출혈(꽃)이 적 전원에게 나눠 터진다.
     mode: swap = 출혈 책장 +bleedHit(대신) · stack = +hit 과 +bleedHit 둘 다 · keep = 모두 +hit, 출혈 책장이 건 출혈은 통행세로 두 배 · bloom = 모두 +hit, 출혈 책장은 꽃 +1 */
  GARDEN:{ toll:1, hit:1, bleedHit:2, mode:"stack", exempt:1, openNeed:0 } };   /* openNeed 1 = 적 전원 출혈 중일 때만 열림(시뮬에서 거의 못 엶 → 끔, 대신 연 막은 통행세 없음) */
/* 적 key별 덮어쓰기: {maxHp, maxStagger, speedDice, speed:[lo,hi], resist, pages:[{name,dice}], big, bigEvery} — 비어 있으면 공식대로 */
const ENEMY_STATS={};
const MB_TYPE_EN={참격:"slash",관통:"pierce",타격:"blunt",방어:"guard",회피:"evade"};
const MB_HOOKS={onSceneStart:[],onSceneEnd:[],onAnswer:[],onClash:[],onAssign:[],onUnassign:[]};
function mbPageOf(u,i){ const d=u&&u.dice[i]; if(!d||!d.card) return null; return u.side==="ally"?PAGE_BY[d.card]:(mb.x[u.id].diePages||[])[i]||null; }
const mbIsCounter=(u,i)=>{ const P=u&&u.side==="ally"&&mbPageOf(u,i); return !!(P&&P.counter); };
const mbNoTarget=P=>!!(P&&(P.counter||P.entrust));   /* 대상을 정하지 않는 책장: 반격·맡겨 두기 */
/* 장서복 효과(passive)로 이 주사위 범위에 더할 값. d=주사위 {type}, page=책장, foe=교환 상대 */
function mbPassiveAdd(u,pv,page,foe,d){ let k=0;
  if(pv.guardAdd&&(d.type==="방어"||(page&&page.counter))) k+=pv.guardAdd;   /* 주거의 평온 */
  if(isAttack(d.type)){
    if(pv.focusAdd&&foe&&u.dice.some(x=>x.card&&x.target&&x.target.unit===foe.id)&&mbLive("ally").some(o=>o!==u&&o.dice.some(x=>x.card&&x.target&&x.target.unit===foe.id))) k+=pv.focusAdd;   /* 쟁의 현장 */
    if(pv.exclusiveAdd&&pv.page&&u.dice.some(x=>x.card===pv.page)) k+=pv.exclusiveAdd;   /* 위계와 위력 */
  }
  return k; }
let mb=null;
/* 다대다가 기본. ?multi=0 또는 save.multiBattle===false 면 기존 1:1 접대 (?multi=1 은 저장값보다 우선해 다대다) */
function multiEnabled(){ try{ if(/[?&]multi=0(&|$)/.test(location.search)) return false; if(/[?&]multi=1(&|$)/.test(location.search)) return true; }catch(e){} return save.multiBattle!==false; }
function mbEmit(name,payload){ for(const f of MB_HOOKS[name]||[]){ try{ f(mb,payload); }catch(e){ console.warn("[mb hook]",name,e); } } }
/* 사서별 장서복(핵심 책장)·기프트 효과 — keyPerk(활성 사서) 대신 그 사서의 것 */
function libPerk(libId){ return (libsKeyOf(save,libId)||KEY_PAGES[0]).perk; }
function libMods(libId){
  const t=Object.assign({},giftTotals(save,libId)), p=libPerk(libId);
  if(perkHas(p,"hp10")) t.hp=(t.hp||0)+10;
  if(p==="stagger10") t.staggerPct=Math.round(((t.staggerPct||0)+0.10)*1000)/1000;
  return t;
}
function libStartLight(id){ return Math.min(COMBAT.maxLightCap, COMBAT.baseLight+(perkHas(libPerk(id),"light")?1:0)+giftTotals(save,id).startLight); }
function libStartEmotion(id){ return Math.min(COMBAT.emotionMax,(perkHas(libPerk(id),"emotion")?1:0)+giftTotals(save,id).startEmotion); }
function libLightRegen(id){ return COMBAT.lightPerTurn+(libPerk(id)==="recover"?1:0)+giftTotals(save,id).lightRegen; }
/* 사서의 덱: 그 사서 자기 덱(2026-12-03부터 빌려 쓰기 없음 — fixDecks 가 사서마다 덱을 나누고 채운다) */
function libDeckIds(id){
  syncLibs(save); const d=deckOfLib(save,id);
  return d?d.pageIds.filter(pid=>deckPageOk(save,id,pid)).slice():[];
}
/* 적 능력치: 리더 = 1:1 손님의 책장·속성·큰 일격, 부하 = 주사위 1개·책장 주사위 −1. 체력·흐트러짐은 다대다 전용 MB.HP (문제 수 비례, mbEnemyCtx). ENEMY_STATS[key]로 덮어쓰기 */
/* 다대다 적 체력 묶음: 손님 문제 수(Q)·사서 수·weakness·층에 비례. ctx 없으면 손님 데이터로 (사서 1명) */
function mbQuestionCount(guest){ return Math.max(1,Object.keys(mbQuestionPool(guest)).length); }
function mbFloorIdx(guest){ const i=FLOORS.findIndex(f=>f.id===guest.floorId); return i<0?0:i; }
/* 적 한 명의 몫 = 그 적이 맡은 문제 수(e.q, 최소 1) */
function mbEnemyQ(e){ return Math.max(1,((e&&e.q)||[]).length); }
function mbEnemyList(guest){ return guest.enemies&&guest.enemies.length?guest.enemies:[{leader:true,q:(guest.questions||[]).map(q=>q.id)}]; }
/* 홀로 선 적(2026-12-21 큐 양): e.solo = n → 적 n명 몫의 체력·흐트러짐·속도 주사위를 한 몸에 몰아 받는다 */
const mbSoloN=e=>Math.max(1,Math.min(MB.maxEnemies,(e&&e.solo)|0));
/* 적 한 명의 속도 주사위 수: e.dice(1~soloMax, 2026-12-28 큐 양)가 있으면 그 값, 없으면 공식(우두머리 leaderDice[weakness]·졸개 followerDice, 홀로 선 적은 n명 몫) */
function mbEnemyDice(guest,e,lead){ const D=MB.DICE, n=mbSoloN(e), f=D.followerDice||1, own=(e&&e.dice)|0;
  if(own>0) return Math.min(D.soloMax,own);
  return Math.max(1,Math.min(n>1?D.soloMax:3,(lead?D.leaderDice[guest.weakness||1]||2:f)+(n-1)*f)); }
/* 0~1: 이 손님을 뺀, 정화해서 열린 각인 수 ÷ 6. 꽂은 수가 아니라 열린 수라 칸을 비워도 적은 약해지지 않는다 */
const mbFoeUp=guest=>Math.min(IM.slots,(save.conqueredIds||[]).filter(id=>IMPRINTS[id]&&id!==guest.id).length)/IM.slots;
function mbEnemyHp(guest,e,lead){ const H=MB.HP, w=guest.weakness||1, n=mbSoloN(e);
  return Math.max(H.minHp,Math.round((H.unitHp*n+H.perQ*mbEnemyQ(e))*((lead?H.leaderHp:1)+n-1)/n*(H.weakHp[w]||1)*(1+H.floorStep*mbFloorIdx(guest))*(guest.enemyHpMul||1)*(1+MB.IM_FOE.hp*mbFoeUp(guest)))); }
/* 적 무리 전체 체력(시뮬·테스트용): 상한 전 손님 데이터 기준 */
function mbEnemyHpTotal(guest){ const L=mbEnemyList(guest); return L.reduce((t,e,i)=>t+mbEnemyHp(guest,e,!!e.leader||(i===0&&!L.some(x=>x.leader))),0); }
function mbEnemyCtx(guest,nParty,ordered){ return {nParty:nParty||1}; }
/* 장서복 능력치 (2026-12-09): KEY_PAGES[].stats 를 KEY_BASE 위에 덮는다 */
function keyStats(kp){ const b=MB.KEY_BASE, k=(kp&&kp.stats)||{}; return {hp:k.hp||b.hp, st:k.st||b.st, speed:(k.speed||b.speed).slice(), dice:k.dice||b.dice}; }
function libKeyStats(libId){ return keyStats(libId?libsKeyOf(save,libId):null); }
/* 기프트 조건부 효과(2026-12-12): 막마다 한 번, 글자·숫자 없이. 발동한 사서 id 는 pings 에 (무대가 은은하게 반짝임) */
function mbGiftFire(u,on,foe,pings){
  if(!u||u.side!=="ally") return false; const X=mb.x[u.id]; if(!X||!X.gifts||X.cu.hp<=0) return false; let fired=false;
  /* 사서 한 명은 한 막에 기프트 하나만 발동(2026-12-12 시뮬: 여럿이 겹치면 곱으로 세짐 → 기프트 수가 아니라 고름이 가치) */
  if(X.giftUsed.size) return false;
  for(const g of X.gifts){
    if(fired) break;
    if(g.on!==on||X.giftUsed.has(g.id)) continue;
    if(on==="combo"&&(mb.combo||0)<g.n) continue;
    const cu=X.cu, k=g.k;
    /* 아무것도 안 바뀌면(가득 찬 체력·흐트러짐, 흐트러진 동안, 감정 최대) 발동하지 않는다 — 그 막의 한 번을 쓰지 않고 빛도 없음 */
    if(g.do==="heal"){ if(cu.hp>=cu.hpMax) continue; cu.hp=Math.min(cu.hpMax,cu.hp+k); }
    else if(g.do==="calm"){ if(cu.stag!==0||cu.st>=cu.stMax) continue; cu.st=Math.min(cu.stMax,cu.st+k); }
    else if(g.do==="light") X.pendingLight+=k;
    else if(g.do==="draw") X.pendingDraw+=k;
    else if(g.do==="emo"){ if((u.emotion||0)>=COMBAT.emotionMax) continue; mbCoin(u,k,true); }
    else { const who=g.to==="foe"?foe:u; if(!who||(mb.x[who.id]&&mb.x[who.id].cu.hp<=0)) continue;
      /* 기프트로 거는 상태는 한 막에 대상·상태마다 겹치지 않는다(사서 여럿·기프트 여럿이 같은 상태를 쌓지 않게): 이미 건 만큼 빼고 */
      const gs=mb.giftSt||(mb.giftSt={}), key=who.id+":"+g.do, n=k-(gs[key]||0); if(n<=0) continue; mbGive(who,g.do,n); gs[key]=k; }
    X.giftUsed.add(g.id); fired=true;
  }
  if(fired){ mbSync(u); if(pings&&!pings.includes(u.id)) pings.push(u.id); }
  return fired;
}
function libPassive(libId){ const k=libId&&libsKeyOf(save,libId); return (k&&k.passive)||null; }
/* 사서 체력·흐트러짐: 장서복 능력치 + 효과(mods.hp). 손님·사서 수와 무관 (guest·nParty 는 옛 호출 모양 때문에 받기만 함) */
function mbAllyStats(mods,guest,nParty,libId){
  const K=libKeyStats(libId);
  return {hp:K.hp+((mods&&mods.hp)||0), st:K.st};
}
function enemyStats(guest,e,idx,ctx){
  const src=(e.src&&GUEST_BY[e.src])||guest;   /* 복습 접대: 책장·속성은 원래 손님 것 */
  const kit=guestCombat(src), w=src.weakness||1, lead=!!e.leader||(idx===0&&!(guest.enemies||[]).some(x=>x.leader));
  ctx=ctx||mbEnemyCtx(guest,1);
  const H=MB.HP, n=mbSoloN(e), hp=mbEnemyHp(guest,e,lead), stR=n>1?((lead?H.leaderHp*H.leaderSt:H.followerSt)+(n-1)*H.followerSt)/((lead?H.leaderHp:1)+n-1):(lead?H.leaderSt:H.followerSt), st=Math.max(H.minSt,Math.round(hp*stR));
  const rs=(MB.DICE.scale[w]||1)*(1+MB.IM_FOE.dice*mbFoeUp(guest))/(GUEST_SCALE[w]||1), sc=d=>Math.abs(rs-1)<1e-9?d:{type:d.type,min:Math.max(1,Math.round(d.min*rs)),max:Math.max(2,Math.round(d.max*rs))};
  kit.pages=kit.pages.map(p=>({name:p.name,dice:p.dice.map(sc)})); if(kit.big){ const bs=MB.DICE.bigScale||1; kit.big={...kit.big,dice:kit.big.dice.map(sc).map(d=>bs===1?d:{type:d.type,min:Math.max(1,Math.round(d.min*bs)),max:Math.max(2,Math.round(d.max*bs))})}; }
  const sh=d=>{ const lo=Math.max(1,d.min+MB.followerDie); return {type:d.type,min:lo,max:Math.max(lo,d.max+MB.followerDie)}; };
  const base=lead
    ? {leader:true,maxHp:hp,maxStagger:st,speedDice:mbEnemyDice(src,e,true),speed:MB.leaderSpeed.slice(),resist:kit.resist,pages:kit.pages,big:kit.big,bigEvery:kit.bigEvery}
    : {leader:false,maxHp:hp,maxStagger:st,speedDice:mbEnemyDice(src,e,false),speed:MB.followerSpeed.slice(),resist:kit.resist,
       pages:kit.pages.map(p=>({name:p.name,dice:p.dice.map(sh)})),big:null,bigEvery:0};
  const o=Object.assign(base,ENEMY_STATS[e.key]||{});
  o.speedDice=Math.max(1,Math.min(n>1||e.dice?MB.DICE.soloMax:3,o.speedDice|0));
  return o;
}
/* 적 외형 분류 (UI 가 몸·표정 그림을 고를 때). guest.enemies[i].body/form 이 있으면 그대로.
   body: 1) e.body  1b) ENEMY_BODY[e.key] (적 key 별 기본표, ENEMY_STATS 와 별도)  2) 손님 archetype "puppet" → "puppet"  3) 손님 floorId: crime·criminal-law → "human", cognition → "machine", memory → "puppet"
         4) 그 밖은 손님 id 해시 % 3 → human/machine/puppet (같은 손님의 무리는 같은 몸)
   form: 1) e.form  2) 우두머리이고 weakness ≥ 3(어려운 손님) → "chaos"
         3) 책장의 절반 이상에 effect/text(효과) 가 있으면 → "knowledge"
         4) 주사위 중 공격(참격·관통·타격) 비율 ≥ 0.9 → "basic"  5) 방어·회피 비율 ≥ 0.5 → "ritual"
         6) 섞인 손(기본 키트는 공격 0.8)이면 손님 archetype 으로: fixer·knight·beast → basic, scholar·mage → knowledge, puppet → ritual
         7) 그래도 없으면 공격 ≥ 0.75 → basic, 아니면 knowledge */
const ENEMY_BODY=Object.assign({},...GUEST_FILES.map(f=>f.bodies||{}));   /* 적 key → 몸. 내용은 js/core/guests/<id>.js 의 bodies */
const MB_ARCH_FORM={fixer:"basic",knight:"basic",beast:"basic",scholar:"knowledge",mage:"knowledge",puppet:"ritual"};
const MB_BODIES=["human","machine","puppet"], MB_FLOOR_BODY={crime:"human","criminal-law":"human",cognition:"machine",memory:"puppet",ai:"machine"};
function mbHash(str){ let h=0; for(const ch of String(str)) h=(h*31+ch.charCodeAt(0))>>>0; return h; }
function enemyBody(guest,e){
  if(e&&MB_BODIES.includes(e.body)) return e.body;
  if(e&&MB_BODIES.includes(ENEMY_BODY[e.key])) return ENEMY_BODY[e.key];
  if(guest.archetype==="puppet") return "puppet";
  if(MB_FLOOR_BODY[guest.floorId]) return MB_FLOOR_BODY[guest.floorId];
  return MB_BODIES[mbHash(guest.id)%3];
}
function enemyForm(guest,e,S){
  if(e&&["basic","ritual","knowledge","chaos"].includes(e.form)) return e.form;
  if(S.leader&&(guest.weakness||1)>=3) return "chaos";
  const pages=[...(S.pages||[]),...(S.big?[S.big]:[])];
  if(pages.length&&pages.filter(p=>p.effect||p.text).length*2>=pages.length) return "knowledge";
  const dice=pages.flatMap(p=>p.dice||[]); if(!dice.length) return "basic";
  const atk=dice.filter(d=>isAttack(d.type)).length/dice.length;
  if(atk>=0.9) return "basic"; if(1-atk>=0.5) return "ritual";
  return MB_ARCH_FORM[guest.archetype]||(atk>=0.75?"basic":"knowledge");
}
function mbQuestionPool(guest){
  const m={};
  (guest.questions||[]).forEach(q=>{ if(q&&q.id) m[q.id]={q,isKey:false}; });
  keyQsOf(guest).forEach(q=>{ if(q&&q.id) m[q.id]={q,isKey:true}; });
  return m;
}
const mbUnit=id=>mb&&mb.battle.units.find(u=>u.id===id);
const mbSide=side=>mb.battle.units.filter(u=>u.side===side);
const mbLive=side=>mbSide(side).filter(u=>u.hp>0);
/* expr(표정): "shock" 흐트러진 동안 · "hurt" 방금 교환에서 피해(체력·흐트러짐)를 입음 · "win" 방금 합에서 이김(피해 없이) · 그 밖 "idle".
   교환마다 그 교환에 나온 둘만 바뀌고, 다음 막 시작에 idle(흐트러졌으면 shock)로 돌아간다 */
function mbSync(u){ const c=mb.x[u.id].cu; u.hp=c.hp; u.stagger=c.st; u.staggered=c.stag>0; if(u.staggered) u.expr="shock"; else if(u.expr==="shock") u.expr="idle"; }
/* 한 접대에 나오는 적 수 상한: 기본 MB.ENEMY_MAX(3). guest.enemyMax(1~5)가 있으면 그 값,
   guest.manyEnemies===true(다수 적 기믹)면 MB.maxEnemies(5). 넘치면 우두머리는 반드시 남기고 나머지는 enemies[] 앞에서부터 */
function mbEnemyCap(guest){
  if(guest&&Number.isFinite(+guest.enemyMax)&&+guest.enemyMax>0) return Math.max(1,Math.min(MB.maxEnemies,Math.floor(+guest.enemyMax)));
  if(guest&&guest.manyEnemies===true) return MB.maxEnemies;
  return MB.ENEMY_MAX;
}
function mbCreate(guestId,o){
  o=o||{};
  const guest=GUEST_BY[guestId]; if(!guest) return null;
  syncLibs(save);
  let party=(o.party||save.party||[LIB_DEFAULT_ID]).filter(id=>save.librarians[id]).slice(0,PARTY_MAX);
  /* 책장이 모자라 덱이 DECK_MIN 장이 안 되는 (활성 아닌) 사서는 이번 접대에서 쉰다 — 빈 손패로 서 있지 않게(2026-12-03) */
  const ready=party.filter(id=>id===save.activeLibrarianId||libDeckIds(id).length>=DECK_MIN); if(ready.length) party=ready;
  if(!party.length) party.push(LIB_DEFAULT_ID);
  const rng=o.rng||Math.random, units=[], x={};
  party.forEach((libId,i)=>{
    const L=libOf(save,libId), t=libMods(libId), id="a"+(i+1);
    const AS=mbAllyStats(t,guest,party.length,libId), KS=libKeyStats(libId), hpMax=AS.hp, stMax=AS.st, emo=libStartEmotion(libId), sl=libStartLight(libId);
    units.push({id,side:"ally",slot:i,libId,name:L.name,hp:hpMax,maxHp:hpMax,stagger:stMax,maxStagger:stMax,staggered:false,
      light:sl,maxLight:Math.min(COMBAT.maxLightCap,Math.max(sl,COMBAT.baseLight+emo)),emotion:emo,emotionCharge:0,emotionMax:COMBAT.emotionMax,chargesPerEmotion:mbEmoNeed(emo),emoPos:0,emoNeg:0,status:[],dice:[],expr:"idle"});
    const deck0=shuffle(libDeckIds(libId)), isB=pid=>!!(PAGE_BY[pid]&&PAGE_BY[pid].boundary);
    x[id]={cu:mkUnit(hpMax,stMax,FLAT_RESIST),mods:t,charge:0,deckIds:deck0.filter(pid=>!isB(pid)),boundIds:[...new Set(deck0.filter(isB))],boundIn:[],handIds:[],discardIds:[],relay:{},lentIn:[],
      seq:[],pendingDraw:0,pendingLight:0,breathe:0,nDice:KS.dice,speed:KS.speed,passive:libPassive(libId),keyId:(libsKeyOf(save,libId)||{}).id||null,log:null,gifts:giftEffects(save,libId,nowMs()),giftUsed:new Set()};
  });
  const all=(guest.enemies&&guest.enemies.length?guest.enemies:[{key:guest.id,name:guest.concept,topic:guest.concept,leader:true,q:(guest.questions||[]).map(q=>q.id)}]);
  const cap=mbEnemyCap(guest), lead=all.filter(e=>e.leader).slice(0,cap), keep=[...lead,...all.filter(e=>!e.leader).slice(0,Math.max(0,cap-lead.length))];
  /* 임시 안전장치: 상한으로 빠진 적의 문제(q id)는 남은 적에게 차례로 골고루 넘겨 문제 풀에서 사라지지 않게 한다 */
  const ordered=keep.map(e=>({...e,q:(e.q||[]).slice()})), dropped=[];
  all.filter(e=>!keep.includes(e)).forEach((e,j)=>{ const moved=[]; (e.q||[]).forEach((qid,k)=>{ const t=ordered[(j+k)%ordered.length]; if(!t.q.includes(qid)) t.q.push(qid); moved.push({q:qid,to:t.key}); }); dropped.push({key:e.key,moved}); });
  const ectx=mbEnemyCtx(guest,party.length,ordered);
  ordered.forEach((e,i)=>{
    const S=enemyStats(guest,e,i,ectx), id="e"+(i+1);
    units.push({id,side:"enemy",slot:i,key:e.key,topic:e.topic,name:e.name,hp:S.maxHp,maxHp:S.maxHp,stagger:S.maxStagger,maxStagger:S.maxStagger,staggered:false,
      light:0,maxLight:0,emotion:0,emotionCharge:0,emotionMax:COMBAT.emotionMax,chargesPerEmotion:mbEmoNeed(0),emoPos:0,emoNeg:0,status:[],dice:[],leader:!!S.leader,body:enemyBody((e.src&&GUEST_BY[e.src])||guest,e),form:enemyForm(guest,e,S),model:(e&&typeof e.model==="string")?e.model:null,...(e.src?{skin:(({archetype,palette,accessory})=>({archetype,palette,accessory}))(GUEST_BY[e.src])}:{}),expr:"idle"});   /* model: 겉모습만(무대 js/stage/monsters.js), 규칙은 안 씀 */
    x[id]={cu:mkUnit(S.maxHp,S.maxStagger,S.resist),S,e,pageIdx:0,qIdx:Math.floor(rng()*Math.max(1,(e.q||[]).length)),diePages:[],orig:[]};
  });
  const m={pace:{Q:mbQuestionCount(guest),minScene:Math.ceil(MB.PACE.minRatio*mbQuestionCount(guest)),held:0,drains:0,last:null},droppedEnemies:dropped,guestId,guest,isRecall:!!guest.review||save.conqueredIds.includes(guest.id),missed:guest.review?(guest.order||[]).slice():masteryOf(guest.id).dueNow?((save.missed||{})[guest.id]||[]).slice():[],combo:0,rng,trace:{at:Date.now(),ans:[],pages:{}},x,qpool:mbQuestionPool(guest),bonus:0,cur:null,log:[],events:[],
    seq:0,outcome:null,cards:{},battle:{scene:0,phase:"question",question:{fromUnit:null,id:null,answered:false,correct:null},units}};
  imInit(m);   /* 각인(imprint.js) */
  for(const u of units) if(u.side==="ally"){ x[u.id].log=m.log; }
  return m;
}
function mbRollDice(u){
  const X=mb.x[u.id], n=u.side==="ally"?Math.min(MB.allyDiceMax,X.nDice+((u.emotion||0)>=MB.emoDieAt?1:0)):X.S.speedDice+((u.emotion||0)>=MB.EMO.enemyDieAt?1:0), sp=u.side==="ally"?X.speed:X.S.speed;
  const sh=mbSt(u,"haste")-mbSt(u,"bind");   /* 신속·속박 */
  u.dice=(u.hp<=0||X.cu.stag>0)?[]:Array.from({length:n},()=>({speed:Math.max(1,randInt(mb.rng,sp[0],sp[1])+sh),card:null,target:null}));
}
/* 판 길이 보정 ②: Q+grace 막째부터 막 끝마다 양쪽 모두 최대 체력의 drain×n 감소 (n = 1,2,3…). 결과는 mb.pace.last = [{unit,hp}] */
function mbPaceDrain(){
  const P=MB.PACE, B=mb.battle, n=B.scene-(mb.pace.Q+P.grace)+1; mb.pace.last=null;
  if(!P.drain||n<1) return;
  const out=[];
  for(const side of ["enemy","ally"]) for(const u of mbLive(side)){ const X=mb.x[u.id], d=Math.max(1,Math.ceil(u.maxHp*P.drainPct*n)); X.cu.hp=Math.max(0,X.cu.hp-d); mbSync(u); out.push({unit:u.id,hp:d}); }
  mb.pace.last=out; mb.pace.drains++;
  mb.log.push("문제가 다 넘어갔다 — 서고가 흔들려 모두 체력을 잃는다.");
  if(!mbLive("enemy").length) mb.outcome="win"; else if(!mbLive("ally").length) mb.outcome="lose";
}
/* 판 길이 보정 ①: minScene 막 전에는 우두머리가 체력 1에서 버틴다 */
function mbPaceHold(u){ if(!MB.PACE.hold||!u||u.side!=="enemy"||!u.leader) return; const X=mb.x[u.id];
  if(X.cu.hp<=0&&mb.battle.scene<mb.pace.minScene){ X.cu.hp=1; mb.pace.held++; mb.log.push(`${u.name}이(가) 아직 버틴다.`); } }
function mbStartScene(){
  const B=mb.battle; B.scene++; mb.events=[]; mb.boomLast=mb.boomAct||0; mb.boomAct=0; mb.giftPings=[]; mb.giftSt={};
  gmHook("scene");   /* 적 기믹(gimmick.js) */
  for(const u of B.units) u.expr="idle";
  for(const u of B.units){
    const X=mb.x[u.id], cu=X.cu;
    if(u.hp<=0){ u.dice=[]; continue; }
    if(B.scene>1){ if(cu.stag===2) cu.stag=1; else if(cu.stag===1){ cu.stag=0; cu.st=cu.stMax; } }
    mbStatusStart(u);
    if(u.side==="ally"&&X.passive&&X.passive.selfBleed){ mbGive(u,"bleed",X.passive.selfBleed); X.selfBled=X.passive.selfBleed; }   /* 밤과 낮의 장서복 */
    mbSync(u); X.hpWas=u.hp;   /* 막을 시작할 때의 체력(기믹 unhurt) */
    if(u.side==="ally") X.giftUsed=new Set();
    if(u.side==="ally"){
      if(B.scene>1) u.light=Math.max(0,Math.min(u.maxLight,u.light+libLightRegen(u.libId)+X.breathe+X.pendingLight));
      X.breathe=0; X.pendingLight=0;
      drawPages(X,(B.scene===1?STARTING_HAND-X.handIds.length:1)+X.pendingDraw); X.pendingDraw=0;
      mbBoundDeal(u,X);
      X.seq=[]; X.relay={};
      if(cu.hp>0&&cu.hp<=cu.hpMax/2) mbGiftFire(u,"low",null,mb.giftPings);   /* 빛·책장을 받은 뒤라 「다음 막」 효과가 정말 다음 막에 */
    }
    mbRollDice(u);
  }
  /* 적: 주사위마다 책장을 고르고, 살아 있는 사서의 주사위를 하나씩 노린다 (먼저 정해서 화살표로 보인다) */
  mb.cards={};
  for(const u of mbLive("enemy")){
    const X=mb.x[u.id]; X.diePages=[]; X.orig=[];
    u.dice.forEach((d,k)=>{
      const big=X.S.big&&X.S.bigEvery&&k===0&&B.scene%X.S.bigEvery===0;
      const pg=big?X.S.big:X.S.pages[(X.pageIdx++)%X.S.pages.length];
      const cid=`${u.id}@${B.scene}.${k}`; mb.cards[cid]={name:pg.name,dice:pg.dice.map(dd=>({...dd})),big:!!big,fx:pg.fx||null,power:pg.power||null,text:pg.text||""};
      X.diePages[k]=mb.cards[cid]; d.card=cid;
      const al=mbLive("ally"); if(!al.length) return;
      const t=al[Math.floor(mb.rng()*al.length)];
      X.orig[k]={unit:t.id,die:t.dice.length?Math.floor(mb.rng()*t.dice.length):null};
    });
  }
  mbRelink();
  mbPickQuestion();
  imFire("scene");
  B.phase=imOpen()?"imprint":"question";   /* 감정이 차면 문제보다 먼저 각인을 고른다(imPick → question) */
  mbEmit("onSceneStart",{scene:B.scene});
}
