/* 온실 서고: 철골 유리 벽(격자 창) 너머 낮빛, 가운데 둥근 머리 유리문과 장미창, 덩굴이 감긴 낮은 책장과 화분,
   위에 매달린 화분(세로 화면), 바둑판 타일 단. 밝은 낮빛·초록. 움직임: 잎 흔들림. */
import * as THREE from "three";
import { dress, put } from "./dress.js";
import { facePanels } from "./floor-art.js";
import { attachModels } from "./set-models.js";

export const T = {
  bg: 0x0f1a14, fog: [0x16241c, 12, 30],
  floor: 0x4a4a3c, floorEdge: 0x2e3428, shelf: 0x4a3a28, column: 0x2f4a3a,
  books: [0x3a6a4a, 0xc8b070, 0x7a4a2e, 0x4a5a7a, 0x9a5a4a],
  amb: [0x5a7a62, 1.05], key: [0xfff2d0, 1.45], rim: [0xa8f0c0, 0.7],
  spark: 0xf0ffb0, dust: 0xf8f0a0, foot: 0xfff4d0, spot: 0xfff0c0, pool: 0.26,
  lights: [[-4.6, 3.0, -7.0, 0xf4ffd8, 1.9, 11], [4.6, 3.0, -7.0, 0xf4ffd8, 1.9, 11], [0, 4.2, -3.0, 0xfff0c8, 0.8, 12]], flicker: false,
};
const IRON = 0x24382c, LEAF = 0x3e7a3a, LEAF2 = 0x5a9a44, LEAF3 = 0x2e5a30, POT = 0xa0583a;

export function build(g, K) {
  const { P, G, R } = K;
  K.dais("oct");

  /* ---- 뒤 유리 벽: 격자 창 + 가운데 둥근 머리 유리문 + 장미창(세트의 얼굴) ---- */
  const WZ = -9.2;
  facePanels(g, "garden", [[new THREE.PlaneGeometry(19.5, 9.2), [0, 0, 1, 1.0], 0, 3.6, WZ - 0.05]], 0.86);
  for (let x = -9.75; x <= 9.8; x += 1.5) P.box(IRON, x, 4.6, WZ, 0.1, 9.2, 0.12);
  for (let y = 0.15; y <= 9.2; y += 1.15) P.box(IRON, 0, y, WZ, 19.5, 0.08, 0.1);
  P.box(0x3a3a30, 0, 0.35, WZ + 0.1, 19.5, 0.7, 0.3);   /* 아래 돌 턱 */
  K.arch(0, WZ + 0.05, 3.2, 3.8, 0.22, IRON);
  P.box(IRON, 0, 1.9, WZ + 0.05, 0.08, 3.8, 0.1); for (const y of [1.0, 2.0, 3.0]) P.box(IRON, 0, y, WZ + 0.05, 3.2, 0.06, 0.1);
  const rose = new THREE.TorusGeometry(0.8, 0.07, 3, 24); P.add(rose, IRON, [0, 3.95, WZ + 0.08]);
  for (let i = 0; i < 8; i++) P.box(IRON, 0, 3.95, WZ + 0.08, 0.05, 1.6, 0.05, [0, 0, i / 8 * Math.PI]);
  G.add(new THREE.CircleGeometry(0.2, 10), K.accent.getHex(), [0, 3.95, WZ + 0.1]);
  /* 유리 벽을 타고 오르는 덩굴 */
  const vine = (x0, h, s) => { let x = x0; for (let y = 0.4; y < h; y += 0.32) { x += (R() - 0.5) * 0.25; P.add(new THREE.IcosahedronGeometry(0.16 + R() * 0.1, 0), [LEAF, LEAF2, LEAF3][Math.floor(R() * 3)], [x + Math.sin(y * 2) * 0.2 * s, y, WZ + 0.18], [R(), R(), R()]); } };
  vine(-1.9, 5.6, 1); vine(1.9, 5.2, -1); vine(-6.2, 4.2, 1); vine(6.4, 4.8, -1);

  const list = [];
  /* ---- 양옆: 낮은 책장 + 위에 화분, 앞을 감는 덩굴 ---- */
  for (const a of [-0.88, -0.66, -0.44, 0.44, 0.66, 0.88]) { const m = new THREE.Matrix4().makeRotationY(-a).setPosition(Math.sin(a) * 9.8, 0, -Math.cos(a) * 9.8 + 1.4);
    K.shelf(m, { h: 2.6, rows: 2, d: 0.5, frame: 0x3a2c1e, trim: 0x6e5236, deco: true });
    for (const dx of [-0.6, 0.5]) { const v = new THREE.Vector3(dx, 2.86, 0).applyMatrix4(m); if (dx < 0) list.push(["monstera", put(K, v.x, v.z, R() * 6, 0.85, v.y + 0.18)]); else potPlant(P, R, v.x, v.y, v.z, 0.8 + R() * 0.4); }
    for (let i = 0; i < 9; i++) { const v = new THREE.Vector3(-0.95 + i * 0.24, 2.2 - Math.sin(i / 8 * Math.PI) * 0.9, 0.3).applyMatrix4(m); P.add(new THREE.IcosahedronGeometry(0.12, 0), LEAF2, [v.x, v.y, v.z], [R(), R(), R()]); } }
  /* 물뿌리개·흙 자루 */
  P.add(new THREE.CylinderGeometry(0.18, 0.2, 0.34, 8), 0x6a8a90, [-4.4, 0.17, -5.4]); P.box(0x6a8a90, -4.1, 0.28, -5.4, 0.4, 0.05, 0.05, [0, 0, 0.5]);
  P.box(0x8a7050, 4.5, 0.22, -5.7, 0.5, 0.44, 0.35, [0, 0.4, 0]);


  /* KayKit 소품(CC0, kaykit.js) */
  K.kk("F:cactus_medium_A", -4.6, -6.2, { h: 0.9 }).kk("F:cactus_small_A", 4.3, -6.3, { h: 0.6 })
   .kk("R:jar_A_large", -5.7, -3.9, { h: 0.8 }).kk("R:jar_C_medium", 5.7, -3.7, { h: 0.6 })
   .kk("M:bucket_water", -3.2, -5.9, { h: 0.4 }).kk("M:sack", 5.1, -5.7, { h: 0.6, ry: 0.6 })
   .kk("R:crate_lettuce", -6.7, 1.9, { h: 0.7, ry: 0.4 }).kk("M:waterplant_A", 2.2, -6.4, { h: 0.4 });
  /* 조각 모델 + 바닥(dress.js). 매달린 화분은 묶음 둘로 흔들린다 */
  const ferns = [[-2.7, -5.8], [2.7, -5.6]].map(([x, z]) => { const q = new THREE.Group(); q.position.set(x, 4.75, z); g.add(q); K.waits.push(attachModels(q, K, [["fern", new THREE.Matrix4().makeScale(1.25, 1.25, 1.25)]], { from: ["floors"], name: "fern" })); P.box(0x6a6a5a, x, 6.0, z, 0.02, 2.5, 0.02); return q; });
  list.push(["fountain", put(K, 0, -6.1, 0, 1.12)], ["palm", put(K, -5.7, -4.7, 0, 1.3)], ["palm", put(K, 5.9, -4.6, 2, 1.2)], ["palm", put(K, -7.4, -3.0, 4, 1.05)], ["palm", put(K, 7.6, -3.1, 1, 1.0)], ["roses", put(K, -2.6, -7.2, 0, 1.15)], ["roses", put(K, 2.6, -7.2, 3.14, 1.15)], ["monstera", put(K, 4.0, -5.7, 0, 1.3)], ["monstera", put(K, -4.0, -5.8, 2, 1.2)], ["openbook", put(K, -2.4, -4.8, 0.5)], ["tea", put(K, -1.95, -4.65)]);
  dress(g, K, "greenhouse", { list, tint: { S: 0xb4b094, W: 0x6e5236 }, shadows: [[0, -6.1, 3.0, 3.0], [-5.7, -4.7, 1.8, 1.8], [5.9, -4.6, 1.7, 1.7], [-7.4, -3.0, 1.5, 1.5], [7.6, -3.1, 1.5, 1.5], [-2.6, -7.2, 2.2, 1.0], [2.6, -7.2, 2.2, 1.0], [4.0, -5.7, 1.2, 1.2], [-4.0, -5.8, 1.2, 1.2]],
    pools: [[-1.6, -2.4, 1.6, 6.0, 0.35, [0.10, 0.11, 0.06]], [1.4, -2.0, 1.6, 6.4, 0.35, [0.10, 0.11, 0.06]], [4.2, -2.6, 1.5, 5.4, 0.35, [0.08, 0.09, 0.05]]] });

  return {
    propSlots: [[-4.4, -2.4], [4.4, -2.4], [-3.0, -5.4], [3.0, -5.4], [-6.0, 0.8], [6.0, 0.8]],
    update(now) { ferns.forEach((s, i) => { s.rotation.z = Math.sin(now / 1500 + i * 2) * 0.045; s.rotation.x = Math.sin(now / 2100 + i) * 0.03; }); },
  };
}
function potPlant(P, R, x, y, z, s) {
  P.add(new THREE.CylinderGeometry(0.17 * s, 0.13 * s, 0.26 * s, 7), POT, [x, y + 0.13 * s, z]);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + R(); P.add(new THREE.ConeGeometry(0.08 * s, 0.45 * s, 4), [LEAF, LEAF2][i % 2], [x + Math.cos(a) * 0.08 * s, y + 0.45 * s, z + Math.sin(a) * 0.08 * s], [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]); }
}
