/* 개념의 서고 — 타격 순간의 종이 연출(2026-12-31 작업장 3). 규칙과 무관한 그림. 낱장·표지 묶음은 인스턴스 메시라 그리기 1~2번, 셰이더는 entrance.js 것과 같다.
     shatter  흐트러짐: 몸을 둘러싼 표지판들이 드러남 → 금이 간 듯 떨림 → 바깥으로 깨져 나가 바닥에 떨어짐(지키던 것이 벗겨졌다)
     tear     비김: 양쪽에서 날아든 책장 두 장이 가운데서 맞부딪혀 접힘 → 조각조각 찢어져 튐
     kickup   묵직한 한 방: 맞은 쪽 발밑에 깔려 있던 종이가 들썩 튀어 올랐다 내려앉음 */
import * as THREE from "three";
import { pages } from "./entrance.js";
const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x, sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, seg = (t, a, b) => cl((t - a) / (b - a)), out = x => 1 - Math.pow(1 - cl(x), 3), G = 7.5, r1 = (i, m) => (i * m) % 1;
const board = new THREE.BoxGeometry(0.34, 0.42, 0.035); board.userData.keep = true;
const chip = new THREE.CylinderGeometry(0.13, 0.13, 0.035, 3, 1).rotateX(Math.PI / 2).scale(1, 0.75, 1).toNonIndexed(); chip.userData.keep = true;

export const SHATTER_MS = 1150, TEAR_MS = 780, KICK_MS2 = 760;
export function shatter(fx, { pos, h = 1.6, w = 0.6, colors = [0x6e2c38], fast }) {
  h = Math.min(h, 1.7); const n = 10, m = 26, B = pages(n, colors, board), C = pages(m, colors, chip), P = pages(14, colors), g = new THREE.Group(), tint = (i, k) => new THREE.Color(colors[i % colors.length]).lerp(new THREE.Color(0xe8c98a), k); g.add(B.I, C.I, P.I); g.position.copy(pos);
  for (const X of [B, C, P]) X.I.material.emissive.set(0x33251a); for (let i = 0; i < n; i++) B.I.setColorAt(i, tint(i, i % 2 ? 0.12 : 0.35)); for (let i = 0; i < m; i++) C.I.setColorAt(i, tint(i, i % 3 ? 0.15 : 0.6));
  const R = Math.max(0.4, w * 0.58), T = fast ? 520 : SHATTER_MS, sc = h / 1.6, y0 = i => h * (i > 4 ? 0.56 : 0.24), ang = i => (i % 5) / 5 * 6.283 + (i > 4 ? 0.63 : 0) + 0.2, L = Array.from({ length: m }, (_, i) => ({ a: ang(i % n) + (r1(i, 0.618) - 0.5) * 0.7, y: y0(i % n) + (r1(i, 0.77) - 0.5) * 0.36 * sc, v: 1.7 + r1(i, 0.37) * 2.1, u: 0.8 + r1(i, 0.53) * 2.2, w: 5 + r1(i, 0.71) * 9, s: 0.65 + r1(i, 0.29) * 0.8 }));
  return fx.add(g, T, (_k, _d, el) => { const t = el * (SHATTER_MS / T) / 1000, on = out(t / 0.14), f = Math.max(0, t - 0.27), swell = 0.09 * sm(seg(t, 0.16, 0.27)), fade = 1 - sm(seg(t, 0.8, 1.15));
    for (let i = 0; i < n; i++) { const a = ang(i), jit = t > 0.14 ? 0.02 * Math.sin(t * 190 + i * 2) : 0, r = R * (1.4 - 0.4 * on) + swell; B.put(i, Math.cos(a) * r + jit, y0(i) + jit * 0.6, Math.sin(a) * r, 0, Math.PI / 2 - a, jit * 5, f > 0 ? 0 : sc * on); }   /* 드러남 → 떨리며 부풂 */
    L.forEach((p, i) => { const drag = (1 - Math.exp(-2.4 * f)) / 2.4, y = Math.max(0.03, p.y + p.u * f - G * f * f * 0.5), down = y <= 0.031, r = R + p.v * drag; C.put(i, Math.cos(p.a) * r, y, Math.sin(p.a) * r, down ? Math.PI / 2 : p.w * f, Math.PI / 2 - p.a, down ? p.a : p.w * 0.6 * f, f > 0 ? p.s * sc * fade : 0); });   /* 깨진 조각 */
    for (let i = 0; i < 14; i++) { const q = Math.max(0, f - r1(i, 0.31) * 0.05), a = i * 2.39996, r = R * 0.6 + (0.6 + r1(i, 0.77) * 1.1) * out(q / 0.6), y = Math.max(0.03, h * (0.3 + 0.4 * r1(i, 0.618)) + 1.0 * q - 2.4 * q * q); P.put(i, Math.cos(a) * r, y, Math.sin(a) * r, i + q * 9, a, q * 6, q > 0 ? 0.55 * sc * fade : 0); }
    B.I.instanceMatrix.needsUpdate = C.I.instanceMatrix.needsUpdate = P.I.instanceMatrix.needsUpdate = true; }, () => { B.done(); C.done(); P.done(); });
}
export function tear(fx, { pos, dir = 1, colors = [0x8fd3c8, 0xe88a7e], fast }) {
  const n = 22, P = pages(n + 2, [colors[0], colors[1]]), T = fast ? 380 : TEAR_MS; P.I.position.copy(pos); P.I.position.z += 0.32; P.I.material.emissive.set(0x3a2c1c); P.I.setColorAt(0, new THREE.Color(colors[0]).lerp(new THREE.Color(0xf0e6cc), 0.6)); P.I.setColorAt(1, new THREE.Color(colors[1]).lerp(new THREE.Color(0xf0e6cc), 0.6));
  return fx.add(P.I, T, k => { const t = k * TEAR_MS / 1000, hit = 0.13, f = Math.max(0, t - hit - 0.07);
    for (const i of [0, 1]) { const s = (i ? 1 : -1) * dir, q = seg(t, 0, hit), crush = seg(t, hit, hit + 0.07); P.put(i, s * (0.7 * (1 - q * q) + 0.15 - 0.05 * crush), 0.05 * (1 - q), 0.02 * s, 0, s * (0.95 - 0.35 * crush), s * (0.2 - 0.55 * crush), f > 0 ? 0 : 2.7 * (0.4 + 0.6 * q) * (1 - 0.3 * crush)); }
    for (let i = 0; i < n; i++) { const a = r1(i, 0.618) * Math.PI * 1.5 - 0.7, v = 1.3 + r1(i, 0.37) * 1.9, x = Math.cos(a + (i % 2 ? Math.PI : 0) * 0.7) * v, y = Math.abs(Math.sin(a)) * v + 0.5; P.put(i + 2, x * out(f / 0.7) * 0.7, y * f - 3.4 * f * f, (r1(i, 0.77) - 0.5) * 1.6 * f, i + f * 14, i * 2 + f * 8, f * 11, f > 0 ? (0.55 + 0.45 * r1(i, 0.53)) * (1 - sm(seg(k, 0.68, 1))) : 0); }
    P.I.instanceMatrix.needsUpdate = true; }, P.done);
}
export function kickup(fx, { pos, pow = 1, colors = [], fast }) {
  const n = 16, P = pages(n, colors), T = fast ? 380 : KICK_MS2; P.I.position.copy(pos).setY(0);
  return fx.add(P.I, T, k => { for (let i = 0; i < n; i++) { const d = r1(i, 0.31) * 0.16, q = cl((k - d) / (0.84 - d)), a = i * 2.39996, r = 0.42 + 0.62 * r1(i, 0.618) + 0.28 * out(q), hop = (0.35 + 0.55 * r1(i, 0.71)) * pow; P.put(i, Math.cos(a) * r, 0.025 + 4 * hop * q * (1 - q), Math.sin(a) * r, Math.PI / 2 + (1 - q) * Math.sin(q * 9 + i) * 1.6, a, q * 3, 0.62 * sm(k / 0.08) * (1 - sm(seg(k, 0.82, 1)))); } P.I.instanceMatrix.needsUpdate = true; }, P.done);
}
