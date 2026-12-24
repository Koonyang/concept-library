/* 중앙 홀 바닥(2026-12-24 리뉴얼): 쪽매 나무 + 금박 문장 원 + 둘레 돌판, 가구 밑 접지 그림자, 화로·달빛 웅덩이.
   실시간 그림자는 끈 채(stage.js SHADOWS) 부드러운 얼룩 판을 한 메시로 합쳐 가구를 바닥에 붙인다.
   단 무늬는 사분면 하나만 그려 거울 반복(MirroredRepeat)으로 편다 → 1024 한 장으로 가까이서도 또렷하다. */
import * as THREE from "three";
import { canvasTex, rng, cheapBump } from "./textures.js";

export const DAIS_R = 7.16;
const GOLD = "#d2a75c", GOLD_D = "#8a6636";

/* 사분면: (0,0) = 단 가운데, 오른쪽·아래로 DAIS_R 미터 */
const quarterTex = () => canvasTex("hallFloor", 1024, 1024, (x, S) => {
  const m = v => v / DAIS_R * S, R = rng(71), ring = (r, w, c) => { x.strokeStyle = c; x.lineWidth = m(w); x.beginPath(); x.arc(0, 0, m(r), 0, Math.PI / 2); x.stroke(); };
  /* 헤링본 쪽매: 45도로 엇갈린 널 */
  x.fillStyle = "#4a3547"; x.fillRect(0, 0, S, S);
  const pw = m(0.2), pl = pw * 4;
  x.save(); x.rotate(Math.PI / 4);
  for (let i = -12; i < 44; i++) for (let j = -14; j < 14; j++) {
    const bx = i * pw + j * pl, by = i * pw - j * pl;
    for (const v of [0, 1]) { const px = v ? bx : bx + pw, py = v ? by : by, w = v ? pw : pl, h = v ? pl : pw, k = 0.82 + R() * 0.36;
      x.fillStyle = `rgb(${92 * k | 0},${63 * k | 0},${78 * k | 0})`; x.fillRect(px, py, w, h);
      x.strokeStyle = "rgba(24,14,28,.75)"; x.lineWidth = 2; x.strokeRect(px, py, w, h);
      x.strokeStyle = "rgba(30,16,30,.28)"; x.lineWidth = 1; for (let q = 1; q < 4; q++) { x.beginPath(); if (v) { x.moveTo(px + w * q / 4 + R() * 3, py + 3); x.lineTo(px + w * q / 4 + R() * 3, py + h - 3); } else { x.moveTo(px + 3, py + h * q / 4 + R() * 3); x.lineTo(px + w - 3, py + h * q / 4 + R() * 3); } x.stroke(); } } }
  x.restore();
  /* 바깥 테: 짙은 나무 띠 + 금박 두 줄 + 마름모 */
  ring(6.72, 0.62, "#2c2036"); ring(6.4, 0.045, GOLD); ring(7.02, 0.045, GOLD); ring(6.46, 0.015, GOLD_D);
  for (let i = 0; i < 11; i++) { const a = (i + 0.5) / 11 * Math.PI / 2; x.save(); x.rotate(a); x.translate(m(6.72), 0);
    x.fillStyle = i % 2 ? GOLD_D : GOLD; x.beginPath(); x.moveTo(m(-0.17), 0); x.lineTo(0, m(-0.1)); x.lineTo(m(0.17), 0); x.lineTo(0, m(0.1)); x.fill();
    x.fillStyle = "#2c2036"; x.beginPath(); x.arc(0, 0, m(0.035), 0, 7); x.fill(); x.restore(); }
  /* 가운데 문장: 짙은 원 + 눈금 고리 + 별자리 + 여덟 갈래 별 */
  x.fillStyle = "#2a2140"; x.beginPath(); x.arc(0, 0, m(3.5), 0, 7); x.fill();
  const g = x.createRadialGradient(0, 0, m(0.8), 0, 0, m(3.5)); g.addColorStop(0, "rgba(120,92,170,.55)"); g.addColorStop(1, "rgba(40,30,66,0)"); x.fillStyle = g; x.beginPath(); x.arc(0, 0, m(3.5), 0, 7); x.fill();
  ring(3.5, 0.07, GOLD); ring(3.32, 0.018, GOLD); ring(2.94, 0.03, GOLD); ring(1.62, 0.035, GOLD); ring(1.5, 0.014, GOLD_D);
  for (let i = 0; i <= 45; i++) { const a = i / 45 * Math.PI / 2, big = i % 5 === 0; x.strokeStyle = big ? GOLD : GOLD_D; x.lineWidth = big ? 5 : 2.5; x.beginPath(); x.moveTo(Math.cos(a) * m(3.3), Math.sin(a) * m(3.3)); x.lineTo(Math.cos(a) * m(big ? 3.0 : 3.16), Math.sin(a) * m(big ? 3.0 : 3.16)); x.stroke(); }
  const star = (px, py, r, c) => { x.fillStyle = c; x.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = k % 2 ? r * 0.34 : r; x.lineTo(px + Math.cos(a) * q, py + Math.sin(a) * q); } x.closePath(); x.fill(); };
  const pts = [[2.62, 0.5], [2.2, 0.95], [2.42, 1.35], [1.72, 1.2], [1.5, 1.95], [0.95, 2.2], [0.62, 2.68]].map(p => p.map(m));
  x.strokeStyle = "rgba(210,167,92,.6)"; x.lineWidth = 2.5; x.beginPath(); [0, 1, 3, 4, 5, 6].forEach((k, i) => i ? x.lineTo(...pts[k]) : x.moveTo(...pts[k])); x.moveTo(...pts[1]); x.lineTo(...pts[2]); x.stroke();
  pts.forEach((p, i) => star(p[0], p[1], m(i % 3 ? 0.075 : 0.12), "#f0d49a"));
  /* 별 갈래: 축(0·90도)은 길게, 45도는 짧게. 반쪽만 밝게 칠해 각이 선 듯 보이게 */
  const ray = (a, L, w) => { const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [c * m(u) - s * m(v), s * m(u) + c * m(v)];
    for (const [v, col] of [[w, "#e0bb72"], [-w, "#8d6838"]]) { x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.lineTo(...P(0.62, v)); x.lineTo(...P(L, 0)); x.fill(); } };
  ray(Math.PI / 4, 1.46, 0.2); ray(0, 2.86, 0.24); ray(Math.PI / 2, 2.86, 0.24);
}, { wrap: THREE.MirroredRepeatWrapping });

/* 한가운데 펼친 책 문장(별 위 메달) */
const bookTex = () => canvasTex("hallBook", 512, 512, (x, S) => {
  const c = S / 2; x.clearRect(0, 0, S, S); x.fillStyle = "#241b3a"; x.beginPath(); x.arc(c, c, c - 6, 0, 7); x.fill();
  x.strokeStyle = GOLD; x.lineWidth = 12; x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(c, c, c - 26, 0, 7); x.stroke();
  for (const s of [-1, 1]) { x.save(); x.translate(c, c + 30); x.scale(s, 1);
    x.fillStyle = "#8d6838"; x.beginPath(); x.moveTo(0, 74); x.quadraticCurveTo(70, 40, 158, 62); x.lineTo(158, -62); x.quadraticCurveTo(70, -88, 0, -50); x.fill();
    x.fillStyle = "#f0dcae"; x.beginPath(); x.moveTo(0, 60); x.quadraticCurveTo(70, 24, 146, 46); x.lineTo(146, -72); x.quadraticCurveTo(70, -98, 0, -60); x.fill();
    x.strokeStyle = "rgba(110,78,44,.75)"; x.lineWidth = 5; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(20, -30 + i * 23); x.quadraticCurveTo(70, -58 + i * 23, 126, -42 + i * 23); x.stroke(); } x.restore(); }
  x.fillStyle = "#f4d58e"; x.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8 - Math.PI / 2, r = k % 2 ? 13 : k % 4 ? 30 : 52; x.lineTo(c + Math.cos(a) * r, c - 112 + Math.sin(a) * r); } x.fill();
}, { wrap: THREE.ClampToEdgeWrapping });

/* 가장자리가 풀린 네모. canvas 의 filter 는 Safari 가 몰라서 픽셀을 직접 계산한다 */
const softTex = () => canvasTex("softBox", 128, 128, (x, S) => { const im = x.createImageData(S, S), f = i => { const t = Math.min(1, Math.min(i + 0.5, S - i - 0.5) / (S * 0.36)); return t * t * (3 - 2 * t); };
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, v = f(i) * f(j) * 255; im.data[o] = im.data[o + 1] = im.data[o + 2] = v; im.data[o + 3] = 255; } x.putImageData(im, 0, 0); }, { wrap: THREE.ClampToEdgeWrapping, color: false });

/* 납작한 사각 판 여러 장을 한 메시로. q = [x, z, w, d, ry, 색(0~1 배열)] */
function quads(list, y, low = []) {   /* low: 낮은 바닥(y - 0.22)에 까는 것 */
  const nHigh = list.length; list = list.concat(low);
  const n = list.length, pos = new Float32Array(n * 18), uv = new Float32Array(n * 12), col = new Float32Array(n * 18), C = [[-1, 1], [1, 1], [1, -1], [-1, 1], [1, -1], [-1, -1]];
  list.forEach(([cx, cz, w, d, ry = 0, c = [1, 1, 1]], i) => C.forEach(([u, v], k) => { const lx = u * w / 2, lz = v * d / 2, o = i * 6 + k;
    pos.set([cx + lx * Math.cos(ry) + lz * Math.sin(ry), i < nHigh ? y : y - 0.22, cz - lx * Math.sin(ry) + lz * Math.cos(ry)], o * 3); uv.set([(u + 1) / 2, (v + 1) / 2], o * 2); col.set(c, o * 3); }));
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeBoundingSphere(); return g;
}
/* 접지 그림자: [x, z, 폭, 깊이, ry, 진하기 0~1] */
export function groundShadows(g, list, low = []) {
  const dark = q => q.map(([x, z, w, d, ry, k = 0.75]) => [x, z, w, d, ry, [k, k, k * 0.92]]);
  const m = new THREE.MeshBasicMaterial({ map: softTex(), vertexColors: true, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcColorFactor });   /* 바닥 × (1 − 얼룩) */
  const mesh = new THREE.Mesh(quads(dark(list), 0.016, dark(low)), m); mesh.name = "groundShadows"; mesh.renderOrder = 1; g.add(mesh); return mesh;
}
/* 빛 웅덩이(가산): [x, z, 폭, 깊이, ry, [r,g,b]] */
export function lightPools(g, list) {
  const m = new THREE.MeshBasicMaterial({ map: softTex(), vertexColors: true, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending });
  const mesh = new THREE.Mesh(quads(list, 0.02), m); mesh.name = "lightPools"; mesh.renderOrder = 1; g.add(mesh); return mesh;
}

/* 단 윗면 + 문장 + 둘레 돌판(단과 같은 높이: 가구·책장이 뜨지 않는다) */
export function hallFloor(g, K) {
  const disc = (r, y, tex, uv, o = {}) => { const geo = new THREE.CircleGeometry(r, 64), P = geo.attributes.position, U = geo.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, ...uv(P.getX(i), P.getY(i)));
    geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(P.count * 3).fill(1), 3));
    const m = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.7, vertexColors: true, roughness: 0.62, metalness: 0.12, ...o }); cheapBump(m); if (K.env) { m.envMap = K.env; m.envMapIntensity = 0.35; }
    const q = new THREE.Mesh(geo, m); q.rotation.x = -Math.PI / 2; q.position.y = y; q.renderOrder = -10 - y * 100; g.add(q); return q; };
  disc(DAIS_R, 0.005, quarterTex(), (x, y) => [x / DAIS_R, 1 + y / DAIS_R]).name = "hallFloor";   /* 아래 단 윗면보다 먼저 그려 가려진 픽셀을 다시 칠하지 않는다 */
  disc(0.78, 0.011, bookTex(), (x, y) => [0.5 + x / 1.56, 0.5 + y / 1.56]).name = "hallEmblem";
  let r = 7.62; [1.0, 1.1, 1.25, 1.4].forEach((w, k) => { const n = 30 + k * 4;   /* 둘레 돌판 네 겹 */
    for (let i = 0; i < n; i++) { const a = (i + (k % 2) * 0.5) / n * Math.PI * 2, geo = new THREE.RingGeometry(r + 0.02, r + w - 0.02, 2, 1, a + 0.02 / r, Math.PI * 2 / n - 0.04 / r); K.S.add(geo, i * 7 % 5 ? 0x6c6190 : 0x7c6f9c, [0, 0.002, 0], [-Math.PI / 2, 0, 0]); geo.dispose(); }
    r += w; });
  const base = new THREE.CylinderGeometry(13, 13, 0.1, 40); K.S.add(base, 0x2a2440, [0, -0.056, 0]); base.dispose();
}
