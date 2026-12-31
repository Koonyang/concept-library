/* 승리 몸짓·잔몸짓(js/stage/gestures.js): 전부 돌고, 멈추면 물건·자세·표정이 남지 않고, 교환이 시작되면 바로 비킨다. 셰이더를 새로 만들지 않는다 */
import { p, ok, goStage, finish } from "./lib/stage-page.mjs";
await goStage();
const r = await p.evaluate(async () => {
  const o = { bad: [], miss: [] }, G = await import("/js/stage/gestures.js"), L = await import("/js/stage/looks.js"), S = window.__S = await __stageMod.createStage(document.getElementById("stage"));
  S.setFloor(Game.data.floorStage("crime")); Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units; await (await import("/js/stage/characters.js")).loadCharacters(); await S.setUnits(U, Game.data.GUEST_BY.beccaria); await S.debug.kkReady;
  const a = U.find(u => u.side === "ally").id, f = S.figures.get(a), F = f.F, T = [...S.tickers]; S.tickers.clear();
  const go = async s => { for (let i = 0; i < s * 30; i++) { for (const t of T) t(1 / 30); await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); } };
  const zero = () => { const b = F.body; return b.position.length() < 1e-6 && Math.abs(b.rotation.x) + Math.abs(b.rotation.y) + Math.abs(b.rotation.z) < 1e-6 && b.scale.x === 1; };
  await go(0.2); const kids = F.obj.children.length; o.names = Object.keys(G.VICTORY).length; o.idles = Object.keys(G.IDLE).length;
  S.debug.still = true;   /* 저절로 하는 잔몸짓은 잠깐 끔 */
  for (const n of [...Object.keys(G.VICTORY), ...Object.keys(G.IDLE)]) {
    if (!S.gestPlay(a, n)) { o.miss.push(n); continue; } let moved = false, high = 0; for (let i = 0; i < 12; i++) { await go(0.15); if (!zero()) moved = true; high = Math.max(high, Math.abs(F.body.position.y), Math.abs(F.body.position.x), Math.abs(F.body.position.z)); }
    if (!moved || high > 0.5) o.bad.push([n, moved, high]); if (G.IDLE[n]) { await go(3); if (S.debug.gest.now.length) o.bad.push([n, "안 끝남"]); } else S.gestStop();
    if (F.obj.children.length !== kids || !zero() || (F.parts.hand && !F.parts.hand.visible)) o.bad.push([n, "남음", F.obj.children.length - kids]); F.act("Idle"); }
  /* 사서 12명이 저마다 제 몸짓 */
  o.own = new Set(__studyGame.libs.ORDER.map(id => G.victoryOf({ look: L.lookOf({ side: "ally", libId: id }, null, null) }))).size;
  /* 맞으면 비킴 */
  S.gestPlay(a, "read"); await go(0.6); o.during = F.obj.children.length > kids; F.act("Hit_A", { once: true }); await go(0.1); o.afterHit = F.obj.children.length === kids && zero() && !S.debug.gest.now.length; F.act("Idle");
  /* 적 잔몸짓: 종류마다 몸(F.rig)만 움직이고 끝나면 제자리. 사람·괴물·꼭두각시 */
  const E0 = U.filter(u => u.side === "enemy"), chk = async (id, names) => { const g = S.figures.get(id).F.rig, z0 = [...g.position.toArray(), g.rotation.x, g.rotation.y, g.rotation.z, ...g.scale.toArray()], now = () => [...g.position.toArray(), g.rotation.x, g.rotation.y, g.rotation.z, ...g.scale.toArray()], far = () => Math.max(...now().map((v, i) => Math.abs(v - z0[i])));
    for (const n of names) { if (!S.gestPlay(id, n)) { o.miss.push(n); continue; } let m = 0; for (let i = 0; i < 40 && S.debug.gest.now.length; i++) { await go(0.1); m = Math.max(m, Math.hypot(...g.position.toArray().map((v, j) => v - z0[j]))); if (far() > 0.01) o.foeSet = (o.foeSet || new Set()).add(n); } if (S.debug.gest.now.length || far() > 1e-6 || m > 0.5) o.bad.push(["foe", n, far(), m]); } };
  await chk(E0[0].id, Object.keys(G.FOE)); o.foeMoved = o.foeSet.size === Object.keys(G.FOE).length;
  /* 구경꾼: 맞은 편은 움찔, 때린 사서 편은 폴짝, 싸우는 둘은 빠짐 */
  o.watch = E0.length > 1 && S.watch(S.figures.get(E0[0].id), [E0[0].id, a]) === S.figures.size - 2; await go(1.5); if (S.debug.gest.now.length) o.bad.push("구경꾼 안 끝남");
  { const u = E0[0]; u.model = "slime_pink"; const V = E0[1] || E0[0]; V.model = "puppet_mage"; for (const t of T) S.tickers.add(t); await S.setUnits(U, Game.data.GUEST_BY.beccaria); await new Promise(q => setTimeout(q, 1500)); S.tickers.clear(); o.kinds = [G.foesOf(S.figures.get(u.id))[0], G.foesOf(S.figures.get(V.id))[0]].join(); await chk(u.id, ["wobble", "bounce"]); await chk(V.id, ["yank"]); }
  await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  /* 답을 낸 순간: 산 사서 모두 + 우두머리, 1.5초 안에 끝나고 제자리. 교환 시작(gestStop)이면 바로 비킴 */
  { const A2 = S.figures.get(a), nA = [...S.figures.values()].filter(f => f.side === "ally" && !f.dead).length; for (const right of [true, false]) { const n = S.react(right); await go(0.3); const names = S.debug.gest.now.slice(); await go(1.8); (o.react = o.react || []).push(n === nA && names.includes(right ? "flinch" : "laugh") && !S.debug.gest.now.length && A2.F.body.position.length() < 1e-6); }
    S.react(true); await go(0.2); S.gestStop(); o.react.push(!S.debug.gest.now.length && A2.F.body.position.length() < 1e-6); for (const n of [...Object.keys(G.ANSWER.yes), ...Object.keys(G.ANSWER.no)]) { if (!S.gestPlay(a, n)) o.miss.push(n); await go(1.5); if (S.debug.gest.now.length || A2.F.obj.children.length !== kids) o.bad.push(["answer", n]); } }
  /* 가만히 두면 저절로 하나씩, 동시에 한 사람만 */
  S.debug.still = false; const n0 = S.debug.gest.n; let max = 0; for (let i = 0; i < 40; i++) { await go(0.5); max = Math.max(max, S.debug.gest.now.length); } o.auto = S.debug.gest.n - n0; o.max = max;
  /* 승리: 쓰러진 사서는 빼고 전부, 두 번 불러도 한 번 */
  S.gestStop(); const allies = [...S.figures.values()].filter(x => x.side === "ally"); o.vic = S.victory() === allies.length; o.again = S.victory(); await go(1); o.turn = Math.abs(S.figures.get(a).F.obj.rotation.y) < Math.abs(f.homeRy) + 0.01;
  S.gestStop(); for (const t of T) S.tickers.add(t); await new Promise(q => setTimeout(q, 400)); const p0 = S.renderer.info.programs.length; for (const n of ["kyu", "bun", "wave", "curly"]) { S.gestPlay(a, n); await new Promise(q => setTimeout(q, 350)); } o.programs = S.renderer.info.programs.length - p0; S.gestStop();
  Game.battle.leave(); return o; });
ok(r.names === 12 && r.own === 12 && !r.miss.length, "승리 몸짓 12가지, 사서 12명이 저마다 다름", r);
ok(!r.bad.length, "몸짓마다 몸이 움직이고, 끝나면 물건·자세·손 물건이 제자리로", r.bad);
ok(r.during && r.afterHit, "맞거나 움직이면 바로 비킴", r);
ok(r.foeMoved && r.watch && r.kinds === "wobble,yank", "적도 종류마다 잔몸짓, 옆의 묵직한 한 방에 반응", r);
ok(r.react.length === 3 && r.react.every(Boolean), "맞히면 기뻐하고 틀리면 풀이 죽음, 교환이 시작되면 비킴", r.react);
ok(r.auto >= 2 && r.max === 1, "기다리는 동안 한 사람씩 저절로", r);
ok(r.vic && r.again === 0 && r.turn, "승리: 선 사서 전원이 이쪽을 보고 한 번", r);
ok(r.programs === 0, "새 셰이더 없음", r.programs);
await finish();
