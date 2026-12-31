/* 접대 시작 등장·장서복 갈아입기(js/stage/entrance.js): 숨었다가 나타나 정확히 제자리로, 도중에 교환이 와도 바로 끝자리, 겹쳐 눌러도 마지막 옷만. 셰이더를 새로 만들지 않는다 */
import { p, ok, goStage, HOST, finish } from "./lib/stage-page.mjs";
await goStage();
const r = await p.evaluate(async HOST => {
  const o = {}, S = window.__S = await __stageMod.createStage(document.getElementById("stage")), wait = ms => new Promise(q => setTimeout(q, ms)), G = Game.data.GUEST_BY.beccaria, until = async (f, ms = 8000 * HOST * HOST) => { const t = performance.now(); while (!f() && performance.now() - t < ms) await wait(30); return f(); };
  await (await import("/js/stage/characters.js")).loadCharacters();   /* 느린 기계에선 모델이 늦어 자리표시 인형으로 시작한다: 다 받고 시작 */
  S.setFloor(Game.data.floorStage("crime")); Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units; await S.setUnits(U, G); await S.debug.kkReady; S.debug.still = true;
  const list = [...S.figures.values()], keep = list.map(f => f.F.obj.scale.x), home = () => list.every((f, i) => { const b = f.F.obj; return b.visible && b.position.distanceTo(f.home) < 1e-6 && Math.abs(b.scale.x - keep[i]) < 1e-6 && Math.abs(b.scale.y - keep[i]) < 1e-6 && Math.abs(b.rotation.y - f.homeRy) < 1e-6 && f.ring.visible; });
  o.home0 = home(); await wait(500); const pr = S.renderer.info.programs.length, kids = S.scene.children.length;
  const seeDice = () => list.forEach((f, i) => { const q = S.unitPoint(f.unit.id), r = S.renderer.domElement.getBoundingClientRect(), v = f.home.clone(); v.y += f.F.height * keep[i] + 0.25; v.project(S.camera); o.dice = Math.max(o.dice, Math.hypot(q.x - r.left - (v.x + 1) / 2 * r.width, q.y - r.top - (1 - v.y) / 2 * r.height)); }); o.dice = 0;
  S.enterUnits(); await wait(200); seeDice(); o.hidden = list.every(f => !f.F.obj.visible); S.glide("in"); await wait(120); o.moving = !home(); o.done = await until(() => { seeDice(); return !S.debug.enter.live; }); o.home = home(); await wait(100); o.left = S.scene.children.length - kids; o.programs = S.renderer.info.programs.length - pr;
  /* 신호가 없어도 저절로 */
  S.enterUnits(); o.alone = await until(() => !S.debug.enter.live) && home();
  /* 도중에 교환 */
  Game.battle.answer(true); const B = Game.battle.state, en = B.units.find(u => u.side === "enemy" && u.hp > 0); for (const u of B.units.filter(u => u.side === "ally")) { const c = Game.battle.hand(u.id).find(c => Game.battle.usable(u.id, c).usable); if (c) Game.battle.assign(u.id, 0, c, { unit: en.id, die: 0 }); }
  const R = Game.battle.stepBegin(); let e0; while ((e0 = Game.battle.stepNext(R)) && e0.kind === "skip"); o.ev = !!(e0 && e0.a);
  S.enterUnits(); S.glide("in"); await wait(150); const pl = S.play(e0, { fast: true }); o.cut = !S.debug.enter.live && list.every((f, i) => f.F.obj.visible && Math.abs(f.F.obj.scale.x - keep[i]) < 1e-6); await pl;
  /* 도중에 유닛 교체 */
  S.enterUnits(); S.glide("in"); await wait(100); await S.setUnits(U, G); o.swap = await until(() => !S.debug.enter.live) && [...S.figures.values()].every(f => f.F.obj.visible);
  /* 갈아입기: 연달아 세 번 → 새 몸 하나, 승리 몸짓 한 번 */
  const id = __studyGame.libs.ORDER[1]; await S.showLibrarian(id); const old = S.figures.get("lib:" + id), g0 = S.debug.gest.n; S.changeOutfit(id); await wait(60); S.changeOutfit(id); await wait(60); const last = S.changeOutfit(id); o.keepOld = S.figures.get("lib:" + id) === old; await last; const now = S.figures.get("lib:" + id); o.fresh = now && now !== old && S.figures.size === 1;
  o.pose = await until(() => S.debug.gest.now.length === 1, 3000 * HOST); o.poseEnd = await until(() => !S.debug.gest.now.length, 12000 * HOST * HOST) && now.F.current === "Idle"; o.wins = S.debug.gest.n - g0;
  Game.battle.leave(); return o; }, HOST);
ok(r.home0 && r.hidden && r.moving && r.done && r.home, "장막 뒤에선 숨고, 걷히면 나타나 모두 정확히 제자리·제 크기", r);
ok(r.dice < 3, "등장하는 동안 속도 주사위 자리가 출렁이지 않음(px)", r.dice);
ok(r.left === 0 && r.programs === 0, "책장이 남지 않고 새 셰이더 없음", r);
ok(r.alone, "신호가 안 와도 저절로 나타남", r);
ok(r.ev && r.cut && r.swap, "교환·유닛 교체가 오면 바로 끝자리", r);
ok(r.keepOld && r.fresh, "갈아입기를 연달아 눌러도 가려진 뒤 마지막 옷 하나만", r);
ok(r.pose && r.poseEnd, "갈아입고 승리 몸짓 한 번, 다시 선다", r);
await finish();
