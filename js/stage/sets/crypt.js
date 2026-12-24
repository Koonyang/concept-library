/* 지하 서고: 가운데로 깊어지는 돌 궁륭 아치 터널, 끝에 쇠사슬로 봉인된 철문(녹빛이 샘), 벽감마다 촛불,
   쇠사슬로 묶인 금서 책장, 거친 판석 바닥. 어두운 촛불 + 녹빛 그늘. 움직임: 촛불 깜박임, 매달린 사슬 흔들림. */
import * as THREE from "three";
import { dress, put } from "./dress.js";

export const T = {
  bg: 0x090b0a, fog: [0x0a0d0b, 10, 25],
  floor: 0x3c3a34, floorEdge: 0x22211d, shelf: 0x2c2824, column: 0x55524a,
  books: [0x4a2a24, 0x2e3a2a, 0x6a5a3a, 0x3a3440, 0x5a4a30],
  amb: [0x2a3a30, 1.0], key: [0xffcf9e, 1.3], rim: [0x6fbf8a, 0.75],
  spark: 0xd8ffb0, dust: 0xb8c8a0, foot: 0xffd9a0, spot: 0xffd0a0, pool: 0.4,
  lights: [[-5.0, 2.0, -4.6, 0xffa760, 2.4, 9], [5.0, 2.0, -4.6, 0xffa760, 2.4, 9], [0, 2.0, -9.6, 0x6fdf9a, 4.2, 11]], flicker: true,
};
const ST = 0x56524a, ST_L = 0x6e695e, ST_D = 0x2e2c28, IRON = 0x3a3c40, CANDLE = 0xe0d4b4, FLAME = 0xffb860, GREEN = 0x7fe8a0;

export function build(g, K) {
  const { P, G, R } = K;
  K.dais("oct");

  /* ---- 가운데 궁륭 터널(세 겹 아치가 깊어짐) + 끝의 봉인 철문(세트의 얼굴) ---- */
  const zs = [-6.8, -8.4, -10.0];
  zs.forEach((z, i) => { const w = 3.6 - i * 0.25, h = 2.3 - i * 0.05; K.arch(0, z, w, h, 0.55, i ? ST : ST_L);
    P.box(ST_D, -w / 2 - 0.9, 3.0, z, 1.3, 6.0, 0.6); P.box(ST_D, w / 2 + 0.9, 3.0, z, 1.3, 6.0, 0.6);   /* 아치 옆 벽 */
    P.box(ST_D, 0, h + w / 2 + 2.0, z, w + 1.2, 3.2, 0.6); });
  for (const s of [-1, 1]) P.box(0x24231f, s * 1.75, 2.0, -9.2, 0.2, 4.6, 3.6);   /* 터널 옆벽 */
  P.box(0x1c1b18, 0, 4.2, -9.2, 3.6, 0.2, 3.6);
  const DZ = -10.9;
  G.box(0x2f7a4a, 0, 1.6, DZ - 0.05, 2.4, 3.2, 0.04); G.add(new THREE.CircleGeometry(1.2, 14, 0, Math.PI), 0x2f7a4a, [0, 3.2, DZ - 0.05]);   /* 문 너머 녹빛 */
  for (let x = -1.05; x <= 1.06; x += 0.3) P.box(IRON, x, 2.0, DZ, 0.07, 4.0, 0.07);                    /* 철창 */
  for (const y of [0.4, 1.6, 2.8]) P.box(IRON, 0, y, DZ, 2.3, 0.1, 0.1);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const t = i / 8, x = -1.0 + 2.0 * t, y = 0.7 + 2.0 * (s > 0 ? t : 1 - t);   /* X 자 사슬 */
    P.add(new THREE.TorusGeometry(0.1, 0.03, 3, 6), 0x9a9aa2, [x, y, DZ + 0.12], [0, i % 2 ? Math.PI / 2 : 0, Math.atan2(s * 2.0, 2.0)]); }

  /* ---- 양옆 벽: 벽감 촛불 + 쇠사슬 금서 책장 ---- */
  for (const s of [-1, 1]) {
    P.box(ST_D, s * 5.2, 3.0, -6.8, 6.0, 6.0, 0.6, [0, -s * 0.25, 0]);
    for (const [x, z] of [[s * 3.9, -6.35], [s * 5.95, -5.85]]) { P.box(0x18160f, x, 2.0, z + 0.25, 0.7, 0.9, 0.1, [0, -s * 0.25, 0]);   /* 벽감 */
      const c = new THREE.CylinderGeometry(0.06, 0.07, 0.32, 6); P.add(c, CANDLE, [x, 1.72, z + 0.35]); G.add(new THREE.ConeGeometry(0.04, 0.12, 5), FLAME, [x, 1.95, z + 0.35]); }
    for (const a of [s * 0.7, s * 0.88]) { const m = new THREE.Matrix4().makeRotationY(-a).setPosition(Math.sin(a) * 9.6, 0, -Math.cos(a) * 9.6 + 1.4);
      K.shelf(m, { h: 4.5, rows: 4, frame: 0x24211d, trim: 0x54493a, deco: true });
      for (let r = 0; r < 4; r++) { const v = new THREE.Vector3(0, 0.6 + r * 1.01, 0.3).applyMatrix4(m); P.add(new THREE.BoxGeometry(1.9, 0.035, 0.035), 0x7a7a80, [v.x, v.y, v.z], [0, -a, (r % 2 ? 0.12 : -0.12)]); } }
  }
  for (const x of [-3.3, 3.3]) K.column(x, -6.2, 5.6, 0.32, ST_L);

  /* ---- 매달린 사슬(흔들림) ---- */
  const chains = [];
  for (const [x, z, n] of [[-2.6, -4.4, 10], [2.4, -4.8, 8], [-0.9, -5.6, 6]]) { const p = K.parts();
    for (let i = 0; i < n; i++) p.add(new THREE.TorusGeometry(0.08, 0.022, 3, 6), 0x5a5a62, [0, -0.15 - i * 0.14, 0], [0, i % 2 ? Math.PI / 2 : 0, 0]);
    p.add(new THREE.TorusGeometry(0.14, 0.03, 3, 8), 0x5a5a62, [0, -0.25 - n * 0.14, 0]);
    const m = p.mesh(K.solid()); const grp = new THREE.Group(); grp.position.set(x, 6.2, z); grp.add(m); g.add(grp); chains.push(grp); }


  /* KayKit 소품(CC0, kaykit.js) */
  K.kk("H:coffin_decorated", -5.8, -4.9, { h: 0.8, ry: 0.5 }).kk("H:gravestone", 6.2, -5.7, { h: 1.3, ry: -0.3 })
   .kk("H:skull_candle", -3.4, -6.2, { h: 0.5, ry: 0.3 }).kk("H:shrine_candles", 3.6, -6.4, { h: 1.2, ry: -0.2 })
   .kk("D:chest", 6.9, -3.8, { h: 0.8, ry: -0.7 })
   .kk("H:candle_melted", -4.3, -5.4, { h: 0.35 });
  /* 조각 모델 + 바닥(dress.js) */
  const list = [["monk", put(K, -2.65, -6.0, 0.3, 1.3)], ["monk", put(K, 2.65, -6.0, -0.3, 1.3)], ["biglock", put(K, 0, DZ + 0.3, 0, 1.15, 1.85)], ["candelabra", put(K, -4.6, -5.9, 0.4, 1.25)], ["candelabra", put(K, 4.5, -6.0, -0.4, 1.25)], ["rubble", put(K, -6.5, -3.0, 0.4, 1.3)], ["rubble", put(K, 6.5, -2.6, 2, 1.1)], ["rubble", put(K, 1.55, -7.3, 1, 0.8)], ["bookpile", put(K, -3.7, -4.9, 0.5)], ["papers", put(K, 3.5, -4.9, 0.4)]], lamps = [[0, 1.75, DZ + 0.7, 0x5fe09a, 1.2]];
  for (const s of [-1, 1]) { lamps.push([s * 4.55, 1.9, -5.7, 0xff9a4a, 1.3], [s * 2.5, 1.45, -5.2, 0x5fe09a, 0.8]); for (const [x, z] of [[3.9, -6.1], [5.95, -5.6]]) lamps.push([s * x, 1.95, z + 0.2, 0xff9a4a, 0.9]); }
  dress(g, K, "crypt", { list, lamps, glow: 2, tint: { S: 0x928c7c, W: 0x463a2e }, shadows: [[-2.65, -6.0, 1.9, 1.9], [2.65, -6.0, 1.9, 1.9], [-4.6, -5.9, 1.0, 1.0], [4.5, -6.0, 1.0, 1.0], [-6.5, -3.0, 2.0, 1.5], [6.5, -2.6, 1.7, 1.3], [-3.7, -4.9, 1.2, 0.9]],
    pools: [[0, -5.6, 2.6, 4.4, 0, [0.03, 0.13, 0.07]], [-4.6, -5.0, 2.6, 2.6, 0, [0.11, 0.06, 0.02]], [4.6, -5.0, 2.6, 2.6, 0, [0.11, 0.06, 0.02]]] });

  return {
    propSlots: [[-4.6, -2.8], [4.6, -2.8], [-2.4, -4.6], [2.4, -4.6], [-6.0, 0.8], [6.0, 0.8]],
    update(now) { chains.forEach((c, i) => { c.rotation.z = Math.sin(now / 1700 + i * 2) * 0.05; c.rotation.x = Math.sin(now / 2300 + i) * 0.03; }); },
  };
}
