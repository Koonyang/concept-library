/* 도서관 중앙 홀(2026-12-09 큐 양): 첫 화면·도서관 화면의 무대. 층 세트가 아니다(SET_KINDS 밖, index.js HUB_KIND).
   뒤 가운데 큰 화로 — 아래는 푸른 보랏빛, 위로 갈수록 따뜻한 주황으로 번지는 불(섞인 불, 몽환적). 화로 위로 떠도는 책 고리·불씨,
   양옆 높은 책장 벽과 아치. 세트 빛 0번이 화로 빛(stage 가 소각 때 세기를 올린다).
   build 는 furnace:{mouth, surge(v)} 를 돌려준다: 소각 컷신이 책을 mouth 로 넣고 surge(0→1)로 불길을 키운다. */
import * as THREE from "three";
import { mtx } from "./kit.js";
import { hallFloor, groundShadows, lightPools } from "./hall-floor.js";
import { makeFire } from "./hall-fire.js";
import { attachHall } from "./hall-models.js";

const FX = 0, FZ = -5.8;          /* 화로 자리 */
/* 안락의자에 앉기(2026-12-10): Sit_Chair 클립은 엉덩이가 발 자리보다 0.28 뒤·0.28 위라, 꼬마 발 자리를 의자 가운데서 앞으로 SEAT_F,
   위로 SEAT_Y 에 두면 방석(높이 0.41) 위에 등받이에 기대 앉는다. 걸어 오는 끝은 의자 앞 STAND_F(방석 앞 끝 0.65 밖), 그 전에 VIA_F 를 거친다 */
const SEAT_F = 0.42, SEAT_Y = 0.22, STAND_F = 0.95, VIA_F = 1.6;
export const T = {
  bg: 0x0b0918, fog: [0x120e26, 12, 27],
  floor: 0x2c2840, floorEdge: 0x1c182e, shelf: 0x261f36, column: 0x5a5078,
  books: [0x7468bc, 0xd8a870, 0x4c4684, 0xe6d6b0, 0x8f84c8, 0xb86c56, 0x4f7f8c],
  amb: [0x54488a, 1.2], key: [0xd2c6ff, 0.85], rim: [0xff9a5a, 0.4],
  spark: 0xffb070, dust: 0xd8c8ff, foot: 0xcbb8ff, spot: 0xb7a6ff, pool: 0.3,
  lights: [[FX, 2.3, FZ + 2.7, 0xff9a62, 3.4, 10], [-4.6, 2.5, -6.2, 0xffa878, 2.2, 8], [4.6, 2.5, -6.2, 0xc79aff, 2.2, 8]], flicker: true,
};
const BRASS = 0xb4975a, STONE = 0x46405e, STONE_L = 0x6a6288;

let glowT = null;
function glowTex() {
  if (glowT) return glowT;
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64); glowT = new THREE.CanvasTexture(c); glowT.colorSpace = THREE.SRGBColorSpace; return glowT;
}

/* 둥근 빛 여러 개를 점 한 묶음으로(그리기 1번). [x, y, z, 색, 세기] */
function glows(g, list, size, name) {
  const n = list.length, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), c = new THREE.Color();
  list.forEach(([x, y, z, h, k = 1], i) => { pos.set([x, y, z], i * 3); c.set(h).multiplyScalar(k); col.set([c.r, c.g, c.b], i * 3); });
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const q = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowTex(), vertexColors: true, size, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); q.name = name; g.add(q); return q;
}
const SHELF = { frame: 0x2c2036, trim: 0x74504e, deco: true };
const GAL_Y = 3.2;   /* 2층 복도 높이 = 책장 셋째 칸 위 */
/* 책장 앞 2층 복도 한 칸: 바닥 판 + 받침 둘 + 난간. m = 책장 행렬(앞 +z), k = 폭 배율 */
function gallery(K, list, m, k = 1, rail = true) {
  const at = (x, y, z, s = [1, 1, 1]) => new THREE.Matrix4().multiplyMatrices(m, mtx([x, y, z], [0, 0, 0], s)), B = (c, x, y, z, w, h, d) => K.W.addM(BOX, c, at(x, y, z, [w, h, d]));
  B(0x4a3040, 0, GAL_Y, 0.62, 2.1 * k, 0.1, 0.86); B(0x6e4638, 0, GAL_Y - 0.02, 1.05, 2.12 * k, 0.17, 0.06); K.M.addM(BOX, 0xb8924e, at(0, GAL_Y - 0.07, 1.085, [2.12 * k, 0.025, 0.02]));
  for (const s of [-1, 1]) list.push(["corbel", at(s * 0.98 * k, GAL_Y - 0.05, 0.28)]);
  if (rail) { for (const s of [-1, 1]) list.push(["rail", at(s * 0.52 * k, GAL_Y + 0.05, 1.0, [1.04 * k, 1, 1])]); list.push(["post", at(1.04 * k, GAL_Y + 0.05, 1.0)]); }
}
/* 책장 빈칸에 소품 */
const DECO = [["globe", 0.5], ["candle", 1.7], ["scrolls", 1.15], ["frame", 1.4], ["candle", 1.5], ["scrolls", 1.0], ["tea", 1.3], ["globe", 0.42]];
function fillGaps(K, list, glow) { K.gaps.forEach((m, i) => { const [n, s] = DECO[i % DECO.length]; list.push([n, new THREE.Matrix4().multiplyMatrices(m, mtx([0, 0, 0.02], [0, (i % 3 - 1) * 0.3, 0], s))]);
  if (n === "candle") { const p = new THREE.Vector3(0, 0.36 * s, 0.1).applyMatrix4(m); glow.push([p.x, p.y, p.z, 0xff9a4a, 0.7]); } }); }
const ground = (x, y, z, ry = 0, s = 1, rx = 0) => mtx([x, y, z], [rx, ry, 0], s);

/* 앞쪽 홀 반 바퀴: 뒤쪽 책장 호를 이어 둥근 방을 닫는다. 화로 맞은편은 서고 정문, 양옆은 밤하늘 창, 사이는 책장과 쉼터.
   각도 a 는 책장 호와 같음(0 = 화로 쪽, π = 정문), 가운데 (0, RZ), 반지름 RR */
const RZ = 1.4, RR = 10.4, BOX = new THREE.BoxGeometry(1, 1, 1); BOX.userData.keep = true;
function buildFront(g, K) {
  const list = [], glow = [], { P, G, W, M, R } = K, box = new THREE.BoxGeometry(1, 1, 1);
  const at = (a, r = RR) => [Math.sin(a) * r, -Math.cos(a) * r + RZ];
  /* 둥근 벽(안쪽 면만) + 허리 몰딩 */
  const inside = (r, h, y, color, from, to) => { const geo = new THREE.CylinderGeometry(r, r, h, 40, 1, true, from, to - from), ix = geo.index.array, n = geo.attributes.normal;
    for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
    P.add(geo, color, [0, y, RZ]); geo.dispose(); };
  const A0 = 0.95; inside(11.0, 9.8, 4.6, STONE, -Math.PI + A0, Math.PI - A0); inside(10.9, 0.3, 6.1, STONE_L, -Math.PI + A0, Math.PI - A0);
  const shelfO = { h: 5.0, ...SHELF };
  for (const s of [-1, 1]) {
    K.shelfArc(RR, RZ, [1.12, 1.86, 2.06, 2.26, 2.46, 2.66].map(a => a * s), shelfO);
    for (const a of [1.27, 1.71, 2.82]) { const [x, z] = at(a * s, 10.3); K.column(x, z, 6.0, 0.26, STONE_L); list.push(["capital", ground(x, 5.2, z)]); const [sx, sz] = at(a * s, 9.98); list.push(["sconce", ground(sx, 2.15, sz, -a * s)]); const [gx, gz2] = at(a * s, 9.6); glow.push([gx, 2.5, gz2, 0xff9a4a]); }
    for (const a of [1.12, 1.86, 2.06, 2.26, 2.46, 2.66]) { const [x, z] = at(a * s), m = mtx([x, 0, z], [0, -a * s, 0]); gallery(K, list, m, 0.88); if (a !== 1.12) list.push(["crest", m.clone().multiply(mtx([0, 5.22, 0.1]))]); }
    { const a = 2.16 * s, [x, z] = at(a, 9.05); list.push(["ladder", ground(x, 0, z, -a, 1, -0.05)]); }
    /* 밤하늘 창 */
    const a = 1.49 * s, [wx, wz] = at(a, 10.65), ry = -a, m = new THREE.Matrix4().makeRotationY(ry).setPosition(wx, 0, wz);
    const L = (parts, geo, c, p, q = [1, 1, 1], r = [0, 0, 0]) => parts.addM(geo, c, m.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...q))));
    K.arch(wx, wz, 2.5, 3.9, 0.3, STONE_L, ry);
    const pane = new THREE.PlaneGeometry(2.5, 3.1), top = new THREE.CircleGeometry(1.25, 24, 0, Math.PI), star = new THREE.OctahedronGeometry(1, 0), moon = new THREE.CircleGeometry(0.34, 24);
    L(G, pane, 0x232c66, [0, 2.35, 0.02]); L(G, top, 0x1a2052, [0, 3.9, 0.02]);
    for (let i = 0; i < 26; i++) { const k = 0.012 + R() * 0.022; L(G, star, R() < 0.7 ? 0xcdd6ff : 0xffdcae, [(R() - 0.5) * 2.2, 1.1 + R() * 3.3, 0.05], [k, k, k]); }
    if (s > 0) { L(G, moon, 0xf2ecff, [0.45, 3.75, 0.045]); L(G, moon, 0x1c235a, [0.6, 3.85, 0.05], [0.86, 0.86, 1]); }
    L(M, box, BRASS, [0, 3.0, 0.1], [0.06, 4.4, 0.06]); for (const y of [1.6, 2.7, 3.9]) L(M, box, BRASS, [0, y, 0.1], [2.5, 0.05, 0.06]);
    L(P, box, STONE_L, [0, 0.72, 0.1], [3.1, 0.18, 0.7]); L(P, box, STONE, [0, 0.32, 0.05], [2.8, 0.66, 0.5]);
    for (const q of [pane, top, star, moon]) q.dispose();
  }
  /* 정문: 돌 아치 + 두 짝 나무문(놋쇠 띠·고리) + 문 위 서고 표식(둥근 서고와 빛) */
  const gz = RZ + 10.45; K.arch(0, gz, 3.8, 3.2, 0.5, 0x857ba8, Math.PI);
  for (const s of [-1, 1]) {
    W.box(0x7a4a32, s * 0.96, 1.5, gz, 1.84, 3.4, 0.18);
    for (const x of [0.5, 0.96, 1.42]) W.box(0xa0643f, s * x, 1.5, gz - 0.1, 0.38, 3.2, 0.06);
    for (const y of [0.4, 1.55, 2.7]) M.box(BRASS, s * 0.96, y, gz - 0.15, 1.8, 0.12, 0.05);
    const knob = new THREE.TorusGeometry(0.16, 0.03, 5, 16); M.add(knob, 0xe0bc74, [s * 0.26, 1.35, gz - 0.2]); knob.dispose();
    const lamp = new THREE.OctahedronGeometry(0.17, 0); M.box(BRASS, s * 2.62, 2.75, gz - 0.45, 0.08, 0.08, 0.6); G.add(lamp, 0xffc27a, [s * 2.62, 2.45, gz - 0.7], [0, 0, 0], [1, 1.5, 1]); lamp.dispose();
    M.box(BRASS, s * 2.62, 2.72, gz - 0.7, 0.3, 0.05, 0.3);
  }
  const tym = new THREE.CircleGeometry(1.9, 28, 0, Math.PI); P.add(tym, 0x2a2348, [0, 3.2, gz - 0.02], [0, Math.PI, 0]); tym.dispose();
  const disc = new THREE.CircleGeometry(0.3, 20), halo = new THREE.TorusGeometry(0.44, 0.025, 3, 28); G.add(disc, 0xffd89a, [0, 3.85, gz - 0.1], [0, Math.PI, 0]); G.add(halo, 0xc99a56, [0, 3.85, gz - 0.1]); disc.dispose(); halo.dispose();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = i % 2 ? 0.62 : 0.68; G.box(0xc99a56, Math.sin(a) * r, 3.85 + Math.cos(a) * r, gz - 0.1, 0.03, i % 2 ? 0.12 : 0.24, 0.02, [0, 0, -a]); }
  G.box(0xffb469, 0, 1.5, gz - 0.12, 0.035, 3.2, 0.02);   /* 문틈으로 새는 빛 */
  /* 등불 둘레의 따뜻한 빛(진짜 빛은 늘리지 않는다 — 셰이더를 다시 만들어 멈칫함) */
  const gm = new THREE.SpriteMaterial({ map: glowTex(), color: 0xff9a4a, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
  for (const [x, y, z, k] of [[-2.62, 2.45, gz - 0.75, 3.4], [2.62, 2.45, gz - 0.75, 3.4], [0, 3.85, gz - 0.95, 2.9], [-3.2, 1.35, 9.2, 1.8], [3.2, 1.35, 9.2, 1.8], [6.7, 1.5, 4.4, 2.2], [-4.9, 1.2, 4.0, 1.5]]) { const q = new THREE.Sprite(gm); q.position.set(x, y, z); q.scale.setScalar(k); g.add(q); }
  /* 문에서 단까지 깔린 융단 */
  P.box(0x5c2a4a, 0, 0.012, 9.4, 2.4, 0.03, 3.9); for (const s of [-1, 1]) { M.box(BRASS, s * 1.1, 0.03, 9.4, 0.06, 0.012, 3.9); M.box(BRASS, s * 0.98, 0.03, 9.4, 0.02, 0.012, 3.9); }
  /* 쉼터: 왼쪽 공부 자리, 오른쪽 읽는 자리, 문 옆 등불 */
  K.kk("F:rug_oval_A", -5.2, 4.3, { h: 0.03, ry: 0.7 }).kk("F:table_medium", -5.2, 4.3, { h: 0.75, ry: 0.7 }).kk("F:book_set", -5.4, 4.5, { h: 0.32, y: 0.75, ry: 1.1 }).kk("D:candle_triple", -4.9, 4.0, { h: 0.36, y: 0.75 })
   .kk("F:chair_A_wood", -6.0, 5.3, { h: 1.0, ry: 2.4 }).kk("F:chair_A_wood", -4.3, 3.4, { h: 1.0, ry: -0.7 })
   .kk("F:rug_oval_A", 5.2, 4.3, { h: 0.03, ry: -0.7 }).kk("F:armchair_pillows", 5.7, 5.1, { h: 1.0, ry: -2.4 }).kk("F:table_low", 4.5, 3.7, { h: 0.42, ry: -0.7 }).kk("F:book_single", 4.5, 3.7, { h: 0.09, y: 0.42, ry: 0.4 }).kk("F:lamp_standing", 6.7, 4.4, { h: 1.7 })
   .kk("H:post_lantern", -3.5, 9.4, { h: 2.3, y: 0, ry: -0.6 }).kk("H:post_lantern", 3.5, 9.4, { h: 2.3, y: 0, ry: 0.6 });
  list.push(["openbook", ground(-4.95, 0.75, 4.55, 0.9)], ["papers", ground(-3.4, 0.01, 5.2, 0.4)], ["tea", ground(4.75, 0.42, 3.55, 0.5)], ["globe", ground(7.4, 0, 5.6, 0.4)], ["cart", ground(-7.6, 0, 1.2, 1.35)]);
  fillGaps(K, list, glow); if (glow.length) glows(g, glow, 1.5, "frontGlow");
  groundShadows(g, [[-5.2, 4.3, 2.9, 2.3, 0.7], [-6.0, 5.3, 1.1, 1.1, 0], [-4.3, 3.4, 1.1, 1.1, 0], [5.7, 5.1, 1.9, 1.8, -2.4], [4.5, 3.7, 1.8, 1.4, -0.7], [6.7, 4.4, 0.9, 0.9, 0], [7.4, 5.6, 1.1, 1.1, 0], [-7.6, 1.2, 1.9, 1.2, 1.35], [-3.5, 9.4, 0.9, 0.9, 0], [3.5, 9.4, 0.9, 0.9, 0],
    ...[-1, 1].flatMap(s => [1.12, 1.86, 2.06, 2.26, 2.46, 2.66].map(a => { const [x, z] = at(a * s, 9.95); return [x, z, 2.5, 1.7, -a * s]; }))]);
  K.waits.push(attachHall(g, K, list)); box.dispose();
}

export function build(g, K) {
  const list = [], lamps = [], { P, G, R } = K;
  K.dais("round"); hallFloor(g, K);
  /* ---- 뒷벽 + 큰 아치(화로 뒤) ---- */
  P.box(STONE, 0, 4.6, -9.35, 22, 9.6, 0.3);
  K.arch(0, -9.1, 4.2, 4.6, 0.45, STONE_L);
  G.add(new THREE.PlaneGeometry(4.2, 4.6), 0x1a1438, [0, 2.3, -9.18]);
  G.add(new THREE.CircleGeometry(2.1, 32, 0, Math.PI), 0x1a1438, [0, 4.6, -9.18]);
  /* 아치 안 별빛 */
  for (let i = 0; i < 30; i++) G.add(new THREE.OctahedronGeometry(0.015 + R() * 0.025, 0), R() < 0.5 ? 0xcabaff : 0xffd2a0, [(R() - 0.5) * 3.8, 0.6 + R() * 5.4, -9.12]);
  /* 아치 안: 놋쇠 창살과 달 */
  for (const x of [-1.05, 0, 1.05]) K.M.box(BRASS, x, 2.9, -9.08, 0.05, x ? 5.4 : 5.9, 0.06);
  for (const y of [1.6, 3.2, 4.6]) K.M.box(BRASS, 0, y, -9.08, 4.2, 0.05, 0.06);
  const rose = new THREE.TorusGeometry(0.62, 0.035, 4, 24); K.M.add(rose, BRASS, [0, 5.45, -9.08]); rose.dispose();
  G.add(new THREE.CircleGeometry(0.34, 28), 0xf0eaff, [-1.1, 3.95, -9.15]); G.add(new THREE.CircleGeometry(0.31, 28), 0x1a1438, [-1.24, 4.04, -9.14]);
  /* 책장 벽: 아치 양옆 + 둥글게 감싸는 책장, 그 앞 2층 복도 */
  for (const x of [-3.4, -5.5, 3.4, 5.5]) { const m = mtx([x, 0, -8.95]); K.shelf(m, { w: 2.0, h: 5.4, rows: 5, d: 0.45, ...SHELF }); gallery(K, list, m, 1.0, Math.abs(x) < 5); }
  K.shelfArc(RR, RZ, [-0.92, -0.74, 0.74, 0.92], { h: 5.0, ...SHELF });
  for (const a of [-0.92, -0.74, 0.74, 0.92]) gallery(K, list, mtx([Math.sin(a) * RR, 0, -Math.cos(a) * RR + RZ], [0, -a, 0]), 0.86);
  for (const s of [-1, 1]) {
    K.W.box(0x4a3040, s * 6.35, GAL_Y, -7.05, 1.5, 0.1, 2.2);                      /* 모퉁이 복도 */
    list.push(["rail", mtx([s * 4.98, GAL_Y + 0.05, -7.95], [0, 0, 0], [1.05, 1, 1])], ["post", ground(s * 5.55, GAL_Y + 0.05, -7.95)]);
    for (const z of [-7.45, -6.55]) list.push(["rail", mtx([s * 5.6, GAL_Y + 0.05, z], [0, Math.PI / 2, 0], [0.92, 1, 1])]);
    K.column(s * 2.0, -8.6, 6.0, 0.28, STONE_L); list.push(["capital", ground(s * 2.0, 5.2, -8.6)], ["sconce", ground(s * 2.0, 2.0, -8.3)]); lamps.push([s * 2.0, 2.35, -7.95, 0xff9a4a]);
    list.push(["ladder", ground(s * 4.45, 0, -7.62, 0, 1, -0.06)]);
  }

  /* ---- 화로(모델 hall.glb): 돌 받침 + 놋쇠 그릇 + 숯. 그 위로 천천히 도는 고리 둘(천구의) ---- */
  list.push(["furnace", ground(FX, 0, FZ)]);
  const halo = new THREE.Group(); halo.position.set(FX, 3.05, FZ); g.add(halo);
  const hp = K.parts(); for (const [r, w, rx] of [[1.2, 0.022, 0.35], [1.06, 0.016, -0.6]]) { const t1 = new THREE.TorusGeometry(r, w, 4, 48); hp.add(t1, 0xe8c27c, [0, 0, 0], [Math.PI / 2 + rx, 0, 0]); t1.dispose();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, y = Math.sin(a) * r; hp.box(i % 3 ? 0xb98f4e : 0xffd894, Math.cos(a) * r, -Math.sin(rx) * y, Math.cos(rx) * y, 0.05, i % 3 ? 0.05 : 0.12, 0.05, [rx, 0, 0]); } }
  const haloMat = K.glow(), haloMesh = hp.mesh(haloMat, "furnaceHalo"), hw = new THREE.Vector3(); haloMat.transparent = true;
  haloMesh.onBeforeRender = (r, s, cam) => { haloMat.opacity = Math.min(1, Math.max(0, (cam.position.distanceTo(haloMesh.getWorldPosition(hw)) - 2.4) / 1.6)); };   /* 돌려 보다 고리 바로 앞이면 사라짐 */
  halo.add(haloMesh);

  /* 불(hall-fire.js) + 둥근 빛 */
  const flames = makeFire([FX, 1.42, FZ]), fire = flames.group; g.add(fire);
  const glowM = new THREE.SpriteMaterial({ map: glowTex(), color: 0xa07cff, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
  const glow = new THREE.Sprite(glowM); glow.scale.setScalar(4.2); glow.position.y = 1.0; fire.add(glow);
  const warmM = glowM.clone(); warmM.color.set(0xff8a3a); warmM.opacity = 0.3;   /* 불꽃 윗부분의 따뜻한 빛(보라와 섞임) */
  const warm = new THREE.Sprite(warmM); warm.scale.setScalar(2.6); warm.position.y = 1.9; fire.add(warm);
  /* 불씨: 화로에서 피어올라 흩어진다(보라·주황 섞임) */
  const NE = 40, ep = new Float32Array(NE * 3), ec = new Float32Array(NE * 3), seeds = [];
  for (let i = 0; i < NE; i++) { seeds.push({ a: R() * 6.28, r: 0.2 + R() * 0.8, sp: 0.25 + R() * 0.35, ph: R() }); const c = new THREE.Color(R() < 0.5 ? 0xb8a0ff : 0xffb070); ec.set([c.r, c.g, c.b], i * 3); }
  const eg = new THREE.BufferGeometry(); eg.setAttribute("position", new THREE.BufferAttribute(ep, 3)); eg.setAttribute("color", new THREE.BufferAttribute(ec, 3));
  const em = new THREE.PointsMaterial({ map: glowTex(), vertexColors: true, size: 0.12, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const embers = new THREE.Points(eg, em); embers.position.set(FX, 1.4, FZ); embers.frustumCulled = false; embers.name = "furnaceEmbers"; g.add(embers);

  /* ---- 떠도는 책(화로 위를 천천히 도는 고리) ---- */
  const orbit = new THREE.Group(); orbit.position.set(FX, 0, FZ); g.add(orbit);
  const ob = K.parts(), cols = T.books;
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = 2.0 + (i % 3) * 0.32, y = 2.7 + Math.sin(i * 1.7) * 0.5;
    ob.box(cols[i % cols.length], Math.cos(a) * r, y, Math.sin(a) * r, 0.34, 0.08, 0.46, [Math.sin(i) * 0.5, -a, Math.cos(i * 2) * 0.4]);
    ob.box(0xefe2c0, Math.cos(a) * r, y + 0.01, Math.sin(a) * r, 0.3, 0.06, 0.42, [Math.sin(i) * 0.5, -a, Math.cos(i * 2) * 0.4]); }
  orbit.add(ob.mesh(K.solid(), "floatingBooks"));

  /* KayKit 소품(CC0): 양옆 쉼터 */
  K.kk("F:rug_oval_A", -5.9, -4.1, { h: 0.03, ry: 0.8 }).kk("F:rug_oval_A", 5.7, -4.3, { h: 0.03, ry: -0.8 }).kk("F:armchair_pillows", -6.4, -3.6, { h: 1.0, ry: 0.8 }).kk("F:table_low", -5.4, -5.4, { h: 0.45, ry: 0.4 })
   .kk("F:book_set", -5.4, -5.4, { h: 0.35, y: 0.45, ry: 0.4 }).kk("F:armchair_pillows", 6.3, -3.8, { h: 1.0, ry: -0.8 })
   .kk("F:cabinet_small_decorated", 6.2, -6.4, { h: 1.1, ry: -0.5 }).kk("F:lamp_table", 6.2, -6.4, { h: 0.55, y: 1.1, ry: -0.5 });

  /* 바닥에 쌓인 책(바닥에 앉아 읽는 자리 옆) */
  [[-3.5, -0.5, 0.3], [-3.45, -0.48, 0.1], [-3.55, -0.52, -0.2]].forEach(([x, z, r], i) => P.box(cols[(i + 2) % cols.length], x, 0.05 + i * 0.09, z, 0.42, 0.08, 0.55, [0, r, 0]));

  /* 생활감(모델). 사서가 다니는 자리(spots)와 길은 비운다 */
  list.push(["cart", ground(-5.75, 0, -7.15, 0.35)], ["globe", ground(5.3, 0, -7.65, -0.4)], ["tea", ground(-5.05, 0.45, -5.25, 0.6)], ["openbook", ground(-3.75, 0.012, 0.35, 0.7)], ["papers", ground(-4.3, 0.012, -0.3, 0.2)], ["papers", ground(3.7, 0.012, -5.2, 1.1)], ["openbook", ground(4.5, 0.012, -2.4, -0.6)]);
  fillGaps(K, list, lamps); glows(g, lamps, 1.5, "hallGlow");
  groundShadows(g, [[FX, FZ, 5.0, 5.0, 0, 0.8], [FX, FZ, 4.6, 4.6, 0.785, 0.5], [-6.4, -3.6, 1.95, 1.8, 0.8], [6.3, -3.8, 1.95, 1.8, -0.8], [-5.4, -5.4, 2.0, 1.4, 0.4], [6.2, -6.4, 1.6, 1.2, -0.5], [-5.75, -7.15, 1.9, 1.1, 0.35], [5.3, -7.65, 1.1, 1.1], [-3.5, -0.5, 0.85, 0.95, 0.1], [-3.75, 0.35, 0.75, 0.6, 0.7, 0.55], [4.5, -2.4, 0.75, 0.6, -0.6, 0.55], [-2.0, -8.5, 1.5, 1.5], [2.0, -8.5, 1.5, 1.5],
    ...[-3.4, -5.5, 3.4, 5.5].map(x => [x, -8.4, 2.7, 1.6, 0]), ...[-0.92, -0.74, 0.74, 0.92].map(a => [Math.sin(a) * 9.95, -Math.cos(a) * 9.95 + RZ, 2.5, 1.7, -a])]);
  lightPools(g, [[FX, FZ + 2.6, 6.4, 4.6, 0, [0.20, 0.09, 0.06]], [FX, FZ + 1.7, 3.6, 2.4, 0, [0.12, 0.06, 0.09]], [-2.7, -3.9, 2.0, 6.5, 0.42, [0.015, 0.02, 0.06]], [2.7, -3.9, 2.0, 6.5, -0.42, [0.015, 0.02, 0.06]]]);
  K.waits.push(attachHall(g, K, list));

  /* 일상 자리(js/stage/life.js): 사서들이 여기서 지내고 오간다. ry = 바라보는 방향 */
  const look = (x, z, tx, tz) => Math.atan2(tx - x, tz - z), fw = (x, z, ry, d) => [x + Math.sin(ry) * d, z + Math.cos(ry) * d];
  const spot = (id, kind, x, z, ry, y = 0) => ({ id, kind, x, z, ry, y });
  const chair = (id, cx, cz, ry) => { const at = d => { const [x, z] = fw(cx, cz, ry, d); return { x, z }; };
    return { ...spot(id, "chair", at(STAND_F).x, at(STAND_F).z, ry), seat: { ...at(SEAT_F), y: SEAT_Y }, via: at(VIA_F) }; };
  const spots = [
    chair("chairL", -6.4, -3.6, 0.8), chair("chairR", 6.3, -3.8, -0.8),
    spot("shelfL", "shelf", -3.4, -8.15, Math.PI), spot("shelfR", "shelf", 3.4, -8.15, Math.PI),
    spot("warmL", "warm", -1.8, -3.6, look(-1.8, -3.6, FX, FZ)), spot("warmR", "warm", 1.8, -3.6, look(1.8, -3.6, FX, FZ)),
    spot("floor", "floor", -2.8, -0.9, 0.5),
    spot("talkA", "talk", 2.3, -1.1, look(2.3, -1.1, 3.4, -1.8)), spot("talkB", "talk", 3.4, -1.8, look(3.4, -1.8, 2.3, -1.1)),
    spot("desk", "desk", -4.95, -4.85, look(-4.95, -4.85, -5.4, -5.4)), spot("cabinet", "desk", 5.65, -5.75, look(5.65, -5.75, 6.2, -6.4)),
  ];
  /* 앞쪽 홀(첫 화면을 돌려 볼 때만 보임, 2026-12-22) */
  const front = new THREE.Group(); front.name = "hallFront"; front.visible = false; g.add(front); buildFront(front, K.sub(front));
  let heat = 0;
  return {
    view: { pivotZ: -2.2, room: { z: RZ, r: 9.0 }, backZ: -7.9, back: { y: 4.45, look: [0, 1.35, 3] }, front },
    propSlots: [[-3.2, -6.4], [3.2, -6.4], [-6.4, -1.8], [6.4, -1.8], [-6.0, 0.8], [6.0, 0.8]],
    spots, avoid: { x: FX, z: FZ, r: 2.3 },
    furnace: { mouth: [FX, 1.6, FZ], surge(v) { heat = Math.max(0, Math.min(1, v)); }, get heat() { return heat; } },
    update(now) {
      const t = now / 1000, h = heat;
      flames.update(t, h);
      glowM.opacity = 0.2 + Math.sin(t * 2.2) * 0.05 + h * 0.1; glow.scale.setScalar(4.2 * (1 + h * 0.5)); warmM.opacity = 0.16 + Math.sin(t * 3.1) * 0.04 + h * 0.3; warm.scale.setScalar(2.6 * (1 + h * 0.6));
      seeds.forEach((s, i) => { const k = (t * s.sp * (1 + h * 2) + s.ph) % 1, a = s.a + k * 2;
        ep[i * 3] = Math.cos(a) * s.r * (1 + k); ep[i * 3 + 1] = k * (3.2 + h * 1.5); ep[i * 3 + 2] = Math.sin(a) * s.r * (1 + k); });
      eg.attributes.position.needsUpdate = true; em.opacity = 0.85;
      halo.rotation.y = t * 0.35; halo.position.y = 3.05 + Math.sin(t * 0.9) * 0.08;
      orbit.rotation.y = -t * 0.06; orbit.position.y = Math.sin(t * 0.5) * 0.12;
    },
  };
}
