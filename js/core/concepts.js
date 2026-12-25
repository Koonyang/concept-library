/* 개념의 서고 — 개념 지도(2026-12-25, 화면 없음)
   손님 파일의 concepts:[{id, name, q:["q0","k1"], needs:[먼저 알 개념], twin:[헷갈리는 짝]}] 를 모은다.
     name 이 있으면 그 손님이 개념의 주인, 없으면 다른 손님의 개념에 제 문제만 보태는 줄(보스·겹치는 내용).
     문제 하나가 두 개념에 걸쳐도 된다. twin 은 한쪽에만 적어도 서로 짝이 된다.
   개념 상태는 따로 저장하지 않고 문제별 기억(save.qmem, review.js)에서 그때그때 셈한다:
     weak 틀린 채 남은 문제가 있음 · mid 익히는 중 · solid 다 익음(푼 문제 평균 3단계 이상) · null 아직 안 풂
   이걸로: 복습 접대가 최근 틀린 문제와 같은 개념(그다음 헷갈리는 짝)의 다른 문제를 함께 낸다 / 도서관 [개념] 탭 / 손님 정보의 개념 줄 */
const CONCEPTS=[], CONCEPT_BY={}, Q_CONCEPTS={};
for(const f of GUEST_FILES) for(const c of f.concepts||[]) if(c.name) CONCEPTS.push(CONCEPT_BY[c.id]={id:c.id,name:c.name,gid:f.guest.id,floorId:f.guest.floorId,qs:[],needs:[...(c.needs||[])],twin:[...(c.twin||[])]});
for(const f of GUEST_FILES) for(const c of f.concepts||[]) for(const q of c.q){ const C=CONCEPT_BY[c.id], id=f.guest.id+"-"+q; if(!C) continue; C.qs.push(id); (Q_CONCEPTS[id]=Q_CONCEPTS[id]||[]).push(c.id); }
for(const c of CONCEPTS) for(const t of c.twin) if(CONCEPT_BY[t]&&!CONCEPT_BY[t].twin.includes(c.id)) CONCEPT_BY[t].twin.push(c.id);
/* 손님 파일 검사(check:content) */
function conceptErrors(){
  const E=[], own={};
  for(const f of GUEST_FILES){ const g=f.guest, has=new Set([...(g.questions||[]),...(f.keyQuestions||[])].map(q=>q.id)), got=new Set();
    for(const c of f.concepts||[]){ const at=`개념 ${c.id}`;
      if(c.name){ if(own[c.id]) E.push([g.id,`${at} 가 ${own[c.id]} 에도 있음`]); own[c.id]=g.id; } else if(!CONCEPT_BY[c.id]) E.push([g.id,`${at} 를 정한 손님이 없음(name 빠짐?)`]);
      if(!(c.q||[]).length) E.push([g.id,`${at} 에 문제가 없음`]);
      for(const q of c.q||[]){ const id=g.id+"-"+q; if(!has.has(id)) E.push([g.id,`${at} 없는 문제 "${q}"`]); got.add(id); }
      for(const x of [...(c.needs||[]),...(c.twin||[])]) if(!CONCEPT_BY[x]||x===c.id) E.push([g.id,`${at} 이음 "${x}" 가 잘못됨`]); }
    for(const id of has) if(!got.has(id)) E.push([g.id,`문제 "${id}" 에 개념이 없음(concepts)`]); }
  const mark={}, walk=id=>{ if(mark[id]===1) return true; if(mark[id]===2||!CONCEPT_BY[id]) return false; mark[id]=1; const r=CONCEPT_BY[id].needs.some(walk); mark[id]=2; return r; };
  for(const c of CONCEPTS) if(walk(c.id)) E.push([c.gid,`개념 ${c.id} 의 needs 가 빙 돎`]);
  return E; }
/* 개념 하나의 지금 상태 {seen 푼 문제, all, miss 틀린 채 남은 문제, k 0~1, st} */
function conceptState(id){ const C=CONCEPT_BY[id], M=qmemAll(save), L=C.qs.map(q=>M[q]).filter(m=>m&&m.n), miss=L.filter(m=>m.b===0).length;
  const k=L.length?L.reduce((t,m)=>t+Math.min(3,m.b)/3,0)/L.length:0;
  return {id,seen:L.length,all:C.qs.length,miss,k,st:!L.length?null:miss?"weak":k>=1?"solid":"mid"}; }
/* 한 번이라도 푼 개념들. 약한 것부터(틀린 비율 → 덜 익은 것), 그다음 실린 순서 */
function conceptList(){ return CONCEPTS.map(c=>({...conceptState(c.id),name:c.name,gid:c.gid,floorId:c.floorId})).filter(c=>c.st)
  .map((c,i)=>({c,i})).sort((a,b)=>(b.c.miss/b.c.seen-a.c.miss/a.c.seen)||a.c.k-b.c.k||a.i-b.i).map(x=>x.c); }
const guestConcepts=gid=>CONCEPTS.filter(c=>c.qs.some(q=>REVIEW_SRC[q]===gid)).map(c=>({...conceptState(c.id),name:c.name}));
/* 도서관에서 보는 한 장: 이어진 개념과 푼 문제(아직 안 푼 문제·안 만난 개념은 숨김) */
function conceptInfo(id){ const C=CONCEPT_BY[id]; if(!C) return null; const M=qmemAll(save), link=L=>L.map(x=>({...conceptState(x),name:CONCEPT_BY[x].name})).filter(x=>x.st);
  const find=q=>{ const g=GUEST_BY[REVIEW_SRC[q]]; return [...(g.questions||[]),...keyQsOf(g)].find(x=>x.id===q); };
  return {...conceptState(id),name:C.name,gid:C.gid,floorId:C.floorId,needs:link(C.needs),twin:link(C.twin),next:link(CONCEPTS.filter(c=>c.needs.includes(id)).map(c=>c.id)),
    qs:C.qs.filter(q=>M[q]&&M[q].n).sort((a,b)=>M[a].b-M[b].b).map(q=>{ const x=find(q); return {id:q,b:M[q].b,prompt:x.prompt,answer:x.type==="short"?x.answer:x.options[x.correctIndex],why:x.why}; })}; }
/* 복습에 끼울 형제 문제: 최근 틀린 문제마다 같은 개념에서 둘, 헷갈리는 짝에서 하나(가장 오래전에 본 것, 오늘 푼 것은 빼고) → Set */
const NEAR={days:14,same:2,twin:1};
function conceptNear(M,day){
  const out=new Set(), take=(ids,n)=>{ ids.filter(q=>M[q]&&M[q].b>0&&M[q].t<day&&!out.has(q)).sort((a,b)=>M[a].t-M[b].t||mbHash(a)-mbHash(b)).slice(0,n).forEach(q=>out.add(q)); }, done=new Set();
  for(const q in M){ const m=M[q]; if(m.b!==0||!m.n||m.t<day-NEAR.days) continue; for(const id of Q_CONCEPTS[q]||[]){ if(done.has(id)) continue; done.add(id); take(CONCEPT_BY[id].qs,NEAR.same); CONCEPT_BY[id].twin.forEach(t=>take(CONCEPT_BY[t].qs,NEAR.twin)); } }
  return out; }
