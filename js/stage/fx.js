/* 무대 이펙트 조각들 + 책장별 전용 연출 등록.
   registerFx(pageId, async ctx => {...})  — 등록된 책장이 쓰인 교환은 등급 연출 대신 이 함수가 연출한다.
   ctx = {stage, ev, a:Figure, b:Figure|null, target:Figure, fast, wait(ms), burst(pos,color,n), flash(pos,color), shake(amp), hitAt:Promise} */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

export const CUSTOM_FX = new Map();
export function registerFx(pageId, fn) { CUSTOM_FX.set(pageId, fn); }

export const TIERS = ["N", "R", "SR", "SSR", "L"];   /* L = 전설: SSR 연출 + 금빛 + 책장마다 전용 연출(LEGEND_FX) */
export const tierRank = t => Math.max(0, TIERS.indexOf(t));

/* 이펙트들은 stage 가 주는 add(obj, life, step) 로 붙는다: step(k:0→1, dt) 를 매 프레임, k=1 이면 지운다.
   빛은 fx.light(color, distance, worldPos) 로 무대의 빛 묶음에서 빌린다(없으면 null — 빛 없이 진행).
   점광원 수가 바뀌면 three.js 가 모든 셰이더를 다시 만들어 연출 도중 멈칫하므로 새 PointLight 를 만들지 않는다. */
const borrow = (fx, color, dist, pos) => (fx.light ? fx.light(color, dist, pos) : null);
const tetra = new THREE.TetrahedronGeometry(0.07, 0); tetra.userData.keep = true;   /* 공유: 지우지 않음 */
export function burst(fx, pos, color, n = 14, spread = 1.5) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true });
  const g = new THREE.Group(); g.position.copy(pos);
  const parts = []; for (let i = 0; i < n; i++) { const s = new THREE.Mesh(tetra, m); const a = i / n * Math.PI * 2 + Math.random() * 0.3;
    parts.push({ s, d: new THREE.Vector3(Math.cos(a), Math.sin(a) * 0.7 + 0.2, (Math.random() - 0.5) * 0.6).multiplyScalar(spread * (0.7 + Math.random() * 0.6)) }); g.add(s); }
  fx.add(g, 450, k => { parts.forEach(({ s, d }) => { s.position.copy(d).multiplyScalar(k); s.rotation.set(k * 6, k * 4, 0); }); m.opacity = 1 - k; }, () => m.dispose());
}
export function flash(fx, pos, color, size = 1.6) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true }), s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 0), m); s.position.copy(pos);
  const L = borrow(fx, color, 6, pos.clone().add(new THREE.Vector3(0, 0, 0.6)));
  const g = new THREE.Group(); g.add(s);
  fx.add(g, 380, k => { s.scale.setScalar(0.4 + k * size); m.opacity = 1 - k; if (L) L.intensity = (1 - k) * 4; }, () => { s.geometry.dispose(); m.dispose(); L && L.release(); });
}
export function ring(fx, pos, color, size = 3) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide }), r = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 4, 24), m);
  r.position.copy(pos); r.rotation.x = Math.PI / 2;
  fx.add(r, 600, k => { r.scale.setScalar(1 + k * size); m.opacity = 1 - k; }, () => { r.geometry.dispose(); m.dispose(); });
}
/* 쓰러진 자리에서 조각이 흩어진다 */
export function fragments(fx, pos, colors, n = 26) {
  const g = new THREE.Group(); g.position.copy(pos);
  const mats = colors.map(c => new THREE.MeshStandardMaterial({ color: c, flatShading: true, transparent: true }));
  const parts = []; for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(0.08 + Math.random() * 0.08, 0), mats[i % mats.length]);
    const a = i * 2.39, sp = 0.6 + (i % 5) * 0.25; parts.push({ s, v: new THREE.Vector3(Math.cos(a) * sp * 1.4, 1.8 * sp, Math.sin(a) * sp), y0: 0.4 + (i % 7) * 0.15 }); g.add(s); }
  fx.add(g, 1100, k => { parts.forEach(({ s, v, y0 }) => { s.position.set(v.x * k, y0 + v.y * k - 2.6 * k * k, v.z * k); s.rotation.set(k * 8, k * 5, 0); s.scale.setScalar(1 - k * 0.7); });
    mats.forEach(m => m.opacity = 1 - Math.max(0, k - 0.6) / 0.4); }, () => { parts.forEach(p => p.s.geometry.dispose()); mats.forEach(m => m.dispose()); });
}
/* 책이 빛나며 떨어져 바닥에 놓인다. coverUrl 은 손님 책 표지(큐 양 제공 그림) */
const texCache = new Map();
/* 표지 텍스처는 url 마다 한 번만 읽어 계속 같이 쓴다(dropBook·burnBook 공용, 지우지 않음) */
function coverTex(url, onLoad) {
  if (!url) return null; let tex = texCache.get(url);
  if (!tex) { tex = new THREE.TextureLoader().load(url, t => onLoad && onLoad(t)); tex.colorSpace = THREE.SRGBColorSpace; texCache.set(url, tex); }
  return tex;
}
/* 책 표지를 미리 받아 GPU 에 올려 둔다(쓰러지는 순간 그림 풀기·올리기로 멈칫하지 않게). upload(tex) = renderer.initTexture */
export function preloadCover(url, upload) { if (!url || texCache.has(url)) return; coverTex(url, t => { try { upload && upload(t); } catch (e) { /* 무시 */ } }); }
export function dropBook(fx, pos, coverUrl, glowColor, ms = 1100) {
  const book = new THREE.Group();
  const tex = coverTex(coverUrl);
  const side = new THREE.MeshStandardMaterial({ color: 0x5a3a28, flatShading: true });
  const top = new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, emissive: glowColor, emissiveIntensity: 0.25 });
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.8), [side, side, top, side, side, side]);
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.74), new THREE.MeshStandardMaterial({ color: 0xefe6cf }));
  pages.position.set(0.02, 0.005, 0); book.add(pages, cover);
  let L = borrow(fx, glowColor, 5, pos.clone().add(new THREE.Vector3(0, 0.7, 0.3)));
  const g = new THREE.Group(); g.add(book); g.position.copy(pos);
  const fall = 0.62;
  fx.add(g, ms + 2600, (k, _dt, el) => {
    const t = el / ms;   /* 낙하 진행 */
    if (t < fall) { const q = t / fall; book.position.y = 3.2 - 3.1 * q * q; book.rotation.set((1 - q) * 2.4, el / 600, (1 - q) * 1.2); if (L) L.intensity = q * 2.2; }
    else { const s = (el - fall * ms) / 1000; book.position.y = 0.1 + Math.sin(s * 18) * Math.exp(-s * 7) * 0.08; book.rotation.set(0, el / 1600, 0); /* 빛은 놓인 뒤 1.2초에 꺼지고 돌려준다(다음 타격 빛이 쓰게) */
      if (L) { if (s < 1.2) L.intensity = 2.2 * (1 - s / 1.2); else { L.release(); L = null; } } }
  }, () => { cover.geometry.dispose(); pages.geometry.dispose(); side.dispose(); top.dispose(); L && L.release(); });
  return g;
}

/* 기프트 발동(2026-12-12 큐 양: 자세히 안 보면 모를 만큼): 몸에 지닌 것이 잠깐 깨어나듯, 가슴께에서 작은 빛 알갱이 몇 개가
   천천히 스며 나와(페이드 인) 몸을 따라 조금 떠오르다 흩어진다. 숫자·글자·소리·몸짓 없음. at() = 그 사서의 지금 발밑 위치, h = 키 */
export const GIFT_MOTE_MS = 1100;
export function giftMotes(fx, at, h = 1.6) {
  const n = 7, geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), seed = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.random() * 0.6; seed.push({ a, r: 0.26 + Math.random() * 0.14, y: h * (0.32 + Math.random() * 0.22), up: 0.22 + Math.random() * 0.2, d: Math.random() * 0.25 }); }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ map: glowTex(), color: 0xffe2a0, size: 0.3, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const pts = new THREE.Points(geo, m); pts.frustumCulled = false; pts.renderOrder = 9;
  const g = new THREE.Group(); g.add(pts);
  const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  return fx.add(g, GIFT_MOTE_MS, k => {
    const p = at && at(); if (p) g.position.copy(p);
    seed.forEach((s, i) => { const q = Math.max(0, Math.min(1, (k - s.d * 0.5) / 0.8)), a = s.a + q * 0.9;
      pos[i * 3] = Math.cos(a) * s.r * (1 + q * 0.4); pos[i * 3 + 1] = s.y + s.up * sm(q); pos[i * 3 + 2] = Math.sin(a) * s.r * (1 + q * 0.4) + 0.15; });
    geo.attributes.position.needsUpdate = true;
    m.opacity = 0.55 * sm(k / 0.3) * (1 - sm((k - 0.55) / 0.45));
  }, () => { geo.dispose(); m.dispose(); });
}
/* 부드러운 둥근 빛 텍스처(하나를 계속 같이 씀) */
let glowTexture = null;
export function glowTex() {
  if (glowTexture) return glowTexture;
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64); glowTexture = new THREE.CanvasTexture(c); glowTexture.colorSpace = THREE.SRGBColorSpace; return glowTexture;
}
/* 도서관 책 소각: 책이 떠올라 빛나다가 낱장이 흩날리고 불씨와 함께 오그라들어 사라진다.
   시간은 부르는 쪽이 정한다: 돌려준 B.set(k) 를 k=0→1 로 부르고, 끝나면(또는 건너뛰면) B.end() 로 전부 치운다.
   n(책 수)이 클수록 종이가 조금 더(14장 + 권당 3장, 최대 36장). B.info = {papers: 지금 보이는 종이 수, total, group} */
export const BURN_PAPER_MIN = 14, BURN_PAPER_MAX = 36;
export function burnBook(fx, pos, coverUrl, glowColor, n = 1) {
  const g = new THREE.Group(); g.position.copy(pos);
  const glow = new THREE.Color(glowColor), char = new THREE.Color(0x2a1a12), white = new THREE.Color(0xffffff);
  /* 책: dropBook 과 같은 모양, 표지 면이 카메라 쪽으로 서게 */
  const book = new THREE.Group(); book.rotation.x = 1.15; g.add(book);
  const side = new THREE.MeshStandardMaterial({ color: 0x5a3a28, flatShading: true, transparent: true, emissive: glow, emissiveIntensity: 0 });
  const top = new THREE.MeshStandardMaterial({ color: 0xffffff, map: coverTex(coverUrl), emissive: glow, emissiveIntensity: 0.2, transparent: true });
  const pageMat = new THREE.MeshStandardMaterial({ color: 0xefe6cf, emissive: glow, emissiveIntensity: 0, transparent: true });
  const coverGeo = new THREE.BoxGeometry(0.62, 0.1, 0.8), pageGeo = new THREE.BoxGeometry(0.56, 0.08, 0.74);
  const pages = new THREE.Mesh(pageGeo, pageMat); pages.position.set(0.02, 0.005, 0);
  book.add(pages, new THREE.Mesh(coverGeo, [side, side, top, side, side, side]));
  /* 둘레 빛 */
  const haloMat = new THREE.SpriteMaterial({ map: glowTex(), color: glow, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const halo = new THREE.Sprite(haloMat); halo.position.z = -0.1; g.add(halo);
  /* 낱장: 판 하나를 같이 쓰고 재질만 장마다(따로 흐려지게) */
  const N = Math.min(BURN_PAPER_MAX, BURN_PAPER_MIN + 3 * Math.max(0, Math.floor(n || 1) - 1));
  const paperGeo = new THREE.PlaneGeometry(0.15, 0.2), tints = [0xf3ead2, 0xe6d6b0, 0xfff6e0];
  const papers = [];
  for (let i = 0; i < N; i++) {
    const m = new THREE.MeshLambertMaterial({ color: tints[i % 3], side: THREE.DoubleSide, transparent: true, emissive: glow, emissiveIntensity: 0, depthWrite: false });
    const s = new THREE.Mesh(paperGeo, m); s.visible = false; g.add(s);
    const dir = i % 2 ? 1 : -1, r = Math.random;
    papers.push({ s, m, t0: 0.2 + 0.5 * (i / N) + r() * 0.05, life: 0.32 + r() * 0.12,
      p0: new THREE.Vector3((r() - 0.5) * 0.5, (r() - 0.5) * 0.4, 0.1),
      v: new THREE.Vector3(dir * (0.5 + r() * 1.3), 0.7 + r() * 1.2, 0.2 + r() * 0.6),
      spin: new THREE.Vector3((r() - 0.5) * 14, (r() - 0.5) * 10, (r() - 0.5) * 12), ph: r() * 6.28 });
  }
  /* 불씨: 점 묶음 하나 */
  const M = 28 + Math.floor(N / 2), ep = new Float32Array(M * 3), embers = [];
  for (let i = 0; i < M; i++) { const r = Math.random; embers.push({ t0: 0.3 + r() * 0.45, x: (r() - 0.5) * 0.6, y: (r() - 0.5) * 0.5, vx: (r() - 0.5) * 0.8, vy: 0.8 + r() * 1.4, ph: r() * 6.28 }); }
  const eg = new THREE.BufferGeometry(); eg.setAttribute("position", new THREE.BufferAttribute(ep, 3));
  const em = new THREE.PointsMaterial({ map: glowTex(), color: glow.clone().lerp(white, 0.35), size: 0.09, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const points = new THREE.Points(eg, em); points.frustumCulled = false; g.add(points);
  let L = borrow(fx, glowColor, 5, pos.clone().add(new THREE.Vector3(0, 0, 0.5)));
  const info = { papers: 0, total: N, group: g };
  const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  function set(k) {
    /* 책: 나타나 떠오름(0~0.22) → 빛남(~0.45) → 오그라들며 탐(~0.9) */
    const appear = sm(k / 0.22), shrink = sm((k - 0.45) / 0.45), heat = sm((k - 0.2) / 0.3);
    book.visible = shrink < 1;
    book.scale.setScalar(Math.max(0.001, 1.25 * (0.6 + 0.4 * appear) * (1 - shrink)));
    book.position.set(0, -0.25 * (1 - appear) + Math.sin(k * 9) * 0.03, 0);
    book.rotation.set(1.15 + shrink * 0.6, Math.sin(k * 5) * 0.25 + shrink * 1.4, Math.sin(k * 7) * 0.08 * (1 - shrink));
    const op = appear * (1 - sm((k - 0.8) / 0.12));
    [side, top, pageMat].forEach(m => { m.opacity = op; });
    top.emissiveIntensity = 0.15 + heat * 0.25 + shrink * 1.4; pageMat.emissiveIntensity = heat * 0.5 + shrink * 1.5; side.emissiveIntensity = shrink * 0.8;
    top.color.copy(white).lerp(char, shrink * 0.7);
    haloMat.opacity = 0.75 * heat * (1 - sm((k - 0.7) / 0.3)); halo.scale.setScalar((1.1 + heat * 0.5) * (1 - 0.5 * shrink));
    if (L) L.intensity = 2.6 * heat * (1 - sm((k - 0.75) / 0.25));
    /* 낱장 */
    let live = 0;
    for (const P of papers) {
      const s = (k - P.t0) / P.life;
      if (s <= 0 || s >= 1) { P.s.visible = false; continue; }
      P.s.visible = true; live++;
      const e = 1 - (1 - s) * (1 - s);         /* 처음 빠르고 점점 느려짐 */
      P.s.position.set(P.p0.x + P.v.x * e + Math.sin(s * 11 + P.ph) * 0.09, P.p0.y + P.v.y * e - 0.25 * s * s, P.p0.z + P.v.z * e);
      P.s.rotation.set(P.spin.x * s + P.ph, P.spin.y * s, P.spin.z * s);
      P.s.scale.setScalar(0.7 + 0.3 * sm(s / 0.2) - 0.35 * sm((s - 0.6) / 0.4));
      P.m.opacity = sm(s / 0.1) * (1 - sm((s - 0.45) / 0.55));
      P.m.emissiveIntensity = 0.15 + 0.9 * sm((s - 0.3) / 0.5);   /* 가장자리부터 타는 느낌 */
    }
    info.papers = live;
    /* 불씨 */
    let eo = 0;
    embers.forEach((E, i) => { const s = Math.max(0, Math.min(1, (k - E.t0) / 0.3));
      ep[i * 3] = E.x + E.vx * s + Math.sin(s * 8 + E.ph) * 0.05; ep[i * 3 + 1] = E.y + E.vy * s; ep[i * 3 + 2] = 0.15 + s * 0.2; if (s > 0 && s < 1) eo++; });
    eg.attributes.position.needsUpdate = true;
    em.opacity = eo ? Math.min(1, sm((k - 0.3) / 0.1)) * (1 - sm((k - 0.85) / 0.15)) : 0;
  }
  const entry = fx.add(g, Infinity, () => {}, () => {
    coverGeo.dispose(); pageGeo.dispose(); paperGeo.dispose(); eg.dispose();
    [side, top, pageMat, haloMat, em].forEach(m => m.dispose()); papers.forEach(P => P.m.dispose());
    if (L) { L.release(); L = null; }
  });
  set(0);
  return { group: g, info, set, end() { fx.kill(entry); } };
}

/* 디졸브: 재질에 노이즈로 녹아 없어지는 셰이더를 붙인다(가장자리부터 안쪽으로, 타는 테두리는 불빛).
   u = {uD:{value:0~1.05}, uEdge:{value:Color}} 를 부르는 쪽이 갖고 값을 바꾼다 */
function addDissolve(mat, u) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uD = u.uD; sh.uniforms.uEdge = u.uEdge;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vDp;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvDp = position;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vDp; uniform float uD; uniform vec3 uEdge;
float dH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float dN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(dH(i), dH(i + vec3(1,0,0)), f.x), mix(dH(i + vec3(0,1,0)), dH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(dH(i + vec3(0,0,1)), dH(i + vec3(1,0,1)), f.x), mix(dH(i + vec3(0,1,1)), dH(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
float dn = (0.45 * dN(vDp * 9.0) + 0.2 * dN(vDp * 23.0) + 0.35 * (1.0 - clamp(length(vDp.xz) / 0.5, 0.0, 1.0)) - 0.12) / 0.76;
if (dn < uD) discard;
float dEdge = uD > 0.001 ? 1.0 - smoothstep(0.0, 0.09, dn - uD) : 0.0;`)
      .replace("#include <dithering_fragment>", "gl_FragColor.rgb = mix(gl_FragColor.rgb, uEdge * 2.4, dEdge);\n#include <dithering_fragment>");
  };
  mat.customProgramCacheKey = () => "dissolve";
}

/* 중앙 홀 화로 정화(2026-12-09 큐 양: 소각 = 오염을 태워 책장을 쓸 수 있게 함. 2026-12-10 고침: 검은 연기 → 화로 빛 불티, 책은 디졸브).
   from(사서 앞) 에서 책이 호를 그리며 화로 위로 날아가(0.04~0.36) → 불 속으로 천천히 가라앉으며 얼룩이 먼저 달아오르고
   가장자리부터 불빛 테두리로 타 들어가 사라진다(0.36~0.66). 타는 동안 책 자리에서 오염이 화로 빛(주황→보라) 불티로 피어올라 불길과 섞인다
   → 다 타면 깨끗하게 빛나는 낱장이 불 속에서 떠올라 toward(카메라 쪽) 로 날아온다(0.64~0.97). 시간은 부르는 쪽이 정한다(B.set(k), B.end()).
   B.info = {mode:"furnace", papers: 지금 보이는 정화된 낱장, smudge: 지금 보이는 오염 불티, total, group} */
export function furnaceBurn(fx, from, mouth, toward, coverUrl, glowColor, n = 1) {
  const g = new THREE.Group();
  const glow = new THREE.Color(glowColor), hot = new THREE.Color(0xff7a2a);
  const coverGeo = new THREE.BoxGeometry(0.62, 0.1, 0.8), pageGeo = new THREE.BoxGeometry(0.56, 0.08, 0.74), stainGeo = new THREE.CircleGeometry(0.16, 7);
  const cover = coverTex(coverUrl), mats = [];
  /* 책 한 권(여러 권이면 뒤따르는 책, 최대 3권): 권마다 재질·디졸브 값을 따로 둔다 */
  function makeBook() {
    const u = { uD: { value: 0 }, uEdge: { value: new THREE.Color(0xffa040) } };
    const side = new THREE.MeshStandardMaterial({ color: 0x5a3a28, flatShading: true, transparent: true });
    const top = new THREE.MeshStandardMaterial({ color: 0xffffff, map: cover, emissive: glow.clone(), emissiveIntensity: 0.25, transparent: true });
    const pageMat = new THREE.MeshStandardMaterial({ color: 0xefe6cf, transparent: true });
    const stainMat = new THREE.MeshBasicMaterial({ color: 0x3a3440, transparent: true, opacity: 0.75, depthWrite: false });   /* 오염 얼룩: 달아오르며 먼저 탄다 */
    [side, top, pageMat, stainMat].forEach(m => { addDissolve(m, u); mats.push(m); });
    const grp = new THREE.Group(), pg = new THREE.Mesh(pageGeo, pageMat); pg.position.set(0.02, 0.005, 0);
    grp.add(pg, new THREE.Mesh(coverGeo, [side, side, top, side, side, side]));
    for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(stainGeo, stainMat); s.rotation.x = -Math.PI / 2; s.position.set((i % 2 - 0.5) * 0.3, 0.056, (i < 2 ? -0.2 : 0.18)); s.scale.setScalar(0.7 + (i % 3) * 0.25); grp.add(s); }
    g.add(grp); return { grp, u, side, top, pageMat, stainMat };
  }
  const nb = Math.min(3, Math.max(1, Math.floor(n || 1))), books = []; for (let i = 0; i < nb; i++) books.push(makeBook());
  const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const above = mouth.clone().add(new THREE.Vector3(0, 0.45, 0)), ctl = from.clone().lerp(above, 0.5).add(new THREE.Vector3(0, 1.1, 0));
  const LAG = 0.07, rotEnd = new THREE.Euler(0.5, 0, 0);
  /* 책 자리(k, 몇 번째 책): 날기 → 가라앉기. 불티가 이 자리에서 태어나도록 함수로 둔다 */
  const bp = (k, i, out) => { const q = k - LAG * i, u = sm((q - 0.04) / 0.32);
    if (u < 1) return out.copy(from).multiplyScalar((1 - u) * (1 - u)).addScaledVector(ctl, 2 * u * (1 - u)).addScaledVector(above, u * u);
    const d = sm((q - 0.36) / 0.3); return out.copy(above).add(new THREE.Vector3(0, -0.55 * d, 0)); };
  /* 오염 불티: 타는 책에서 태어나 화로 빛(주황 → 보라)으로 흔들리며 불길 따라 오르다 스러진다(가산 혼합) */
  const NS = 46 + Math.min(24, 8 * (nb - 1)), sp = new Float32Array(NS * 3), sc = new Float32Array(NS * 4), smoke = [];
  const cA = new THREE.Color(0xffc070), cB = new THREE.Color(0xff6a2a), cC = new THREE.Color(0x9a4cff), tmpC = new THREE.Color();
  for (let i = 0; i < NS; i++) { const r = Math.random; smoke.push({ b: i % nb, t0: 0.4 + r() * 0.26, life: 0.16 + r() * 0.14, x: (r() - 0.5) * 0.55, z: (r() - 0.5) * 0.65, vy: 1.0 + r() * 1.3, sw: 0.08 + r() * 0.12, ph: r() * 6.28, born: null }); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sg.setAttribute("color", new THREE.BufferAttribute(sc, 4));
  const sm8 = new THREE.PointsMaterial({ map: glowTex(), vertexColors: true, size: 0.6, transparent: true, opacity: 1, depthWrite: false, fog: false, toneMapped: false });
  const smokeP = new THREE.Points(sg, sm8); smokeP.frustumCulled = false; smokeP.renderOrder = 10; g.add(smokeP);   /* 보통 혼합: 가산이면 밝은 불 속에서 하얗게 묻힌다 */
  /* 정화된 낱장 */
  const NP = Math.min(14, 6 + 2 * nb), paperGeo = new THREE.PlaneGeometry(0.26, 0.34), papers = [];
  for (let i = 0; i < NP; i++) { const r = Math.random;
    const m = new THREE.MeshBasicMaterial({ color: 0xfff4dc, side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const s = new THREE.Mesh(paperGeo, m); s.visible = false; g.add(s);
    const a = i / NP * Math.PI * 2;
    papers.push({ s, m, t0: 0.64 + 0.1 * (i / NP) + r() * 0.03, life: 0.25 + r() * 0.05,
      mid: new THREE.Vector3(mouth.x + Math.cos(a) * (0.6 + r() * 0.5), mouth.y + 1.4 + r() * 0.9, mouth.z + Math.sin(a) * 0.4),
      end: toward.clone().add(new THREE.Vector3(Math.cos(a) * 1.4, (r() - 0.3) * 0.9, -1.2)), spin: (r() - 0.5) * 10, ph: r() * 6.28 }); }
  const haloMat = new THREE.SpriteMaterial({ map: glowTex(), color: 0xfff0d0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const halo = new THREE.Sprite(haloMat); halo.position.copy(mouth).add(new THREE.Vector3(0, 1.2, 0)); halo.scale.setScalar(3); g.add(halo);
  let L = borrow(fx, glowColor, 7, mouth.clone().add(new THREE.Vector3(0, 1.2, 1.2)));
  const info = { mode: "furnace", papers: 0, smudge: 0, total: NP, group: g };
  const p = new THREE.Vector3(), stain0 = new THREE.Color(0x3a3440);
  function set(k) {
    let heatAll = 0;
    books.forEach((B, i) => { const q = k - LAG * i, u = sm((q - 0.04) / 0.32);
      const heat = sm((q - 0.28) / 0.14), d = Math.min(1, Math.max(0, (q - 0.38) / 0.28)); heatAll = Math.max(heatAll, heat);
      bp(k, i, B.grp.position);
      if (u < 1) B.grp.rotation.set(0.6 + u * 2.2, u * 3.5, Math.sin(u * 6) * 0.3);
      else { const s = sm((q - 0.36) / 0.12); B.grp.rotation.set(2.8 + (rotEnd.x + Math.PI * 2 - 2.8) * s, 3.5 + (q - 0.36) * 1.2, 0); }
      B.grp.scale.setScalar(1.15 - 0.2 * d);
      B.u.uD.value = d * 1.05; B.grp.visible = d < 1 && u > 0;
      const op = sm(q / 0.06); B.stainMat.visible = d < 0.5; [B.side, B.top, B.pageMat].forEach(m => { m.opacity = op; });
      B.top.emissive.copy(glow).lerp(hot, heat); B.top.emissiveIntensity = 0.25 + heat * 0.9;
      B.stainMat.color.copy(stain0).lerp(hot, heat); B.stainMat.opacity = 0.75 * op; });
    /* 오염 불티 */
    let so = 0;
    smoke.forEach((S, i) => { const s = (k - S.t0) / S.life, j = i * 3, j4 = i * 4;
      if (s <= 0 || s >= 1) { sc[j4 + 3] = 0; if (s <= 0) S.born = null; return; }
      if (!S.born) S.born = bp(S.t0, S.b, new THREE.Vector3());
      so++; const c = s, pull = sm(c / 0.8);
      sp[j] = S.born.x + S.x * (1 - 0.6 * pull) + Math.sin(c * 8 + S.ph) * S.sw; sp[j + 1] = S.born.y + S.vy * c * 1.4; sp[j + 2] = S.born.z + S.z * (1 - 0.6 * pull);
      tmpC.copy(cA).lerp(cB, sm(c / 0.35)).lerp(cC, sm((c - 0.4) / 0.6));
      sc[j4] = tmpC.r; sc[j4 + 1] = tmpC.g; sc[j4 + 2] = tmpC.b; sc[j4 + 3] = sm(c / 0.15) * (1 - sm((c - 0.55) / 0.45)) * (0.8 + 0.2 * Math.sin(k * 90 + S.ph)); });
    sg.attributes.position.needsUpdate = true; sg.attributes.color.needsUpdate = true; info.smudge = so;
    /* 낱장 */
    let live = 0;
    for (const P of papers) { const s = (k - P.t0) / P.life;
      if (s <= 0 || s >= 1) { P.s.visible = false; continue; } P.s.visible = true; live++;
      const a = sm(s / 0.45), b = sm((s - 0.4) / 0.6);
      P.s.position.copy(mouth).lerp(P.mid, a).lerp(P.end, b); P.s.position.y += Math.sin(s * 9 + P.ph) * 0.06;
      P.s.rotation.set(Math.sin(s * 4 + P.ph) * 0.6, P.spin * s, Math.sin(s * 5) * 0.4);
      P.m.opacity = sm(s / 0.2) * (1 - sm((s - 0.75) / 0.25)); }
    info.papers = live;
    haloMat.opacity = 0.75 * sm((k - 0.6) / 0.12) * (1 - sm((k - 0.86) / 0.12));
    if (L) L.intensity = 1.6 * heatAll * (1 - sm((k - 0.85) / 0.15));
  }
  const entry = fx.add(g, Infinity, () => {}, () => {
    coverGeo.dispose(); pageGeo.dispose(); paperGeo.dispose(); stainGeo.dispose(); sg.dispose();
    [...mats, sm8, haloMat].forEach(m => m.dispose()); papers.forEach(P => P.m.dispose());
    if (L) { L.release(); L = null; }
  });
  set(0);
  return { group: g, info, set, end() { fx.kill(entry); } };
}

/* 오답 연출: 작은 책이 사서 머리(head, 월드 좌표) 위에서 떨어져 "콩" 맞고 옆으로 튕겨 떨어지며 사라진다.
   시간은 부르는 쪽이 정한다: B.set(k) 를 k=0→1 로, 끝나면(또는 건너뛰면) B.end(). 맞는 순간은 k=BONK_HIT_AT.
   책 모양(표지·속지)은 모든 호출이 같이 쓰고(지우지 않음), 재질만 책마다 만들어 end 에서 지운다 */
export const BONK_HIT_AT = 0.32;
/* 진한 표지 색(어두운 책장 앞에서도 보이게 살짝 스스로 빛남) */
const BONK_COLORS = [0x2c5aa0, 0x9a2f3f, 0x2f7a52, 0x6a3fa0];
let bonkGeo = null;
export function bonkBook(fx, head, i = 0) {
  if (!bonkGeo) bonkGeo = { cover: new THREE.BoxGeometry(0.44, 0.08, 0.58), pages: new THREE.BoxGeometry(0.39, 0.06, 0.52) };
  const c = BONK_COLORS[i % BONK_COLORS.length], coverM = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, flatShading: true, transparent: true });
  const pageM = new THREE.MeshLambertMaterial({ color: 0xefe6cf, transparent: true });
  const book = new THREE.Group(), pages = new THREE.Mesh(bonkGeo.pages, pageM); pages.position.x = 0.02;
  book.add(pages, new THREE.Mesh(bonkGeo.cover, coverM));
  const g = new THREE.Group(); g.position.copy(head); g.add(book);
  const dir = i % 2 ? 1 : -1, spin = 0.6 + (i % 3) * 0.25;
  function set(k) {
    if (k < BONK_HIT_AT) { const q = k / BONK_HIT_AT;          /* 위 1.3 에서 점점 빨리 떨어짐 */
      book.position.set(0, 0.06 + 1.3 * (1 - q * q), 0); book.rotation.set(0.25 * (1 - q), q * 1.2, 0.18 * (1 - q)); }
    else { const s = (k - BONK_HIT_AT) / (1 - BONK_HIT_AT);    /* 튕겨 올랐다가 옆으로 떨어짐 */
      book.position.set(dir * 0.65 * s, 0.06 + 0.5 * s - 1.5 * s * s, 0.15 * s); book.rotation.set(s * 2.2, 1.2 + s * 0.8, -dir * s * 4 * spin); }
    const op = 1 - Math.max(0, k - 0.7) / 0.3; coverM.opacity = pageM.opacity = Math.max(0, op);
  }
  const entry = fx.add(g, Infinity, () => {}, () => { coverM.dispose(); pageM.dispose(); });
  set(0);
  return { group: g, set, end() { fx.kill(entry); } };
}

/* ---------- 종류별 타격 이펙트(2026-11-25 큐 양: 도트는 괴리감이 커서 로우폴리 파티클로) ----------
   typeFx(fx, kind, pos, dir, onEnd) — kind: 참격(베기)·관통(찌르기)·타격(치기)·방어(막기)·회피(흘리기).
   pos = 맞는 쪽 몸 가운데, dir = 공격이 오는 방향(±1, 화면 x). 지오메트리는 처음 한 번 만들어 공유, 재질만 이펙트마다 만들고 지운다 */
const TYPE_MS = 420;
const TCOL = {
  참격: [0xffffff, 0xffd98a, 0xf08a3a], 관통: [0xffffff, 0xaef0ff, 0x3aa8d8], 타격: [0xfff2c8, 0xffb43a, 0xe0502a],
  방어: [0xf0f8ff, 0x8cc8ff, 0x3a6ad0], 회피: [0xffffff, 0xcfe0f2, 0x7f98b4],
};
let TG = null;
function typeGeos() {
  if (TG) return TG;
  /* 초승달 띠: 반지름 0.55~0.72, 150° 를 9칸 삼각형 띠로 */
  const arc = new THREE.BufferGeometry(), v = [], N = 9, A0 = -0.35 * Math.PI, A1 = 0.48 * Math.PI;
  for (let i = 0; i < N; i++) { const a = A0 + (A1 - A0) * i / N, b = A0 + (A1 - A0) * (i + 1) / N, w = Math.sin(Math.PI * (i + 0.5) / N);
    const r0 = 0.62 - 0.1 * w, r1 = 0.62 + 0.1 * w, q = (r, t) => [Math.cos(t) * r, Math.sin(t) * r, 0];
    v.push(...q(r0, a), ...q(r1, a), ...q(r1, b), ...q(r0, a), ...q(r1, b), ...q(r0, b)); }
  arc.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  TG = {
    arc,
    spike: new THREE.ConeGeometry(0.07, 1.3, 4, 1).rotateZ(-Math.PI / 2),   /* +x 쪽이 뾰족 */
    ring: new THREE.RingGeometry(0.18, 0.3, 7, 1),
    hex: new THREE.CircleGeometry(0.42, 6),
    hexRim: new THREE.RingGeometry(0.42, 0.5, 6, 1),
    shard: new THREE.TetrahedronGeometry(0.07, 0),
    chunk: new THREE.OctahedronGeometry(0.08, 0),
    wedge: new THREE.ConeGeometry(0.05, 0.7, 3, 1).rotateZ(Math.PI / 2),   /* -x 쪽이 뾰족(지나간 자리) */
  };
  for (const k in TG) TG[k].userData.keep = true;   /* 공유: 지우지 않음 */
  return TG;
}
const rnd = (a, b) => a + Math.random() * (b - a);
export const TYPE_FX = Object.keys(TCOL);
/* 2026-12-18 큐 양: 공격(참격·관통·타격)은 공격자 기준 — pos = 공격자 몸, to = 맞는 쪽 몸(월드). 휘두름·찌름이 공격자에서 시작해 맞는 쪽으로 간다.
   방어·회피는 수비자 기준 — pos = 수비자 몸, dir = 공격이 오는 방향(±1, 화면 x), to 없음 */
export const ATTACK_FX = /^(참격|관통|타격)$/;
export function typeFx(fx, kind, pos, dir = 1, onEnd, to) {
  if (!TCOL[kind]) return false;
  if (HIT && HIT.SlashArc) return hitFx(fx, kind, pos, dir, onEnd, to);
  return to && ATTACK_FX.test(kind) ? typeFxBasic(fx, kind, to, dir, onEnd) : typeFxBasic(fx, kind, pos, dir, onEnd);   /* 옛 도형은 맞는 쪽 몸에 */
}
/* 모델을 못 받았을 때(또는 받기 전) 쓰는 코드 도형 이펙트(2026-11-25 판) */
function typeFxBasic(fx, kind, pos, dir = 1, onEnd) {
  const C = TCOL[kind];
  const G = typeGeos(), g = new THREE.Group(); g.position.copy(pos); g.scale.x = dir < 0 ? -1 : 1;   /* 오른쪽에서 오는 공격은 거울 */
  const mats = [], mat = c => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide }); mats.push(m); return m; };
  const mesh = (geo, c) => { const m = new THREE.Mesh(geo, mat(c)); m.renderOrder = 10; g.add(m); return m; };
  const parts = [];   /* 파편: {m, v(속도), r(회전 속도)} */
  const spray = (geo, n, c, vfn) => { for (let i = 0; i < n; i++) { const m = mesh(geo, c[i % c.length]); parts.push({ m, v: vfn(i), r: new THREE.Vector3(rnd(-12, 12), rnd(-12, 12), rnd(-12, 12)) }); } };
  let anim;
  if (kind === "참격") {
    const a1 = mesh(G.arc, C[1]), a2 = mesh(G.arc, C[0]); a2.scale.setScalar(0.86); const grp = [a1, a2];
    grp.forEach(m => { m.rotation.z = 0.9; });
    spray(G.shard, 7, C, i => new THREE.Vector3(rnd(0.6, 1.6), rnd(-1.4, -0.3), rnd(-0.3, 0.3)));
    anim = k => { const sw = Math.min(1, k * 2.2); grp.forEach((m, i) => { m.rotation.z = 0.9 - 1.6 * sw; m.scale.setScalar((i ? 0.86 : 1) * (0.8 + 0.5 * sw)); m.material.opacity = k < 0.5 ? 1 : (1 - k) * 2; }); };
  } else if (kind === "관통") {
    const sp = mesh(G.spike, C[1]), core = mesh(G.spike, C[0]); core.scale.set(1, 0.5, 0.5);
    spray(G.shard, 8, C, i => new THREE.Vector3(rnd(0.8, 2.2), rnd(-0.5, 0.5), rnd(-0.4, 0.4)));
    anim = k => { const t = Math.min(1, k * 3); [sp, core].forEach(m => { m.position.x = -0.9 + 1.2 * t; m.material.opacity = k < 0.45 ? 1 : Math.max(0, (1 - k) / 0.55); }); };
  } else if (kind === "타격") {
    const r1 = mesh(G.ring, C[1]), r2 = mesh(G.ring, C[2]); r2.rotation.z = 0.4;
    const core = mesh(G.chunk, C[0]); core.scale.setScalar(2.2);
    spray(G.chunk, 9, C, i => { const a = i / 9 * Math.PI * 2; return new THREE.Vector3(Math.cos(a) * rnd(1, 1.8), Math.sin(a) * rnd(1, 1.8), rnd(-0.4, 0.4)); });
    anim = k => { r1.scale.setScalar(1 + k * 4); r2.scale.setScalar(1 + k * 2.6); r1.material.opacity = 1 - k; r2.material.opacity = (1 - k) * 0.8;
      core.scale.setScalar(2.2 * (1 - k)); core.rotation.set(k * 5, k * 3, 0); };
  } else if (kind === "방어") {
    const plate = mesh(G.hex, C[1]), rim = mesh(G.hexRim, C[0]); plate.rotation.z = rim.rotation.z = Math.PI / 6; plate.position.x = rim.position.x = -0.25;
    spray(G.shard, 6, C, i => new THREE.Vector3(rnd(-1.6, -0.6), rnd(-0.9, 1.1), rnd(-0.3, 0.3)));
    anim = k => { const p = k < 0.15 ? k / 0.15 : 1; plate.scale.setScalar(0.6 + 0.4 * p); rim.scale.setScalar(0.6 + 0.5 * p);
      plate.material.opacity = (k < 0.2 ? 0.7 : 0.7 * (1 - k) / 0.8); rim.material.opacity = 1 - k; };
  } else {   /* 회피 */
    const w = [0, 1, 2].map(i => { const m = mesh(G.wedge, C[i]); m.position.y = (i - 1) * 0.28; return m; });
    anim = k => { w.forEach((m, i) => { m.position.x = -0.2 + k * (1.1 + i * 0.25); m.scale.x = 0.6 + k * 1.2; m.material.opacity = 1 - k; }); };
  }
  fx.add(g, TYPE_MS, (k, dt) => {
    anim(k);
    for (const q of parts) { q.m.position.copy(q.v).multiplyScalar(k * 0.9); q.m.position.y -= k * k * 0.6; q.m.rotation.set(q.r.x * k, q.r.y * k, q.r.z * k); q.m.material.opacity = 1 - k; }
  }, () => { mats.forEach(m => m.dispose()); onEnd && onEnd(); });
  return true;
}

/* ---------- Blender 타격 이펙트(2026-12-18 큐 양: 임시 도형을 VFX 로) ----------
   모델 assets/models/fx/hit-fx.glb (tools/assets/blender/hit-fx.py). 셰이더 하나(fxSweep)로 그린다:
   uv.x = 진행(꼬리→머리 / 가운데→가장자리), 꼬리(uTail)~머리(uHead) 사이만 보이고 머리 쪽이 밝다. 사라질 땐 잡음 디졸브(uDis), 디졸브 가장자리가 빛난다.
   나타남 → 하는 일 → 사라짐이 종류마다 다르다:
     참격  칼자국이 꼬리부터 그어지고(머리가 쓸고 감) 꼬리가 따라잡으며 지워진다, 칼끝 쪽으로 불티
     관통  나선 창이 몸을 꿰뚫고 나가 → 뒤쪽에서 충격 원뿔이 터지고 → 창은 뒤에서부터 가늘어지며 사라짐
     타격  들쭉날쭉 별이 튀어나와(작게→크게) → 끊긴 고리가 퍼지고 땅 고리도 번짐, 덩어리가 사방으로 → 별이 잡음으로 부서짐
     방어  육각 타일 방패가 공격 오는 쪽에 가운데부터 맞춰지고 → 맞는 순간 물결·불티가 공격자 쪽으로 튐 → 타일이 하나씩 흩어짐
     회피  바람 띠 셋이 몸을 감아 돌며 비켜 나는 쪽으로 흐르고, 꼬리가 따라와 흩어진다 */
let HIT = null, hitLoading = null;
export function loadHitFx() {
  if (HIT) return Promise.resolve(HIT); if (hitLoading) return hitLoading;
  const url = new URL("../../assets/models/fx/hit-fx.glb", import.meta.url).href;
  hitLoading = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url).then(g => {
    const P = {}; g.scene.updateMatrixWorld(true);
    g.scene.traverse(n => { if (n.isMesh) { const geo = n.geometry.clone().applyMatrix4(n.matrixWorld); geo.userData.keep = true; P[n.name] = geo; } });
    HIT = P; return P; }).catch(e => { console.warn("hit-fx.glb", e); HIT = {}; return HIT; });
  return hitLoading;
}
const SWEEP_VS = `varying vec2 vUv; varying vec3 vP; varying float vFr;
void main(){ vUv = uv; vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 n = normalize(normalMatrix * normal); vFr = 1.0 - abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }`;
const SWEEP_FS = `uniform vec3 uCore, uEdge; uniform float uHead, uTail, uAlpha, uDis, uAcross, uTile, uNs, uGlow;
varying vec2 vUv; varying vec3 vP; varying float vFr;
float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  float u = vUv.x;
  float vis = smoothstep(uTail, uTail + 0.07, u) * (1.0 - smoothstep(uHead - 0.04, uHead, u));
  if (vis < 0.003) discard;
  float n = mix(vn(vP * uNs) * 0.75 + vn(vP * uNs * 2.7) * 0.25, vUv.y, uTile);
  float dz = n - uDis; if (dz < 0.0) discard;
  float rim = (1.0 - smoothstep(0.0, 0.1, dz)) * step(0.001, uDis) * (1.0 - uTile);   /* 타일은 통째로 빛나지 않고 옅어지며 흩어진다 */
  float hd = exp(-max(0.0, uHead - u) * 6.0);
  float ac = abs(vUv.y - 0.5) * 2.0, mid = mix(1.0, 1.0 - ac * ac, uAcross);
  vec3 col = mix(uEdge, uCore, clamp(hd * 0.75 + (1.0 - ac) * 0.45 * uAcross + vFr * 0.25 + rim, 0.0, 1.0));
  float a = vis * mid * uAlpha * (0.5 + 0.5 * hd + 0.8 * rim) * mix(1.0, smoothstep(0.0, 0.18, dz), uTile);
  gl_FragColor = vec4(col * uGlow, clamp(a, 0.0, 1.0));
}`;
const rawCol = h => new THREE.Color().setHex(h, THREE.LinearSRGBColorSpace);   /* 셰이더가 색 공간 변환 없이 그대로 쓴다(16진 그대로 보이게) */
function sweepMat(core, edge, o = {}) {
  return new THREE.ShaderMaterial({ vertexShader: SWEEP_VS, fragmentShader: SWEEP_FS, transparent: true, depthWrite: false, depthTest: !!o.depth,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
    uniforms: { uCore: { value: rawCol(core) }, uEdge: { value: rawCol(edge) }, uHead: { value: 0 }, uTail: { value: -0.2 }, uAlpha: { value: 1 }, uDis: { value: 0 },
      uAcross: { value: o.across ?? 1 }, uTile: { value: o.tile ? 1 : 0 }, uNs: { value: o.ns ?? 7 }, uGlow: { value: o.glow ?? 1 } } });
}
/* 무대 warmFx 가 부른다: 모델 유무와 상관없이 fxSweep 셰이더를 미리 만든다 */
export function warmHitFx(fx) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), sweepMat(0xffffff, 0xffffff)); fx.add(m, 1, () => {}, () => {}); }
export const hitFxReady = () => !!(HIT && HIT.SlashArc);
/* 공격 이펙트가 출발해 몸에 닿기까지 ms: 무대가 맞는 순간보다 이만큼 먼저 띄운다(2026-12-23 타격감: 닿는 순간 = 소리·숫자·멈춤) */
export const HIT_LEAD = { 참격: 90, 관통: 95, 타격: 30 };
export const HIT_MS = { 참격: 560, 관통: 580, 타격: 600, 방어: 720, 회피: 640 };
const cl = x => x < 0 ? 0 : x > 1 ? 1 : x, seg = (k, a, b) => cl((k - a) / (b - a));
const eOut = x => 1 - (1 - x) * (1 - x) * (1 - x), eIn = x => x * x, eBack = x => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
function hitFx(fx, kind, pos, dir, onEnd, to) {
  const C = TCOL[kind], G = HIT, g = new THREE.Group(); g.position.copy(pos);
  let R = 1.2;   /* 공격: 로컬 +x = 맞는 쪽, R = 공격자~맞는 쪽 거리(바닥). 방어·회피: 공격은 로컬 -x 에서 온다 */
  if (ATTACK_FX.test(kind)) {
    const dx = to ? to.x - pos.x : dir * 1.2, dz = to ? to.z - pos.z : 0, sx = dx < 0 ? -1 : 1; R = Math.max(0.6, Math.hypot(dx, dz));
    g.scale.x = sx; g.rotation.y = sx > 0 ? Math.atan2(-dz, dx) : Math.atan2(dz, -dx);   /* 거울(카메라 쪽은 그대로) + 앞뒤 줄 차이만큼 돌림 */
    if (to) g.position.y = (pos.y + to.y) / 2;
  } else g.scale.x = dir < 0 ? -1 : 1;
  const mats = [], put = (geo, mat, parent = g) => { const m = new THREE.Mesh(geo, mat); m.renderOrder = 10; m.frustumCulled = false; parent.add(m); return m; };
  const M = (c, e, o) => { const m = sweepMat(c, e, o); mats.push(m); return m.uniforms; };
  /* 파편: 한 재질 공유, t0 부터 날아감 */
  const shardU = M(C[0], C[1], { across: 0 }); shardU.uHead.value = 2; const shardMat = mats[mats.length - 1];
  const parts = [], spray = (n, t0, vfn) => { for (let i = 0; i < n; i++) { const m = put(G["Shard" + (i % 3)], shardMat); m.visible = false;
    parts.push({ m, t0: t0 + Math.random() * 0.05, v: vfn(i), r: new THREE.Vector3(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)), s: rnd(0.7, 1.3) }); } };
  const L = kind === "회피" ? null : borrow(fx, C[1], 5, pos.clone().add(new THREE.Vector3(0, 0, 0.5)));
  let anim, lightK = k => (1 - seg(k, 0.05, 0.5)) * seg(k, 0, 0.05) * 3;
  if (kind === "참격") {
    const tilt = new THREE.Group(); tilt.rotation.z = rnd(-0.35, 0.15); tilt.position.x = Math.max(0.1, R - 0.85); tilt.scale.setScalar(1.2); g.add(tilt);   /* 공격자 앞에서 휘둘러 칼끝이 맞는 쪽 몸에 닿는다 */
    const a = M(C[1], C[2], { glow: 1.1 }), c = M(C[0], C[1], { glow: 1.2 }), arc = put(G.SlashArc, mats.at(-2), tilt), core = put(G.SlashCore, mats.at(-1), tilt);
    spray(8, 0.16, () => new THREE.Vector3(rnd(0.2, 1.4), rnd(0.2, 1.4), rnd(-0.4, 0.4))); const cfrom = new THREE.Vector3(R - 0.1, 0, 0); parts.forEach(q => q.from = cfrom);   /* 불티는 칼날이 몸을 지나는 자리에서 */
    anim = k => { const sw = eOut(seg(k, 0, 0.3)); tilt.rotation.y = 0; arc.rotation.z = core.rotation.z = -0.45 + 0.45 * eOut(seg(k, 0, 0.5));
      const sc = 0.92 + 0.14 * eOut(seg(k, 0, 0.6)); arc.scale.setScalar(sc); core.scale.setScalar(sc);
      a.uHead.value = c.uHead.value = sw * 1.06; a.uTail.value = -0.1 + 1.1 * eIn(seg(k, 0.16, 0.78)); c.uTail.value = -0.1 + 1.1 * eIn(seg(k, 0.08, 0.5));
      a.uDis.value = seg(k, 0.5, 1) * 0.9; c.uAlpha.value = 1 - seg(k, 0.4, 0.7); };
  } else if (kind === "관통") {
    const ln = M(C[1], C[2], { across: 0, glow: 0.75 }), lance = put(G.PierceLance, mats.at(-1));
    const cu = M(C[1], C[2], { across: 0 }), cone = put(G.PierceCone, mats.at(-1)); cone.position.x = R + 0.3;   /* 맞는 쪽 등 뒤로 터짐 */ cu.uHead.value = 1.1;
    spray(9, 0.18, () => new THREE.Vector3(rnd(0.9, 2.2), rnd(-0.6, 0.6), rnd(-0.5, 0.5))); const pfrom = new THREE.Vector3(R, 0, 0); parts.forEach(q => q.from = pfrom);
    anim = k => { const th = eOut(seg(k, 0, 0.22)); lance.position.x = 0.3 + (R - 0.16) * th;   /* 끝이 공격자 앞(0.6)에서 맞는 쪽 등 뒤(R+0.45)까지, 꼬리는 공격자 몸 앞 */ ln.uHead.value = 1.08 * eOut(seg(k, 0, 0.16));
      ln.uTail.value = -0.1 + 1.1 * eIn(seg(k, 0.32, 0.8)); const thin = 1 - 0.55 * seg(k, 0.3, 0.8); lance.scale.set(1, thin, thin); ln.uDis.value = seg(k, 0.6, 1) * 0.8;
      const ck = seg(k, 0.17, 0.75); cone.visible = k > 0.17; cone.scale.set(0.3 + 0.75 * eOut(ck), 0.2 + 0.8 * eOut(ck), 0.2 + 0.8 * eOut(ck)); cone.rotation.x = k * 4;
      cu.uTail.value = -0.1 + 0.9 * eIn(ck); cu.uAlpha.value = 1 - seg(k, 0.45, 1); cu.uDis.value = seg(k, 0.45, 1) * 0.7; };
  } else if (kind === "타격") {
    const hitAt = new THREE.Group(); hitAt.position.x = R - 0.22; g.add(hitAt);   /* 공격자 주먹·둔기가 닿는 자리(맞는 쪽 몸 앞면) */
    const su = M(C[0], C[1], { across: 0, glow: 0.85, ns: 8 }), star = put(G.ImpactStar, mats.at(-1), hitAt); star.rotation.z = rnd(0, 6.28);
    const ru = M(C[1], C[2]), ring1 = put(G.ImpactRing, mats.at(-1), hitAt); ru.uHead.value = 1.1;
    const gu = M(C[1], C[2]), ring2 = put(G.ImpactRing, mats.at(-1), hitAt); gu.uHead.value = 1.1; ring2.rotation.x = -1.25; ring2.position.y = -0.55;   /* 땅 쪽으로 번지는 고리 */
    spray(10, 0.06, i => { const a = i / 10 * Math.PI * 2 + rnd(-0.2, 0.2); return new THREE.Vector3(Math.cos(a) * rnd(0.7, 1.3) + 0.4, Math.sin(a) * rnd(0.7, 1.3) + 0.3, rnd(-0.5, 0.5)); }); const sfrom = new THREE.Vector3(R - 0.22, 0, 0); parts.forEach(q => { q.from = sfrom; q.s *= 0.65; });
    anim = k => { const p = eBack(seg(k, 0, 0.16)); star.scale.setScalar(0.3 + 0.75 * p); star.rotation.z += 0.004; su.uHead.value = 1.25 * eOut(seg(k, 0, 0.12));
      su.uDis.value = eIn(seg(k, 0.28, 0.95)) * 1.02; su.uGlow.value = 0.8 + 0.5 * (1 - seg(k, 0.1, 0.4));
      const rk = eOut(seg(k, 0.04, 0.7)); ring1.scale.setScalar(0.6 + 1.6 * rk); ring1.rotation.z = 0.5 * k; ru.uDis.value = seg(k, 0.3, 1); ru.uAlpha.value = 1 - seg(k, 0.6, 1);
      const gk = eOut(seg(k, 0.1, 0.85)); ring2.scale.setScalar(0.5 + 1.6 * gk); gu.uDis.value = seg(k, 0.35, 1); gu.uAlpha.value = 0.7 * (1 - seg(k, 0.55, 1)); ring2.visible = k > 0.1; };
  } else if (kind === "방어") {
    const hold = new THREE.Group(); hold.position.x = -0.28; hold.rotation.y = 0.7; g.add(hold);   /* 공격 쪽을 보되 카메라 쪽으로 열어 타일이 보이게 */
    const hu = M(C[1], C[2], { across: 0, tile: true, glow: 0.8 }), sh = put(G.GuardShield, mats.at(-1), hold); sh.position.x = 0.62;   /* 구 중심을 뒤로 → 방패 앞면이 hold 자리 */
    spray(7, 0.2, () => new THREE.Vector3(rnd(-1.8, -0.8), rnd(-0.5, 1.3), rnd(-0.4, 0.6)));
    anim = k => { hu.uHead.value = 1.15 * eOut(seg(k, 0, 0.26)); const hit = seg(k, 0.18, 0.4), pulse = Math.sin(Math.PI * hit);
      hold.scale.setScalar(0.85 + 0.15 * eOut(seg(k, 0, 0.26)) + 0.06 * pulse); hold.position.x = -0.28 - 0.04 * pulse;
      hu.uGlow.value = 0.8 + 0.7 * pulse; hu.uDis.value = eIn(seg(k, 0.55, 1)) * 1.02; };
    lightK = k => Math.sin(Math.PI * seg(k, 0.12, 0.5)) * 2.5;
  } else {   /* 회피 */
    const spin = new THREE.Group(); spin.position.y = -0.05; g.add(spin);
    const rs = [0, 1, 2].map(i => { const u = M(i ? C[1] : C[0], C[2], { depth: true, glow: 1.1 }), m = put(G.WindRibbon, mats.at(-1), spin);
      m.rotation.y = i * 2.1; m.scale.set(1 + i * 0.12, 0.85 + i * 0.12, 1 + i * 0.12); m.position.y = (i - 1) * 0.08; return u; });
    spray(6, 0.2, () => new THREE.Vector3(rnd(0.6, 1.4), rnd(-0.2, 0.8), rnd(-0.6, 0.6)));
    anim = k => { spin.rotation.y = -2.6 * eOut(seg(k, 0, 0.9)); spin.position.x = 0.32 * eOut(seg(k, 0, 0.8));
      rs.forEach((u, i) => { const d = i * 0.07; u.uHead.value = 1.08 * eOut(seg(k, d, 0.42 + d)); u.uTail.value = -0.1 + 1.1 * eIn(seg(k, 0.28 + d, 0.95)); u.uDis.value = seg(k, 0.7, 1) * 0.7; }); };
  }
  fx.add(g, HIT_MS[kind], k => {
    anim(k); if (L) L.intensity = Math.max(0, lightK(k));
    for (const q of parts) { const t = k - q.t0; if (t <= 0) continue; q.m.visible = true; q.m.position.copy(q.v).multiplyScalar(t * 0.75); if (q.from) q.m.position.add(q.from); q.m.position.y -= t * t * 0.9;
      q.m.rotation.set(q.r.x * t, q.r.y * t, q.r.z * t); q.m.scale.setScalar(q.s * (1 - t * 0.6)); }
    shardU.uAlpha.value = 1 - seg(k, 0.5, 1);
  }, () => { mats.forEach(m => m.dispose()); L && L.release(); onEnd && onEnd(); });
  return true;
}

/* ---------- 전설(L) 책장 전용 연출 (2026-12-02) ----------
   등급 연출(SSR: 어둡게·클로즈업·감속·고리) 위에 맞는 순간마다 얹는다. pos = 맞는 자리(월드 좌표) */
export const LEGEND_GOLD = 0xffd24a;
/* 업무방해죄의 판결: 하늘에서 금빛 기둥이 내리꽂히고, 바닥에서 고리 셋이 차례로 퍼지며 금 조각이 쏟아진다 */
function legendVerdict(fx, pos, color = LEGEND_GOLD) {
  const g = new THREE.Group(); g.position.copy(pos);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 7, 14, 1, true), mat); beam.position.y = 3.2; g.add(beam);
  const ringGeo = new THREE.TorusGeometry(0.5, 0.05, 4, 32);
  const rings = [0, 0.16, 0.32].map(d => { const r = new THREE.Mesh(ringGeo, mat); r.rotation.x = Math.PI / 2; r.position.y = -1.1; r.visible = false; g.add(r); return { r, d }; });
  const shards = []; for (let i = 0; i < 24; i++) { const s = new THREE.Mesh(tetra, mat), a = i * 2.39;
    s.position.set(Math.cos(a) * (0.3 + (i % 5) * 0.22), 2.6 + (i % 7) * 0.35, Math.sin(a) * 0.5); g.add(s); shards.push({ s, v: 2.2 + (i % 4) * 0.5 }); }
  const L = borrow(fx, color, 8, pos.clone().add(new THREE.Vector3(0, 0.5, 0.6)));
  fx.add(g, 1000, k => {
    const drop = Math.min(1, k * 4); beam.scale.set(1 + k * 1.8, drop, 1 + k * 1.8); beam.position.y = 3.2 + (1 - drop) * 3.5;
    rings.forEach(({ r, d }) => { const q = Math.max(0, (k - d) / (1 - d)); r.visible = q > 0; r.scale.setScalar(1 + q * 5); });
    shards.forEach(({ s, v }) => { s.position.y = Math.max(-1.1, s.position.y - v * 0.016); s.rotation.set(k * 9, k * 6, 0); });
    mat.opacity = k < 0.65 ? 0.85 : 0.85 * (1 - (k - 0.65) / 0.35); if (L) L.intensity = (1 - k) * 6;
  }, () => { beam.geometry.dispose(); ringGeo.dispose(); mat.dispose(); L && L.release(); });
}
export const LEGEND_FX = {};   /* 맞을 때마다 한 번 터지는 전설 연출(없으면 legendVerdict). 교환 내내 이어지는 장치는 legend.js LEGEND_RIGS(「세 갈래의 봉인」) */
export function legendFx(fx, cardId, pos) { (LEGEND_FX[cardId] || legendVerdict)(fx, pos); }

/* ---------- 보스 책 합쳐짐 연출 (2026-12-02 큐 양) ----------
   하위 손님 책 셋이 나란히 떠올라 펼쳐지고 → 책장(낱장)이 날아올라 가운데로 소용돌이쳐 모이며 → 번쩍 → 한 권의 보스 책이 나타난다.
   covers = 하위 책 표지 url 들, bossUrl = 보스 책 표지. set(k:0→1) 로 진행, end() 로 치움. */
export const MERGE_MS = 3600;
export function mergeBooks(fx, pos, covers, bossUrl) {
  const g = new THREE.Group(); g.position.copy(pos);
  const gold = new THREE.Color(0xffd24a), white = new THREE.Color(0xffffff);
  const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const coverGeo = new THREE.BoxGeometry(0.62, 0.1, 0.8), pageGeo = new THREE.BoxGeometry(0.56, 0.08, 0.74), mats = [];
  const mk = (o) => { const m = new THREE.MeshStandardMaterial({ transparent: true, ...o }); mats.push(m); return m; };
  const N = Math.max(1, covers.length), books = [];
  for (let i = 0; i < N; i++) {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.rotation.x = 1.15;
    const side = mk({ color: 0x5a3a28, flatShading: true, emissive: gold, emissiveIntensity: 0 }), top = mk({ color: 0xffffff, map: coverTex(covers[i]), emissive: gold, emissiveIntensity: 0.1 });
    const pages = new THREE.Mesh(pageGeo, mk({ color: 0xefe6cf, emissive: gold, emissiveIntensity: 0 })); pages.position.set(0.02, 0.005, 0);
    const lid = new THREE.Group(); lid.position.x = -0.31;                       /* 등(왼쪽 가장자리)을 축으로 표지가 열린다 */
    const cover = new THREE.Mesh(coverGeo, [side, side, top, side, side, side]); cover.position.x = 0.31; lid.add(cover);
    body.add(pages, lid); root.visible = false; g.add(root);
    books.push({ root, body, lid, side, top, pages, x: (i - (N - 1) / 2) * 1.35, y: 0 });
  }
  /* 낱장: 책마다 여러 장이 펼친 책에서 솟아올라 가운데로 소용돌이 */
  const PER = 14, paperGeo = new THREE.PlaneGeometry(0.17, 0.23), tints = [0xf3ead2, 0xe6d6b0, 0xfff6e0], papers = [];
  const paperMats = tints.map(c => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide, transparent: true, emissive: gold, emissiveIntensity: 0.2, depthWrite: false }));
  for (let b = 0; b < N; b++) for (let i = 0; i < PER; i++) {
    const m = new THREE.Mesh(paperGeo, paperMats[(b + i) % 3]); m.visible = false; g.add(m); const r = Math.random;
    papers.push({ m, b, t0: 0.30 + (i / PER) * 0.2 + r() * 0.03, life: 0.34, ph: r() * 6.28, lift: 0.8 + r() * 0.9, side: r() < 0.5 ? -1 : 1, spin: [(r() - 0.5) * 12, (r() - 0.5) * 10, (r() - 0.5) * 12], turns: 1.2 + r() * 0.8 });
  }
  /* 합쳐진 보스 책 */
  const bside = mk({ color: 0x4a3a1c, flatShading: true, emissive: gold, emissiveIntensity: 0.4 }), btop = mk({ color: 0xffffff, map: coverTex(bossUrl), emissive: gold, emissiveIntensity: 0.25 });
  const boss = new THREE.Group(), bbody = new THREE.Group(); bbody.rotation.x = 1.15; boss.add(bbody);
  const bcover = new THREE.Mesh(coverGeo, [bside, bside, btop, bside, bside, bside]), bpages = new THREE.Mesh(pageGeo, mk({ color: 0xefe6cf, emissive: gold, emissiveIntensity: 0.5 })); bpages.position.set(0.02, 0.005, 0);
  bbody.add(bpages, bcover); boss.visible = false; boss.scale.setScalar(0.001); g.add(boss);
  const haloMat = new THREE.SpriteMaterial({ map: glowTex(), color: gold, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const halo = new THREE.Sprite(haloMat); halo.position.z = -0.15; g.add(halo);
  const ringMat = new THREE.MeshBasicMaterial({ color: gold, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }), ringGeo = new THREE.TorusGeometry(0.6, 0.035, 4, 40);
  const ring = new THREE.Mesh(ringGeo, ringMat); ring.visible = false; g.add(ring);
  let L = borrow(fx, 0xffd24a, 6, pos.clone().add(new THREE.Vector3(0, 0, 0.7)));
  const info = { phase: "", papers: 0, books: N };
  function set(k) {
    const appear = sm(k / 0.18), open = sm((k - 0.18) / 0.16), gather = sm((k - 0.56) / 0.2), flash = sm((k - 0.78) / 0.05) * (1 - sm((k - 0.83) / 0.12));
    info.phase = k < 0.18 ? "rise" : k < 0.34 ? "open" : k < 0.78 ? "swirl" : k < 0.84 ? "flash" : "boss";
    books.forEach((B, i) => {
      const shrink = sm((k - 0.6) / 0.18), pull = gather;                          /* 소용돌이가 끝날 무렵 책 껍데기도 빨려 든다 */
      B.root.visible = k > 0.001 && shrink < 1;
      B.root.position.set(B.x * (1 - pull), 0.15 * Math.sin(k * 6 + i) - 0.35 * (1 - appear) + 0.2 * pull, 0);
      B.root.scale.setScalar(Math.max(0.001, 1.1 * (0.55 + 0.45 * appear) * (1 - shrink)));
      B.body.rotation.set(1.15 - 0.25 * open, Math.sin(k * 4 + i) * 0.2 + pull * (3 + i), 0);
      B.lid.rotation.z = open * 2.55;                                                  /* 펼쳐짐 */
      const op = appear * (1 - sm((k - 0.7) / 0.1));
      [B.side, B.top, B.pages.material].forEach(m => { m.opacity = op; }); B.pages.material.emissiveIntensity = 0.05 + open * 0.22; B.top.emissiveIntensity = 0.1 + open * 0.3;
    });
    let live = 0;
    for (const P of papers) {
      const s = (k - P.t0) / P.life;
      if (s <= 0 || s >= 1) { P.m.visible = false; continue; }
      P.m.visible = true; live++;
      const e = s * s * (3 - 2 * s), B = books[P.b], a = P.ph + s * P.turns * Math.PI * 2 * P.side, r = (1 - e) * (0.7 + P.lift * 0.35);
      P.m.position.set(B.x * (1 - e) + Math.cos(a) * r, 0.1 + P.lift * Math.sin(Math.min(1, s * 1.4) * Math.PI) * 0.9 * (1 - e * 0.6) + Math.sin(a) * r * 0.5, 0.1 + Math.sin(a) * 0.3 * (1 - e));
      P.m.rotation.set(P.spin[0] * s, P.spin[1] * s, P.spin[2] * s);
      P.m.scale.setScalar(0.8 * (1 - sm((s - 0.75) / 0.25)) + 0.2);
    }
    paperMats.forEach(m => { m.opacity = sm((k - 0.3) / 0.04) * (1 - sm((k - 0.74) / 0.06)); m.emissiveIntensity = 0.2 + gather * 0.9; });
    info.papers = live;
    /* 보스 책: 번쩍 뒤 커지며 돌아 정면으로 */
    const bk = sm((k - 0.78) / 0.14);
    boss.visible = bk > 0.001; boss.scale.setScalar(Math.max(0.001, 1.45 * bk * (1 + 0.12 * Math.sin(bk * Math.PI))));
    boss.position.set(0, 0.1 + 0.08 * Math.sin(k * 7), 0); bbody.rotation.set(1.15, (1 - bk) * 6.3 + Math.sin(k * 3) * 0.1, 0);
    bside.opacity = btop.opacity = bpages.material.opacity = bk * (1 - sm((k - 0.96) / 0.04));
    halo.scale.setScalar(1.2 + flash * 2.6 + bk * 0.8); haloMat.opacity = Math.min(1, 0.55 * gather * (1 - bk) + flash + 0.45 * bk * (1 - sm((k - 0.94) / 0.06)));
    ring.visible = k > 0.8 && k < 0.98; const rk = sm((k - 0.8) / 0.18); ring.scale.setScalar(0.6 + rk * 3.2); ring.rotation.x = 1.15; ringMat.opacity = 0.9 * (1 - rk);
    if (L) L.intensity = 0.4 + gather * 2.2 + flash * 6 + bk * 1.5 * (1 - sm((k - 0.94) / 0.06));
  }
  const entry = fx.add(g, Infinity, () => {}, () => {
    coverGeo.dispose(); pageGeo.dispose(); paperGeo.dispose(); ringGeo.dispose(); mats.forEach(m => m.dispose()); paperMats.forEach(m => m.dispose()); haloMat.dispose(); ringMat.dispose();
    if (L) { L.release(); L = null; }
  });
  set(0);
  return { group: g, info, set, end() { fx.kill(entry); } };
}
