/* 캐릭터: KayKit 모델(뼈대 공유) + anims.glb 클립. 로드 실패면 코드 도형 자리표시(같은 인터페이스).
   await loadCharacters()      한 번만 받는다. 실패해도 reject 하지 않는다(자리표시로 감)
   const F = makeFigure(look)  look = lookOf(unit, guest)
     F.obj                     THREE.Object3D (바닥 y=0, +Z 앞)
     F.act(name, {once, fadeMs, speed, at}) → Promise (once 면 클립이 끝날 때, 아니면 바로)
     F.current, F.placeholder, F.height(머리까지 높이), F.update(dt), F.hand(side) 손 뼈
   사서(look.chibi)는 자작 꼬마 Chibi.glb(몸 하나 + 머리카락·옷·모자·망토 메시를 골라 보임), 툰 재질 + 외곽선, KayKit 동작을 뼈 길이에 맞춰 옮겨 씀.
     F.parts = { hand: 손 물건, mirror?: 등 거울 소품 } — 전용 모션(moves.js)이 씀 */
import { ashable } from "./ash.js";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";   /* 모델은 meshopt 압축(tools/assets/pack.mjs) */
const newLoader = () => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";
import { WEAPONS, OUTFIT_BONES, HAND_MODEL } from "./looks.js";
import { buildProp } from "./props.js";
import { MONSTERS, isMonster } from "./monsters.js";
import { dressPuppet } from "./puppet.js";

const BASE = new URL("../../assets/models/characters/", import.meta.url).href;
const MODELS = ["Knight", "Barbarian", "Mage", "Rogue", "Rogue_Hooded"];
const TARGET_H = 1.9;                       /* 모델 키를 이 높이에 맞춘다 */
const CLOTH = /Cape|Hat|Helmet|Hood/;       /* 옷 색을 바꿀 메시 */
const ALL_WEAPONS = /Sword|Shield|Axe|Mug|Wand|Staff|Spellbook|Crossbow|Knife|Throwable/;

let loading = null, models = null, clips = null, animRig = null, chibi = null, chibiClips = null;
/* 응답이 멈춘 요청(2026-12-28: 하나만 멈춰도 사서가 영영 안 나오고 접대가 안 열렸다): RETRY_MS 안에 안 오면 한 번 더 부르고 먼저 온 쪽을 쓴다.
   주소 끝 ?again 은 three·브라우저 캐시가 멈춘 첫 요청 뒤에 줄 세우지 않게(sw.js 도 이건 손대지 않음) */
const RETRY_MS = 4000;
function loadModel(L, url) {
  return new Promise((res, rej) => {
    let left = 1; const bad = e => { if (!--left) { clearTimeout(t); rej(e); } };
    const t = setTimeout(() => { left++; L.loadAsync(url + "?again").then(res, bad); }, RETRY_MS);
    L.loadAsync(url).then(g => { clearTimeout(t); res(g); }, bad);
  });
}
/* maxMs 를 주면 거기까지만 기다린다(그 뒤엔 자리표시로 서고, 다 오면 다음 화면부터 제 모습) */
export function loadCharacters(maxMs) {
  const all = loadAll(); if (!maxMs) return all;
  let t; return Promise.race([all, new Promise(r => { t = setTimeout(r, maxMs); })]).finally(() => clearTimeout(t));
}
function loadAll() {
  if (loading) return loading;
  const L = newLoader();
  /* 꼬마(Chibi.glb)도 같이 받기 시작한다(예전엔 KayKit 이 다 온 뒤에야 받아서 사서가 늦게 떴다). 뼈 길이 맞추기(measureKK)는 둘 다 온 뒤 */
  const chibiP = loadModel(L, BASE + "Chibi.glb").catch(e => { console.warn("[stage] 꼬마 사서 모델을 못 받음 — 사서는 자리표시로", e && e.message); return null; });
  loading = Promise.all([...MODELS.map(m => loadModel(L, BASE + m + ".glb")), loadModel(L, BASE + "anims.glb")])
    .then(gs => { models = {}; MODELS.forEach((m, i) => { models[m] = gs[i].scene; flattenMouth(models[m]); }); const an = gs[gs.length - 1]; clips = an.animations; animRig = an.scene; })
    .then(() => chibiP.then(g => { if (!g) return; chibi = g.scene; chibiClips = null; measureKK(); })
      .catch(e => console.warn("[stage] 꼬마 사서 모델을 못 받음 — 사서는 자리표시로", e && e.message)))
    .catch(e => { console.warn("[stage] 캐릭터 모델을 못 받음 — 자리표시로", e && e.message); models = null; clips = null; });
  return loading;
}

/* 입 없애기(2026-11-19 큐 양): 로우폴리 얼굴의 입술이 못생겨 보여서 처음부터 입이 없던 얼굴처럼 메운다. 원본 지오메트리를 한 번만 고친다(복제는 공유).
   좌표는 머리 메시 자체 좌표(정면 +z, 대략 -1~1). 코 = 가운데(|x|<0.12, -0.75<y<0.05)에서 가장 앞으로 나온 부분, 입 = 코 밑 상자.
   상자 안 꼭짓점을 구멍으로 보고, 둘레는 그대로 둔 채 x·y·z 를 얇은 판(∆²=0)으로 풀어 볼·턱 곡면을 이어 붙인다
   (예전 2차 곡면 맞추기는 입 자리가 안으로 파여 보였다). 위아래 입술이 겹쳐 생긴 얇은 면도 고르게 펴진다.
   입술·입안 색이 남지 않게 메운 곳의 UV 는 둘레에서 가장 흔한 색(피부/수염)으로, 이음매 줄이 안 보이게 법선은 하나로 */
const MOUTH = { noseX: 0.12, noseY: [-0.75, 0.05], noseFront: 0.4, noseBand: 0.06, gap: 0.03, height: 0.32, half: 0.36, zmin: 0.35 };
function flattenMouth(root) {
  root.traverse(n => {
    if (!n.isMesh || !/_Head(_Hooded)?$/.test(n.name) || n.userData.mouthless) return;
    if (fillMouth(n.geometry)) n.userData.mouthless = true;
  });
}
function fillMouth(g) {
  const pos = g.attributes.position, N = pos.count, X = i => pos.getX(i), Y = i => pos.getY(i), Z = i => pos.getZ(i);
  let zmax = -Infinity; const cen = [];
  for (let i = 0; i < N; i++) if (Math.abs(X(i)) < MOUTH.noseX && Y(i) > MOUTH.noseY[0] && Y(i) < MOUTH.noseY[1] && Z(i) > MOUTH.noseFront) { cen.push(i); zmax = Math.max(zmax, Z(i)); }
  if (!cen.length) return false;
  let noseBottom = Infinity; for (const i of cen) if (Z(i) > zmax - MOUTH.noseBand) noseBottom = Math.min(noseBottom, Y(i));
  const top = noseBottom - MOUTH.gap, bottom = top - MOUTH.height;
  const inBox = i => Math.abs(X(i)) < MOUTH.half && Y(i) < top && Y(i) > bottom && Z(i) > MOUTH.zmin;
  /* 같은 자리 꼭짓점(UV 때문에 갈라진 것)을 하나로 */
  const key = i => Math.round(X(i)*1e4)+","+Math.round(Y(i)*1e4)+","+Math.round(Z(i)*1e4);
  const vid = new Int32Array(N), rep = [], members = []; const km = new Map();
  for (let i = 0; i < N; i++) { const k = key(i); let v = km.get(k); if (v === undefined) { v = rep.length; km.set(k, v); rep.push(i); members.push([]); } vid[i] = v; members[v].push(i); }
  const V = rep.length, nb = Array.from({length:V}, () => new Set());
  const idx = g.index ? g.index.array : null, T = idx ? idx.length : N;
  for (let t = 0; t < T; t += 3) { const a = vid[idx?idx[t]:t], b = vid[idx?idx[t+1]:t+1], c = vid[idx?idx[t+2]:t+2]; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
  const free = []; const fi = new Int32Array(V).fill(-1);
  for (let v = 0; v < V; v++) if (inBox(rep[v])) { fi[v] = free.length; free.push(v); }
  const n = free.length; if (!n) return false;
  /* 구멍 메우기: 바깥은 고정, 안쪽 꼭짓점 x·y·z 를 각각 ∆²=0(얇은 판)으로 푼다 */
  const lapRows = (() => { const nbl = v => [...nb[v]].filter(u => u !== v);
    const lap = v => { const m = new Map(), us = nbl(v), w = 1 / us.length; for (const u of us) m.set(u, (m.get(u) || 0) + w); m.set(v, (m.get(v) || 0) - 1); return m; };
    return free.map(v => { const us = nbl(v), w = 1 / us.length, row = new Map();
      const acc = (m, k) => { for (const [u, q] of m) row.set(u, (row.get(u) || 0) + k * q); };
      for (const u of us) acc(lap(u), w); acc(lap(v), -1); return row; }); })();
  const out = [];
  for (const get of [X, Y, Z]) {
    const A = Array.from({ length: n }, () => new Float64Array(n + 1));
    lapRows.forEach((row, r) => { for (const [u, q] of row) { if (fi[u] >= 0) A[r][fi[u]] += q; else A[r][n] -= q * get(rep[u]); } });
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]];
      if (Math.abs(A[c][c]) < 1e-12) return false; for (let r = 0; r < n; r++) if (r !== c) { const k = A[r][c] / A[c][c]; if (k) for (let q = c; q <= n; q++) A[r][q] -= k * A[c][q]; } }
    out.push(A.map((row, r) => row[n] / row[r]));
  }
  free.forEach((v, r) => { for (const i of members[v]) pos.setXYZ(i, out[0][r], out[1][r], out[2][r]); });
  /* 색: 가장자리(구멍 바로 바깥) 꼭짓점에서 가장 흔한 UV(피부/수염 색) 하나로 칠한다 */
  const uv = g.attributes.uv; if (uv) { const cnt = new Map();
    for (const v of free) for (const u of nb[v]) if (fi[u] < 0) for (const i of members[u]) { const k = uv.getX(i).toFixed(4)+","+uv.getY(i).toFixed(4); cnt.set(k, (cnt.get(k)||0)+1); }
    let best = null, bc = -1; for (const [k,c] of cnt) if (c > bc) { bc = c; best = k; }
    if (best) { const [bu,bv] = best.split(",").map(Number); for (const v of free) for (const i of members[v]) uv.setXY(i, bu, bv); uv.needsUpdate = true; } }
  pos.needsUpdate = true; g.computeVertexNormals();
  /* 메운 곳과 그 둘레는 갈라진 꼭짓점도 한 법선(이음매 줄이 안 보이게) */
  const nrm = g.attributes.normal, near = new Set(free); for (const v of free) for (const u of nb[v]) near.add(u);
  for (const v of near) { let x = 0, y = 0, zz = 0; for (const i of members[v]) { x += nrm.getX(i); y += nrm.getY(i); zz += nrm.getZ(i); } const l = Math.hypot(x, y, zz) || 1; for (const i of members[v]) nrm.setXYZ(i, x / l, y / l, zz / l); }
  nrm.needsUpdate = true; g.computeBoundingSphere(); return true;
}

/* 아무 KayKit 모델에서 이름으로 부품(무기 등)을 찾는다 */
function findPart(name) { if (!models) return null; for (const m of MODELS) { const n = models[m].getObjectByName(name); if (n) return n; } return null; }

/* KayKit 재질(Standard, 거칠기 0.5, 금속 0)을 Phong 으로 바꿔 쓴다: 겉보기는 거의 같고 픽셀당 계산이 가볍다(휴대폰 성능).
   2026-12-03 색감: 텍스처 색을 조금 스스로 빛나게(emissiveMap=map) 해서, 무대의 주황 등불·어둠에 원래 색이 묻히지 않게 한다 */
const SELF_LIT = 0x3a3a3a;
const phongCache = new Map();
function phongOf(m) {
  if (!m || !m.isMeshStandardMaterial) return m;
  let p = phongCache.get(m);
  if (!p) { p = new THREE.MeshPhongMaterial({ map: m.map, color: m.color, side: m.side, transparent: m.transparent, opacity: m.opacity, shininess: 40, specular: 0x262626, emissive: SELF_LIT, emissiveMap: m.map }); p.name = m.name; phongCache.set(m, p); }
  return p;
}
/* 옷 색 바꾸기: 원래 텍스처 색에 곱하면(보라 모자 × 빨강 = 거무죽죽) 탁해지므로, 텍스처는 밝기(명암 그라데이션)만 쓰고 색은 지정한 색으로 칠한다 */
/* 손님·사서 기본 옷 색: palette.accent 는 파스텔이라 그대로 칠하면 바래 보인다 → 채도는 올리고 조금 진하게 */
function richer(hex) { const c = new THREE.Color(hex), h = {}; c.getHSL(h); return c.setHSL(h.h, Math.min(1, h.s * 1.45 + 0.08), h.l * 0.78); }
function tintMat(m, color) {
  const t = m.clone(); t.color.copy(color); t.emissive.copy(color).multiplyScalar(0.12); t.emissiveMap = null;
  t.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>",
    "#include <map_fragment>\n#ifdef USE_MAP\n{ float l = pow(dot(texture2D(map, vMapUv).rgb, vec3(0.2126, 0.7152, 0.0722)), 0.4); diffuseColor.rgb = diffuse * clamp(0.3 + 0.8 * l, 0.4, 1.05); }\n#endif"); };
  t.customProgramCacheKey = () => "tint-luma";
  return t;
}

/* 복장 소품 기본 자리(키 1.9 기준 단위, 뼈 좌표계). head·back: 위 +y, 앞 +z / hand: 무기가 뻗는 쪽 +y */
const PROP_DEFAULT = { head: { scale: 0.35, pos: [0, 0.9, 0] }, back: { scale: 0.5, pos: [0, 0.1, -0.34] },
  "hand.l": { scale: 0.4, pos: [0, 0.05, 0] }, "hand.r": { scale: 0.4, pos: [0, 0.05, 0] } };
/* 자리표시 도형에서 뼈 대신 쓰는 점(몸통 근처) */
const PH_ANCHOR = { head: [0, 1.17, 0], back: [0, 1.2, 0], "hand.l": [-0.42, 0.95, 0.15], "hand.r": [0.42, 0.95, 0.15] };
const V = a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);
/* 소품 하나를 parent 에 붙인다. unit = parent 쪽 1단위가 화면에서 몇 배인지(모델 보정 k) */
function attachProp(parent, q, unit, accent, anchor) {
  const d = PROP_DEFAULT[q.bone]; if (!d) { console.warn("[stage] 모르는 복장 뼈:", q.bone); return null; }
  const p = buildProp(q.name, accent); if (!p) return null;
  const pos = V(q.pos) ? q.pos : d.pos, a = anchor || [0, 0, 0], sc = Number.isFinite(q.scale) ? q.scale : d.scale;
  p.position.set((a[0] + pos[0]) / unit, (a[1] + pos[1]) / unit, (a[2] + pos[2]) / unit);
  if (V(q.rot)) p.rotation.set(q.rot[0], q.rot[1], q.rot[2]);
  p.scale.setScalar(sc / unit); p.userData.outfit = q.bone; parent.add(p); return p;
}

function realFigure(look, srcOver, targetH) {
  const src = srcOver || models[look.model] || models.Rogue_Hooded, TH = targetH || TARGET_H;
  const obj = SkeletonUtils.clone(src);
  const box = new THREE.Box3().setFromObject(src), h = box.max.y - box.min.y || 1;
  const k = TH / h;
  const holder = new THREE.Group(); obj.scale.setScalar(k); holder.add(obj);
  const keep = new Set(WEAPONS[look.model] || []);
  /* 옷 색은 텍스처 밝기만 빌려 그 색으로 칠한다(tintMat) */
  const cloth = richer(look.palette.accent);
  let handL = null, handR = null;
  obj.traverse(n => {
    if (n.name === "handslot.l" || n.name === "handslotl") handL = n; if (n.name === "handslot.r" || n.name === "handslotr") handR = n;   /* GLTFLoader 는 이름의 점을 지운다 */
    if (n.isBone || !n.isMesh) return;
    n.userData.fromModel = true; n.frustumCulled = false; n.material = phongOf(n.material);
    if (ALL_WEAPONS.test(n.name)) n.visible = keep.has(n.name);
    if (CLOTH.test(n.name)) { n.material = tintMat(n.material, cloth); n.userData.ownMat = true; }
  });
  return animated(obj, holder, TH, handL, handR, clips);
}
/* 뼈대 obj 를 클립으로 움직이는 F(사람 모델·꼬마 공통) */
function animated(obj, holder, height, handL, handR, clipSet) {
  const mixer = new THREE.AnimationMixer(obj), actions = {};
  let cur = null;
  const F = {
    obj: holder, rig: obj, placeholder: false, current: null, height,
    hand: side => side === "l" ? handL : handR,
    debugClip: () => cur && cur.getClip().name,
    clipLen: name => { const c = THREE.AnimationClip.findByName(clipSet, name); return c ? c.duration : 0; },
    /* 화면 확인용(tools/shot.mjs pose:): 그 클립의 k(0~1) 순간에 멈춰 세운다 */
    debugPose(name, k) { const clip = THREE.AnimationClip.findByName(clipSet, name); if (!clip) return false;
      mixer.stopAllAction(); const a = actions[name] || (actions[name] = mixer.clipAction(clip)); a.reset(); a.setEffectiveWeight(1); a.play(); a.paused = true; a.time = clip.duration * k; mixer.update(0); cur = a; F.current = name; return true; },
    update(dt) { mixer.update(dt); },
    dispose() { mixer.stopAllAction(); mixer.uncacheRoot(obj); obj.traverse(n => { if (n.isSkinnedMesh && n.skeleton) n.skeleton.dispose(); }); },
    act(name, o = {}) {
      const clip = THREE.AnimationClip.findByName(clipSet, name);
      if (!clip) return Promise.resolve();
      const a = actions[name] || (actions[name] = mixer.clipAction(clip));
      a.reset(); if (o.at) a.time = Math.min(o.at, clip.duration);   /* at: 클립 중간(초)부터 */
      a.setEffectiveTimeScale(o.speed || 1); a.setEffectiveWeight(1);
      a.setLoop(o.once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = !!o.once;
      if (cur && cur !== a) a.crossFadeFrom(cur, (o.fadeMs ?? 120) / 1000, false);
      a.play(); cur = a; F.current = name;
      if (!o.once) return Promise.resolve();
      return new Promise(res => { const done = e => { if (e.action === a) { mixer.removeEventListener("finished", done); res(); } }; mixer.addEventListener("finished", done); });
    },
  };
  return F;
}

/* ---------- 사서 = 자작 꼬마(Chibi.glb, tools/assets/chibi) ---------- */
const CHIBI_H = 1.4;                        /* 꼬마 키(머리카락 포함). 머리 크기가 손님 KayKit 머리와 비슷하게 */
const CHIBI_BACK = [0, -0.17, -0.21];        /* 등 소품 자리(가슴 뼈 기준, 월드 단위) */
const OUTLINE = 0x24170f, OUTLINE_W = 0.0075;
const ROLE = { leather: 0x6a4a36, metal: 0x9aa0ac, trim: 0xf1e6cf, sock: 0xf6f4ef, shirt: 0xf4efe6, sole: 0xe8dccb, gold: 0xd9a441, ink: 0x2b2633 };   /* 장서복 색이 아닌 고정 재질 */
let toonGrad = null, outlineMat = null;
function toonOf(color) {
  if (!toonGrad) { toonGrad = new THREE.DataTexture(new Uint8Array([90, 190, 255]), 3, 1, THREE.RedFormat); toonGrad.minFilter = toonGrad.magFilter = THREE.NearestFilter; toonGrad.needsUpdate = true; }
  const m = new THREE.MeshToonMaterial({ color, gradientMap: toonGrad }); m.emissive = m.color.clone().multiplyScalar(0.18); return m;
}
function outlineOf() {   /* 법선 방향으로 부풀린 뒷면 = 외곽선(꼬마 전부가 같이 씀) */
  if (outlineMat) return outlineMat;
  outlineMat = new THREE.MeshBasicMaterial({ color: OUTLINE, side: THREE.BackSide });
  outlineMat.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace("#include <skinning_vertex>", "#include <skinning_vertex>\n transformed += normalize(objectNormal) * " + OUTLINE_W.toFixed(4) + ";"); };
  outlineMat.customProgramCacheKey = () => "chibi-outline";
  return outlineMat;
}
/* KayKit 동작을 꼬마 뼈에: 이동 트랙 = 꼬마 쉼 위치 + (원래 값 − KayKit 쉼 위치) × (꼬마 엉덩이 / KayKit 엉덩이). 크기 트랙은 버림 */
function chibiClipSet() {
  if (chibiClips) return chibiClips;
  const kk = {}, rest = {}; animRig.traverse(n => { kk[n.name] = n.position.clone(); }); chibi.traverse(n => { if (n.isBone) rest[n.name] = n.position.clone(); });
  const ratio = rest.hips && kk.hips ? (rest.hips.length() + 1e-6) / (kk.hips.length() + 1e-6) : 1;
  chibiClips = clips.map(c => { const cc = c.clone();
    cc.tracks = cc.tracks.filter(t => !t.name.endsWith(".scale")).map(t => { const [b, prop] = t.name.split("."); if (prop !== "position" || !rest[b] || !kk[b]) return t;
      const v = t.values.slice(); for (let i = 0; i < v.length; i += 3) for (let j = 0; j < 3; j++) v[i + j] = rest[b].getComponent(j) + (v[i + j] - kk[b].getComponent(j)) * ratio;
      t.values = v; return t; });
    return cc; });
  return chibiClips;
}
const FLAT = /^(eye_white|line|iris|iris_lo|eye_shade|blush|ear_in)$/;   /* 얼굴에 붙인 얇은 판: 외곽선을 따로 그리지 않는다 */
/* 머리카락 윤기 띠(2026-12-25): 정수리 둘레를 도는 매끈한 밝은 띠를 셰이더로 — 모델에 넣으면 들쭉날쭉해서(옛 천사링). 쉼 자세 법선 기준이라 머리에 붙어 다닌다 */
function shine(m) {
  const c = m.color, lum = c.r * 0.3 + c.g * 0.59 + c.b * 0.11, hi = lum > 0.75 ? new THREE.Color(0xc4cdec) : c.clone().lerp(new THREE.Color(0xe8dcff), 0.2);
  m.onBeforeCompile = sh => { sh.uniforms.uShine = { value: hi };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHairN;").replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n vHairN = objectNormal;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vHairN; uniform vec3 uShine;").replace("#include <color_fragment>", `#include <color_fragment>
      { vec3 n = normalize(vHairN); float a = atan(n.x, n.z), w = 0.020 * abs(sin(a * 4.0)) + 0.008 * sin(a * 3.0 + 0.7), e = fwidth(n.y) + 0.004, g = 1.0 - smoothstep(0.55, 1.25, abs(a));
        float th = 0.052 * g, y = n.y - 0.70 + w; float k = smoothstep(-th - e, -th + e, y) * (1.0 - smoothstep(th - e, th + e, y)) * step(0.001, g); diffuseColor.rgb = mix(diffuseColor.rgb, uShine, k * 0.8); }`); };
  m.customProgramCacheKey = () => "chibi-hair-shine"; return m;
}
/* 메시 → 부품 이름(뼈대 "Rig" 바로 아래 노드: Chibi·Hair_*·Outfit_*·Hat_*·Cape). 여러 재질이면 그 아래 조각들이 같은 부품 */
const partOf = (n, root) => { let x = n; while (x.parent && x.parent !== root && x.parent.name !== "Rig") x = x.parent; return x.name; };
function chibiFigure(look) {
  /* holder(자리·방향) → body(사서 전투 몸동작 moves.js libMove, 평소엔 0) → obj(뼈대·클립) */
  const obj = SkeletonUtils.clone(chibi), holder = new THREE.Group(), body = new THREE.Group(); body.name = "body"; holder.add(body); body.add(obj);
  const rig = obj.getObjectByName("Rig") || obj;
  /* 모자를 쓰면 머리에 눌린 머리카락(Hair_<모양>_hat, hair.py hatted): 부푼 머리가 모자를 뚫고 나오지 않게 */
  const hair = look.hat && rig.children.some(n => n.name === look.hair + "_hat") ? look.hair + "_hat" : look.hair;
  const want = new Set(["Chibi", hair, "Outfit_" + look.outfit]); if (look.hat) want.add("Hat_" + look.hat); if (look.cape) want.add("Cape"); if (look.acc) want.add("Acc_" + look.acc); const FACE_PARTS = rig.children.filter(n => /^Face_/.test(n.name) && n.name !== "Face_Lash"); if (look.lash) want.add("Face_Lash"); for (const f of FACE_PARTS) want.add(f.name);
  const cloth = look.cloth ? new THREE.Color(look.cloth) : richer(look.palette.accent);
  const cloth2 = look.cloth2 ? new THREE.Color(look.cloth2) : cloth.clone().multiplyScalar(0.55);
  /* 머리색 바꾸기(4번째 사서부터, looks.js libStyle): 머리 재질 hair_<모양>(_under 는 조금 밝게), 하이라이트 hair_hl 은 그대로 */
  const hairC = look.hairColor ? new THREE.Color(look.hairColor) : null;
  const hairOf = r => !hairC || !/^hair_/.test(r) || r === "hair_hl" ? null : /_under$/.test(r) ? hairC.clone().lerp(new THREE.Color(0xffffff), 0.22) : hairC;
  const iris = look.iris ? new THREE.Color(look.iris) : null;
  const colorOf = m => { const r = (m.name || "").replace(/\.\d+$/, ""); return hairOf(r) || (r === "iris" && iris) || (r === "iris_lo" && iris && iris.clone().lerp(new THREE.Color(0xd9b8ff), 0.42)) || (r === "cloth" ? cloth : r === "cloth2" ? cloth2 : ROLE[r] != null ? new THREE.Color(ROLE[r]) : m.color); };
  for (const top of rig.children) if (!top.isBone && /^(Chibi|Hair_|Outfit_|Hat_|Acc_|Face_|Cape)/.test(top.name)) top.visible = want.has(top.name);
  const skinned = [];
  obj.traverse(n => {
    if (!n.isMesh) return;
    n.userData.fromModel = true; n.frustumCulled = false;
    if (!want.has(partOf(n, obj))) return;
    n.material = [].concat(n.material).map(m => { const t = toonOf(colorOf(m)); t.name = (m.name || "").replace(/\.\d+$/, ""); return /^hair_(?!.*_under$)/.test(t.name) ? shine(t) : t; }); if (n.material.length === 1) n.material = n.material[0];
    n.userData.ownMat = true; if (n.isSkinnedMesh && !FLAT.test([].concat(n.material)[0].name) && !/^Face_/.test(partOf(n, obj))) skinned.push(n);
  });
  /* 부품마다 뼈대 사본을 따로 들고 있지 않게(뼈가 같으면 하나로): 뼈 텍스처가 부품 수만큼 늘던 것을 줄임 */
  { let sk = null; obj.traverse(n => { if (!n.isSkinnedMesh) return; if (!sk) sk = n.skeleton; else if (n.skeleton !== sk && n.skeleton.bones.length === sk.bones.length && n.skeleton.bones.every((b, i) => b === sk.bones[i] && n.skeleton.boneInverses[i].equals(sk.boneInverses[i]))) n.skeleton = sk; }); }
  for (const n of skinned) { const ol = new THREE.SkinnedMesh(n.geometry, outlineOf()); ol.bind(n.skeleton, n.bindMatrix); ol.frustumCulled = false; ol.userData.fromModel = true; ol.name = n.name + ":outline"; n.parent.add(ol); }
  /* 키 맞추기: 보이는 몸·머리카락의 쉼 자세 상자 */
  obj.updateMatrixWorld(true); const box = new THREE.Box3(); for (const n of skinned) box.expandByObject(n);
  const k = CHIBI_H / ((box.max.y - box.min.y) || 1); obj.scale.setScalar(k); obj.position.y = -box.min.y * k; holder.updateMatrixWorld(true);
  const bone = nm => obj.getObjectByName(nm) || obj.getObjectByName(nm.replace(/\./g, ""));
  const handL = bone("handslot.l"), handR = bone("handslot.r"), ws = new THREE.Vector3();
  const acc = new THREE.Color(look.cloth || look.palette.accent), parts = {};
  /* 손 물건: KayKit 무기(같은 이름 뼈에, 꼬마 몸 크기로 줄임) 또는 코드 소품 */
  const src = HAND_MODEL[look.hand] && findPart(HAND_MODEL[look.hand]);
  if (src && src.parent) {
    const b = bone(src.parent.name); if (b) { const c = src.clone(); c.visible = true; c.scale.multiplyScalar(KK_TO_CHIBI); c.position.multiplyScalar(KK_TO_CHIBI);
      c.traverse(x => { if (x.isMesh) { x.material = phongOf(x.material); x.userData.fromModel = true; } }); b.add(c); parts.hand = c; }
  } else if (handR) { handR.getWorldScale(ws); parts.hand = attachProp(handR, { name: look.hand, bone: "hand.r", scale: 0.3 }, ws.x || k, acc); }
  for (const q0 of look.props) { const q = q0.bone === "back" ? { ...q0, pos: CHIBI_BACK, cape: look.cape, scale: (Number.isFinite(q0.scale) ? q0.scale : 0.45) * 1.0 } : q0;   /* 등 소품: 꼬마 등 한가운데(장서복 pos 는 KayKit 몸 기준) */
    const bn = OUTFIT_BONES[q.bone], b = bn && bone(bn);
    if (!b) { console.warn("[stage] 모르는 복장 뼈:", q.bone); continue; }
    b.getWorldScale(ws); const p = attachProp(b, q, ws.x || k, acc); if (!p) continue;
    if (q.bone === "back") {   /* 꼬마 뼈 축은 KayKit 과 달라서: 등 소품은 몸(obj) 방향으로 세우고 자리도 몸 기준 */
      const oq = obj.getWorldQuaternion(new THREE.Quaternion()), bq = b.getWorldQuaternion(new THREE.Quaternion()), bp = b.getWorldPosition(new THREE.Vector3());
      p.position.copy(b.worldToLocal(bp.add(new THREE.Vector3(CHIBI_BACK[0], CHIBI_BACK[1], CHIBI_BACK[2] - (q.cape ? 0.09 : 0)).applyQuaternion(oq))));
      p.quaternion.copy(bq.invert().multiply(oq)); if (Array.isArray(q.rot)) p.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...q.rot)));
    }
    if (q.name === "mirror") parts.mirror = p; }
  const F = animated(obj, holder, CHIBI_H, handL, handR, chibiClipSet());
  F.parts = parts; F.chibi = true; F.body = body;
  const sway = tailSway(obj, "head", HAIR_TAIL[look.hair]), flow = look.cape ? tailSway(obj, "chest", CAPE_TAIL) : null, face = faceOf(FACE_PARTS, F, look.libId), up = F.update; F.sway = sway; F.face = face.set;
  F.update = dt => { up(dt); if (sway) sway(dt); if (flow) flow(dt); face.tick(dt); }; face.tick(0);
  return F;
}
/* 표정(2026-12-25): 하고 있는 동작이 정한다 — 맞거나 쓰러지면 찡그림, 환호하면 웃음, 그 밖엔 몇 초마다 깜빡임. 박자는 사서마다 어긋나게 */
const FACE_ACT = [[/^(Hit|Death)/, "Face_Hurt"], [/^Cheer/, "Face_Happy"]];
function faceOf(parts, F, id) {
  let held = null, t = 0, seed = [...String(id || "")].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) >>> 0; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296; let next = 1 + rnd() * 3;
  const show = n => { for (const p of parts) p.visible = p.name === n; };
  /* 처음 세 번은 표정 부품을 전부 "안 그려지게" 켜 둔다: 그래픽 메모리에 미리 올려, 첫 깜빡임·첫 피격에 멈칫하지 않게 */
  const mats = []; for (const p of parts) p.traverse(m => { if (m.isMesh) mats.push(...[].concat(m.material)); }); let warm = 3; const paint = on => { for (const m of mats) { m.colorWrite = on; m.depthWrite = on; } }; paint(false);
  return { set: n => { held = n ? "Face_" + n : null; }, tick(dt) { t += dt; if (warm > 0) { if (dt > 0) warm--; if (warm > 0 && !held) { for (const p of parts) p.visible = true; return; } warm = 0; paint(true); } const a = FACE_ACT.find(([re]) => re.test(F.current || "")); let n = held || (a && a[1]);
    if (!n) { if (t > next + 0.13) { t = 0; next = rnd() < 0.18 ? 0.12 : 2.2 + rnd() * 3.4; } else if (t > next) n = "Face_Blink"; } show(n); } };
}
/* 꼬리머리 흔들림(2026-12-25): 묶은 머리 뼈(hair.py TAIL)가 머리 움직임에 끌려 늦게 따라온다. 클립에는 없는 뼈라 서로 안 부딪친다.
   기울기 d(머리 뼈 기준 벡터) = 스프링: 목표 = 머리가 간 반대쪽 + 고개를 숙여도 아래로 처지려는 만큼. 순간 이동·긴 멈춤에도 튀지 않게 속도·시간을 자른다 */
export const CAPE_TAIL = [["capeb", 0.8]];   /* 망토(outfits.py cape)도 가슴 움직임에 끌린다 */
const HAIR_TAIL = { Hair_pony: [["hairb", 1]], Hair_twin: [["hairl", 1], ["hairr", 1]], Hair_braid: [["hairl", 0.8]], Hair_hime: [["hairb", 0.45]], Hair_wave: [["hairb", 0.35]] };
function tailSway(obj, base, tails) {
  const head = obj.getObjectByName(base), L = (tails || []).map(([n, w]) => ({ b: obj.getObjectByName(n), w })).filter(x => x.b); if (!head || !L.length) return null;
  const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), p = V(), last = V(), vel = V(), q = Q(), down0 = V(), down = V(), goal = V(), ax = V(), turn = Q(); let first = true;
  head.updateWorldMatrix(true, false); down0.set(0, -1, 0).applyQuaternion(head.getWorldQuaternion(q).invert());
  for (const x of L) { x.q0 = x.b.quaternion.clone(); x.d = V(); x.v = V(); }
  const step = dt => {
    head.updateWorldMatrix(true, false); head.getWorldPosition(p); head.getWorldQuaternion(q).invert(); dt = Math.min(dt, 0.05);
    if (first || dt <= 0) { last.copy(p); first = false; }
    vel.copy(p).sub(last).divideScalar(Math.max(dt, 1 / 240)); last.copy(p); if (vel.length() > 9) vel.setLength(9);
    vel.applyQuaternion(q); down.set(0, -1, 0).applyQuaternion(q);
    goal.copy(down).sub(down0).multiplyScalar(0.55).addScaledVector(vel, -0.17); goal.addScaledVector(down0, -goal.dot(down0)); if (goal.length() > 0.95) goal.setLength(0.95);
    for (const x of L) {
      for (let i = 0, n = 3, h = dt / n; i < n; i++) { x.v.addScaledVector(goal, 95 * h).addScaledVector(x.d, -95 * h).multiplyScalar(Math.exp(-7.5 * h)); x.d.addScaledVector(x.v, h); }
      if (x.d.length() > 1.1) x.d.setLength(1.1);
      const a = x.d.length() * x.w; ax.copy(down0).cross(x.d); if (a > 1e-4 && ax.lengthSq() > 1e-8) x.b.quaternion.copy(turn.setFromAxisAngle(ax.normalize(), a)).multiply(x.q0); else x.b.quaternion.copy(x.q0);
    }
  };
  step.swing = () => Math.max(...L.map(x => x.d.length())); return step;
}
/* KayKit 무기 크기 → 꼬마 뼈 공간: 같은 뼈 이름이라 위치·방향은 맞고, 크기만 두 모델 키 비율로 */
let KK_TO_CHIBI = 0.55;
function measureKK() {
  if (!models || !chibi) return; const kb = new THREE.Box3().setFromObject(models.Mage), cb = new THREE.Box3();
  chibi.updateMatrixWorld(true); chibi.traverse(n => { if (n.isSkinnedMesh && /^(Chibi|Hair_)/.test(partOf(n, chibi))) cb.expandByObject(n); });
  const kh = kb.max.y - kb.min.y, ch = cb.max.y - cb.min.y; if (kh > 0 && ch > 0) KK_TO_CHIBI = 0.8 * ch / kh;
}

/* 자리표시(모델이 없을 때): 시안 같은 도형. act 는 시간만 기다린다 */
function placeholderFigure(look) {
  const O = look.chibi ? look : null;
  const g = new THREE.Group(), c = new THREE.Color(O && O.cloth || look.palette.accent), m = new THREE.MeshStandardMaterial({ color: c, flatShading: true });
  const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.35, 6), m); cloak.position.y = 0.68;
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.5, 6), m); chest.position.y = 1.32;
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25, 0), m); head.position.y = 1.8;
  g.add(cloak, chest, head);
  if (O) for (const q of O.props) attachProp(g, q, 1, c, PH_ANCHOR[q.bone]);
  const holder = new THREE.Group(); holder.add(g);
  let t = 0;
  const F = {
    obj: holder, placeholder: true, current: null, height: TARGET_H, hand: () => chest, parts: {},
    update(dt) { t += dt; g.position.y = Math.sin(t * 3) * 0.03; g.rotation.z = F.current && /Hit|Death/.test(F.current) ? -0.25 : 0; },
    act(name, o = {}) { F.current = name; return o.once ? new Promise(r => setTimeout(r, 600 / (o.speed || 1))) : Promise.resolve(); },
  };
  return F;
}

export function makeFigure(look) {
  const F = look.chibi ? (chibi && clips ? chibiFigure(look) : placeholderFigure(look))
    : look.monster && models && monsterReady(look.monster) ? monsterFigure(look) : models ? realFigure(look) : placeholderFigure(look);
  /* 손님 장신구: 등 뒤 허리께에 작게. 몬스터는 키·폭에 맞춰 몸 밖 옆자리 */
  if (look.accessory) { const acc = buildProp(look.accessory, new THREE.Color(look.palette.accent)); if (acc) { acc.scale.setScalar(0.55); acc.userData.accessory = true;
    if (F.monster) acc.position.set(Math.max(0.32, (F.halfW || 0) + 0.05), 0.55 * F.height / TARGET_H, -0.25); else acc.position.set(0.32, 0.55, -0.25); F.obj.add(acc); } }
  /* 발밑 둥근 그림자 판 */
  F.obj.add(shadowDisc());
  ashable(F.obj);   /* 쓰러질 때 바스라지는 셰이더를 미리(ash.js) */
  /* 이 figure 가 따로 만든 지오메트리·재질(소품·그림자·자리표시 도형)은 정리할 때 지운다. 모델 지오메트리는 원본과 공유라 남긴다 */
  F.obj.traverse(n => { if (n.isMesh && !n.isSkinnedMesh && !n.userData.fromModel) n.userData.own = true; });
  return F;
}

/* ---------- 몬스터(적 모델 다양화, js/stage/monsters.js) ---------- */
const MBASE = new URL("../../assets/models/monsters/", import.meta.url).href;
const MAX_W = 1.9;                          /* 몬스터 폭(x·z 중 큰 값) 상한 = 사람 키. 네 발 짐승·용이 너무 작아지지 않게(옆 자리와 조금 겹쳐도 캐릭터는 배경층) */
const mons = new Map(), monLoading = new Map();   /* id → { scene, clips } / 받는 중 promise */
/* 처음 보는 id 만 받는다. 실패해도 reject 하지 않는다(그 적은 사람 모델로) */
export function loadMonsters(ids) {
  const want = [...new Set((ids || []).filter(isMonster))];
  return Promise.all(want.map(id => {
    if (mons.has(id)) return null; if (monLoading.has(id)) return monLoading.get(id);
    const m = MONSTERS[id], L = newLoader();
    if (m.puppet) {   /* 꼭두각시: 바탕 모델만 있으면 된다 */
      const base = m.puppet.base, pr = (isMonster(base) ? loadMonsters([base]) : loadCharacters())
        .then(() => { if (isMonster(base) ? mons.has(base) : models && models[base]) mons.set(id, { puppet: base }); else console.warn("[stage] 꼭두각시 바탕 모델 없음 — 사람 모델로", id); })
        .finally(() => monLoading.delete(id));
      monLoading.set(id, pr); return pr;
    }
    const pr = (m.kaykit ? loadCharacters() : Promise.resolve()).then(() => L.loadAsync(MBASE + m.file).catch(() => L.loadAsync(MBASE + m.file)))   /* 한 번 끊긴 건 다시 받아 본다 */
      .then(g => { if (m.kaykit && !clips) throw new Error("anims.glb 없음"); mons.set(id, { scene: g.scene, clips: m.kaykit ? clips : g.animations }); })
      .catch(e => console.warn("[stage] 몬스터 모델을 못 받음 — 사람 모델로", id, e && e.message))
      .finally(() => monLoading.delete(id));
    monLoading.set(id, pr); return pr;
  })).then(() => {});
}
export const monsterReady = id => mons.has(id);
/* 아직 오는 중인 적 모델(2026-12-28 큐 양: 같은 적이 사람이었다 괴물이었다 하지 않게). makeFigure 와 같은 모양이지만 모델이 올 때까지 몸을 숨기고,
   오면 같은 F 안에서 몸만 바꾼다(무대가 쥔 F·F.obj 는 그대로). 못 받거나 giveUp 이 먼저면 사람 모델로 끝까지. onShow(왔나) */
export const monsterPending = id => monLoading.has(id);
export function lateFigure(look, giveUp, onShow) {
  const obj = new THREE.Group(), old = makeFigure(look); let inner = old, wait = 0, gone = false, last = ["Idle", {}];
  old.obj.visible = false; obj.add(old.obj);
  const own = { obj, act(name, o) { last = [name, o || {}]; const mine = inner, pr = Promise.resolve(mine.act(name, o)); if (mine === old) { wait++; pr.finally(() => { wait--; }); } return pr; },
    update(dt) { inner.update(dt); if (inner !== old && wait) old.update(dt); },   /* 옛 몸에서 시작한 동작도 끝까지 돌려 기다리는 쪽이 멈추지 않게 */
    dispose() { gone = true; for (const f of new Set([old, inner])) if (f.dispose) f.dispose(); } };
  Promise.race([loadMonsters([look.monster]), giveUp]).then(() => { if (gone) return;
    const ok = monsterReady(look.monster);
    if (ok) { const f = makeFigure(look); obj.add(f.obj); inner = f; f.act(...(last[1].once && !/^Death/.test(last[0]) ? ["Idle"] : last)); } else old.obj.visible = true;
    if (onShow) onShow(ok); });
  return new Proxy(own, { get: (t, k) => k in t ? t[k] : inner[k], set: (t, k, v) => { (k in t ? t : inner)[k] = v; return true; }, has: (t, k) => k in t || k in inner });
}

/* 무대가 부르는 동작 이름 → 몬스터 표준 클립(빌드가 바꿔 둔 이름). 배열은 앞에서부터 있는 것 */
const MON_ACT = { Idle: ["Idle"], Running_A: ["Run"], Hit_A: ["Hit"], Hit_B: ["Hit"], Block: ["Block", "Hit"], Block_Hit: ["Block", "Hit"], Dodge_Backward: ["Dodge", "Hit"], Death_A: ["Death"] };   /* 적 환호는 없음(2026-12-18): 무대가 적에게 Cheer 를 부르지 않는다 */
/* 클립이 없을 때 대신하는 코드 동작(rig 그룹을 움직임). 공격=앞으로 들이받기, 맞음·막기·피하기=흔들기, 쓰러짐=옆으로 눕기 */
const FAKE = { attack: "lunge", Hit_A: "shake", Hit_B: "shake", Block: "shake", Block_Hit: "shake", Dodge_Backward: "back", Death_A: "fall" };
const FAKE_S = 0.45;

function monsterFigure(look) {
  const id = look.monster, M = MONSTERS[id], src = mons.get(id);
  if (M.kaykit) { const F = realFigure(look, src.scene, M.h); F.monster = id; F.halfW = 0.35; return F; }
  if (M.puppet) {
    const base = src.puppet, srcScene = isMonster(base) ? mons.get(base).scene : models[base];
    const F = realFigure({ ...look, model: isMonster(base) ? "Rogue" : base }, srcScene, M.h); F.monster = id; F.halfW = 0.35;
    const P = dressPuppet(F.obj, F.obj.children[0], F.height), up = F.update, dp = F.dispose;
    F.update = dt => { up(dt); P.update(); }; F.dispose = () => { dp(); P.dispose(); };
    return F;
  }
  const obj = SkeletonUtils.clone(src.scene), rig = new THREE.Group(), holder = new THREE.Group();
  rig.add(obj); holder.add(rig);
  const accent = new THREE.Color(look.palette.accent), bodyCol = accent.clone().lerp(new THREE.Color(0xffffff), 0.25), bodyDark = accent.clone().multiplyScalar(0.55);
  /* "body": 몸통 재질만 손님 색(이름이 Main → 밝게, Secondary·Dark → 어둡게). 눈·이빨·뿔·혀는 원래 색.
     이름으로 못 찾으면 꼭짓점이 가장 많은 재질 하나를 몸통으로 */
  let bodyMats = null;
  if (M.tint === "body") {
    const cnt = new Map(); obj.traverse(n => { if (!n.isMesh) return; const ms = [].concat(n.material), g = n.geometry;
      const groups = g.groups && g.groups.length ? g.groups : [{ count: g.index ? g.index.count : g.attributes.position.count, materialIndex: 0 }];
      for (const gr of groups) { const m = ms[gr.materialIndex || 0]; if (m) cnt.set(m, (cnt.get(m) || 0) + gr.count); } });
    bodyMats = new Map(); for (const m of cnt.keys()) { if (/main/i.test(m.name)) bodyMats.set(m, /dark/i.test(m.name) ? bodyDark : bodyCol); else if (/secondary/i.test(m.name)) bodyMats.set(m, bodyDark); }
    if (!bodyMats.size) { let best = null, c0 = 0; for (const [m, c] of cnt) if (c > c0) { c0 = c; best = m; } if (best) bodyMats.set(best, bodyCol); }
  }
  obj.traverse(n => {
    if (!n.isMesh) return;
    n.userData.fromModel = true; n.frustumCulled = false;
    n.material = [].concat(n.material).map(m0 => { const m = phongOf(m0).clone(); if (!m0.isMeshStandardMaterial && !m0.isMeshPhongMaterial) return m0;
      if (bodyMats) { if (bodyMats.has(m0)) m.color.copy(bodyMats.get(m0)); } else if (typeof M.tint === "number") m.color.lerp(accent, M.tint);
      if (!n.geometry.attributes.normal) m.flatShading = true;
      return m; });
    if (n.material.length === 1) n.material = n.material[0];
    n.userData.ownMat = true;
  });
  const mixer = new THREE.AnimationMixer(obj), clipsM = src.clips, has = n => !!THREE.AnimationClip.findByName(clipsM, n);
  /* 키 맞추기: Idle 첫 자세에서 잰다(나는 것은 떠 있는 자세라 바닥에 내린다) */
  const idle = THREE.AnimationClip.findByName(clipsM, "Idle");
  /* 날갯짓처럼 Idle 중에 크기가 바뀌므로 여러 순간의 상자를 합친다 */
  if (M.rotY) obj.rotation.y = M.rotY;
  const box = new THREE.Box3(), a0 = idle && mixer.clipAction(idle); let floorY = 0;   /* 바닥 = Idle 첫 순간의 발 높이(합친 상자 바닥이면 떠 보임) */
  if (a0) a0.play();
  for (let i = 0; i < (a0 ? 12 : 1); i++) {
    if (a0) { a0.time = idle.duration * i / 12; mixer.update(0); }
    obj.updateMatrixWorld(true);
    const b = new THREE.Box3(); obj.traverse(n => { if (n.isMesh) { if (n.isSkinnedMesh) n.computeBoundingBox(); b.expandByObject(n); } });
    if (i === 0) floorY = b.min.y; box.union(b);
  }
  const sz = box.getSize(new THREE.Vector3()), w = Math.max(sz.x, sz.z) || 1;
  const k = Math.min(M.h / (sz.y || 1), (M.maxW || MAX_W) * 0.95 / w);   /* 표본 사이 순간이 조금 더 클 수 있어 5% 여유 */
  obj.scale.multiplyScalar(k);
  obj.position.set(-(box.min.x + box.max.x) / 2 * k, -floorY * k, -(box.min.z + box.max.z) / 2 * k);
  obj.traverse(n => { if (n.isSkinnedMesh) n.boundingBox = null; });
  mixer.stopAllAction();
  const handPt = new THREE.Object3D(); handPt.position.set(0, sz.y * k * 0.5, sz.z * k * 0.5); holder.add(handPt);
  const actions = {}; let cur = null, atkN = 0, fake = null;
  const resetRig = () => { rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0); };
  const F = {
    obj: holder, rig, placeholder: false, current: null, height: sz.y * k, halfW: sz.x * k / 2, monster: id,
    hand: () => handPt,
    debugClip: () => cur && cur.getClip().name, clipDur: () => cur ? cur.getClip().duration : 0,
    update(dt) {
      mixer.update(dt);
      if (!fake) return;
      fake.t += dt * fake.speed; const x = Math.min(1, fake.t / FAKE_S), s = Math.sin(Math.PI * x);
      if (fake.kind === "lunge") rig.position.z = s * 0.35;
      else if (fake.kind === "shake") rig.rotation.z = Math.sin(x * Math.PI * 4) * 0.14 * (1 - x);
      else if (fake.kind === "back") rig.position.z = -s * 0.3;
      else if (fake.kind === "fall") { rig.rotation.z = -x * 1.35; rig.position.y = -x * 0.1; }
      if (x >= 1) { const r = fake.res; if (fake.kind !== "fall") resetRig(); fake = null; r && r(); }
    },
    dispose() { mixer.stopAllAction(); mixer.uncacheRoot(obj); obj.traverse(n => { if (n.isSkinnedMesh && n.skeleton) n.skeleton.dispose(); }); },
    act(name, o = {}) {
      if (fake) { const r = fake.res; fake = null; r && r(); }
      resetRig(); F.current = name;
      const isAtk = /Attack|Spellcast/.test(name);
      let want = isAtk ? ((atkN++ % 2 && has("Attack2")) ? ["Attack2", "Attack"] : ["Attack", "Attack2"]) : (MON_ACT[name] || ["Idle"]);
      const clipName = want.find(has);
      if (!clipName || (clipName === "Idle" && name !== "Idle")) {
        const kind = FAKE[isAtk ? "attack" : name];
        play("Idle", {}, false);
        if (!o.once || !kind) return Promise.resolve();
        return new Promise(res => { fake = { kind, t: 0, speed: o.speed || 1, res }; });
      }
      return play(clipName, o, true);
    },
  };
  function play(clipName, o, ret) {
    const clip = THREE.AnimationClip.findByName(clipsM, clipName); if (!clip) return Promise.resolve();
    const a = actions[clipName] || (actions[clipName] = mixer.clipAction(clip));
    if (a === cur && !o.once) return Promise.resolve();
    a.reset(); a.setEffectiveTimeScale(o.speed || 1); a.setEffectiveWeight(1);
    a.setLoop(o.once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = !!o.once;
    if (cur && cur !== a) a.crossFadeFrom(cur, (o.fadeMs ?? 120) / 1000, false);
    a.play(); cur = a;
    if (!o.once || !ret) return Promise.resolve();
    return new Promise(res => { const done = e => { if (e.action === a) { mixer.removeEventListener("finished", done); res(); } }; mixer.addEventListener("finished", done); });
  }
  return F;
}

let shadowTex = null;
function shadowDisc() {
  if (!shadowTex) { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); shadowTex = new THREE.CanvasTexture(c); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.renderOrder = -1; return m;
}
