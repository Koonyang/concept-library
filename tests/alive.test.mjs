/* 무대에 사는 것들(js/stage/sets/alive.js): 구역 안에서 날고, 앉을 자리에 앉고, 놀라면 흩어지고, 층을 바꾸면 치워진다. 홀은 계절·연말연시 */
import { p, ok, goStage, finish } from "./lib/stage-page.mjs";
await goStage();
const r = await p.evaluate(async () => {
  const o = { out: [], perch: {}, nan: 0 }, A = await import("/js/stage/sets/alive.js"), { SET_KINDS } = await import("/js/stage/sets/index.js"); o.unknown = Object.keys(A.LIVES).filter(k => !SET_KINDS.includes(k));
  const each = (g, fn) => g.traverse(n => { if (n.isInstancedMesh) { const a = n.instanceMatrix.array; for (let i = 0; i < n.count; i++) fn(n, a[i * 16 + 12], a[i * 16 + 13], a[i * 16 + 14]); } });
  for (const k of Object.keys(A.LIVES)) { const L = A.createAlive(k); let max = 0; for (let i = 0; i < 1500; i++) { L.update(0.05); max = Math.max(max, L.info.perched); if (i % 60 === 0) each(L.group, (n, x, y, z) => { if (![x, y, z].every(Number.isFinite)) o.nan++; if (Math.abs(x) > 6.5 || y < -0.05 || y > 5 || z > -1.5 || z < -9.5) o.out.push([k, +x.toFixed(1), +y.toFixed(1), +z.toFixed(1)]); }); }
    o.perch[k] = [A.LIVES[k].perch.length, max]; L.startle(1); for (let i = 0; i < 6; i++) L.update(0.05); if (L.info.perched) o.out.push([k, "놀라도 앉아 있음"]); }
  const D = (m, d) => new Date(2027, m - 1, d); o.season = [1, 4, 7, 10].map(m => A.createAlive("hall", { date: D(m, 15) }).info.season); o.party = [[12, 30], [12, 31], [1, 3], [1, 4]].map(([m, d]) => A.isNewYear(D(m, d)));
  const S = await __stageMod.createStage(document.getElementById("stage")), n = () => { let c = 0; S.scene.traverse(x => { if (x.name === "alive") c++; }); return c; };
  S.setFloor({ kind: "court" }); await S.debug.kkReady; o.n1 = n(); S.setFloor({ kind: "aquarium" }); o.n2 = n(); S.setFloor({ kind: "hall", date: D(1, 1) }); o.n3 = n(); await new Promise(q => setTimeout(q, 300));
  const g0 = S.renderer.info.memory.geometries; for (let i = 0; i < 4; i++) { S.setFloor({ kind: "court" }); await new Promise(q => setTimeout(q, 60)); S.setFloor({ kind: "hall", date: D(1, 1) }); await S.debug.kkReady; await new Promise(q => setTimeout(q, 120)); } o.grow = S.renderer.info.memory.geometries - g0;
  /* 시간대: 낮밤이 기기 시계로 바뀌고 그리기 횟수·셰이더가 늘지 않는다 */
  o.phase = []; const H = h => new Date(2027, 3, 10, h); let pr = 0; for (const h of [23, 6, 12, 18, 4]) { S.setFloor({ kind: "hall", date: H(h) }); await S.debug.kkReady; S.renderer.info.autoReset = true; S.renderer.render(S.scene, S.camera); o.phase.push(S.debug.phase); (o.calls = o.calls || []).push(S.renderer.info.render.calls); (o.tris = o.tris || []).push(S.renderer.info.render.triangles); if (h === 23) pr = S.renderer.info.programs.length; } o.prog = S.renderer.info.programs.length - pr;
  const { phaseOf } = await import("/js/stage/sets/hall-sky.js"); o.hours = Array.from({ length: 24 }, (_, h) => phaseOf(H(h))[1]).join("");
  S.setFloor({ kind: "court" }); o.noPhase = S.debug.phase === null;
  return o; });
ok(!r.unknown.length && !r.nan && !r.out.length, "층마다 구역 안에서만 날고, 놀라면 모두 날아오름", { u: r.unknown, nan: r.nan, out: r.out.slice(0, 6) });
ok(Object.values(r.perch).every(([n, m]) => n ? m > 0 : m === 0), "앉을 자리가 있으면 가끔 앉음", r.perch);
ok(r.season.join() === "winter,spring,summer,autumn" && r.party.join() === "false,true,true,false", "홀의 계절과 연말연시", r);
ok(r.n1 === 1 && r.n2 === 0 && r.n3 === 1 && r.grow <= 2, "층을 바꾸면 앞 식구들은 치워지고 쌓이지 않음", r);
ok(r.phase.join() === "night,dawn,day,dusk,night" && r.hours === "iiiii" + "aaa" + "aaaaaaaaa" + "uuu" + "iiii" && r.noPhase, "홀의 새벽·낮·저녁·밤", r);
ok(Math.max(...r.calls) <= 45 && Math.max(...r.tris) <= 70000 && r.prog === 0, "시간대가 바뀌어도 그리기·셰이더가 늘지 않음", { c: r.calls, t: r.tris, p: r.prog });
await finish();
