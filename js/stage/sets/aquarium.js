/* 수조 서고(2026-12-25 작업장): 뒷벽 전체가 커다란 수조. 유리 너머로 가라앉은 책장 사이를 물고기 떼와 해파리, 가끔 커다란 고래가 지나간다(세트의 얼굴).
   양옆은 책장과 놋쇠 관·밸브, 발밑은 파도 모자이크 원판. 깊은 청록 + 물결 빛. 움직임: 물고기·해파리·거품·고래, 바닥에 어른거리는 물빛. */
import * as THREE from "three";
import { dress, put } from "./dress.js";
import { facePanels } from "./floor-art.js";
import { canvasTex, rng } from "./textures.js";

export const T = {
  bg: 0x04121a, fog: [0x072029, 12, 29],
  floor: 0x35545c, floorEdge: 0x1c343c, shelf: 0x2a3238, column: 0x3a5a62,
  books: [0x2f7a80, 0xd8c890, 0x24485a, 0xb05a4a, 0x5a8a78],
  amb: [0x1e5060, 1.0], key: [0xd8f4ff, 1.1], rim: [0x50e0d8, 0.8],
  spark: 0x9ff0f0, dust: 0xb8f0f0, foot: 0xb8f0ec, spot: 0xa8ecf0, pool: 0.3,
  lights: [[0, 2.7, -6.8, 0x60d8e8, 2.8, 11], [-5.4, 2.6, -4.8, 0xffc890, 1.7, 9], [5.4, 2.6, -4.8, 0xffc890, 1.7, 9]], flicker: false,
};
const BRASS = 0xb8904c, STONE = 0x30484f, STONE_L = 0x4a6a70, CORAL = [0xd8685a, 0xe0a060, 0xb0587a];

/* 물고기 한 마리(앞 = +x): 몸·꼬리·지느러미 */
function fish(P, c, c2) {
  const b = new THREE.OctahedronGeometry(0.5, 1); P.add(b, c, [0, 0, 0], [0, 0, 0], [1, 0.52, 0.26]); b.dispose();
  const t = new THREE.ConeGeometry(0.3, 0.42, 3); P.add(t, c2, [-0.6, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 0.25]); t.dispose();
  const f = new THREE.ConeGeometry(0.16, 0.34, 3); P.add(f, c2, [-0.02, 0.28, 0], [0, 0, 0.7], [1, 1, 0.3]); f.dispose(); P.box(0x10181c, 0.32, 0.06, 0.1, 0.07, 0.07, 0.03);
}

export function build(g, K) {
  const { P, G, S, M, R } = K;
  K.dais("round");

  /* ---- 수조: 물 그림 + 놋쇠 창살 + 돌 테 ---- */
  const GW = 10.4, GH = 4.9, GY = 2.75, BZ = -10.6, FZ = -8.7;
  facePanels(g, "sea", [[new THREE.PlaneGeometry(GW + 3.2, GH + 1.4), [0, 0, 1, 1], 0, GY, BZ]], 1.15);
  S.box(STONE, 0, 0.0, FZ, GW + 1.2, 0.62, 0.9); S.box(STONE_L, 0, 0.34, FZ + 0.1, GW + 1.3, 0.1, 0.95); S.box(STONE, 0, GY + GH / 2 + 0.55, FZ, GW + 1.2, 1.1, 0.7);
  for (const s of [-1, 1]) { K.column(s * (GW / 2 + 0.35), FZ + 0.25, 5.6, 0.34, STONE_L); S.box(STONE, s * 8.6, 3.4, FZ - 0.2, 6.0, 7.4, 0.4); }
  for (const x of [-3.45, -1.15, 1.15, 3.45]) { M.box(BRASS, x, GY, FZ + 0.1, 0.09, GH, 0.12); for (const y of [0.9, 2.75, 4.6]) { const q = new THREE.CylinderGeometry(0.1, 0.1, 0.1, 8); M.add(q, BRASS, [x, y, FZ + 0.18], [Math.PI / 2, 0, 0]); q.dispose(); } }
  M.box(BRASS, 0, 0.44, FZ + 0.1, GW, 0.1, 0.14); M.box(BRASS, 0, GY + GH / 2 - 0.02, FZ + 0.1, GW, 0.12, 0.14); M.box(BRASS, 0, 3.55, FZ + 0.1, GW, 0.06, 0.1);
  for (let i = 0; i < 4; i++) { const x = -3.45 + i * 2.3, q = new THREE.TorusGeometry(1.1, 0.05, 4, 16, Math.PI); if (i < 3) M.add(q, BRASS, [x + 1.15, 3.55, FZ + 0.1]); q.dispose(); }
  /* 물속: 가라앉은 책장·산호(유리 뒤) */
  for (const [x, z, r, h] of [[-4.2, -10.0, 0.14, 2.6], [-2.4, -10.2, -0.1, 1.9], [2.9, -10.1, 0.2, 2.3], [4.5, -9.9, -0.12, 2.9]]) { const m = new THREE.Matrix4().makeRotationZ(r).setPosition(x, 0.1, z); K.shelf(m, { w: 1.3, h, rows: 3, d: 0.35, frame: 0x14343c, trim: 0x1f4a52, fill: 0.7 }); }
  const tmp = new THREE.Object3D(), many = (geo, mat, n, name) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.name = name; g.add(m); return m; };
  const wa = K.parts(); for (let k = 0; k < 6; k++) { const l = new THREE.OctahedronGeometry(0.16, 0); wa.add(l, k % 3 ? 0x2f8a6a : 0x4aa08a, [Math.sin(k * 1.4) * 0.09, 0.2 + k * 0.27, 0], [0, k, 0], [0.55, 1.3, 0.3]); l.dispose(); }
  const weeds = Array.from({ length: 9 }, (_, i) => [-4.7 + i * 1.17 + (R() - 0.5) * 0.5, -9.35 - R() * 0.6, 0.65 + R() * 0.5]), weed = many(wa.mesh(K.solid()).geometry, K.solid(), 9, "weed");
  for (let i = 0; i < 11; i++) { const c = CORAL[i % 3], x = -4.6 + i * 0.93, q = new THREE.IcosahedronGeometry(0.2 + R() * 0.14, 0); P.add(q, c, [x, 0.45, -9.2 - R() * 0.3], [R() * 3, R() * 3, 0]); q.dispose(); }
  /* 물고기 떼: 같은 떼는 한 메시, 떼마다 느린 타원 길 */
  const schools = [[0xf0a050, 0xe06a3a, 9, 0.38, 2.1, 3.4, 0.21], [0x9fe8f0, 0x50a8c8, 11, 0.26, 3.6, 2.9, -0.3]].map(([c, c2, n, s, y, rx, sp], k) => { const list = [], a = K.parts(); a.ao = false; fish(a, c, c2); const m = many(a.mesh(K.solid()).geometry, K.solid(), k ? n : n + 2, "school" + k); for (let i = 0; i < n; i++) { list.push({ s: s * (0.8 + R() * 0.5), d: i * 0.2 + R() * 0.12, dy: (R() - 0.5) * 0.9, dz: R() * 0.5, ph: R() * 6 }); } return { m, list, y, rx, sp, k }; });
  /* 해파리 */
  const jm = new THREE.MeshBasicMaterial({ color: 0xa8d8ff, transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false, side: THREE.DoubleSide }), jp = K.parts(); jp.ao = false; { const b = new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); jp.add(b, 0xffffff, [0, 0, 0]); b.dispose(); for (let k = 0; k < 6; k++) { const t = new THREE.CylinderGeometry(0.05, 0.02, 1.6, 4, 1); jp.add(t, 0xffffff, [Math.cos(k * 1.05) * 0.6, -0.8, Math.sin(k * 1.05) * 0.6]); t.dispose(); } }
  const jellies = [[-3.0, 3.6, 0.34], [0.5, 4.3, 0.26], [3.4, 2.6, 0.3]], jelly = many(jp.mesh(jm).geometry, jm, 3, "jelly");
  /* 고래(그림자 같은 큰 몸, 가끔 지나감) */
  const whale = new THREE.Group(), wp = K.parts(); wp.ao = false; { const b = new THREE.IcosahedronGeometry(1, 2); wp.add(b, 0x1a4656, [0, 0, 0], [0, 0, 0], [2.1, 0.66, 0.5]); wp.add(b, 0x4a8a94, [0.3, -0.2, 0.06], [0, 0, 0], [1.6, 0.5, 0.48]); b.dispose(); const t = new THREE.ConeGeometry(0.42, 1.7, 7); wp.add(t, 0x1a4656, [-2.3, 0.12, 0], [0, 0, Math.PI / 2 - 0.12], [1, 1, 0.7]); t.dispose(); for (const s of [-1, 1]) { const f = new THREE.ConeGeometry(0.3, 0.95, 3); wp.add(f, 0x1a4656, [-3.05, 0.28 + s * 0.3, 0], [0, 0, Math.PI / 2 - s * 0.9], [1, 1, 0.25]); f.dispose(); } const f = new THREE.ConeGeometry(0.26, 0.9, 3); wp.add(f, 0x163c4a, [0.5, -0.62, 0.3], [0.3, 0, 2.6], [1, 1, 0.3]); f.dispose(); wp.box(0xf0f0e0, 1.35, 0.02, 0.4, 0.09, 0.09, 0.05); }
  whale.add(wp.mesh(K.solid())); whale.position.set(-12, 3.4, -10.3); g.add(whale);
  /* 거품 */
  const bn = 46, bp = new Float32Array(bn * 3), bs = Array.from({ length: bn }, (_, i) => ({ x: [-3.9, -1.2, 2.2, 4.4][i % 4] + (R() - 0.5) * 0.3, z: -9.1 - R() * 0.6, o: R(), v: 0.12 + R() * 0.1 })), bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(bp, 3));
  const bub = new THREE.Points(bg, new THREE.PointsMaterial({ color: 0xd8ffff, size: 0.07, transparent: true, opacity: 0.8, depthWrite: false, fog: false, toneMapped: false })); bub.frustumCulled = false; bub.name = "bubbles"; g.add(bub);

  /* ---- 양옆: 책장 + 놋쇠 관·밸브 ---- */
  K.shelfArc(10.0, 1.5, [-0.98, -0.78, 0.78, 0.98], { h: 4.5, rows: 4, frame: 0x1e262b, trim: 0x46606a, deco: true });
  for (const s of [-1, 1]) { const x = s * 6.15, z = -7.9; for (const [dx, r] of [[0, 0.13], [s * 0.42, 0.09]]) { const c = new THREE.CylinderGeometry(r, r, 5.6, 10); M.add(c, BRASS, [x + dx, 2.6, z]); c.dispose(); for (const y of [0.7, 2.4, 4.2]) { const k = new THREE.CylinderGeometry(r * 1.5, r * 1.5, 0.12, 10); M.add(k, BRASS, [x + dx, y, z]); k.dispose(); } }
    const v = new THREE.TorusGeometry(0.24, 0.035, 5, 16); P.add(v, 0xb04038, [x, 1.55, z + 0.28]); v.dispose(); for (let i = 0; i < 2; i++) P.box(0xb04038, x, 1.55, z + 0.28, 0.46, 0.04, 0.03, [0, 0, i * Math.PI / 2]); const gz = new THREE.CylinderGeometry(0.2, 0.2, 0.08, 16); M.add(gz, BRASS, [x, 3.1, z + 0.2], [Math.PI / 2, 0, 0]); gz.dispose(); G.add(new THREE.CircleGeometry(0.155, 16), 0xd8f8f0, [x, 3.1, z + 0.25]); P.box(0x20282c, x + 0.03, 3.14, z + 0.26, 0.02, 0.13, 0.01, [0, 0, -0.6]); }

  /* ---- 잠수 투구(왼쪽 받침 위) · 어항(오른쪽) · 조개 ---- */
  { const x = -5.2, z = -4.6; S.box(STONE_L, x, 0.4, z, 0.8, 0.8, 0.8, [0, 0.3, 0]); S.box(STONE, x, 0.82, z, 0.95, 0.08, 0.95, [0, 0.3, 0]); const h = new THREE.IcosahedronGeometry(0.42, 2); M.add(h, BRASS, [x, 1.42, z]); h.dispose(); const b = new THREE.CylinderGeometry(0.34, 0.52, 0.24, 16); M.add(b, BRASS, [x, 1.0, z]); b.dispose();
    for (const a of [0.3, -1.1, 1.7]) { const w = new THREE.TorusGeometry(0.17, 0.045, 5, 16), dx = Math.sin(a), dz = Math.cos(a); M.add(w, 0xd8b060, [x + dx * 0.38, 1.44, z + dz * 0.38], [0, a, 0]); w.dispose(); const l = new THREE.CircleGeometry(0.15, 14); P.add(l, 0x16323a, [x + dx * 0.41, 1.44, z + dz * 0.41], [0, a, 0]); l.dispose(); } }
  const bm = new THREE.MeshBasicMaterial({ color: 0x9fe0f0, transparent: true, opacity: 0.2, toneMapped: false, depthWrite: false }), bowls = K.parts(), bowlAt = []; bowls.ao = false; for (const [x, z, y, s] of [[5.3, -4.5, 0.82, 1], [6.4, -3.1, 0.6, 0.75]]) { K.W.box(0x4a3a34, x, y / 2, z, 0.62 * s, y, 0.62 * s, [0, 0.4, 0]); const b = new THREE.SphereGeometry(0.36 * s, 16, 10, 0, Math.PI * 2, 0.55); bowls.add(b, 0xffffff, [x, y + 0.33 * s, z]); b.dispose(); bowlAt.push([x, y + 0.32 * s, z, s]); }
  g.add(bowls.mesh(bm, "bowls")); const fishN = schools[0].list.length, bowlFish = schools[0].m;   /* 어항 물고기 둘은 첫 떼의 남는 자리 */
  for (const [x, z, c, r] of [[-4.3, -5.5, 0xf0d8c0, 0.4], [4.1, -5.7, 0xe8b8a8, 1.4], [-6.6, -2.2, 0xd8c8e0, 0.9]]) for (let i = 0; i < 5; i++) { const q = new THREE.ConeGeometry(0.07, 0.42, 4); P.add(q, c, [x + Math.sin(r) * (i - 2) * 0.02 + (i - 2) * 0.09, 0.17, z], [0.5, 0, (2 - i) * 0.35]); q.dispose(); }

  /* ---- 바닥에 어른거리는 물빛 ---- */
  const ct = canvasTex("caustic", 256, 256, (x, N) => { const r = rng(61); x.fillStyle = "#000"; x.fillRect(0, 0, N, N); x.lineCap = "round"; for (let q = 0; q < 34; q++) { const a = r() * N, b = r() * N, e = 24 + r() * 34; x.strokeStyle = `rgba(160,240,255,${0.16 + r() * 0.25})`; x.lineWidth = 1.5 + r() * 3; for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { x.beginPath(); for (let k = 0; k <= 7; k++) { const t = k / 7 * Math.PI * 2, d = e * (0.75 + 0.35 * Math.sin(t * 3 + q)); const px = a + ox + Math.cos(t) * d, py = b + oy + Math.sin(t) * d; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } } });
  const waves = [0].map(i => { const t = ct.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3.2 + i, 3.2 + i); t.needsUpdate = true; const m = new THREE.Mesh(new THREE.CircleGeometry(7.1, 48), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.renderOrder = 1; m.name = "caustic" + i; g.add(m); return t; });

  K.kk("F:armchair_pillows", 6.9, -5.0, { h: 1.0, ry: -0.7 });
  const list = [["bookpile", put(K, -4.0, -6.1, 0.5)], ["ladder", put(K, -7.0, -6.3, 0.5)], ["scrolls", put(K, 4.3, -6.2)], ["openbook", put(K, -5.9, -3.4, 0.7)], ["cart", put(K, 7.2, -1.9, -1.1)]];
  dress(g, K, "aquarium", { list, glow: 2, lamps: [[-6.15, 3.1, -7.5, 0x9ff0e0, 0.6], [6.15, 3.1, -7.5, 0x9ff0e0, 0.6], [5.3, 1.15, -4.4, 0x9fe0ff, 0.7], [6.4, 0.85, -3.0, 0x9fe0ff, 0.5]], tint: { S: 0x4a6a70, W: 0x4a3a34 },
    shadows: [[-5.2, -4.6, 1.5, 1.5, 0.3], [5.3, -4.5, 1.2, 1.2], [6.4, -3.1, 1.0, 1.0], [-4.3, -5.5, 0.8, 0.5], [4.1, -5.7, 0.8, 0.5], [-6.6, -2.2, 0.8, 0.5], [7.2, -1.9, 1.7, 1.1, -1.1]],
    pools: [[0, -4.2, 4.2, 5.4, 0, [0.03, 0.12, 0.13]]] });

  return {
    propSlots: [[-3.0, -5.2], [3.0, -5.2], [-6.4, -1.0], [4.8, -2.8], [-6.0, 0.8], [6.0, 0.8]],
    update(now) { const t = now / 1000;
      for (const s of schools) { s.list.forEach((f, i) => { const a = t * s.sp + s.k * 2.1 + (s.sp > 0 ? -f.d : f.d), x = Math.cos(a) * s.rx, dir = -Math.sin(a) * s.sp; tmp.position.set(x, s.y + f.dy + Math.sin(a * 2 + s.k) * 0.35, -9.55 + Math.sin(a) * 0.45 + f.dz * 0.3); tmp.rotation.set(0, (dir > 0 ? 0 : Math.PI) + Math.sin(t * 9 + f.ph) * 0.16, 0); tmp.scale.setScalar(f.s); tmp.updateMatrix(); s.m.setMatrixAt(i, tmp.matrix); }); s.m.instanceMatrix.needsUpdate = true; }
      const at = (m, i, x, y, z, ry, sx, sy = sx, sz = sx, rx = 0) => { tmp.position.set(x, y, z); tmp.rotation.set(rx, ry, 0); tmp.scale.set(sx, sy, sz); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); m.instanceMatrix.needsUpdate = true; };
      jellies.forEach(([x, y, s], i) => { const b = Math.sin(t * 1.7 + i * 2); at(jelly, i, x, y + 0.35 * Math.sin(t * 0.33 + i) + 0.05 * b, -9.5, 0, s * (1 + 0.14 * b), s * (1 - 0.18 * b), s * (1 + 0.14 * b)); });
      const w = (t % 46) / 26; whale.visible = w < 1; if (w < 1) { whale.position.set(-9.5 + 19 * w, 3.1 + 0.5 * Math.sin(w * 5), -10.25); whale.rotation.z = 0.1 * Math.cos(w * 5); }
      weeds.forEach(([x, z, h], i) => at(weed, i, x, 0.35, z, i, 1, h * (1 + 0.05 * Math.sin(t * 1.3 + i)), 1, 0.12 * Math.sin(t * 0.9 + i)));
      for (let i = 0; i < bn; i++) { const b = bs[i], k = (b.o + t * b.v) % 1; bp[i * 3] = b.x + Math.sin(k * 14 + i) * 0.06; bp[i * 3 + 1] = 0.5 + k * 4.7; bp[i * 3 + 2] = b.z; } bg.attributes.position.needsUpdate = true;
      bowlAt.forEach(([x, y, z, s], i) => { const a = t * 0.8 + i * 2; at(bowlFish, fishN + i, x + Math.cos(a) * 0.15 * s, y, z + Math.sin(a) * 0.15 * s, -a - Math.PI / 2, 0.24 * s); });
      waves[0].offset.set(t * 0.012, t * 0.009); },
  };
}
