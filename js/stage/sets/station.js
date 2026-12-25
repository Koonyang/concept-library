/* 막차 대합실(2026-12-25 작업장): 자정의 간이역. 뒤에 불 켜진 서고 객차가 서 있고(세트의 얼굴), 쇠 기둥과 지붕 트러스에 둥근 시계와 넘김판 안내판이 매달려 있다.
   양옆은 분실물 책장과 트렁크·긴 의자, 네모난 승강장 바닥엔 안전선. 남색 밤 + 노란 창빛. 움직임: 시계 초침, 안내판이 한 줄씩 넘어감, 신호등, 객차가 가만히 숨 쉼. */
import * as THREE from "three";
import { dress, put } from "./dress.js";
import { facePanels, brickWall } from "./floor-art.js";

export const T = {
  bg: 0x0a1018, fog: [0x101a26, 12, 29],
  floor: 0x4a4c50, floorEdge: 0x2c3038, shelf: 0x3a2a22, column: 0x2f4650,
  books: [0x8a3a34, 0xd8b868, 0x2f5a6a, 0x7a8a96, 0x4a3a5a],
  amb: [0x2c4058, 0.95], key: [0xffe2b4, 1.2], rim: [0x86b8e8, 0.8],
  spark: 0xffd890, dust: 0xffe8b8, foot: 0xffe0a0, spot: 0xffdca0, pool: 0.32,
  lights: [[0, 2.4, -6.6, 0xffcf80, 2.6, 10], [-5.2, 3.0, -4.6, 0xffc070, 2.0, 9], [5.4, 3.0, -4.8, 0xffc070, 2.0, 9]], flicker: false,
};
const IRON = 0x34505c, IRON_D = 0x22343c, BRASS = 0xc09a4c, CAR = 0x7a2a30, CAR_D = 0x4c1a22, ROOF = 0x3a3e46, WOOD = 0x6a4630, LEATHER = [0x7a4a2c, 0x5a3444, 0x3f5648, 0x8a6a3c];

export function build(g, K) {
  const { P, G, W, S, M, R } = K;
  K.dais("square");

  /* ---- 뒷벽: 벽돌 + 아치 창 자리(어두움) ---- */
  brickWall(g, K, 22, 9, 0, 4.2, -10.1);
  /* ---- 객차: 몸통·띠·지붕·바퀴 + 불 켜진 창(그림 한 장) ---- */
  const car = new THREE.Group(); g.add(car); const cp = K.parts(), CZ = -8.9, LEN = 13.6;
  cp.box(CAR, 0, 0.95, CZ, LEN, 1.1, 1.5); cp.box(CAR, 0, 2.78, CZ, LEN, 0.34, 1.5); cp.box(CAR_D, 0, 1.75, CZ - 0.12, LEN, 1.7, 1.2);
  for (const y of [0.52, 1.46, 2.62]) cp.box(BRASS, 0, y, CZ + 0.77, LEN, 0.05, 0.05);
  const rf = new THREE.CylinderGeometry(0.86, 0.86, LEN + 0.3, 14, 1, false, 0, Math.PI); cp.add(rf, ROOF, [0, 2.95, CZ], [0, 0, Math.PI / 2], [0.62, 1, 1]); rf.dispose();
  for (let i = 0; i < 6; i++) cp.box(ROOF, -5.6 + i * 2.24, 3.55, CZ, 0.42, 0.16, 0.42);
  const xs = [-5.7, -4.0, -2.3, 2.3, 4.0, 5.7], WW = 1.36, WH = 0.98, WY = 2.04;
  facePanels(car, "carriage", xs.map((x, i) => [new THREE.PlaneGeometry(WW, WH), [i / 6, 0, (i + 1) / 6, 1], x, WY, CZ + 0.76]).concat([[new THREE.PlaneGeometry(1.3, 2.3), [0.34, 0, 0.49, 1], 0, 1.55, CZ + 0.77]]), 1.25);   /* 마지막은 가운데 문 안 */
  for (const x of xs) { for (const s of [-1, 1]) { cp.box(CAR, x + s * (WW / 2 + 0.085), WY, CZ + 0.7, 0.17, 1.2, 0.14); cp.box(BRASS, x, WY + s * (WH / 2 + 0.02), CZ + 0.78, WW + 0.06, 0.05, 0.06); } cp.box(BRASS, x, WY + 0.2, CZ + 0.78, WW, 0.035, 0.04); }
  /* 가운데 문: 열려 있고 안이 환하다 */
  cp.box(0x241016, 0, 1.6, CZ + 0.6, 1.9, 2.5, 0.3);
  for (const s of [-1, 1]) { cp.box(CAR, s * 0.86, 1.6, CZ + 0.78, 0.42, 2.5, 0.1); cp.box(BRASS, s * 0.72, 1.45, CZ + 0.88, 0.05, 0.9, 0.05); cp.box(BRASS, s * 1.09, 1.6, CZ + 0.82, 0.05, 2.5, 0.06); }
  cp.box(BRASS, 0, 2.84, CZ + 0.82, 2.25, 0.07, 0.08); cp.box(IRON_D, 0, 0.12, CZ + 1.1, 1.5, 0.12, 0.5); cp.box(IRON_D, 0, 0.34, CZ + 0.92, 1.5, 0.1, 0.3);
  for (const x of [-5.4, -4.2, 4.2, 5.4]) { const w = new THREE.CylinderGeometry(0.42, 0.42, 0.12, 16); cp.add(w, IRON_D, [x, 0.2, CZ + 0.72], [Math.PI / 2, 0, 0]); w.dispose(); const h = new THREE.CylinderGeometry(0.12, 0.12, 0.16, 10); cp.add(h, BRASS, [x, 0.2, CZ + 0.76], [Math.PI / 2, 0, 0]); h.dispose(); }
  car.add(cp.mesh(K.mat("P"), "carriage"));
  for (const z of [-8.2, -7.75]) M.box(0x8a929a, 0, -0.17, z, 20, 0.09, 0.09); for (let x = -9; x <= 9; x += 0.75) W.box(0x3a2a20, x, -0.21, -8.0, 0.26, 0.06, 1.1);

  /* ---- 쇠 기둥 넷 + 지붕 트러스 ---- */
  for (const x of [-7.4, -2.55, 2.55, 7.4]) { const z = -6.6, c = new THREE.CylinderGeometry(0.1, 0.14, 5.4, 8); P.add(c, IRON, [x, 2.5, z]); c.dispose(); P.box(IRON_D, x, 0.1, z, 0.5, 0.6, 0.5);
    for (const s of [-1, 1]) { const q = new THREE.TorusGeometry(0.95, 0.055, 4, 10, Math.PI / 2); P.add(q, IRON, [x + s * 1.05, 4.0, z], [0, s > 0 ? 0 : Math.PI, 0], [-1, 1, 1]); q.dispose(); const k = new THREE.TorusGeometry(0.2, 0.03, 4, 14); P.add(k, BRASS, [x + s * 0.36, 4.62, z]); k.dispose(); }
    G.add(new THREE.IcosahedronGeometry(0.17, 1), 0xffd890, [x, 3.35, z + 0.42]); M.box(BRASS, x, 3.6, z + 0.22, 0.05, 0.05, 0.44); const sh = new THREE.ConeGeometry(0.3, 0.2, 10, 1, true); M.add(sh, BRASS, [x, 3.56, z + 0.42]); sh.dispose(); }
  P.box(IRON, 0, 4.98, -6.6, 18, 0.16, 0.2); P.box(IRON_D, 0, 5.4, -6.6, 18, 0.1, 0.14); for (let i = 0; i < 24; i++) P.box(IRON_D, -8.6 + i * 0.75, 5.19, -6.6, 0.05, 0.52, 0.08, [0, 0, i % 2 ? 0.75 : -0.75]);

  /* ---- 매달린 시계(가운데): 앞면은 시계 기록실의 판을 같이 쓴다 ---- */
  M.box(BRASS, 0, 4.45, -6.4, 0.05, 0.95, 0.05); const rim = new THREE.TorusGeometry(0.56, 0.08, 6, 32); M.add(rim, BRASS, [0, 3.42, -6.38]); rim.dispose(); const back = new THREE.CylinderGeometry(0.56, 0.56, 0.18, 28); P.add(back, IRON_D, [0, 3.42, -6.5], [Math.PI / 2, 0, 0]); back.dispose();
  facePanels(g, "clock", [[new THREE.CircleGeometry(0.54, 32), [0, 0, 1, 1], 0, 3.42, -6.38]], 1.05);
  const hand = (w, h, c) => { const q = new THREE.Group(), a = K.parts(); a.box(c, 0, h / 2 - 0.05, 0, w, h, 0.02); q.add(a.mesh(K.solid())); q.position.set(0, 3.42, -6.35); g.add(q); return q; };
  P.box(0x1c2438, 0.004, 3.54, -6.35, 0.055, 0.3, 0.02, [0, 0, -0.03]); const hm = hand(0.038, 0.46, 0x1c2438), hs = hand(0.016, 0.5, 0xb03030); hs.position.z += 0.015;

  /* ---- 넘김판 안내판(왼쪽 위): 줄마다 칸 열둘, 한 줄씩 넘어간다 ---- */
  const BX = -5.0, BY = 3.3, BZ = -6.3; P.box(0x1a2028, BX, BY, BZ, 2.9, 1.15, 0.16); M.box(BRASS, BX, BY + 0.6, BZ, 3.0, 0.05, 0.2); M.box(BRASS, BX, BY - 0.6, BZ, 3.0, 0.05, 0.2); for (const s of [-1, 1]) P.box(IRON, BX + s * 1.2, BY + 1.15, BZ, 0.04, 1.1, 0.04);
  const rows = [0, 1, 2].map(r => { const q = new THREE.Group(), pages = [0, 1, 2].map(k => { const a = K.parts(); a.ao = false; for (let i = 0; i < 12; i++) { const x = -1.26 + i * 0.23; a.box(0x2c343e, x, 0, 0, 0.2, 0.27, 0.02); const n = (i * 7 + r * 5 + k * 11) % 13; if (n > 9 && i !== 0) continue; const c = i > 8 ? 0xffc050 : 0xf0e8d0;
        if (n % 3 !== 2) a.box(c, x, 0.075, 0.014, 0.1, 0.022, 0.006); if (n % 2) a.box(c, x - 0.04, 0, 0.014, 0.022, 0.17, 0.006); if (n % 4 !== 1) a.box(c, x, -0.075, 0.014, 0.1, 0.022, 0.006); if (n % 5 !== 3) a.box(c, x + 0.04, n % 2 ? 0.03 : -0.02, 0.014, 0.022, 0.12, 0.006); if (n % 3) a.box(c, x, 0, 0.014, 0.08, 0.02, 0.006); }
      const m = a.mesh(K.glow()); m.visible = k === 0; q.add(m); return m; }); q.position.set(BX, BY + 0.35 - r * 0.35, BZ + 0.1); g.add(q); return { q, pages, at: 0 }; });

  /* ---- 신호등(오른쪽 위) ---- */
  P.box(IRON, 5.0, 4.3, -6.3, 0.07, 1.4, 0.07); P.box(0x1a2028, 5.0, 3.3, -6.3, 0.46, 1.0, 0.24); const sig = new THREE.InstancedMesh(new THREE.CircleGeometry(0.15, 18), new THREE.MeshBasicMaterial({ toneMapped: false }), 2); sig.name = "signal"; sig.frustumCulled = false; g.add(sig);
  const lampC = [0xff5a40, 0x58e0a0].map((c, i) => { sig.setMatrixAt(i, new THREE.Matrix4().setPosition(5.0, 3.53 - i * 0.46, -6.17)); sig.setColorAt(i, new THREE.Color(c)); const h = new THREE.CylinderGeometry(0.19, 0.19, 0.2, 14, 1, true, Math.PI / 2, Math.PI); P.add(h, 0x1a2028, [5.0, 3.53 - i * 0.46, -6.1], [Math.PI / 2, 0, 0]); h.dispose(); return new THREE.Color(c); }), lc = new THREE.Color(); let lit = -1;

  /* ---- 양옆: 분실물 책장 ---- */
  K.shelfArc(9.7, 1.6, [-0.98, -0.78, 0.78, 0.98], { h: 4.3, rows: 4, frame: 0x2c1f1a, trim: 0x6a4a34, deco: true });
  /* 트렁크 더미·긴 의자·우산꽂이 */
  const trunk = (x, y, z, w, h, d, c, ry) => { const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y + h / 2, z), L = (px, py, pz, a, b, e, col, Q) => { const u = new THREE.BoxGeometry(a, b, e); Q.addM(u, col, new THREE.Matrix4().multiplyMatrices(m, new THREE.Matrix4().makeTranslation(px, py, pz))); u.dispose(); };
    L(0, 0, 0, w, h, d, c, P); for (const s of [-1, 1]) { L(s * w * 0.3, 0, 0, 0.07, h + 0.02, d + 0.02, 0x3a241a, P); for (const t of [-1, 1]) L(s * (w / 2 - 0.05), t * (h / 2 - 0.05), 0, 0.12, 0.12, d + 0.03, BRASS, M); } L(0, h * 0.12, d / 2 + 0.02, 0.12, 0.1, 0.03, BRASS, M); };
  trunk(-5.6, 0, -4.4, 1.2, 0.55, 0.7, LEATHER[0], 0.35); trunk(-5.65, 0.55, -4.4, 0.95, 0.42, 0.58, LEATHER[1], 0.15); trunk(-5.55, 0.97, -4.38, 0.62, 0.32, 0.42, LEATHER[3], 0.6); trunk(-6.6, 0, -3.3, 0.9, 0.7, 0.5, LEATHER[2], 1.1); trunk(3.6, 0, -5.2, 0.8, 0.5, 0.42, LEATHER[1], -0.3);
  for (const [x, z, ry] of [[6.3, -3.6, -0.75], [-3.6, -5.35, 0.12]]) { const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z), L = (px, py, pz, a, b, e, col, rx = 0, Q = W) => { const u = new THREE.BoxGeometry(a, b, e); Q.addM(u, col, new THREE.Matrix4().multiplyMatrices(m, new THREE.Matrix4().makeRotationX(rx).setPosition(px, py, pz))); u.dispose(); };
    for (let i = 0; i < 3; i++) L(0, 0.46, -0.16 + i * 0.17, 1.9, 0.05, 0.14, WOOD); for (let i = 0; i < 3; i++) L(0, 0.68 + i * 0.17, -0.27 - i * 0.035, 1.9, 0.14, 0.05, WOOD, -0.2); for (const s of [-1, 1]) { L(s * 0.86, 0.23, 0.12, 0.07, 0.46, 0.07, IRON_D, 0, P); L(s * 0.86, 0.5, -0.28, 0.07, 1.05, 0.07, IRON_D, -0.12, P); L(s * 0.86, 0.68, 0.0, 0.07, 0.05, 0.5, IRON_D, 0, P); } }
  { const x = 4.7, z = -5.5, c = new THREE.CylinderGeometry(0.24, 0.2, 0.55, 12, 1, true); M.add(c, BRASS, [x, 0.28, z]); c.dispose(); [[0.1, 0, 0xb03a3a], [-0.08, 0.06, 0x2f5a6a], [0, -0.1, 0xd8b868]].forEach(([a, b, col], i) => { const u = new THREE.ConeGeometry(0.075, 0.85, 7); P.add(u, col, [x + a, 0.62, z + b], [Math.PI + b * 2, 0, a * 2]); u.dispose(); const h = new THREE.TorusGeometry(0.055, 0.016, 5, 10, Math.PI); W.add(h, WOOD, [x + a * 1.6 + 0.05, 1.12, z + b * 1.4], [0, i, 0]); h.dispose(); }); }

  K.kk("F:lamp_standing", 7.3, -4.9, { h: 1.7 }).kk("F:book_set", 3.6, -5.2, { h: 0.3, y: 0.5, ry: 0.4 });
  const list = [["cart", put(K, 6.9, -1.9, -1.0)], ["bookpile", put(K, 2.9, -5.6, 0.6)], ["papers", put(K, -3.1, -5.0, 0.4)], ["ladder", put(K, -7.0, -6.2, 0.5)], ["post", put(K, 1.4, -5.9)], ["post", put(K, -1.4, -5.9)]];
  dress(g, K, "station", { list, glow: 2.2, lamps: [[-7.4, 3.3, -6.1, 0xffc070, 0.9], [-2.55, 3.3, -6.1, 0xffc070, 0.9], [2.55, 3.3, -6.1, 0xffc070, 0.9], [7.4, 3.3, -6.1, 0xffc070, 0.9], [0, 1.6, -7.8, 0xffd890, 0.7]], tint: { S: 0x6a7078, W: 0x6a4630 },
    shadows: [[-5.6, -4.4, 1.9, 1.4, 0.3], [-6.6, -3.3, 1.4, 1.0, 1.1], [3.6, -5.2, 1.3, 0.9, -0.3], [6.3, -3.6, 2.4, 1.1, -0.75], [-3.6, -5.35, 2.4, 1.1, 0.12], [4.7, -5.5, 0.9, 0.9], [6.9, -1.9, 1.7, 1.1, -1.0]],
    pools: [[0, -4.4, 2.0, 5.2, 0, [0.17, 0.12, 0.05]], [-4.0, -5.0, 1.6, 3.6, 0.1, [0.12, 0.08, 0.03]], [4.0, -5.0, 1.6, 3.6, -0.1, [0.12, 0.08, 0.03]]] });

  return {
    propSlots: [[-3.4, -4.4], [3.4, -4.4], [-6.3, -1.0], [4.8, -3.2], [-6.0, 0.8], [6.0, 0.8]],
    update(now) { const t = now / 1000; hs.rotation.z = -Math.floor(t) * Math.PI / 30 - 0.02 * Math.exp(-(t % 1) * 12) * Math.sin((t % 1) * 60); hm.rotation.z = -0.35 - t / 1800 * Math.PI; car.position.y = 0.012 * Math.sin(t * 1.4);
      const step = Math.floor(t / 4), k = (t % 4) / 0.5; rows.forEach((r, i) => { const at = (step + (t % 4 > i * 0.35 ? 1 : 0)) % 3, u = Math.min(1, Math.max(0, k - i * 0.7)); if (at !== r.at) { r.at = at; r.pages.forEach((m, j) => { m.visible = j === at; }); } r.q.scale.y = k - i * 0.7 >= 0 && u < 1 ? Math.max(0.05, Math.abs(1 - 2 * u)) : 1; });
      const go = Math.floor(t / 9) % 2; if (go !== lit) { lit = go; lampC.forEach((c, i) => sig.setColorAt(i, lc.copy(c).multiplyScalar(i === go ? 1 : 0.12))); sig.instanceColor.needsUpdate = true; } },
  };
}
