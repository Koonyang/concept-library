/* 전설(L) 책장 전용 연출 — 교환 하나 동안 이어지는 "장치(rig)" (2026-12-10 큐 양: 같은 이펙트가 주사위마다 번쩍하고 끝나지 말고,
   나타나는 방식·무엇을 하는지·상대에게 무슨 일이 생기는지까지 보이게).
   「세 갈래의 봉인」(three-seals, 주사위 셋):
     바닥  상대 발밑에 세 갈래 문양(Sigil)이 디졸브로 떠오른다. 살 셋 = 주사위 셋, 봉인이 걸릴 때마다 살 하나씩 켜진다.
     봉인  주사위 하나 = 금 띠(SealBand) 하나. 상대 몸 두 배 크기로 디졸브되며 나타나 → 돌면서 조여들어 → 몸에 "철컥" 물린다.
           물리는 순간 상대 동작이 멈춘다(정지). 띠는 가슴·허리·무릎에 남아 있다. 그 주사위를 지면(사서가 맞으면) 띠가 조이다 금 가며 부서진다.
     잠금  마지막 주사위 뒤 자물쇠(LockBody·Shackle)가 가슴 앞에 디졸브로 나타나 고리가 내리꽂히며 잠긴다 → 띠가 한 번 더 조이고
           문양 전체가 번쩍, 상대는 걸린 봉인 수만큼 더 길게 멈춘다 → 전부 가장자리부터 금빛으로 타 들어가며 사라진다.
   모델: assets/models/fx/legend-seal.glb (tools/assets/blender/legend-seal.py, Blender). 못 받았으면 코드 도형으로 같은 연출.
   시간: 무대에선 실제 시계(o.clock)로 움직인다 — 무대 슬로우·느린 프레임과 따로, 교환 박자와 같다. speed 2.5 = 빨리 감기 */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

const LEGEND_GOLD = 0xffd24a;   /* fx.js LEGEND_GOLD 와 같음 */
export const SEAL_BEAT_MS = 620;      /* 봉인 하나 박자(교환 안 단계 사이 간격, 빨리 감기 아님) */
export const SEAL_CLAMP_MS = 420;     /* 봉인이 나타나 몸에 물리기까지 */
export const LOCK_MS = 1250;          /* 잠금 전체(나타남 → 잠김 → 멈춤 → 사라짐) */
export const LOCK_CLICK_MS = 330;     /* 잠금 안에서 철컥 하는 순간 */

/* ---------- 모델 ---------- */
let parts = null, loading = null, nparts = null, nloading = null;
export function loadLegendModels() {
  if (!nparts && !nloading) {   /* 「밤에 들어 올린 것」 모델(22KB) */
    const nurl = new URL("../../assets/models/fx/legend-night.glb", import.meta.url).href;
    nloading = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(nurl).then(g => {
      const P = {}; g.scene.traverse(n => { if (n.isMesh) { n.geometry.userData.keep = true; P[n.name] = n.geometry; } });
      g.scene.traverse(n => { if (!n.isMesh && n.children.length && n.children.every(c => c.isMesh)) P[n.name] = n.children.map(c => { c.geometry.userData.keep = true; return c.geometry; }); });
      nparts = P; return P; }).catch(e => { console.warn("legend-night.glb", e); nparts = {}; return nparts; });
  }
  if (parts || loading) return Promise.all([loading || Promise.resolve(parts), nloading]).then(() => parts);
  const url = new URL("../../assets/models/fx/legend-seal.glb", import.meta.url).href;
  loading = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url).then(g => {
    const P = {}; g.scene.traverse(n => { if (n.isMesh) { n.geometry.userData.keep = true; P[n.name] = n.geometry; } });
    /* 여러 재질로 나뉜 메시(띠: 금·새긴 글자)는 그룹 안 자식 메시로 들어온다 → 이름 붙은 부모 아래 자식 둘 */
    g.scene.traverse(n => { if (!n.isMesh && n.children.length && n.children.every(c => c.isMesh)) P[n.name] = n.children.map(c => { c.geometry.userData.keep = true; return c.geometry; }); });
    parts = P; return P; }).catch(e => { console.warn("legend-seal.glb", e); parts = {}; return parts; });
  return Promise.all([loading, nloading]).then(() => parts);
}
/* 모델이 없을 때 대신 쓰는 도형(같은 크기 기준: 띠 반지름 1, 자물쇠 몸통 0.62×0.52, 문양 반지름 1) */
let fallback = null;
function geos() {
  const P = parts || {};
  if (!fallback) {
    fallback = { SealBand: new THREE.CylinderGeometry(1, 1, 0.16, 40, 1, true), LockBody: new THREE.BoxGeometry(0.62, 0.52, 0.24), Shackle: new THREE.TorusGeometry(0.2, 0.045, 6, 16, Math.PI).translate(0, 0.34, 0),
      Keyhole: new THREE.CircleGeometry(0.06, 10).translate(0, 0.06, 0.125), Sigil: new THREE.RingGeometry(0.95, 1, 48).rotateX(-Math.PI / 2) };
    for (let k = 0; k < 3; k++) { const a = Math.PI / 2 + k / 3 * Math.PI * 2 + Math.PI / 3;
      fallback["SigilSpoke" + k] = new THREE.PlaneGeometry(0.05, 0.64).rotateX(-Math.PI / 2).rotateY(-a + Math.PI / 2).translate(Math.cos(a) * 0.54, 0, -Math.sin(a) * 0.54); }
    for (const k in fallback) fallback[k].userData.keep = true;
  }
  const g = k => P[k] || fallback[k];
  return { band: [].concat(g("SealBand")), lock: [].concat(g("LockBody")), shackle: [].concat(g("Shackle")), keyhole: [].concat(g("Keyhole")), sigil: [].concat(g("Sigil")), spokes: [0, 1, 2].map(k => [].concat(g("SigilSpoke" + k))) };
}

/* ---------- 재질 ---------- */
/* 디졸브(나타남·사라짐): 물체 좌표 노이즈로 구멍이 번지고, 경계는 밝은 금빛으로 탄다. u.uD 0 = 다 보임, 1.05 = 다 사라짐 */
export function dissolvable(mat, u, freq) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uD = u.uD; sh.uniforms.uEdge = u.uEdge;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSp = position;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vSp; uniform float uD; uniform vec3 uEdge;
float sH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float sN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(sH(i), sH(i + vec3(1,0,0)), f.x), mix(sH(i + vec3(0,1,0)), sH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(sH(i + vec3(0,0,1)), sH(i + vec3(1,0,1)), f.x), mix(sH(i + vec3(0,1,1)), sH(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
float sn = 0.65 * sN(vSp * ${freq.toFixed(1)}) + 0.35 * sN(vSp * ${(freq * 2.7).toFixed(1)});
if (sn < uD) discard;
float sEdge = uD > 0.001 ? 1.0 - smoothstep(0.0, 0.08, sn - uD) : 0.0;`)
      .replace("#include <dithering_fragment>", "gl_FragColor.rgb = mix(gl_FragColor.rgb, uEdge * 2.6, sEdge);\n#include <dithering_fragment>");
  };
  mat.customProgramCacheKey = () => "legend-dissolve-" + freq;
  return mat;
}
const U = () => ({ uD: { value: 1.05 }, uEdge: { value: new THREE.Color(0xfff2b8) } });
function goldMats(u, freq, glow = 0.55) {   /* [금, 새긴 글자(어두운 금)] — 띠·자물쇠는 메시 하나에 두 재질 */
  const gold = dissolvable(new THREE.MeshStandardMaterial({ color: 0xffc443, metalness: 0.55, roughness: 0.32, emissive: 0xb07400, emissiveIntensity: glow, flatShading: true }), u, freq);
  const dark = dissolvable(new THREE.MeshStandardMaterial({ color: 0x7a4c12, metalness: 0.5, roughness: 0.5, emissive: 0x3a2200, emissiveIntensity: 0.6, flatShading: true }), u, freq);
  return [gold, dark];
}
export const glowMat = (color, op = 0) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, fog: false });
function meshOf(geoList, mats) {   /* geoList = [지오메트리…](재질 수만큼) → 그룹 하나 */
  const g = new THREE.Group(); geoList.forEach((geo, i) => g.add(new THREE.Mesh(geo, mats[Math.min(i, mats.length - 1)]))); return g;
}

/* ---------- 시간 곡선 ---------- */
const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x;
const seg = (t, a, b) => cl((t - a) / (b - a));
const easeOut = x => 1 - Math.pow(1 - x, 3), easeIn = x => x * x * x;
const back = x => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);   /* 살짝 넘쳤다 돌아옴 */

/* 세 갈래의 봉인 장치.
   target = { obj: 상대 Object3D, height: 몸 높이(월드) }
   o = { clock() → ms(있으면 이 시계로), light(color, dist, pos), flash(pos, color, size), burst(pos, color, n, spread), shake(amp), freeze(ms), speed }
   반환 { seal(i, ok), lock() → 잠금이 끝까지 걸리는 ms, end(), info } */
export function sealRig(fx, target, o = {}) {
  const sp = o.speed || 1, ms = x => x / sp;
  const G = geos(), H = Math.max(0.9, target.height || 1.6);
  /* 띠가 몸에 물렸을 때 반지름: 실제 몸 폭(가로 상자, 모자 챙·팔 포함)의 0.85배 — 몸 밖에 보이게, 너무 작거나 크지 않게 */
  const bb = new THREE.Box3().setFromObject(target.obj), bw = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2;
  const R = THREE.MathUtils.clamp(Number.isFinite(bw) && bw > 0 ? bw * 0.85 : H * 0.3, H * 0.28, H * 0.45);
  const root = new THREE.Group(); root.position.copy(target.obj.position);
  const mats = [], uniforms = [];
  const track = m => { [].concat(m).forEach(x => mats.push(x)); return m; };
  /* 바닥 문양: 몸 반지름의 2.3배(캐릭터 발밑만, 화면을 덮지 않음) */
  const sigU = { op: 0 }, sigil = new THREE.Group(); sigil.position.y = 0.03; sigil.scale.setScalar(R * 1.9); root.add(sigil);
  const sigMat = track(glowMat(LEGEND_GOLD, 0)), sigBase = meshOf(G.sigil, [sigMat]); sigil.add(sigBase);
  const spokes = G.spokes.map(gl => { const m = track(glowMat(0xffc860, 0)); const s = meshOf(gl, [m]); sigil.add(s); return { m, on: 0, lit: -1, fail: -1 }; });
  /* 봉인 띠 셋: 가슴·허리·무릎, 서로 조금씩 기울어 세 갈래로 엇갈림 */
  const H_AT = [0.55, 0.36, 0.17], TILT = [[0.12, 0.0], [-0.08, 0.14], [0.06, -0.12]];
  const bands = [0, 1, 2].map(i => { const u = U(); uniforms.push(u); const g = meshOf(G.band, track(goldMats(u, 7))); g.visible = false; root.add(g);
    return { g, u, i, t0: -1, ok: true, y: H * H_AT[i], tilt: TILT[i], spin: 0, gone: false }; });
  /* 자물쇠: 가슴 앞(카메라 쪽), 몸 높이의 0.15(얼굴보다 작게 — 상대를 가리지 않음) */
  const lockU = U(); uniforms.push(lockU);
  const lockG = new THREE.Group(), LS = H * 0.15 / 0.9; lockG.scale.setScalar(LS); lockG.visible = false; root.add(lockG);
  const lockMats = track(goldMats(lockU, 9, 0.25)), body = meshOf(G.lock, lockMats), shackle = meshOf(G.shackle, [lockMats[0]]);
  const keyM = track(glowMat(0xfff6d0, 0)), key = meshOf(G.keyhole, [keyM]);
  lockG.add(body, shackle, key);
  if (parts && parts.LockBody) { /* glTF: 몸통 원점이 가운데, 고리 원점 = 다리 아래 끝(0.08) */ shackle.position.y = 0.08; }
  const L = o.light ? o.light(LEGEND_GOLD, 5, root.position.clone().add(new THREE.Vector3(0, H * 0.9, R * 2.6))) : null;
  const shards = [];   /* 사라질 때 띠에서 떨어져 떠오르는 금 조각 */
  const shardGeo = new THREE.TetrahedronGeometry(0.045, 0), shardMat = track(glowMat(LEGEND_GOLD, 1));
  const info = { H: +H.toFixed(2), R: +R.toFixed(2), seals: 0, ok: 0, failed: 0, locked: false, lockIn: 0, frozenMs: 0, done: false };
  let el = 0, lockT = -1, endT = -1, sigT = 0, pulse = 0;
  const now = () => el;
  const worldAt = (y, z = R * 1.05) => root.position.clone().add(new THREE.Vector3(0, y, z));
  const freeze = t => { info.frozenMs += t; o.freeze && o.freeze(t); };

  /* 이벤트(한 번만): [시각, 함수] */
  const events = [];
  const at = (t, fn) => events.push({ t, fn });

  const c0 = o.clock ? o.clock() : 0;
  function step(k, dt, e) {
    el = o.clock ? o.clock() - c0 : e;   /* 무대는 실제 시계(느린 기기에서도 교환 박자와 맞음), 화면 찍기는 넘겨준 경과 시간 */ for (let i = events.length - 1; i >= 0; i--) if (events[i].t <= el) { const ev = events.splice(i, 1)[0]; ev.fn(); }
    root.position.copy(target.obj.position);
    if (L) L.intensity = Math.max(0, L.intensity - dt * 14 * sp);
    pulse = Math.max(0, pulse - dt * 3 * sp);
    /* 문양: 떠오름(0~220) → 끝(endT)에서 사라짐 */
    const sIn = easeOut(seg(el - sigT, 0, ms(260))), sOut = endT >= 0 ? seg(el - endT, ms(120), ms(420)) : 0;
    sigil.rotation.y += dt * 0.6 * sp; sigil.scale.setScalar(R * 1.9 * (0.6 + 0.4 * sIn) * (1 + 0.12 * pulse));
    sigMat.opacity = (0.4 * sIn + 0.35 * pulse) * (1 - sOut);
    spokes.forEach(s => { let v = 0;
      if (s.lit >= 0) { const q = el - s.lit; v = q < ms(90) ? 1.6 * seg(q, 0, ms(90)) : 1 + 0.6 * Math.exp(-(q - ms(90)) / ms(160)); }
      if (s.fail >= 0) { const q = el - s.fail; v = q < ms(260) ? (Math.floor(q / ms(45)) % 2 ? 0.15 : 0.8) : 0; }
      s.m.opacity = Math.min(0.7, v * 0.5 + pulse * 0.3 * (s.lit >= 0 ? 1 : 0)) * (1 - sOut); });
    /* 봉인 띠 */
    for (const b of bands) {
      if (b.t0 < 0 || b.gone) { b.g.visible = false; continue; }
      const q = el - b.t0; b.g.visible = true;
      const appear = seg(q, 0, ms(180)), close = easeIn(seg(q, ms(120), ms(SEAL_CLAMP_MS)));
      let s, D;
      if (b.ok) {
        const snap = seg(q, ms(SEAL_CLAMP_MS), ms(SEAL_CLAMP_MS + 120));
        s = q < ms(SEAL_CLAMP_MS) ? 1.75 - 0.77 * close : 0.98 * (snap < 1 ? 0.9 + 0.1 * back(snap) : 1);
        D = 1.05 * (1 - appear);
        b.spin += dt * sp * (q < ms(SEAL_CLAMP_MS) ? 10 * (1 - 0.7 * close) : 0.35);
      } else {   /* 진 봉인: 조이다가(1.3배에서 멈춤) 금 가며 부서짐 */
        s = 1.75 - 0.45 * close; D = q < ms(SEAL_CLAMP_MS - 40) ? 1.05 * (1 - appear) : 1.05 * seg(q, ms(SEAL_CLAMP_MS - 40), ms(SEAL_CLAMP_MS + 140));
        b.spin += dt * sp * 10 * (1 - 0.8 * close);
        if (D >= 1.04) b.gone = true;
      }
      /* 잠김: 한 번 더 조임(0.98 → 0.9) */
      if (lockT >= 0 && b.ok) s *= 1 - 0.08 * easeIn(seg(el - lockT, ms(200), ms(LOCK_CLICK_MS)));
      if (endT >= 0) D = Math.max(D, 1.05 * seg(el - endT, ms(40 + b.i * 60), ms(380 + b.i * 60)));
      const tw = b.ok ? 1 - seg(q, ms(SEAL_CLAMP_MS), ms(SEAL_CLAMP_MS + 160)) * 0.5 : 1;
      b.g.position.y = b.y + H * 0.08 * (1 - close);
      b.g.rotation.set(b.tilt[0] * tw, b.spin, b.tilt[1] * tw);
      b.g.scale.set(R * s, R * s * 1.5, R * s); b.u.uD.value = D;
      b.u.uEdge.value.setHex(b.ok ? 0xfff2b8 : 0xff7a3a);
    }
    /* 자물쇠 */
    if (lockT >= 0) {
      const q = el - lockT; lockG.visible = true;
      const app = easeOut(seg(q, 0, ms(220))), slam = easeIn(seg(q, ms(200), ms(LOCK_CLICK_MS)));
      lockG.position.set(0, H * 0.5 + 0.04 * (1 - app), R * 1.35);
      const jit = q > ms(LOCK_CLICK_MS) && q < ms(LOCK_CLICK_MS + 160) ? Math.sin(q * 0.25 * sp) * 0.06 * (1 - seg(q, ms(LOCK_CLICK_MS), ms(LOCK_CLICK_MS + 160))) : 0;
      lockG.rotation.set(0, 0, jit); lockG.scale.setScalar(LS * (0.55 + 0.45 * app) * (q > ms(LOCK_CLICK_MS) ? 1 + 0.08 * Math.exp(-(q - ms(LOCK_CLICK_MS)) / ms(70)) : 1));
      shackle.position.y = (parts && parts.LockBody ? 0.08 : 0) + 0.24 * (1 - slam);
      lockU.uD.value = endT >= 0 ? 1.05 * seg(el - endT, 0, ms(360)) : 1.05 * (1 - seg(q, 0, ms(200)));
      keyM.opacity = q > ms(LOCK_CLICK_MS) ? (0.6 + 0.4 * Math.sin((q - ms(LOCK_CLICK_MS)) * 0.02 * sp)) * (endT >= 0 ? 1 - seg(el - endT, 0, ms(200)) : 1) : 0;
    }
    /* 조각 */
    for (let i = shards.length - 1; i >= 0; i--) { const s = shards[i], q = (el - s.t0) / ms(700);
      if (q >= 1) { root.remove(s.m); shards.splice(i, 1); continue; }
      s.m.position.copy(s.p).addScaledVector(s.v, q * 0.7); s.m.position.y += q * q * 0.2; s.m.rotation.set(q * 8, q * 5, 0); s.m.scale.setScalar(1 - q); }
    if (endT >= 0 && el - endT > ms(560) && !info.done) { info.done = true; queueMicrotask(() => fx.kill && fx.kill(entry)); }
  }
  function spray(y, n, colorOk = true, rad = R) {
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.random() * 0.4, m = new THREE.Mesh(shardGeo, colorOk ? shardMat : track(glowMat(0xff8a4a, 1)));
      const p = new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad); m.position.copy(p); root.add(m);
      shards.push({ m, p, v: new THREE.Vector3(Math.cos(a) * 0.5, 0.5 + Math.random() * 0.6, Math.sin(a) * 0.5), t0: el }); }
  }
  const entry = fx.add(root, Infinity, step, () => { if (L) L.release(); mats.forEach(m => m.dispose()); shardGeo.dispose(); info.done = true; });

  return {
    info, group: root,
    /* i 번째 주사위의 봉인. ok = 그 주사위를 이겼거나 비김(사서가 안 맞음) */
    seal(i, ok = true) {
      const b = bands[Math.min(2, i)]; if (!b || b.t0 >= 0) return; b.t0 = now(); b.ok = ok; info.seals++;
      const s = spokes[Math.min(2, i)];
      if (ok) at(b.t0 + ms(SEAL_CLAMP_MS), () => { info.ok++; s.lit = now(); pulse = 1; if (L) L.intensity = 5;
        o.flash && o.flash(worldAt(b.y), 0xfff0b8, 0.7); o.burst && o.burst(worldAt(b.y), LEGEND_GOLD, 10, 0.9); o.shake && o.shake(0.07);
        freeze(ms(240)); });
      else at(b.t0 + ms(SEAL_CLAMP_MS - 40), () => { info.failed++; s.fail = now(); spray(b.y, 8, false, R * 1.3); o.shake && o.shake(0.04); });
    },
    /* 마지막: 자물쇠로 잠금. 걸린 봉인이 없으면 문양만 꺼짐. 반환 = 이 뒤로 기다릴 ms(잠김이 보일 때까지) */
    lock() {
      if (lockT >= 0 || endT >= 0) return 0;
      const okN = bands.filter(b => b.t0 >= 0 && b.ok).length;
      if (!okN) { endT = now() + ms(120); info.lockIn = 0; return ms(300); }
      /* 마지막 봉인이 물린 뒤에 잠근다(빨리 감기에서도 순서가 꼬이지 않게) */
      const last = Math.max(...bands.filter(b => b.t0 >= 0).map(b => b.t0 + ms(SEAL_CLAMP_MS)));
      lockT = Math.max(now(), last - ms(40)); info.locked = true; info.lockIn = lockT - now();
      at(lockT + ms(LOCK_CLICK_MS), () => { pulse = 1.6; if (L) L.intensity = 3; spokes.forEach(s => { if (s.lit >= 0) s.lit = now() - ms(90); });
        o.flash && o.flash(worldAt(H * 0.5, R * 1.4), 0xfff4d0, 0.6); o.burst && o.burst(worldAt(H * 0.5, R * 1.4), LEGEND_GOLD, 18, 1.3); o.shake && o.shake(0.14);
        freeze(ms(420 + 140 * okN)); });
      at(lockT + ms(LOCK_CLICK_MS + 420 + 140 * okN), () => { endT = now(); bands.forEach(b => { if (b.t0 >= 0 && b.ok) spray(b.y, 6); }); });
      return info.lockIn + ms(LOCK_CLICK_MS + 420 + 140 * okN);
    },
    /* 바로 치움(건너뛰기) */
    end() { info.done = true; fx.kill && fx.kill(entry); },
  };
}

/* ---------- 「밤에 들어 올린 것」(lifted-at-night, 절도죄 보스, 주사위 둘) ----------
   밤    상대 머리 위에 초승달이 디졸브로 떠오르고, 발밑에 별 박힌 밤 웅덩이가 깔린다(야간).
   착수  첫 주사위: 달에서 금빛 손이 내려와 상대 가슴 앞을 더듬는다. 이기면 손을 말아 쥐고 가슴에서 붉은 보석(물건)을 뽑아 든다 — 상대 정지, 붉은 불티(출혈).
         지면 손이 가슴에 닿기 전에 멈칫하다 손끝부터 모래처럼 부서진다.
   기수  둘째 주사위: 보석을 쥔 손이 달까지 들어 올린다. 이기면 보석이 달의 빈 쪽에 박힌다. 지면 보석이 미끄러져 떨어져 깨진다.
         (첫 주사위를 졌으면 둘째 주사위가 착수를 다시 한다)
   맺음  들어 올렸으면 달의 빈 쪽이 차올라 보름달 → 밤 웅덩이가 달로 빨려 올라가고 상대는 더 길게 멈춘다 → 전부 금빛으로 타 들어가며 사라진다.
   모델: assets/models/fx/legend-night.glb (tools/assets/blender/legend-night.py). 못 받았으면 코드 도형 */
export const NIGHT_REACH_MS = 420;    /* 손이 내려와 쥐기까지(봉인 SEAL_CLAMP_MS 와 같은 박자) */
export const NIGHT_FULL_MS = 1150;    /* 맺음 전체(차오름 → 보름 → 빨려 올라감) */
export const NIGHT_CLICK_MS = 360;    /* 맺음 안에서 보름달이 되는 순간 */
let nfallback = null;
function ngeos() {
  const P = nparts || {};
  if (!nfallback) {
    const moon = new THREE.RingGeometry(0.62, 1, 40, 1, Math.PI * 0.62, Math.PI * 1.76);
    nfallback = { Moon: moon, MoonFill: new THREE.CircleGeometry(0.98, 32, -Math.PI * 0.38, Math.PI * 0.76), HandOpen: new THREE.BoxGeometry(0.3, 0.8, 0.12).translate(0, -0.4, 0),
      HandGrip: new THREE.BoxGeometry(0.32, 0.55, 0.16).translate(0, -0.3, 0), Gem: new THREE.OctahedronGeometry(1, 0), NightPool: new THREE.RingGeometry(0.95, 1, 48).rotateX(-Math.PI / 2) };
    for (const k in nfallback) nfallback[k].userData.keep = true;
  }
  const g = k => P[k] || nfallback[k];
  return { moon: [].concat(g("Moon")), fill: [].concat(g("MoonFill")), open: [].concat(g("HandOpen")), grip: [].concat(g("HandGrip")), gem: [].concat(g("Gem")), pool: [].concat(g("NightPool")) };
}
export function nightRig(fx, target, o = {}) {
  const sp = o.speed || 1, ms = x => x / sp;
  const G = ngeos(), H = Math.max(0.9, target.height || 1.6);
  const bb = new THREE.Box3().setFromObject(target.obj), bw = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2;
  const R = THREE.MathUtils.clamp(Number.isFinite(bw) && bw > 0 ? bw * 0.85 : H * 0.3, H * 0.28, H * 0.45);
  const root = new THREE.Group(); root.position.copy(target.obj.position);
  const mats = [], track = m => { [].concat(m).forEach(x => mats.push(x)); return m; };
  /* 밤 웅덩이: 어두운 원판(보통 섞기) + 별 무늬(더하기 섞기), 몸 반지름의 1.75배 */
  const pool = new THREE.Group(); pool.position.y = 0.025; root.add(pool);
  const shadeM = track(new THREE.MeshBasicMaterial({ color: 0x0c0a24, transparent: true, opacity: 0, depthWrite: false, fog: false }));
  const shade = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), shadeM); pool.add(shade);
  const starM = track(glowMat(0x9a8cff, 0)), stars = meshOf(G.pool, [starM]); stars.position.y = 0.004; pool.add(stars);
  /* 달: 머리 위(얼굴을 가리지 않게), 몸 높이의 0.15 */
  const moonU = U(), moonG = new THREE.Group(), MS = H * 0.15; moonG.scale.setScalar(MS); root.add(moonG);
  const moon = meshOf(G.moon, track(goldMats(moonU, 6, 0.7))); moonG.add(moon);
  const fillM = track(glowMat(0xffe7a0, 0)), fill = meshOf(G.fill, [fillM]); fill.position.z = -0.02; moonG.add(fill);
  /* 손: 달에서 내려와 가슴 앞(카메라 쪽)까지. 손 길이 ≈ 몸 높이의 0.17 */
  const handU = U(), handMats = track(goldMats(handU, 9, 0.45)), hand = new THREE.Group(), HS = H * 0.2; hand.scale.setScalar(HS); hand.visible = false; root.add(hand);
  const hOpen = meshOf(G.open, handMats), hGrip = meshOf(G.grip, handMats); hGrip.visible = false; hand.add(hOpen, hGrip);
  /* 보석(빼앗는 물건): 붉은 빛 */
  const gemU = U(); gemU.uEdge.value.setHex(0xffb0a0);
  const gemM = track(dissolvable(new THREE.MeshStandardMaterial({ color: 0xff5a6a, metalness: 0.2, roughness: 0.15, emissive: 0xc0182a, emissiveIntensity: 0.9, flatShading: true }), gemU, 8));
  const gem = meshOf(G.gem, [gemM]); gem.visible = false; root.add(gem);
  const GS = H * 0.045;
  const L = o.light ? o.light(0xb8a8ff, 4, root.position.clone().add(new THREE.Vector3(0, H * 1.1, R * 2.4))) : null;
  const shards = [], shardGeo = new THREE.TetrahedronGeometry(0.045, 0);
  const info = { H: +H.toFixed(2), R: +R.toFixed(2), seals: 0, ok: 0, failed: 0, gripped: false, lifted: false, dropped: false, full: false, lockIn: 0, frozenMs: 0, done: false };
  const MOON_Y = H * 1.12, CHEST = H * 0.52, FRONT = R * 1.15;
  const moonPos = () => new THREE.Vector3(R * 0.15, MOON_Y, 0), chestPos = () => new THREE.Vector3(0, CHEST, FRONT);
  let el = 0, endT = -1, fullT = -1, pulse = 0, red = 0;
  /* 손 움직임 한 토막: {t0, from, to, dur, kind:"reach"|"lift"|"fail-reach"|"fail-lift"|"rereach"} */
  let mv = null, handGone = -1, gemGone = -1, gemFall = -1, gemSet = false;
  /* 단계가 겹치지 않게: busyUntil = 지금 손 움직임이 끝나는 때. 느린 프레임에서 다음 주사위가 일찍 오면 그 뒤로 미룬다. liftOk·queuedLift = 들어 올리는 중/들어 올릴 차례(맺음이 기다림) */
  let busyUntil = 0, grabOk = false, liftOk = false, queuedLift = false;
  const events = [], at = (t, fn) => events.push({ t, fn });
  const freeze = t => { info.frozenMs += t; o.freeze && o.freeze(t); };
  const W = v => root.position.clone().add(v);
  const c0 = o.clock ? o.clock() : 0;
  function spray(p, n, color, rad = 0.12) {
    const m0 = track(glowMat(color, 1));
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.random() * 0.4, m = new THREE.Mesh(shardGeo, m0), q = p.clone().add(new THREE.Vector3(Math.cos(a) * rad, 0, Math.sin(a) * rad));
      m.position.copy(q); root.add(m); shards.push({ m, p: q, v: new THREE.Vector3(Math.cos(a) * 0.5, 0.3 + Math.random() * 0.6, Math.sin(a) * 0.5), t0: el }); }
  }
  function step(k, dt, e) {
    el = o.clock ? o.clock() - c0 : e;
    /* 이번 프레임에 다다른 일을 시각 순서대로(쥐기 → 미뤄 둔 다음 단계 순서가 뒤바뀌지 않게) */
    for (let guard = 0; guard < 16; guard++) { let k = -1; for (let i = 0; i < events.length; i++) if (events[i].t <= el && (k < 0 || events[i].t < events[k].t)) k = i; if (k < 0) break; events.splice(k, 1)[0].fn(); }
    root.position.copy(target.obj.position);
    if (L) L.intensity = Math.max(0.6, L.intensity - dt * 10 * sp);
    pulse = Math.max(0, pulse - dt * 3 * sp); red = Math.max(0, red - dt * 2 * sp);
    const inK = easeOut(seg(el, 0, ms(300))), out = endT >= 0 ? seg(el - endT, ms(60), ms(460)) : 0;
    /* 밤: 웅덩이가 번지듯 깔림, 맺음 땐 달로 빨려 올라감 */
    const suck = fullT >= 0 ? easeIn(seg(el - fullT, ms(NIGHT_CLICK_MS), ms(NIGHT_FULL_MS - 200))) : 0;
    pool.scale.setScalar(R * 1.75 * (0.5 + 0.5 * inK) * (1 - 0.85 * suck) * (1 + 0.08 * pulse)); pool.position.y = 0.025 + suck * (MOON_Y - 0.1);
    stars.rotation.y -= dt * 0.35 * sp;
    shadeM.opacity = 0.42 * inK * (1 - suck) * (1 - out); starM.opacity = (0.5 * inK + 0.3 * pulse) * (1 - out) * (1 - 0.6 * suck);
    /* 달 */
    moonG.position.copy(moonPos()); moonG.position.y += H * 0.08 * (1 - inK) + Math.sin(el * 0.003 * sp) * H * 0.015;
    moonG.rotation.set(0, Math.sin(el * 0.0016 * sp) * 0.25, 0.15);
    moonG.scale.setScalar(MS * (1 + 0.12 * pulse));
    moonU.uD.value = endT >= 0 ? 1.05 * out : 1.05 * (1 - seg(el, 0, ms(320)));
    const fullK = fullT >= 0 ? seg(el - fullT, 0, ms(NIGHT_CLICK_MS)) : 0;
    fillM.opacity = Math.min(1, (gemSet ? 0.25 : 0) + 0.75 * fullK + 0.4 * pulse * (gemSet ? 1 : 0)) * (1 - out);
    /* 손 */
    if (mv) {
      const q = el - mv.t0, kk = seg(q, 0, ms(mv.dur)), p = new THREE.Vector3();
      if (mv.kind === "reach" || mv.kind === "rereach") p.lerpVectors(mv.from, mv.to, easeOut(kk));
      else if (mv.kind === "fail-reach") p.lerpVectors(mv.from, mv.to, easeOut(Math.min(1, kk * 1.1)) * 0.78);   /* 닿기 전에 멈칫 */
      else if (mv.kind === "lift") p.lerpVectors(mv.from, mv.to, back(kk));
      else if (mv.kind === "fail-lift") p.lerpVectors(mv.from, mv.to, easeOut(kk) * 0.45);
      hand.visible = true; hand.position.copy(p).add(new THREE.Vector3(0, HS * 0.75, 0));   /* 손목 = 원점, 손끝이 p 에 오게 */
      hand.rotation.set(-0.2, 0, (mv.kind === "lift" ? -0.15 : 0.12) * (1 - kk));
      const appear = mv.kind === "reach" || mv.kind === "rereach" || mv.kind === "fail-reach" ? seg(q, 0, ms(160)) : 1;
      let D = 1.05 * (1 - appear);
      if (handGone >= 0) D = Math.max(D, 1.05 * seg(el - handGone, 0, ms(300)));
      if (endT >= 0) D = Math.max(D, 1.05 * out);
      handU.uD.value = D; handU.uEdge.value.setHex(handGone >= 0 && !info.lifted ? 0xff8a4a : 0xfff2b8);
      if (D >= 1.04) hand.visible = false;
    }
    /* 보석: 쥐면 손끝에 붙어 다니고, 들어 올리면 달의 빈 쪽에 박힘, 떨어지면 바닥으로 */
    if (gem.visible) {
      if (gemSet) gem.position.copy(moonPos()).add(new THREE.Vector3(MS * 0.55, 0, MS * 0.05));
      else if (gemFall >= 0) { const q = seg(el - gemFall, 0, ms(380)); gem.position.y = Math.max(0.05, gem.position.y - dt * sp * (2 + 9 * q)); }
      else gem.position.copy(hand.position).add(new THREE.Vector3(0, -HS * 0.68, -HS * 0.05));
      gem.rotation.y += dt * sp * 2.4; gem.scale.setScalar(GS * (gem.userData.k = Math.min(1, (gem.userData.k || 0) + dt * sp * 6)) * (1 + 0.25 * red));
      let D = 0; if (gemGone >= 0) D = 1.05 * seg(el - gemGone, 0, ms(220)); if (endT >= 0) D = Math.max(D, 1.05 * out);
      gemU.uD.value = D; if (D >= 1.04) gem.visible = false;
    }
    for (let i = shards.length - 1; i >= 0; i--) { const s = shards[i], q = (el - s.t0) / ms(650);
      if (q >= 1) { root.remove(s.m); shards.splice(i, 1); continue; }
      s.m.position.copy(s.p).addScaledVector(s.v, q * 0.7); s.m.position.y += q * q * 0.15; s.m.rotation.set(q * 8, q * 5, 0); s.m.scale.setScalar(1 - q); }
    if (endT >= 0 && el - endT > ms(560) && !info.done) { info.done = true; queueMicrotask(() => fx.kill && fx.kill(entry)); }
  }
  const entry = fx.add(root, Infinity, step, () => { if (L) L.release(); mats.forEach(m => m.dispose()); shardGeo.dispose(); shade.geometry.dispose(); info.done = true; });
  function grab(ok, kind) {   /* 착수: 손이 달에서 내려와 가슴 앞을 더듬음 */
    handGone = -1; grabOk = ok; busyUntil = el + ms(NIGHT_REACH_MS); hOpen.visible = true; hGrip.visible = false;
    mv = { t0: el, from: moonPos().add(new THREE.Vector3(0, -MS * 0.3, MS * 0.4)), to: chestPos(), dur: NIGHT_REACH_MS, kind: ok ? kind : "fail-reach" };
    if (ok) at(el + ms(NIGHT_REACH_MS), () => { info.ok++; info.gripped = true; hOpen.visible = false; hGrip.visible = true; gem.visible = true; gem.userData.k = 0; gemGone = -1; gemFall = -1;
      red = 1; pulse = 0.6; if (L) L.intensity = 4; o.flash && o.flash(W(chestPos()), 0xff6a6a, 0.6); o.burst && o.burst(W(chestPos()), 0xff4a5a, 12, 0.9); o.shake && o.shake(0.07); freeze(ms(260)); });
    else at(el + ms(NIGHT_REACH_MS - 60), () => { info.failed++; handGone = el; spray(hand.position.clone().add(new THREE.Vector3(0, -HS * 0.6, 0)), 9, 0xffa84a); o.shake && o.shake(0.03); });
  }
  function lift(ok) {   /* 기수: 쥔 손이 달까지 들어 올림 */
    const from = hand.position.clone().add(new THREE.Vector3(0, -HS * 0.75, 0));
    mv = { t0: el, from, to: moonPos().add(new THREE.Vector3(MS * 0.55, -HS * 0.1, MS * 0.2)), dur: NIGHT_REACH_MS, kind: ok ? "lift" : "fail-lift" }; liftOk = ok; queuedLift = false; busyUntil = el + ms(NIGHT_REACH_MS);
    if (ok) at(el + ms(NIGHT_REACH_MS), () => { info.ok++; info.lifted = true; gemSet = true; pulse = 1; if (L) L.intensity = 5; handGone = el;
      o.flash && o.flash(W(moonPos()), 0xfff0b8, 0.7); o.burst && o.burst(W(moonPos()), LEGEND_GOLD, 14, 1); o.shake && o.shake(0.08); freeze(ms(200)); });
    else at(el + ms(NIGHT_REACH_MS - 120), () => { info.failed++; info.dropped = true; info.gripped = false; gemFall = el; handGone = el; hGrip.visible = false; hOpen.visible = true;
      at(el + ms(380), () => { gemGone = el; spray(new THREE.Vector3(gem.position.x, 0.08, gem.position.z), 10, 0xff5a6a, 0.08); o.shake && o.shake(0.04); }); });
  }
  return {
    info, group: root,
    /* i 번째 주사위. ok = 이겼거나 비김. 쥐기 전이면 착수, 쥐고 있으면 들어 올리기, 다 들어 올렸으면 달이 한 번 울림 */
    seal(i, ok = true) {
      info.seals++;
      const run = () => { if (info.lifted || liftOk) { if (ok) { pulse = 1; info.ok++; } else info.failed++; return; }
        if (info.gripped) lift(ok); else grab(ok, i > 0 ? "rereach" : "reach"); };
      const t = busyUntil + ms(20);
      if (t <= el) return run();
      if ((grabOk || info.gripped) && !liftOk && !info.lifted && ok) queuedLift = true;
      busyUntil = t + ms(NIGHT_REACH_MS); at(t, run);
    },
    /* 맺음. 반환 = 이 뒤로 기다릴 ms */
    lock() {
      if (fullT >= 0 || endT >= 0) return 0;
      const start = Math.max(el, busyUntil + ms(60));
      if (!info.lifted && !liftOk && !queuedLift) { const t = start - el + ms(120); at(start, () => { handGone = handGone >= 0 ? handGone : el; if (gem.visible && !gemSet) gemGone = el; }); at(start + ms(120), () => { endT = el; }); info.lockIn = 0; return t + ms(300); }
      fullT = start; info.lockIn = start - el;
      at(start + ms(NIGHT_CLICK_MS), () => { info.full = true; pulse = 1.6; if (L) L.intensity = 4; o.flash && o.flash(W(moonPos()), 0xfff4d0, 0.8); o.burst && o.burst(W(moonPos()), LEGEND_GOLD, 20, 1.3); o.shake && o.shake(0.12); freeze(ms(700)); });
      at(start + ms(NIGHT_FULL_MS), () => { endT = el; });
      return info.lockIn + ms(NIGHT_FULL_MS + 200);
    },
    end() { info.done = true; fx.kill && fx.kill(entry); },
  };
}

/* 전설 책장 id → 장치. 없는 전설 책장은 fx.js legendFx(맞을 때마다 한 번) */
export const LEGEND_RIGS = { "three-seals": sealRig, "lifted-at-night": nightRig };
