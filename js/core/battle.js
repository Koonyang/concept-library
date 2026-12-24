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
  /* [경계] 「확률의 방」(2026-12-21, 폭주 아키타입, 상주형): 한 막에 사서 폭주가 need 번 이상 터지면 다음 막 손패로. 열리면 접대 끝까지 사서 주사위 전부 폭주 */
  CHANCE:{ need:3 },
  /* 아공간 「핏빛 정원」(2026-12-20 큐 양, docs/design-space.md 연습 ⑱). 책장 fx {on:"use",place:"garden"} 로 연다(적 전원 출혈 중일 때, 접대당 한 번).
     열린 동안: 공격에 맞은 쪽(사서·적 모두, 교환당 한 번) 출혈 +hit, 출혈을 거는 책장에 맞으면 +hit 대신 +bleedHit.
     막 끝(출혈이 줄기 전) 산 적마다 출혈 toll 을 거둔다(정답 막엔 가장 모자란 적 한 명 면제). 한 명이라도 못 내면 닫히고, 거둔 출혈(꽃)이 적 전원에게 나눠 터진다.
     mode: swap = 출혈 책장 +bleedHit(대신) · stack = +hit 과 +bleedHit 둘 다 · keep = 모두 +hit, 출혈 책장이 건 출혈은 통행세로 두 배 · bloom = 모두 +hit, 출혈 책장은 꽃 +1 */
  GARDEN:{ toll:1, hit:1, bleedHit:2, mode:"stack", exempt:1, openNeed:0 } };   /* openNeed 1 = 적 전원 출혈 중일 때만 열림(시뮬에서 거의 못 엶 → 끔, 대신 연 막은 통행세 없음) */
/* 적 key별 덮어쓰기: {maxHp, maxStagger, speedDice, speed:[lo,hi], resist, pages:[{name,dice}], big, bigEvery} — 비어 있으면 공식대로 */
const ENEMY_STATS={};
const MB_TYPE_EN={참격:"slash",관통:"pierce",타격:"blunt",방어:"guard",회피:"evade"};
const MB_HOOKS={onSceneStart:[],onSceneEnd:[],onAnswer:[],onClash:[],onAssign:[],onUnassign:[]};
/* ---------- 기믹(2026-11-23 큐 양: 라오루·림버스처럼 숫자놀이만이 아닌 책장) ----------
   상태 u.status=[{id,stacks,pending}]. pending 은 "다음 막부터"(막이 시작할 때 켜지고 그 막이 끝나면 사라짐). now 인 상태(출혈)는 바로 켜지고 남는다.
   책장(사서 COMBAT_PAGES·적 GUEST_COMBAT pages/big) 필드:
     fx:[{on:"use"|"win"|"lose"|"hit", give:상태id, n, to:"foe"|"self"} | {on, light:n}] | {on, nextLight:±n} | {on, draw:n}  — 교환 하나가 끝난 뒤 발동
        use=이 책장 주사위를 굴림 · win/lose=합에서 이김/짐 · hit=상대에게 체력 피해를 줌
     power:{when:"emotion"(n 이상)|"lastFoe"(살아 있는 상대가 하나)|"foeBleed"(상대에게 출혈), n, add}  — 조건이 맞으면 이 책장 주사위 모두 +add
     counter:true  — 반격 책장(사서만): 대상을 정하지 않는다. 이 사서를 일방 공격하는 상대가 있을 때만 맞선다(남은 회피처럼, 회피 주사위면 이기는 동안 계속)
     동료에게 건네는 책장(2026-12-24, 사서만. 동료가 없으면 아무 일도 없다):
     fx {on:"hit", relay:true}  — 합동 연타: 다음 순서 동료가 같은 적을 치면 내 마지막 공격 주사위(굴린 값 절반, 올림)가 그 책장 끝에 붙는다. 붙은 주사위는 다시 안 넘어감
     fx {on:"use", lend:true}   — 빌려주기: 손패가 가장 적은 동료에게 덮인 사본. 다음 막 문제를 맞히면 그 막 손패로(「id~copy」, data.js), 틀리면 사라짐
     entrust:{cap}              — 맡겨 두기: 대상 없이 제 순서에 첫 주사위를 굴려 값의 절반(올림, 최대 cap)을 맡긴다. 같은 종류 공격 주사위를 먼저 굴리는 동료가 찾아감. 다음 막 끝까지, 한 번에 하나. fx 는 [사용 시] draw 만 */
const MB_STATUS={
  bleed:{name:"출혈",now:true,bad:true,text:"공격 주사위를 굴릴 때마다 그 수만큼 체력을 잃고, 수가 1/3 줄어든다"},
  para:{name:"마비",bad:true,text:"이번 막, 그 수만큼의 주사위가 최솟값으로 굴러간다"},
  str:{name:"힘",text:"이번 막, 공격 주사위 값 +"},
  feeble:{name:"허약",bad:true,text:"이번 막, 공격 주사위 값 −"},
  prot:{name:"보호",text:"이번 막, 맞을 때마다 받는 체력 피해 −"},
  frag:{name:"무방비",bad:true,text:"이번 막, 맞을 때마다 받는 체력 피해 +"},
  haste:{name:"신속",text:"이번 막, 속도 주사위 +"},
  bind:{name:"속박",bad:true,text:"이번 막, 속도 주사위 −"}
};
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
function mbPageOf(u,i){ const d=u&&u.dice[i]; if(!d||!d.card) return null; return u.side==="ally"?PAGE_BY[d.card]:(mb.x[u.id].diePages||[])[i]||null; }
const mbIsCounter=(u,i)=>{ const P=u&&u.side==="ally"&&mbPageOf(u,i); return !!(P&&P.counter); };
const mbNoTarget=P=>!!(P&&(P.counter||P.entrust));   /* 대상을 정하지 않는 책장: 반격·맡겨 두기 */
function mbPowerOn(pw,u,foe){
  if(!pw) return false;
  if(pw.when==="emotion") return (u.emotion||0)>=(pw.n||1);
  if(pw.when==="lastFoe") return mbLive(u.side==="ally"?"enemy":"ally").length===1;
  if(pw.when==="foeBleed") return !!foe&&mbSt(foe,"bleed")>0;
  return false;
}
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
    ? {leader:true,maxHp:hp,maxStagger:st,speedDice:MB.DICE.leaderDice[w]||2,speed:MB.leaderSpeed.slice(),resist:kit.resist,pages:kit.pages,big:kit.big,bigEvery:kit.bigEvery}
    : {leader:false,maxHp:hp,maxStagger:st,speedDice:MB.DICE.followerDice||1,speed:MB.followerSpeed.slice(),resist:kit.resist,
       pages:kit.pages.map(p=>({name:p.name,dice:p.dice.map(sh)})),big:null,bigEvery:0};
  if(n>1) base.speedDice+=(n-1)*(MB.DICE.followerDice||1);
  const o=Object.assign(base,ENEMY_STATS[e.key]||{});
  o.speedDice=Math.max(1,Math.min(n>1?MB.DICE.soloMax:3,o.speedDice|0));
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
      seq:[],pendingDraw:0,pendingLight:0,breathe:0,nDice:KS.dice,speed:KS.speed,passive:libPassive(libId),log:null,gifts:giftEffects(save,libId,nowMs()),giftUsed:new Set()};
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
/* 아공간(2026-12-20, MB.GARDEN 주석). mb.place = {kind, by, page, at, flowers, credit:{unitId:n}, last} */
function mbPlaceOpen(kind,u,page){
  mb.placeUsed=mb.placeUsed||{}; if(page) mb.placeUsed[page.id]=1;
  mb.place={kind,by:u.id,page:page&&page.id,at:mb.battle.scene,flowers:0,credit:{},last:null};
  if(mb.trace) mb.trace.place=(mb.trace.place||0)+1;
  mb.log.push(`${mb.battle.scene}막 — ${u.name}이(가) 핏빛 정원을 열었다.`);
}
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
  let ex=null; if(G.exempt&&B.question&&B.question.correct) ex=L.slice().sort((a,b)=>(mbSt(a,"bleed")-need(a))-(mbSt(b,"bleed")-need(b)))[0];   /* 정답 막: 가장 모자란 적 면제 */
  const pay=[], fail=[];
  for(const u of L){ if(u===ex){ pay.push({unit:u.id,n:0,exempt:true}); continue; }
    const n=need(u), e=(u.status||[]).find(s=>s.id==="bleed"&&!s.pending);
    if(mbSt(u,"bleed")>=n){ if(n&&e) e.stacks-=n; P.flowers+=G.toll; pay.push({unit:u.id,n}); } else fail.push(u.id); }
  for(const u of L) u.status=(u.status||[]).filter(s=>s.stacks>0);
  P.credit={};
  P.last={scene:B.scene,pay,fail,exempt:ex&&ex.id};
  if(!fail.length) return;
  /* 닫힘: 꽃이 적 전원에게 나눠 터진다 */
  const d=Math.max(1,Math.floor(P.flowers/L.length)), burst=[];
  if(P.flowers>0) for(const u of L){ const X=mb.x[u.id]; X.cu.hp=Math.max(0,X.cu.hp-d); mbSync(u); burst.push({unit:u.id,hp:d}); }
  P.last.burst=burst; P.last.closed=true;
  mb.placeClosed={...P,closedAt:B.scene}; if(mb.trace) mb.trace.placeActs=(mb.trace.placeActs||0)+(B.scene-P.at+1);
  mb.log.push(`${B.scene}막 — 출혈을 바치지 못해 핏빛 정원이 닫혔다. 꽃이 터진다(${d}씩).`);
  mb.place=null; mbSpawnFall();
  if(!mbLive("enemy").length) mb.outcome="win";
}
/* 판 길이 보정 ①: minScene 막 전에는 우두머리가 체력 1에서 버틴다 */
function mbPaceHold(u){ if(!MB.PACE.hold||!u||u.side!=="enemy"||!u.leader) return; const X=mb.x[u.id];
  if(X.cu.hp<=0&&mb.battle.scene<mb.pace.minScene){ X.cu.hp=1; mb.pace.held++; mb.log.push(`${u.name}이(가) 아직 버틴다.`); } }
function mbStartScene(){
  const B=mb.battle; B.scene++; mb.events=[]; mb.boomLast=mb.boomAct||0; mb.boomAct=0; mb.giftPings=[]; mb.giftSt={};
  { const g=mb.guest&&mb.guest.gimmick&&mb.guest.gimmick.night; B.night=!!g&&B.scene%(g.every||2)===0; }

  for(const u of B.units) u.expr="idle";
  for(const u of B.units){
    const X=mb.x[u.id], cu=X.cu;
    if(u.hp<=0){ u.dice=[]; continue; }
    if(B.scene>1){ if(cu.stag===2) cu.stag=1; else if(cu.stag===1){ cu.stag=0; cu.st=cu.stMax; } }
    mbStatusStart(u);
    if(u.side==="ally"&&X.passive&&X.passive.selfBleed){ mbGive(u,"bleed",X.passive.selfBleed); X.selfBled=X.passive.selfBleed; }   /* 밤과 낮의 장서복 */
    mbSync(u);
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
/* 막 문제 꾸리기 (2026-12-02 큐 양: 다회차에도 같은 문제를 덜 겪게)
   - 바꿔 쓴 판 q.alt=[{prompt, options?, correctIndex?, answer?, accept?, why?}, …] 이 있으면 원래 판과 함께 그중 하나를 고른다(id·채점 기록은 같은 문제).
   - 일반 객관식은 매번 보기를 섞는다. 핵심 문제는 전처럼 재방문 접대에서만. q.fixed===true 면 섞지 않는다(보기 순서에 뜻이 있을 때) */
function mbQVariant(q,rng){
  const alts=Array.isArray(q.alt)?q.alt.filter(a=>a&&typeof a==="object"):[];
  if(!alts.length) return q;
  const k=Math.floor((rng||Math.random)()*(alts.length+1));
  if(!k) return {...q,variant:0};
  const a=alts[k-1], v={...q,...a,id:q.id,type:a.type||q.type,variant:k};
  if(v.type==="ox") v.options=["O","X"];
  if(a.answer!=null&&!a.accept) v.accept=[];   /* 단답 정답을 바꾼 판은 원래 판의 다른 표기를 물려받지 않는다 */
  return v;
}
function mbPrepQ(q,isKey){
  const v=mbQVariant(q,mb.rng);
  const mix=v.type==="mc"&&!v.fixed&&Array.isArray(v.options)&&(isKey?mb.isRecall:true);
  if(!mix) return {...v,options:v.options?v.options.slice():undefined};
  const sh=shuffleWith(v.options.map((o,i)=>({o,i})),mb.rng);
  return {...v,options:sh.map(x=>x.o),correctIndex:sh.findIndex(x=>x.i===v.correctIndex)};
}
function shuffleWith(arr,rng){ const a=arr.slice(), r=rng||Math.random; for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
/* 막 문제 순서 (반복 없음):
   1) 손님의 모든 문제(qpool)를 한 번씩 — 살아 있는 적이 맡은 안 낸 문제를 우선(그 적이 출제),
      살아 있는 적의 몫이 다 떨어지면 쓰러진 적·주인 없는 문제를 살아 있는 적이 대신 출제.
   2) 다 낸 뒤에는 한 바퀴씩: 마지막 답이 틀린 문제부터(틀린 순서대로), 그다음 나머지(처음 낸 순서대로).
      바퀴가 바뀔 때 방금 낸 문제가 바로 다시 나오지 않게 한 칸 미룬다.
   mb.qs = {asked:[처음 낸 순서], last:{qid:정답여부}, wrongAt:{qid:순번}, round:[이번 바퀴 남은 qid], n} */
function mbQOwner(qid,live){ return live.find(u=>((mb.x[u.id].e.q)||[]).includes(qid))||null; }
function mbNextQid(live){
  const Q=mb.qs, all=Object.keys(mb.qpool);
  const unasked=all.filter(id=>!Q.asked.includes(id));
  /* 2026-12-09 다시 찾아온 손님(재발현)은 지난번 마지막으로 틀린 문제를 먼저 들고 온다(mb.missed, 틀린 순서대로) */
  const miss=(mb.missed||[]).find(id=>unasked.includes(id));
  if(miss) return {qid:miss,u:mbQOwner(miss,live)};
  if(unasked.length){
    const own=[]; for(const u of live) for(const id of (mb.x[u.id].e.q||[])) if(unasked.includes(id)&&!own.some(o=>o.id===id)) own.push({id,u});
    /* 2026-12-02: 같은 적의 문제끼리도 순서를 섞는다(예전엔 그 적의 첫 문제부터 고정) */
    if(own.length){ const o=own[Math.floor(mb.rng()*own.length)]; const mine=(mb.x[o.u.id].e.q||[]).filter(id=>unasked.includes(id)); return {qid:mine[Math.floor(mb.rng()*mine.length)],u:o.u}; }
    return {qid:unasked[Math.floor(mb.rng()*unasked.length)],u:null};
  }
  if(!Q.round.length){
    const wrong=Q.asked.filter(id=>Q.last[id]===false).sort((a,b)=>(Q.wrongAt[a]||0)-(Q.wrongAt[b]||0));
    Q.round=[...wrong,...Q.asked.filter(id=>!wrong.includes(id))];
    if(Q.round.length>1&&Q.round[0]===Q.prev) Q.round.push(Q.round.shift());
  }
  return {qid:Q.round.shift(),u:null};
}
function mbPickQuestion(){
  const B=mb.battle, live=mbLive("enemy"); if(!live.length) return;
  mb.qs=mb.qs||{asked:[],last:{},wrongAt:{},round:[],n:0,prev:null};
  let entry, qid=null, u=null;
  if(Object.keys(mb.qpool).length){
    const nx=mbNextQid(live); qid=nx.qid; entry=mb.qpool[qid];
    u=nx.u||mbQOwner(qid,live)||live[Math.floor(mb.rng()*live.length)];
    if(!mb.qs.asked.includes(qid)) mb.qs.asked.push(qid);
    mb.qs.prev=qid; mb.qs.n++;
  } else { u=live[Math.floor(mb.rng()*live.length)]; const qs=mb.guest.questions||[]; mb.qFallback=((mb.qFallback||0)+1); const q=qs[mb.qFallback%qs.length]; entry={q,isKey:false}; qid=q&&q.id||null; }
  mb.cur={q:mbPrepQ(entry.q,!!entry.isKey),isKey:!!entry.isKey};
  B.question={fromUnit:u.id,id:qid,answered:false,correct:null};
}
function mbEmoNeed(lv){ const N=MB.EMO.need; return N[Math.min(N.length-1,Math.max(0,lv|0))]; }
/* 감정 코인 하나 이상(pos: true=긍정). 단계는 막 끝(mbEmoLevel)에서 오른다 */
function mbCoin(u,n,pos){ if(!u||n<=0||(u.emotion||0)>=COMBAT.emotionMax) return; u.emotionCharge=(u.emotionCharge||0)+n; if(pos) u.emoPos=(u.emoPos||0)+n; else u.emoNeg=(u.emoNeg||0)+n; }
function mbEmoLevel(){
  for(const u of mb.battle.units){ if(u.hp<=0) continue;
    while((u.emotion||0)<COMBAT.emotionMax&&(u.emotionCharge||0)>=mbEmoNeed(u.emotion)){
      u.emotionCharge-=mbEmoNeed(u.emotion); u.emotion=(u.emotion||0)+1;
      if(u.side==="ally"){ const X=mb.x[u.id]; u.maxLight=Math.min(COMBAT.maxLightCap,Math.max(u.maxLight,COMBAT.baseLight+u.emotion)); X.pendingDraw++; X.pendingLight++; }
      mb.log.push(`${u.name}의 감정이 ${u.emotion}단계가 되었다.`); }
    if(u.emotion>=COMBAT.emotionMax) u.emotionCharge=0;
    u.chargesPerEmotion=mbEmoNeed(u.emotion); }
}
/* 막 문제 답: 1:1 과 같은 규칙. 이 막의 주사위 범위는 battle.question.correct 로 정해진다
   (사서 playerDieRange(d,correct,isKey,emotion,dieMin), 적 guestDieRange(d,correct,isKey)).
   감정: 정답이면 산 사서마다 긍정 코인 MB.EMO.quiz (라오루식 감정 + 문제 덤, 2026-12-12) */
const mbComboBonus=()=>mb&&(mb.combo||0)>=COMBO.at?COMBO.bonus:0;
/* ---------- 손님 숙달 별·재방문(2026-11-28). 시계는 시험용으로 바꿀 수 있다(setNow) ---------- */
const DAY_MS=864e5; let nowFn=null; const nowMs=()=>nowFn?nowFn():Date.now();
function setNow(fn){ nowFn=typeof fn==="function"?fn:null; }
function masteryOf(gid){
  const m=(save.mastery||{})[gid];
  const base=m?{stars:m.stars|0,at:m.at||0,due:m.due||0}:save.conqueredIds.includes(gid)?{stars:1,at:0,due:0}:{stars:0,at:0,due:0};   /* 예전 저장: 정복=★1, 바로 다시 찾아옴 */
  return {...base,dueNow:base.stars>0&&nowMs()>=base.due};
}
function masteryAfterWin(gid,acc,firstClear){
  /* 첫 정복은 접대 끝(mbFinish)에서 정복 목록에 먼저 들어가므로, 예전 저장 취급(★1·오래전)하지 않게 0부터 */
  const cur=firstClear&&!(save.mastery||{})[gid]?{stars:0,at:0,due:0}:masteryOf(gid), now=nowMs(); let next={stars:cur.stars,at:cur.at,due:cur.due};
  if(cur.stars===0) next={stars:1,at:now,due:now+MASTERY.due[0]*DAY_MS};
  else if(cur.stars<3){ if(now-cur.at>=MASTERY.wait[cur.stars]*DAY_MS&&acc>=MASTERY.acc[cur.stars]-1e-9){ const k=cur.stars+1; next={stars:k,at:now,due:now+MASTERY.due[k-1]*DAY_MS}; } }
  else if(now>=cur.due) next={stars:3,at:cur.at,due:now+MASTERY.due[3]*DAY_MS};
  save.mastery={...(save.mastery||{}),[gid]:next};
  return {before:cur.stars,after:next.stars};
}
function mbAnswer(correct){
  const B=mb&&mb.battle; if(!B||B.phase!=="question") return false;
  correct=!!correct; const rec=reception, guest=quizGuest(mb.guest,B.question.id);   /* 복습이면 이 문제의 원래 손님 앞으로 기록 */
  if(B.question.id!=null) qmemSee(B.question.id,correct);
  B.question.answered=true; B.question.correct=correct; mb.combo=correct?(mb.combo||0)+1:0; mb.wrongRow=correct?0:(mb.wrongRow||0)+1;   /* 연속 정답 콤보 */
  if(mb.qs&&B.question.id!=null){ mb.qs.last[B.question.id]=correct; if(!correct) mb.qs.wrongAt[B.question.id]=mb.qs.n; }
  if(B.question.id!=null){ const qid=B.question.id, ms=((save.missed||{})[guest.id]||[]).filter(x=>x!==qid); if(!correct) ms.push(qid); save.missed={...(save.missed||{}),[guest.id]:ms}; }   /* 손님별 마지막으로 틀린 문제(다음 재방문 때 먼저) */
  if(mb.trace) mb.trace.ans.push([B.question.id,correct?1:0,mb.cur&&mb.cur.isKey?1:0,mb.cur&&mb.cur.q&&mb.cur.q.variant||0]);   /* 플레이 기록 */
  if(rec){ rec.sessionTotal=(rec.sessionTotal||0)+1; if(correct) rec.sessionCorrect=(rec.sessionCorrect||0)+1; }
  const rst=ensureRecall(guest.id); rst.total++; if(correct) rst.correct++;
  const ps=save.conceptStats[guest.id]||{correct:0,total:0};
  save.conceptStats={...save.conceptStats,[guest.id]:{correct:ps.correct+(correct?1:0),total:ps.total+1}};
  save.questionsAnswered++;
  if(correct) for(const u of mbLive("ally")) mbCoin(u,MB.EMO.quiz,true);
  mb.log.push(correct?`${B.scene}막 문제 정답 — 이번 막 내 주사위가 커지고 손님 주사위가 작아진다`:`${B.scene}막 문제 오답 — 해설 · ${mb.cur.q.why||""}`);
  B.phase="assign"; mbLendOpen(correct);
  mbConfuse(correct); mbHunger(correct);
  if(mbNightAdd({side:"enemy"})) mb.log.push(`${B.scene}막은 밤 — 손님 주사위가 커진다.`);
  if(mbLive("enemy").some(u=>mbJointAdd(u))) mb.log.push(`${B.scene}막 — 같은 사서를 노린 공범들이 합동한다.`);
  { const f=mbLive("enemy").find(u=>mbFleeAdd(u)); if(f) mb.log.push(`${B.scene}막 — ${f.name}이(가) 붙잡히지 않으려 폭행한다(준강도).`); }
  for(const u of mbLive("ally")){ if(correct) mbGiftFire(u,"combo",null,mb.giftPings); if(correct&&mb.cur&&mb.cur.isKey) mbGiftFire(u,"key",null,mb.giftPings); mbGiftFire(u,correct?"correct":"wrong",null,mb.giftPings); }   /* 드문 것부터 */
  if(correct) imFire("combo"); imFire(correct?"correct":"wrong");
  mbEmit("onAnswer",{correct,id:B.question.id,isKey:!!(mb.cur&&mb.cur.isKey),fromUnit:B.question.fromUnit});
  persist();
  return true;
}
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
/* 헷갈림 쌍(docs/gimmicks.md 4-F, 2026-12-06): guest.gimmick.confuse={pair:[적 key 둘], heal:최대 체력 비율}.
   쌍 한쪽이 낸 문제를 틀리면 살아 있는 다른 쪽이 체력을 회복한다. 결과는 battle.question.heal={unit,hp} (화면이 머리 위에 띄움) */
function mbConfuse(correct){
  const B=mb.battle, g=mb.guest&&mb.guest.gimmick&&mb.guest.gimmick.confuse, t=mbGmTier(); B.question.heal=null;
  if(!g||!Array.isArray(g.pair)||(correct&&t<2)) return;
  const from=mbUnit(B.question.fromUnit); if(!from||!g.pair.includes(from.key)) return;
  const other=B.units.find(u=>u.side==="enemy"&&u.hp>0&&u.key!==from.key&&g.pair.includes(u.key)); if(!other) return;
  if(correct&&other.hp>other.maxHp*0.5) return;   /* 단계 2↑ 정답: 짝이 절반 아래일 때만 */
  const cu=mb.x[other.id].cu, b=cu.hp, r=(g.heal||0.15)*(!correct&&t>=3?1.5:1); cu.hp=Math.min(other.maxHp,cu.hp+Math.max(1,Math.round(other.maxHp*r))); mbSync(other);
  if(cu.hp>b){ B.question.heal={unit:other.id,hp:cu.hp-b}; mb.log.push(`${other.name}이(가) 헷갈림을 틈타 체력 ${cu.hp-b}을 되찾았다.`); }
}
/* 밤 막(docs/gimmicks.md 4-J, 2026-12-09 절도죄 착수·기수): guest.gimmick.night={every:2, add:1}.
   every 번째 막마다 밤(battle.night=true, 상태판 "N막 · 밤"). 밤인 막에 그 막 문제를 틀리면 적 주사위 최솟값·최댓값 +add(야간엔 착수가 앞당겨짐) */
function mbNightAdd(u){
  const g=mb&&mb.guest&&mb.guest.gimmick&&mb.guest.gimmick.night, B=mb&&mb.battle;
  if(!g||!B||!u||u.side!=="enemy") return 0;
  return mbGmAdd(!!B.night,!!B.night&&B.scene%((g.every||2)*2)===0,g.add||1,true);
}
/* 합동(docs/gimmicks.md 8절, 2026-12-11 특수절도 합동절도): guest.gimmick.joint={add:1}.
   살아 있고 흐트러지지 않은 적 둘 이상이 이번 막에 같은 사서를 노리면 그 적들 주사위 최솟값·최댓값 +add(가까이서 기다린 공범).
   그 막 문제를 맞히면 풀린다. 파훼: 정답 · 한쪽을 쓰러뜨리거나 흐트러뜨림 · 빠른 주사위로 적 주사위를 끌어와 대상을 갈라놓기 */
function mbJointAdd(u){
  const g=mb&&mb.guest&&mb.guest.gimmick&&mb.guest.gimmick.joint, B=mb&&mb.battle;
  if(!g||!B||!u||u.side!=="enemy"||!(u.hp>0)||!mb.x[u.id]) return 0;
  const n=mbJointPal(u); return mbGmAdd(n>=1,n>=2,g.add||1,false);
}
/* 합동 조건만(답과 상관없이): 살아 있고 흐트러지지 않은 다른 적 중 이번 막에 나와 같은 사서를 노리는 수(0이면 합동 아님) */
function mbJointPal(u){
  const tg=x=>new Set((x.dice||[]).map(d=>d&&d.target&&d.target.unit).filter(Boolean)), mine=tg(u); if(!mine.size) return 0;
  return mb.battle.units.filter(o=>o!==u&&o.side==="enemy"&&o.hp>0&&mb.x[o.id]&&mb.x[o.id].cu.stag===0&&[...tg(o)].some(t=>mine.has(t))).length;
}
/* 체포 면탈(docs/gimmicks.md 8절, 2026-12-16 준강도): guest.gimmick.flee={key:적 key, at:체력 비율, add}.
   그 적은 체력이 at 이하로 떨어지면 붙잡히지 않으려 폭행한다(절도가 준강도로) — 주사위 최솟값·최댓값 +add.
   그 막 문제를 맞히면 신병 확보로 풀린다. 파훼: 정답 · 절반 근처에서 한 막에 몰아쳐 쓰러뜨림 · 그 막엔 방어·회피로 받기 */
function mbFleeAdd(u){
  const g=mb&&mb.guest&&mb.guest.gimmick&&mb.guest.gimmick.flee, B=mb&&mb.battle;
  if(!g||!B||!u||u.side!=="enemy"||u.key!==g.key||!(u.hp>0)) return 0;
  const at=g.at||0.5; return mbGmAdd(u.hp<=u.maxHp*at,u.hp<=u.maxHp*at/2,g.add||1,false);
}
/* 데이터 굶주림(docs/gimmicks.md 8절, 2026-12-21 머신러닝 vs 딥러닝): guest.gimmick.hunger={key:적 key, per, max}.
   딥러닝은 데이터가 아주 많이 필요하다 — 오답이 나올 때마다 그 적이 데이터를 먹고 주사위 최솟값·최댓값 +per 씩 쌓인다(최대 max, 접대 끝까지 남음).
   그 적이 낸 문제를 맞히면 한 겹 덜어 낸다. 파훼: 정답(특히 그 적의 문제) · 그 적을 먼저 쓰러뜨림 · 흐트러뜨려 주사위를 멈춤 */
function mbHunger(correct){
  const g=mb&&mb.guest&&mb.guest.gimmick&&mb.guest.gimmick.hunger, B=mb&&mb.battle; if(!g||!B) return;
  const lead=mbLive("enemy").find(u=>u.key===g.key); if(!lead) return;
  const from=mbUnit(B.question.fromUnit), n0=mb.hunger||0;
  if(!correct) mb.hunger=Math.min(g.max||2,n0+1); else if(from&&from.key===g.key) mb.hunger=Math.max(0,n0-1);
  if(mb.hunger!==n0) mb.log.push(correct?`${lead.name}이(가) 먹은 데이터 한 겹을 덜어 냈다.`:`${lead.name}이(가) 틀린 답을 데이터로 삼킨다.`);
}
function mbHungerAdd(u){
  const g=mb&&mb.guest&&mb.guest.gimmick&&mb.guest.gimmick.hunger;
  if(!g||!u||u.side!=="enemy"||u.key!==g.key||!(u.hp>0)) return 0;
  return (mb.hunger||0)*(g.per||1);
}
/* 통째로 외우기(docs/gimmicks.md 8절, 2026-12-22 데이터와 학습): guest.gimmick.memo={key:적 key, add}.
   훈련 데이터만 외운 적 — 지난 막에 이 적과 맞선 책장으로 이번 막에도 노리면 그 막 이 적 주사위 최솟값·최댓값 +add. 처음 보는 책장(시험 데이터)엔 힘을 못 쓴다.
   외운 것은 한 막만 간다(mb.memo[막]=책장 id 목록). 파훼: 책장 바꿔 내기 · 정답(그 막 풀림) · 다른 적을 먼저 노리기 */
function mbMemoSee(enemy,page){
  const g=mb.guest&&mb.guest.gimmick&&mb.guest.gimmick.memo; if(!g||!page||enemy.key!==g.key) return;
  const m=mb.memo=mb.memo||{}, L=m[mb.battle.scene]=m[mb.battle.scene]||[]; if(!L.includes(page.id)) L.push(page.id);
}
function mbMemoHit(u){
  const known=(mb.memo||{})[mb.battle.scene-1]||[];
  return known.length>0&&mbLive("ally").some(a=>(a.dice||[]).some(d=>d.card&&d.target&&d.target.unit===u.id&&known.includes(d.card)));
}
function mbMemoAdd(u){
  const g=mb&&mb.guest&&mb.guest.gimmick&&mb.guest.gimmick.memo;
  if(!g||!mb.battle||!u||u.side!=="enemy"||u.key!==g.key||!(u.hp>0)) return 0;
  return mbGmAdd(mbMemoHit(u),false,g.add||1,false);
}
/* 간식(docs/gimmicks.md 8절, 2026-12-22 지도·비지도·강화학습): guest.gimmick.treat={key:적 key, add, light}.
   강화학습은 행동의 결과로 보상을 받는다 — 막마다 그 적과의 승부가 난 첫 합에 간식이 하나 걸린다. 사서가 이기면 그 사서 다음 막 빛 +light,
   적이 이기면 다음 막 그 적 주사위 +add(그 막 문제를 맞히면 풀림). 파훼: 첫 합을 이기는 책장을 빠른 주사위에 · 정답 · 먼저 쓰러뜨리기 */
function mbTreat(enemy,ally,winSide,fxOut){
  const g=mb.guest&&mb.guest.gimmick&&mb.guest.gimmick.treat, sc=mb.battle.scene;
  if(!g||enemy.key!==g.key||mb.treatAct===sc||(winSide!=="ally"&&winSide!=="enemy")) return;
  mb.treatAct=sc;
  if(winSide==="ally"){ if(ally.hp>0){ mb.x[ally.id].pendingLight+=g.light||1; fxOut.push({unit:ally.id,kind:"nextLight",n:g.light||1}); mb.log.push(`${ally.name}이(가) 간식을 먼저 챙겼다. 다음 막 빛 +${g.light||1}.`); } }
  else if(enemy.hp>0){ mb.treatOn=sc+1; mb.log.push(`${enemy.name}이(가) 간식을 받아먹었다.`); }
}
function mbTreatAdd(u){
  const g=mb&&mb.guest&&mb.guest.gimmick&&mb.guest.gimmick.treat;
  if(!g||!mb.battle||!u||u.side!=="enemy"||u.key!==g.key||!(u.hp>0)) return 0;
  return mbGmAdd(mb.treatOn===mb.battle.scene,false,g.add||1,false);
}
/* 약한 신호 자르기(docs/gimmicks.md 8절, 2026-12-23 신경망 기초): guest.gimmick.cut={key:적 key, at}.
   활성화 함수(ReLU)는 약한 신호를 0으로 자른다 — 그 적에게 들어온 공격 값(막히면 남은 값)이 at 이하면 체력 피해 0(흐트러짐 피해는 들어감).
   파훼: 큰 주사위 · 그 막 문제 정답(문이 열림) · 흐트러뜨리기(흐트러진 동안은 다 통함) */
function mbCutAt(u){
  const g=mb&&mb.guest&&mb.guest.gimmick&&mb.guest.gimmick.cut;
  if(!g||!mb.battle||!u||u.side!=="enemy"||u.key!==g.key||!(u.hp>0)) return 0;
  return mbGmAdd(true,false,g.at||3,false);
}
/* 적 기믹 표시(2026-12-16 큐 양: "적 기믹이 있는지도 모르겠다"): 그 적에게 걸린 손님 기믹과 지금 상태. 화면이 체력바 칩·주사위 표시로 그린다.
   state: on = 지금 발동(주사위 +add, 헷갈림은 이번 막 회복함) · wait = 조건이 섰고 이 막 답을 기다림(오답이면 on) · off = 이 막 정답으로 풀림 · idle = 조건 안 섬 */
function mbGimmicks(uid){
  const u=mbUnit(uid), g=mb&&mb.guest&&mb.guest.gimmick, B=mb&&mb.battle;
  if(!u||!g||!B||u.side!=="enemy"||!(u.hp>0)||!mb.x[u.id]) return [];
  const q=B.question||{}, ans=!!q.answered, ok=ans&&!!q.correct, t=mbGmTier(), out=[];
  /* 단계 2↑: 정답이어도 좁아진 조건(nar)이 서면 켜짐. 단계 3: 오답이면 +1 더 */
  const st=(cond,live,nar)=>!cond?"idle":ok?(t>=2&&nar?"on":"off"):!ans?"wait":live?"on":"idle";
  const up=a=>a+(t>=3&&ans&&!ok?1:0), josa=(w,a,b)=>w+((w.charCodeAt(w.length-1)-0xac00)%28?a:b);
  /* 쪽지 표(2026-12-24 큐 양: 더 자세히): rows = [칸 이름, 글]. text = 한 줄 요약(읽기 도구용) */
  const add=(id,name,n,state,cond,eff,right,wrong,now)=>out.push({id,name,add:n,state,text:cond+" · "+eff,
    rows:[["조건",cond],["효과",eff],["정답이면",right],...(wrong?[["오답이면",wrong]]:[]),["지금",now]]});
  const R=(nar,a)=>[t>=2?nar:"이번 막은 풀림",t>=3?`주사위 +${a+1}로 커짐`:""];
  const DICE=a=>`주사위 최솟값·최댓값 +${a}`;
  if(g.night){ const a=g.night.add||1, ev=g.night.every||2, deep=!!B.night&&B.scene%(ev*2)===0, next=B.scene+(ev-B.scene%ev);
    add("night","밤",up(a),st(!!B.night,!!B.night,deep),`${ev}막마다 밤이 오고, 밤에 오답일 때`,`모든 적의 ${DICE(a)}`,...R(`${ev*2}막마다 오는 깊은 밤에만 발동`,a),B.night?(deep?"깊은 밤":"밤"):`낮 · 다음 밤은 ${next}막`); }
  if(g.joint){ const a=g.joint.add||1, n=mbJointPal(u), tg=x=>new Set((x.dice||[]).map(d=>d&&d.target&&d.target.unit).filter(Boolean)), mine=tg(u);
    const both=mbSide("ally").filter(x=>mine.has(x.id)).map(x=>({x,k:1+mbLive("enemy").filter(o=>o!==u&&mb.x[o.id].cu.stag===0&&tg(o).has(x.id)).length})).filter(o=>o.k>1);
    add("joint","합동",up(a),st(n>=1,n>=1,n>=2),"적 둘 이상이 같은 사서를 노릴 때",`함께 노린 적들의 ${DICE(a)}`,...R("적 셋 이상이 같은 사서를 노릴 때만 발동",a),both.length?both.map(o=>`${o.x.name} ← 적 ${o.k}명`).join(" · "):"이 적과 같은 사서를 노리는 적 없음"); }
  if(g.flee&&u.key===g.flee.key){ const a=g.flee.add||1, at=g.flee.at||0.5, c=u.hp<=u.maxHp*at;
    add("flee","도주",up(a),st(c,c,u.hp<=u.maxHp*at/2),`이 적의 체력이 ${Math.floor(u.maxHp*at)} 이하일 때`,`이 적의 ${DICE(a)}`,...R(`체력 ${Math.floor(u.maxHp*at/2)} 이하일 때만 발동`,a),`체력 ${u.hp}/${u.maxHp}`); }
  if(g.hunger&&u.key===g.hunger.key){ const per=g.hunger.per||1, mx=g.hunger.max||2, n=mb.hunger||0;
    add("hunger","데이터 굶주림",n*per,n>0?"on":"idle",`오답을 낼 때마다 한 겹씩 쌓임(최대 ${mx}겹)`,`한 겹마다 이 적의 ${DICE(per)}`,"이 적이 낸 문제였다면 한 겹 줄어듦","",n?`${n}겹 · 주사위 +${n*per}`:"쌓인 것 없음"); }
  if(g.cut&&u.key===g.cut.key){ const n=g.cut.at||3;
    add("cut","약한 신호 자르기",0,st(true,true,false),`이 적에게 값 ${n} 이하로 들어온 공격(막히면 남은 값)`,"체력 피해 0 · 흐트러짐 피해는 그대로","이번 막은 풀림","",mb.x[u.id].cu.stag>0?"흐트러져서 모든 공격이 통함":ok?"모든 공격이 통함":`${n+1} 이상이거나 흐트러지면 통함`); }
  if(g.memo&&u.key===g.memo.key){ const a=g.memo.add||1, c=mbMemoHit(u), known=((mb.memo||{})[B.scene-1]||[]).map(id=>(PAGE_BY[id]||{}).name).filter(Boolean);
    add("memo","통째로 외우기",up(a),st(c,c,false),"지난 막에 이 적과 맞붙은 책장으로 또 노릴 때",`이 적의 ${DICE(a)}`,"이번 막은 풀림","",known.length?"외운 책장: "+known.join(", "):"외운 책장 없음"); }
  if(g.treat&&u.key===g.treat.key){ const a=g.treat.add||1, c=mb.treatOn===B.scene;
    add("treat","간식",up(a),st(c,c,false),"막마다 이 적과 승부가 난 첫 합",`사서가 이기면 다음 막 빛 +${g.treat.light||1} · 이 적이 이기면 다음 막 이 적의 ${DICE(a)}`,"이 적이 받은 주사위 보상은 이번 막 풀림","",c?"지난 막에 이 적이 간식을 받음":"이 적이 받은 간식 없음"); }
  if(g.confuse&&Array.isArray(g.confuse.pair)&&g.confuse.pair.includes(u.key)){
    const from=mbUnit(q.fromUnit), c=!!(from&&g.confuse.pair.includes(from.key)), healed=!!(q.heal&&q.heal.unit===u.id), h=Math.round((g.confuse.heal||0.15)*100);
    const pal=B.units.find(x=>x.side==="enemy"&&x!==u&&g.confuse.pair.includes(x.key)), pn=pal?pal.name:"짝";
    add("confuse","헷갈림",0,healed?"on":st(c,false,false),`${josa(pn,"과","와")} 짝 · 둘 중 하나가 낸 문제를 틀릴 때`,`문제를 내지 않은 쪽이 체력 ${h}% 회복`,t>=2?"회복할 쪽의 체력이 절반 이하면 그대로 회복":"회복 없음",t>=3?`체력 ${Math.round(h*1.5)}% 회복으로 커짐`:"",
      healed?`체력 ${q.heal.hp} 회복함`:pal&&!(pal.hp>0)?"짝이 쓰러져 발동 안 함":c?`이번 문제는 ${josa(from.name,"이","가")} 냄`:"이번 문제는 짝이 아닌 적이 냄"); }
  gmRuleChips(u,add);
  return out;
}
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
function mbAssign(unitId,dieIdx,cardId,target){
  const B=mb&&mb.battle; if(!B||B.phase!=="assign") return {ok:false,reason:"phase"};
  const u=mbUnit(unitId); if(!u||u.side!=="ally"||u.hp<=0) return {ok:false,reason:"unit"};
  const d=u.dice[dieIdx]; if(!d) return {ok:false,reason:"die"};
  const X=mb.x[u.id], page=PAGE_BY[cardId]; if(!page) return {ok:false,reason:"card"};
  const prev=d.card;
  if(!X.handIds.includes(cardId)&&prev!==cardId) return {ok:false,reason:"not-in-hand"};
  const refund=prev?(PAGE_BY[prev].cost||0):0;
  if(pageEmotionReq(page)>(u.emotion||0)) return {ok:false,reason:"emotion"};   /* 감정 단계 부족이 먼저 (cardInfo.reason 과 같은 순서) */
  if((page.cost||0)>u.light+refund) return {ok:false,reason:"light"};
  /* target 없이(null) 놓으면 책장만 끼운다(대상은 나중에 mbTarget). 그런 주사위가 남아 있으면 mbReady() 가 false */
  const tu=target?mbUnit(target.unit):null;
  if(target&&(!tu||tu.side!=="enemy"||tu.hp<=0)) return {ok:false,reason:"target"};
  const tdie=!target||target.die==null?null:+target.die;
  if(tdie!=null&&!tu.dice[tdie]) return {ok:false,reason:"target-die"};
  if(prev){ X.handIds.push(prev); u.light+=refund; }
  removeOne(X.handIds,cardId); u.light-=(page.cost||0);
  const ctr=mbNoTarget(page);   /* 반격·맡겨 두기 책장은 대상을 두지 않는다 */
  d.card=cardId; d.target=tu&&!ctr?{unit:tu.id,die:tdie}:null; X.seq[dieIdx]=tu&&!ctr?++mb.seq:0;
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
  const X=mb.x[u.id], card=d.card, refund=PAGE_BY[card].cost||0; X.handIds.push(card); u.light+=refund;
  d.card=null; d.target=null; X.seq[dieIdx]=0; mbRelink();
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
  const d=die!=null?u.dice[die]:null, refund=d&&d.card&&PAGE_BY[d.card]?(PAGE_BY[d.card].cost||0):0;
  if(pageEmotionReq(P)>(u.emotion||0)) return {usable:false,reason:"emotion"};
  if((P.cost||0)>u.light+refund) return {usable:false,reason:"light"};
  { const pf=P.fx&&P.fx.find(f=>f.place); if(pf&&mb){ if(mb.place||(mb.placeUsed&&mb.placeUsed[P.id])) return {usable:false,reason:"place"};
      if(pf.place==="garden"&&MB.GARDEN.openNeed&&!mbLive("enemy").every(e=>mbSt(e,"bleed")>0)) return {usable:false,reason:"bleed"}; } }   /* 아공간: 하나만, 접대당 한 번 */
  return {usable:true,reason:null};
}
/* 카드 정보. 사서 책장 id, 적 주사위 카드 id(e1@막.주사위), 또는 적 책장 이름+unitId.
   {id,name,cost,emotionReq,usable,reason,dice:[{type,min,max,baseMin,baseMax,rightMin,rightMax,wrongMin,wrongMax,ko}],text,side,...}
   min/max = 이번 막 실제 범위(문제 답 전이면 base). rightMin~Max·wrongMin~Max = 정답/오답일 때 범위(덱 편성 표시용). base = 카드 값 그대로
   사서 범위는 unitId 의 감정·dieMin 반영(없으면 0). 적 부하의 책장은 주사위 −1 이 이미 반영된 값. type 은 무대와 같은 영어, ko 는 한국어 */
function mbCardInfo(cid,uid,die){
  const qs=mb?mbQState():{answered:false,correct:false,isKey:false};
  const P=PAGE_BY[cid];
  if(P){
    const u=mb&&uid?mbUnit(uid):null, X=u&&mb.x[u.id], emo=u?(u.emotion||0):0, dm=X&&X.mods?(X.mods.dieMin||0):0;
    const cb=qs.answered?mbComboBonus():0;
    const dice=(P.dice||[]).map(d=>{ const r=playerDieRange(d,true,qs.isKey,emo,dm), w=playerDieRange(d,false,qs.isKey,emo,dm), c0=qs.answered?(qs.correct?r:w):[d.min,d.max], cur=imAdd(u,null,P,d,false,c0[0]+cb,c0[1]+cb);
      return {type:MB_TYPE_EN[d.type]||d.type,min:cur[0],max:cur[1],baseMin:d.min,baseMax:d.max,rightMin:r[0],rightMax:r[1],wrongMin:w[0],wrongMax:w[1],ko:d.type}; });
    const ent=mb&&mb.entrust, ei=ent&&u&&ent.from!==u.id&&!P.entrust?dice.findIndex(d=>d.ko===ent.type):-1; if(ei>=0) dice[ei].plus=ent.n;   /* 찾아갈 수 있는 맡긴 값 */
    const us=u?mbUsable(u,P,die):{usable:null,reason:null};
    return {id:P.id,name:P.name,cost:P.cost||0,emotionReq:pageEmotionReq(P),usable:us.usable,reason:us.reason,dice,text:P.text||"",side:"ally",emotion:pageEmotionReq(P),unit:u?u.id:null,counter:!!P.counter,gimmick:!!(P.fx||P.power||P.counter||P.entrust),copy:!!P.copyOf};
  }
  if(!mb) return null;
  const eu=uid?mbUnit(uid):(String(cid).includes("@")?mbUnit(String(cid).split("@")[0]):null), na=eu?mbGmDice(eu):mbNightAdd({side:"enemy"});
  const edice=ds=>(ds||[]).map(d=>{ const r=guestDieRange(d,true,qs.isKey), w=guestDieRange(d,false,qs.isKey), c0=qs.answered?(qs.correct?r:w):[d.min,d.max], cur=imAdd({side:"enemy"},null,null,d,false,c0[0]+na,c0[1]+na);
    return {type:MB_TYPE_EN[d.type]||d.type,min:cur[0],max:cur[1],baseMin:d.min,baseMax:d.max,rightMin:r[0],rightMax:r[1],wrongMin:w[0],wrongMax:w[1],ko:d.type}; });
  const C=mb.cards[cid];
  if(C) return {id:cid,name:C.name,cost:0,emotionReq:0,usable:null,reason:null,dice:edice(C.dice),text:C.text||(C.big?"이 손님의 큰 일격":""),side:"enemy",big:!!C.big,unit:cid.split("@")[0]};
  const X=uid&&mb.x[uid];
  if(X&&X.S){ const pg=[...X.S.pages,...(X.S.big?[X.S.big]:[])].find(p=>p.name===cid);
    if(pg) return {id:cid,name:pg.name,cost:0,emotionReq:0,usable:null,reason:null,dice:edice(pg.dice),text:pg===X.S.big?"이 손님의 큰 일격":"",side:"enemy",big:pg===X.S.big,unit:uid}; }
  return null;
}
function mbDiceOf(u,i){ if(u.side!=="ally") return mb.x[u.id].diePages[i].dice;
  const ds=PAGE_BY[u.dice[i].card].dice, r=mb.x[u.id].relay[i]; return r?[...ds,r]:ds; }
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
    const [lo,hi]=playerDieRange(d,q.correct,q.isKey,u.emotion||0,X.mods&&X.mods.dieMin), cb=mbComboBonus(), roll=randInt(mb.rng,lo+cb,hi+cb), n=Math.min(page.entrust.cap,Math.ceil(roll/2));
    mb.entrust={from:u.id,type:d.type,n,scene:B.scene,die:null}; fx.push({unit:u.id,kind:"entrust",type:d.type,n,roll});
    for(const f of page.fx||[]) if(f.on==="use"&&f.draw){ X.pendingDraw+=f.draw; fx.push({unit:u.id,kind:"draw",n:f.draw}); } }   /* 맡겼을 때만 다음 막 책장 */
  return {kind:"entrust",by:{unit:u.id,die:a.i},speed:a.d.speed,ally:u.id,allyDie:a.i,allyCard:a.d.card,steps:[],fx,giftPings:[],result:{staggered:[],dead:[]}};
}
/* 체력바 칩: 맡긴 값(맡긴 사서)·덮인 사본(받은 사서). status 와 같은 모양 */
function mbMarks(uid){ const out=[], X=mb&&mb.x[uid], e=mb&&mb.entrust; if(!X) return out;
  if(e&&e.from===uid) out.push({id:"entrust",name:`맡긴 ${e.type}`,stacks:e.n,text:"같은 종류 주사위를 먼저 굴리는 동료가 찾아간다"});
  if(X.lentIn&&X.lentIn.length) out.push({id:"lent",name:"덮인 사본",stacks:X.lentIn.length,text:"문제를 맞히면 펼쳐지고 틀리면 사라진다"});
  return out; }
/* 막 풀기: 모든 주사위를 속도 순(빠른 것부터)으로. 서로 노린 두 주사위는 합(기존 resolveScene), 아니면 일방 공격.
   한 번에 하나씩: mbResolveBegin() → mbResolveNext(R) (교환 하나를 풀어 상태에 반영하고 그 이벤트를 돌려줌, 끝이면 null) → mbResolveEnd(R).
   mbResolve() 는 이것을 한 번에 다 도는 동기 경로(테스트·즉시 진행).
   교환 이벤트 ev (kind "clash"|"one-sided"):
     a:{unit,die,card,values:[굴린 값…]}  — 먼저 움직인(더 빠른) 주사위
     b:{unit,die,card,values,reused?}|null — 합 상대. 일방 공격이면 null (맞는 쪽은 ev.target)
     reused:true                          — 맞는 쪽이 이 막에 남겨 둔 회피 주사위(b)가 다시 맞선 교환 (kind "clash", steps 의 그쪽 주사위도 reused)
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
  for(const u of B.units) mb.x[u.id].heldEvade=[];
  /* 타인 점유의 장서복: 한 막에 빛 cost 이상 책장을 uses 번 쓰면 다음 막 책장 +draw */
  for(const u of mbLive("ally")){ const X=mb.x[u.id], hd=X.passive&&X.passive.heavyDraw; if(!hd) continue;
    const n=u.dice.filter(d=>d.card&&PAGE_BY[d.card]&&PAGE_BY[d.card].cost>=hd.cost).length;
    if(n>=hd.uses){ X.pendingDraw+=hd.draw; X.heavyDrew=(X.heavyDrew||0)+1; } }
  /* 반격 책장: 처음부터 "남은 회피" 자리에 둔다 → 이 사서를 일방 공격하는 교환에만 맞선다 */
  for(const u of mbLive("ally")){ if(mb.x[u.id].cu.stag>0) continue; u.dice.forEach((d,i)=>{ if(d.card&&mbIsCounter(u,i)) mb.x[u.id].heldEvade.push({die:i,idx:0,counter:true}); }); }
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
    /* 회피 재사용 (2026-11-19): 합 상대가 없는 공격이면, 맞는 쪽이 이 막에 남겨 둔 회피 주사위가 다시 맞선다 */
    let held=null;
    if(!partner&&tu&&tu.hp>0&&mb.x[tu.id].cu.stag===0&&(mb.x[tu.id].heldEvade||[]).length){ held=mb.x[tu.id].heldEvade[0]; partner={u:tu,i:held.die}; }
    const before=Object.fromEntries(B.units.map(u=>[u.id,{alive:u.hp>0,stag:mb.x[u.id].cu.stag>0}]));
    const ally=a.u.side==="ally"?a.u:tu, enemy=a.u.side==="ally"?tu:a.u;
    const allyDie=a.u.side==="ally"?a.i:(partner?partner.i:null), enemyDie=a.u.side==="enemy"?a.i:(partner?partner.i:null);
    const pDice=allyDie!=null?mbDiceOf(ally,allyDie):null, gDice=enemyDie!=null?mbDiceOf(enemy,enemyDie):null;
    const AX=mb.x[ally.id], EX=mb.x[enemy.id];
    const qc=mbQState();
    const pPage=allyDie!=null?mbPageOf(ally,allyDie):null, gPage=enemyDie!=null?mbPageOf(enemy,enemyDie):null;
    /* 굴림 범위 + 기믹: 힘·허약(공격 주사위), 조건부 위력(power), 마비(이번 막 남은 수만큼 최솟값) */
    const ent=mb.entrust&&mb.entrust.from!==ally.id?mb.entrust:null;   /* 찾아갈 수 있는 맡긴 값 */
    const wrap=(u,page,foe,base)=>d=>{ if(d.relay) return [d.min,d.max];   /* 넘겨받은 주사위: 정해진 값 그대로 */
      let [lo,hi]=base(d); const X=mb.x[u.id];
      if(ent&&u===ally&&d.type===ent.type&&(!ent.die||ent.die===d)){ ent.die=d; lo+=ent.n; hi+=ent.n; }   /* 같은 주사위가 비겨서 다시 굴려도 그대로 */
      if(u.side==="ally"){ const cb=mbComboBonus(); lo+=cb; hi+=cb; }   /* 연속 정답 콤보 */
      { const na=mbGmDice(u); if(na){ lo+=na; hi+=na; } }   /* 밤 막 오답 · 합동 · 체포 면탈 · 데이터 굶주림 · 통째로 외우기 · 간식 */
      if(isAttack(d.type)){ const k=mbSt(u,"str")-mbSt(u,"feeble"); if(k){ lo=Math.max(1,lo+k); hi=Math.max(lo,hi+k); } }
      if(page&&page.power&&mbPowerOn(page.power,u,foe)){ lo+=page.power.add||0; hi+=page.power.add||0; }
      if(u.side==="ally"&&X.passive){ const k=mbPassiveAdd(u,X.passive,page,foe,d); if(k){ lo+=k; hi+=k; } }   /* 장서복 효과 (2026-12-09) */
      if(u.side==="ally"&&X.passive&&X.passive.boomMin&&(d.boom||(mb.place&&mb.place.kind==="chance"))) lo=Math.min(hi,lo+X.passive.boomMin);   /* 표본 추출의 장서복: 폭주 주사위 범위를 좁혀 더 자주 터지게 */
      [lo,hi]=imAdd(u,foe,page,d,!!(pDice&&gDice),lo,hi);   /* 각인 */
      if((X.paraLeft||0)>0){ X.paraLeft--; hi=lo; }
      return [lo,hi]; };
    /* 흐트러짐 배율은 1:1 과 같다: 정답이면 사서→적 흐트러짐 피해만 ×correctStagger(핵심 ×keyCorrectStagger), 적→사서 는 ×1 (resolveScene 기본값) */
    const steps=resolveScene({P:AX.cu,G:EX.cu,pDice,gDice,correct:qc.correct,isKey:qc.isKey,emotion:ally.emotion||0,rng:mb.rng,mods:AX.mods,
      pTaken:qc.correct?null:MB.WRONG,pHeld:held&&tu===ally?held.idx:null,gHeld:held&&tu===enemy?held.idx:null,
      pRangeFn:wrap(ally,pPage,enemy,d=>playerDieRange(d,qc.correct,qc.isKey,ally.emotion||0,AX.mods&&AX.mods.dieMin)),
      gRangeFn:wrap(enemy,gPage,ally,d=>guestDieRange(d,qc.correct,qc.isKey)),
      pFlat:mbSt(ally,"frag")-mbSt(ally,"prot"), gFlat:mbSt(enemy,"frag")-mbSt(enemy,"prot"), gCut:mbCutAt(enemy),
      pBoom:d=>!d.relay&&(!!d.boom||!!(mb.place&&mb.place.kind==="chance"))});
    /* 기믹 발동: 출혈(굴린 공격 주사위 수만큼) → 책장 효과(fx). 결과는 res.fx=[{unit,kind:"bleed",hp}|{unit,kind:"give",status,n}|{unit,kind:"light",n}] */
    const fxOut=[];
    if(ent&&ent.die){ mb.entrust=null; fxOut.push({unit:ally.id,kind:"claim",type:ent.type,n:ent.n,from:ent.from}); }
    { const nb=steps.filter(st=>st.pd&&st.pd.boom).length; if(nb){ mb.boomAct=(mb.boomAct||0)+nb; fxOut.push({unit:ally.id,kind:"boom",n:nb});
        const pv=mb.x[ally.id].passive; if(pv&&pv.boomLight&&mb.x[ally.id].boomLit!==B.scene){ mb.x[ally.id].boomLit=B.scene; mb.x[ally.id].pendingLight+=pv.boomLight; fxOut.push({unit:ally.id,kind:"nextLight",n:pv.boomLight}); } } }   /* 폭주 · 표본 추출의 장서복 */
    for(const [u,key] of [[ally,"pd"],[enemy,"gd"]]){ const n=steps.filter(st=>st[key]&&isAttack(st[key].type)).length, cu=mb.x[u.id].cu; let lost=0;
      for(let k=0;k<n&&cu.hp>0;k++){ const e=(u.status||[]).find(x=>x.id==="bleed"&&!x.pending); if(!e||e.stacks<=0) break;
        const b=e.stacks; cu.hp=Math.max(0,cu.hp-b); lost+=b; e.stacks-=Math.ceil(b/3); }
      u.status=(u.status||[]).filter(x=>x.stacks>0); if(lost) fxOut.push({unit:u.id,kind:"bleed",hp:lost}); }
    { const clashNow=!!(pDice&&gDice), wins=steps.filter(st=>st.outcome==="P").length, loss=steps.filter(st=>st.outcome==="G").length;
      const winSide=clashNow?(wins>loss?"ally":steps.some(st=>st.outcome!=="tie"&&st.outcome!=="none")?"enemy":"tie"):null;
      for(const [u,foe,page,key,tgt,side] of [[ally,enemy,pPage,"pd","G","ally"],[enemy,ally,gPage,"gd","P","enemy"]]){
        if(!page||!page.fx||u.hp<=0) continue;
        /* [사용 시] 는 책장을 낸 첫 교환에서만: 남겨 둔 회피가 다시 맞선 교환(held)에선 또 발동하지 않는다 (2026-12-09, 다시 숨 고르기 드로우 불어남) */
        const reusedHere=!!held&&(side==="ally"?tu===ally:tu===enemy);
        const used=!reusedHere&&steps.some(st=>st[key]), hit=steps.some(st=>st.events.some(e=>e.target===tgt&&e.kind==="hit"&&e.hp>0));
        for(const f of page.fx){
          const on=f.on==="use"?used:f.on==="hit"?hit:f.on==="win"?winSide===side:f.on==="lose"?(winSide&&winSide!==side&&winSide!=="tie"):false;
          if(!on) continue;
          if(f.give){ const who=f.to==="self"?u:foe, pv=u.side==="ally"&&mb.x[u.id].passive, plus=(pv&&pv.bleedPlus&&f.give==="bleed"&&who!==u)?pv.bleedPlus:0, n=mbGive(who,f.give,(f.n||1)+plus); if(n) fxOut.push({unit:who.id,kind:"give",status:f.give,n}); }
          if(f.light&&u.side==="ally"){ const b=u.light; u.light=Math.min(u.maxLight,u.light+f.light); if(u.light>b) fxOut.push({unit:u.id,kind:"light",n:u.light-b}); }
          if(f.nextLight&&u.side==="ally"){ mb.x[u.id].pendingLight+=f.nextLight; fxOut.push({unit:u.id,kind:"nextLight",n:f.nextLight}); }   /* 다음 막 빛 ±n (빛 카드 2026-12-05) */
          if(f.draw&&u.side==="ally"){ mb.x[u.id].pendingDraw+=f.draw; fxOut.push({unit:u.id,kind:"draw",n:f.draw}); }   /* 다음 막 책장 n장 더 */
          if(f.place&&u.side==="ally"&&!mb.place){ mbPlaceOpen(f.place,u,page); fxOut.push({unit:u.id,kind:"place",place:f.place}); }
          if(f.relay&&u.side==="ally") mbRelay(R,u,foe,page,steps,fxOut);
          if(f.lend&&u.side==="ally") mbLend(u,page,fxOut);
        } }
      mbMemoSee(enemy,pPage); mbTreat(enemy,ally,winSide,fxOut);
      if(mb.place&&mb.place.kind==="garden") mbGardenHits(steps,ally,enemy,pPage,gPage,fxOut);
      /* 장서복 효과: 방어로 합 승리 → 다음 막 힘 / 합 패배 → 다음 막 힘 */
      { const pv=mb.x[ally.id].passive;
        if(pv&&ally.hp>0&&clashNow){
          if(pv.guardWinStr&&winSide==="ally"&&steps.some(st=>st.outcome==="P"&&st.pd&&st.pd.type==="방어")){ const n=mbGive(ally,"str",pv.guardWinStr); if(n) fxOut.push({unit:ally.id,kind:"give",status:"str",n}); }
          if(pv.loseStr&&winSide==="enemy"){ const n=mbGive(ally,"str",pv.loseStr); if(n) fxOut.push({unit:ally.id,kind:"give",status:"str",n}); }
        } } }
    /* 남은 회피 갱신: 이번에 다시 쓴 회피는 지면 빠지고, 새로 남은 회피는 그 유닛 목록에 더한다 */
    for(const [u,die,h] of [[ally,allyDie,steps.heldP],[enemy,enemyDie,steps.heldG]]){ if(die==null) continue; const L=mb.x[u.id].heldEvade=mb.x[u.id].heldEvade||[];
      const at=L.findIndex(e=>e.die===die); if(h==null){ if(at>=0) L.splice(at,1); } else if(at<0) L.push({die,idx:h}); else L[at].idx=h; }
    mbPaceHold(enemy);
    /* 기프트(사서 쪽만): 합 승패·적중·피격·흐트러뜨림·처치 */
    const giftPings=[];
    { const hpTo=t=>steps.some(st=>st.events.some(e=>e.kind==="hit"&&e.target===t&&e.hp>0)), w=steps.filter(st=>st.outcome==="P").length, l=steps.filter(st=>st.outcome==="G").length;
      const fire=on=>mbGiftFire(ally,on,enemy,giftPings);
      if(pDice&&gDice){ if(w>l) fire("win"); else if(steps.some(st=>st.outcome!=="tie"&&st.outcome!=="none")) fire("lose"); }
      if(hpTo("G")) fire("hit"); if(hpTo("P")) fire("hurt");
      if(!before[enemy.id].stag&&EX.cu.stag>0) fire("break");
      if(before[enemy.id].alive&&EX.cu.hp<=0) fire("kill"); }
    { const hpTo=t=>steps.some(st=>st.events.some(e=>e.kind==="hit"&&e.target===t&&e.hp>0)), w=steps.filter(st=>st.outcome==="P").length, l=steps.filter(st=>st.outcome==="G").length, clash=!!(pDice&&gDice);
      imExchange(ally,enemy,{clash,acted:!!pDice,win:clash&&w>l,lose:clash&&l>=w&&w+l>0,guard:clash&&w>l&&steps.some(st=>st.outcome==="P"&&st.pd&&st.pd.type==="방어"),hit:hpTo("G"),hurt:hpTo("P"),kill:before[enemy.id].alive&&EX.cu.hp<=0},fxOut); }   /* 각인 */
    mbSync(ally); mbSync(enemy); mbSpawnFall();
    const clash=!!(pDice&&gDice);
    const res={kind:clash?"clash":"one-sided",by:{unit:a.u.id,die:a.i},speed:a.d.speed,ally:ally.id,allyDie,enemy:enemy.id,enemyDie,
      allyCard:allyDie!=null?ally.dice[allyDie].card:null,enemyCard:enemyDie!=null?enemy.dice[enemyDie].card:null,
      win:clash?(steps.filter(s=>s.outcome==="P").length>steps.filter(s=>s.outcome==="G").length?"ally":steps.some(s=>s.outcome!=="tie"&&s.outcome!=="none")?"enemy":"tie"):null,
      steps,snap:snap()};
    if(held) res.reused=true;   /* 남아 있던 회피가 다시 맞선 교환 (b 가 그 회피) */
    if(held&&held.counter) res.counter=true;   /* 반격 책장이 맞선 교환 */
    res.fx=fxOut; res.giftPings=giftPings;
    /* 카메라·연출용 a/b 모양 */
    const aAlly=a.u.side==="ally", aKey=aAlly?"pd":"gd", bKey=aAlly?"gd":"pd", sideOf=w=>w==="P"?(aAlly?"a":"b"):w==="G"?(aAlly?"b":"a"):"tie";
    const vals=k=>steps.map(s=>s[k]&&s[k].roll).filter(v=>v!=null);
    const look=u=>u.side==="enemy"?{side:"enemy",body:u.body,form:u.form,leader:!!u.leader}:{side:"ally"};
    res.a={unit:a.u.id,die:a.i,card:a.d.card,values:vals(aKey),...look(a.u)};
    res.b=clash?{unit:partner.u.id,die:partner.i,card:partner.u.dice[partner.i].card,values:vals(bKey),...look(partner.u),...(held?{reused:true}:{})}:null;
    res.target=tu.id;
    /* 흐트러진 적을 상대로 방어·회피만 남은 교환: 합도 피해도 없어 연출할 게 없다 → idle(화면은 연출 없이 넘김, 책장 효과는 위에서 이미 적용).
       2026-11-25 큐 양: 막 진행 중 이런 교환이 시간을 잡아먹지 않게 */
    res.idle=!clash&&!!before[tu.id]&&before[tu.id].stag&&steps.every(st=>!st.events.length&&!(st.pd&&isAttack(st.pd.type))&&!(st.gd&&isAttack(st.gd.type)));
    steps.forEach(s=>{ s.aVal=s[aKey]?s[aKey].roll:null; s.bVal=s[bKey]?s[bKey].roll:null; s.winner=sideOf(s.outcome);
      let dmg=null; for(const e of s.events){ if(e.kind!=="hit"&&e.kind!=="stag") continue; const uid=e.target==="P"?ally.id:enemy.id; dmg=dmg||{unit:uid,hp:0,stagger:0}; if(dmg.unit===uid){ dmg.hp+=e.hp||0; dmg.stagger+=e.st||0; } }
      s.dmg=dmg; });
    /* 합 연출용 단계 필드: aDie/bDie {type,min,max(이번에 적용된 범위),value,idx,reused}, aResult/bResult, blocked(방어로 줄어든 체력 피해, 배율 반영), recovered(회피 성공 시 회복한 흐트러짐) */
    { const mulP=1+((AX.mods&&AX.mods.dmgPct)||0), mulG=(!qc.correct&&MB.WRONG&&MB.WRONG.hp)||1;
      const tierHp=(cu,type)=>TIER[(cu.resist&&cu.resist.hp&&cu.resist.hp[type])||"보통"];
      const dmgOf=(k,type,v)=>{ const def=k==="pd"?EX.cu:AX.cu, rh=tierHp(def,type); return v>0&&rh>0?Math.max(1,Math.floor(v*rh*(k==="pd"?mulP:mulG))):0; };
      const dieOf=(s,k)=>{ const d=s[k]; if(!d) return null; const r=k==="pd"?s.pRange:s.gRange; return {type:d.type,min:r?r[0]:d.roll,max:r?r[1]:d.roll,value:d.roll,idx:k==="pd"?s.pIdx:s.gIdx,reused:!!d.reused,retry:!!s.retry,...(k==="pd"&&pDice&&pDice[s.pIdx]&&pDice[s.pIdx].relay?{relay:pDice[s.pIdx].relay}:{})}; };   /* retry: 비겨서 다시 굴린 줄 */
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
  for(const u of B.units) mb.x[u.id].heldEvade=[];   /* 남은 회피는 그 막에서만 */
  for(const u of mbSide("ally")){ const X=mb.x[u.id]; u.dice.forEach(d=>{ if(d.card){ if(!(PAGE_BY[d.card]&&(PAGE_BY[d.card].boundary||PAGE_BY[d.card].copyOf))) X.discardIds.push(d.card); if(d.card==="breathe") X.breathe++; } });
    X.handIds=X.handIds.filter(c=>!(PAGE_BY[c]&&PAGE_BY[c].copyOf)); }   /* 빌린 사본은 그 막뿐 */
  if(mb.entrust&&B.scene>mb.entrust.scene) mb.entrust=null;   /* 다음 막까지 안 찾아간 값은 사라진다 */
  if(mb.place&&mb.place.kind==="garden"&&!mb.outcome)mbGardenToll();
  for(const u of B.units) mbStatusEnd(u);
  mbRulesEnd();   /* 기믹 부품(gimmick.js): 막 끝 효과·소환 */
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
/* 플레이 기록 한 줄 만들기(접대가 끝나거나 도중에 나갈 때) */
function mbPlayRecord(r,extra){
  if(!mb||!mb.trace||mb.trace.logged) return null;
  const pct=(us)=>{ const m=us.reduce((t,u)=>t+(u.maxHp||0),0); return m?Math.round(100*us.reduce((t,u)=>t+Math.max(0,u.hp),0)/m):0; };
  const al=mbSide("ally"), en=mbSide("enemy");
  const rec={v:1,at:mb.trace.at,end:Date.now(),g:mb.guestId,r,re:mb.isRecall?1:0,sc:mb.battle.scene||0,n:al.length,hp:pct(al),ehp:pct(en),
    a:mb.trace.ans.slice(),p:{...mb.trace.pages},...(mb.im.shown.length?{im:mb.im.shown.map(c=>[c.id,c.side==="stain"?1:0,mb.im.taken.includes(c)?1:0])}:{}),deck:al.map(u=>{ try{ return libDeckIds(u.libId).slice().sort(); }catch(e){ return []; } }),...(extra||{})};
  mb.trace.logged=true; logPlay(rec); return rec;
}
function mbFinish(){
  const rec=reception, guest=mb.guest; if(!rec) return;
  if(mb.outcome==="win"&&guest.review){ const r=reviewReward(guest); rec.reviewBook=r; rec.bookGain=r?r.n:0; rec.phase="win"; mb.log.push("복습을 마쳤다."); }
  else if(mb.outcome==="win"){
    const firstClear=!save.conqueredIds.includes(guest.id);
    save.hp=effectiveMaxHp(save); /* 사서 레벨 제거: 경험치·레벨업 없음 */
    if(firstClear) save.receptionsWon++;
    const bookGain=firstClear?BOOK_RULES.firstClear:rollRecallBooks(); addBooks(save,guest.id,bookGain);
    if(firstClear){ save.conqueredIds=[...save.conqueredIds,guest.id]; if(IMPRINTS[guest.id]&&imSlots().length<IM.slots&&!save.imprints.includes(guest.id)) save.imprints=[...save.imprints,guest.id]; }
    rec.bookGain=bookGain; rec.levelUpMessage=""; rec.phase="win";
    mb.log.push(firstClear?`${guest.concept} 손님 무리가 책이 되었다.`:"재접대를 마쳤다.");
  } else { rec.phase="lose"; }
  persist();
}


/* 계시와 같은 날짜(서울 오전 6시에 바뀜) — MoonCore 가 없을 때만 직접 계산 */
function todaySeoul(){ if(typeof MoonCore!=="undefined") return MoonCore.today(); return new Date(Date.now()-6*3600e3).toLocaleDateString("en-CA",{timeZone:"Asia/Seoul"}); }
function moonBonus(s, todayStr){
  const m=s&&s.moon;
  if(!m||typeof m!=="object"||m.used===true) return {ratio:0,active:false};
  if(m.date!==todayStr) return {ratio:0,active:false};
  const reveal=Number(m.reveal), replay=Number(m.replay);
  const a=Number.isFinite(reveal)?Math.max(0,reveal):0;
  const b=Number.isFinite(replay)?Math.max(0,replay):0;
  return {ratio:Math.min(30,a+0.5*b)/30, active:true};
}
function moonAdjustedRate(isRecall, moon, revisit){
  const R=EGO_GIFT_RULES;
  let rate=isRecall?R.dropRateRecall:R.dropRateFirstClear;
  if(moon&&moon.active) rate=Math.min(isRecall?R.moonRecallCap:R.moonFirstCap, rate+R.moonBonusMax*moon.ratio);
  if(revisit&&isRecall) rate=Math.min(R.moonRecallCap, rate+MASTERY.revisitBonus);   /* 다시 찾아온 날 */
  return rate;
}
/* 기프트는 그 접대에 나선 사서에게만 떨어진다. 이미 가진 기프트는 능력이 쌓이지 않는다. */
function rollEgoGift(guest, isRecall, libId, moon, revisit){
  const L=libOf(save,libId), owned=new Set(L.gifts.owned);
  const pool=EGO_GIFTS.filter(g=>g.guestId===guest.id);
  if(!pool.length) return null;
  const applied=moon!==undefined?moon:moonBonus(save, todaySeoul());
  if(applied.active&&save.moon&&save.moon.used!==true){ save.moon.used=true; persist(); }
  L.pity[guest.id]=(L.pity[guest.id]||0)+1;
  const rate=moonAdjustedRate(!!isRecall, applied, revisit);
  const pity=EGO_GIFT_RULES.pityEvery && L.pity[guest.id]>=EGO_GIFT_RULES.pityEvery;
  if(!(Math.random()<rate || pity)) return null;
  const w=pool.map(g=>owned.has(g.id)?1:EGO_GIFT_RULES.newWeight), sum=w.reduce((a,b)=>a+b,0);
  let r=Math.random()*sum, item=pool[0]; for(let i=0;i<pool.length;i++){ if(r<w[i]){ item=pool[i]; break; } r-=w[i]; }
  L.pity[guest.id]=0;
  const dup=owned.has(item.id);
  if(dup){ const out={item,dup:true,libId:L.id,libName:L.name}; if(applied.active) out.moon=applied.ratio; return out; }
  L.gifts.owned=[...L.gifts.owned,item.id];
  if(!L.gifts.equipped[item.slot]) L.gifts.equipped[item.slot]=item.id;
  const out={item,dup:false,libId:L.id,libName:L.name};
  if(applied.active) out.moon=applied.ratio;
  return out;
}
function finishReceptionStats(guest, won){
  const st=ensureRecall(guest.id);
  const rec=reception;
  if(rec&&rec.isRecall){ st.recalls++; if(won) st.wins++; }
  else if(won){ st.wins++; }
  const tot=rec&&rec.sessionTotal||0, ok=rec&&rec.sessionCorrect||0;
  if(tot){ st.history=[...(st.history||[]), ok/tot].slice(-5); }
  save.recallStats={...save.recallStats, [guest.id]:st};
}
/* 다대다 접대가 끝나면(승·패) 전투 상태의 주사위 대상을 모두 비운다 → 마지막 렌더에 화살표가 남지 않게 (화면 쪽 숨김은 UI 담당이 openResult 에서) */
