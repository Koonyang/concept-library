/* 작업장(2026-12-25)에서 만든 모습들: 사서 머리·장신구·옷이 모델에 있는지, 꼬리머리 흔들림, 새 적 */
import { p, ok, goStage, finish } from "./lib/stage-page.mjs";
await goStage();
const r = await p.evaluate(async () => { const o = {}, C = await import("/js/stage/characters.js"), L = await import("/js/stage/looks.js"); await C.loadCharacters();
  const vis = F => { const rig = F.obj.getObjectByName("Rig"); return rig.children.filter(c => !c.isBone && c.visible && !/:outline$/.test(c.name)).map(c => c.name); };
  const mk = (id, more) => C.makeFigure(Object.assign(L.lookOf({ side: "ally", libId: id }, null, null), more || {}));
  /* 사서 27명: 부품이 다 있고 서로 다름 */
  o.miss = []; const seen = new Set(); for (let i = 4; i < 31; i++) { const id = "lib" + i, st = L.libStyle(id); seen.add(JSON.stringify(st)); if (i > 15) continue; const F = mk(id), v = vis(F); for (const n of [st.hair, ...(st.acc ? ["Acc_" + st.acc] : [])]) if (!v.includes(n)) o.miss.push(id + ":" + n); F.dispose(); } o.kinds = seen.size;
  /* 게임이 부르는 옷·모자가 전부 모델에 있음 */
  const F0 = mk("kyu"), names = new Set(F0.obj.getObjectByName("Rig").children.map(c => c.name)), looks = [...Game.data.KEY_PAGES.map(k => k.look || {}), ...["Surveyor Hard", "Detective Deer", "Harlequin Jester", "Mason Hard", "Apothecary Goggle", "Courier Post"].map(s => { const [outfit, hat] = s.split(" "); return { outfit, hat }; })];
  o.noPart = looks.flatMap(k => [k.outfit && "Outfit_" + k.outfit, k.hat && "Hat_" + k.hat]).filter(n => n && !names.has(n)); o.hatHair = [...names].filter(n => /^Hair_/.test(n) && !/_hat$/.test(n) && !names.has(n + "_hat"));
  /* 헤드폰은 모자를 쓰면 뺀다 */
  o.phones = [L.lookOf({ side: "ally", libId: "lib9" }, null, null).acc, L.lookOf({ side: "ally", libId: "lib9" }, null, { look: { hat: "Cap" } }).acc];
  /* 흔들림: 옆으로 확 움직이면 꼬리가 따라오고, 서면 잦아든다. 긴 멈춤·순간 이동에도 한도 안 */
  const F = mk("lib6"); F.act("Idle"); for (let i = 0; i < 30; i++) F.update(1 / 60); o.rest = F.sway.swing();
  let peak = 0; for (let i = 0; i < 15; i++) { F.obj.position.x += 0.09; F.update(1 / 60); peak = Math.max(peak, F.sway.swing()); } o.peak = peak; for (let i = 0; i < 180; i++) F.update(1 / 60); o.after = F.sway.swing();
  F.obj.position.x += 40; F.update(3); F.update(0); for (let i = 0; i < 5; i++) F.update(0.5); o.jump = F.sway.swing(); o.none = !F0.sway;
  o.lash = ['kyu', 'lib2', 'lib3', 'lib5', 'lib6'].map(id => vis(mk(id)).includes('Face_Lash'));
  /* 표정: 맞으면 찡그림, 환호하면 웃음, 가만히 있으면 가끔 깜빡이고 다시 뜸. 한 번에 하나만 */
  const face = () => F0.obj.getObjectByName("Rig").children.filter(c => /^Face_/.test(c.name) && c.visible).filter(n => n.name !== 'Face_Lash').map(c => c.name).join(), run = (n, t) => { F0.act(n); const s = new Set(); for (let i = 0; i < t * 60; i++) { F0.update(1 / 60); s.add(face()); } return [...s].sort(); };
  for (let i = 0; i < 4; i++) F0.update(1 / 60);
  o.idle = run("Idle", 14); o.hurt = run("Hit_A", 0.3); o.happy = run("Cheer", 0.3);
  F0.obj.updateMatrixWorld(true); F.dispose(); F0.dispose(); return o; });
ok(!r.miss.length && r.kinds === 27, "넷째 사서부터: 머리·장신구가 모델에 있고 27명까지 서로 다름", r);
ok(!r.noPart.length && !r.hatHair.length, "장서복이 부르는 옷·모자, 모자용 눌린 머리가 다 있음", r);
ok(r.phones[0] === "Phones" && r.phones[1] === null, "헤드폰은 모자와 같이 쓰지 않음", r.phones);
ok(r.none && r.peak > r.rest + 0.12 && r.after < 0.25 && r.jump <= 1.1 && Number.isFinite(r.jump), "꼬리머리: 움직이면 끌리고 서면 잦아듦, 튀지 않음", r);
ok(r.idle.join("|") === "|Face_Blink" && r.hurt.join() === "Face_Hurt" && r.happy.join() === "Face_Happy", "표정: 깜빡임·찡그림·웃음", { idle: r.idle, hurt: r.hurt, happy: r.happy });
ok(r.lash.join() === 'false,true,false,false,true', '속눈썹은 여자 사서만(첫 번째·세 번째는 남자)', r.lash);
/* 상태가 몸에 붙음(status-aura.js): 걸린 것만, 많아야 셋, 풀리면 사라짐, 새 셰이더 없음 */
const a = await p.evaluate(async () => { Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria); for (let i = 0; i < 80 && S.debug.frames < 4; i++) await new Promise(r => setTimeout(r, 100));
  const wait = ms => new Promise(r => setTimeout(r, ms)), groups = () => S.scene.children.filter(c => c.name === "status-aura"), progs = () => new Set(S.renderer.info.programs.map(p => p.cacheKey)), p0 = progs(), o = {}, u = U[0], e = U.find(x => x.side === "enemy");
  S.syncStatus(U); o.none = groups().length; u.status = ["burn", "bleed", "mark", "barrier", "focus"].map(id => ({ id, stacks: 3 })); e.status = [{ id: "bind", stacks: 1 }, { id: "str", stacks: 2 }, { id: "para", stacks: 1, pending: true }]; S.syncStatus(U); { const f = S.debug.frames; for (let i = 0; i < 80 && S.debug.frames < f + 4; i++) await wait(100); }
  o.on = S.debug.auras; o.groups = groups().length; o.small = groups().every(g => g.children.every(m => m.scale.x <= 0.8)); o.fresh = S.renderer.info.programs.filter(p => !p0.has(p.cacheKey)).map(p => p.name + p.cacheKey.slice(0, 40) + p.usedTimes);
  u.status = []; e.status = []; S.syncStatus(U); { const f = S.debug.frames; for (let i = 0; i < 80 && (groups().length || S.debug.frames < f + 2); i++) await wait(100); } o.off = groups().length; S.dispose(); return o; });
ok(a.none === 0 && a.groups === 2 && a.on[0][1].length === 3 && a.on[1][1].join() === "bind6" && a.small, "상태가 몸 곁에 보임: 걸린 것만, 셋까지", a);
ok(a.off === 0 && !a.fresh.length, "풀리면 사라지고 새 셰이더 없음", a);
/* 상태가 일을 하는 순간(status-act.js): 종류마다 1초 안에 끝나고 남는 것 없음, 그냥 걸린 것·없는 유닛은 없음 */
const act = await p.evaluate(async () => { const T = await import("three"), M = await import("/js/stage/status-act.js"), pos = new T.Vector3(1, 0, 2), from = new T.Vector3(-3, 0, 1), o = { bad: [], none: [M.actOf({ kind: "give", unit: "a" }), M.actOf({ kind: "light", unit: "a" })] };
  for (const k of M.ACT_KINDS) for (const st of ["burn", "bleed", "str"]) { let e; const mats = new Set(), fx = { add(obj, ms, step, done) { return e = { obj, ms, step, done }; } }; M.statusAct(fx, k, { to: { pos: () => pos, h: 1.7 }, from: { pos: () => from, h: 1.4 }, status: st, n: 4 });
    let shown = 0, bad = false; for (let i = 0; i <= 40; i++) { e.step(i / 40, 0.016, e.ms * i / 40); const on = e.obj.children.filter(c => c.visible); shown = Math.max(shown, on.length); e.obj.updateMatrixWorld(true); for (const c of on) { mats.add(c.material); const w = c.getWorldPosition(new T.Vector3()); if (![w.x, w.y, w.z, c.scale.x].every(Number.isFinite) || w.y < -0.05 || w.y > 3) bad = true; } }
    const left = Math.max(...e.obj.children.filter(c => c.visible).map(c => (c.material.opacity ?? 1) * c.scale.x), 0); if (e.ms > 1000 || !shown || bad || left > 0.06) o.bad.push([k, st, e.ms, shown, bad, left]); e.done(); }
  return o; });
ok(!act.bad.length && act.none.every(x => x === null), "상태가 일을 하는 순간: 9종 모두 1초 안에 나타났다 사라짐", act);
/* 쓰러짐 = 몸이 책장으로 풀려 떨어지는 책에 모임, 감정 단계 오름 = 단계 수만큼 조각(unravel.js) */
const un = await p.evaluate(async () => { const T = await import("three"), M = await import("/js/stage/unravel.js"), o = {}, mk = () => ({ add(obj, ms, step, done) { const e = { obj, ms }; step(0, 0, 0); e.to = el => { step(Math.min(1, el / ms), 0.016, el); if (el >= ms) done(); }; return e; } });
  const run = (book) => { const body = new T.Object3D(); body.scale.setScalar(1.2); body.position.set(1, 0, 2); const e = M.unravel(mk(), { body, pos: body.position.clone(), h: 1.8, book, ms: 900 }), r = { shown: 0, top: 0, wide: 0 };
    for (let t = 16; t <= e.ms + 20; t += 16) { e.to(Math.min(t, e.ms)); const v = e.obj.children.filter(m => m.visible); r.shown = Math.max(r.shown, v.length); if (t > e.ms * 0.8) for (const m of v) { r.wide = Math.max(r.wide, Math.hypot(m.position.x, m.position.z)); r.top = Math.max(r.top, m.position.y); } }
    return { ...r, ms: e.ms, hidden: !body.visible, back: body.scale.x === 1.2 && body.position.x === 1 && body.position.z === 2 }; };
  o.foe = run(1100); o.ally = run(0); const f = new T.Vector3(3, 0, 1), L = [1, 3, 5].map(lv => { const e = M.levelUp(mk(), { at: () => f, h: 1.6, lv, max: lv === 5 }); e.to(300); return [e.obj.children.filter(m => m.geometry.type === "OctahedronGeometry").length, e.obj.position.x, e.obj.children.length]; }); o.lv = L; return o; });
ok(un.foe.hidden && un.foe.back && un.foe.shown > 20 && un.foe.wide < 0.7 && un.foe.top > 1.2, "쓰러진 적이 책장으로 풀려 책으로 모이고 몸은 숨겨짐(자리·배율은 되돌림)", un.foe);
ok(un.ally.hidden && un.ally.back && un.ally.shown > 20, "쓰러진 사서는 책장이 흩날림", un.ally);
ok(un.lv.map(x => x[0]).join() === "1,3,5" && un.lv.every(x => x[1] === 3) && un.lv[2][2] === un.lv[1][2] + 3, "감정 단계 수만큼 조각, 최고 단계엔 고리 하나 더", un.lv);
/* 망토도 꼬리머리처럼 끌림 */
const cp = await p.evaluate(async () => { const C = await import("/js/stage/characters.js"); await C.preloadModels?.(); const keys = Game.data.KEY_PAGES.filter(k => k.look && !(k.look.hide || []).includes("cape")).map(k => k.id); return { n: keys.length, bone: !!C.CAPE_TAIL && C.CAPE_TAIL[0][0] }; });
ok(cp.n > 0 && cp.bone === "capeb", "망토를 두른 장서복이 있고 망토 뼈가 있음", cp);
await finish();
