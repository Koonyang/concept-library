/* 무대 세트 꾸미기 공용(2026-12-24): 중앙 홀에서 쓴 방식을 전투 층도 같이 쓴다.
   dress(g, K, kind, o) = 문장 바닥(floor-art.js) + 접지 그림자 + 등불 둘레 빛·빛 웅덩이 + 책장 빈칸 소품 + 조각 모델(set-models.js). */
import * as THREE from "three";
import { mtx } from "./kit.js";
import { groundShadows, lightPools } from "./hall-floor.js";
import { floorArt } from "./floor-art.js";
import { attachModels } from "./set-models.js";

let glowT = null;
export function glowTex() {
  if (glowT) return glowT;
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64); glowT = new THREE.CanvasTexture(c); glowT.userData.keep = true; glowT.colorSpace = THREE.SRGBColorSpace; return glowT;
}

/* 둥근 빛 여러 개를 점 한 묶음으로(그리기 1번). [x, y, z, 색, 세기] */
export function glows(g, list, size, name) {
  const n = list.length, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), c = new THREE.Color();
  list.forEach(([x, y, z, h, k = 1], i) => { pos.set([x, y, z], i * 3); c.set(h).multiplyScalar(k); col.set([c.r, c.g, c.b], i * 3); });
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const q = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowTex(), vertexColors: true, size, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); q.name = name; g.add(q); return q;
}
/* 책장 빈칸에 소품 */
const DECO = [["globe", 0.5], ["candle", 1.7], ["scrolls", 1.15], ["frame", 1.4], ["candle", 1.5], ["scrolls", 1.0], ["tea", 1.3], ["globe", 0.42]];
export function fillGaps(K, list, glow) { K.gaps.forEach((m, i) => { const [n, s] = DECO[i % DECO.length]; list.push([n, new THREE.Matrix4().multiplyMatrices(m, mtx([0, 0, 0.02], [0, (i % 3 - 1) * 0.3, 0], s))]);
  if (n === "candle") { const p = new THREE.Vector3(0, 0.36 * s, 0.1).applyMatrix4(m); glow.push([p.x, p.y, p.z, 0xff9a4a, 0.7]); } }); }

export const LOW = -0.22;   /* 단 둘레 바닥 높이(kit.js dais) */
/* 단 위인가: 네모 단은 13.4×12.4, 나머지는 반지름 7.3 */
export const onDais = (K, x, z) => K.shape === "square" ? Math.abs(x) < 6.9 && z > -5.4 && z < 7.3 : Math.hypot(x, z) < 7.2;
/* 바닥에 놓는 행렬: 단 밖이면 낮은 바닥까지 내린다 */
export const put = (K, x, z, ry = 0, s = 1, y = 0) => mtx([x, y + (onDais(K, x, z) ? 0 : LOW), z], [0, ry, 0], s);

/* o: list [이름, 행렬] · lamps [x,y,z,색,세기] · pools(lightPools 형식) · shadows(groundShadows 형식, 더 넣을 것) · tint {S,W} · glow 등불 빛 크기 */
export function dress(g, K, kind, o = {}) {
  const list = (o.list || []).slice(), lamps = (o.lamps || []).slice(), sh = [], low = [];
  floorArt(g, K, kind);
  /* KayKit 소품: 단 밖은 내려놓고, 바닥에 닿은 것마다 그림자 */
  for (const q of K.kkList) { const up = onDais(K, q.x, q.z); if (!up) q.y = (q.y || 0) + LOW; const y = q.y || 0;
    if (y < 0.1 && !/rug|banner|keyring/.test(q.name)) { const w = Math.min(2, 0.55 + (q.h || 1) * 0.75); (up ? sh : low).push([q.x, q.z, w, w, q.ry || 0]); } }
  for (const [x, z, w, d, ry, k] of o.shadows || []) (onDais(K, x, z) ? sh : low).push([x, z, w, d, ry || 0, k]);
  for (const { m, w, d } of K.shelfAt) { const p = new THREE.Vector3(0, 0, d / 2 + 0.25).applyMatrix4(m); (onDais(K, p.x, p.z) ? sh : low).push([p.x, p.z, w + 0.5, 1.5, Math.atan2(m.elements[8], m.elements[10]), 0.8]); }
  groundShadows(g, sh, low);
  fillGaps(K, list, lamps);
  if (lamps.length) glows(g, lamps, o.glow || 1.5, "lampGlow");
  if (o.pools) lightPools(g, o.pools);
  if (list.length) K.waits.push(attachModels(g, K, list, { from: ["hall", "floors"], name: "dress", tint: o.tint }));
}
