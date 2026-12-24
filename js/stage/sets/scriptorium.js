/* 필사실: 뒤 가운데 뾰족 아치 스테인드글라스 큰 창(양옆 작은 창 둘), 창빛이 바닥에 색 조각으로 떨어짐,
   양옆 비스듬한 필사대 줄(펼친 양피지·잉크병·깃펜·촛대), 돌 타일 네모 단. 창으로 드는 색 빛 + 촛불. 움직임: 창빛 일렁임, 촛불. */
import * as THREE from "three";
import { dress, put } from "./dress.js";
import { facePanels } from "./floor-art.js";

export const T = {
  bg: 0x120f14, fog: [0x141018, 12, 28],
  floor: 0x4a4038, floorEdge: 0x2a241f, shelf: 0x3a2a22, column: 0x6a5a50,
  books: [0x7a2a3a, 0x2a4a6a, 0xb08a3e, 0x3a5a3a, 0x5a3a6a],
  amb: [0x3a3450, 1.0], key: [0xffe0b8, 1.35], rim: [0x8ab0ff, 0.75],
  spark: 0xffe0a0, dust: 0xffe8c0, foot: 0xffe0b0, spot: 0xffe4c0, pool: 0.36,
  lights: [[0, 3.0, -7.8, 0xc8b0ff, 2.6, 11], [-5.0, 2.4, -4.6, 0xffa760, 2.2, 9], [5.0, 2.4, -4.6, 0xffa760, 2.2, 9]], flicker: true,
};
const ST = 0x5a5048, ST_L = 0x7a6e62, LEAD = 0x1e1a20, PARCH = 0xe8dcbc;
const JEWEL = [0xc0303a, 0x2a5ab0, 0xd8a030, 0x3a8a4a, 0x7a3aa0, 0x30a0b0];

export function build(g, K) {
  const { P, G, R } = K;
  K.dais("square");

  /* ---- 뒷벽 + 뾰족 아치 스테인드글라스(세트의 얼굴) ---- */
  P.box(0x3a322c, 0, 4.6, -9.3, 20, 9.6, 0.3);
  for (let y = 0.5; y < 9.4; y += 0.7) P.box(0x2a241f, 0, y, -9.14, 20, 0.04, 0.04);
  /* 창 셋: 색유리 그림(floor-art.js) + 돌 창틀(모델 tracery, 안쪽 폭 1·높이 1.9 를 늘림) */
  const list = [], pointed = (w, h) => { const s = new THREE.Shape(), k = w / 2, sp = h * 0.553; s.moveTo(-k, 0); s.lineTo(k, 0); s.lineTo(k, sp); s.quadraticCurveTo(k, h * 0.8, 0, h); s.quadraticCurveTo(-k, h * 0.8, -k, sp); s.closePath(); return new THREE.ShapeGeometry(s, 8); };
  facePanels(g, "glass", [[pointed(2.5, 4.0), [0.25, 0, 0.75, 1], 0, 0.75, -9.05], [pointed(1.25, 3.4), [0, 0, 0.25, 1], -3.4, 0.9, -9.05], [pointed(1.25, 3.4), [0.75, 0, 1, 1], 3.4, 0.9, -9.05]], 0.95);
  for (const [x, y, w, h] of [[0, 0.75, 2.5, 4.0], [-3.4, 0.9, 1.25, 3.4], [3.4, 0.9, 1.25, 3.4]]) list.push(["tracery", put(K, x, -8.98, 0, [w, h / 1.916, 1.3], y + 0.22)]);
  /* 창빛이 바닥에 떨어진 색 조각(일렁임) */
  const pool = K.parts(); for (let i = 0; i < 14; i++) pool.box(JEWEL[i % JEWEL.length], -1.2 + (i % 4) * 0.6 + (R() - 0.5) * 0.2, 0.02, -4.6 + Math.floor(i / 4) * 0.7, 0.5, 0.005, 0.55);
  const poolMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const lightPatch = pool.mesh(poolMat, "windowLight"); lightPatch.renderOrder = 1; g.add(lightPatch);

  /* ---- 양옆 필사대 줄(비스듬한 상판 + 양피지 + 잉크병 + 깃펜 + 촛대 + 의자) ---- */
  const desk = (x, z, ry) => { list.push(["scribe", put(K, x, z, ry, 1.12)]); sh.push([x, z, 1.9, 1.4, ry]); const c = Math.cos(ry), q = Math.sin(ry); lamps.push([x - 0.56 * c - 0.5 * q, 1.75, z + 0.56 * q - 0.5 * c, 0xff9a4a, 0.8]); }, sh = [], lamps = [];
  for (const s of [-1, 1]) { desk(s * 6.4, -2.6, -s * 0.9); desk(s * 5.3, -4.7, -s * 0.6); desk(s * 3.0, -5.7, -s * 0.3); }
  /* 양옆 책장·기둥 */
  for (const a of [-0.9, -0.72, 0.72, 0.9]) K.shelf(new THREE.Matrix4().makeRotationY(-a).setPosition(Math.sin(a) * 10.2, 0, -Math.cos(a) * 10.2 + 1.4), { h: 4.8, rows: 4, deco: true });
  for (const x of [-5.0, -1.95, 1.95, 5.0]) K.column(x, -8.75, 5.8, 0.24, ST);
  /* 바닥: 두루마리 바구니 */
  P.add(new THREE.CylinderGeometry(0.4, 0.32, 0.5, 8), 0x8a6a40, [-6.6, 0.25 - 0.22, -1.4]); for (let i = 0; i < 6; i++) P.add(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 6), PARCH, [-6.6 + (R() - 0.5) * 0.4, 0.5, -1.4 + (R() - 0.5) * 0.4], [(R() - 0.5) * 0.5, 0, (R() - 0.5) * 0.5]);


  /* KayKit 소품(CC0, kaykit.js) */
  K.kk("D:table_small_decorated_A", -1.8, -6.6, { h: 1.2, ry: 0.2 }).kk("D:candle_lit", 1.8, -6.6, { h: 0.9 })
   .kk("F:cabinet_medium", 6.6, -6.2, { h: 0.9, ry: -0.5 }).kk("F:book_set", 6.6, -6.2, { h: 0.35, y: 0.9, ry: -0.5 })
   .kk("D:candle_thin_lit", -6.4, -6.0, { h: 0.9 }).kk("D:bottle_A_labeled_brown", -6.0, -5.8, { h: 0.35 });
  /* 조각 모델 + 바닥(dress.js) */
  for (const x of [-1.95, 1.95]) { list.push(["chandelier", put(K, x * 2.1, -6.6, 0.3, 1.1, 5.35)]); lamps.push([x * 2.1, 4.1, -6.5, 0xff9a4a, 1.6]); }
  list.push(["bookpile", put(K, -1.6, -5.4, 0.4)], ["papers", put(K, 1.6, -4.9, 0.4)], ["globe", put(K, 6.9, -4.3, 0.4, 0.95)], ["cart", put(K, -6.9, -4.3, 0.9)], ["ladder", put(K, -6.75, -5.9, 0.72)]);
  sh.push([-1.6, -5.4, 1.2, 0.9, 0.4], [6.9, -4.3, 1.1, 1.1], [-6.9, -4.3, 1.8, 1.1, 0.9]);
  dress(g, K, "scriptorium", { list, lamps, shadows: sh, tint: { S: 0x8a7e70, W: 0x64442e }, pools: [[0, -4.6, 3.0, 4.6, 0, [0.10, 0.07, 0.13]], [-3.2, -5.0, 1.6, 3.4, 0, [0.06, 0.05, 0.10]], [3.2, -5.0, 1.6, 3.4, 0, [0.06, 0.05, 0.10]]] });

  return {
    propSlots: [[-3.2, -4.2], [3.2, -4.2], [-6.5, 0.4], [6.5, 0.4], [-1.8, -7.0], [1.8, -7.0]],
    update(now) { const t = now / 1000; poolMat.opacity = 0.18 + 0.06 * Math.sin(t * 0.9) + 0.03 * Math.sin(t * 2.3); lightPatch.position.x = Math.sin(t * 0.4) * 0.08; },
  };
}
