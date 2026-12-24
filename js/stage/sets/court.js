/* 법정 서고: 뒤 가운데 높은 판사석(단 위 책상 + 높은 등받이 의자 셋), 그 뒤 벽 한가운데 저울 문양 원판,
   앞에 낮은 난간(가운데 문), 양옆 배심석, 벽에 박힌 책장과 걸린 깃발. 진홍 카펫·놋쇠·짙은 나무, 따뜻한 등불.
   움직임: 원판 문양이 은은히 맥동, 판사석 촛대 깜박임. */
import * as THREE from "three";
import { dress, put } from "./dress.js";

export const T = {
  bg: 0x130b0a, fog: [0x130b0a, 13, 30],
  floor: 0x3e2a1e, floorEdge: 0x22150e, shelf: 0x3a2216, column: 0x6b4a33,
  books: [0x7a1a24, 0x3a2a4a, 0xb08a3e, 0x2e4a3a, 0x5a2a1e],
  amb: [0x4a3a40, 0.75], key: [0xffd6a8, 2.0], rim: [0xd4705a, 0.6],
  spark: 0xffd28a, dust: 0xffc98a, foot: 0xffd9a0, spot: 0xffd2a0, pool: 0.42,
  lights: [[-2.3, 2.9, -6.4, 0xffa760, 2.6, 10], [2.3, 2.9, -6.4, 0xffa760, 2.6, 10], [0, 4.6, -2.5, 0xffc890, 0.9, 12]], flicker: true,
};
const WOOD = 0x4a2c1c, WOOD_L = 0x6b4430, WOOD_D = 0x2a180f, BRASS = 0xb08a3e, RED = 0x7a1a24, RED_D = 0x5e1620, CANDLE = 0xe8dcc0, FLAME = 0xffc070;

export function build(g, K) {
  const { P, G, W, M, C } = K;
  K.dais("square", { ground: 0x1a100b, mat: "W" });
  /* ---- 뒷벽: 나무 판벽(위까지) + 판 테두리 ---- */
  W.box(WOOD_D, 0, 4.5, -9.0, 18, 9.4, 0.3);
  for (let x = -7.5; x <= 7.6; x += 2.5) for (const [y, h] of [[1.1, 1.6], [6.6, 3.2]]) { if (Math.abs(x) < 3 && y < 3) continue; W.box(WOOD, x, y, -8.82, 2.1, h, 0.08); W.box(WOOD_L, x, y + h / 2 + 0.04, -8.78, 2.2, 0.06, 0.1); }
  W.box(WOOD_L, 0, 5.05, -8.75, 18, 0.18, 0.24);   /* 벽 가로 몰딩 */
  /* 벽에 박힌 책장(양쪽 둘씩) */
  for (const x of [-6.3, -4.1, 4.1, 6.3]) K.shelf(new THREE.Matrix4().makeTranslation(x, 0, -8.55), { w: 2.0, h: 4.6, rows: 4, d: 0.45, deco: true });

  /* ---- 판사석: 계단 단 + 패널 붙은 긴 책상 + 높은 등받이 의자 셋 ---- */
  W.box(WOOD_D, 0, 0.02, -6.9, 7.2, 0.5, 2.6); W.box(WOOD, 0, 0.32, -6.9, 7.0, 0.12, 2.5);
  W.box(WOOD, 0, 1.0, -6.0, 6.2, 1.5, 0.5); W.box(WOOD_L, 0, 1.8, -5.95, 6.6, 0.12, 0.75);
  for (let i = -2; i <= 2; i++) { W.box(WOOD_L, i * 1.2, 1.0, -5.73, 0.95, 1.05, 0.05); W.box(WOOD_D, i * 1.2, 1.0, -5.7, 0.75, 0.85, 0.04); }
  /* 판사석 위: 촛대 둘, 펼친 큰 책(의자·의사봉은 모델) */
  for (const s of [-1, 1]) { const x = s * 2.3;
    M.add(new THREE.CylinderGeometry(0.18, 0.22, 0.08, 6), BRASS, [x, 1.9, -6.0]); M.box(BRASS, x, 2.2, -6.0, 0.05, 0.6, 0.05); M.box(BRASS, x, 2.48, -6.0, 0.6, 0.04, 0.04);
    for (const dx of [-0.28, 0, 0.28]) { P.add(new THREE.CylinderGeometry(0.045, 0.05, 0.3, 6), CANDLE, [x + dx, 2.66, -6.0]); G.add(new THREE.ConeGeometry(0.035, 0.1, 5), FLAME, [x + dx, 2.87, -6.0]); } }
  P.box(0xefe6cf, -0.25, 1.9, -5.9, 0.5, 0.04, 0.6, [0, 0, 0.08]); P.box(0xefe6cf, 0.25, 1.9, -5.9, 0.5, 0.04, 0.6, [0, 0, -0.08]); C.box(RED, 0, 1.88, -5.9, 1.05, 0.03, 0.66);

  /* ---- 벽 한가운데 저울 원판(세트의 얼굴) ---- */
  const disc = new THREE.CylinderGeometry(0.98, 0.98, 0.12, 24); W.add(disc, WOOD_D, [0, 3.25, -8.7], [Math.PI / 2, 0, 0]);
  const rim = new THREE.TorusGeometry(0.98, 0.07, 4, 24); M.add(rim, BRASS, [0, 3.25, -8.62]);
  const emb = K.parts();   /* 저울 문양(맥동하는 빛) */
  emb.box(0xffffff, 0, 3.25, -8.58, 0.05, 1.1, 0.03); emb.box(0xffffff, 0, 3.68, -8.58, 1.2, 0.05, 0.03);
  for (const s of [-1, 1]) { emb.box(0xffffff, s * 0.53, 3.48, -8.58, 0.02, 0.42, 0.02); emb.add(new THREE.CylinderGeometry(0.22, 0.1, 0.08, 8), 0xffffff, [s * 0.53, 3.24, -8.58], [Math.PI / 2, 0, 0], [1, 1, 0.25]); }
  emb.add(new THREE.OctahedronGeometry(0.09, 0), 0xffffff, [0, 3.8, -8.58]); emb.box(0xffffff, 0, 2.74, -8.58, 0.5, 0.07, 0.03);
  const embMat = new THREE.MeshBasicMaterial({ color: K.accent.clone(), toneMapped: false }), embMesh = emb.mesh(embMat, "emblem"); g.add(embMesh);
  /* 원판 양옆 깃발(포인트 색) */
  for (const s of [-1, 1]) { const x = s * 2.15;
    M.box(BRASS, x, 4.8, -8.65, 1.05, 0.05, 0.05); C.box(K.accent.clone().multiplyScalar(0.55).getHex(), x, 3.8, -8.68, 0.9, 1.9, 0.03);
    C.add(new THREE.ConeGeometry(0.45, 0.45, 3), K.accent.clone().multiplyScalar(0.55).getHex(), [x, 2.75, -8.68], [0, 0, Math.PI], [1, 1, 0.07]);
    M.box(BRASS, x, 3.8, -8.64, 0.16, 0.16, 0.03, [0, 0, Math.PI / 4]); }

  /* ---- 난간(바): 판사석 앞, 가운데는 문 ---- */
  const rail = (x0, x1, z) => { W.box(WOOD_L, (x0 + x1) / 2, 0.95, z, x1 - x0, 0.1, 0.16); W.box(WOOD, (x0 + x1) / 2, 0.08, z, x1 - x0, 0.12, 0.2);
    for (let x = x0 + 0.1; x <= x1 - 0.05; x += 0.32) W.add(new THREE.CylinderGeometry(0.04, 0.055, 0.8, 6), WOOD_L, [x, 0.5, z]); };
  rail(-6.4, -1.3, -4.7); rail(1.3, 6.4, -4.7);
  for (const s of [-1, 1]) { W.box(WOOD_L, s * 1.3, 0.6, -4.7, 0.24, 1.2, 0.24); M.add(new THREE.SphereGeometry(0.14, 6, 4), BRASS, [s * 1.3, 1.3, -4.7]); }
  /* ---- 양옆 배심석(비스듬한 칸막이 상자 + 등받이 의자) ---- */
  for (const s of [-1, 1]) { const ry = s * 0.55, cx = s * 6.9, cz = -2.6, m = (x, y, z, w, h, d, c) => { const ca = Math.cos(ry), sa = Math.sin(ry); (c === RED_D ? C : W).box(c, cx + x * ca + z * sa, y, cz - x * sa + z * ca, w, h, d, [0, ry, 0]); };
    m(0, 0.55, 0.9, 2.6, 1.1, 0.15, WOOD); m(0, 1.12, 0.9, 2.8, 0.08, 0.3, WOOD_L); m(-1.3, 0.55, 0, 0.15, 1.1, 1.9, WOOD); m(1.3, 0.55, 0, 0.15, 1.1, 1.9, WOOD);
    for (const x of [-0.7, 0.1, 0.9]) { m(x, 0.5, -0.2, 0.55, 0.12, 0.5, RED_D); m(x, 0.95, -0.42, 0.55, 0.9, 0.08, RED_D); } }
  /* ---- 기둥 넷(판벽 앞) ---- */
  for (const x of [-7.6, -5.2, 5.2, 7.6]) K.column(x, -7.9, 5.6, 0.26, 0x5a3a26, "W");
  /* 옆 책장(바깥으로 갈수록 앞으로) */
  K.shelfArc(10.2, 1.4, [-0.9, -0.72, 0.72, 0.9], { h: 4.8, deco: true });

  /* ---- KayKit 소품(CC0): 판사석 위 탁상등·액자, 벽 앞 장식장·금 상자, 난간 앞 초 ---- */
  K.kk("F:lamp_table", -1.3, -5.95, { h: 0.6, y: 1.86 }).kk("F:lamp_table", 1.6, -5.95, { h: 0.6, y: 1.86 })
   .kk("F:cabinet_medium_decorated", 6.7, -3.9, { h: 1.25, ry: -0.6 }).kk("D:candle_triple", 6.65, -3.85, { h: 0.55, y: 1.25, ry: -0.6 })
   .kk("D:chest_gold", -6.6, -3.9, { h: 0.8, ry: 0.6 });

  /* ---- 조각 모델 + 바닥(dress.js) ---- */
  const list = [["judgechair", put(K, 0, -7.45, 0, [1.15, 1.15, 1.15], 0.6)], ["judgechair", put(K, -1.7, -7.5, 0, 0.98, 0.6)], ["judgechair", put(K, 1.7, -7.5, 0, 0.98, 0.6)], ["gavel", put(K, 0.95, -5.85, -0.5, 1.2, 2.08)], ["papers", put(K, -0.95, -5.9, 0.2, 0.7, 2.09)],
    ["justice", put(K, -3.85, -7.35, 0.25, 1.22)], ["justice", put(K, 3.85, -7.35, -0.25, [-1.22, 1.22, 1.22])], ["globe", put(K, 5.4, -6.7, 0.4, 0.95)], ["ladder", put(K, -6.35, -7.75)], ["openbook", put(K, -5.9, -5.1, 0.6)], ["papers", put(K, 2.5, -4.0, 0.5)]];
  const lamps = [[-2.3, 2.95, -5.8, 0xff9a4a, 1], [2.3, 2.95, -5.8, 0xff9a4a, 1], [-1.3, 2.25, -5.75, 0xffc080, 0.7], [1.6, 2.25, -5.75, 0xffc080, 0.7]];
  for (const s of [-1, 1]) for (const x of [5.2, 7.6]) { list.push(["sconce", put(K, s * x, -7.6, 0, 1.2, 2.75)], ["capital", put(K, s * x, -7.9, 0, 0.9, 5.2)]); lamps.push([s * x, 3.0, -7.2, 0xff9a4a, 1]); }
  dress(g, K, "court", { list, lamps, tint: { S: 0xb8ad9c, W: 0x5e3a26 }, shadows: [[0, -5.4, 7.4, 1.6, 0, 0.9], [-6.9, -2.6, 3.4, 2.8, -0.55], [6.9, -2.6, 3.4, 2.8, 0.55], [-3.8, -4.6, 5.4, 0.8, 0, 0.6], [3.8, -4.6, 5.4, 0.8, 0, 0.6], [5.4, -6.7, 1.1, 1.1, 0]],
    pools: [[0, -3.9, 5, 3.4, 0, [0.13, 0.07, 0.03]]] });

  return {
    propSlots: [[-4.9, -3.6], [4.9, -3.6], [-3.2, -5.2], [3.2, -5.2], [-6.2, 1.2], [6.2, 1.2]],
    update(now) { const k = 0.75 + 0.25 * Math.sin(now / 900); embMat.color.copy(K.accent).multiplyScalar(0.55 + 0.6 * k); },
  };
}
