/* 개념의 서고 — 접대가 끝난 뒤: 플레이 기록 한 줄, 승패 처리(mbFinish), 달의 계시 덤, 기프트 판정, 회상 통계 */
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
