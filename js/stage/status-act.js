/* 개념의 서고 — 상태가 "일을 하는 순간"(2026-12-25 작업장). 몸 곁의 작은 그림(status-aura.js)이 있던 자리에서 일이 벌어진다. 종류마다 움직임이 다르다:
     move 옮겨 감(떠넘김·빼앗음·퍼짐·옮음): 준 몸에서 떨어져 → 포물선 → 받은 몸에 스밈     detonate 터뜨림: 조각이 가슴으로 빨려 듦 → 멈칫 → 사방으로
     cleanse 씻김: 조각이 빛을 잃고 떨어져 내리며 부서짐     cover 덮개가 막음: 책장이 가슴 앞에 벽으로 섰다가 막은 만큼 날아감
     marked 표식을 씀: 큰 고리가 조여들며 꽂힘     focused 집중이 참: 네 별이 가슴에 모여 고리로 퍼짐
     heal 회복: 잎이 발밑에서 감고 오름     calm 흐트러짐이 가라앉음: 흔들리던 고리가 내려와 반듯해짐     burn 막 끝 화상: 불꽃이 한 번 솟음
   statusAct(fx, kind, {to, from, status, n, fast}) — to·from = {pos(), h}. 1초 안. 재질은 이미 데운 두 가지(빛·단단한 것)만 쓴다. */
import * as THREE from "three";
import { glowMat } from "./legend.js";
import { AURA, auraKit } from "./status-aura.js";
import { SHAPES } from "./compose.js";

const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x, sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, TAU = Math.PI * 2, geos = {};
const geo = (id, mk) => geos[id] || (geos[id] = (() => { const g = mk(); g.userData.keep = true; return g; })());
const wave = () => geo("wave", () => new THREE.RingGeometry(0.88, 1, 40)), leaf = () => geo("leaf", () => { const g = new THREE.OctahedronGeometry(0.5, 0).scale(0.42, 1, 0.12); return g; });
const solid = c => new THREE.MeshStandardMaterial({ color: c, metalness: 0.2, roughness: 0.45, flatShading: true, emissive: new THREE.Color(c).multiplyScalar(0.35), transparent: true });
/* 상태의 모양·색: 몸 곁 그림이 있으면 그것, 없으면 보석(힘·허약·보호·무방비) */
const TINT = { str: 0xc8501e, feeble: 0x6a5a86, prot: 0x3f7fa8, frag: 0xa8343c };
const look = st => { if (AURA[st]) { const k = auraKit(st); return { g: k.geo, m: k.mat.clone(), s: { bleed: 0.09, burn: 0.12, barrier: 0.2, bind: 0.14, mark: 0.22 }[st] || 0.13 }; } return { g: geo("gem", () => SHAPES.gem()), m: glowMat(TINT[st] || 0xb08a3a, 0.9), s: 0.1 }; };

export const ACT_KINDS = ["move", "detonate", "cleanse", "cover", "marked", "focused", "heal", "calm", "burn"];
/* 이벤트 하나 → 연출 종류. 그냥 걸리는 것(give, from 없음)은 몸 곁 그림이 나타나는 것으로 충분하니 없음 */
export const actOf = f => f.kind === "give" ? (f.from && f.from !== f.unit ? "move" : null) : ACT_KINDS.includes(f.kind) ? f.kind : null;

export function statusAct(fx, kind, { to, from, status, n = 1, fast = false }) {
  const g = new THREE.Group(), mats = [], own = m => { m.transparent = true; m.userData.op = m.opacity || 1; mats.push(m); return m; }, H = Math.min(1.9, to.h), R = Math.min(0.62, H * 0.32), L = [];
  const put = (ge, m, count) => Array.from({ length: count }, (_, i) => { const x = new THREE.Mesh(ge, m); x.userData.noGhost = true; x.visible = false; g.add(x); const q = { x, i, n: count, a: i / count * TAU + 0.6, r: ((i * 0.618) % 1) }; L.push(q); return q; });
  const fade = (m, k) => { m.opacity = m.userData.op * cl(k); }, set = (q, x, y, z, s) => { q.x.visible = s > 0.002; q.x.position.set(x, y, z); q.x.scale.setScalar(Math.max(0.001, s)); };
  let ms = 800, step;
  if (kind === "move") {
    const K = look(status), m = own(K.m), P = put(K.g, m, Math.max(2, Math.min(5, n))), a = new THREE.Vector3(), b = new THREE.Vector3(), src = from || to; ms = 820;
    step = k => { a.copy(src.pos()); b.copy(to.pos()); g.position.set(0, 0, 0); for (const q of P) { const t = cl((k - q.i * 0.07) / 0.72), out = sm(t / 0.22), go = sm((t - 0.18) / 0.72), sr = Math.min(0.62, src.h * 0.32), y0 = src.h * (0.3 + 0.2 * q.r), y1 = H * (0.32 + 0.16 * q.r), lift = Math.sin(Math.PI * go) * (0.45 + 0.3 * q.r);
      const r = sr * (0.5 + 0.7 * out) * (1 - go); set(q, a.x + (b.x - a.x) * go + Math.cos(q.a) * r, y0 + (y1 - y0) * go + lift, a.z + (b.z - a.z) * go + Math.sin(q.a) * r, H * K.s * out * (1 - 0.8 * sm((t - 0.86) / 0.14)) * (t >= 1 ? 0 : 1)); q.x.rotation.set(0, t * 7, t * 3 + q.a); } };
  } else if (kind === "detonate") {
    const K = look(status), m = own(K.m), P = put(K.g, m, Math.max(5, Math.min(10, 4 + n))), wm = own(glowMat(0xd0501a, 1)), W = put(wave(), wm, 1)[0]; ms = 760;
    step = k => { const suck = sm(k / 0.36), out = 1 - Math.pow(1 - cl((k - 0.46) / 0.54), 3); for (const q of P) { const r = k < 0.46 ? R * 1.3 * (1 - 0.92 * suck) : R * (0.1 + (1.9 + q.r) * out), e = (q.i % 3 - 1) * 0.55; set(q, Math.cos(q.a + k * 2) * r, Math.max(0.04, H * 0.42 + Math.sin(e) * r * 0.8 - (k > 0.46 ? 0.5 * out * out * q.r : 0)), Math.sin(q.a + k * 2) * r, H * K.s * (0.6 + 0.6 * sm(k / 0.1)) * (k < 0.46 ? 1 : 1.25 - 0.9 * out)); q.x.rotation.set(k * 6, q.a, k * 9); }
      set(W, 0, H * 0.42, R * 0.7, k > 0.45 ? R * (0.3 + 1.5 * out) : 0); wm.opacity = 0.85 * (1 - out); fade(m, 1 - sm((k - 0.8) / 0.2)); };
  } else if (kind === "cleanse") {
    const K = look(status), m = own(K.m), c0 = m.color.clone(), grey = new THREE.Color(0x6f7480), P = put(K.g, m, 5), rm = own(glowMat(0x4fae9a, 1)), W = put(wave(), rm, 1)[0]; W.x.rotation.x = -Math.PI / 2; ms = 900;
    step = k => { const w = sm(k / 0.55), wy = H * (0.95 - 0.92 * w); set(W, 0, wy, 0, R * (1.05 + 0.2 * Math.sin(k * 9)) * sm(k / 0.08)); rm.opacity = 0.8 * (1 - sm((k - 0.5) / 0.2));   /* 고리가 머리에서 발끝으로 훑으며 떼어 낸다 */
      m.color.copy(c0).lerp(grey, sm(k / 0.5)); for (const q of P) { const y0 = H * (0.25 + 0.4 * q.r), hit = 1 - y0 / H, t = cl((k - 0.55 * hit) / 0.42); set(q, Math.cos(q.a) * R * (1.05 + 0.35 * t), Math.max(0.03, y0 * (1 - t * t)), Math.sin(q.a) * R * (1.05 + 0.35 * t), H * K.s * sm(k / 0.08) * (1 - 0.7 * sm((t - 0.75) / 0.25))); q.x.rotation.set(t * 5, q.a, t * 4); } fade(m, 1 - sm((k - 0.82) / 0.18)); };
  } else if (kind === "cover") {
    const m = own(solid(0xe9ddb8)), P = put(geo("page", () => SHAPES.page()), m, 6), lost = Math.max(1, Math.min(6, n)); ms = 760;
    step = k => { const up = sm(k / 0.16), jolt = Math.sin(cl((k - 0.16) / 0.2) * Math.PI) * 0.12; for (const q of P) { const cx = (q.i % 3 - 1) * 0.34 * H * 0.62, cy = H * (0.13 + 0.215 * (q.i > 2)), gone = q.i < lost, t = gone ? cl((k - 0.24 - q.i * 0.03) / 0.6) : 0, dir = Math.sign(cx) || (q.i % 2 ? 1 : -1);
      set(q, cx * (0.6 + 0.4 * up) + dir * t * R * 1.6, cy + 0.55 * H * (t - 1.5 * t * t) + (gone ? 0 : -0.1 * sm((k - 0.6) / 0.4)), R * 1.25 - jolt - 0.3 * t, H * 0.185 * up * (gone ? 1 - 0.4 * t : 1)); q.x.rotation.set(t * 6 - jolt, dir * t * 4, (q.i % 3 - 1) * -0.1 + (q.i % 2 ? 0.05 : -0.05) + t * 5); if (q.x.position.y < 0.03) q.x.position.y = 0.03; } fade(m, 1 - sm((k - 0.7) / 0.3)); };
  } else if (kind === "marked") {
    const m = own(glowMat(0xc8301a, 0.95)), P = put(geo("hoop", () => SHAPES.hoop()), m, 2), T = put(geo("nail", () => SHAPES.nail()), m, 4); ms = 620;
    step = k => { const t = sm(k / 0.5), snap = cl((k - 0.5) / 0.5); P.forEach((q, i) => { set(q, 0, H * 0.42, R * 1.15, H * ((i ? 0.36 : 0.58) * (1 - t) + 0.16) * sm(k / 0.1) * (1 + 0.9 * snap * (i ? 0 : 1))); q.x.rotation.z = (i ? -1 : 1) * (1 - t) * 3; }); T.forEach(q => { const r = H * (0.5 * (1 - t) + 0.05), a = q.i * Math.PI / 2 + Math.PI / 4; set(q, Math.cos(a) * r, H * 0.42 + Math.sin(a) * r, R * 1.15, H * 0.14 * sm(k / 0.1) * (1 - snap)); q.x.rotation.z = a - Math.PI / 2; }); fade(m, 1 - sm((k - 0.55) / 0.45)); };
  } else if (kind === "focused") {
    const m = own(glowMat(0x3f74e0, 0.95)), P = put(geo("gem", () => SHAPES.gem()), m, 4), wm = own(glowMat(0x3f74e0, 1)), W = put(wave(), wm, 2); ms = 780;
    step = k => { const t = sm(k / 0.45), o = cl((k - 0.42) / 0.58); for (const q of P) { const r = R * 1.3 * (1 - t), a = q.a + t * 5; set(q, Math.cos(a) * r, H * (0.56 - 0.12 * t), Math.sin(a) * r + R * 0.6 * t, H * 0.085 * (1 + 0.6 * t) * (1 - sm(o / 0.3))); q.x.scale.y *= 1.7; } W.forEach((q, i) => { const s = cl((o - i * 0.18) / 0.82); set(q, 0, H * 0.44, R * 0.6, s > 0 ? R * (0.2 + 1.35 * (1 - (1 - s) * (1 - s))) : 0); if (i) q.x.rotation.x = -Math.PI / 2; }); wm.opacity = 0.85 * (1 - sm(o / 0.95)); };
  } else if (kind === "heal") {
    const m = own(glowMat(0x3f9a4a, 0.9)), P = put(leaf(), m, 7); ms = 900;
    step = k => { for (const q of P) { const t = cl((k - q.i * 0.045) / 0.7), a = q.a + t * 3.4; set(q, Math.cos(a) * R * (1.15 - 0.35 * t), H * (0.05 + 0.72 * sm(t)), Math.sin(a) * R * (1.15 - 0.35 * t), H * 0.13 * Math.sin(Math.PI * cl(t))); q.x.rotation.set(0.5, -a, 0.5 + t); } fade(m, 1); };
  } else if (kind === "calm") {
    const m = own(glowMat(0x8a5f18, 0.55)), P = put(geo("thin", () => new THREE.TorusGeometry(0.5, 0.022, 6, 30).rotateX(Math.PI / 2)), m, 2); ms = 860;
    step = k => { P.forEach((q, i) => { const t = cl((k - i * 0.12) / 0.8), w = (1 - sm(t)) * 0.7; set(q, 0, H * (0.92 - (0.86 - 0.3 * i) * sm(t)), 0, R * 2.3 * sm(t / 0.15)); q.x.rotation.set(Math.sin(t * 15) * w, 0, Math.cos(t * 13 + i) * w); }); fade(m, 1 - sm((k - 0.72) / 0.28)); };
  } else {   /* burn */
    const K = look("burn"), m = own(K.m), P = put(K.g, m, Math.max(6, Math.min(12, 5 + n))); ms = 720;
    step = k => { for (const q of P) { const t = cl((k - q.r * 0.25) / 0.75), a = q.a + t * 1.2; set(q, Math.cos(a) * R * (1.05 - 0.5 * t), H * (0.04 + (0.55 + 0.4 * q.r) * (1 - (1 - t) * (1 - t))), Math.sin(a) * R * (1.05 - 0.5 * t), H * 0.17 * Math.sin(Math.PI * Math.min(1, t * 1.05)) * (0.7 + 0.5 * q.r)); q.x.scale.y *= 1.35; } fade(m, 1); };
  }
  return fx.add(g, fast ? ms * 0.5 : ms, k => { if (kind !== "move") g.position.copy(to.pos()); step(k); }, () => { mats.forEach(m => m.dispose()); });
}
