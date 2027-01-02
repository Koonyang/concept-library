/* 개념의 서고 — 화면이 부를 수 있는 동작 모음 (화면 없음)
 * 새 UI는 여기 있는 함수만 부르고, 다 부른 다음 저장 상태(save)·전투 상태(Game.battle.state)를 읽어 그린다.
 * 예전 UI에서 화면 코드 안에 섞여 있던 규칙(승리 보상, 책 소각, 덱 편성, 사서·장서복·기프트 장착)을 그대로 옮겼다.
 * 옛 디버그 핸들 window.__studyGame 도 같은 이름으로 남긴다(테스트·시뮬레이션용).
 */

/* ---------- 접대(다대다 전투) ---------- */
/* 손님 하나와 접대를 시작한다. 덱이 모자라면 {ok:false, why} */
function beginBattle(guestId,o){
  o=o||{};
  ensureDecks(save);
  if(!isDeckReady(save)) return {ok:false,why:`책장을 ${DECK_MIN}장 이상 장착해야 접대할 수 있습니다`};
  if(guestId===REVIEW.id&&!reviewGuest()) return {ok:false,why:"복습할 문제가 아직 모자란다"};
  if(guestId!==REVIEW.id&&!bossOpen(save,guestId)) return {ok:false,why:"아직 하위 손님들의 책을 모두 모으지 못했다"};
  if(o.keep) battleDrop();
  mb=mbCreate(guestId,o); if(!mb) return {ok:false,why:"없는 손님"};
  mb.keep=!!o.keep;   /* 이어하기(resume.js) */
  if(o.rng) mb.rng=o.rng;
  reception={guestId,multi:true,isRecall:mb.isRecall,librarianIds:mbSide("ally").map(u=>u.libId),sessionCorrect:0,sessionTotal:0,
    droppedGift:null,phase:"multi",log:mb.log,bookGain:0,levelUpMessage:"",settled:false};
  mb.log.push(`${mb.guest.concept} 손님 무리(${mbSide("enemy").length})가 서고 문 앞에 서 있다.`);
  mbStartScene();
  persist(); battleKeep();
  return {ok:true,battle:mb.battle};
}
/* 막 하나를 끝까지 처리: 이번 막의 합 결과 목록(ev)을 돌려준다. 연출은 화면이 ev 를 보고 한다. 끝나지 않았으면 다음 막을 연다. */
function battleResolve(o){
  if(!mb||mb.battle.phase!=="assign") return null;
  const events=mbResolve(); if(!events) return null;
  if(!mb.outcome&&!(o&&o.holdNextScene)) mbStartScene();
  battleKeep();
  return events;
}
/* 승패가 난 뒤 한 번: 회상 기록, 사서별 E.G.O 기프트 판정, 저장. 결과 화면에 쓸 값을 돌려준다. */
function battleSettle(){
  const rec=reception; if(!rec||!mb||!mb.outcome) return null;
  if(rec.settled) return rec.result;
  const guest=GUEST_BY[rec.guestId], won=mb.outcome==="win";
  if(guest.review){   /* 복습 접대: 별·기프트·회상 기록 없음. 답은 이미 원래 손님 앞으로 쌓였다 */
    save.hp=effectiveMaxHp(save); mbPlayRecord(won?"win":"lose"); persist(); rec.settled=true; const b=rec.reviewBook;
    const wrong=[...new Set(mb.trace.ans.filter(a=>!a[1]).map(a=>REVIEW_SRC[a[0]]))].map(id=>GUEST_BY[id].concept);
    return rec.result={won,review:true,guestId:guest.id,isRecall:true,bookGain:b?b.n:0,bookOf:b?b.gid:null,books:b?shownBookCount(save,b.gid):0,gifts:[],correct:rec.sessionCorrect||0,total:rec.sessionTotal||0,
      explanation:"",mastery:null,revisit:false,wrong,due:reviewInfo().due}; }
  const revisit=masteryOf(guest.id).dueNow;   /* 숙달 갱신 전: 오늘 다시 찾아온 손님인지 */
  finishReceptionStats(guest, won);
  const tot0=rec.sessionTotal||0, mastery=won?masteryAfterWin(guest.id,tot0?(rec.sessionCorrect||0)/tot0:0,!rec.isRecall):{before:masteryOf(guest.id).stars,after:masteryOf(guest.id).stars};
  let drops=[];
  if(won){
    const libIds=rec.librarianIds||[save.activeLibrarianId||LIB_DEFAULT_ID];
    const moon=moonBonus(save, todaySeoul());
    /* 보스: 하위 손님 기프트가 각자 원래 확률로(하위 손님 풀마다 한 번씩 굴림, 천장도 그 손님 것) */
    const giftGuests=guest.boss?bossParts(guest).map(id=>GUEST_BY[id]).filter(Boolean):[guest];
    drops=libIds.flatMap(id=>giftGuests.map(g=>rollEgoGift(g,!!rec.isRecall,id,moon,revisit)));
    rec.droppedGift=drops;
    /* 선명함(2026-12-12, 2027-01-02 처음 이겼을 때도 — 막 정화한 손님은 dueNow 라 revisit 이 참): 다시 찾아온 날 이기면 그 손님(보스면 하위 손님들) 기프트가 며칠 동안 한 단계 커진다 */
    if(revisit){ const until=nowMs()+EGO_GIFT_RULES.vividDays*DAY_MS; save.vivid={...(save.vivid||{})}; for(const g of giftGuests) save.vivid[g.id]=until; }
  }
  save.hp=effectiveMaxHp(save);
  mbPlayRecord(won?"win":"lose",{ms:[mastery.before,mastery.after],gift:drops.filter(d=>d&&!d.dup&&d.item).length});
  persist();
  rec.settled=true;
  rec.result={won,guestId:guest.id,isRecall:!!rec.isRecall,bookGain:won?(rec.bookGain||0):0,books:shownBookCount(save,guest.id),
    gifts:drops.filter(d=>d&&!d.dup&&d.item).map(d=>({libId:d.libId,libName:d.libName,item:d.item})),
    correct:rec.sessionCorrect||0,total:rec.sessionTotal||0,explanation:guest.explanation,mastery,revisit,marks:mb.trace?mb.trace.ans.map(a=>a[1]):[]};   /* marks = 답한 순서대로 맞힘 1·틀림 0(별 연출) */
  return rec.result;
}
function battleLeave(){ if(mb&&!mb.outcome&&mb.trace&&mb.trace.ans.length){ mbPlayRecord("quit"); persist(); } if(mb&&mb.keep) battleForget(); mb=null; reception=null; }
/* 다음에 싸울 손님(같은 층에서 아직 책이 안 된 손님 → 아무 층) */
function nextGuestAfter(guestId){
  const cur=GUEST_BY[guestId], open=x=>!save.conqueredIds.includes(x.id)&&bossOpen(save,x.id);
  return WEAK_POINTS.find(x=>open(x)&&cur&&x.floorId===cur.floorId)||WEAK_POINTS.find(open)||null;
}

/* ---------- 층 무대(3D 겉모습) ---------- */
const FLOOR_STAGE_DEFAULT={kind:"archive",accent:"#d9a35a",props:["candles","bookpile"]};
const MOOD_KIND={lamp:"archive",moon:"clock"};   /* 옛 데이터(mood 만) */
function floorStage(floorId){
  const f=FLOORS.find(x=>x.id===floorId), st=(f&&f.stage)||{}, D=FLOOR_STAGE_DEFAULT;
  const kind=FLOOR_KINDS.includes(st.kind)?st.kind:(!st.kind&&MOOD_KIND[st.mood])||D.kind;
  return {kind,accent:st.accent||D.accent,props:(Array.isArray(st.props)?st.props:D.props).slice()};
}
/* ---------- 문제·빛 읽기 (화면용) ---------- */
/* 문제 단계일 때만: 지금 문제, 그 문제를 낸 적 유닛 id, 핵심 문제 여부. 아니면 null */
/* 방금 푼 문제 하나의 짧은 해설(q.why, 2026-12-24). 손님 전체 해설(explanation)은 손님 정보·결과에서만 쓴다 */
function battleExplain(){ return (mb&&mb.cur&&mb.cur.q.why)||""; }
function battleQuestionInfo(){
  const B=mb&&mb.battle; if(!B||B.phase!=="question"||!mb.cur||!B.question) return null;
  return {q:mb.cur.q,fromUnit:B.question.fromUnit,isKey:!!mb.cur.isKey};
}
/* 유닛 하나의 빛·최대 빛·감정 단계·이번 막 놓은 책장에 낸 빛(spent, 개막 전엔 되돌릴 수 있음). 전투가 없거나 없는 유닛이면 null */
function battleLightOf(unitId){
  const u=mb&&mbUnit(unitId); if(!u) return null;
  return {light:u.light||0,maxLight:u.maxLight||0,emotion:u.emotion||0,spent:u.dice.reduce((n,d)=>n+(d.card&&d.paid||0),0)};
}
/* ---------- 개막을 한 교환씩 (연출용) ---------- */
function battleStepEnd(R){ const ev=mbResolveEnd(R); if(mb&&!mb.outcome) mbStartScene(); battleKeep(); return ev; }

/* ---------- 책 소각 ---------- */
/* 책을 times 권 태운다. {ok, n, cards:[{k,id,name,n,isNew}], why} */
function burnBooks(gid,times){
  if(!BOOK_POOLS[gid]||bookCount(save,gid)<1) return {ok:false,n:0,cards:[],why:"소각할 책이 없다"};
  const shut=WEAK_POINTS.filter(g=>g.boss&&!bossOpen(save,g.id));
  const cards=[]; let n=0, fail="";
  while(n<(times||1)&&bookCount(save,gid)>0){
    const r=burnBookOnce(save,gid);
    if(!r.ok){ fail=r.why; break; }
    n++;
    const key=r.entry.k+":"+r.entry.id; let c=cards.find(x=>x.key===key);
    if(!c){ c={key,k:r.entry.k,id:r.entry.id,name:r.name,n:0,isNew:false}; cards.push(c); }
    c.n++; if(r.isNew) c.isNew=true;
  }
  if(!n) return {ok:false,n:0,cards,why:fail||"소각할 책이 없다"};
  /* 이번 소각으로 보스가 열렸으면: 하위 손님 책은 합쳐져 사라진다(남은 권수 0) */
  const merged=shut.filter(g=>bossOpen(save,g.id)).map(g=>{ bossParts(g).forEach(p=>{ save.bookCounts={...save.bookCounts,[p]:0}; }); return {id:g.id,concept:g.concept,title:(g.boss&&g.boss.title)||g.concept}; });
  persist();
  return {ok:true,n,cards,merged};
}
/* 손님 정보 탭(2026-12-02 큐 양: 선택하면 바로 시작하지 않고 정보를 먼저): 적 무리·문항 수·내성(체력 저항 배율)·큰 공격 */
function guestInfo(gid){
  const g=GUEST_BY[gid]; if(!g) return null;
  const kit=guestCombat(g), cap=mbEnemyCap(g), en=(g.enemies||[]), ks=keyQsOf(g);
  return {id:g.id,concept:g.concept,subject:g.subject,sourceNote:g.sourceNote||"",explanation:g.explanation,
    questions:(g.questions||[]).length+ks.length,keyQuestions:ks.length,
    enemies:en.slice(0,cap).map(e=>({key:e.key,name:e.name,topic:e.topic,leader:!!e.leader,questions:(e.q||[]).length})),enemyTotal:en.length,
    resist:{hp:Object.fromEntries(ATK_TYPES.map(t=>[t,(kit.resist.hp&&kit.resist.hp[t])||"보통"])),st:Object.fromEntries(ATK_TYPES.map(t=>[t,(kit.resist.st&&kit.resist.st[t])||"보통"]))},
    big:kit.big?kit.big.name:"",gifts:EGO_GIFTS.filter(x=>x.guestId===g.id).length,boss:!!g.boss};
}
function heldBooks(){ return WEAK_POINTS.filter(g=>shownBookCount(save,g.id)>0); }

/* ---------- 덱 편성 ---------- */
/* 책장 한 장 넣기/빼기. 한도에 닿으면 한 번 더 눌러 모두 해제. opts.slot 이면 한 장만 뺀다. {ok, why} */
function toggleDeckPage(id,opts){
  ensureDecks(save);
  const d=activeDeck(save);
  const me=save.activeLibrarianId, have=d.pageIds.filter(x=>x===id).length, lim=Math.min(deckLimit(save,id),have+deckRoom(save,me,id));
  if(opts&&opts.slot){ const k=d.pageIds.lastIndexOf(id); if(k>=0) d.pageIds.splice(k,1); }
  else if(!have&&!exclusiveOk(save,me,id)) return {ok:false,why:"전용 장서복이 아니다"};
  else if(have<lim&&d.pageIds.length<DECK_MAX){ d.pageIds.push(id); }
  else if(have>0){ d.pageIds=d.pageIds.filter(x=>x!==id); }
  else if(d.pageIds.length>=DECK_MAX){ return {ok:false,why:"덱은 "+DECK_MAX+"장까지입니다"}; }
  else if(ownedCount(save,id)>0&&usedElsewhere(save,me,id)>0) return {ok:false,why:"다른 사서 덱에 있다"};
  else return {ok:false,why:"가진 책장이 아니다"};
  persist();
  return {ok:true};
}

/* ---------- 사서·장서복(핵심 책장)·E.G.O 기프트 ---------- */
function pickLibrarian(id){
  syncLibs(save);
  if(id===save.activeLibrarianId||!libUnlockedIds(save).includes(id)) return false;
  const L=save.librarians[id];
  save.activeLibrarianId=id; save.equippedKeyId=L.keyPage; save.activeDeckId=L.deckId;
  syncLibs(save); persist(); return true;
}
/* 지금 사서를 접대 명단에 넣거나 뺀다. {ok, why} */
function toggleParty(){
  syncLibs(save);
  const id=save.activeLibrarianId, cur=save.party||[];
  const ids=cur.includes(id)?cur.filter(x=>x!==id):[...cur,id].sort((a,b)=>LIB_ORDER.indexOf(a)-LIB_ORDER.indexOf(b));
  return libsSetParty(save,ids);
}
function equipKey(id){
  const k=KEY_BY[id]; if(!k||!save.unlockedKeyIds.includes(id)||save.equippedKeyId===id) return false;
  save.equippedKeyId=id; persist(); return true;
}
/* on: true 착용 / false 해제 / 생략하면 토글. {ok, msg} */
function equipGift(id,on){
  const g=EGO_BY[id]; if(!g||!egoOwned(save).includes(id)) return {ok:false};
  const E=egoEquip(save), cur=E[g.slot];
  let msg;
  if(on===false||(on==null&&cur===id)){ if(cur!==id) return {ok:false}; E[g.slot]=null; msg=`${g.name} 해제`; }
  else { if(cur===id) return {ok:false}; const swap=!!cur; E[g.slot]=id; msg=swap?`${EGO_BY[cur].name} → ${g.name} 교체 (${g.slot})`:`${g.name} 착용`; }
  if(save.hp>effectiveMaxHp(save)) save.hp=effectiveMaxHp(save);
  persist(); return {ok:true,msg};
}
function setAudio(o){ if("bgm" in o) save.bgmMuted=!o.bgm; if("sfx" in o) save.sfxMuted=!o.sfx; persist(); }

/* ---------- 손님 이야기(2026-12-09): assets/data/lore.js 의 GUEST_LORE. 회차 = 숙달 별(★0→1차, 다시 찾아온 ★1→2차, ★2→3차).
   save.loreSeen[손님id]=본 발현 회차(0~3). 발현(rise)은 회차마다 한 번만, 잠재움(seal)은 별이 오를 때 결과 화면에서. ---------- */
const loreOf=gid=>(typeof GUEST_LORE!=="undefined"&&GUEST_LORE[gid])||null;
function loreIntro(gid,peek){
  const L=loreOf(gid); if(!L||!Array.isArray(L.acts)) return null;
  const m=masteryOf(gid), seen=(save.loreSeen||{})[gid]|0;
  const act=m.stars===0?1:(m.stars<3&&m.dueNow?m.stars+1:0);
  if(!act||seen>=act||!L.acts[act-1]) return null;
  const paras=act===1?[...(L.escape||[]),...(L.hall||[]),...(L.acts[0].rise||[])]:[...(L.acts[act-1].rise||[])];
  if(!peek){ save.loreSeen={...(save.loreSeen||{}),[gid]:act}; persist(); }
  return {act,paras};
}
function loreSeal(gid,stars){ const L=loreOf(gid), a=L&&L.acts&&L.acts[stars-1]; return a&&stars>=1?{act:stars,paras:[...(a.seal||[])]}:null; }
/* 손님 정보에서 다시 읽기: 본 발현까지, 받은 별까지, ★3이면 갇히기 전의 기억 */
function loreBook(gid){
  const L=loreOf(gid); if(!L) return [];
  const st=masteryOf(gid).stars, seen=Math.max((save.loreSeen||{})[gid]|0,st), out=[];
  if(seen>=1) out.push({k:"escape",paras:[...(L.escape||[]),...(L.hall||[])]});
  (L.acts||[]).forEach((a,i)=>{ if(seen>=i+1) out.push({k:"rise",act:i+1,paras:a.rise||[]}); if(st>=i+1) out.push({k:"seal",act:i+1,paras:a.seal||[]}); });
  if(st>=3&&L.memory) out.push({k:"memory",paras:L.memory});
  return out;
}

/* ---------- 본편(2026-12-22): assets/data/story.js 의 STORY. 앞 장을 봤고, 열리는 날(from, 서울 오전 6시 기준)이 됐고, 앞 장을 본 뒤 숙달 별이 stars 만큼 늘면 다음 장.
   STORY_FREE 부터는 별 조건이 없다. 남은 별이 모자라면 남은 만큼만 요구한다. save.story={seen:[장 번호],starsAt:앞 장을 본 때의 별 합,finaleWon} ---------- */
const STORY_FREE="2027-04-01";
const storyList=()=>!OWN_ON&&typeof STORY!=="undefined"&&Array.isArray(STORY)?STORY:[];
const starTotal=()=>WEAK_POINTS.reduce((t,g)=>t+masteryOf(g.id).stars,0);
function storyNext(day){
  const S=cleanStory(save.story), c=storyList().find(x=>!S.seen.includes(x.n)); if(!c) return null;
  day=day||todaySeoul(); if(day<c.from) return null;
  const need=day>=STORY_FREE||!c.stars?0:Math.min(S.starsAt+c.stars,WEAK_POINTS.length*3);
  return starTotal()>=need?c:null;
}
function storySeen(n){ const S=cleanStory(save.story); if(S.seen.includes(n)) return; save.story={...S,seen:[...S.seen,n],starsAt:starTotal()}; persist(); }
function storyBook(){ const S=cleanStory(save.story); return storyList().filter(c=>S.seen.includes(c.n)); }

/* ---------- 바깥으로 여는 이름 ---------- */
const Game={
  get save(){ return save; },
  data:{FLOORS,WEAK_POINTS,GUEST_BY,COMBAT_PAGES,PAGE_BY,KEY_PAGES,KEY_BY,EGO_GIFTS,EGO_BY,KEY_QUESTIONS,BOOK_POOLS,COSMETIC_ITEMS,
    floorStage,FLOOR_KINDS,FLOOR_KIND_NAME,DECK_MIN,DECK_MAX,DECK_MAX_COPIES,HAND_MAX,PARTY_MAX,TIER,TIER_ORDER,ATK_TYPES,BOOK_COVER_N,bookCoverIndex,bookCoverSrc,pageTaint},
  mastery:gid=>masteryOf(gid),
  own:OwnCore,   /* 내 공부로 하기(js/core/own/) */
  lore:{intro:loreIntro,seal:loreSeal,book:loreBook,has:gid=>!!loreOf(gid)},
  story:{next:storyNext,seen:storySeen,book:storyBook,chapter:n=>storyList().find(c=>c.n===n)||null},   /* 본편 */
  guestInfo,
  review:{id:REVIEW.id,info:reviewInfo,guest:reviewGuest,mem:()=>qmemAll(save)},   /* 문제별 기억·복습 접대(js/core/review.js) */
  concepts:{list:conceptList,info:conceptInfo,of:guestConcepts},   /* 개념 지도(js/core/concepts.js) */
  boss:{shown:gid=>bossShown(save,gid),hint:gid=>bossHint(save,gid),pending:gid=>bossPending(save,gid),markMerged:gid=>{ save.bossMerged={...(save.bossMerged||{}),[gid]:true}; persist(); },open:gid=>bossOpen(save,gid),of:gid=>bossOf(gid),parts:gid=>bossParts(GUEST_BY[gid]).map(id=>({id,concept:(GUEST_BY[id]||{}).concept,maxed:bookMaxed(save,id)}))},   /* {stars 0~3, due, dueNow} 손님 숙달 별·다시 찾아옴 */
  battle:{
    combo:()=>mb?(mb.combo||0):0,   /* 연속 정답 콤보 */
    /* 아공간(핏빛 정원): {kind, open, flowers, each(지금 닫히면 적마다 터질 피해), last:{scene,pay,fail,exempt,burst,closed,grace}} · 없으면 null. last 는 그 막 끝 통행세 */
    place:()=>{ if(!mb) return null; const P=mb.place||mb.placeClosed; if(!P) return null; return {kind:P.kind,open:!!mb.place,by:P.by,flowers:P.flowers,each:mb.place?mbFlowerEach():0,last:P.last||null}; },
    gmEvents:()=>{ if(!mb) return []; const e=(mb.gmEvents||[]).slice(); mb.gmEvents=[]; return e; },   /* 막 끝 기믹 효과(회복·상태·빛·소환). 읽으면 비움 */
    gimmicks:uid=>mb?mbGimmicks(uid):[],   /* 적 기믹 칩: [{id,name,add,state:on|wait|off|idle,text}] */
    giftPings:()=>{ if(!mb) return []; const p=(mb.giftPings||[]).slice(); mb.giftPings=[]; return p; },   /* 막 시작·답에서 기프트가 발동한 사서(읽으면 비움) */
    imprint:imBattle, pickImprint:i=>{ const r=imPick(i); if(r) battleKeep(); return r; }, imEvents:()=>{ if(!mb) return []; const e=mb.imEvents; mb.imEvents=[]; return e; },   /* 각인: {offer:[카드]|null, taken:[카드]} · 고르기 · 막 시작·답에서 생긴 효과(읽으면 비움) */
    begin:beginBattle, resumable:battleResumable, resume:battleResume,   /* 접대 이어하기(js/core/resume.js) */
    answer:c=>{ const r=mbAnswer(c); if(r) battleKeep(); return r; }, assign:mbAssign, unassign:mbUnassign, target:mbTarget, plan:mbPlan, ready:mbReady, untargeted:mbUntargeted, resolve:battleResolve, stepBegin:()=>(mb?mbResolveBegin():null), stepNext:R=>mbResolveNext(R), stepEnd:battleStepEnd, settle:battleSettle, leave:battleLeave,
    cardInfo:mbCardInfo, usable:(uid,cid)=>mbUsable(mbUnit(uid),PAGE_BY[cid]||(mb&&mb.cards[cid])), hand:uid=>mb?mb.x[uid].handIds:[], boundIn:uid=>(mb&&mb.x[uid]&&mb.x[uid].boundIn)||[],
    question:()=>mb&&mb.cur?mb.cur.q:null, questionInfo:battleQuestionInfo, explain:battleExplain, lightOf:battleLightOf, isClash:mbIsClash, unit:mbUnit, isCounter:(uid,i)=>mbIsCounter(mbUnit(uid),i), noTarget:(uid,i)=>mbNoTarget(mbPageOf(mbUnit(uid),i)), marks:mbMarks, pets:()=>{ if(!mb) return {soon:false,list:[]}; const A=mbSide("ally"); return {soon:A.some(u=>{ const X=mb.x[u.id]; return [...X.deckIds,...X.handIds].some(id=>((PAGE_BY[id]||{}).fx||[]).some(f=>f.pet)); }), list:A.filter(u=>mbPetLeft(u)>0).map(u=>({unit:u.id,left:mbPetLeft(u),fresh:mb.x[u.id].pet.born===mb.battle.scene}))}; }, partyFx:()=>{ if(!mb) return []; const p=mb.partyFx||[]; mb.partyFx=[]; return p; },   /* 맡긴 값·덮인 사본 칩 / 답에서 펼쳐지거나 사라진 사본(읽으면 비움) */
    pageBound,   /* [경계] 책장 → {name, deal(경계 효과), realm(열린 공간의 효과)} · 아니면 null */
    pageTerms,   /* 카드 글 → 키워드 뜻이 붙은 조각(effects.js) */
    pageKeywords,   /* 덱 필터·검색용 키워드(effects.js) */
    pageRelated, pageLink,   /* 관련 책장 지도(relate.js): (고른 id들, 책장들) → [{id,n,w,why}] */
    pageTags,   /* 책장 효과 짧은 글(effects.js). (책장, 상태 id → 표시) → 목록 */
    statusInfo:MB_STATUS, status:uid=>{ const u=mbUnit(uid); return u?(u.status||[]).map(s=>({...s,...MB_STATUS[s.id]})):[]; }, give:(uid,id,n)=>mbGive(mbUnit(uid),id,n), enemyBody:(gid,e)=>enemyBody(GUEST_BY[gid],e||{}),
    nextGuest:nextGuestAfter, hooks:MB_HOOKS,
    get state(){ return mb?mb.battle:null; }, get outcome(){ return mb&&mb.outcome; }, get log(){ return mb?mb.log:[]; }, get reception(){ return reception; }
  },
  books:{held:heldBooks,count:gid=>bookCount(save,gid),shown:gid=>shownBookCount(save,gid),total:()=>totalBooks(save),maxed:gid=>bookMaxed(save,gid),pool:gid=>poolEntries(save,gid),burn:burnBooks,sourcesOf},
  deck:{toggle:toggleDeckPage,active:()=>activeDeck(save),ready:()=>isDeckReady(save),owned:()=>ownedPageIds(save),ownedCount:id=>ownedCount(save,id),limit:id=>deckLimit(save,id),exclusiveOf:id=>(PAGE_BY[id]&&PAGE_BY[id].exclusiveKey)||null,usable:id=>exclusiveOk(save,save.activeLibrarianId,id),room:id=>deckRoom(save,save.activeLibrarianId,id),fit:id=>pageFit(PAGE_BY[id],(libsKeyOf(save)||{}).id),
    elsewhere:id=>libUnlockedIds(save).filter(l=>l!==save.activeLibrarianId).map(l=>({libId:l,name:save.librarians[l]&&save.librarians[l].name,n:(deckOfLib(save,l)||{pageIds:[]}).pageIds.filter(x=>x===id).length})).filter(x=>x.n>0),
    newIds:()=>(save.pageNew||[]).filter(id=>ownedCount(save,id)>0), gotAt:id=>(save.pageGot||{})[id]||0,
    seen(ids){ const k=new Set(ids||[]); const before=(save.pageNew||[]).length; save.pageNew=(save.pageNew||[]).filter(id=>!k.has(id)); if(save.pageNew.length!==before) persist(); }},
  libs:{list:()=>libsList(save),pick:pickLibrarian,rename:(id,name)=>{ const r=libRename(save,id,name); if(r.ok) persist(); return r; },toggleParty,equipKey,equipGift,unlockedCount:()=>libUnlockedCount(save),nextAt:()=>libNextAt(save),
    keyOf:id=>libsKeyOf(save,id),keyStats:id=>keyStats(KEY_PAGES.find(k=>k.id===id)),giftTotals:id=>giftTotals(save,id),activeSets:id=>activeSets(save,id),bonusLabel},
  imprint:{list:imList,slots:()=>imSlots().slice(),toggle:imToggle,change:imChange,max:IM.slots},   /* 각인 편성(js/core/imprint.js) */
  moon:MoonCore, moonBonus:()=>moonBonus(save,todaySeoul()),
  checkShort, setAudio, persist, saveStale, exportSave, importSave, exportPlayLog, playLog:()=>(save.playLog||[]).slice(),
  reset(){ battleForget(); save=defaultSave(); ensureDecks(save); persist(); return save; }
};
window.Game=Game;

/* 옛 디버그 핸들(테스트·tools/sim 이 쓴다). 화면 함수는 없다. */
window.__studyGame={
  get save(){ return save; },
  engine:{pctEnd,pctRange,COMBAT,TIER,ATK_TYPES,mkUnit,resolveScene,guestCombat,planIntent,expectedDamage,checkShort,keyQsOf,WEAK_POINTS,COMBAT_PAGES,PAGE_BY,hitUnit,playerDieRange,guestDieRange,playerStaggerMax,FLAT_RESIST},
  data:{EGO_GIFTS,KEY_PAGES,COSMETIC_ITEMS,WEAK_POINTS,COMBAT_PAGES,FLOORS,KEY_QUESTIONS},
  BOOK_COVER_N, bookCoverSrc, bookCoverIndex, pageTaint,
  acq:{bookMaxed,shownBookCount,BOOK_POOLS,BOOK_RULES,poolEntries,burnBookOnce,addBooks,bookCount,totalBooks,ownedCount,deckLimit,DECK_MIN,DECK_MAX,sourcesOf,acqAudit,migrateAcq,rollRecallBooks,loadSave,defaultSave,SAVE_KEY},
  setGifts(owned,equipped){ const L=libOf(save); L.gifts.owned=[...owned]; L.gifts.equipped={...emptyEgoEquip(),...(equipped||{})}; persist(); },
  gifts:{giftEffects,giftVivid,giftEffText,withKeyMods,effectiveMaxHp,libOf,giftTotals,giftMaxTotals,activeSets,rollEgoGift,migrateLibrarians,sanitizeLibrarians,equipGift,egoOwned,egoEquip,EGO_GIFT_RULES,loadSave,SAVE_KEY,moonBonus,moonAdjustedRate,todaySeoul},
  toggleDeckPage, isDeckReady, activeDeck, ownedPageIds,
  moon:MoonCore,
  get battle(){ return mb?mb.battle:null; },
  get reception(){ return reception; },
  battleApi:{
    enable(on){ save.multiBattle=!!on; persist(); return save.multiBattle; }, enabled:()=>multiEnabled(),
    begin(guestId,o){ const r=beginBattle(guestId,o); return r.ok?mb.battle:null; },
    create(guestId,o){ mb=mbCreate(guestId,o); reception={guestId,multi:true,isRecall:mb.isRecall,librarianIds:mb.battle.units.filter(u=>u.side==="ally").map(u=>u.libId),sessionCorrect:0,sessionTotal:0,droppedGift:null,phase:"multi",log:mb.log,bookGain:0,levelUpMessage:""}; mbStartScene(); return mb.battle; },
    answer(correct){ return mbAnswer(correct); },
    giftFire(uid,on,foeId){ const u=mbUnit(uid); return mb?mbGiftFire(u,on,foeId?mbUnit(foeId):null,mb.giftPings):false; },
    assign(unitId,dieIdx,cardId,target){ return mbAssign(unitId,dieIdx,cardId,target); },
    unassign(unitId,dieIdx){ return mbUnassign(unitId,dieIdx); },
    target(unitId,dieIdx,target){ return mbTarget(unitId,dieIdx,target); },   /* 책장은 두고 대상만 정함/지움(null) */
    plan(){ return mbPlan(); }, ready(){ return mbReady(); }, untargeted(){ return mbUntargeted(); },
    resolve(){ const ev=battleResolve(); return ev; }, resolveOnly:()=>mbResolve(),
    enemyCap:(gid)=>mbEnemyCap(GUEST_BY[gid]), questionCount:(gid)=>mbQuestionCount(GUEST_BY[gid]), enemyHpTotal:(gid,n)=>mbEnemyHpTotal(GUEST_BY[gid],n),
    allyStats:(mods,gid,n,libId)=>mbAllyStats(mods,gid?GUEST_BY[gid]:null,n,libId), keyStats:(id)=>keyStats(KEY_PAGES.find(k=>k.id===id)), libKeyStats:(libId)=>libKeyStats(libId),
    resolveBegin:()=>mbResolveBegin(), resolveNext:R=>mbResolveNext(R), resolveEnd:R=>mbResolveEnd(R),
    usable:(uid,cid)=>mbUsable(mbUnit(uid),PAGE_BY[cid]), ENEMY_BODY, enemyBody:(gid,e)=>enemyBody(GUEST_BY[gid],e||{}),
    startScene(){ mbStartScene(); return mb.battle; }, relink:()=>mbRelink(), isClash:(u,i)=>mbIsClash(u,i),
    imprint:imBattle, pickImprint:i=>imPick(i),
    setRng(fn){ if(mb) mb.rng=fn; }, setNow, get reception(){ return reception; }, giftRate:(gid,isRecall)=>moonAdjustedRate(!!isRecall,{active:false},masteryOf(gid).dueNow), nextScene(){ if(!mb||mb.outcome) return null; mbStartScene(); return mb.battle; },
    setEnemyTarget(eid,k,target){ const X=mb.x[eid]; X.orig[k]=target?{unit:target.unit,die:target.die}:null; mbRelink(); },
    hand:(uid)=>mb.x[uid].handIds, cardOf:(cid)=>mb.cards[cid]||PAGE_BY[cid]||null, internals:()=>mb.x, prepQ:(q,isKey)=>mbPrepQ(q,!!isKey), get mb(){ return mb; },
    get outcome(){ return mb&&mb.outcome; }, get current(){ return mb&&mb.cur; },
    cardInfo:(cid,uid,die)=>mbCardInfo(cid,uid,die), settle:()=>battleSettle(),
    enemyStats, hooks:MB_HOOKS, ENEMY_STATS, MB, libMods, libStartLight, libStartEmotion, libLightRegen, libDeckIds
  },
  libs:{unlockedCount:libUnlockedCount,nextAt:libNextAt,list:libsList,equipKey:libsEquipKey,setParty:libsSetParty,keyOf:libsKeyOf,sync:syncLibs,UNLOCK_AT:LIB_UNLOCK_AT,ORDER:LIB_ORDER,PARTY_MAX},
  giveAllPages(){ save.unlockedPageIds=COMBAT_PAGES.map(p=>p.id); ensureDecks(save); persist(); },
  setDeckPages(ids){ const d=activeDeck(save); d.pageIds=(ids||[]).slice(0,DECK_MAX); persist(); },
  giftTotals, bonusLabel
};
ensureDecks(save);
