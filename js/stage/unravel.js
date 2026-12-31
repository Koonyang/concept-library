/* 개념의 서고 — 몸이 책장으로 풀리는 연출 두 가지(2026-12-25 작업장)
   unravel  쓰러짐: 몸에서 책장이 겹겹이 떨어져 나오며 몸이 비어 가고 → 소용돌이로 떠올라 → 떨어지는 책 속으로 빨려 든다("손님은 책이 된다").
            사서는 책이 되지 않으니 책장이 흩날려 바닥에 내려앉다 옅어진다.
   levelUp  감정 단계 오름: 발밑 고리에서 단계 수만큼 조각이 떠올라 몸을 반 바퀴 감고 가슴으로 스민다. 글자 없음. 최고 단계면 고리 하나가 발밑에서 몸을 훑고 올라가며 옅어진다. */
import * as THREE from "three";
import { glowMat } from "./legend.js";

const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x, sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
/* 살짝 휜 책장 한 장(함께 씀) */
export const sheet = (() => { const g = new THREE.BoxGeometry(0.2, 0.27, 0.009, 3, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + 0.05 * Math.cos(p.getX(i) * 9)); g.computeVertexNormals(); g.userData.keep = true; return g; })();
const gem = new THREE.OctahedronGeometry(0.075, 0).scale(0.7, 1.35, 0.7); gem.userData.keep = true;
const halo = new THREE.TorusGeometry(0.5, 0.035, 6, 30).rotateX(Math.PI / 2); halo.userData.keep = true;
const wave = new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2); wave.userData.keep = true;

/* 떨어지는 책(fx.js dropBook)의 높이. t = 지난 시간/ms */
const bookY = t => { const q = Math.min(1, t / 0.62); return 3.2 - 3.1 * q * q; };
export const UNRAVEL_MEET = 0.47;   /* 책장이 책에 다 들어가는 때(책 낙하 시간의 비율) */

/* body = 비워 갈 몸(Object3D, 끝나면 숨기고 배율을 되돌림), pos 발밑, h 키, colors 몸 색들, book = 책 낙하 시간 ms(없으면 흩날림) */
export function unravel(fx, { body, pos, h = 1.8, colors = [0x6e2c38], book = 0, ms = 1100, n = 30 }) {
  h = Math.min(h, 1.9); const off = new THREE.Vector3(), p0 = body && body.position.clone();   /* 뒤로 누운 몸의 가운데 = 바라보던 쪽의 반대로 키의 0.4 */
  if (body) off.set(-Math.sin(body.rotation.y), 0, -Math.cos(body.rotation.y)).multiplyScalar(h * 0.4);
  const g = new THREE.Group(); g.position.copy(pos); const cols = [0xf0e6cc, 0xe2d4b2, ...colors];
  const mats = cols.map(c => new THREE.MeshStandardMaterial({ color: c, flatShading: true, transparent: true }));
  const s0 = body ? body.scale.clone() : null, list = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(sheet, mats[i % 5 < 3 ? i % 2 : 2 + i % Math.max(1, colors.length)]); m.visible = false; g.add(m);
    const a = i * 2.39996, r = h * (0.1 + 0.26 * Math.sqrt((i + 0.5) / n)); list.push({ m, a, r, y: h * (0.06 + 0.24 * ((i * 0.618) % 1)), d: 0.22 * (i / n), w: 2.2 + (i % 4) * 0.5, s: 0.75 + ((i * 0.37) % 1) * 0.5, tilt: i * 1.7 }); }
  const T = book ? book * UNRAVEL_MEET : ms, len = book ? T + 60 : ms;
  const EMPTY = Math.min(240, T * 0.5);   /* 책장이 몸을 덮은 사이 몸은 제 가운데로 빠르게 비워진다 */
  const done = () => { if (body) { body.visible = false; body.scale.copy(s0); body.position.copy(p0); body = null; } };
  const empty = el => { if (!body) return; const q = 1 - sm((el / EMPTY - 0.25) / 0.75); if (q <= 0.3) return done(); body.scale.copy(s0).multiplyScalar(q); body.position.copy(p0).addScaledVector(off, 1 - q); };
  return fx.add(g, len, (k, _dt, el) => {
    const t = el / T; empty(el); const ox = off.x, oz = off.z;
    for (const p of list) { const q = cl((t - p.d) / (1 - p.d)); p.m.visible = q > 0 && q < 1; if (!p.m.visible) continue;
      if (book) {   /* 벗겨짐(바깥으로) → 휘돌아 오름 → 책으로 모임 */
        const out = sm(q / 0.35), up = q * q, r = (p.r * (0.5 + 0.9 * out)) * (1 - sm((q - 0.55) / 0.45)), a = p.a + p.w * q * q * 2.2, by = bookY(el / book) + 0.05;
        const c = 1 - sm(q / 0.75); p.m.position.set(ox * c + Math.cos(a) * r, p.y + (by - p.y) * up, oz * c + Math.sin(a) * r); p.m.rotation.set(p.tilt + q * 5, -a, 0.4 + q * 4); p.m.scale.setScalar(p.s * h * 0.46 * sm(q / 0.1) * (1 - 0.8 * sm((q - 0.7) / 0.3)));
      } else {      /* 떠올랐다 팔랑이며 내려앉음 */
        const r = p.r * (0.6 + 1.9 * sm(q)), sway = Math.sin(q * 9 + p.tilt) * 0.12 * q; p.m.position.set(ox + Math.cos(p.a) * r + sway, Math.max(0.02, p.y + h * 0.75 * Math.sin(Math.PI * Math.min(1, q * 1.15)) * (0.5 + p.s * 0.4) * (1 - q * 0.4) - p.y * sm(q)), oz + Math.sin(p.a) * r);
        const flat = sm((q - 0.55) / 0.3); p.m.rotation.set((p.tilt + q * 4) * (1 - flat) - Math.PI / 2 * flat, p.a * (1 - flat), Math.sin(q * 7 + p.tilt) * 0.6 * (1 - flat) + p.tilt * flat); p.m.scale.setScalar(p.s * h * 0.5 * sm(q / 0.07)); } }
    if (!book) mats.forEach(m => { m.opacity = 1 - sm((k - 0.72) / 0.28); });
  }, () => { done(); mats.forEach(m => m.dispose()); });
}

/* at() = 지금 발밑, h = 키, lv = 새 단계, kind = "pos"|"neg"(마지막에 들어온 빛), max = 최고 단계인가 */
export function levelUp(fx, { at, h = 1.7, lv = 1, kind = "pos", max = false, fast = false }) {
  const g = new THREE.Group(), color = kind === "neg" ? 0x3f6fd8 : 0xe0820c, m = glowMat(color, 0), wm = glowMat(color, 0), hm = max ? glowMat(color, 0) : null, R = Math.min(0.62, h * 0.32), n = Math.max(1, Math.min(6, lv)), list = [];
  for (let i = 0; i < n; i++) { const x = new THREE.Mesh(gem, m); x.userData.noGhost = true; g.add(x); list.push(x); }
  const w = new THREE.Mesh(wave, wm); w.position.y = 0.035; g.add(w); const ring = max ? new THREE.Mesh(halo, hm) : null; if (ring) g.add(ring);
  return fx.add(g, fast ? 420 : max ? 1150 : 860, k => { const p = at && at(); if (p) g.position.copy(p);
    const q = max ? cl(k / 0.75) : k, up = sm(q / 0.62), into = sm((q - 0.62) / 0.38), a0 = q * 4.2;
    list.forEach((x, i) => { const a = a0 + i / n * Math.PI * 2, r = R * 1.15 * (1 - into); x.position.set(Math.cos(a) * r, 0.05 + h * 0.52 * up, Math.sin(a) * r + 0.1 * into); x.rotation.y = k * 8; x.scale.setScalar(h * 0.62 * sm(q / 0.1) * (1 - 0.85 * into)); });
    m.opacity = 0.95 * (1 - sm((q - 0.9) / 0.1)); w.scale.setScalar(R * (0.8 + 1.0 * sm(q / 0.5))); wm.opacity = 0.6 * (1 - sm(q / 0.55));
    if (ring) { const z = cl((k - 0.55) / 0.45); ring.visible = z > 0; ring.position.set(0, h * (0.05 + 0.9 * sm(z)), 0); ring.scale.setScalar(R * 2.7 * (1 - 0.45 * z)); hm.opacity = 0.9 * sm(z / 0.3) * (1 - sm((z - 0.7) / 0.3)); }
  }, () => { m.dispose(); wm.dispose(); if (hm) hm.dispose(); });
}
export const warmUnravel = (fx, far) => { unravel(fx, { pos: far, n: 5 }); };
