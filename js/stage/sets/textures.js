/* 코드로 그린 질감(2026-12-04): 외부 그림 파일 없이 캔버스로 만든다. 한 번 만들고 계속 쓴다(userData.keep).
   대부분 밝은 회색 무늬라 정점 색(부품 색)을 곱해 물들인다. 같은 그림을 bumpMap 으로도 써서 결이 빛에 도드라진다. */
import * as THREE from "three";

const cache = new Map();
export function canvasTex(key, w, h, draw, o = {}) {
  if (cache.has(key)) return cache.get(key);
  /* o.group: 같은 묶음은 한 장만 GPU 에 둔다(층 바닥 8장을 다 올려 두지 않음). 다시 오면 다시 그린다(0.1초 안쪽) */
  if (o.group) { const old = cache.get("@" + o.group); if (old) { cache.delete(old.key); old.t.dispose(); } }
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = o.wrap || THREE.RepeatWrapping; t.anisotropy = 4;
  if (o.color !== false) t.colorSpace = THREE.SRGBColorSpace;
  t.userData.keep = true; cache.set(key, t); if (o.group) cache.set("@" + o.group, { key, t }); return t;
}
export function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

/* 요철(bump)을 싸게(2026-12-24 최적화): three 기본은 픽셀마다 질감을 세 번 더 읽어 무대 한 장 그리는 시간의 40% 였다.
   요철 그림이 색 그림(map)과 같으므로 이미 읽은 색의 옆 픽셀 차이(dFdx·dFdy)로 같은 기울기를 구한다. map 과 bumpMap 이 같은 재질에만 쓴다 */
export function cheapBump(m) {
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_maps>",
    "normal = perturbNormalArb( - vViewPosition, normal, vec2( dFdx( sampledDiffuseColor.x ), dFdy( sampledDiffuseColor.x ) ) * bumpScale, faceDirection );"); };
  m.customProgramCacheKey = () => key + "|cheapBump"; return m;
}

/* 나뭇결: 세로로 흐르는 결 + 옹이 + 판 이음 */
export const woodTex = () => canvasTex("wood", 256, 256, (x, w, h) => {
  const R = rng(11); x.fillStyle = "#c4c4c4"; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const cx = R() * w, bw = 4 + R() * 14, v = 120 + R() * 70 | 0;   /* 굵은 결(나이테 띠) */
    x.fillStyle = `rgba(${v},${v},${v},${0.35 + R() * 0.3})`; x.beginPath(); for (let y = 0; y <= h; y += 8) x.lineTo(cx + Math.sin(y * 0.024 + i) * 6, y); for (let y = h; y >= 0; y -= 8) x.lineTo(cx + bw + Math.sin(y * 0.024 + i) * 6, y); x.fill(); }
  for (let i = 0; i < 120; i++) { const cx = R() * w, v = 90 + R() * 80 | 0; x.strokeStyle = `rgba(${v},${v},${v},${0.3 + R() * 0.4})`; x.lineWidth = 0.7 + R() * 1.4;   /* 가는 결 */
    x.beginPath(); for (let y = 0; y <= h; y += 8) x.lineTo(cx + Math.sin(y * 0.03 + i) * (2 + R() * 3), y); x.stroke(); }
  for (let i = 0; i < 3; i++) { const kx = R() * w, ky = R() * h; for (let r = 16; r > 2; r -= 3) { x.strokeStyle = "rgba(80,80,80,0.45)"; x.lineWidth = 1.2; x.beginPath(); x.ellipse(kx, ky, r * 0.6, r * 1.7, 0, 0, Math.PI * 2); x.stroke(); } }
  x.fillStyle = "rgba(60,60,60,0.6)"; x.fillRect(0, 0, 2.5, h); x.fillRect(w / 2, 0, 2, h);
});
/* 돌: 얼룩 + 잔금 */
export const stoneTex = () => canvasTex("stone", 256, 256, (x, w, h) => {
  const R = rng(23); x.fillStyle = "#bdbdbd"; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const v = 140 + R() * 110 | 0; x.fillStyle = `rgba(${v},${v},${v},0.35)`; const s = 1 + R() * 6; x.fillRect(R() * w, R() * h, s, s); }
  x.strokeStyle = "rgba(80,80,80,0.45)"; for (let i = 0; i < 10; i++) { x.lineWidth = 0.6 + R(); x.beginPath(); let px = R() * w, py = R() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (R() - 0.5) * 40; py += (R() - 0.5) * 40; x.lineTo(px, py); } x.stroke(); }
});
/* 벨벳·천: 고운 결 + 부드러운 얼룩 */
export const clothTex = () => canvasTex("cloth", 128, 128, (x, w, h) => {
  const R = rng(31); x.fillStyle = "#d0d0d0"; x.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 2) { x.fillStyle = `rgba(255,255,255,${0.05 + R() * 0.06})`; x.fillRect(0, y, w, 1); }
  for (let i = 0; i < 40; i++) { const g = x.createRadialGradient(R() * w, R() * h, 0, 0, 0, 0); const cx = R() * w, cy = R() * h, r = 8 + R() * 20, gr = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    gr.addColorStop(0, "rgba(120,120,120,0.18)"); gr.addColorStop(1, "rgba(120,120,120,0)"); x.fillStyle = gr; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
});
/* 금속: 머리카락 같은 결(브러시 자국) — 거칠기 변화용 */
export const metalTex = () => canvasTex("metal", 128, 128, (x, w, h) => {
  const R = rng(41); x.fillStyle = "#d8d8d8"; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 300; i++) { const v = 170 + R() * 85 | 0; x.fillStyle = `rgba(${v},${v},${v},0.4)`; x.fillRect(0, R() * h, w, 0.6 + R()); }
  for (let i = 0; i < 60; i++) { x.fillStyle = "rgba(90,90,90,0.25)"; x.fillRect(R() * w, R() * h, 2 + R() * 3, 2 + R() * 3); }
});
/* 책등 아틀라스: 가로 4칸 = 디자인 4가지. 가죽 결 + 금박 띠·제목 칸(밝은 부분이 금처럼 보이게 거의 흰색) */
export const spineTex = () => canvasTex("spine", 256, 256, (x, w, h) => {
  const R = rng(53), cw = w / 4;
  for (let c = 0; c < 4; c++) { const x0 = c * cw;
    x.fillStyle = "#bdbdbd"; x.fillRect(x0, 0, cw, h);
    for (let i = 0; i < 160; i++) { const v = 150 + R() * 80 | 0; x.fillStyle = `rgba(${v},${v},${v},0.35)`; x.fillRect(x0 + R() * cw, R() * h, 1 + R() * 3, 1 + R() * 2); }   /* 가죽 결 */
    const g = "rgba(255,240,200,0.95)", gd = "rgba(70,60,50,0.55)";
    const band = (y, t) => { x.fillStyle = gd; x.fillRect(x0, y - t / 2 - 1, cw, t + 2); x.fillStyle = g; x.fillRect(x0, y - t / 2, cw, t); };
    if (c === 0) { band(h * 0.1, 5); band(h * 0.16, 2); band(h * 0.84, 2); band(h * 0.9, 5); x.fillStyle = gd; x.fillRect(x0 + cw * 0.2, h * 0.3, cw * 0.6, h * 0.22); x.strokeStyle = g; x.lineWidth = 2; x.strokeRect(x0 + cw * 0.22, h * 0.31, cw * 0.56, h * 0.2); }
    if (c === 1) { for (const y of [0.2, 0.35, 0.5, 0.65, 0.8]) { x.fillStyle = "rgba(60,50,40,0.5)"; x.fillRect(x0, h * y - 4, cw, 8); x.fillStyle = "rgba(230,230,230,0.6)"; x.fillRect(x0, h * y - 4, cw, 2); } }   /* 가죽 마디(돋을 띠) */
    if (c === 2) { band(h * 0.08, 3); band(h * 0.92, 3); x.fillStyle = g; for (let k = 0; k < 4; k++) x.fillRect(x0 + cw * 0.3, h * (0.3 + k * 0.06), cw * 0.4, 3); x.beginPath(); x.arc(x0 + cw / 2, h * 0.65, cw * 0.18, 0, Math.PI * 2); x.fill(); }
    if (c === 3) { x.fillStyle = "rgba(240,240,240,0.9)"; x.fillRect(x0 + cw * 0.15, h * 0.22, cw * 0.7, h * 0.16); x.fillStyle = "rgba(60,60,60,0.6)"; for (let k = 0; k < 3; k++) x.fillRect(x0 + cw * 0.25, h * (0.25 + k * 0.04), cw * 0.5, 2); band(h * 0.88, 4); }
    x.fillStyle = "rgba(0,0,0,0.35)"; x.fillRect(x0, 0, 3, h); x.fillRect(x0 + cw - 3, 0, 3, h);   /* 둥근 책등 가장자리 그늘 */
  }
});
/* 무늬 없는 흰 칠(K.P·KayKit 소품이 나무·돌과 같은 셰이더를 쓰게 — 셰이더 종류가 늘면 처음 그릴 때 컴파일이 길어짐) */
export const whiteTex = () => canvasTex("white", 4, 4, (x, w, h) => { x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); });
/* 책 윗면(종이 단면): 가는 줄 */
export const pagesTex = () => canvasTex("pages", 64, 64, (x, w, h) => {
  x.fillStyle = "#e9dfc6"; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) { x.fillStyle = "rgba(150,130,100,0.35)"; x.fillRect(0, y, w, 1); }
});

/* 반사용 환경: 위는 세트 빛 색으로 밝고 아래는 어두운 둥근 방 + 빛 덩어리 몇 개. PMREM 으로 흐려 금속·니스에 비친다 */
export function makeEnv(renderer, T) {
  const key = "env:" + T.key[0] + ":" + T.bg + ":" + T.spot;
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d");
  const col = v => "#" + new THREE.Color(v).getHexString(), gr = x.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, col(new THREE.Color(T.key[0]).multiplyScalar(0.55))); gr.addColorStop(0.5, col(new THREE.Color(T.amb[0]).multiplyScalar(0.6))); gr.addColorStop(1, col(T.bg));
  x.fillStyle = gr; x.fillRect(0, 0, 256, 128);
  for (const [u, v, r, cc] of [[0.25, 0.3, 18, T.spot], [0.6, 0.25, 14, T.key[0]], [0.85, 0.35, 10, T.rim[0]], [0.45, 0.4, 8, T.foot]]) {
    const g = x.createRadialGradient(u * 256, v * 128, 0, u * 256, v * 128, r); g.addColorStop(0, col(cc)); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 128); }
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose();
  env.userData.keep = true; cache.set(key, env); return env;
}
