/* 승리 몸짓·잔몸짓(js/stage/gestures.js): 전부 돌고, 멈추면 물건·자세·표정이 남지 않고, 교환이 시작되면 바로 비킨다. 셰이더를 새로 만들지 않는다 */
import { p, ok, goStage, finish } from "./lib/stage-page.mjs";
await goStage();
const r = await p.evaluate(async () => {
  const o = { bad: [], miss: [] }, G = await import("/js/stage/gestures.js"), L = await import("/js/stage/looks.js"), S = window.__S = await __stageMod.createStage(document.getElementById("stage"));
  S.setFloor(Game.data.floorStage("crime")); Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units; await S.setUnits(U, Game.data.GUEST_BY.beccaria); await S.debug.kkReady;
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
  /* 가만히 두면 저절로 하나씩, 동시에 한 사람만 */
  S.debug.still = false; const n0 = S.debug.gest.n; let max = 0; for (let i = 0; i < 40; i++) { await go(0.5); max = Math.max(max, S.debug.gest.now.length); } o.auto = S.debug.gest.n - n0; o.max = max;
  /* 승리: 쓰러진 사서는 빼고 전부, 두 번 불러도 한 번 */
  S.gestStop(); const allies = [...S.figures.values()].filter(x => x.side === "ally"); o.vic = S.victory() === allies.length; o.again = S.victory(); await go(1); o.turn = Math.abs(f.F.obj.rotation.y) < Math.abs(f.homeRy) + 0.01;
  S.gestStop(); for (const t of T) S.tickers.add(t); await new Promise(q => setTimeout(q, 400)); const p0 = S.renderer.info.programs.length; for (const n of ["kyu", "bun", "wave", "curly"]) { S.gestPlay(a, n); await new Promise(q => setTimeout(q, 350)); } o.programs = S.renderer.info.programs.length - p0; S.gestStop();
  Game.battle.leave(); return o; });
ok(r.names === 12 && r.own === 12 && !r.miss.length, "승리 몸짓 12가지, 사서 12명이 저마다 다름", r);
ok(!r.bad.length, "몸짓마다 몸이 움직이고, 끝나면 물건·자세·손 물건이 제자리로", r.bad);
ok(r.during && r.afterHit, "맞거나 움직이면 바로 비킴", r);
ok(r.auto >= 3 && r.max === 1, "기다리는 동안 한 사람씩 저절로", r);
ok(r.vic && r.again === 0 && r.turn, "승리: 선 사서 전원이 이쪽을 보고 한 번", r);
ok(r.programs === 0, "새 셰이더 없음", r.programs);
await finish();
