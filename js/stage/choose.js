/* 개념의 서고 — 각인 고르기 컷신(2026-12-31 큐 양). 규칙과 무관한 그림.
     들어옴  카메라가 사서 둘레를 등 뒤로 돌아 소용돌이치듯 앞까지 휘감고, 그동안 사서 몸에서 나온 책들이 반대로 돌며 떠오른다
     펼침    책마다 화면의 제자리(카드 자리)로 날아가 표지가 열린다 → 그 위에 화면이 글 카드를 얹는다(o.onReady)
     고민    사서만 움직인다: 책을 하나씩 올려다보며 손을 뻗거나 가슴께로 모은다. 책은 자리도 밝기도 그대로(글을 읽는 중이다)
     집음    고른 책이 덮이며 손으로 날아와 품에 안기고, 나머지는 흩어진다. 그동안 카메라가 옆으로 감김
     나감    감긴 카메라가 풀리듯 사서를 돌며 멀어져 전투 자리로(들어올 때보다 약하게). 사서도 같이 돌아서 적을 본다
   hub.cutChoose(유닛 id, o) → null | { pick(i) → Promise, stop() }
     o.covers 표지 주소들 · o.spots() → [{x,y,w,h,a}] 카드 자리(캔버스 안 px, 가운데·크기·기울기 rad) · o.onReady() · o.onCue(이름) */
import * as THREE from "three";
import { pages } from "./entrance.js";
import { coverTex } from "./fx.js";

const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x, sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, seg = (t, a, b) => cl((t - a) / (b - a)), out = x => 1 - Math.pow(1 - cl(x), 3), mix = (a, b, k) => a + (b - a) * k, TAU = Math.PI * 2;
export const CHOOSE = { whirl: 1650, ready: 1750, look: 1250, take: 640, leave: 1000, pick: 2050 }, WIND = -1.7;   /* WIND: 나가기 전 옆으로 감기는 각(rad) */
const END = { d: 2.65, h: 0.93, el: 0.05 };   /* 멈춘 카메라: 머리가 화면 가운데 아래, 위쪽 절반은 책 자리 */
const LEATHER = [0x6e2c38, 0x2f4a5c, 0x5a4320];
const box = new THREE.BoxGeometry(1, 1, 1); box.userData.keep = true;

/* 표지가 있는 책 한 권. 펼치면 가로 1·세로 1(크기는 바깥에서), 덮으면 오른쪽 반만 남고 표지가 앞(+z)을 본다 */
function tome(url, leather) {
  const g = new THREE.Group(), side = new THREE.MeshStandardMaterial({ color: leather, flatShading: true }), art = new THREE.MeshStandardMaterial({ color: 0xffffff, map: coverTex(url), emissive: 0x332a1c }), paper = new THREE.MeshStandardMaterial({ color: 0xefe6cf });
  const half = s => { const h = new THREE.Group(), c = new THREE.Mesh(box, s < 0 ? [side, side, side, side, side, art] : side), p = new THREE.Mesh(box, paper); c.scale.set(0.5, 1, 0.022); c.position.set(s * 0.25, 0, -0.03); p.scale.set(0.475, 0.94, 0.03); p.position.set(s * 0.2375, 0, -0.006); h.add(c, p); return h; };
  const L = half(-1), R = half(1); g.add(L, R);
  return { g, open(k) { L.rotation.y = Math.PI * (1 - k) * 0.985; L.position.x = R.position.x = -0.25 * (1 - k); }, glow(v) { side.emissive.setRGB(0.5 * v, 0.33 * v, 0.1 * v); art.emissiveIntensity = 1 + v; }, done() { side.dispose(); art.dispose(); paper.dispose(); } };
}
/* 뼈 하나를 목표 쪽으로 돌린다(클립이 매 프레임 되돌려 놓으므로 덧씌우기만) */
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qd = new THREE.Quaternion(), ID = new THREE.Quaternion();
function aim(b, tip, to, w) {
  if (!b || !tip || w < 0.01) return; b.updateWorldMatrix(true, true); b.getWorldPosition(v1); tip.getWorldPosition(v2).sub(v1).normalize(); qd.setFromUnitVectors(v2, v1.subVectors(to, v1).normalize()); qd.slerpQuaternions(ID, qd.clone(), w);
  b.getWorldQuaternion(qa); b.parent.getWorldQuaternion(qb).invert(); b.quaternion.copy(qb.multiply(qd).multiply(qa));
}

export function installChoose(hub, { play, cc, shot, tall, face, still, now }) {
  hub.debug.choose = null;
  hub.cutChoose = (id, o) => {
    const f = hub.figures.get(id), n = o.covers.length; if (!f || f.dead || !n || still()) return null;
    if (hub.enterFinish) hub.enterFinish(); hub.gestStop(4);
    const F = f.F, H = tall(f), s = face(f), p = F.obj.position.clone(), ry0 = f.homeRy, ghost = new THREE.PerspectiveCamera(), up = new THREE.Vector3(), right = new THREE.Vector3(), chest = p.clone().setY(H * 0.5);
    const entries = [], books = o.covers.map((u, i) => { const b = tome(u, LEATHER[i % 3]); entries.push(hub.fx.add(b.g, Infinity, () => {}, b.done)); b.at = new THREE.Vector3(); return b; });
    const N = 34, W = pages(N, [f.look.palette.accent, 0xc8860a]); W.I.material.emissive.set(0x2a2016); entries.push(hub.fx.add(W.I, Infinity, () => {}, W.done));
    const light = hub.fx.light(0xffd9a0, 6, p.clone().add(new THREE.Vector3(0.5 * s, H * 1.25, H * 1.1)));
    const bone = nm => F.rig && (F.rig.getObjectByName(nm) || F.rig.getObjectByName(nm.replace(".", ""))), arms = [-1, 1].map(k => { const e = k < 0 ? ".r" : ".l"; return { k, up: bone("upperarm" + e), low: bone("lowerarm" + e), hand: bone("hand" + e), w: 0, to: new THREE.Vector3(), mid: new THREE.Vector3() }; });
    const cam0 = hub.cam.position, az0 = Math.atan2((cam0.x - p.x) * s, cam0.z - p.z), info = hub.debug.choose = { phase: "whirl", look: -1, n: 0 };
    let off = 0, last = 0, spots = [], cw = 0, ready = false, picked = -1, pickT = 0, took = false, over = false, resolve = null, yaw = ry0, tilt = 0, nod = 0, cue = 0, face0 = "";
    const cueOnce = (k, name) => { if (cue < k) { cue = k; if (o.onCue) o.onCue(name); } };

    /* 멈춘 카메라에서 본 카드 자리 → 월드 */
    function layout() {
      const w = hub.canvas.clientWidth, h = hub.canvas.clientHeight; cw = w + h * 1e4; const L = o.spots(); shot(p, H, s, { az: 0, el: END.el, d: END.d, h: END.h }); ghost.position.copy(cc.pos); ghost.lookAt(cc.look); ghost.updateMatrixWorld();
      right.setFromMatrixColumn(ghost.matrixWorld, 0); up.setFromMatrixColumn(ghost.matrixWorld, 1); const D = END.d * H * 0.92, u = 2 * D * Math.tan(THREE.MathUtils.degToRad(hub.cam.fov / 2)) / h, fwd = new THREE.Vector3().subVectors(cc.look, cc.pos).normalize();
      spots = L.map(c => ({ at: ghost.position.clone().addScaledVector(fwd, D).addScaledVector(right, (c.x - w / 2) * u).addScaledVector(up, (h / 2 - c.y) * u), w: (c.w + 13) * u, h: (c.h + 13) * u, u, q: ghost.quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -(c.a || 0))) }));
    }
    layout();
    let aside = 0; const front = (v, x, y, z) => { const r = F.obj.rotation.y, c = Math.cos(r), n = Math.sin(r); return v.set(p.x + (x * c + z * n) * H, p.y + y * H, p.z + (z * c - x * n) * H); };   /* 사서 몸 앞 자리 */
    const orbitQ = new THREE.Quaternion(), e3 = new THREE.Euler(), hold = new THREE.Vector3(), heldQ = new THREE.Quaternion();
    /* 왼쪽 → 가운데 → 오른쪽 → 가운데 … 차례로 본다 */
    const order = n === 3 ? [0, 1, 2, 1] : n === 2 ? [0, 1] : [0];
    function step(raw) {
      const t = raw + off, dt = Math.min(0.1, Math.max(0, raw - last) / 1000); last = raw;
      if (hub.figures.get(id) !== f) return stop();
      const nowW = hub.canvas.clientWidth + hub.canvas.clientHeight * 1e4; if (nowW !== cw) layout();
      /* ---- 카메라: 한쪽으로 돌아 등 뒤를 지나 앞으로. 가까워지며 내려온다 ---- */
      const e = sm(t / CHOOSE.whirl) * 0.55 + 0.45 * out(t / CHOOSE.whirl), az = az0 + (TAU - az0) * e, back = Math.max(0, -Math.cos(az)), pt = picked >= 0 ? t - pickT : -1, go0 = pt < 0 ? 0 : seg(pt, CHOOSE.leave, CHOOSE.pick), swing = 0.6 * sm(go0) + 0.4 * out(go0), leave = sm(seg(go0, 0.45, 1)), near = pt < 0 ? 0 : sm(seg(pt, 80, CHOOSE.take));
      let d = END.d + 2.6 * Math.pow(1 - e, 2); if (back > 0) d = mix(d, Math.min(d, 1.75), sm(back * 1.6));   /* 등 뒤는 벽·책장이 가까워 바짝 */
      if (pt >= 0) { const h = END.h - 0.24 * near, A = WIND * sm(pt / CHOOSE.leave); v1.copy(hub.camBase.pos).sub(p); v1.y -= H * h; const d0 = v1.length() / H, el0 = Math.asin(v1.y / v1.length());
        aside = A * (1 - swing); shot(p, H, s, { az: mix(A, az0, swing), el: mix(END.el, el0, swing) + 0.16 * Math.sin(Math.PI * swing), d: mix(END.d - 0.7 * near, d0, Math.pow(swing, 1.4)), h, roll: 0.035 * near * (1 - swing) - 0.12 * Math.sin(Math.PI * swing) }); }
      else shot(p, H, s, { az: az % TAU, el: mix(0.42, END.el, e), d, h: mix(0.75, END.h, sm(e)), roll: -0.2 * Math.sin(Math.PI * Math.min(1, e)) * (1 - e * 0.3) }); cc.k = sm(t / 300) * (1 - leave);
      for (const x of hub.figures.values()) { if (x === f) { if (x.ring) x.ring.visible = cc.k < 0.45; continue; } const on = (cc.k < 0.3 || go0 > 0.5) && !x.dead; x.F.obj.visible = on; if (x.ring) x.ring.visible = on; }
      hub.dim.target = 0.72 * (1 - leave); if (light) light.intensity = 3.2 * sm(t / 500) * (1 - leave);
      /* ---- 책장 바람: 몸 둘레 나선. 글을 읽는 동안은 없다 ---- */
      const blow = sm(t / 260) * (pt < 0 ? 1 - sm(seg(t, 1200, 1750)) : 0.7 * sm(pt / 500) * (1 - sm(go0))), burstK = pt < 0 ? 0 : out(pt / 700);
      for (let i = 0; i < N; i++) { const q = (i * 0.618 + t / 5200) % 1, a = i * 2.4 - t / 260, r = H * (0.75 + 0.55 * ((i * 0.37) % 1) + 0.5 * burstK); W.put(i, p.x + Math.cos(a) * r, 0.05 + H * 1.9 * q, p.z + Math.sin(a) * r - 0.2 * H * (pt < 0 ? 0 : 1), Math.sin(t / 300 + i), a, i + t / 500, H * 0.32 * blow * Math.sin(Math.PI * q)); }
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
        if (pt >= 0) { if (i === picked) { const fold = sm(seg(pt, 120, 380)), fly = sm(seg(pt, 200, CHOOSE.take)), gone = sm(seg(pt, CHOOSE.leave + 60, CHOOSE.leave + 420)); op = 1 - fold; front(hold, 0, 0.3, 0.34); heldQ.setFromEuler(e3.set(-0.12, F.obj.rotation.y, 0.04 * Math.sin(pt / 160))); b.at.lerp(hold, fly); b.at.y += Math.sin(Math.PI * fly) * H * 0.12; b.g.quaternion.slerp(heldQ, fly); k *= mix(1, 0.52 * H / c.w, fly) * (1 - gone); lit = 1.4 * Math.sin(Math.PI * seg(pt, CHOOSE.take - 80, CHOOSE.take + 380)); }
          else { const g = seg(pt, 60, 620), sx = c.at.x < p.x || (i === 1 && picked === 2) ? -1 : 1; op = 1 - sm(seg(pt, 60, 300)); b.at.x += sx * H * 0.9 * g * g; b.at.y += H * 0.35 * Math.sin(Math.PI * g) - H * 0.5 * g * g; b.at.z -= H * 0.8 * g; b.g.rotateZ(-sx * 1.6 * g); k *= 1 - sm(g); } }
        b.g.position.copy(b.at); b.g.scale.set(Math.max(1e-3, mix(sz, c.w, go) * k), Math.max(1e-3, mix(sz / 1.4, c.h, go) * k), Math.max(1e-3, sz * k)); b.open(op); b.glow(0.25 * lit); b.g.visible = k > 0.002; });
      /* ---- 사서: 카메라를 보고 서서 고른다 ---- */
      const atBook = pt < 0 || pt < 420, turn = atBook ? THREE.MathUtils.clamp(gx * 0.42, -0.55, 0.55) : aside * s * 0.75; yaw += (mix(ry0, turn, sm(seg(t, 350, 1300))) - yaw) * (1 - Math.exp(-dt * 6)); F.obj.rotation.y = mix(yaw, ry0, leave);
      tilt += ((atBook ? -0.17 * sees : pt < CHOOSE.take + 200 ? 0.16 : 0) - tilt) * ease; nod += ((atBook && pt < 0 ? 0.09 * Math.sin(t / 700) * sees : 0) - nod) * ease;
      if (F.body) { F.body.rotation.x = body0.x + tilt * (1 - leave); F.body.rotation.z = body0.z + nod * (1 - leave); }
      if (held) held.visible = cc.k < 0.6;   /* 손에 든 물건은 잠깐 내려놓는다 */
      const mood = pt >= CHOOSE.take ? "Happy" : ""; if (mood !== face0) { face0 = mood; if (F.face) F.face(mood || null); }
      /* 팔: 보는 책 쪽 손은 책을 짚고, 반대 손은 턱에. 집은 뒤엔 두 손으로 책을 안는다 */
      if (S) for (const m of arms) { const reach = m.k * gx > 0.12 || (Math.abs(gx) <= 0.12 && m.k > 0), want = sees * (1 - leave) * (pt >= 0 || reach ? 1 : 0.9); m.w += (want - m.w) * ease;
        if (pt >= CHOOSE.take - 160) front(v2, m.k * 0.16, 0.28, 0.34); else if (pt >= 0 ? reach || pt > 260 : reach) v2.copy(S.at).lerp(chest, 0.15); else v2.set(p.x + m.k * H * 0.04, p.y + H * 0.5, p.z + H * 0.3);
        if (!m.to.lengthSq()) m.to.copy(v2); m.to.lerp(v2, ease * 1.2 > 1 ? 1 : ease * 1.2); const chin = !reach && pt < 0; m.mid.copy(m.to); if (chin) m.mid.set(p.x + m.k * H * 0.22, p.y + H * 0.24, p.z + H * 0.22); aim(m.up, m.low, m.mid.clone(), m.w); aim(m.low, m.hand, m.to.clone(), m.w); }
      /* ---- 소리·순간 ---- */
      if (t > 60) cueOnce(1, "cutWhirl"); if (t > 1280) cueOnce(2, "imBooks");
      if (!ready && t >= CHOOSE.ready) { ready = true; info.phase = "choose"; const r = now(); if (r) r.hurry = false; if (hub.S.onCut) hub.S.onCut({ kind: "imprint", side: s }); if (o.onReady) o.onReady(); }
      if (pt >= CHOOSE.take && !took) { took = true; info.phase = "take"; hub.camShake.amp = Math.max(hub.camShake.amp, 0.035); if (o.onCue) o.onCue("cutTake"); }
      if (pt >= CHOOSE.pick) stop();
    }
    const held = F.parts && F.parts.hand && F.parts.hand.visible ? F.parts.hand : null, body0 = F.body ? { x: F.body.rotation.x, z: F.body.rotation.z } : null;
    function end() { over = true; if (held) held.visible = true; info.phase = ""; for (const x of entries) hub.fx.kill(x); if (light) light.release(); hub.dim.target = 0; if (F.body) { F.body.rotation.x = body0.x; F.body.rotation.z = body0.z; } if (F.face) F.face(null);
      if (hub.figures.get(id) === f && !f.dead) F.obj.rotation.y = ry0; for (const x of hub.figures.values()) { x.F.obj.visible = !x.dead; if (x.ring) x.ring.visible = !x.dead; } hub.gestStop(3); if (resolve) resolve(); }
    play("imprint", Infinity, step, end, {}, { side: s, tap: true }); const me = now();
    function stop() { if (!over && me) me.stop(); }
    /* 길게 누름: 들어오는 중이면 바로 펼친 자리로, 집는 중이면 끝 */
    if (me) me.leap = () => { if (picked >= 0) return stop(); if (!ready) off += Math.max(0, CHOOSE.ready + 200 - (last + off)); };
    return { get ready() { return ready; }, stop, leap: () => me && me.leap(), pick(i) { if (over || picked >= 0) return Promise.resolve(); picked = i; pickT = last + off; info.phase = "pick"; info.n++; if (hub.S.onCut) hub.S.onCut({ kind: "imprint", side: s, tap: true }); return new Promise(res => { resolve = res; }); } };
  };
}
