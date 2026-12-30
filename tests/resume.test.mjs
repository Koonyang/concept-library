/* 접대 이어하기(js/core/resume.js)·달의 계시 복습(moon.js)·OX 복습 간격(review.js). 브라우저 없이 규칙만 */
import { loadCore } from "../tools/lib/core.mjs";
let fails = 0; const ok = (c, n, o) => { if (!c) fails++; console.log(c ? "PASS" : "FAIL", n, o === undefined ? "" : JSON.stringify(o).slice(0, 700)); };
const KEY = "concept-library-game-v1", KEEP = KEY + "-battle";
const boot = (S = {}) => { const { run } = loadCore({ localStorage: { getItem: k => S[k] ?? null, setItem: (k, v) => { S[k] = String(v); }, removeItem: k => { delete S[k]; } } }); return { S, run, j: c => JSON.parse(run(`JSON.stringify((()=>{${c}})())`)) }; };

/* ---------- 이어하기 ---------- */
const SETUP = `var rngOf=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  save.unlockedKeyIds=KEY_PAGES.map(k=>k.id); syncLibs(save); libsSetParty(save,["kyu","lib2","lib3"]); var ALL=COMBAT_PAGES.filter(p=>!p.starter).map(p=>p.id);
  for(const p of ALL) save.pageCounts[p]=3; save.conqueredIds=WEAK_POINTS.slice(0,9).map(g=>g.id); save.imprints=save.conqueredIds.slice(0,6);
  /* cut: 막이 열릴 때·답한 뒤마다 껐다 켠다. 주사위 굴림은 둘 다 단계마다 같은 씨앗 */
  var play=(gid,cut,seed)=>{ const S0=JSON.stringify(save), R0=Math.random; Math.random=rngOf(seed); const out=[]; let n=0, cuts=0;
    const deck=ALL.map((id,i)=>[(i*7919+seed*31)%1009,id]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]); save.decks.forEach((d,k)=>d.pageIds=deck.slice(k*12,k*12+12));
    const step=()=>{ n++; if(cut&&mb&&!mb.outcome){ const had=JSON.stringify(mb.battle); mb=null; reception=null; const r=battleResume(); if(!r.ok||JSON.stringify(mb.battle)!==had) throw Error("이어하기 실패 "+gid+" "+n); cuts++; } if(mb) mb.rng=rngOf(seed*1000+n); Math.random=rngOf(seed*77+n); };
    const b=beginBattle(gid,{keep:true}); if(!b.ok) throw Error(b.why); step();
    while(mb&&!mb.outcome&&mb.battle.scene<14){ const B=mb.battle;
      if(B.phase==="imprint"){ Game.battle.pickImprint(0); step(); }
      Game.battle.answer(mbHash(mb.battle.question.id+seed)%3>0); step();
      for(const u of mbLive("ally")) u.dice.forEach((d,i)=>{ const c=mb.x[u.id].handIds.find(c=>mbUsable(u,PAGE_BY[c]).usable), e=mbLive("enemy")[i%mbLive("enemy").length]; if(c&&e) mbAssign(u.id,i,c,mbNoTarget(PAGE_BY[c])?null:{unit:e.id,die:e.dice.length?0:null}); });
      const P=mbResolveBegin(); if(!P) throw Error("개막 안 됨"); while(mbResolveNext(P)); battleStepEnd(P); if(mb&&!mb.outcome) step();
      out.push(mb.battle.units.map(u=>[u.id,u.hp,u.stagger,u.light,u.emotion,(u.status||[]).map(s=>s.id+s.stacks).join()].join(":")).join(" ")+" "+mb.battle.scene+(mb.battle.question.id||"")); }
    const o={out,log:mb.log.length,end:mb.outcome,rec:[reception.sessionTotal,reception.sessionCorrect],same:mb.log===reception.log,left:!!localStorage.getItem(KEEP_KEY),cuts};
    if(!mb.outcome) Game.battle.leave(); mb=null; reception=null; o.gone=!localStorage.getItem(KEEP_KEY); const s=JSON.parse(S0); for(const k in save) delete save[k]; Object.assign(save,s); Math.random=R0; return o; };`;
{ const c = boot(); c.run(SETUP);
  const r = c.j(`const bad=[]; let cuts=0, ends=0, sum=0; for(const g of WEAK_POINTS) for(const seed of [3,8]){ const a=play(g.id,false,seed), b=play(g.id,true,seed); cuts+=b.cuts; ends+=!!b.end; sum+=b.out.length;
    if(JSON.stringify({...a,cuts:0})!==JSON.stringify({...b,cuts:0})||!b.same||!b.gone||(b.end&&b.left)) bad.push([g.id,seed,a.out.findIndex((x,i)=>x!==b.out[i]),a.end,b.end]); } return {bad,cuts,ends,scenes:sum};`);
  ok(!r.bad.length && r.cuts > 500 && r.ends > 10, "막마다 껐다 켜도 끝까지 똑같이 진행(모든 손님)", r); }
{ const S = {}, a = boot(S); a.run(SETUP + `beginBattle("beccaria",{keep:true}); var q0=mb.battle.question.id; Game.battle.answer(false);`);
  const b = boot(S), i = b.j(`return Game.battle.resumable()`), r = b.j(`const r=Game.battle.resume(); return {ok:r.ok,phase:mb.battle.phase,correct:mb.battle.question.correct,re:Game.battle.answer(true),n:save.questionsAnswered}`);
  ok(i.guestId === "beccaria" && i.scene === 1 && r.ok && r.phase === "assign" && r.correct === false && !r.re && r.n === 1, "앱을 새로 켜도 이어짐, 답한 문제에 다시 답할 수 없음", { r, kb: Math.round(S[KEEP].length / 1024) });
  ok(S[KEEP].length < 200000, "담는 크기", S[KEEP].length);
  const d = boot({ ...S }); const q = d.j(`beginBattle("bentham",{keep:true}); return {log:save.playLog.map(x=>[x.g,x.r]),now:Game.battle.resumable().guestId}`);
  ok(JSON.stringify(q.log) === '[["beccaria","quit"]]' && q.now === "bentham", "이어 하지 않고 다른 접대를 시작하면 나간 판으로 남음", q);
  const e = boot({ ...S }); e.run(`Game.battle.leave()`); ok(e.run(`!!Game.battle.resumable()`), "첫 화면을 여는 것만으로는 안 지워짐");
  e.run(`Game.battle.resume(); Game.battle.leave()`); ok(!e.S[KEEP], "나가면 지워짐");
  const bad = [["글자가 잘림", S[KEEP].slice(0, 900)], ["없어진 책장", S[KEEP].replace(/\["breathe"\]/g, '["no-such-page"]').replace(/"[a-z-]+-q\d+"/g, '"no-q1"')], ["다른 형식", '{"v":99}'], ["빈 내용", "{}"]].filter(([, v]) => { const x = boot({ ...S, [KEEP]: v }); return x.run(`!!Game.battle.resumable()||Game.battle.resume().ok`) || !x.run(`beginBattle("beccaria",{keep:true}).ok`); });
  ok(!bad.length, "깨졌거나 게임이 바뀐 이어하기는 조용히 버리고 새로 시작", bad.map(x => x[0]));
  const sim = boot(); sim.run(`beginBattle("beccaria"); Game.battle.answer(true)`); ok(!sim.S[KEEP], "화면이 아닌 접대(시뮬)는 담지 않음"); }
{ const S = {}, a = boot(S); a.run(`save.conqueredIds=WEAK_POINTS.map(g=>g.id); persist(); beginBattle("review",{keep:true}); Game.battle.answer(true); var U=JSON.stringify(mb.battle)`); const U = a.run("U"), b = boot(S);
  ok(b.run(`Game.battle.resume().ok&&JSON.stringify(mb.battle)`) === U && b.run(`GUEST_BY.review.questions.length>0&&mb.guest===GUEST_BY.review`), "복습 접대도 같은 무리로 이어짐"); }

/* ---------- 달의 계시 복습 ---------- */
const W = `window.MOON_WORDS=Array.from({length:300},(_,i)=>({id:"w"+i,en:"en"+i,ko:"뜻"+i,pos:"n"})); var D0=Date.UTC(2026,11,20,3), dd=0; MoonCore.setNow(()=>new Date(D0+dd*864e5));
  var day=(wrong,replayWrong)=>{ MoonCore.open(); const st=MoonCore.start("reveal"); const ids=st.qs.map(q=>q.word.id); const go=bad=>{ for(let q;q=MoonCore.current();) MoonCore.answer(bad.includes(q.word.id)?(q.correctIndex+1)%4:q.correctIndex); }; go(wrong||[]); if(MoonCore.state.phase==="bridge"){ if(replayWrong==="skip") MoonCore.skipReplay(); else { MoonCore.start("replay"); go(replayWrong||[]); } } const r={ids,phase:MoonCore.state.phase}; MoonCore.close(); return r; };`;
{ const c = boot(); c.run(W);
  const r = c.j(`const a=day(["w0","w1"],["w1"]); const pos=save.moonPos, m0=save.moonMem.w0, m1=save.moonMem.w1, m2=save.moonMem.w2, sh=save.moonShards.slice(); dd=1; const n=MoonCore.todaysReview(), b=day(); const m0b=save.moonMem.w0; dd=2; const c3=day(); return {a:a.ids.length,ph:a.phase,pos,m0,m1,m2,sh,n,b:b.ids.length,b0:b.ids.includes("w0"),bNew:b.ids.filter(x=>+x.slice(1)>=30).length,b1:b.ids.includes("w1"),m0b,c0:c3.ids.includes("w0")};`);
  ok(r.a === 30 && r.ph === "result" && r.pos === 30 && r.m0[2] === 1 && !r.m1 && r.sh.join() === "w1" && !r.m2[2] && r.m2[1] - r.m0[1] === 13, "틀렸다 맞힌 단어는 내일, 바로 맞힌 단어는 14일 뒤, 끝내 틀린 단어는 편린", r);
  ok(r.n === 1 && r.b === 30 && r.b0 && !r.b1 && r.bNew === 29 && r.m0b[1] - r.m0[1] === 4 && !r.c0, "다음 날: 복습 1 + 새 단어 29, 맞히면 간격이 늘어남", r);
  const p = c.j(`MoonCore.open(); MoonCore.startPurify(["w1"]); MoonCore.answer(MoonCore.current().correctIndex); MoonCore.close(); const m=save.moonMem.w1; dd=3; return {sh:save.moonShards,m,back:MoonCore.todaysWords().some(w=>w.id==="w1")}`);
  ok(!p.sh.length && p.m[2] === 1 && p.back, "정화한 단어는 다음 날 계시로 돌아옴", p); }
{ const S = {}; const c0 = boot(S); c0.run(`save.moonChunk=4; save.moonShards=["w5"]; delete save.moonMem; delete save.moonPos; persist()`); const c = boot(S); c.run(W);
  const r = c.j(`const T=MoonCore.todaysWords().map(w=>+w.id.slice(1)); return {n:T.length,rev:MoonCore.todaysReview(),old:T.filter(i=>i<120).length,fresh:Math.min(...T.filter(i=>i>=120)),five:T.includes(5)}`);
  ok(r.n === 30 && r.rev === 10 && r.old === 10 && r.fresh === 120 && !r.five, "예전 저장: 지나온 단어가 바로 복습에 섞이고 새 단어는 이어서", r);
  const l = c.j(`const seen=new Set(), rev=[]; let short=0; for(dd=0;dd<40;dd++){ rev.push(MoonCore.todaysReview()); const d=day(); if(d.ids.length!==30||new Set(d.ids).size!==30) short++; d.ids.forEach(x=>seen.add(x)); } return {seen:seen.size,short,max:Math.max(...rev)}`);
  ok(!l.short && l.max <= 10 && l.seen >= 285, "40일: 늘 겹침 없이 30개, 복습은 10개까지, 한 바퀴가 돎", l); }
{ const c = boot(); const r = c.j(`const n=MoonCore.todaysWords().length, w=MoonCore.words().length; const out=[]; let x=0; MoonCore.setNow(()=>new Date(Date.UTC(2027,0,1,3)+x*864e5)); for(x=0;x<20;x++){ MoonCore.open(); MoonCore.start("reveal"); for(let q;q=MoonCore.current();) MoonCore.answer(q.correctIndex); out.push(MoonCore.state.revealTotal); MoonCore.close(); } return {n,w,out}`); ok(r.out.every(k => k === Math.min(30, r.w)), "단어가 적어도 날마다 채움", r); }

/* ---------- OX ---------- */
{ const r = boot().j(`const walk=ox=>{ let m=null,d=100; const g=[]; for(let i=0;i<6;i++){ m=qmemNext(m,true,d,ox); g.push(m.d-d); d=m.d; } return g; }; return {mc:walk(false),ox:walk(true),n:REVIEW_OX.size}`);
  ok(r.mc.join() === "1,3,7,14,30,60" && r.ox.join() === "1,2,4,7,15,30" && r.n > 200, "OX 는 다시 볼 간격이 절반", r); }
console.log("fails", fails); process.exit(fails ? 1 : 0);
