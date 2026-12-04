/* 온실 서고: 철골 유리 벽(격자 창) 너머 낮빛, 가운데 둥근 머리 유리문과 장미창, 덩굴이 감긴 낮은 책장과 화분,
   위에 매달린 화분(세로 화면), 바둑판 타일 단. 밝은 낮빛·초록. 움직임: 잎 흔들림. */
import * as THREE from "three";

export const T = {
  bg: 0x0f1a14, fog: [0x16241c, 12, 30],
  floor: 0x4a4a3c, floorEdge: 0x2e3428, shelf: 0x4a3a28, column: 0x2f4a3a,
  books: [0x3a6a4a, 0xc8b070, 0x7a4a2e, 0x4a5a7a, 0x9a5a4a],
  amb: [0x5a7a62, 1.05], key: [0xfff2d0, 1.45], rim: [0xa8f0c0, 0.7],
  spark: 0xf0ffb0, dust: 0xf8f0a0, foot: 0xfff4d0, spot: 0xfff0c0, pool: 0.26,
  lights: [[-4.6, 3.0, -7.0, 0xeaffd8, 1.0, 10], [4.6, 3.0, -7.0, 0xeaffd8, 1.0, 10], [0, 4.2, -3.0, 0xfff0c8, 0.8, 12]], flicker: false,
};
const IRON = 0x24382c, GLASS = 0x7aa890, GLASS2 = 0x92bca6, LEAF = 0x3e7a3a, LEAF2 = 0x5a9a44, LEAF3 = 0x2e5a30, POT = 0xa0583a, TILE = 0x6e6a58, TILE2 = 0x38382e;

export function build(g, K) {
  const { P, G, R } = K;
  K.dais("oct");
  /* 바둑판 타일 */
  for (let x = -6.6; x <= 6.6; x += 1.1) for (let z = -6.6; z <= 6.6; z += 1.1) if (x * x + z * z < 44 && ((Math.round(x / 1.1) + Math.round(z / 1.1)) & 1)) P.box(TILE2, x, 0.004, z, 1.08, 0.006, 1.08);

  /* ---- 뒤 유리 벽: 격자 창 + 가운데 둥근 머리 유리문 + 장미창(세트의 얼굴) ---- */
  const WZ = -9.2;
  for (let x = -9; x <= 9.01; x += 1.5) { if (Math.abs(x) < 1.6) continue; G.box((Math.round(x / 1.5) & 1) ? GLASS : GLASS2, x, 4.6, WZ - 0.05, 1.5, 9.2, 0.04); }
  for (let x = -9.75; x <= 9.8; x += 1.5) P.box(IRON, x, 4.6, WZ, 0.1, 9.2, 0.12);
  for (let y = 0.15; y <= 9.2; y += 1.15) P.box(IRON, 0, y, WZ, 19.5, 0.08, 0.1);
  P.box(0x3a3a30, 0, 0.35, WZ + 0.1, 19.5, 0.7, 0.3);   /* 아래 돌 턱 */
  G.box(GLASS2, 0, 1.9, WZ - 0.04, 3.2, 3.8, 0.04); G.add(new THREE.CircleGeometry(1.6, 20, 0, Math.PI), GLASS2, [0, 3.8, WZ - 0.04]);
  K.arch(0, WZ + 0.05, 3.2, 3.8, 0.22, IRON);
  P.box(IRON, 0, 1.9, WZ + 0.05, 0.08, 3.8, 0.1); for (const y of [1.0, 2.0, 3.0]) P.box(IRON, 0, y, WZ + 0.05, 3.2, 0.06, 0.1);
  const rose = new THREE.TorusGeometry(0.8, 0.07, 3, 24); P.add(rose, IRON, [0, 3.95, WZ + 0.08]);
  for (let i = 0; i < 8; i++) P.box(IRON, 0, 3.95, WZ + 0.08, 0.05, 1.6, 0.05, [0, 0, i / 8 * Math.PI]);
  G.add(new THREE.CircleGeometry(0.2, 10), K.accent.getHex(), [0, 3.95, WZ + 0.1]);
  /* 유리 벽을 타고 오르는 덩굴 */
  const vine = (x0, h, s) => { let x = x0; for (let y = 0.4; y < h; y += 0.32) { x += (R() - 0.5) * 0.25; P.add(new THREE.IcosahedronGeometry(0.16 + R() * 0.1, 0), [LEAF, LEAF2, LEAF3][Math.floor(R() * 3)], [x + Math.sin(y * 2) * 0.2 * s, y, WZ + 0.18], [R(), R(), R()]); } };
  vine(-1.9, 5.6, 1); vine(1.9, 5.2, -1); vine(-6.2, 4.2, 1); vine(6.4, 4.8, -1);

  /* ---- 양옆: 낮은 책장 + 위에 화분, 앞을 감는 덩굴 ---- */
  for (const a of [-0.88, -0.66, -0.44, 0.44, 0.66, 0.88]) { const m = new THREE.Matrix4().makeRotationY(-a).setPosition(Math.sin(a) * 9.8, 0, -Math.cos(a) * 9.8 + 1.4);
    K.shelf(m, { h: 2.6, rows: 2, d: 0.5, frame: 0x3a2c1e, trim: 0x5e4630 });
    for (const dx of [-0.6, 0.5]) { const v = new THREE.Vector3(dx, 2.86, 0).applyMatrix4(m); potPlant(P, R, v.x, v.y, v.z, 0.8 + R() * 0.4); }
    for (let i = 0; i < 9; i++) { const v = new THREE.Vector3(-0.95 + i * 0.24, 2.2 - Math.sin(i / 8 * Math.PI) * 0.9, 0.3).applyMatrix4(m); P.add(new THREE.IcosahedronGeometry(0.12, 0), LEAF2, [v.x, v.y, v.z], [R(), R(), R()]); } }
  /* 큰 화분 나무(양옆 뒤) */
  const sway = [];
  for (const [x, z, s] of [[-5.9, -4.6, 1.5], [6.0, -4.3, 1.3]]) { P.add(new THREE.CylinderGeometry(0.5 * s, 0.38 * s, 0.7 * s, 8), POT, [x, 0.35 * s - 0.22, z]);
    P.add(new THREE.CylinderGeometry(0.06 * s, 0.09 * s, 1.6 * s, 5), 0x5a4030, [x, 1.0 * s, z]);
    const grp = new THREE.Group(); grp.position.set(x, 1.7 * s, z); const p = K.parts();
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; p.add(new THREE.ConeGeometry(0.22 * s, 0.9 * s, 4), [LEAF, LEAF2][i % 2], [Math.cos(a) * 0.35 * s, 0.1 * s, Math.sin(a) * 0.35 * s], [Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1]); }
    p.add(new THREE.IcosahedronGeometry(0.35 * s, 0), LEAF3, [0, 0.35 * s, 0]); grp.add(p.mesh(K.solid())); g.add(grp); sway.push(grp); }
  /* 매달린 화분(가운데 위) */
  for (const [x, z] of [[-2.6, -5.4], [2.7, -5.0], [0, -6.6]]) { P.box(0x6a6a5a, x, 6.0, z, 0.02, 1.6, 0.02); P.add(new THREE.SphereGeometry(0.3, 8, 4, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), POT, [x, 5.2, z]);
    for (let i = 0; i < 6; i++) P.add(new THREE.IcosahedronGeometry(0.12, 0), LEAF2, [x + (R() - 0.5) * 0.4, 5.0 - i * 0.18, z + (R() - 0.5) * 0.4]); }
  /* 물뿌리개·흙 자루 */
  P.add(new THREE.CylinderGeometry(0.18, 0.2, 0.34, 8), 0x6a8a90, [-4.4, 0.17, -5.4]); P.box(0x6a8a90, -4.1, 0.28, -5.4, 0.4, 0.05, 0.05, [0, 0, 0.5]);
  P.box(0x8a7050, 4.5, 0.22, -5.7, 0.5, 0.44, 0.35, [0, 0.4, 0]);


  /* KayKit 소품(CC0, kaykit.js) */
  K.kk("M:tree_single_A", -6.8, -5.0, { h: 2.8 }).kk("M:trees_A_small", 6.9, -4.7, { h: 2.2 })
   .kk("F:cactus_medium_A", -4.6, -6.2, { h: 0.9 }).kk("F:cactus_small_A", 4.3, -6.3, { h: 0.6 })
   .kk("R:jar_A_large", -5.7, -3.9, { h: 0.8 }).kk("R:jar_C_medium", 5.7, -3.7, { h: 0.6 })
   .kk("M:bucket_water", -3.2, -5.9, { h: 0.4 }).kk("M:sack", 5.1, -5.7, { h: 0.6, ry: 0.6 })
   .kk("R:crate_lettuce", -6.7, 1.9, { h: 0.7, ry: 0.4 }).kk("M:waterplant_A", 2.2, -6.4, { h: 0.4 });
  return {
    propSlots: [[-4.4, -2.4], [4.4, -2.4], [-3.0, -5.4], [3.0, -5.4], [-6.0, 0.8], [6.0, 0.8]],
    update(now) { sway.forEach((s, i) => { s.rotation.z = Math.sin(now / 1300 + i * 2) * 0.04; s.rotation.x = Math.sin(now / 1900 + i) * 0.03; }); },
  };
}
function potPlant(P, R, x, y, z, s) {
  P.add(new THREE.CylinderGeometry(0.17 * s, 0.13 * s, 0.26 * s, 7), POT, [x, y + 0.13 * s, z]);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + R(); P.add(new THREE.ConeGeometry(0.08 * s, 0.45 * s, 4), [LEAF, LEAF2][i % 2], [x + Math.cos(a) * 0.08 * s, y + 0.45 * s, z + Math.sin(a) * 0.08 * s], [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]); }
}
