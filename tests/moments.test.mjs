/* 타격 흔적(js/stage/marks.js): 적 종류·사서가 든 물건마다 하나씩, 실제 교환에서 때린 쪽에 맞게 나오고 남지 않으며 새 셰이더가 없다 */
import { p, ok, goStage, finish } from "./lib/stage-page.mjs";
await goStage();
const r = await p.evaluate(async () => {
  const o = {}, S = window.__S = await __stageMod.createStage(document.getElementById("stage")), { MARKS, HANDS, mark } = await import("/js/stage/marks.js"), { MONSTER_KINDS } = await import("/js/stage/monsters.js"), { HAND_ATTACK } = await import("/js/stage/looks.js"), { Vector3 } = S.three, wait = ms => new Promise(q => setTimeout(q, ms));
  o.kinds = MONSTER_KINDS.filter(k => !MARKS[k]); o.hands = Object.keys(HAND_ATTACK).filter(k => !HANDS[k]);
  await (await import("/js/stage/characters.js")).loadCharacters();   /* 느린 기계에선 모델이 늦어 자리표시 인형으로 시작한다: 다 받고 시작 */
  S.setFloor(Game.data.floorStage("crime")); Game.battle.leave(); Game.battle.begin("beccaria"); const U = Game.battle.state.units; await S.setUnits(U, Game.data.GUEST_BY.beccaria); await S.debug.kkReady; S.debug.still = true; await wait(700);
  const fx = S.debug.fxApi, pr = S.renderer.info.programs.length, bad = [], root = S.scene.children.length; let live = 0, size = 0; const add0 = fx.add; fx.add = (g, ms, step, end) => { live++; return add0(g, ms, (k, dt, el) => { step(k, dt, el); if (g.isInstancedMesh) { const a = g.instanceMatrix.array; for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) { bad.push(ms); break; } for (let i = 12; i < a.length; i += 16) { const w = Math.hypot(a[i - 12], a[i - 11], a[i - 10]); if (w > 0.01) size = Math.max(size, Math.abs(a[i])); } } }, () => { live--; end && end(); }); };
  for (const k of [...Object.keys(MARKS), ...Object.keys(HANDS)]) for (const dir of [-1, 1]) mark(fx, k, { pos: new Vector3(0, 0.8, 0), dir, h: 1.6, pow: 1, palette: { accent: 0x4fae7a } }); await wait(400); o.on = live; for (let i = 0; i < 60 && live; i++) await wait(100); o.left = live; o.bad = bad.length; o.size = size; o.none = mark(fx, "없는 것", { pos: new Vector3() });
  const a = U.find(u => u.side === "ally").id, e = U.find(u => u.side === "enemy").id, A = S.figures.get(a), E = S.figures.get(e), ev = (x, y, type = "참격") => ({ kind: "one-sided", a: { unit: x }, target: y, steps: [{ aDie: { type }, winner: "a", dmg: { unit: y, hp: 2, stagger: 0 } }], result: { dead: [], staggered: [] } }), M = () => (S.debug.marks || []).splice(0).join();
  S.debug.marks = []; await S.play(ev(a, e), {}); o.ally = M(); o.want = HANDS[A.look.hand] ? A.look.hand : "book"; await S.play(ev(e, a), {}); o.human = M(); E.look.monster = "wolf"; await S.play(ev(e, a, "관통"), { fast: true }); o.wolf = M(); delete E.look.monster;
  await wait(1200); o.programs = S.renderer.info.programs.length - pr; Game.battle.leave(); return o; });
ok(!r.kinds.length && !r.hands.length, "모든 적 종류·손 물건에 흔적이 있음", r);
ok(r.on > 0 && r.left === 0 && r.bad === 0 && r.size < 2.6 && r.none === false, "끝나면 다 사라지고, 몸에서 너무 멀리 가지 않음", r);
ok(r.ally === r.want && r.human === "" && r.wolf === "animal", "실제 교환: 사서는 든 물건, 짐승은 발톱, 사람 모양 적엔 없음", r);
ok(r.programs === 0, "새 셰이더 없음", r.programs);
await finish();
