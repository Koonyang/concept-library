/* 감정 빛(2026-12-16 큐 양): 감정 코인이 생길 때마다 그 캐릭터 발치에 빛이 떨어져 바닥에 머물고,
   막이 끝나면 각자 발밑 감정 고리로 빨려 든다 → 한 막에 감정이 얼마나 움직였는지 빛의 수로 보인다.
   - 나타남: 머리 높이에서 가늘게 늘어난 빛이 떨어져 바닥에 닿으면 납작한 물결 하나 → 작은 빛 방울로 숨 쉬며 머묾
   - 맺음: 막 끝에 살짝 떠올랐다가 호를 그리며 주인 발밑으로 가속해 빨려 듦. 하나 들어갈 때마다 고리가 한 조각 차고 톡 부풂(onArrive)
   - 주인이 쓰러졌으면 그 자리에서 흐려져 사라짐. 건너뛰기는 남은 빛을 바로 다 넣음
   색: 긍정 = 따뜻한 금빛, 부정 = 차가운 푸른빛(편 색 청록·진홍과 겹치지 않게). 크기는 발 고리 안쪽 정도로 작게.
   규칙은 모른다: 무대(stage.js)가 주인 위치·고리 갱신을 넘겨준다. */
import * as THREE from "three";
import { glowTex } from "./fx.js";

/* 빛 방울 텍스처: 가운데가 또렷하고 가장자리가 부드럽게 번짐(glowTex 보다 심이 커서 바닥에서도 읽힘) */
let orbTexture = null;
function orbTex() {
  if (orbTexture) return orbTexture;
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.18, "rgba(255,255,255,.95)"); gr.addColorStop(0.42, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64); orbTexture = new THREE.CanvasTexture(c); orbTexture.colorSpace = THREE.SRGBColorSpace; return orbTexture;
}

export const EMO_COLOR = { pos: 0xffcf6e, neg: 0x8fb2ff };
export const EMO_FALL_MS = 420, EMO_FALL_FAST_MS = 150;
export const EMO_RISE_MS = 140, EMO_FLY_MS = 430, EMO_FLY_FAST_MS = 190;
export const EMO_GAP_MS = 60, EMO_GAP_FAST_MS = 14, EMO_GAP_TOTAL_MS = 520;   /* 한 캐릭터 빛들이 차례로 떠나는 간격(전체 상한) */
export const EMO_MAX_PER_UNIT = 16;                                          /* 한 막에 한 캐릭터 바닥 빛 상한(넘는 코인은 마지막 빛이 같이 셈) */
const REST_Y = 0.08, DROP_Y = 1.7, SIZE = 0.34;

const ripGeo = new THREE.RingGeometry(0.06, 0.09, 20); ripGeo.rotateX(-Math.PI / 2); ripGeo.userData.keep = true;
const poolGeo = new THREE.PlaneGeometry(0.62, 0.62); poolGeo.rotateX(-Math.PI / 2); poolGeo.userData.keep = true;   /* 방울 아래 바닥에 번진 빛 */
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);

/* parent: 빛을 붙일 Group. owner(id) → {pos:Vector3(지금 발 위치), alive:bool} | null. onArrive(id, n) 빛 하나(n 코인)가 고리에 닿음 */
export function createEmoLights(parent, { owner, onArrive }) {
  const root = new THREE.Group(); root.name = "emo-lights"; parent.add(root);
  const orbs = [], ripples = [];
  let absorb = null;   /* {resolve, fast} 흡수 중 */

  function spawn(id, kind, n, fast, slot, count) {
    const o = owner(id); if (!o) return;
    const m = new THREE.SpriteMaterial({ map: orbTex(), color: EMO_COLOR[kind], transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
    const s = new THREE.Sprite(m); s.renderOrder = 8;
    /* 발치 둘레에 고르게(카메라 쪽 반원에 몰아 몸에 가리지 않게), 조금씩 흩뜨림 */
    const a = Math.PI * (0.15 + 0.7 * ((slot + 0.5) / Math.max(1, count))) + (Math.random() - 0.5) * 0.35, r = 0.34 + Math.random() * 0.22;
    const at = new THREE.Vector3(o.pos.x + Math.cos(a) * r, REST_Y, o.pos.z + Math.sin(a) * r * 0.8 + 0.08);
    s.position.set(at.x, DROP_Y, at.z); root.add(s);
    const pm = new THREE.MeshBasicMaterial({ map: glowTex(), color: EMO_COLOR[kind], transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
    const pool = new THREE.Mesh(poolGeo, pm); pool.position.set(at.x, 0.015, at.z); pool.renderOrder = 7; root.add(pool);
    orbs.push({ id, kind, n, s, m, pool, pm, at, st: "fall", el: -slot * (fast ? 20 : 70), dur: fast ? EMO_FALL_FAST_MS : EMO_FALL_MS, ph: Math.random() * 6.28, from: null, delay: 0 });
  }
  /* 코인 pos·neg 개를 그 캐릭터 발치에 떨어뜨린다. 이미 바닥에 많으면 마지막 빛이 남는 코인을 같이 센다 */
  function drop(id, pos, neg, o = {}) {
    if (absorb) finish();   /* 흡수 중에 새 코인이 오면(드묾) 흡수부터 끝낸다 */
    const have = orbs.filter(b => b.id === id).length, room = Math.max(0, EMO_MAX_PER_UNIT - have), list = [];
    for (let i = 0; i < pos; i++) list.push("pos"); for (let i = 0; i < neg; i++) list.push("neg");
    if (!list.length) return 0;
    if (!room) { const last = [...orbs].reverse().find(b => b.id === id); if (last) last.n += list.length; return 0; }
    const keep = list.slice(0, room), extra = list.length - keep.length;
    keep.forEach((k, i) => spawn(id, k, 1 + (i === keep.length - 1 ? extra : 0), !!o.fast, i, keep.length));
    return keep.length;
  }
  function ripple(p, color) {
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false });
    const r = new THREE.Mesh(ripGeo, m); r.position.set(p.x, 0.02, p.z); r.renderOrder = 7; root.add(r); ripples.push({ r, m, el: 0 });
  }
  function remove(b) { root.remove(b.s); b.m.dispose(); root.remove(b.pool); b.pm.dispose(); const i = orbs.indexOf(b); if (i >= 0) orbs.splice(i, 1); }
  function arrive(b) { remove(b); if (onArrive) onArrive(b.id, b.n, b.kind); }
  /* 막 끝 흡수 → Promise. fast = 빨리, skip = 바로 */
  function absorbAll(o = {}) {
    if (absorb) finish();
    if (!orbs.length) return Promise.resolve();
    if (o.skip) { finish(true); return Promise.resolve(); }
    const fast = !!o.fast, by = new Map();
    for (const b of orbs) { if (!by.has(b.id)) by.set(b.id, []); by.get(b.id).push(b); }
    for (const [id, list] of by) {
      const ow = owner(id), gap = Math.min(fast ? EMO_GAP_FAST_MS : EMO_GAP_MS, (fast ? 120 : EMO_GAP_TOTAL_MS) / list.length);
      list.forEach((b, i) => { b.pm.opacity = b.st === "rest" ? b.pm.opacity : 0; if (b.st === "fall") { b.s.position.copy(b.at); b.s.scale.setScalar(SIZE); b.m.opacity = 0.9; }
        b.st = ow && ow.alive ? "rise" : "fade"; b.el = -i * gap; b.from = b.s.position.clone(); b.dur = fast ? EMO_FLY_FAST_MS : EMO_FLY_MS; b.rise = fast ? 40 : EMO_RISE_MS; });
    }
    return new Promise(res => { absorb = { resolve: res, fast }; });
  }
  /* 남은 빛을 바로 정리(건너뛰기·새 전투). arrived=true 면 주인에게 들어간 것으로 센다 */
  function finish(arrived = true) {
    for (const b of [...orbs]) { const ow = owner(b.id); if (arrived && ow && ow.alive) arrive(b); else remove(b); }
    for (const p of ripples) { root.remove(p.r); p.m.dispose(); } ripples.length = 0;
    if (absorb) { const r = absorb.resolve; absorb = null; r(); }
  }
  function clear() { finish(false); }
  const tmp = new THREE.Vector3();
  function tick(dt) {
    const ms = dt * 1000;
    for (const b of [...orbs]) {
      b.el += ms; if (b.el < 0) continue;
      const s = b.s;
      if (b.st === "fall") {   /* 가늘게 늘어나 떨어짐(가속) → 닿으면 납작했다 돌아옴 */
        const k = Math.min(1, b.el / b.dur), y = DROP_Y + (REST_Y - DROP_Y) * k * k;
        s.position.set(b.at.x, y, b.at.z); b.m.opacity = 0.95 * sm(k / 0.25);
        s.scale.set(SIZE * 0.6, SIZE * (0.9 + 1.3 * k), 1);
        if (k >= 1) { b.st = "rest"; b.el = 0; ripple(b.at, EMO_COLOR[b.kind]); }
      } else if (b.st === "rest") {   /* 숨 쉬듯 */
        const t = b.el / 1000, land = Math.min(1, b.el / 160);
        s.position.set(b.at.x, REST_Y + 0.015 * Math.sin(t * 2.2 + b.ph), b.at.z);
        const sq = 1 - 0.35 * (1 - land);   /* 닿은 직후 납작 */
        s.scale.set(SIZE * (1.25 - 0.25 * land), SIZE * sq * (0.95 + 0.07 * Math.sin(t * 3 + b.ph)), 1);
        b.m.opacity = 0.82 + 0.12 * Math.sin(t * 3 + b.ph); b.pm.opacity = 0.42 * land * (0.85 + 0.15 * Math.sin(t * 3 + b.ph));
      } else if (b.st === "rise") {   /* 살짝 떠오름 */
        const k = Math.min(1, b.el / b.rise); b.pm.opacity = 0.42 * (1 - k); s.position.set(b.from.x, b.from.y + 0.28 * sm(k), b.from.z); s.scale.setScalar(SIZE * (1 + 0.15 * k)); b.m.opacity = 0.9 + 0.1 * k;
        if (k >= 1) { b.st = "fly"; b.el = 0; b.from = s.position.clone(); }
      } else if (b.st === "fly") {   /* 호를 그리며 주인 발밑으로(점점 빨라짐) */
        const ow = owner(b.id); if (!ow || !ow.alive) { b.st = "fade"; b.el = 0; b.from = s.position.clone(); continue; }
        const k = Math.min(1, b.el / b.dur), e = k * k * (1.6 - 0.6 * k), to = tmp.set(ow.pos.x, 0.12, ow.pos.z);
        const h = 0.55 + 0.25 * Math.min(1, b.from.distanceTo(to) / 3);
        s.position.lerpVectors(b.from, to, e); s.position.y += h * 4 * e * (1 - e);
        s.scale.set(SIZE * (1 - 0.45 * e), SIZE * (1 - 0.45 * e) * (1 + 0.6 * Math.sin(Math.PI * k)), 1);
        if (k >= 1) arrive(b);
      } else if (b.st === "fade") {
        const k = Math.min(1, b.el / 300); b.m.opacity = 0.85 * (1 - k); b.pm.opacity = Math.min(b.pm.opacity, 0.42 * (1 - k)); s.position.y = b.from.y + 0.15 * k; if (k >= 1) remove(b);
      }
    }
    for (const p of [...ripples]) { p.el += ms; const k = Math.min(1, p.el / 360); p.r.scale.setScalar(1 + 3.2 * sm(k)); p.m.opacity = 0.7 * (1 - k);
      if (k >= 1) { root.remove(p.r); p.m.dispose(); ripples.splice(ripples.indexOf(p), 1); } }
    if (absorb && !orbs.length) { const r = absorb.resolve; absorb = null; r(); }
  }
  /* 셰이더 데우기용 한 벌(stage.warmFx) */
  function warm(g) {
    const m = new THREE.SpriteMaterial({ map: orbTex(), color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }); g.add(new THREE.Sprite(m));
    g.add(new THREE.Mesh(poolGeo, new THREE.MeshBasicMaterial({ map: glowTex(), color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })));
    g.add(new THREE.Mesh(ripGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false })));
  }
  return { drop, absorb: absorbAll, finish, clear, tick, warm, count: id => orbs.filter(b => id == null || b.id === id).length, busy: () => !!absorb, root };
}
