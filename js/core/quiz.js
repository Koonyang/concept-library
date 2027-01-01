/* 개념의 서고 — 막 문제: 고르기·섞기, 답 처리(mbAnswer), 감정 코인, 숙달 별·재방문 시계. battle.js 다음에 싣는다 */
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
/* 같은 손님을 또 만나면: 안 풀어 본 문제 → 틀렸거나 다시 볼 때가 된 문제 → 나머지(2026-12-30). 한 판에 다 못 내는 큰 손님에게서 몇 번을 싸워도 못 만나는 문제가 남지 않게.
   같은 무리 안에서는 전처럼 무작위. 처음 만난 손님은 모두 안 풀어 본 문제라 그대로다 */
function mbFreshest(ids){
  if(ids.length<2) return ids; const M=qmemAll(save), day=libDay(nowMs());
  const rank=id=>{ const m=M[id]; return !m||!m.n?0:m.b===0||day>=m.d?1:2; }, best=Math.min(...ids.map(rank)); return ids.filter(id=>rank(id)===best); }
function mbNextQid(live){
  const Q=mb.qs, all=Object.keys(mb.qpool);
  const unasked=all.filter(id=>!Q.asked.includes(id));
  /* 2026-12-09 다시 찾아온 손님(재발현)은 지난번 마지막으로 틀린 문제를 먼저 들고 온다(mb.missed, 틀린 순서대로) */
  const miss=(mb.missed||[]).find(id=>unasked.includes(id));
  if(miss) return {qid:miss,u:mbQOwner(miss,live)};
  if(unasked.length){
    const own=[]; for(const u of live) for(const id of (mb.x[u.id].e.q||[])) if(unasked.includes(id)&&!own.some(o=>o.id===id)) own.push({id,u});
    /* 2026-12-02: 같은 적의 문제끼리도 순서를 섞는다(예전엔 그 적의 첫 문제부터 고정) */
    if(own.length){ const top=new Set(mbFreshest(own.map(o=>o.id))), L=own.filter(o=>top.has(o.id)), o=L[Math.floor(mb.rng()*L.length)]; const mine=(mb.x[o.u.id].e.q||[]).filter(id=>unasked.includes(id)&&top.has(id)); return {qid:mine[Math.floor(mb.rng()*mine.length)],u:o.u}; }
    const L=mbFreshest(unasked); return {qid:L[Math.floor(mb.rng()*L.length)],u:null};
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
  else if(cur.stars<3){ if(now-cur.at>=MASTERY.wait[cur.stars]*DAY_MS&&acc>=MASTERY.acc[cur.stars]-1e-9){ const k=cur.stars+1; next={stars:k,at:now,due:now+MASTERY.due[k-1]*DAY_MS}; }
    else if(now>=cur.due) next.due=now+MASTERY.due[cur.stars-1]*DAY_MS; }   /* 정답률이 모자라도 이겼으면 오늘은 돌아간다(at 은 그대로라 바로 다시 이겨 별을 받을 수 있다) */
  else if(now>=cur.due) next={stars:3,at:cur.at,due:now+MASTERY.due[3]*DAY_MS};
  save.mastery={...(save.mastery||{}),[gid]:next};
  /* 결과 화면의 별 연출용: acc 이번 정답률 · need 다음 별에 필요한 정답률 · from 아직 이르면 별을 받을 수 있는 때(아니면 0) */
  const k=cur.stars, from=k>0&&k<3?cur.at+MASTERY.wait[k]*DAY_MS:0;
  return {before:k,after:next.stars,acc,need:k<3?MASTERY.acc[k]:0,from:from>now?from:0};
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
  gmHook("answer",correct);   /* 적 기믹(gimmick.js) */
  for(const u of mbLive("ally")){ if(correct) mbGiftFire(u,"combo",null,mb.giftPings); if(correct&&mb.cur&&mb.cur.isKey) mbGiftFire(u,"key",null,mb.giftPings); mbGiftFire(u,correct?"correct":"wrong",null,mb.giftPings); }   /* 드문 것부터 */
  if(correct) imFire("combo"); imFire(correct?"correct":"wrong");
  mbEmit("onAnswer",{correct,id:B.question.id,isKey:!!(mb.cur&&mb.cur.isKey),fromUnit:B.question.fromUnit});
  persist();
  return true;
}
