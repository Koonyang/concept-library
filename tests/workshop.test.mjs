/* 작업장(2026-12-25)에서 만든 모습들: 사서 머리·장신구·옷이 모델에 있는지, 꼬리머리 흔들림, 새 적 */
import { p, ok, goStage, finish, BASE, SLOW } from "./lib/stage-page.mjs";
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
/* 동료를 돕는 책장(party-act.js): 여섯 종류 모두 나타났다 치워지고, 건네는·받는 몸이 움직였다 제자리로, 빨리 감기·건너뛰기, 새 셰이더 없음 */
const pa = await p.evaluate(async () => { const { PARTY } = await import("/js/stage/party-act.js"); Game.battle.leave(); Game.battle.begin("beccaria"); const U0 = Game.battle.state.units, a0 = U0.find(u => u.side === "ally"), U = ["a1", "a2", "a3"].map((id, i) => ({ ...a0, id, slot: i })).concat(U0.filter(u => u.side === "enemy")), S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  const wait = ms => new Promise(r => setTimeout(r, ms)), art = () => { let g = null; S.scene.traverse(n => { if (n.name === "party-act") g = n; }); return g; }, al = U.filter(u => u.side === "ally"), a = al[0].id, b = al[al.length - 1].id, o = { n: al.length, r: {} };
  for (let i = 0; i < 80 && S.debug.frames < 4; i++) await wait(100); const p0 = new Set(S.renderer.info.programs.map(p => p.cacheKey));
  const ev = k => ({ kind: k, type: "참격", n: 3, unit: k === "entrust" ? a : b, from: k === "entrust" ? undefined : a });
  for (const k of Object.keys(PARTY)) await S.partyAct(ev(k)); o.fresh = S.renderer.info.programs.filter(p => !p0.has(p.cacheKey)).map(p => p.name + p.cacheKey.slice(0, 60));
  S.renderer.render = () => {};   /* 셰이더는 위에서 실제로 그려 확인했고, 아래는 동작·시간만: 느린 기계에서 프레임이 밀려도 흔들리지 않게 그리지 않는다 */
  for (const k of Object.keys(PARTY)) { const A = S.figure(a), B = S.figure(b), ry = [A.obj.rotation.y, B.obj.rotation.y], r = { shown: 0, move: [0, 0], bad: 0 }, t0 = performance.now(); let on = true; r.cues = []; const pr = S.partyAct(ev(k), { onCue: n => r.cues.push(n) }).then(v => { on = false; r.ok = v; r.ms = performance.now() - t0; });
    while (on) { await wait(20); const g = art(); if (g) { let n = 0; g.traverse(m => { if (m.isMesh && m.visible) { n++; if (![m.scale.x, m.position.x, m.position.y].every(Number.isFinite)) r.bad++; } }); r.shown = Math.max(r.shown, n); } [A, B].forEach((F, i) => { if (F.current !== "Idle") r.move[i]++; }); }
    await pr; r.left = !!art(); r.back = [A, B].every((F, i) => F.current === "Idle" && F.obj.rotation.y === ry[i] && (!F.body || F.body.position.length() === 0)); r.heard = r.cues.join() === PARTY[k].cues.map(c => c[1]).join(); r.want = [!!PARTY[k].give, !!PARTY[k].take]; o.r[k] = r; }
  const t1 = performance.now(); o.fc = []; await S.partyAct(ev("lend"), { fast: true, onCue: n => o.fc.push(n) }); o.fast = performance.now() - t1;
  const t2 = performance.now(), sk = (o.sc = [], S.partyAct(ev("lend"), { onCue: n => o.sc.push(n) })); await wait(60); S.finishNow(); await sk; o.skip = performance.now() - t2; o.skipLeft = !!art();
  o.none = [await S.partyAct(ev("lend"), { skip: true }), await S.partyAct({ kind: "lend", unit: "zz", from: a }), await S.partyAct({ kind: "light", unit: a })];
  S.dispose(); return o; });
ok(pa.n === 3 && Object.keys(pa.r).length === 6 && Object.values(pa.r).every(r => r.ok && r.heard && r.shown && !r.bad && !r.left && r.back && r.want.every((w, i) => !!r.move[i] === w)), "지원 책장 여섯 순간: 그림이 나왔다 치워지고 건네는·받는 사서가 움직였다 돌아옴", pa.r);
ok(pa.fc.join() === "party-catch" && !pa.sc.length, "지원 소리: 빨리 감기는 마지막 하나, 건너뛰면 없음", [pa.fc, pa.sc]);
ok(pa.fast < 400 * SLOW && pa.fast < pa.r.lend.ms && pa.skip < 300 * SLOW && !pa.skipLeft && pa.none.every(x => x === false), "지원 연출: 빨리 감기·건너뛰기·없는 유닛", pa);
ok(!pa.fresh.length, "지원 연출: 새 셰이더 없음", pa.fresh);
/* 다시 굴리는 주사위(die-roll.js): 눈이 차례로 선 뒤에야 맞고, 끝나면 남지 않음, 탭하면 빨라지고, 빨리 감기는 안 나오고, 건너뛰면 바로 치움, 새 셰이더 없음 */
const dr = await p.evaluate(async () => { const { rollPlan } = await import("/js/stage/die-roll.js"); Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units, a = U.find(u => u.side === "ally"), e = U.find(u => u.side === "enemy"), S = await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  const wait = ms => new Promise(r => setTimeout(r, ms)), art = () => { let g = null; S.scene.traverse(n => { if (n.name === "die-roll") g = n; }); return g; }, o = { r: {} }; for (let i = 0; i < 80 && S.debug.frames < 4; i++) await wait(100); const p0 = new Set(S.renderer.info.programs.map(p => p.cacheKey));
  const D = { boom: { type: "타격", min: 2, max: 4, rolls: [4], booms: [3], value: 7 }, boom2: { type: "타격", min: 2, max: 4, rolls: [4], booms: [4, 2], value: 10 }, pick: { type: "관통", min: 1, max: 6, rolls: [2, 5, 1], value: 5 }, miss: { type: "방어", min: 3, max: 5, rolls: [4], value: 4 } };
  const go = async (L, opt = {}) => { const r = { seen: [], cues: [], shown: 0, bad: 0 }, t0 = performance.now(); let on = true; const pr = S.play({ kind: "one", a: { unit: a.id }, target: e.id, win: "ally", steps: L.map(d => ({ aDie: d, winner: "a", aResult: "win", dmg: { unit: e.id, hp: 1, stagger: 1 } })) }, { onRoll: (i, k, n, x) => r.seen.push(i + k + n + x), onStep: i => r.seen.push("hit" + i), onCue: n => r.cues.push(n), ...opt }).then(() => { on = false; r.ms = performance.now() - t0; });
    if (opt.cut) { await wait(opt.cut); r.shown = art() ? 1 : 0; S.finishNow(); } while (on) { await wait(15); const g = art(); if (g) { let n = 0; g.traverse(m => { if (m.isMesh && m.visible) { n++; if (![m.scale.x, m.position.x, m.position.y].every(Number.isFinite)) r.bad++; } }); r.shown = Math.max(r.shown, n); } } await pr; r.left = !!art(); return r; };
  await go([D.boom]); o.fresh = S.renderer.info.programs.filter(p => !p0.has(p.cacheKey)).map(p => p.name + p.cacheKey.slice(0, 60)).filter(n => /Standard/.test(n)); S.renderer.render = () => {};
  for (const k in D) o.r[k] = await go([D[k]]); o.two = await go([D.pick, D.boom]); o.plain = await go([{ type: "참격", min: 1, max: 3, value: 2 }]); o.fast = await go([D.boom], { fast: true }); o.quick = await go([D.boom], { cine: { quick: () => true } }); o.cut = await go([D.boom], { cut: 500 }); o.plan = Object.fromEntries(Object.entries(D).map(([k, d]) => [k, rollPlan(d).ms]));
  S.dispose(); return o; });
ok(dr.r.boom.seen.join() === "0aland0,0aboom0,0aadd0,0asum0,hit0" && dr.r.pick.seen.join() === "0aland0,0aland1,0aland2,0apick0,hit0" && dr.r.boom2.seen.join() === "0aland0,0aboom0,0aadd0,0aboom1,0aadd1,0asum0,hit0" && dr.r.miss.seen.join() === "0aland0,hit0", "다시 굴리는 주사위: 눈이 차례로 선 뒤에 맞음", Object.values(dr.r).map(r => r.seen.join()));
ok(dr.two.seen.join() === "0aland0,0aland1,0aland2,0apick0,hit0,1aland0,1aboom0,1aadd0,1asum0,hit1", "다시 굴리는 주사위: 둘째 주사위도 제 차례에", dr.two.seen);
ok(Object.values(dr.r).concat(dr.two, dr.quick, dr.cut).every(r => r.shown && !r.bad && !r.left) && dr.r.boom.cues.join() === "die-roll,die-boom,die-sum" && dr.r.pick.cues.filter(c => c === "die-drop").length === 1, "다시 굴리는 주사위: 그림·소리가 나왔다 치워짐", dr.r);
ok(!dr.plain.shown && !dr.plain.seen.some(s => /land/.test(s)) && !dr.fast.shown && dr.quick.ms < dr.r.boom.ms - 400 && dr.cut.ms < 500 + 400 * SLOW && dr.plan.miss < 550 && dr.plan.boom < 1500 && dr.plan.boom2 < 2100 && dr.plan.pick < 1100, "다시 굴리는 주사위: 보통 주사위·빨리 감기엔 없음, 탭하면 빨라짐, 건너뛰기 바로", { plain: dr.plain.ms, fast: dr.fast.ms, quick: dr.quick.ms, boom: dr.r.boom.ms, cut: dr.cut.ms, plan: dr.plan });
ok(!dr.fresh.length, "다시 굴리는 주사위: 새 셰이더 없음", dr.fresh);
/* 쓰러짐 = 몸이 책장으로 풀려 떨어지는 책에 모임, 감정 단계 오름 = 단계 수만큼 조각(unravel.js) */
const un = await p.evaluate(async () => { const T = await import("three"), M = await import("/js/stage/unravel.js"), o = {}, mk = () => ({ add(obj, ms, step, done) { const e = { obj, ms }; step(0, 0, 0); e.to = el => { step(Math.min(1, el / ms), 0.016, el); if (el >= ms) done(); }; return e; } });
  const run = (book) => { const A = window.__ash, geo = new T.BoxGeometry(0.5, 1.6, 0.4, 4, 8, 4), mat = new T.MeshStandardMaterial(), mesh = new T.Mesh(geo, mat), body = new T.Group(); mesh.position.y = 0.8; body.add(mesh); body.scale.setScalar(1.2); body.position.set(1, 0, 2); A.ashable(body); const key = mat.customProgramCacheKey();
    const e = M.unravel(mk(), { body, pos: body.position.clone(), h: 1.8, book, lead: book ? 260 : 0, ms: 900 }), I = e.obj.children[0], m4 = new T.Matrix4(), v = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(), r = { shown: 0, gathered: 0, floor: 0, kept: true, swapped: mesh.material !== mat && mesh.material.customProgramCacheKey() === key };
    const T1 = 260 + 1100 * M.UNRAVEL_MEET; for (let t = 16; t < e.ms + 16; t += 16) { e.to(Math.min(t, e.ms)); let n = 0, near = 0, low = 0; if (body.scale.x !== 1.2 || body.position.x !== 1) r.kept = false; if (t < 150 && !body.visible) r.kept = false;
      for (let i = 0; i < I.count; i++) { I.getMatrixAt(i, m4); m4.decompose(v, q, s); if (s.x < 1e-4) continue; n++; if (v.y > 1 && Math.hypot(v.x, v.z) < 0.7) near++; if (v.y < 0.05) low++; }
      r.shown = Math.max(r.shown, n); if (book && Math.abs(t - T1 * 0.97) < 9) r.gathered = near; if (t < e.ms * 0.95) r.floor = low; }
    return { ...r, ms: e.ms, hidden: !body.visible, back: mesh.material === mat }; };
  window.__ash = await import("/js/stage/ash.js");
  o.foe = run(1100); o.ally = run(0); const f = new T.Vector3(3, 0, 1), L = [1, 3, 5].map(lv => { const e = M.levelUp(mk(), { at: () => f, h: 1.6, lv, max: lv === 5 }); e.to(300); return [e.obj.children.filter(m => m.geometry.type === "OctahedronGeometry").length, e.obj.position.x, e.obj.children.length]; }); o.lv = L; return o; });
ok(un.foe.hidden && un.foe.back && un.foe.kept && un.foe.swapped && un.foe.shown > 40 && un.foe.gathered > 25 && un.foe.floor > 5, "쓰러진 적은 작아지지 않고 바스라짐: 낱장이 책으로 모이고 몇 장은 바닥에 앉음(셰이더 그대로, 재질 되돌림)", un.foe);
ok(un.ally.hidden && un.ally.back && un.ally.kept && un.ally.shown > 40 && un.ally.floor > 30, "쓰러진 사서는 낱장이 모두 흩날려 내려앉음", un.ally);
ok(un.lv.map(x => x[0]).join() === "1,3,5" && un.lv.every(x => x[1] === 3) && un.lv[2][2] === un.lv[1][2] + 3, "감정 단계 수만큼 조각, 최고 단계엔 고리 하나 더", un.lv);
/* 망토도 꼬리머리처럼 끌림 */
const cp = await p.evaluate(async () => { const C = await import("/js/stage/characters.js"); await C.preloadModels?.(); const keys = Game.data.KEY_PAGES.filter(k => k.look && !(k.look.hide || []).includes("cape")).map(k => k.id); return { n: keys.length, bone: !!C.CAPE_TAIL && C.CAPE_TAIL[0][0] }; });
ok(cp.n > 0 && cp.bone === "capeb", "망토를 두른 장서복이 있고 망토 뼈가 있음", cp);
const PARTY3 = () => { const G = __studyGame, s = G.save; s.pageCounts=Object.assign(s.pageCounts||{},Object.fromEntries(__studyGame.data.COMBAT_PAGES.filter(x=>!x.starter&&!x.exclusiveKey&&x.rarity==="R").slice(0,4).map(x=>[x.id,2])));    s.unlockedKeyIds = ["novice", "reading-room", "midnight", "archivist", "classical-robe", "panopticon-coat", "truth-robe", "pad8", "pad9", "pad10"]; G.libs.sync(s);
  G.libs.equipKey(s, "lib2", "archivist"); G.libs.equipKey(s, "lib3", "classical-robe"); G.libs.setParty(s, ["kyu", "lib2", "lib3"]); Game.persist(); };
/* 실제 막: 맡겨 두기·합동 연타·빌려주기·찾아가기가 규칙 이벤트에서 무대로 이어지고, 다음 막 답에서 사본이 펼쳐짐 */
await p.goto(BASE + "tests/battle.html?guest=beccaria"); await p.waitForFunction(() => window.__ready, null, { timeout: 30000 });
await p.evaluate(PARTY3); await p.evaluate(async () => { window.__battle.unmount(); Game.battle.leave(); window.__battle = await window.__mount(); }); await p.waitForSelector("#question.on");
const flow = await p.evaluate(async () => { const until = async (f, ms = 60000) => { for (const t = performance.now(); performance.now() - t < ms;) { if (f()) return true; await new Promise(r => setTimeout(r, 50)); } return false; }, A = __studyGame.battleApi, B = Game.battle.state, o = {};
  const click = ok => { const q = Game.battle.question(); const b = [...document.querySelectorAll(".q-opt")].find(b => (+b.dataset.i === q.correctIndex) === ok); if (b) b.click(); else { const f = document.getElementById("q-short"); f.value = ok ? q.answer : "모름"; f.form.requestSubmit(); } };
  click(true); await until(() => B.phase === "assign"); const X = A.internals(), al = B.units.filter(u => u.side === "ally"), es = B.units.filter(u => u.side === "enemy"), e = es[0]; o.n = al.length; A.setRng(() => 0.6);
  for (const x of es) { x.dice = []; X[x.id].cu.hp = X[x.id].cu.hpMax = 999; X[x.id].cu.st = X[x.id].cu.stMax = 999; X[x.id].cu.resist = X.a1.cu.resist; }
  const C = [["left-in-keeping"], ["brief-borrowing"], ["same-time-same-place"]]; al.forEach((u, i) => { u.dice.length = 1; u.dice[0].speed = 12 - i * 3; X[u.id].handIds.splice(0, 9, ...C[i]); u.light = u.maxLight = 6; u.emotion = 2; }); X.a1.handIds.push("turn-page", "turn-page"); X.a2.handIds.push("turn-page", "turn-page");
  al.forEach((u, i) => Game.battle.assign(u.id, 0, C[i][0], { unit: e.id, die: null })); window.__battle.render(); window.__stage.debug.party = []; document.getElementById("btn-open").click();
  o.end = await until(() => B.phase === "question"); o.open = window.__stage.debug.party.slice(); await until(() => document.querySelector("#question.on")); click(true); await until(() => window.__stage.debug.party.includes("open"), 5000); o.all = window.__stage.debug.party.slice(); return o; });
ok(flow.n === 3 && flow.end && flow.open.join() === "entrust,claim,lend" && flow.all.at(-1) === "open", "실제 막: 맡김 → 찾아감 → 빌려줌 → 다음 막 사본 펼침이 무대에 나옴", flow);
/* 중앙 홀 일상의 몸짓·물건(hall-acts.js, 2026-12-30): 동작마다 물건이 나왔다 다 치워지고 몸·손 물건·표정이 제자리, 톡 건드리면 반응, 종이새는 끝에 사라짐 */
await goStage();
const ha = await p.evaluate(async () => { const { ACTS } = await import("/js/stage/hall-acts.js"), S = await __stageMod.createStage(document.getElementById("stage")), o = { bad: [], n: 0 }; S.renderer.render = () => {}; S.setFloor({ kind: "hall", props: [] });
  const ids = __studyGame.libs.ORDER.slice(0, 3), SPOT = { chair: "chairL", floor: "floor", shelf: "shelfL", warm: "warmL", desk: "desk", talk: "talkA", train: "train", star: "star", sweep: "sweep" }, tick = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
  const drive = async (L, up, secs, each) => { for (let t = 0; t < secs; t += 1 / 20) { for (const l of L.people) l.F.update(1 / 20); up(1 / 20); await tick(); if (each && each(t)) return true; } return false; };
  const count = r => { let n = 0; r.traverse(m => { if (m.isMesh && m.userData.noGhost) n++; }); return n; };
  for (const kind of Object.keys(ACTS)) for (const [name] of ACTS[kind]) { o.n++; await S.showLife(ids, { want: [SPOT[kind], kind === "talk" ? "talkB" : "chairR", "floor"].filter((x, i, a) => a.indexOf(x) === i), wantAct: [name], first: [99, 99] }); const L = S.lifeNow().life, up = L.update, l = L.people[0], b = l.F.body, base = 0; L.update = () => {};
    let more = 0, moved = 0, nan = 0; const done = await drive(L, up, 45, t => { more = Math.max(more, count(l.F.obj) - base); moved = Math.max(moved, b.position.length() + Math.abs(b.rotation.x) + Math.abs(b.rotation.y) + Math.abs(b.rotation.z)); if (![b.position.x, b.position.y, b.rotation.x, b.scale.y].every(Number.isFinite)) nan++; return t > 1 && !l.busy; }), hand = l.F.parts.hand;
    if (!done || nan || moved < 0.03 || (!more && !["bask", "drill"].includes(name)) || count(l.F.obj) !== base || (hand && !hand.visible) || l.pose.some(v => v)) o.bad.push([kind, name, { done, nan, moved, more, left: count(l.F.obj) - base }]);
    if (name === "bird") { o.flew = L.birds.list.size; let perch = false; const B = [...L.birds.list][0]; await drive(L, up, 24, () => { if (B.phase === "perch") perch = true; return !L.birds.list.has(B); }); o.perch = perch; o.birdLeft = +L.birds.list.has(B); } }
  { await S.showLife(ids, { want: ["star"], wantAct: ["orbit"], first: [99, 99] }); const L = S.lifeNow().life, up = L.update, l = L.people[0]; L.update = () => {}; await drive(L, up, 1.5); const f0 = l.face; o.poke = [L.poke(l.id), L.poke(l.id), L.poke("nobody")]; let hop = 0; await drive(L, up, 0.5, () => { hop = Math.max(hop, l.F.body.position.y); return false; }); o.hop = hop; o.turned = l.face !== f0; await drive(L, up, 1.2); o.backFace = l.face === l.spot.ry; }
  /* 정리: 동작 도중에 화면을 옮겨도 남는 것 없음 */
  await S.setUnits([], null); let left = 0; S.scene.traverse(n => { if (n.name === "life") left = n.children.length; }); o.left = left; S.dispose(); return o; });
ok(ha.n >= 13 && !ha.bad.length, "홀 일상: 동작마다 물건이 나왔다 치워지고 몸이 제자리로", ha);
ok(ha.flew === 1 && ha.perch && ha.birdLeft === 0 && ha.left === 0, "종이새: 날아올라 다른 사서 머리에 앉았다가 사라짐, 남는 것 없음", ha);
ok(ha.poke.join() === "true,false,false" && ha.hop > 0.1 && ha.turned && ha.backFace, "톡 건드리면 폴짝 뛰며 이쪽을 보고 다시 제자리를 봄", ha);
await finish();
