/* 개념의 서고 — 나타남 두 가지(2026-12-31 작업장 3). 규칙과 무관한 그림.
     enterUnits   접대 시작: 적은 바닥에서 휘돌아 오른 책장이 겹겹이 붙어 몸이 된다(쓰러질 때 unravel 의 거꾸로 — "손님은 책에서 나온다"). 사서는 왼쪽에서 걸어 들어와 선다.
                  장막(책 펼침)이 걷히는 순간(stage.glide)에 시작. 그 전엔 숨어 있고, 신호가 안 오면 WAIT_MS 뒤 저절로. 교환·유닛 교체가 오면 바로 끝자리로.
     changeOutfit 장서복 갈아입기: 책장이 몸을 감싸 돌아 가린 사이 새 옷으로 바뀌고 흩어지며 드러난다 → 그 사서의 승리 몸짓 한 번.
   책장 묶음은 인스턴스 메시 하나(그리기 1번) */
import * as THREE from "three";
import { sheet } from "./unravel.js";
import { CUT_MS, BOOK_MS, BOSS_SLOW } from "./cutscene.js";

const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x, sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, back = x => { x = cl(x) - 1; return 1 + 2.2 * x * x * x + 1.2 * x * x; };
const WAIT_MS = 1500, GATHER_MS = 760, WALK_MS = 620, WALK_IN = 1.7, DRESS_MS = 860, SWAP = 0.46;
const PAPER = [0xf0e6cc, 0xe2d4b2];
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();

export function pages(n, colors, geo = sheet) {
  const I = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, side: THREE.DoubleSide, roughness: 0.8 }), n), cols = [...PAPER, ...colors];
  I.frustumCulled = false; I.userData.noGhost = true; for (let i = 0; i < n; i++) { I.setColorAt(i, new THREE.Color(cols[i % 5 < 3 ? i % 2 : 2 + i % Math.max(1, colors.length)] ?? PAPER[0])); I.setMatrixAt(i, M.makeScale(0.0001, 0.0001, 0.0001)); }
  const put = (i, x, y, z, rx, ry, rz, s) => I.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.setScalar(Math.max(0.0001, s))));
  return { I, put, done() { I.material.dispose(); I.dispose(); } };
}
/* 모임: 발밑에서 휘돌아 올라 몸 높이마다 하나씩 붙는다. grow(k) = 몸 크기 비율 */
export function gather(fx, { pos, h = 1.8, w = 0.5, colors = [], ms = GATHER_MS, delay = 0, n = 26, grow, from }) {   /* from: 발밑에 펼쳐진 책 속에서 분수처럼 솟아 퍼졌다가 몸으로 모인다 */
  const B = pages(n, colors), L = Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n; return { a: i * 2.39996, y: h * (0.08 + 0.86 * ((i * 0.618) % 1)), d: 0.34 * u, s: 0.75 + ((i * 0.37) % 1) * 0.5 }; }); B.I.position.copy(pos);
  return fx.add(B.I, ms + delay, (_k, _dt, el) => { const t = cl((el - delay) / ms); grow && grow(t); L.forEach((p, i) => { const q = cl((t - p.d) / 0.6), r = from ? 0.1 + (w * 0.5 - 0.1) * q + 0.75 * Math.sin(Math.PI * q) : 1.05 * (1 - sm(q)) + w * 0.5, a = p.a + 4.2 * sm(q), y = 0.05 + (p.y - 0.05) * sm(q * 1.1) + (from ? 0.3 * h * Math.sin(Math.PI * Math.min(1, q * 1.25)) : 0); B.put(i, Math.cos(a) * r, y, Math.sin(a) * r, (1 - q) * 4 + 0.2, -a + Math.PI / 2, (1 - q) * 2.4, q <= 0 || q >= 1 ? 0 : p.s * h * 0.5 * sm(q / 0.15) * (1 - sm((q - 0.8) / 0.2))); }); B.I.instanceMatrix.needsUpdate = true; }, B.done);
}
/* 감쌈: 책장 띠가 몸을 감아 오르며 가렸다가(k≈SWAP) 바깥으로 흩어진다 */
export function wrap(fx, { pos, h = 1.4, colors = [], ms = DRESS_MS, n = 44 }) {
  const B = pages(n, colors), L = Array.from({ length: n }, (_, i) => ({ a: i * 2.39996, y: h * (0.04 + 0.98 * (i + 0.5) / n), s: 0.85 + ((i * 0.37) % 1) * 0.4, v: 0.5 + ((i * 0.71) % 1) * 0.7 })); B.I.position.copy(pos);
  return fx.add(B.I, ms, k => { L.forEach((p, i) => { const on = sm((k - 0.2 * p.y / h) / 0.2), off = sm((k - SWAP - 0.06) / (1 - SWAP - 0.06)), a = p.a + k * 9, r = 0.95 - 0.5 * on + p.v * off; B.put(i, Math.cos(a) * r, p.y * (0.4 + 0.6 * on) + 0.45 * p.v * off - 0.3 * off * off, Math.sin(a) * r, 0.1 + 3 * off, -a + Math.PI / 2, 0.2 * Math.sin(p.a) + 2.4 * off, p.s * 1.35 * on * (1 - sm((off - 0.35) / 0.65))); }); B.I.instanceMatrix.needsUpdate = true; }, B.done);
}
export const warmEntrance = fx => { const B = pages(1, []); B.I.setMatrixAt(0, M.makeScale(1, 1, 1)); fx.add(B.I); };

export function installEntrance(hub) {
  let run = null; hub.debug.enter = { n: 0, live: false, dress: 0 };
  const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function finish() {
    if (!run) return; if (run.boss && hub.debug.cut.live === "boss") hub.cutStop(); const r = run; run = null; clearTimeout(r.timer); hub.tickers.delete(r.tick); hub.debug.enter.live = false; for (const e of r.fx) hub.fx.kill(e);
    for (const x of r.list) { const { f, s } = x, o = f.F.obj; f.entering = 0; if (hub.figures.get(f.unit.id) !== f) continue; o.scale.setScalar(s); o.visible = !f.dead; if (f.ring) f.ring.visible = !f.dead; if (f.side === "ally" && !f.dead) { o.position.copy(f.home); o.rotation.y = f.homeRy; if (f.F.current === "Running_A") f.F.act("Idle", { fadeMs: 160 }); } }
    r.res();
  }
  /* 세워 둔 유닛을 숨기고 기다렸다가 등장시킨다 */
  /* o.boss = {이름…}: 우두머리 등장 컷신(cutscene.js cutBoss)과 함께. 우두머리가 먼저 천천히 모이고 나머지는 물러날 때 */
  hub.enterUnits = (o = {}) => {
    finish(); if (still()) return Promise.resolve(); const list = [...hub.figures.values()].filter(f => !f.dead).map(f => ({ f, s: f.F.obj.scale.x })); if (!list.length) return Promise.resolve();
    for (const { f, s } of list) { f.F.obj.visible = false; f.entering = s; }
    return new Promise(res => { run = { list, boss: o.boss || null, hold: !!o.hold, fx: [], res, t: -1, tick: null, timer: o.hold ? 0 : setTimeout(() => go(), WAIT_MS) }; hub.debug.enter.n++; hub.debug.enter.live = true; });
  };
  function go(now) {   /* hold 로 세운 것(이야기를 읽는 동안)은 go(true) 만 */
    const r = run; if (!r || r.t >= 0 || r.hold && now !== true) return; clearTimeout(r.timer); r.t = 0; hub.gestStop(4); let ne = 0, na = 0, end = 0; const lead = r.boss && r.list.map(x => x.f).find(f => f.side === "enemy" && f.unit.leader); if (lead) { hub.cutBoss(lead, r.boss).then(() => { if (run === r) finish(); }); end = CUT_MS.boss; }
    for (const x of r.list) { const { f, s } = x, o = f.F.obj;
      if (f.side === "enemy") { const ms = f === lead ? 1050 * BOSS_SLOW : GATHER_MS; x.delay = f === lead ? (BOOK_MS - 30) * BOSS_SLOW : (lead ? 1650 * BOSS_SLOW : 60) + ne++ * 130; end = Math.max(end, x.delay + ms); o.scale.setScalar(s * 0.001); const L = f.look.palette;
        r.fx.push(gather(hub.fx, { pos: f.home, h: Math.min(2.4, f.F.height * s), w: Math.min(0.9, (f.F.halfW || 0.35) * 2 * s), colors: [L.accent, L.cloth, L.light], delay: x.delay, ms, from: f === lead, n: f === lead ? 40 : 26, grow: t => { if (run !== r) return; const k = sm((t - 0.3) / 0.2); o.visible = t > 0.3; o.scale.set(s * k * back((t - 0.3) / 0.62), s * back((t - 0.3) / 0.55), s * k * back((t - 0.3) / 0.62)); if (f.ring) f.ring.visible = t > 0.75; } })); }
      else { x.delay = (lead ? 1600 * BOSS_SLOW : 0) + na++ * 95; end = Math.max(end, x.delay + WALK_MS); o.position.set(f.home.x - WALK_IN, 0, f.home.z); o.rotation.y = Math.PI / 2; o.visible = true; if (f.ring) f.ring.visible = false; f.F.act("Running_A", { fadeMs: 0 }); } }
    r.tick = dt => { r.t += dt * 1000; if (r.list.some(x => hub.figures.get(x.f.unit.id) !== x.f)) return finish();
      for (const x of r.list) { const { f } = x; if (f.side !== "ally") continue; const o = f.F.obj, k = cl((r.t - x.delay) / WALK_MS), e = 1 - (1 - k) * (1 - k); o.position.x = f.home.x - WALK_IN * (1 - e); o.rotation.y = Math.PI / 2 + (f.homeRy - Math.PI / 2) * sm((k - 0.7) / 0.3); if (k > 0.82 && f.F.current === "Running_A") f.F.act("Idle", { fadeMs: 180 }); if (k >= 1 && f.ring) f.ring.visible = true; }
      if (r.t >= end) finish(); };
    hub.tickers.add(r.tick);
  }
  hub.enterGo = go; hub.enterFinish = finish;
  /* 장서복: 겹쳐 눌러도 마지막 것만. 끝나면 그 사서 승리 몸짓을 한 번 하고 선다 */
  let dress = 0;
  hub.changeOutfit = async libId => {
    const my = ++dress, f = hub.figures.get("lib:" + libId); if (!f || !f.F.body || still()) return hub.showLibrarian(libId);
    const e = wrap(hub.fx, { pos: f.F.obj.position, h: f.F.height * f.F.obj.scale.y, colors: [f.look.palette.accent, f.look.palette.light] }); hub.debug.enter.dress++;
    hub.gestStop(5); await new Promise(r => { const t = () => { if (e.el >= e.ms * SWAP || my !== dress) { hub.tickers.delete(t); r(); } }; hub.tickers.add(t); });
    if (my !== dress) return; if (hub.debug.librarian !== libId) return; await hub.showLibrarian(libId); if (my !== dress) return; hub.showOff("lib:" + libId, 420);
  };
}
