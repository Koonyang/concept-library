/* 개념의 서고 — 각인 고르기 컷신(2026-12-31 큐 양). 규칙과 무관한 그림.
     들어옴  카메라가 사서 둘레를 등 뒤로 돌아 소용돌이치듯 앞까지 휘감고, 그동안 사서 몸에서 나온 책들이 반대로 돌며 떠오른다
     펼침    책마다 화면의 제자리(카드 자리)로 날아가 표지가 열린다 → 그 위에 화면이 글 카드를 얹는다(o.onReady)
     고민    사서만 움직인다: 책을 하나씩 올려다보며 손을 뻗거나 가슴께로 모은다. 책은 자리도 밝기도 그대로(글을 읽는 중이다)
             (가까워지는 것과 도는 것은 같은 진행도 e 하나로 움직여 함께 끝난다)
     집음    고른 책이 품으로 날아오고, 남은 책과 흩날리던 낱장이 그 책에 빨려 든다. 한 권 삼킬 때마다 책이 출렁이며 밝아진다
     벅참    삼킨 것이 넘쳐 책이 벌어지며 떨고 틈으로 빛이 샌다 → 사서가 몸을 젖혔다가 온몸으로 탁 덮는다. 빛이 잘리고 그 힘은 표지에 남아 달아오른다(2027-01-02)
     나감    들어올 때와 반대: 돌지 않는다. 책이 탁 덮이는 순간 카메라가 한 줄로 곧장 물러나며 불이 켜지고 적이 다시 보인다. 사서는 돌아서서 적을 본다
   hub.cutChoose(유닛 id, o) → null | { pick(i) → Promise, stop() }
     o.covers 표지 주소들 · o.spots() → [{x,y,w,h,a}] 카드 자리(캔버스 안 px, 가운데·크기·기울기 rad) · o.onReady() · o.onCue(이름) */
import * as THREE from "three";
import { pages } from "./entrance.js";
import { coverTex, glowTex } from "./fx.js";

const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x, sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, seg = (t, a, b) => cl((t - a) / (b - a)), out = x => 1 - Math.pow(1 - cl(x), 3), mix = (a, b, k) => a + (b - a) * k, TAU = Math.PI * 2;
export const CHOOSE = { whirl: 1650, ready: 1750, look: 1250, take: 560, shut: 1000, pick: 1780 };   /* take 품에 닿음 · shut 책이 덮임(여기서 곧장 물러난다) */
const END = { d: 2.65, h: 0.93, el: 0.05 };   /* 멈춘 카메라: 머리가 화면 가운데 아래, 위쪽 절반은 책 자리 */
const LEATHER = [0x6e2c38, 0x2f4a5c, 0x5a4320];
const box = new THREE.BoxGeometry(1, 1, 1); box.userData.keep = true;

/* 펼친 면의 글줄(모든 책이 같이 씀) */
let inkC = null;
function ink() {
  if (inkC) return inkC; const c = document.createElement("canvas"); c.width = 128; c.height = 176; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 128, 176); x.fillStyle = "rgba(96,70,44,.5)";
  x.fillRect(16, 16, 54, 7); for (let i = 0, y = 34; y < 160; i++, y += 9) if (i % 6 !== 5) x.fillRect(16, y, 96 - ((i * 37) % 34), 3);
  inkC = new THREE.CanvasTexture(c); inkC.colorSpace = THREE.SRGBColorSpace; inkC.userData.keep = true; return inkC;
}
/* 책 틈에서 새는 빛: 가운데 번짐 + 부채꼴 살 n 개. put(자리, 크기, 세기 0~1, 시각) */
export function gleam(color, n, fan) {
  const g = new THREE.Group(), L = Array.from({ length: n + 1 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); if (i) s.center.set(0.5, 0.16); s.renderOrder = 8; g.add(s); return s; });
  return { g, put(at, size, p, t) { g.visible = p > 0.004; g.position.copy(at); L.forEach((s, i) => { if (!i) { s.scale.set(size * 1.7, size * 1.2, 1); s.material.opacity = 0.5 * p; return; }
    const u = n > 1 ? (i - 1) / (n - 1) * 2 - 1 : 0, fl = 0.7 + 0.3 * Math.sin(t / 90 + i * 2.3); s.material.rotation = -u * fan + 0.05 * Math.sin(t / 310 + i); s.scale.set(size * (0.2 + 0.1 * (i % 2)), size * (1.5 + 0.6 * ((i * 0.618) % 1)) * (0.55 + 0.45 * p), 1); s.material.opacity = 0.42 * p * fl; }); }, done() { L.forEach(s => s.material.dispose()); } };
}
/* 표지가 있는 책 한 권. flip(바퀴, 켬) = 낱장이 오른쪽에서 왼쪽으로 촤르륵, blaze = 표지 그림이 달아오름. 펼치면 가로 1·세로 1(크기는 바깥에서), 덮으면 오른쪽 반만 남고 표지가 앞(+z)을 본다 */
export function tome(url, leather) {
  const g = new THREE.Group(), side = new THREE.MeshStandardMaterial({ color: leather, flatShading: true }), art = new THREE.MeshStandardMaterial({ color: 0xffffff, map: coverTex(url), emissive: 0x332a1c }), paper = new THREE.MeshStandardMaterial({ color: 0xefe6cf }), text = new THREE.MeshStandardMaterial({ color: 0xefe6cf, map: ink(), emissive: 0x1c150c });
  const half = s => { const h = new THREE.Group(), c = new THREE.Mesh(box, s < 0 ? [side, side, side, side, side, art] : side), p = new THREE.Mesh(box, [paper, paper, paper, paper, text, paper]); c.scale.set(0.5, 1, 0.022); c.position.set(s * 0.25, 0, -0.03); p.scale.set(0.475, 0.94, 0.03); p.position.set(s * 0.2375, 0, -0.006); h.add(c, p); return h; };
  const L = half(-1), R = half(1); g.add(L, R); let K = 1;
  /* 낱장: 안쪽·바깥쪽 두 마디라 넘어갈 때 휜다 */
  const LV = 6, leaves = Array.from({ length: LV }, () => { const a = new THREE.Group(), b = new THREE.Group(), m = [0, 1].map(() => { const q = new THREE.Mesh(box, [paper, paper, paper, paper, text, text]); q.scale.set(0.235, 0.92, 0.004); q.position.x = 0.1175; return q; }); b.position.x = 0.235; b.add(m[1]); a.add(m[0], b); a.visible = false; g.add(a); return { a, b }; });
  return { g, flip(turns, on) { leaves.forEach((l, i) => { l.a.visible = on; if (!on) return; const q = (turns + i / LV) % 1, e = sm(q); l.a.position.set(L.position.x, 0, 0.014 + 0.002 * i); l.a.rotation.y = -Math.PI * K * 0.97 * e; l.b.rotation.y = 0.75 * Math.sin(Math.PI * q); }); }, blaze(v) { art.color.setScalar(1 + v); }, open(k) { K = k; L.rotation.y = Math.PI * (1 - k) * 0.985; L.position.x = R.position.x = -0.25 * (1 - k); }, glow(v) { side.emissive.setRGB(0.5 * v, 0.33 * v, 0.1 * v); art.emissiveIntensity = 1 + v; }, done() { side.dispose(); art.dispose(); paper.dispose(); text.dispose(); } };
}
/* 뼈 하나를 목표 쪽으로 돌린다(클립이 매 프레임 되돌려 놓으므로 덧씌우기만) */
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qd = new THREE.Quaternion(), ID = new THREE.Quaternion();
function aim(b, tip, to, w) {
  if (!b || !tip || w < 0.01) return; b.updateWorldMatrix(true, true); b.getWorldPosition(v1); tip.getWorldPosition(v2).sub(v1).normalize(); qd.setFromUnitVectors(v2, v1.subVectors(to, v1).normalize()); qd.slerpQuaternions(ID, qd.clone(), w);
  b.getWorldQuaternion(qa); b.parent.getWorldQuaternion(qb).invert(); b.quaternion.copy(qb.multiply(qd).multiply(qa));
}

export function installChoose(hub, { play, cc, shot, tall, face, still, now, quake }) {
  hub.debug.choose = null;
  hub.cutChoose = (id, o) => {
    const f = hub.figures.get(id), n = o.covers.length; if (!f || f.dead || !n || still()) return null;
    if (hub.enterFinish) hub.enterFinish(); hub.gestStop(4);
    const F = f.F, H = tall(f), s = face(f), p = F.obj.position.clone(), ry0 = f.homeRy, ghost = new THREE.PerspectiveCamera(), up = new THREE.Vector3(), right = new THREE.Vector3(), chest = p.clone().setY(H * 0.5);
    const entries = [], books = o.covers.map((u, i) => { const b = tome(u, LEATHER[i % 3]); entries.push(hub.fx.add(b.g, Infinity, () => {}, b.done)); b.at = new THREE.Vector3(); return b; });
    const N = 34, W = pages(N, [f.look.palette.accent, 0xc8860a]); W.I.material.emissive.set(0x2a2016); entries.push(hub.fx.add(W.I, Infinity, () => {}, W.done)); const GL = gleam(0xffcf7a, 7, 1.25); entries.push(hub.fx.add(GL.g, Infinity, () => {}, GL.done)); GL.g.visible = false;
    const light = hub.fx.light(0xffd9a0, 6, p.clone().add(new THREE.Vector3(0.5 * s, H * 1.25, H * 1.1)));
    const bone = nm => F.rig && (F.rig.getObjectByName(nm) || F.rig.getObjectByName(nm.replace(".", ""))), arms = [-1, 1].map(k => { const e = k < 0 ? ".r" : ".l"; return { k, up: bone("upperarm" + e), low: bone("lowerarm" + e), hand: bone("hand" + e), w: 0, to: new THREE.Vector3(), mid: new THREE.Vector3() }; });
    const v0 = hub.cam.position.clone().sub(p).sub(new THREE.Vector3(0, H * 0.6, 0)), az0 = Math.atan2(v0.x * s, v0.z), d0 = Math.max(END.d * 1.2, v0.length() / H), el0 = Math.asin(v0.y / v0.length()), info = hub.debug.choose = { phase: "whirl", look: -1, n: 0 };
    let off = 0, last = 0, spots = [], cw = 0, ready = false, picked = -1, pickT = 0, took = false, over = false, resolve = null, yaw = ry0, tilt = 0, nod = 0, cue = 0, face0 = "", ateN = 0, full = false;
    const cueOnce = (k, name) => { if (cue < k) { cue = k; if (o.onCue) o.onCue(name); } };

    /* 멈춘 카메라에서 본 카드 자리 → 월드 */
    function layout() {
      const w = hub.canvas.clientWidth, h = hub.canvas.clientHeight; cw = w + h * 1e4; const L = o.spots(); shot(p, H, s, { az: 0, el: END.el, d: END.d, h: END.h }); ghost.position.copy(cc.pos); ghost.lookAt(cc.look); ghost.updateMatrixWorld();
      right.setFromMatrixColumn(ghost.matrixWorld, 0); up.setFromMatrixColumn(ghost.matrixWorld, 1); const D = END.d * H * 0.92, u = 2 * D * Math.tan(THREE.MathUtils.degToRad(hub.cam.fov / 2)) / h, fwd = new THREE.Vector3().subVectors(cc.look, cc.pos).normalize();
      spots = L.map(c => ({ at: ghost.position.clone().addScaledVector(fwd, D).addScaledVector(right, (c.x - w / 2) * u).addScaledVector(up, (h / 2 - c.y) * u), w: (c.w + 13) * u, h: (c.h + 13) * u, u, q: ghost.quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -(c.a || 0))) }));
    }
    layout();
    const front = (v, x, y, z) => { const r = F.obj.rotation.y, c = Math.cos(r), n = Math.sin(r); return v.set(p.x + (x * c + z * n) * H, p.y + y * H, p.z + (z * c - x * n) * H); };   /* 사서 몸 앞 자리 */
    const orbitQ = new THREE.Quaternion(), e3 = new THREE.Euler(), hold = new THREE.Vector3(), heldQ = new THREE.Quaternion();
    /* 왼쪽 → 가운데 → 오른쪽 → 가운데 … 차례로 본다 */
    const order = n === 3 ? [0, 1, 2, 1] : n === 2 ? [0, 1] : [0];
    function step(raw) {
      const t = raw + off, dt = Math.min(0.1, Math.max(0, raw - last) / 1000); last = raw;
      if (hub.figures.get(id) !== f) return stop();
      const nowW = hub.canvas.clientWidth + hub.canvas.clientHeight * 1e4; if (nowW !== cw) layout();
      /* ---- 카메라: 한쪽으로 돌아 등 뒤를 지나 앞으로. 가까워지며 내려온다 ---- */
      const SH = CHOOSE.shut, pt0 = picked >= 0 ? t - pickT : -1, arr = []; if (pt0 >= 0) for (let i = 0; i < n; i++) if (i !== picked) arr.push(560 + 110 * arr.length);   /* arr = 남은 책이 삼켜지는 때 */
      const gulp = arr.reduce((a, x) => a + (pt0 > x ? Math.exp(-(pt0 - x) / 90) : 0), 0), ate = arr.length ? arr.filter(x => pt0 > x).length / arr.length : 1, clap = pt0 < 0 ? 0 : seg(pt0, SH - 70, SH), strain = pt0 < 0 ? 0 : sm(seg(pt0, 740, 920)) * (1 - clap), after = pt0 > SH ? pt0 - SH : -1;
      const u = cl(t / CHOOSE.whirl), e = 0.5 * sm(u) + 0.5 * (1 - (1 - u) * (1 - u)), az = az0 + (TAU - az0) * e, pt = pt0, go0 = pt < 0 ? 0 : seg(pt, CHOOSE.shut, CHOOSE.pick), leave = 1 - Math.pow(1 - go0, 3), near = pt < 0 ? 0 : sm(seg(pt, 60, CHOOSE.shut - 60));
      /* 거리는 도는 각에 맞춰 같은 비율로 줄어든다(로그 나선): 마지막 한 뼘까지 돌면서 다가오고, 둘이 함께 멈춘다 */
      if (pt >= 0) shot(p, H, s, { az: 0, el: END.el, d: END.d * (1 - 0.24 * near - 0.07 * strain), h: END.h - 0.36 * near, roll: 0 }), quake(after >= 0 ? 0.05 * H * Math.exp(-after / 110) : 0.005 * H * strain, pt);
      else { shot(p, H, s, { az: az % TAU, el: mix(el0, END.el, e), d: d0 * Math.pow(END.d / d0, e), h: mix(0.6, END.h, e), roll: -0.16 * Math.sin(Math.PI * e) }); const back = -Math.cos(az); hub.cutNear = back > 0 ? Math.max(0.1, cc.pos.distanceTo(cc.look) - 1.35 * H) * sm(back * 4) : 0; }   /* 등 뒤로 돌 때 벽·책장은 앞에서 잘라 낸다 */
      cc.k = pt < 0 ? sm(t / 260) : 1 - leave;
      for (const x of hub.figures.values()) { if (x === f) { if (x.ring) x.ring.visible = cc.k < 0.45; continue; } const on = (pt < 0 ? cc.k < 0.3 : go0 > 0.12) && !x.dead; x.F.obj.visible = on; if (x.ring) x.ring.visible = on; }
      hub.dim.target = pt >= CHOOSE.shut ? 0 : 0.72; if (light) { light.intensity = (3.2 * sm(t / 500) + (pt < 0 ? 0 : 2 * ate * (1 - clap) + 2.5 * gulp + 4 * strain + (after >= 0 ? 5 * Math.exp(-after / 160) : 0))) * (1 - leave); }
      /* ---- 책장 바람: 몸 둘레 나선. 글을 읽는 동안은 없다 ---- */
      const blow = pt < 0 ? sm(t / 260) * (1 - sm(seg(t, 1200, 1750))) : 0; front(hold, 0, 0.3, 0.34);
      for (let i = 0; i < N; i++) {
        if (after >= 0) { const q = cl(after / (420 + 260 * ((i * 0.37) % 1))), r1 = (i * 0.618) % 1, a = (i % 2 ? 0 : Math.PI) + (r1 - 0.35) * 1.9 * (i % 2 ? 1 : -1), r = H * (0.17 + (0.12 + 0.85 * ((i * 0.71) % 1)) * out(q)); W.put(i, hold.x + Math.cos(a) * r, hold.y + Math.sin(a) * r + H * (0.34 * ((i * 0.29) % 1) - 0.17) - 0.4 * H * q * q, hold.z + (0.1 + 0.3 * r1 * q) * H, a + q * 9, a, q * 7, H * (0.14 + 0.12 * r1) * (1 - sm(seg(q, 0.45, 1)))); continue; }   /* 덮인 틈에서 튀는 종잇조각 */
        if (pt >= 0) { const k = seg(pt, 120 + (i % 9) * 45, 480 + (i % 9) * 45), a = i * 2.4, r = H * (1.9 + 0.8 * ((i * 0.37) % 1)) * (1 - k * k); v1.set(Math.cos(a) * r, Math.sin(a) * r * 0.75, -0.5 * r); v1.add(hold); W.put(i, v1.x, v1.y, v1.z, 0, a, a, H * 0.3 * Math.sin(Math.PI * Math.min(1, k * 1.02))); continue; }   /* 곧은 줄로 품속 책에 */
        const q = (i * 0.618 + t / 5200) % 1, a = i * 2.4 - t / 260, r = H * (0.75 + 0.55 * ((i * 0.37) % 1)); W.put(i, p.x + Math.cos(a) * r, 0.05 + H * 1.9 * q, p.z + Math.sin(a) * r, Math.sin(t / 300 + i), a, i + t / 500, H * 0.32 * blow * Math.sin(Math.PI * q)); }
      W.I.instanceMatrix.needsUpdate = true;
      /* ---- 누구를 보나 ---- */
      const li = picked >= 0 ? picked : t < CHOOSE.ready ? Math.min(n - 1, 0) : order[Math.floor((t - CHOOSE.ready) / CHOOSE.look) % order.length], S = spots[li]; info.look = t < CHOOSE.whirl * 0.8 ? -1 : li;
      const gx = S ? (S.at.x - p.x) / H : 0, sees = sm(seg(t, 900, 1500)), ease = 1 - Math.exp(-dt * 7);
      /* ---- 책 ---- */
      const bloom = seg(t, 120, 620), gather = i => sm(seg(t, 980 + i * 90, 1480 + i * 90)), wide = i => sm(seg(t, 1330 + i * 90, 1640 + i * 90));
      books.forEach((b, i) => { const c = spots[i]; if (!c) return; const go = gather(i), a = az0 + i / n * TAU - t / 330, r = H * 0.95 * out(bloom), sz = Math.min(c.w, c.h * 1.4);
        let lit = 0;
        v1.set(p.x + Math.sin(a) * r, H * mix(0.35, 0.85 + 0.12 * i, out(bloom)), p.z + Math.cos(a) * r); b.at.lerpVectors(v1, c.at, go); b.at.y += Math.sin(Math.PI * go) * H * 0.18;
        orbitQ.setFromEuler(e3.set(0, a, 0.12 * Math.sin(t / 200 + i))); b.g.quaternion.slerpQuaternions(orbitQ, c.q, go); let k = mix(0.55, 1, go) * out(bloom), op = wide(i);
        if (pt >= 0) { if (i === picked) { const fly = sm(seg(pt, 80, CHOOSE.take)), gone = sm(seg(pt, SH + 420, SH + 700)), thump = after >= 0 ? Math.exp(-after / 80) : 0; op = Math.min(1, mix(1, 0.62, fly) + 0.2 * strain + 0.08 * gulp) * (1 - clap * clap); b.flip(pt / (strain > 0.5 ? 210 : 330), pt > 330 && clap < 0.5); b.blaze(after >= 0 ? 2.6 * Math.exp(-after / 340) : 0); heldQ.setFromEuler(e3.set(-0.12, F.obj.rotation.y, 0)); b.at.lerp(hold, fly); b.at.y += Math.sin(Math.PI * fly) * H * 0.1 - 0.035 * H * gulp; b.at.z += Math.sin(Math.PI * fly) * H * 0.25; b.at.x += 0.008 * H * strain * Math.sin(pt * 0.11); b.at.lerp(chest, gone); b.g.quaternion.slerp(heldQ, fly); k *= mix(1, 0.6 * H / c.w, fly) * (1 - gone) * (1 + 0.16 * thump + 0.09 * gulp + 0.07 * strain); lit = 0.6 * fly + 0.8 * ate + gulp + 1.2 * strain + 1.6 * thump; }
          else { const z = arr[i - (i > picked ? 1 : 0)], g = seg(pt, z - 360, z), q = g * g; op = 1 - sm(seg(pt, 40, 240)); b.at.lerp(hold, q); b.at.z += Math.sin(Math.PI * q) * H * 0.55; b.g.quaternion.slerp(heldQ.setFromEuler(e3.set(0, F.obj.rotation.y, 0)), q); k *= 1 - 0.85 * q; if (g >= 1) k = 0; } }
        b.g.position.copy(b.at); b.g.scale.set(Math.max(1e-3, mix(sz, c.w, go) * k), Math.max(1e-3, mix(sz / 1.4, c.h, go) * k), Math.max(1e-3, sz * k)); b.open(op); b.glow(0.25 * lit); b.g.visible = k > 0.002; });
      if (pt >= 0) { v1.copy(hold); v1.z += 0.1 * H; GL.put(v1, H * 0.42, Math.min(1, 0.22 * sm(seg(pt, 300, 560)) + 0.18 * ate + 0.35 * gulp + 0.55 * strain) * (1 - clap), pt); }
      /* ---- 사서: 카메라를 보고 서서 고른다 ---- */
      const atBook = pt < 0 || pt < 380, turn = atBook ? THREE.MathUtils.clamp(gx * 0.42, -0.55, 0.55) : pt < CHOOSE.shut ? 0 : ry0; yaw += (mix(ry0, turn, sm(seg(t, 350, 1300))) - yaw) * (1 - Math.exp(-dt * 6)); F.obj.rotation.y = mix(yaw, ry0, sm(go0));
      tilt += ((atBook ? -0.17 * sees : pt < 740 ? 0.16 : pt < SH ? 0.05 : 0) - tilt) * ease; nod += ((atBook && pt < 0 ? 0.09 * Math.sin(t / 700) * sees : 0) - nod) * ease;
      if (F.body) { F.body.rotation.x = body0.x + (tilt - 0.3 * strain + (after >= 0 ? 0.13 * Math.exp(-after / 150) * Math.cos(after / 70) : 0.13 * clap)) * (1 - leave); F.body.rotation.z = body0.z + nod * (1 - leave); }
      if (held) held.visible = cc.k < 0.6;   /* 손에 든 물건은 잠깐 내려놓는다 */
      const mood = after >= 0 ? "Happy" : pt >= 760 ? "Blink" : "";   /* 눈을 질끈 감고 버티다 덮고 나서 웃는다 */ if (mood !== face0) { face0 = mood; if (F.face) F.face(mood || null); }
      /* 팔: 보는 책 쪽 손은 책을 짚고, 반대 손은 턱에. 집은 뒤엔 두 손으로 책을 안는다 */
      if (S) for (const m of arms) { const reach = m.k * gx > 0.12 || (Math.abs(gx) <= 0.12 && m.k > 0), want = sees * (1 - leave) * (pt >= 0 || reach ? 1 : 0.9); m.w += (want - m.w) * ease;
        if (pt >= CHOOSE.take - 160) front(v2, m.k * (0.16 + 0.07 * strain - 0.05 * clap), 0.28, 0.34); else if (pt >= 0 ? reach || pt > 260 : reach) v2.copy(S.at).lerp(chest, 0.15); else v2.set(p.x + m.k * H * 0.04, p.y + H * 0.5, p.z + H * 0.3);
        if (!m.to.lengthSq()) m.to.copy(v2); m.to.lerp(v2, ease * 1.2 > 1 ? 1 : ease * 1.2); const chin = !reach && pt < 0; m.mid.copy(m.to); if (chin) m.mid.set(p.x + m.k * H * 0.22, p.y + H * 0.24, p.z + H * 0.22); aim(m.up, m.low, m.mid.clone(), m.w); aim(m.low, m.hand, m.to.clone(), m.w); }
      /* ---- 소리·순간 ---- */
      if (t > 60) cueOnce(1, "cutWhirl"); if (t > 1280) cueOnce(2, "imBooks");
      if (!ready && t >= CHOOSE.ready) { ready = true; info.phase = "choose"; const r = now(); if (r) r.hurry = false; if (hub.S.onCut) hub.S.onCut({ kind: "imprint", side: s }); if (o.onReady) o.onReady(); }
      arr.forEach((x, j) => { if (pt > x - 30 && ateN <= j) { ateN = j + 1; if (o.onCue) o.onCue("cutGulp" + ateN); } }); if (pt > 700 && !full) { full = true; if (o.onCue) o.onCue("cutFull"); }
      if (pt >= CHOOSE.shut - 30 && !took) { took = true; info.phase = "take"; if (o.onCue) o.onCue("cutTake"); }
      if (pt >= CHOOSE.pick) stop();
    }
    const held = F.parts && F.parts.hand && F.parts.hand.visible ? F.parts.hand : null, body0 = F.body ? { x: F.body.rotation.x, z: F.body.rotation.z } : null;
    function end() { over = true; hub.cutNear = 0; if (held) held.visible = true; info.phase = ""; for (const x of entries) hub.fx.kill(x); if (light) light.release(); hub.dim.target = 0; if (F.body) { F.body.rotation.x = body0.x; F.body.rotation.z = body0.z; } if (F.face) F.face(null);
      if (hub.figures.get(id) === f && !f.dead) F.obj.rotation.y = ry0; for (const x of hub.figures.values()) { x.F.obj.visible = !x.dead; if (x.ring) x.ring.visible = !x.dead; } hub.gestStop(3); if (resolve) resolve(); }
    play("imprint", Infinity, step, end, {}, { side: s, tap: true }); const me = now();
    function stop() { if (!over && me) me.stop(); }
    /* 길게 누름: 들어오는 중이면 바로 펼친 자리로, 집는 중이면 끝 */
    if (me) me.leap = () => { if (picked >= 0) return stop(); if (!ready) off += Math.max(0, CHOOSE.ready + 200 - (last + off)); };
    return { get ready() { return ready; }, stop, leap: () => me && me.leap(), pick(i) { if (over || picked >= 0) return Promise.resolve(); picked = i; pickT = last + off; info.phase = "pick"; info.n++; if (hub.S.onCut) hub.S.onCut({ kind: "imprint", side: s, tap: true }); return new Promise(res => { resolve = res; }); } };
  };
}
