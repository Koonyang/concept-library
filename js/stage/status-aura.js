/* 개념의 서고 — 상태 이상을 몸에 보이게(2026-12-25 작업장). 걸린 상태마다 작은 것이 몸 곁에 붙는다: 글자 없이 "무엇에 걸렸나" 가 보이게.
   stage.syncStatus(units) 가 규칙 상태와 맞춘다(바뀐 것만). 나타남·사라짐은 크기로 스르르. 몸·머리를 가리지 않게 작고, 한 캐릭터에 많아야 MAX 가지.
   한 상태 = AURA 한 칸 {n(중첩) 몇 개, geo, mat, at(t, i, n, H, R, m) 자리·크기·회전}. 재질·모양은 모두 함께 쓴다(빛 추가 없음). */
import * as THREE from "three";
import { glowMat } from "./legend.js";
import { SHAPES } from "./compose.js";
import { actOf, statusAct } from "./status-act.js";

export const AURA_MAX = 3;
const TAU = Math.PI * 2, solid = (color, metalness = 0.2) => new THREE.MeshStandardMaterial({ color, metalness, roughness: 0.45, flatShading: true, emissive: new THREE.Color(color).multiplyScalar(0.35) });
const drop = () => { const g = new THREE.SphereGeometry(0.5, 6, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.1) { const k = 1 - (p.getY(i) - 0.1) * 1.6; p.setXYZ(i, p.getX(i) * k, p.getY(i) * 1.9, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
const bolt = () => { const s = new THREE.Shape(); [[0.1, 0.5], [-0.3, -0.05], [-0.02, -0.05], [-0.12, -0.5], [0.3, 0.1], [0.04, 0.1]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }); };
const chev = () => { const s = new THREE.Shape(); [[-0.3, 0.5], [0.05, 0.5], [0.4, 0], [0.05, -0.5], [-0.3, -0.5], [0.05, 0]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }); };
/* 앞에 있을수록 먼저 보인다(MAX 를 넘으면 뒤는 안 붙음) */
export const AURA = {
  burn: { count: n => Math.min(6, 2 + n), geo: drop, mat: () => glowMat(0xd0480e, 0.85),   /* 발치에서 오르는 불똥 */
    at(t, i, n, H, R, m) { const k = (t * 0.55 + i * 0.37) % 1, a = i * 2.4 + t * 0.5; m.position.set(Math.cos(a) * R * (0.95 - k * 0.3), H * 0.62 * k + 0.05, Math.sin(a) * R * (0.95 - k * 0.3)); m.scale.setScalar(H * 0.075 * Math.sin(Math.PI * Math.min(1, k * 1.15 + 0.08))); } },
  bleed: { count: n => Math.min(4, n), geo: drop, mat: () => solid(0xb8202c),   /* 떨어지는 핏방울 */
    at(t, i, n, H, R, m) { const k = (t * 0.6 + i * 0.31) % 1, a = i * 1.9 + 0.7; m.position.set(Math.cos(a) * R * 0.8, H * (0.46 - 0.42 * k * k), Math.sin(a) * R * 0.8); m.scale.setScalar(H * 0.055 * Math.min(1, k * 5) * (k > 0.92 ? (1 - k) / 0.08 : 1)); } },
  mark: { count: () => 1, geo: SHAPES.hoop, mat: () => glowMat(0xc8301a, 0.85),   /* 가슴 앞 조준 고리 */
    at(t, i, n, H, R, m) { const b = 1 + 0.12 * Math.sin(t * 4); m.position.set(0, H * 0.4, R * 1.15); m.rotation.set(0, 0, t); m.scale.setScalar(H * 0.24 * b); } },
  barrier: { count: n => Math.min(5, 1 + Math.ceil(n / 2)), geo: SHAPES.page, mat: () => solid(0xe9ddb8, 0),   /* 몸을 도는 책장 */
    at(t, i, n, H, R, m) { const a = t * 0.9 + i / n * TAU; m.position.set(Math.cos(a) * R * 1.35, H * (0.34 + 0.03 * Math.sin(t * 2 + i)), Math.sin(a) * R * 1.35); m.rotation.set(0, Math.PI / 2 - a, 0.08); m.scale.setScalar(H * 0.19); } },
  focus: { count: n => Math.min(4, n * 2), geo: SHAPES.gem, mat: () => glowMat(0x3f74e0, 0.9), full: 4,   /* 어깨 높이에서 도는 별 네 개(집중 1 = 별 둘). 다 차면 빨라진다 */
    at(t, i, n, H, R, m) { const w = n >= 4 ? 3.2 : 1.1, a = t * w + i / 4 * TAU; m.position.set(Math.cos(a) * R * 1.25, H * 0.56 + 0.03 * Math.sin(t * 3 + i * 2), Math.sin(a) * R * 1.25); m.rotation.set(0, t * 2, 0); m.scale.set(H * 0.05, H * 0.085, H * 0.05); } },
  bind: { count: () => 6, geo: SHAPES.link, mat: () => solid(0x8b93a0, 0.5),   /* 발목 사슬 */
    at(t, i, n, H, R, m) { const a = i / n * TAU + t * 0.15; m.position.set(Math.cos(a) * R * 0.95, H * 0.07, Math.sin(a) * R * 0.95); m.rotation.set(i % 2 ? Math.PI / 2 : 0.2, Math.PI / 2 - a, 0); m.scale.setScalar(H * 0.13); } },
  para: { count: n => Math.min(3, 1 + n), geo: bolt, mat: () => glowMat(0xd8a418, 0.9),   /* 깜빡이는 번개 조각 */
    at(t, i, n, H, R, m) { const s = Math.floor(t * 3 + i * 1.7), a = (s * 2.39 + i * 2.1) % TAU, k = (t * 3 + i * 1.7) % 1; m.position.set(Math.cos(a) * R * 1.05, H * (0.22 + ((s * 0.37 + i * 0.2) % 0.4)), Math.sin(a) * R * 1.05); m.rotation.set(0, 0, (s % 5) * 0.3 - 0.6); m.scale.setScalar(H * 0.13 * (k < 0.45 ? 1 : 0.001)); } },
  haste: { count: () => 2, geo: chev, mat: () => glowMat(0x259a86, 0.8),   /* 발치를 스치는 겹화살 */
    at(t, i, n, H, R, m) { const k = (t * 1.1 + i * 0.5) % 1; m.position.set(0, H * 0.1, R * (-1.2 + 2.4 * k)); m.rotation.set(0, -Math.PI / 2, 0); m.scale.setScalar(H * 0.13 * Math.sin(Math.PI * k)); } }
};
const ORDER = Object.keys(AURA), pool = {};
const kit = id => pool[id] || (pool[id] = (() => { const geo = AURA[id].geo(), mat = AURA[id].mat(); geo.userData.keep = true; return { geo, mat }; })());
export const auraKit = kit;
/* 셰이더를 미리 데울 때 쓸 메시(fx warmFx) */
export const warmAuras = to => { for (const id of ORDER) { const k = kit(id), m = new THREE.Mesh(k.geo, k.mat.clone()); m.scale.setScalar(0.01); to.add(m); } };

export function install(hub) {
  const live = new Map();   /* unit id → {g, sig, sets:[{id, n, list, k, out}]} */
  let t = 0;
  function drops(id) { const L = live.get(id); if (!L) return; L.g.removeFromParent(); live.delete(id); }
  function syncStatus(units) {
    const info = window.Game && Game.battle && Game.battle.status; if (!info) return;
    for (const u of units || []) { const f = hub.figures.get(u.id); if (!f) { drops(u.id); continue; }
      const on = u.hp > 0 && !f.dead ? (u.status || []).filter(s => !s.pending && s.stacks > 0 && AURA[s.id]) : [], got = {}; for (const s of on) got[s.id] = (got[s.id] || 0) + s.stacks;
      const want = ORDER.filter(id => got[id]).slice(0, AURA_MAX), sig = want.map(id => id + AURA[id].count(got[id])).join(); let L = live.get(u.id);
      if (!L) { if (!want.length) continue; L = { g: new THREE.Group(), sets: [], sig: "" }; L.g.name = "status-aura"; L.g.userData.noGhost = true; live.set(u.id, L); hub.scene.add(L.g); }
      if (L.sig === sig) continue; L.sig = sig;
      for (const s of L.sets) if (!s.out && !want.includes(s.id)) s.out = true;
      for (const id of want) { const n = AURA[id].count(got[id]), K = kit(id); let s = L.sets.find(s => s.id === id && !s.out); if (!s) { s = { id, k: 0, list: [] }; L.sets.push(s); }
        while (s.list.length < n) { const m = new THREE.Mesh(K.geo, K.mat); m.userData.noGhost = true; L.g.add(m); s.list.push(m); } while (s.list.length > n) L.g.remove(s.list.pop()); } }
    for (const id of [...live.keys()]) if (!hub.figures.has(id)) drops(id);
    hub.debug.auras = [...live].map(([id, L]) => [id, L.sets.filter(s => !s.out).map(s => s.id + s.list.length)]);
  }
  hub.tickers.add(dt => { if (!live.size) return; t += dt;
    for (const [id, L] of live) { const f = hub.figures.get(id); if (!f || f.dead) { drops(id); continue; }
      const o = f.F.obj, H = f.F.height * o.scale.y, R = Math.min(0.62, H * 0.3); L.g.position.copy(o.position); L.g.visible = o.visible;
      for (let i = L.sets.length - 1; i >= 0; i--) { const s = L.sets[i]; s.k = Math.max(0, Math.min(1, s.k + (s.out ? -dt : dt) / 0.35)); if (s.out && s.k <= 0) { s.list.forEach(m => L.g.remove(m)); L.sets.splice(i, 1); continue; }
        s.list.forEach((m, j) => { AURA[s.id].at(t, j, s.list.length, H, R, m); m.scale.multiplyScalar(Math.max(0.001, s.k)); }); }
      if (!L.sets.length) drops(id); } });
  /* 상태가 일을 하는 순간(status-act.js). f = 규칙 이벤트 {unit, kind, status, n, from}. 없는 종류·사라진 유닛은 아무 일도 없음 */
  hub.statusAct = (f, { fast = false } = {}) => { const kind = actOf(f), at = id => { const x = hub.figures.get(id); return x && x.F.obj.visible ? { pos: () => x.F.obj.position, h: x.F.height * x.F.obj.scale.y } : null; }, to = at(f.unit); if (!kind || !to) return false;
    statusAct(hub.fx, kind, { to, from: at(f.from), status: f.status, n: f.n || f.hp || 1, fast }); (hub.debug.acts = hub.debug.acts || []).push(kind); return true; };
  Object.assign(hub, { syncStatus });
}
