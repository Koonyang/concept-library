/* 문제별 기억 기록·복습 접대(js/core/review.js). 브라우저 없이 규칙만(1초 안) */
import { loadCore, guestFileGaps } from "../tools/lib/core.mjs";
let fails = 0; const ok = (c, n, o) => { if (!c) fails++; console.log(c ? "PASS" : "FAIL", n, o === undefined ? "" : JSON.stringify(o).slice(0, 600)); };
const { run } = loadCore();
const J = code => JSON.parse(run(`JSON.stringify((()=>{${code}})())`));
{ const g = guestFileGaps(); ok(!g.notLoaded.length && !g.missing.length, "손님 파일이 모두 index.html 에 실림", g); }
run(`var T0=Date.UTC(2026,11,23,3), dayOff=0; setNow(()=>T0+dayOff*864e5);`);

let r = J(`const s=[]; let m=null; const at=(ok,d)=>{ m=qmemNext(m,ok,d); s.push([m.b,m.d]); };
  at(true,100); at(true,100); at(true,101); at(true,103); at(true,104); at(false,105); at(true,105); at(true,106); return {s,m};`);
ok(JSON.stringify(r.s) === "[[1,101],[1,101],[2,104],[2,104],[3,111],[0,105],[1,106],[2,109]]" && r.m.l === 1 && r.m.n === 8 && r.m.k === 7, "간격: 하루에 한 단계, 이르면 그대로, 틀리면 처음부터", r);
r = J(`return [Date.UTC(2026,11,22,20,59),Date.UTC(2026,11,22,21,0)].map(libDay);`);
ok(r[1] === r[0] + 1, "서고 날짜는 서울 오전 6시에 바뀜", r);

r = J(`const dup={}; let n=0; for(const g of WEAK_POINTS) for(const q of [...g.questions,...(KEY_QUESTIONS[g.id]||[])]){ n++; dup[q.id]=(dup[q.id]||0)+1; } return {n,dup:Object.keys(dup).filter(k=>dup[k]>1)};`);
ok(!r.dup.length, "문제 id 는 게임 전체에서 하나뿐", r);

r = J(`const i=reviewInfo(); return {open:i.open,begin:Game.battle.begin("review").ok};`);
ok(!r.open && !r.begin, "책이 된 손님이 없으면 복습이 없음", r);

r = J(`save.playLog=[{g:"pomodoro",at:T0-9*864e5,end:T0-9*864e5,a:[["pomodoro-q0",1,0,0],["pomodoro-q1",0,0,0]]}]; delete save.qmem; const M=qmemAll(save); return {a:M["pomodoro-q0"],b:M["pomodoro-q1"]};`);
ok(r.a && r.a.b === 1 && r.b && r.b.b === 0, "처음엔 플레이 기록으로 채움", r);

r = J(`save.conqueredIds=["beccaria","robbery","neural-network","what-is-ai"]; const p=reviewPick(), c={}; p.forEach(x=>c[x.gid]=(c[x.gid]||0)+1);
  const g=reviewGuest(); return {n:p.length,c,enemies:g.enemies.map(e=>[e.key,e.src,e.q.length]),all:g.enemies.flatMap(e=>e.q).length,pool:Object.keys(mbQuestionPool(g)).length,keys:new Set(g.enemies.map(e=>e.key)).size};`);
ok(r.n === 12 && Object.values(r.c).every(n => n <= 4) && Object.keys(r.c).length >= 3 && r.enemies.length === 3 && r.all === 12 && r.pool === 12 && r.keys === 3, "12문제를 여러 손님에게서 섞고 적 셋이 나눠 가짐", r);

/* 한 판: 전부 정답으로 이김 → 책 1권, 원래 손님 앞으로 기록, 다음엔 급한 문제가 줄어듦 */
r = J(`const before=reviewInfo().due, qs0=JSON.stringify(save.mastery||{}), books0=totalBooks(save), b=Game.battle.begin("review"), st=Game.battle.state, asked=[], gids=[];
  const skins=st.units.filter(u=>u.side==="enemy").map(u=>!!u.skin&&!!u.name); let guard=0, expl=0;
  while(!Game.battle.outcome&&guard++<12){ asked.push(st.question.id); const src=REVIEW_SRC[st.question.id]; gids.push(src); Game.battle.answer(guard%5!==0); if(Game.battle.explain()&&Game.battle.explain()===mb.cur.q.why&&mb.cur.q.id===st.question.id) expl++; for(const u of st.units){ u.hp=u.maxHp=999; const c=mb.x[u.id].cu; c.hp=c.hpMax=999; c.st=c.stMax=999; } Game.battle.resolve(); if(guard<12&&st.question.id===asked[asked.length-1]) return {stuck:asked}; }
  mb.outcome="win"; mbFinish(); const res=Game.battle.settle(); Game.battle.leave(); const after=reviewInfo();
  Game.battle.begin("review"); mb.outcome="win"; mbFinish(); const res2=Game.battle.settle(); Game.battle.leave();
  return {ok:b.ok,skins,asked:asked.length,uniq:new Set(asked).size,mix:gids.slice(0,4),expl,before,after:after.due,res,book2:res2.bookGain,books:totalBooks(save)-books0,mastery:JSON.stringify(save.mastery||{})===qs0,conq:save.conqueredIds.includes("review"),stat:!!save.recallStats.review,wrongDue:asked.filter((q,i)=>(i+1)%5===0).every(q=>save.qmem[q].b===0)};`);
ok(r.ok && r.skins.every(Boolean) && r.uniq === r.asked && r.expl === r.asked && new Set(r.mix).size >= 2, "문제가 손님 섞여 나오고 해설은 그 문제 것", r);
ok(r.before - r.after === 10 && r.wrongDue, "맞힌 만큼 오늘 복습이 줄고 틀린 것은 남음", { before: r.before, after: r.after });
ok(r.res.review && r.res.bookGain === 1 && r.book2 === 0 && r.books === 1, "책은 하루 첫 승리에 한 권", { res: r.res, book2: r.book2 });
ok(r.mastery && !r.conq && !r.stat, "숙달 별·정복 목록은 그대로");

r = J(`dayOff=1; const i=reviewInfo(); save.conqueredIds=WEAK_POINTS.map(g=>g.id); let bad=[]; for(let d=0;d<60;d++){ dayOff=d; const g=reviewGuest(), b=Game.battle.begin("review"); if(!b.ok||g.enemies.length!==3||g.enemies.flatMap(e=>e.q).length!==12){ bad.push([d,g&&g.enemies.length]); continue; } for(const q of g.order) qmemSee(q,d%3!==0); Game.battle.leave(); }
  return {reward:i.reward,bad};`);
ok(r.reward && !r.bad.length, "날이 바뀌면 보상이 다시, 60일 동안 늘 12문제·적 셋", r);
/* 개념 지도(concepts.js) */
r = J(`const E=conceptErrors(); return {E,n:CONCEPTS.length,q:Object.keys(Q_CONCEPTS).length,all:Object.keys(REVIEW_SRC).length,twin:CONCEPTS.every(c=>c.twin.every(t=>CONCEPT_BY[t].twin.includes(c.id)))};`);
ok(!r.E.length && r.q === r.all && r.twin, "모든 문제에 개념이 있고 이음이 맞음", r);
r = J(`const keep=save.qmem, day=1000, mk=(b,t)=>({b,d:day+30,t,k:3,n:4,l:0}); dayOff=0; save.qmem={}; const D0=libDay(nowMs()); const M={}; for(const q in REVIEW_SRC) M[q]={...mk(4,D0-5),d:D0+9}; save.qmem=M; save.conqueredIds=WEAK_POINTS.map(g=>g.id);
  const none=reviewPool().filter(x=>x.near).length; M["theft-intent-q8"]={...M["theft-intent-q8"],b:0,d:D0,t:D0-1}; M["theft-intent-q11"].t=D0;
  const near=reviewPool().filter(x=>x.near).map(x=>x.qid), pick=reviewPick().map(x=>x.qid), st=conceptState("theft-start"), first=conceptList()[0].id, info=conceptInfo("theft-start"), due=reviewInfo().due;
  save.qmem={}; const empty=conceptList().length; save.qmem=keep; return {none,near,same:near.filter(q=>Q_CONCEPTS[q].includes("theft-start")).length,twin:near.filter(q=>Q_CONCEPTS[q].includes("theft-start-night")).length,p0:pick[0],pin:near.every(q=>pick.includes(q)),st,first,q0:info.qs[0].id,due,empty};`);
ok(r.none === 0 && r.same === 2 && r.twin === 1 && !r.near.includes("theft-intent-q11"), "틀린 문제의 같은 개념 둘·헷갈리는 짝 하나가 끼고 오늘 푼 것은 빠짐", r);
ok(r.p0 === "theft-intent-q8" && r.pin && r.due === 1, "틀린 문제가 맨 앞, 형제 문제도 같은 판에", r);
ok(r.st.st === "weak" && r.first === "theft-start" && r.q0 === "theft-intent-q8" && r.empty === 0, "약한 개념이 맨 위, 안 푼 저장은 빈 지도", r);

r = J(`persist(); const n=Object.keys(save.qmem).length, s=loadSave(); return {n,back:Object.keys(s.qmem||{}).length,kb:JSON.stringify(save.qmem).length};`);
ok(r.n > 50 && r.back === r.n && r.kb < 60000, "기록 저장 크기", r);
console.log("fails", fails); process.exit(fails ? 1 : 0);
