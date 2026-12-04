/* 시계 기록실: 뒤 벽 한가운데 큰 시계판(눈금·바늘), 둘레 톱니, 양옆 높은 아치 창으로 드는 달빛,
   모래시계가 놓인 선반, 눈금 새긴 돌 원판 단. 차가운 달빛. 움직임: 바늘·톱니가 천천히 돎. */
import * as THREE from "three";
import { gearInto } from "./kit.js";

export const T = {
  bg: 0x0b1220, fog: [0x0f1828, 12, 28],
  floor: 0x48546c, floorEdge: 0x2e3850, shelf: 0x26324a, column: 0x7d89a6,
  books: [0x5a6f9a, 0xa8b8d8, 0x34445f, 0xd5ddeb, 0x7a88b0],
  amb: [0x2a3b5c, 0.9], key: [0xc6dcff, 1.1], rim: [0x9fe8ff, 0.9],
  spark: 0x9fe8ff, dust: 0xcfe6ff, foot: 0xd8ecff, spot: 0x9fc8ff, pool: 0.4,
  lights: [[-4.3, 3.2, -7.2, 0x9fc8ff, 1.3, 9], [4.3, 3.2, -7.2, 0x9fc8ff, 1.3, 9], [0, 2.5, -7.6, 0xe8f2ff, 1.0, 7]], flicker: false,
};
const STONE = 0x4a5670, STONE_L = 0x66748f, STONE_D = 0x2c3548, BRASS = 0xb09050, FACE = 0xd9e2f0, INK = 0x1c2233, GLASS = 0x9fd0ff, SAND = 0xd8b878;

export function build(g, K) {
  const { P, G, R } = K;
  K.dais("round"); K.rings(0x2a3348, [1.4, 3.0, 4.6, 6.4], 0.05);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, big = i % 3 === 0;   /* 단 가장자리 시각 눈금 */
    G.box(K.accent.clone().multiplyScalar(big ? 0.9 : 0.5).getHex(), Math.sin(a) * 6.8, 0.012, Math.cos(a) * 6.8, big ? 0.14 : 0.08, 0.02, big ? 0.6 : 0.35, [0, a, 0]); }

  /* ---- 뒷벽: 돌 벽(위까지) + 벽돌 줄 ---- */
  P.box(STONE_D, 0, 4.6, -9.2, 20, 9.6, 0.3);
  for (let y = 0.6; y < 9.4; y += 0.6) P.box(0x242c3c, 0, y, -9.04, 20, 0.04, 0.04);
  /* 양옆 높은 아치 창(달빛) */
  for (const s of [-1, 1]) { const x = s * 4.3;
    G.box(GLASS, x, 2.9, -9.0, 1.5, 3.4, 0.04); G.add(new THREE.CircleGeometry(0.75, 12, 0, Math.PI), GLASS, [x, 4.6, -9.0]);
    P.box(STONE_L, x, 2.9, -8.95, 0.07, 3.4, 0.08); for (const y of [1.9, 2.9, 3.9]) P.box(STONE_L, x, y, -8.95, 1.5, 0.06, 0.08);
    K.arch(x, -8.9, 1.5, 4.6, 0.3, STONE_L); P.box(STONE_L, x, 1.1, -8.75, 2.0, 0.14, 0.5);   /* 창틀·창턱 */
    /* 창턱 위 모래시계 */
    for (const dx of [-0.55, 0.55]) hourglass(P, x + dx, 1.17, -8.7, 0.9); }

  /* ---- 큰 시계판(세트의 얼굴) ---- */
  const CX = 0, CY = 2.45, CZ = -8.7, RR = 1.8;
  const disc = new THREE.CylinderGeometry(RR, RR, 0.12, 36); P.add(disc, FACE, [CX, CY, CZ], [Math.PI / 2, 0, 0]);
  const rim1 = new THREE.TorusGeometry(RR, 0.11, 4, 36); P.add(rim1, BRASS, [CX, CY, CZ + 0.08]);
  const rim2 = new THREE.TorusGeometry(RR * 0.78, 0.025, 3, 36); P.add(rim2, 0x8a94a8, [CX, CY, CZ + 0.07]);
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, big = i % 5 === 0, r = RR * (big ? 0.84 : 0.9);
    P.box(INK, CX + Math.sin(a) * r, CY + Math.cos(a) * r, CZ + 0.075, big ? 0.07 : 0.025, big ? 0.3 : 0.1, 0.02, [0, 0, -a]); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; P.add(new THREE.OctahedronGeometry(0.06, 0), BRASS, [CX + Math.sin(a) * RR * 1.1, CY + Math.cos(a) * RR * 1.1, CZ + 0.1]); }
  /* 시계판 아래 받침 돌(바닥까지) + 시계를 두른 돌 틀 */
  P.box(STONE_L, CX, 0.35, CZ + 0.1, 2.6, 0.7, 0.6); P.box(STONE, CX, 0.75, CZ + 0.1, 2.2, 0.1, 0.5);
  const frame = new THREE.TorusGeometry(RR + 0.28, 0.16, 4, 8); P.add(frame, STONE_L, [CX, CY, CZ - 0.02], [0, 0, Math.PI / 8]);
  /* 바늘(돎) */
  const mk = (len, w, col) => { const p = K.parts(); p.box(col, 0, len / 2 - 0.12, 0, w, len, 0.03); p.add(new THREE.ConeGeometry(w * 1.3, 0.22, 4), col, [0, len - 0.02, 0]); const m = p.mesh(K.solid()); m.position.set(CX, CY, CZ + 0.12); g.add(m); return m; };
  const hourH = mk(RR * 0.5, 0.09, INK), minH = mk(RR * 0.76, 0.06, INK);
  P.add(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10), BRASS, [CX, CY, CZ + 0.16], [Math.PI / 2, 0, 0]);
  /* 톱니(돎): 시계 뒤 양옆 */
  const gears = [];
  for (const [x, y, z, r, n, dir] of [[-2.35, 3.35, -8.95, 0.95, 14, 1], [-2.5, 1.55, -8.9, 0.55, 9, -1.7], [2.4, 3.25, -8.95, 0.8, 12, -1.2], [2.55, 1.6, -8.9, 0.6, 10, 1.6]]) {
    const p = gearInto(K.parts(), r, n, x < 0 ? BRASS : 0x8a7040, { hub: STONE_L }), m = p.mesh(K.solid()); m.position.set(x, y, z); g.add(m); gears.push([m, dir / r]); }

  /* ---- 양옆: 모래시계·책 선반, 기둥 ---- */
  const side = [-0.88, -0.68, 0.68, 0.88];
  for (const a of side) { const x = Math.sin(a) * 10, z = -Math.cos(a) * 10 + 1.4, m = new THREE.Matrix4().makeRotationY(-a).setPosition(x, 0, z);
    K.shelf(m, { h: 4.8, rows: 4, fill: 0.55, frame: 0x1e2840, trim: 0x34405c });
    for (let r = 0; r < 4; r++) for (const dx of [-0.6, 0.15, 0.7]) if (R() < 0.45) { const v = new THREE.Vector3(dx, 0.27 + r * 1.09, 0.05).applyMatrix4(m); hourglass(P, v.x, v.y, v.z, 0.45 + R() * 0.15); } }
  for (const x of [-6.7, 6.7]) K.column(x, -7.4, 5.8, 0.3, STONE_L);
  /* 바닥 가장자리: 쓰러진 큰 모래시계·쌓인 책 */
  hourglass(P, -6.0, -0.22, -4.6, 1.5); hourglass(P, 6.3, -0.22, -4.2, 1.2);
  for (let i = 0; i < 4; i++) P.box(K.palette[i % K.palette.length].getHex(), 5.2, -0.17 + i * 0.1, -5.6, 0.55 - i * 0.04, 0.09, 0.4, [0, i * 0.4, 0]);


  /* KayKit 소품(CC0, kaykit.js) */
  K.kk("D:pillar", -7.3, -6.4, { h: 5.2 }).kk("D:pillar", 7.3, -6.4, { h: 5.2 })
   .kk("F:cabinet_small_decorated", -6.1, -4.6, { h: 1.1, ry: 0.5 }).kk("F:shelf_B_large_decorated", 6.4, -4.9, { h: 0.5, ry: -0.5 })
   .kk("F:armchair_pillows", 5.0, -6.0, { h: 1.0, ry: -0.4 }).kk("F:table_low", -4.8, -6.2, { h: 0.45, ry: 0.3 })
   .kk("F:pictureframe_standing_A", -4.8, -6.2, { h: 0.45, y: 0.45, ry: 0.3 });
  return {
    propSlots: [[-4.8, -2.6], [4.8, -2.6], [-3.4, -5.0], [3.4, -5.0], [-6.0, 0.8], [6.0, 0.8]],
    update(now) { const t = now / 1000; minH.rotation.z = -t * 0.35; hourH.rotation.z = -t * 0.35 / 12 - 1.2; for (const [m, w] of gears) m.rotation.z = t * 0.12 * w; },
  };
}
/* 모래시계(받침 위 두 원뿔 유리 + 모래). x,y(바닥),z, 크기 s */
function hourglass(P, x, y, z, s) {
  P.add(new THREE.CylinderGeometry(0.2 * s, 0.2 * s, 0.05 * s, 6), BRASS, [x, y + 0.025 * s, z]);
  P.add(new THREE.ConeGeometry(0.16 * s, 0.3 * s, 6), GLASS, [x, y + 0.2 * s, z], [Math.PI, 0, 0]);
  P.add(new THREE.ConeGeometry(0.16 * s, 0.3 * s, 6), GLASS, [x, y + 0.5 * s, z]);
  P.add(new THREE.ConeGeometry(0.11 * s, 0.13 * s, 6), SAND, [x, y + 0.12 * s, z]);
  P.add(new THREE.CylinderGeometry(0.2 * s, 0.2 * s, 0.05 * s, 6), BRASS, [x, y + 0.675 * s, z]);
  for (const a of [0, 2.1, 4.2]) P.box(BRASS, x + Math.cos(a) * 0.17 * s, y + 0.35 * s, z + Math.sin(a) * 0.17 * s, 0.025 * s, 0.65 * s, 0.025 * s);
}
