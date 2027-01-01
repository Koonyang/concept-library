/* 전투 컷신(js/stage/cutscene.js + js/ui/cut.js): 끝나면 카메라·유닛·이펙트가 그대로 돌아오고, 누르면 빨라지고, 건너뛰면 바로 끝, 새 셰이더 없음. 화면은 컷신 동안만 물러난다 */
import { p, ok, goStage, HOST, finish } from "./lib/stage-page.mjs";
await goStage();
const r = await p.evaluate(async () => {
  const o = {}, S = window.__S = await __stageMod.createStage(document.getElementById("stage")), wait = ms => new Promise(q => setTimeout(q, ms)), G = Game.data.GUEST_BY.beccaria, now = () => performance.now();
  await (await import("/js/stage/characters.js")).loadCharacters();   /* 느린 기계에선 모델이 늦어 자리표시 인형으로 시작한다: 다 받고 시작 */
  S.setFloor(Game.data.floorStage("crime")); Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units; await S.setUnits(U, G); await S.debug.kkReady; S.debug.still = true; await wait(700);
  const a = U.find(u => u.side === "ally").id, e = U.find(u => u.side === "enemy" && u.leader).id, list = [...S.figures.values()], fx = S.debug.fxApi, live = new Set(), add0 = fx.add, kill0 = fx.kill;
  fx.add = (...x) => { const q = add0(...x); live.add(q); const c = q.cleanup; q.cleanup = () => { live.delete(q); c && c(); }; return q; };
  const snap = () => JSON.stringify(list.map(f => [f.F.obj.visible, f.ring.visible, f.F.obj.rotation.y.toFixed(4), f.F.obj.position.toArray().map(v => v.toFixed(3))])), cam = () => S.camera.position.toArray(), far = (x, y) => Math.hypot(...x.map((v, i) => v - y[i]));
  o.frame = 0; let f0 = 0; const meter = t => { if (f0) o.frame = Math.max(o.frame, t - f0); f0 = t; requestAnimationFrame(meter); }; requestAnimationFrame(meter);   /* 가장 오래 걸린 한 장(ms): "바로 끝"은 몇 장 안에 끝나는가로 본다 */
  const s0 = snap(), c0 = cam(), pr = S.renderer.info.programs.length, seen = []; S.onCut = c => seen.push(c ? c.kind : null);
  for (const [id, kind] of [[e, "big"], [a, "legend"]]) { const q = o[kind] = {}; if (kind === "big") S.setCharging(e, true); const t0 = now(), pl = S.cutIn(id, kind, {}, { face: { key: kind === "big" ? "" : "three-seals", name: "이름 하나", foe: kind === "big", dice: [{ ko: "타격", min: 2, max: 5 }, { ko: "방어", min: 1, max: 4 }] } }); let m = 0; const t = setInterval(() => { m = Math.max(m, far(cam(), c0)); }, 30); await pl; clearInterval(t); q.ms = now() - t0; q.moved = m; await wait(120); q.back = far(cam(), c0) < 0.35; q.same = snap() === s0; q.charge = S.chargingIds().length; }
  o.seen = seen.join(); let t0 = now(); await S.cutIn(e, "big", { quick: () => true }); o.quick = now() - t0;
  t0 = now(); let sk = false; setTimeout(() => { sk = true; }, 150); await S.cutIn(a, "legend", { skip: () => sk }); o.skip = now() - t0; o.skipSame = snap() === s0;
  t0 = now(); setTimeout(() => S.finishNow(), 120); await S.cutIn(a, "legend"); o.fin = now() - t0;
  /* 시전(play 의 cast): 달려간 뒤 책장이 뜨고, 다 풀린 다음에야 맞는다. 다섯 종류의 갈라짐이 모두 치워진다 */
  { const log = o.cast = [], on = S.onCut, kids = S.camera.children.length; S.onCut = c => { on(c); log.push(c ? c.kind : "끝"); };
    for (const ko of ["참격", "관통", "타격", "방어", "회피"]) { const face = { key: "", name: "시전", foe: false, dice: [{ ko, min: 1, max: 2 }] }; if (ko === "참격") { await S.play({ kind: "one-sided", a: { unit: a, card: "three-seals" }, target: e, steps: [{ aDie: { type: ko }, winner: "a", dmg: { unit: e, hp: 1, stagger: 0 } }], result: { dead: [], staggered: [] } }, { onHit: () => log.push("맞음"), cast: { unit: a, kind: "legend", ctl: {}, info: { face } } }); await S.sceneEnd({ fast: true }); } else await S.cutIn(a, "legend", { quick: () => true }, { face }); }
    S.onCut = on; for (let i = 0; i < 100 && S.camera.children.length > kids; i++) await wait(200);   /* 느린 기계에선 조각이 프레임 수만큼 걸린다 */ o.castLeft = S.camera.children.length - kids; o.castSame = snap() === s0; }
  o.gone = await S.cutIn("nobody", "big").then(() => true);
  /* 우두머리 등장: 이야기를 읽는 동안(hold)은 장막이 걷혀도 기다린다 */
  const enter = S.enterUnits({ hold: true, boss: { title: "우두머리", tap: true, onCue: n => { o.bossCues = (o.bossCues ? o.bossCues + "," : "") + n; } } }); S.glide("in"); await wait(1800); o.held = S.debug.enter.live && S.debug.cut.live !== "boss" && list.every(f => !f.F.obj.visible); S.enterGo(true); await wait(120); o.bossOn = S.debug.cut.live === "boss"; S.cutHurry(); await enter; await wait(60); o.boss = snap() === s0;
  await wait(1500); o.left = [...live].filter(q => q.ms === Infinity).length; o.programs = S.renderer.info.programs.length - pr;
  /* 마지막 적: 컷신으로 쓰러뜨리면 책이 바닥에. 이어서 승리 몸짓 */
  const ev = id => ({ kind: "one-sided", a: { unit: a }, target: id, steps: [{ aDie: { type: "참격" }, winner: "a", dmg: { unit: id, hp: 99, stagger: 0 } }], result: { dead: [id], staggered: [] } }); seen.length = 0; const b0 = S.debug.bookDrops; let finMs = 0; const onC = S.onCut; S.onCut = c => { if (c && c.kind === "finale") finMs = c.ms; onC(c); };
  const fin = S.play(ev(e), { final: true, cine: {} }); while (S.debug.cut.live !== "finale") await wait(5);
  /* 무대 시계를 손으로 넘긴다(느린 기계에선 안전 타이머가 먼저 끝내므로): 카메라가 거의 다 물러난 때까지 → 한 장 그려 섞인 정도를 봄 */
  while (S.debug.cut.live === "finale" && S.debug.cut.t < finMs - 150) for (const q of [...S.tickers]) if (S.tickers.has(q)) q(0.02, now());
  { const t1 = S.debug.cut.t, n = S.debug.frames; while (S.debug.frames === n && S.debug.cut.live === "finale") await wait(5); o.rest = { ms: finMs - (520 + 1760 * 0.62), t: finMs - t1, k: S.debug.cut.k }; }
  await fin; S.onCut = onC; o.fin2 = seen.join(); o.books = S.debug.bookDrops - b0; o.dead = !S.figures.get(e).F.obj.visible; o.win = S.debug.gest.wins; await new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q)));   /* 느린 기계에선 안전 타이머가 프레임 사이에 끝낸다: 다음 그림에서 잰다 */ o.k = S.debug.cut.k; o.prog2 = S.renderer.info.programs.length - pr;
  /* 도중에 건너뜀 */
  await S.setUnits(U, G); const b1 = S.debug.bookDrops, pl = S.play(ev(e), { final: true, cine: {} }); while (S.debug.cut.live !== "finale") await wait(20); await wait(100); S.finishNow(); const t1 = now(); await pl; o.cutOff = now() - t1; o.books2 = S.debug.bookDrops - b1; o.live = S.debug.cut.live;
  /* 마지막 사서가 쓰러짐 + 흐트러짐·비김·큰 한 방·연타 마무리의 종이 연출(moments.js) */
  await S.setUnits(U, G); live.clear(); const D = S.debug, base = { sh: D.shatters | 0, te: D.tears | 0, ki: D.kicks | 0, tr: D.trails | 0 }, one = (x, y, steps, res) => ({ kind: "one-sided", a: { unit: x }, target: y, steps, result: { dead: [], staggered: [], ...res } }), hit = (u, hp) => ({ aDie: { type: "타격" }, winner: "a", dmg: { unit: u, hp, stagger: 0 } });
  await S.play(one(a, e, [hit(e, 2)]), {}); o.quiet = (D.kicks | 0) - base.ki + (D.trails | 0) - base.tr;
  await S.play(one(a, e, [hit(e, 3), hit(e, 30)], { staggered: [e] }), {}); o.sh = (D.shatters | 0) - base.sh; o.ki = (D.kicks | 0) - base.ki; o.tr = (D.trails | 0) - base.tr; o.stars = !!S.figures.get(e).stars;
  await S.play({ kind: "clash", a: { unit: a }, b: { unit: e }, target: e, steps: [{ aDie: { type: "참격" }, bDie: { type: "관통" }, aResult: "draw", bResult: "draw" }], result: { dead: [], staggered: [] } }, {}); o.te = (D.tears | 0) - base.te;
  seen.length = 0; await S.play(one(e, a, [hit(a, 99)], { dead: [a] }), { lost: true, cine: {} }); o.lost = seen.join(); o.down = !S.figures.get(a).F.obj.visible; await wait(1800); o.left2 = [...live].filter(q => q.ms === Infinity).length; o.prog3 = S.renderer.info.programs.length - pr;
  /* 각인 고르기(choose.js): 휘감아 들어옴 → 펼침(ready) → 집음. 끝나면 모두 제자리, 도중에 치워도 남지 않음 */
  await S.setUnits(U, G); live.clear(); S.camera.updateMatrixWorld(); const im = o.im = {}, s1 = snap2(), covers = ["beccaria", "insult", "legality"].map(id => "/" + Game.data.bookCoverSrc(Game.data.GUEST_BY[id])), spots = () => [140, 420, 700].map(x => ({ x, y: 90, w: 230, h: 150, a: 0 }));
  function snap2() { return JSON.stringify([...S.figures.values()].map(f => [f.F.obj.visible, f.ring.visible, f.F.obj.rotation.y.toFixed(3), f.F.body ? f.F.body.rotation.x.toFixed(3) : 0])); }
  const go = async pick => { let ready; const w = new Promise(q => { ready = q; }), azs = [], ds = [], p0 = S.figures.get(a).F.obj.position; seen.length = 0; const c = S.cutChoose(a, { covers, spots, onReady: ready, onCue: n => { if (pick === 1) im.cues = (im.cues ? im.cues + "," : "") + n; } }), off = S.onFrame(() => { const q = S.camera.position; if (S.debug.cut.k > 0.95) { azs.push(Math.atan2(q.x - p0.x, q.z - p0.z)); ds.push(Math.hypot(q.x - p0.x, q.z - p0.z)); } }), sum = L => { let turn = 0; for (let i = 1; i < L.length; i++) turn += Math.atan2(Math.sin(L[i] - L[i - 1]), Math.cos(L[i] - L[i - 1])); return Math.abs(turn); }; if (pick === "stop") { await wait(200); c.stop(); off(); return; } if (pick === "leap") S.cutStop(true); await w; { const all = sum(azs); im.turn = Math.max(im.turn || 0, all); if (pick === 1) { const D = ds[0] - ds.at(-1), half = ds.findIndex(d => d <= ds.at(-1) + D * 0.12), left = all - sum(azs.slice(0, half + 1)); im.gap = left / all; im.closer = ds.every((d, i) => !i || d < ds[i - 1] + 0.12); } } await wait(150); im.held = S.debug.cut.live; im.alone = [...S.figures.values()].filter(f => f.F.obj.visible).length; azs.length = 0; await c.pick(1); off(); im.out = Math.max(im.out || 0, sum(azs)); };
  await go(1); im.seen = seen.join(); im.same = snap2() === s1; t0 = now(); await go("leap"); im.leapMs = now() - t0; await go("stop"); im.same2 = snap2() === s1; await wait(60); im.live = S.debug.cut.live; im.left = [...live].filter(q => q.ms === Infinity).length; im.prog = S.renderer.info.programs.length - pr;
  Game.battle.leave(); return o; });
ok(r.big.moved > 2 && r.legend.moved > 2 && r.big.ms > 900 && r.legend.ms < 6000 * HOST, "컷인: 카메라가 다가갔다 돌아옴", r);
ok(r.big.same && r.legend.same && r.big.back && r.legend.back && r.big.charge === 0, "끝나면 유닛·고리·방향·카메라 그대로, 두른 기운은 몸에 들어감", r);
ok(r.cast.join() === "legend,끝,맞음,legend,끝,legend,끝,legend,끝,legend,끝" && r.castLeft === 0 && r.castSame, "시전: 책장이 뜨고 풀린 다음에 맞음, 다섯 가지 갈라짐이 남지 않음", { cast: r.cast, left: r.castLeft, same: r.castSame });
ok(r.seen === "big,,legend,", "화면에 시작·끝을 알림", r.seen);
ok(r.quick < r.big.ms * 0.75 && r.skip < 700 + 4 * r.frame && r.skipSame && r.fin < 700 + 4 * r.frame && r.gone, "누르면 빨라지고 길게 누르면 바로 끝, 없는 유닛은 그냥 지나감", r);
ok(r.held && r.bossOn && r.boss, "우두머리 등장: 이야기 동안 기다렸다가 시작, 끝나면 모두 제자리", r);
ok(r.left === 0 && r.programs === 0 && r.prog2 === 0, "이펙트가 남지 않고 새 셰이더 없음", r);
ok(r.fin2 === "finale," && r.books === 1 && r.dead && r.win === 1 && r.k === 0, "마지막 적: 책이 되는 장면 하나 → 승리 몸짓", r);
ok(r.rest.ms >= 1200 && r.rest.t <= 150 && r.rest.k < 0.5, "떨어진 책을 잠시 보여 준 뒤 카메라가 스르르 물러남", r.rest);
ok(r.cutOff < 500 + 2 * r.frame && r.books2 === 1 && !r.live, "마지막 컷신도 건너뛰면 바로 끝(책은 한 권)", r);
ok(r.quiet === 0 && r.sh === 1 && r.ki === 1 && r.tr >= 1 && r.te === 1 && r.stars, "약한 한 방엔 없고, 큰 한 방·연타 마무리·흐트러짐·비김엔 종이 연출", r);
ok(r.lost === "fall," && r.down && r.left2 === 0 && r.prog3 === 0, "마지막 사서: 책장 한 장이 남는 장면, 남는 것·새 셰이더 없음", r);
ok(r.im.turn > Math.PI * 0.8 && r.im.closer && r.im.gap > 0.08 && r.im.gap < 0.6 && r.im.out < 0.15 && r.im.held === "imprint" && r.im.alone === 1 && r.im.seen === "imprint,imprint,imprint,", "각인: 카메라가 반 바퀴 넘게 휘감는 내내 가까워지다 함께 멈추고, 나갈 땐 돌지 않으며, 고를 때까지 그 사서만 남아 기다림", r.im);
ok(r.bossCues === "bossWind,bossLand,bossPages" && r.im.cues === "cutWhirl,imBooks,cutGulp1,cutGulp2,cutFull,cutTake", "책이 내리꽂히고·삼키고·벅차고·덮이는 순간마다 소리 하나씩 차례로", { b: r.bossCues, i: r.im.cues });
ok(r.im.same && r.im.same2 && !r.im.live && r.im.left === 0 && r.im.prog === 0, "각인: 고르거나 도중에 치워도 모두 제자리, 남는 것·새 셰이더 없음", r.im);
await finish();
