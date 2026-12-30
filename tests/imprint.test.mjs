/* 각인(js/core/imprint.js): 해금·편성·펼치기·두 면·별·발동. 브라우저 없이.
   모든 카드를 두 면·별 1·3 으로 실제 전투에 켜 보고, 카드 글이 멀쩡한지·한 번은 발동하는지 본다(새 손님 카드도 저절로 같이). */
import { readFileSync } from "fs"; import { join } from "path"; import { ROOT, loadCore } from "../tools/lib/core.mjs";
let fails = 0; const ok = (c, n, o) => { if (!c) fails++; console.log(c ? "PASS" : "FAIL", n, o === undefined ? "" : JSON.stringify(o).slice(0, 500)); };
const { run } = loadCore(); run(readFileSync(join(ROOT, "tools/sim/ai.js"), "utf8"));
const J = code => JSON.parse(run(`JSON.stringify((()=>{${code}})())`));
run(`var T_seed=7; Math.random=()=>{T_seed=T_seed+0x6D2B79F5|0;let t=Math.imul(T_seed^T_seed>>>15,1|T_seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
save.unlockedKeyIds=KEY_PAGES.map(k=>k.id); syncLibs(save); ["kyu","lib2","lib3"].forEach((id,i)=>libsEquipKey(save,id,["novice","reading-room","archivist"][i])); save.pageCounts=Object.fromEntries(COMBAT_PAGES.filter(x=>!x.starter&&!x.exclusiveKey&&x.rarity==="R").slice(0,4).map(x=>[x.id,2])); libsSetParty(save,["kyu","lib2","lib3"]);
var T_ALL=Object.keys(IMPRINTS); function T_scene(ok){ mbAnswer(ok); SimAI.act(); mbResolve(); if(!mb.outcome) mbStartScene(); }
var T_heal=()=>mbLive("ally").forEach(u=>{ mb.x[u.id].cu.hp=u.maxHp; mbSync(u); });`);
const d = J(`return WEAK_POINTS.flatMap(g=>imErrors(g).map(e=>g.id+": "+e))`); ok(!d.length, "보스 빼고 손님마다 카드 하나, 규칙이 바름", d);
const names = J(`return Object.values(IMPRINTS).map(c=>c.name)`); ok(new Set(names).size === names.length, "카드 이름 안 겹침");
/* 편성 */
const s = J(`const o={}, B=T_ALL; o.old=(()=>{ localStorage.setItem(SAVE_KEY,JSON.stringify({...save,conqueredIds:B.slice(0,8),imprints:undefined})); return loadSave().imprints; })();
  localStorage.setItem(SAVE_KEY,JSON.stringify({...save,conqueredIds:B.slice(0,8),imprints:[B[1],B[1],"없음",B[20],B[2]]})); o.bad=loadSave().imprints; o.B=B;
  save.conqueredIds=B.slice(0,8); save.imprints=[]; o.t=B.slice(0,7).map(id=>imToggle(id).ok); o.off=imToggle(B[0]); o.locked=imToggle(B[20]).ok; o.n=save.imprints.length;
  save.conqueredIds=B.slice(0,3); save.imprints=B.slice(0,3); beginBattle(B[9]); mb.outcome="win"; mbFinish(); o.fill=save.imprints.slice(); save.imprints=[]; beginBattle(B[9]); mb.outcome="win"; mbFinish(); o.re=save.imprints.slice(); return o;`);
ok(s.old.length === 6 && s.old.every((x, i) => x === s.B[i]), "각인이 없던 저장: 정화한 순서로 6권 채움"); ok(JSON.stringify(s.bad) === JSON.stringify([s.B[1], s.B[2]]), "깨진 편성(중복·없는 손님·못 연 카드) 거름", s.bad);
ok(s.t.slice(0, 6).every(Boolean) && !s.t[6] && s.off.ok && !s.off.on && !s.locked && s.n === 5, "탭하면 꽂고 빼기, 6권까지, 못 연 카드는 안 됨", s);
ok(s.fill.length === 4 && s.fill[3] === s.B[9] && !s.re.length, "처음 정화하면 빈칸에 들어감, 회상으로는 안 들어감", s.fill);
/* 펼치기 */
const p = J(`const o={}; save.conqueredIds=T_ALL.slice(); const emo=n=>mbSide("ally").forEach(u=>u.emotion=n), next=()=>{ T_heal(); mbStartScene(); return mb.battle.phase; };
  const go=(slots,foe)=>{ save.imprints=slots; beginBattle(foe); mb.im.pos=mb.im.neg=0; const r={first:mb.battle.phase}; emo(1); r.p1=next(); r.a=(mb.im.offer||[]).map(c=>c.id); if(mb.im.offer){ r.block=mbAnswer(true); r.pick=imPick(0); r.after=mb.battle.phase; } r.p2=next(); emo(3); r.p3=next(); r.b=(mb.im.offer||[]).map(c=>c.id); if(mb.im.offer) imPick(0); r.p4=next(); r.taken=mb.im.taken.length; return r; };
  o.six=go(T_ALL.slice(0,6),T_ALL[9]); o.self=go(T_ALL.slice(0,6),T_ALL[0]); o.one=go([T_ALL[0]],T_ALL[9]); o.none=go([],T_ALL[9]); o.id=T_ALL[0];
  save.imprints=T_ALL.slice(0,6); beginBattle(T_ALL[9]); emo(4); o.both=[next(),imPick(0),next(),imPick(0),next()];
  const st=(pos,neg)=>{ save.imprints=T_ALL.slice(0,6); beginBattle(T_ALL[9]); emo(1); mbSide("ally").forEach(u=>{u.emoPos=pos;u.emoNeg=neg;}); next(); return mb.im.offer.filter(c=>c.side==="stain").length; }; o.st=[st(5,0),st(4,2),st(2,4),st(0,5)]; return o;`);
ok(p.six.first === "question" && p.six.p1 === "imprint" && p.six.a.length === 3 && p.six.b.length === 3 && new Set([...p.six.a, ...p.six.b]).size === 6, "6권: 3권, 그다음 나머지 3권", p.six);
ok(p.six.block === false && p.six.pick && p.six.after === "question" && p.six.p2 === "question" && p.six.p4 === "question" && p.six.taken === 2, "고르기 전엔 답할 수 없고, 접대당 두 번", p.six);
ok(p.self.a.length === 3 && p.self.b.length === 2 && ![...p.self.a, ...p.self.b].includes(p.id), "지금 싸우는 손님 책은 꺼짐: 5권 중 3권, 그다음 2권", p.self);
ok(p.one.a.length === 1 && !p.one.b.length && p.none.p1 === "question" && p.none.p3 === "question", "책이 적거나 없으면 있는 만큼만", [p.one, p.none]);
ok(p.both.join() === "imprint,true,imprint,true,question", "둘 다 넘어도 한 막에 한 번", p.both); ok(p.st.join() === "0,1,2,3", "얼룩 면 수 = 부정 감정 비율", p.st);
/* 모든 카드 */
const r = J(`const o={err:[],bad:[],silent:[],n:0}; const run0=imFire;
  for(const id of T_ALL) for(const side of ["good","stain"]) for(const star of [1,3]){ o.n++; let fired=0; try{ const c=imCard(id,side,star); if([...c.text,...c.bad].some(t=>/undefined|NaN|\\[|\\+−/.test(t))||(side==="stain")!==c.bad.length>0) o.bad.push(id+" "+c.text);
      save.imprints=[]; for(let g=0;g<3;g++){ beginBattle(id==="beccaria"?"insult":"beccaria"); mb.im.taken.push({id,side,star}); mb.im.step=9;
        const orig=mbResolveNext, probe=()=>{ for(const u of mb.battle.units) if(u.hp>0) for(const t of ["참격","방어","회피"]) for(const cl of [true,false]) for(const cost of [0,3]) if(imDice(u,u.side==="ally"?mbLive("enemy")[0]:mbLive("ally")[0],{cost},{type:t},cl).some(Boolean)) fired++; }; for(let k=0;k<8&&!mb.outcome;k++){ T_heal(); if(k>4) mbSide("ally").forEach(u=>{ if(u.hp>0){ mb.x[u.id].cu.hp=Math.floor(u.maxHp*.4); mbSync(u); } }); mbLive("enemy").forEach(u=>mbGive(u,"bleed",1));
          mbAnswer(k%4!==3); SimAI.act(); probe();
          const ev=mbResolve()||[]; if(!mb.outcome) probe(); /* 교환 뒤에만 켜지는 조건(later) */ fired+=ev.flatMap(e=>e.fx||[]).filter(f=>f.im===id).length+mb.imEvents.length; mb.imEvents=[]; for(const u of mb.battle.units) if(!Number.isFinite(u.hp)||u.hp<0||u.hp>u.maxHp||u.stagger>u.maxStagger) o.bad.push(id+" 체력 "+u.hp); if(!mb.outcome) mbStartScene(); } } }
    catch(e){ o.err.push(id+" "+side+": "+e.message); } if(!fired) o.silent.push(id+" "+side); } return o;`);
ok(!r.err.length && !r.bad.length, `카드 ${r.n}가지 오류 없음, 글·체력 멀쩡`, [r.err, r.bad.slice(0, 4)]); ok(!r.silent.length, "모두 한 번은 발동", r.silent);
/* 효과 값 */
const v = J(`const o={}; const st=(id,side,star)=>{ save.imprints=[]; beginBattle("beccaria"); mb.im.taken=[{id,side,star}]; return mbLive("ally")[0]; };
  let u=st("credit-bid","stain",1); u.light=0; u.maxLight=3; const h=u.hp; imFire("scene"); o.light=[u.light,h-u.hp]; mb.x[u.id].cu.hp=1; imFire("scene"); o.alive=mb.x[u.id].cu.hp;
  u=st("property-theft","good",1); mb.x[u.id].cu.hp=10; imFire("win",u,null,[]); imFire("win",u,null,[]); o.once=mb.x[u.id].cu.hp-10; o.k=IMPRINTS["property-theft"].good[0].k;
  u=st("neural-network","good",1); o.foe=imAdd(mbLive("enemy")[0],u,null,{type:"참격"},true,3,3); u=st("three-conditions","stain",1); o.min=imAdd(u,mbLive("enemy")[0],{cost:1},{type:"참격"},true,2,5);
  save.imprints=T_ALL.slice(0,6); beginBattle(T_ALL[9]); mbSide("ally").forEach(u=>u.emotion=1); mbStartScene(); imPick(1); mbAnswer(true); mb.outcome="lose"; battleSettle(); o.log=save.playLog.slice(-1)[0].im; return o;`);
ok(v.light.join() === "1,2" && v.alive === 1, "대가로는 쓰러지지 않음", v); ok(v.once === v.k[0], "합·피해 효과는 사서마다 막에 한 번", v.once); ok(v.foe.join() === "2,2" && v.min[0] <= v.min[1] && v.min[1] === 3, "범위가 뒤집히지 않음", [v.foe, v.min]);
ok(v.log.length === 3 && v.log.filter(x => x[2]).length === 1 && v.log[1][2] === 1, "플레이 기록에 나온 책과 고른 책", v.log);
/* 적도 함께 */
const f = J(`const hp=n=>{ save.conqueredIds=T_ALL.slice(1,1+n); save.imprints=[]; return mbEnemyHpTotal(GUEST_BY[T_ALL[0]]); }; const o=[0,3,6,20].map(hp); save.conqueredIds=[T_ALL[0]]; o.push(mbEnemyHpTotal(GUEST_BY[T_ALL[0]])); save.conqueredIds=T_ALL.slice(); return o;`);
ok(f[0] < f[1] && f[1] < f[2] && f[2] === f[3] && f[4] === f[0], "적은 열린 각인 수만큼만(6권까지) 세지고, 처음 저장은 그대로", f);
const z = J(`return [1,3].map(s=>[imCard("legality","good",s).text,imCard("beccaria","good",s).text])`);
ok(z[0].every(t => t.length === 1) && z[1].every(t => t.length === 2) && !JSON.stringify(z).includes("+0"), "값 0 규칙은 없는 것: 별 3 에서만 한 줄 더", z);
/* 고르는 때 */
const w = J(`const at=[[],[]], len=[], ratio=[]; for(let i=0;i<60;i++){ save.imprints=T_ALL.slice(3,9); beginBattle(T_ALL[(i*4+11)%T_ALL.length]); let g=0, two=0; while(!mb.outcome&&g++<40){ if(mb.battle.phase==="imprint"){ at[mb.im.step-1].push(mb.battle.scene); if(mb.im.step===2) two=mb.battle.scene; imPick(0); } T_scene(i%10<7?g%10<7:g%2>0); } len.push(mb.battle.scene); if(two) ratio.push(two/mb.battle.scene); } const m=(a,d=1)=>+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(d); return {first:m(at[0]),second:m(at[1]),n:at.map(a=>a.length),len:m(len),ratio:m(ratio,2)};`);   /* ratio = 두 번째 고르기가 있던 판만, 그 판 길이에 견줌(2026-12-29: 전엔 모든 판 평균 길이와 견주어 손님이 늘 때마다 흔들림) */
ok(w.first >= 2 && w.first <= 4 && w.ratio < .8 && w.n[1] >= 36, "첫 고르기는 초반, 두 번째는 판이 끝나기 전에", w);
console.log("fails", fails); process.exit(fails ? 1 : 0);
