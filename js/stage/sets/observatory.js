/* 천문 열람실: 뒤 한가운데 둥근 큰 창(별과 초승달), 창을 감싼 책장 벽, 왼쪽 천구의(고리가 돎), 오른쪽 삼각대 망원경,
   위에 매달린 행성 모형(세로 화면에서 보임), 별자리 선이 그려진 원판 단. 차가운 달빛 + 보랏빛. 움직임: 별 반짝임, 천구의·행성 회전. */
import * as THREE from "three";

export const T = {
  bg: 0x0d0b1c, fog: [0x110e24, 12, 28],
  floor: 0x38344f, floorEdge: 0x24203a, shelf: 0x2a2440, column: 0x6e6890,
  books: [0x5a4f9a, 0xb8a8d8, 0x3a3462, 0xddd5eb, 0x7a70b0],
  amb: [0x30285c, 0.9], key: [0xd6ccff, 1.05], rim: [0xc49fff, 0.85],
  spark: 0xc8b0ff, dust: 0xe0d6ff, foot: 0xe6dcff, spot: 0xc4bcff, pool: 0.34,
  lights: [[0, 2.7, -7.4, 0xb8a8ff, 1.3, 8], [-5.0, 2.4, -4.0, 0xc8b0ff, 0.8, 5], [6.0, 2.2, -5.2, 0x9fc8ff, 0.7, 5]], flicker: false,
};
const BRASS = 0xb09a5a, STONE = 0x4a4466, STONE_L = 0x6e6890, SKY = 0x161638, MOON = 0xf2ecd8, WOOD = 0x3a2c3a;

export function build(g, K) {
  const { P, G, R } = K;
  K.dais("round"); K.rings(0x34304c, [6.4], 0.05);
  /* 별자리 선(단 위): 점 몇 개를 잇는 빛나는 선 */
  const stars = [[-4.2, -2.6], [-2.9, -3.4], [-1.6, -2.7], [-0.6, -3.6], [1.0, -3.1], [2.2, -3.9], [3.6, -3.0], [4.6, -2.0], [-5.0, -0.8], [5.4, 0.4]];
  const ac = K.accent.clone().multiplyScalar(0.5).getHex(), link = (a, b) => { const [x0, z0] = stars[a], [x1, z1] = stars[b], L = Math.hypot(x1 - x0, z1 - z0);
    G.box(ac, (x0 + x1) / 2, 0.01, (z0 + z1) / 2, 0.03, 0.01, L, [0, Math.atan2(x1 - x0, z1 - z0), 0]); };
  [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [0, 8], [7, 9]].forEach(([a, b]) => link(a, b));
  stars.forEach(([x, z]) => G.add(new THREE.OctahedronGeometry(0.07, 0), K.accent.clone().multiplyScalar(0.9).getHex(), [x, 0.03, z]));

  /* ---- 뒷벽 + 둥근 큰 창(세트의 얼굴) ---- */
  const CY = 2.65, CZ = -9.0, RR = 2.05;
  P.box(STONE, 0, 4.6, -9.35, 20, 9.6, 0.3);
  G.add(new THREE.CircleGeometry(RR, 40), SKY, [0, CY, CZ]);
  const tw = K.parts();   /* 별(반짝임) */
  for (let i = 0; i < 46; i++) { const a = R() * Math.PI * 2, r = Math.sqrt(R()) * RR * 0.95; tw.add(new THREE.OctahedronGeometry(0.018 + R() * 0.03, 0), 0xffffff, [Math.cos(a) * r, CY + Math.sin(a) * r, CZ + 0.02]); }
  const twMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); g.add(tw.mesh(twMat, "stars"));
  G.add(new THREE.CircleGeometry(0.52, 20), MOON, [0.8, CY + 0.75, CZ + 0.03]); G.add(new THREE.CircleGeometry(0.46, 20), SKY, [1.02, CY + 0.88, CZ + 0.04]);   /* 초승달 */
  const rim = new THREE.TorusGeometry(RR, 0.14, 4, 40); P.add(rim, BRASS, [0, CY, CZ + 0.08]);
  const rim2 = new THREE.TorusGeometry(RR * 0.5, 0.035, 3, 28); P.add(rim2, BRASS, [0, CY, CZ + 0.07]);
  for (let i = 0; i < 8; i++) P.box(BRASS, 0, CY, CZ + 0.07, 0.05, RR * 2, 0.04, [0, 0, i / 8 * Math.PI]);
  const frame = new THREE.TorusGeometry(RR + 0.32, 0.22, 4, 12); P.add(frame, STONE_L, [0, CY, CZ - 0.05]);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; P.box(STONE_L, Math.cos(a) * (RR + 0.62), CY + Math.sin(a) * (RR + 0.62), CZ, 0.32, 0.22, 0.3, [0, 0, a]); }   /* 쐐기돌 */
  /* 창을 감싼 책장 벽: 창 양옆 높은 칸, 창 아래 낮은 칸 */
  for (const x of [-3.55, -5.6, 3.55, 5.6]) K.shelf(new THREE.Matrix4().makeTranslation(x, 0, -8.95), { w: 2.0, h: 5.0, rows: 4, d: 0.45, frame: 0x221c36, trim: 0x3a3258 });
  K.shelf(new THREE.Matrix4().makeTranslation(-1.1, 0, -8.95), { w: 2.1, h: 0.5, rows: 1, d: 0.45, frame: 0x221c36, trim: 0x3a3258, top: false });
  K.shelf(new THREE.Matrix4().makeTranslation(1.1, 0, -8.95), { w: 2.1, h: 0.5, rows: 1, d: 0.45, frame: 0x221c36, trim: 0x3a3258, top: false });
  K.shelfArc(10.2, 1.4, [-0.9, -0.72, 0.72, 0.9], { h: 4.8, frame: 0x221c36, trim: 0x3a3258 });

  /* ---- 천구의(왼쪽): 받침 + 축 + 고리 셋(돎) + 가운데 구 ---- */
  const AX = -5.0, AZ = -4.0;
  P.add(new THREE.CylinderGeometry(0.45, 0.6, 0.25, 8), WOOD, [AX, 0.12, AZ]); P.add(new THREE.CylinderGeometry(0.06, 0.08, 1.2, 6), BRASS, [AX, 0.85, AZ]);
  P.add(new THREE.TorusGeometry(0.95, 0.045, 3, 28), BRASS, [AX, 2.35, AZ], [0, Math.PI / 2, 0]);   /* 고정 자오환 */
  const arm = new THREE.Group(); arm.position.set(AX, 2.35, AZ); arm.rotation.z = 0.41; g.add(arm);
  const ap = K.parts(); ap.add(new THREE.TorusGeometry(0.82, 0.04, 3, 26), BRASS, [0, 0, 0], [Math.PI / 2, 0, 0]); ap.add(new THREE.TorusGeometry(0.82, 0.035, 3, 26), 0xc8b070, [0, 0, 0], [Math.PI / 2 + 0.4, 0, 0]);
  ap.add(new THREE.TorusGeometry(0.72, 0.03, 3, 24), 0xc8b070, [0, 0, 0]); ap.box(BRASS, 0, 0, 0, 0.03, 2.0, 0.03);
  arm.add(ap.mesh(K.solid()));
  G.add(new THREE.IcosahedronGeometry(0.22, 1), K.accent.getHex(), [AX, 2.35, AZ]);
  /* ---- 망원경(오른쪽): 삼각대 + 경통이 창을 향함 ---- */
  const TX = 6.3, TZ = -5.6;
  for (const a of [0, 2.1, 4.2]) P.box(WOOD, TX + Math.cos(a) * 0.35, 0.85, TZ + Math.sin(a) * 0.35, 0.07, 1.8, 0.07, [Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2]);
  P.add(new THREE.SphereGeometry(0.12, 6, 4), BRASS, [TX, 1.75, TZ]);
  const tube = new THREE.CylinderGeometry(0.14, 0.2, 2.2, 8); P.add(tube, BRASS, [TX - 0.45, 2.15, TZ - 0.6], [-0.95, 0, 0.55]);
  const eye = new THREE.CylinderGeometry(0.06, 0.06, 0.4, 6); P.add(eye, 0x6a5a3a, [TX + 0.42, 1.6, TZ + 0.45], [-0.95, 0, 0.55]);
  /* 책상: 펼친 성도(星圖) + 촛대 없이 작은 램프 */
  P.box(WOOD, 6.6, 0.75, -1.4, 1.4, 0.08, 0.8, [0, -0.5, 0]); for (const [dx, dz] of [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]]) P.box(WOOD, 6.6 + dx * 0.88 + dz * 0.48, 0.37, -1.4 - dx * 0.48 + dz * 0.88, 0.07, 0.75, 0.07);
  P.box(0x2a2a58, 6.6, 0.8, -1.4, 0.9, 0.02, 0.6, [0, -0.5, 0]); for (let i = 0; i < 6; i++) G.box(0xffffff, 6.4 + R() * 0.5, 0.82, -1.6 + R() * 0.4, 0.03, 0.01, 0.03);

  /* ---- 매달린 행성 모형(가운데 위, 돎) ---- */
  const orr = new THREE.Group(); orr.position.set(0, 5.6, -5.2); g.add(orr);
  const op = K.parts(), og = K.parts();
  op.box(0x8a8090, 0, 1.6, 0, 0.03, 3.2, 0.03);
  for (const [r, y, s, c] of [[1.2, -0.2, 0.16, 0x9fc8ff], [2.0, -0.45, 0.22, 0xe8a070], [2.8, -0.1, 0.13, 0xd0e0a0]]) { const a = r * 2.1;
    op.box(0x8a8090, Math.cos(a) * r / 2, 0.02, Math.sin(a) * r / 2, r, 0.025, 0.025, [0, -a, 0]); op.box(0x8a8090, Math.cos(a) * r, y / 2, Math.sin(a) * r, 0.02, -y + 0.05, 0.02);
    og.add(new THREE.IcosahedronGeometry(s, 1), c, [Math.cos(a) * r, y, Math.sin(a) * r]); }
  og.add(new THREE.IcosahedronGeometry(0.3, 1), 0xffd890, [0, -0.15, 0]);
  orr.add(op.mesh(K.solid()), og.mesh(K.glow()));


  /* KayKit 소품(CC0, kaykit.js) */
  K.kk("F:armchair_pillows", -6.6, -4.4, { h: 1.0, ry: 0.7 }).kk("F:table_low", -5.3, -6.5, { h: 0.45, ry: 0.4 })
   .kk("F:book_set", -5.3, -6.5, { h: 0.35, y: 0.45, ry: 0.4 }).kk("F:lamp_table", 5.9, -6.6, { h: 0.55, y: 1.1, ry: -0.5 })
   .kk("F:cabinet_small_decorated", 5.9, -6.6, { h: 1.1, ry: -0.5 }).kk("F:rug_oval_A", 6.2, -5.0, { s: 1.6, ry: -0.4 });
  return {
    propSlots: [[-3.2, -5.6], [3.2, -5.6], [-6.4, -2.2], [4.6, -3.0], [-6.0, 0.8], [6.0, 0.8]],
    update(now) { const t = now / 1000; arm.rotation.y = t * 0.3; orr.rotation.y = t * 0.12; twMat.color.setScalar(0.75 + 0.25 * Math.sin(t * 2.3)); },
  };
}
