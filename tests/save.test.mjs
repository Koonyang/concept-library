/* 저장 지키기·주관식 채점·문제 고르기·합 판정·미리 받기 목록(2026-12-30 점검). 브라우저 없이(1초 안) */
import { loadCore } from "../tools/lib/core.mjs"; import { block, current } from "../tools/deploy/preload.mjs";
let fails = 0; const ok = (c, n, o) => { if (!c) fails++; console.log(c ? "PASS" : "FAIL", n, o === undefined ? "" : JSON.stringify(o).slice(0, 600)); };
const KEY = "concept-library-game-v1", REV = KEY + "-rev", OLD = KEY + "-broken";
const boot = S => { const { run } = loadCore({ localStorage: { getItem: k => S[k] ?? null, setItem: (k, v) => { S[k] = String(v); }, removeItem: k => { delete S[k]; } } }); return { run, j: c => JSON.parse(run(`JSON.stringify((()=>{${c}})())`)) }; };

/* ---------- 깨진 저장 ---------- */
const base = boot({}).j(`const s=defaultSave(); s.conqueredIds=["beccaria","bentham"]; s.receptionsWon=7; s.bookCounts={beccaria:3}; return s;`);
{ const lost = [], noCopy = [];
  for (const [k, v] of [["decks", [null]], ["decks", [{ id: "a", pageIds: 3 }]], ["librarians", { kyu: null }], ["librarians", { kyu: { gifts: { owned: 5 } } }], ["conceptStats", null], ["bookCounts", "x"], ["playLog", null], ["mastery", null], ["party", 3], ["story", null]]) {
    const raw = JSON.stringify({ ...base, [k]: v }), S = { [KEY]: raw }, c = boot(S); c.run(`Game.battle.begin("beccaria"); mbAnswer(true); persist()`);
    const o = JSON.parse(S[KEY]); if (o.receptionsWon !== 7 || o.conqueredIds.length !== 2) lost.push(k); if (S[OLD] !== raw) noCopy.push(k); }
  ok(!lost.length, "한 칸이 깨져도 나머지 진행은 남음", lost); ok(!noCopy.length, "버린 게 있으면 원본을 남김", noCopy); }
{ const cut = JSON.stringify(base).slice(0, 200), S = { [KEY]: cut }; boot(S).run("persist()"); ok(S[OLD] === cut, "글자가 잘린 저장도 덮어쓰기 전에 원본을 남김"); }
{ const S = { [KEY]: JSON.stringify(base) }; boot(S).run("persist()"); ok(!S[OLD] && JSON.parse(S[KEY]).receptionsWon === 7, "멀쩡한 저장은 그대로, 사본 없음"); }

/* ---------- 두 창 ---------- */
{ const S = { [KEY]: JSON.stringify(base) }, a = boot(S), b = boot(S);
  a.run("save.receptionsWon=8; persist()"); ok(b.run("Game.saveStale()") === true && a.run("Game.saveStale()") === false, "다른 창이 저장하면 이 창은 옛것");
  b.run("save.receptionsWon=1; persist()"); ok(JSON.parse(S[KEY]).receptionsWon === 8, "옛 창은 새 진행을 덮어쓰지 않음");
  const c = boot(S); c.run("save.receptionsWon=9; persist(); save.receptionsWon=10; persist()"); ok(JSON.parse(S[KEY]).receptionsWon === 10, "다시 연 창은 이어서 저장"); }

/* ---------- 주관식 채점 ---------- */
const g = boot({});
{ const r = g.j(`const by={}; for(const g of WEAK_POINTS) for(const q of [...g.questions,...keyQsOf(g)]) by[q.id]=q; const t=(id,x)=>checkShort(x,by[id]);
  const no=[["insult-q12","비친고죄"],["aggravated-theft-q15","상상적 경합범"],["quasi-robbery-q6","비목적범"],["three-conditions-q5","반비례"],["learning-types-q4","로지스틱 회귀"],["overfitting-q2","과잉 일반화"],["cnn-q3","합성곱 신경망"],["ml-vs-dl-q7","순환신경망"],["robbery-boss-q18","강도살인미수"],["pomodoro-q4","15분"],["pomodoro-q4","50분"],["theft-intent-q31","불법영득의사가 아니다"]];
  const yes=[["insult-q12","친고죄"],["insult-q12","친고죄이다"],["aggravated-theft-q15","실체적 경합 관계"],["beccaria-q5","정답은 베카리아"],["pomodoro-q4","5분쯤"],["pomodoro-q4","약 5분"],["neural-network-q7","활성화함수"],["neural-network-q2","가중치(weight)"],["three-conditions-q5","비례의 원칙"],["overfitting-q12","드롭아웃 기법"],["learning-types-q14","자기지도학습"],["business-dispute-q14","퇴거불응죄입니다"],["rnn-sequence-q0","시퀀스 데이터"],["legality-q4","죄형법정주의 원칙"]];
  return {no:no.filter(x=>t(...x)),yes:yes.filter(x=>!t(...x))};`);
  ok(!r.no.length, "정답 글자가 들어 있을 뿐인 다른 개념은 오답", r.no); ok(!r.yes.length, "말끝·앞말이 붙은 정답은 정답", r.yes); }

/* ---------- 또 만난 손님: 안 풀어 본 문제부터 ---------- */
{ const r = g.j(`save.unlockedKeyIds=KEY_PAGES.map(k=>k.id); syncLibs(save); const id="theft-intent", all=Object.keys(mbQuestionPool(GUEST_BY[id])), day=libDay(nowMs());
  const seen=all.slice(0,all.length-6), due=all[0]; save.qmem=Object.fromEntries(seen.map(q=>[q,{b:4,d:q===due?day:day+9,t:day-9,k:4,n:4,l:0}])); save.conqueredIds=[id]; save.missed={};
  const got=[]; mb=mbCreate(id,{}); reception={guestId:id}; mbStartScene(); for(let i=0;i<8;i++){ got.push(mb.battle.question.id); mbPickQuestion(); } return {got,fresh:all.slice(-6),due};`);
  ok(r.got.slice(0, 6).every(q => r.fresh.includes(q)) && r.got[6] === r.due && new Set(r.got).size === 8, "안 풀어 본 문제 → 다시 볼 때가 된 문제 → 나머지", r); }

/* ---------- 합 판정 ---------- */
{ const r = g.j(`const D=(type,n)=>({type,min:n,max:n}), run=(mine,foe)=>{ mb=mbCreate("beccaria",{party:["kyu"]}); reception={guestId:"beccaria"}; mbStartScene(); mbAnswer(true); COMBAT0=COMBAT.pct; COMBAT.pct={...COMBAT.pct,right:0,guestRight:0,keyRight:0,emotionPer:0};
    const u=mbLive("ally")[0], e=mbLive("enemy")[0], P={id:"t-x",name:"시험",cost:0,dice:mine,fx:[{on:"win",give:"str",n:1,to:"self"},{on:"lose",give:"prot",n:1,to:"self"}]}; PAGE_BY[P.id]=P; mb.combo=0; mb.x[u.id].handIds=[P.id]; mb.x[e.id].cu.hp=e.hp=999; mb.x[u.id].cu.hp=u.hp=999; mb.x[u.id].cu.st=mb.x[e.id].cu.st=999;
    u.dice[0].speed=99; mb.x[e.id].diePages[0].dice=foe; mbAssign(u.id,0,P.id,{unit:e.id,die:0}); const ev=mbResolve().find(x=>x.kind==="clash"&&x.allyCard===P.id); COMBAT.pct=COMBAT0; return [ev.win,ev.fx.filter(f=>f.kind==="give"&&f.unit===u.id).map(f=>f.status).join()]; };
  var COMBAT0; const a=D("참격",9), z=D("참격",3); return {even:run([a,z],[z,a]),win:run([a,a],[z,z]),lose:run([z,z],[a,a])};`);
  ok(r.even.join() === "tie," && r.win.join() === "ally,str" && r.lose.join() === "enemy,prot", "1승 1패는 비김(합 승리도 합 패배도 아님)", r); }
{ const r = g.j(`mb=mbCreate("beccaria",{party:["kyu"]}); reception={guestId:"beccaria"}; mbStartScene(); mbAnswer(true); const u=mbLive("ally")[0], e=mbLive("enemy")[0], P={id:"t-b",name:"시험",cost:0,dice:[{type:"참격",min:2,max:6,boom:true}]}; PAGE_BY[P.id]=P;
  const n=mb.x[u.id]; n.handIds=[P.id]; n.paraLeft=1; mb.x[e.id].cu.hp=e.hp=999; u.dice[0].speed=99; mb.x[e.id].diePages[0].dice=[{type:"방어",min:1,max:1}]; mbAssign(u.id,0,P.id,{unit:e.id,die:0}); const s=mbResolve().find(x=>x.allyCard===P.id).steps[0];
  const cu=n.cu; cu.hp=0; PAGE_FX.heal.run({u,out:[]},{heal:5}); return {boom:s.pd.boom||0,roll:s.pd.roll,lo:s.pRange[0],hp:cu.hp};`);
  ok(!r.boom && r.roll === r.lo, "마비로 최솟값이 된 주사위는 폭주하지 않음", r); ok(r.hp === 0, "쓰러진 뒤엔 회복하지 않음", r); }

ok(current() === block(), "index.html 미리 받기 목록이 실제 모듈과 같음(tools/deploy/preload.mjs --write)");
console.log("fails", fails); process.exit(fails ? 1 : 0);
