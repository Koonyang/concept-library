/* 필사실: 뒤 가운데 뾰족 아치 스테인드글라스 큰 창(양옆 작은 창 둘), 창빛이 바닥에 색 조각으로 떨어짐,
   양옆 비스듬한 필사대 줄(펼친 양피지·잉크병·깃펜·촛대), 돌 타일 네모 단. 창으로 드는 색 빛 + 촛불. 움직임: 창빛 일렁임, 촛불. */
import * as THREE from "three";

export const T = {
  bg: 0x120f14, fog: [0x141018, 12, 28],
  floor: 0x4a4038, floorEdge: 0x2a241f, shelf: 0x3a2a22, column: 0x6a5a50,
  books: [0x7a2a3a, 0x2a4a6a, 0xb08a3e, 0x3a5a3a, 0x5a3a6a],
  amb: [0x3a3450, 1.0], key: [0xffe0b8, 1.35], rim: [0x8ab0ff, 0.75],
  spark: 0xffe0a0, dust: 0xffe8c0, foot: 0xffe0b0, spot: 0xffe4c0, pool: 0.36,
  lights: [[0, 3.0, -7.8, 0xc0a0ff, 1.4, 10], [-5.0, 1.9, -3.8, 0xffa760, 1.0, 6], [5.0, 1.9, -3.8, 0xffa760, 1.0, 6]], flicker: true,
};
const ST = 0x5a5048, ST_L = 0x7a6e62, LEAD = 0x1e1a20, WOOD = 0x4a3020, WOOD_L = 0x6a4630, PARCH = 0xe8dcbc, CANDLE = 0xe8dcc0, FLAME = 0xffc070;
const JEWEL = [0xc0303a, 0x2a5ab0, 0xd8a030, 0x3a8a4a, 0x7a3aa0, 0x30a0b0];

export function build(g, K) {
  const { P, G, R } = K;
  K.dais("square");
  for (let x = -6.6; x <= 6.6; x += 1.2) P.box(0x302a24, x, 0.004, 0.8, 0.04, 0.008, 12.2);
  for (let z = -5.2; z <= 6.9; z += 1.2) P.box(0x302a24, 0, 0.004, z, 13.2, 0.008, 0.04);

  /* ---- 뒷벽 + 뾰족 아치 스테인드글라스(세트의 얼굴) ---- */
  P.box(0x3a322c, 0, 4.6, -9.3, 20, 9.6, 0.3);
  for (let y = 0.5; y < 9.4; y += 0.7) P.box(0x2a241f, 0, y, -9.14, 20, 0.04, 0.04);
  const win = (cx, w, h, z, big) => { const cols = big ? 4 : 2, rows = big ? 6 : 5, cw = w / cols, ch = h / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) G.box(JEWEL[Math.floor(R() * JEWEL.length)], cx - w / 2 + cw * (c + 0.5), 0.9 + ch * (r + 0.5), z, cw - 0.02, ch - 0.02, 0.03);
    /* 뾰족 머리: 두 원호가 만나는 모양을 삼각 조각들로 */
    const top = 0.9 + h, rr = w * 0.85;
    for (let i = 0; i < 6; i++) { const y = top + i * (w * 0.75 / 6), hw = Math.sqrt(Math.max(0, rr * rr - (y - top + rr - w * 0.75) ** 2)) - (rr - w / 2);
      if (hw > 0.04) G.box(JEWEL[(i + Math.floor(cx)) % JEWEL.length], cx, y + w * 0.0625, z, hw * 2, w * 0.75 / 6 - 0.02, 0.03); }
    for (let c = 0; c <= cols; c++) P.box(LEAD, cx - w / 2 + cw * c, 0.9 + h / 2, z + 0.04, 0.05, h, 0.04);
    for (let r = 0; r <= rows; r++) P.box(LEAD, cx, 0.9 + ch * r, z + 0.04, w, 0.05, 0.04);
    for (const s of [-1, 1]) { P.box(ST_L, cx + s * (w / 2 + 0.15), 0.9 + h / 2, z + 0.05, 0.3, h + 0.2, 0.35); P.box(ST_L, cx + s * w * 0.3, top + w * 0.42, z + 0.05, 0.25, w * 0.95, 0.3, [0, 0, s * 0.62]); }
    P.box(ST_L, cx, 0.8, z + 0.1, w + 0.6, 0.2, 0.5); };
  win(0, 2.4, 2.9, -9.1, true); win(-3.4, 1.1, 2.4, -9.1, false); win(3.4, 1.1, 2.4, -9.1, false);
  G.add(new THREE.CircleGeometry(0.32, 14), K.accent.getHex(), [0, 4.55, -9.06]); const rose = new THREE.TorusGeometry(0.34, 0.05, 3, 16); P.add(rose, LEAD, [0, 4.55, -9.02]);
  /* 창빛이 바닥에 떨어진 색 조각(일렁임) */
  const pool = K.parts(); for (let i = 0; i < 14; i++) pool.box(JEWEL[i % JEWEL.length], -1.2 + (i % 4) * 0.6 + (R() - 0.5) * 0.2, 0.02, -4.6 + Math.floor(i / 4) * 0.7, 0.5, 0.005, 0.55);
  const poolMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const lightPatch = pool.mesh(poolMat, "windowLight"); lightPatch.renderOrder = 1; g.add(lightPatch);

  /* ---- 양옆 필사대 줄(비스듬한 상판 + 양피지 + 잉크병 + 깃펜 + 촛대 + 의자) ---- */
  const desk = (x, z, ry) => { const base = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z), at = (px, py, pz, rx = 0, rz = 0) => new THREE.Matrix4().multiplyMatrices(base, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz)).setPosition(px, py, pz));
    P.addM(new THREE.BoxGeometry(1.3, 0.07, 0.8), WOOD_L, at(0, 1.05, 0, 0.35)); for (const dx of [-0.55, 0.55]) P.addM(new THREE.BoxGeometry(0.08, 1.0, 0.6), WOOD, at(dx, 0.5, 0));
    P.addM(new THREE.BoxGeometry(1.2, 0.05, 0.12), WOOD_L, at(0, 0.88, 0.42));
    P.addM(new THREE.BoxGeometry(0.62, 0.01, 0.5), PARCH, at(-0.1, 1.1, 0, 0.35)); for (let i = 0; i < 5; i++) P.addM(new THREE.BoxGeometry(0.42, 0.005, 0.02), 0x3a2a20, at(-0.1, 1.12 - i * 0.03, -0.14 + i * 0.08, 0.35));
    P.addM(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 6), 0x1a1a28, at(0.45, 1.12, 0.25)); P.addM(new THREE.ConeGeometry(0.03, 0.5, 4), PARCH, at(0.47, 1.35, 0.25, 0, -0.35));
    P.addM(new THREE.BoxGeometry(0.7, 0.07, 0.5), WOOD, at(0, 0.55, 0.85)); for (const dx of [-0.3, 0.3]) P.addM(new THREE.BoxGeometry(0.06, 0.55, 0.06), WOOD, at(dx, 0.27, 0.85));
    P.addM(new THREE.CylinderGeometry(0.1, 0.12, 0.05, 6), 0xb08a3e, at(-0.55, 1.2, -0.3)); P.addM(new THREE.CylinderGeometry(0.04, 0.045, 0.28, 6), CANDLE, at(-0.55, 1.36, -0.3)); G.addM(new THREE.ConeGeometry(0.03, 0.09, 5), FLAME, at(-0.55, 1.55, -0.3)); };
  for (const s of [-1, 1]) { desk(s * 5.0, -2.9, s * 0.9); desk(s * 5.4, -4.9, s * 0.7); desk(s * 3.1, -6.2, s * 0.35); }
  /* 양옆 책장·기둥 */
  for (const a of [-0.9, -0.72, 0.72, 0.9]) K.shelf(new THREE.Matrix4().makeRotationY(-a).setPosition(Math.sin(a) * 10.2, 0, -Math.cos(a) * 10.2 + 1.4), { h: 4.8, rows: 4 });
  for (const x of [-5.0, -1.95, 1.95, 5.0]) K.column(x, -8.75, 5.8, 0.24, ST);
  /* 바닥: 두루마리 바구니 */
  P.add(new THREE.CylinderGeometry(0.4, 0.32, 0.5, 8), 0x8a6a40, [-6.6, 0.25 - 0.22, -1.4]); for (let i = 0; i < 6; i++) P.add(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 6), PARCH, [-6.6 + (R() - 0.5) * 0.4, 0.5, -1.4 + (R() - 0.5) * 0.4], [(R() - 0.5) * 0.5, 0, (R() - 0.5) * 0.5]);


  /* KayKit 소품(CC0, kaykit.js) */
  K.kk("F:chair_B_wood", -4.5, -5.0, { h: 1.1, ry: 0.5 }).kk("F:chair_B_wood", 4.5, -5.0, { h: 1.1, ry: -0.5 })
   .kk("D:table_small_decorated_A", -1.8, -6.6, { h: 1.2, ry: 0.2 }).kk("D:candle_lit", 1.8, -6.6, { h: 0.9 })
   .kk("F:cabinet_medium", 6.6, -6.2, { h: 0.9, ry: -0.5 }).kk("F:book_set", 6.6, -6.2, { h: 0.35, y: 0.9, ry: -0.5 })
   .kk("D:candle_thin_lit", -6.4, -6.0, { h: 0.9 }).kk("D:bottle_A_labeled_brown", -6.0, -5.8, { h: 0.35 });
  return {
    propSlots: [[-3.2, -4.2], [3.2, -4.2], [-6.5, 0.4], [6.5, 0.4], [-1.8, -7.0], [1.8, -7.0]],
    update(now) { const t = now / 1000; poolMat.opacity = 0.18 + 0.06 * Math.sin(t * 0.9) + 0.03 * Math.sin(t * 2.3); lightPatch.position.x = Math.sin(t * 0.4) * 0.08; },
  };
}
