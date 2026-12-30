/* 개념의 서고 — 문제별 기억 기록과 복습 접대 (2026-12-23, 화면 없음)
   기억 기록 save.qmem = { 문제id: {b, d, t, k, n, l} }
     b 단계(0~6) · d 다시 볼 날(서고 날짜 번호) · t 마지막으로 푼 날 · k 맞힌 수 · n 푼 수 · l 한 번 익힌 뒤 다시 틀린 수
     맞히면(다시 볼 날이 됐을 때만) 한 단계 오르고 STEP[b]일(OX 는 절반) 뒤에 다시. 같은 날 여러 번 맞혀도 한 단계만. 틀리면 0단계·오늘 다시.
     서고 날짜 = 서울 오전 6시에 바뀜(달의 계시와 같음). 모든 접대(다대다)의 답이 쌓인다. 처음 켤 때 플레이 기록(save.playLog)으로 채운다.
   복습 접대 = 가짜 손님 하나(GUEST_BY.review, WEAK_POINTS 에는 없음). 접대한 적 있는(책이 된) 손님들의 문제에서 때가 된 것부터 골라,
     그 문제를 냈던 적들이 섞여 찾아온다(능력치·책장은 각자 원래 손님 것, e.src). 책·숙달 별·기프트는 없고, 하루 첫 승리에 책 1권. */
const REVIEW={ id:"review", step:[0,1,3,7,14,30,60], ox:.5, size:12, min:6, perGuest:4, enemies:3 };
const libDay=ms=>Math.floor((ms+3*3600e3)/DAY_MS);   /* 서울(+9시간) 오전 6시 기준 날짜 번호 */
const REVIEW_SRC=(()=>{ const m={}; for(const g of WEAK_POINTS) for(const q of [...(g.questions||[]),...keyQsOf(g)]) m[q.id]=g.id; return m; })();   /* 문제 → 손님 */
const REVIEW_OX=new Set(WEAK_POINTS.flatMap(g=>[...(g.questions||[]),...keyQsOf(g)]).filter(q=>q.type==="ox").map(q=>q.id));   /* 찍어도 반은 맞는 문제: 다시 볼 간격이 절반(올림) */
function qmemNext(m,ok,day,ox){
  m=m||{b:0,d:day,t:day,k:0,n:0,l:0}; const o={...m,t:day,n:m.n+1,k:m.k+(ok?1:0)};
  if(!ok){ if(m.b>=2) o.l=m.l+1; o.b=0; o.d=day; }
  else if(day>=m.d){ o.b=Math.min(REVIEW.step.length-1,m.b+1); o.d=day+Math.ceil(REVIEW.step[o.b]*(ox?REVIEW.ox:1)); }
  return o; }
function qmemAll(s){
  if(s.qmem&&typeof s.qmem==="object"&&!Array.isArray(s.qmem)) return s.qmem;
  const M={}; for(const r of s.playLog||[]) for(const a of r.a||[]) if(REVIEW_SRC[a[0]]) M[a[0]]=qmemNext(M[a[0]],!!a[1],libDay(r.end||r.at||0),REVIEW_OX.has(a[0]));
  return s.qmem=M; }
function qmemSee(qid,ok){ if(!REVIEW_SRC[qid]) return; const M=qmemAll(save); save.qmem={...M,[qid]:qmemNext(M[qid],ok,libDay(nowMs()),REVIEW_OX.has(qid))}; }
/* 복습할 수 있는 문제(책이 된 손님의 것)와 급한 정도. 기록이 없는 문제는 오래전에 본 것으로 친다 */
function reviewPool(){
  const M=qmemAll(save), day=libDay(nowMs()), out=[], near=conceptNear(M,day);   /* near = 최근 틀린 문제와 같은 개념의 다른 문제(concepts.js) */
  for(const qid in REVIEW_SRC){ const gid=REVIEW_SRC[qid]; if(!save.conqueredIds.includes(gid)) continue; const m=M[qid];
    if(!m){ out.push({qid,gid,due:true,w:1}); continue; }
    const due=day>=m.d; out.push({qid,gid,due,near:!due&&near.has(qid),w:!due&&near.has(qid)?.9:due?(day-m.d+1)/Math.max(1,REVIEW.step[m.b])+(m.b===0?2:0)+m.l*.5:-(m.d-day)/Math.max(1,REVIEW.step[m.b])}); }
  return out; }
/* 급한 것부터(때가 된 문제와, 최근 틀린 개념의 형제 문제), 한 손님에서 perGuest 개까지(모자라면 더). 오늘 안에서는 같은 순서가 나오게 섞지 않는다 */
function reviewPick(){
  const L=reviewPool().map(x=>({...x,on:x.due||x.near})).sort((a,b)=>(b.on-a.on)||b.w-a.w||mbHash(a.qid)-mbHash(b.qid)), n=Math.min(REVIEW.size,L.length), got=[], cnt={};
  for(const x of L){ if(got.length>=n) break; if((cnt[x.gid]||0)>=REVIEW.perGuest) continue; cnt[x.gid]=(cnt[x.gid]||0)+1; got.push(x); }
  for(const x of L){ if(got.length>=n) break; if(!got.includes(x)) got.push(x); }
  return got; }
/* 층 화면용: {open, due 때가 된 문제 수, n 이번에 낼 문제 수, from:[개념…], reward 오늘 책을 아직 안 받음} */
function reviewInfo(){
  const P=reviewPool(), pick=reviewPick(), c={}; pick.forEach(x=>c[x.gid]=(c[x.gid]||0)+1);
  return {open:P.length>=REVIEW.min,due:P.filter(x=>x.due).length,n:pick.length,from:Object.keys(c).sort((a,b)=>c[b]-c[a]).map(id=>GUEST_BY[id].concept),reward:save.reviewDay!==libDay(nowMs())&&!!reviewBookOf(pick)}; }
function reviewBookOf(pick){ const c={}; pick.forEach(x=>c[x.gid]=(c[x.gid]||0)+1);
  return Object.keys(c).sort((a,b)=>c[b]-c[a]).find(id=>!bookMaxed(save,id)&&!(bossOf(id)&&bossShown(save,bossOf(id).id)))||null; }
/* 오늘의 복습 손님을 꾸려 GUEST_BY.review 에 둔다 */
function reviewGuest(){
  const pick=reviewPick(); if(pick.length<REVIEW.min) return null;
  const order=pick.map(x=>x.qid), c={}; pick.forEach(x=>c[x.gid]=(c[x.gid]||0)+1);   /* 내는 순서는 급한 것부터(손님이 섞인다), 적에게 나눌 때만 손님끼리 모은다 */
  pick.sort((a,b)=>c[b.gid]-c[a.gid]||(a.gid<b.gid?-1:a.gid>b.gid?1:0));
  const nE=Math.min(REVIEW.enemies,Math.max(1,Math.floor(pick.length/2))), used=new Set(), enemies=[];
  for(let i=0;i<nE;i++){ const part=pick.slice(Math.round(i*pick.length/nE),Math.round((i+1)*pick.length/nE)); let who=null;
    for(const all of [part,pick]) for(const x of all){ if(who) break; const g=GUEST_BY[x.gid], e=(g.enemies||[]).find(e=>(e.q||[]).includes(x.qid)&&!used.has(e.key))||(all===pick&&(g.enemies||[]).find(e=>!used.has(e.key))); if(e) who={g,e}; }
    if(!who) break; used.add(who.e.key);
    enemies.push({...who.e,solo:undefined,dice:undefined,extra:undefined,src:who.g.id,topic:who.g.concept,leader:i===0,q:part.map(x=>x.qid)}); }
  const inPlay=new Set(enemies.flatMap(e=>e.q)), lead=GUEST_BY[enemies[0].src], qs=pick.filter(x=>inPlay.has(x.qid)), of=(x,L)=>L.find(q=>q.id===x.qid);
  const g={id:REVIEW.id,review:true,floorId:lead.floorId,concept:"다시 펼친 책장들",subject:"복습",weakness:2,archetype:lead.archetype,palette:lead.palette,accessory:lead.accessory,book:lead.book,explanation:"",
    questions:qs.map(x=>of(x,GUEST_BY[x.gid].questions||[])).filter(Boolean),enemies,combat:lead.combat,pick:qs,order};
  g.keyQuestions=qs.map(x=>of(x,GUEST_BY[x.gid].questions||[])?null:of(x,keyQsOf(GUEST_BY[x.gid]))).filter(Boolean);
  return GUEST_BY[REVIEW.id]=g; }
/* 이 문제가 원래 어느 손님 것인지(복습이면 그 손님, 아니면 지금 손님) */
const quizGuest=(guest,qid)=>guest&&guest.review&&GUEST_BY[REVIEW_SRC[qid]]||guest;
/* 복습 승리: 하루 첫 승리에 책 1권. 결과 {gid, n} 또는 null */
function reviewReward(guest){ const day=libDay(nowMs()); if(save.reviewDay===day) return null; const gid=reviewBookOf(guest.pick||[]); save.reviewDay=day; if(!gid) return null; addBooks(save,gid,1); return {gid,n:1}; }
