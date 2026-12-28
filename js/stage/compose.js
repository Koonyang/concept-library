/* 개념의 서고 — 연출 조립 세트 (2026-12-23). 책장 전용 연출을 코드 대신 "언제 · 무엇을" 표로 짠다.
   PAGE_RIGS[책장 id] = composeRig({ color, edge?, parts:{이름:부품}, start:[큐…], beats:[[큐…],…], lose:[큐…], finish:[큐…], finishMs, scale? })
     scale     장치 전체 배율(발밑 기준, 기본 1). 몸을 가리면 줄인다
     beats[i]  i 번째 주사위를 이겼을 때(주사위가 더 많으면 마지막 줄을 되풀이) · lose 진 주사위 · finish 하나라도 이겼을 때의 맺음(finishMs 동안 기다림)
     start     시작하자마자. 맺음이 없거나 다 지면 부품이 스르르 사라진다
   큐 = [시각 ms, 종류, {값}]. 종류는 아래 CUES. 자리 at=[옆, 높이, 앞]: 옆·앞은 상대 몸 반지름의 배수(앞 = 카메라 쪽), 높이는 상대 키의 비율.
   부품 = {shape:SHAPES 이름 | geo:()=>BufferGeometry(Blender 모델 등), size:상대 키의 비율, at, rot:[x,y,z], color?, glow?:true(빛 재질), spin?:초당 바퀴}
   원칙은 스킬 stage-fx: 나타남·사라짐은 시간을 두고(show/hide 가 디졸브), 주사위마다 다른 역할, 크기는 상대 몸 기준, 화면을 덮지 않게.
   빨리 감기는 모든 시각이 1/speed, 건너뛰기는 end() 가 그 자리에서 치운다. legend.js 의 손으로 짠 장치와 약속(seal·lock·end·info)이 같다. */
import * as THREE from "three";
import { dissolvable, glowMat } from "./legend.js";
import { glowTex } from "./fx.js";

const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x;
export const EASE = { line: x => x, out: x => 1 - Math.pow(1 - x, 3), in: x => x * x * x, back: x => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2), io: x => x * x * (3 - 2 * x) };
/* 기본 모양(전부 지름·길이 1 안팎). 더 정교한 것은 Blender 로 만들어 geo 로 */
export const SHAPES = {
  band: () => new THREE.TorusGeometry(0.5, 0.045, 6, 28).rotateX(Math.PI / 2), hoop: () => new THREE.TorusGeometry(0.5, 0.03, 6, 28), disc: () => new THREE.CylinderGeometry(0.5, 0.5, 0.05, 24),
  plate: () => new THREE.BoxGeometry(0.7, 1, 0.06), page: () => new THREE.BoxGeometry(0.72, 1, 0.012), book: () => new THREE.BoxGeometry(0.72, 1, 0.2), pillar: () => new THREE.CylinderGeometry(0.12, 0.15, 1, 6),
  nail: () => new THREE.ConeGeometry(0.09, 1, 5).rotateX(Math.PI), blade: () => new THREE.ConeGeometry(0.16, 1, 4).scale(1, 1, 0.28), gem: () => new THREE.OctahedronGeometry(0.5, 0), bar: () => new THREE.BoxGeometry(1, 0.08, 0.08),
  ball: () => new THREE.IcosahedronGeometry(0.5, 1), slab: () => new THREE.BoxGeometry(1, 0.22, 0.5), beam: () => new THREE.BoxGeometry(0.05, 1, 0.05),
  moon: () => cut(s => { s.absarc(0, 0, 0.5, 0.9, Math.PI * 2 - 0.9, false); s.absarc(0.31, 0, 0.395, Math.PI * 2 - 1.66, 1.66, true); }), star: () => cut(s => poly(s, 10, i => i % 2 ? 0.21 : 0.5)), gear: () => cut(s => { poly(s, 32, i => i % 4 < 2 ? 0.5 : 0.39); hole(s, 0.17); }),
  arrow: () => cut(s => { [[-0.5, 0.07], [0.12, 0.07], [0.12, 0.2], [0.5, 0], [0.12, -0.2], [0.12, -0.07], [-0.5, -0.07]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); }), bracket: () => cut(s => { [[0.12, 0.5], [-0.12, 0.5], [-0.12, -0.5], [0.12, -0.5], [0.12, -0.4], [-0.02, -0.4], [-0.02, 0.4], [0.12, 0.4]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); }),
  door: () => cut(s => { s.moveTo(-0.32, -0.5); s.lineTo(0.32, -0.5); s.lineTo(0.32, 0.22); s.absarc(0, 0.22, 0.32, 0, Math.PI, false); s.lineTo(-0.32, -0.5); hole(s, 0.045, 0.2, -0.12); }), slash: () => cut(s => { s.moveTo(-0.5, 0); s.quadraticCurveTo(0, 0.42, 0.5, 0); s.quadraticCurveTo(0, 0.24, -0.5, 0); }, 0.02),
  gate: () => cut(s => { [[-0.36, -0.5], [0.36, -0.5], [0.36, 0.5], [-0.36, 0.5]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); for (let i = 0; i < 4; i++) for (const [a, b] of [[-0.42, 0.06], [0.14, 0.42]]) { const x = -0.29 + i * 0.155, h = new THREE.Path(); h.moveTo(x, a); h.lineTo(x + 0.115, a); h.lineTo(x + 0.115, b); h.lineTo(x, b); s.holes.push(h); } }, 0.06),
  sabre: () => new THREE.ConeGeometry(0.075, 1, 4).scale(1, 1, 0.35), house: () => cut(s => { [[-0.4, -0.5], [0.4, -0.5], [0.4, 0.08], [0.5, 0.08], [0, 0.5], [-0.5, 0.08], [-0.4, 0.08]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); hole(s, 0.13, 0, -0.1); }), shield: () => cut(s => { s.moveTo(-0.4, 0.45); s.lineTo(0.4, 0.45); s.lineTo(0.4, 0); s.quadraticCurveTo(0.36, -0.32, 0, -0.5); s.quadraticCurveTo(-0.36, -0.32, -0.4, 0); }, 0.1),
  coin: () => new THREE.CylinderGeometry(0.5, 0.5, 0.12, 16).rotateX(Math.PI / 2), die: () => cut(s => { [[-0.36, -0.36], [0.36, -0.36], [0.36, 0.36], [-0.36, 0.36]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); for (const [x, y] of [[0, 0], [-0.2, -0.2], [0.2, 0.2], [-0.2, 0.2], [0.2, -0.2]]) hole(s, 0.075, x, y); }, 0.7), pawn: () => new THREE.CylinderGeometry(0.08, 0.24, 1, 10), board: () => cut(s => { [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) if ((x + y) % 2) { const h = new THREE.Path(), a = -0.42 + x * 0.215, b = -0.42 + y * 0.215; h.moveTo(a, b); h.lineTo(a + 0.195, b); h.lineTo(a + 0.195, b + 0.195); h.lineTo(a, b + 0.195); s.holes.push(h); } }, 0.05), key: () => cut(s => { s.absarc(-0.32, 0, 0.18, 0.35, Math.PI * 2 - 0.35, false); [[0.5, -0.062], [0.5, -0.2], [0.42, -0.2], [0.42, -0.062], [0.34, -0.062], [0.34, -0.16], [0.26, -0.16], [0.26, 0.062]].forEach(([x, y]) => s.lineTo(x, y)); hole(s, 0.09, -0.32, 0); }),
  leaf: () => cut(s => { s.moveTo(0, -0.5); s.quadraticCurveTo(0.08, -0.2, 0.2, -0.04); s.quadraticCurveTo(0.36, 0.2, 0.17, 0.4); s.quadraticCurveTo(0.08, 0.48, 0, 0.5); s.quadraticCurveTo(-0.08, 0.48, -0.17, 0.4); s.quadraticCurveTo(-0.36, 0.2, -0.2, -0.04); s.quadraticCurveTo(-0.08, -0.2, 0, -0.5); }, 0.03),
  link: () => new THREE.TorusGeometry(0.4, 0.1, 5, 14).scale(1, 0.62, 1), frame: () => new THREE.TorusGeometry(0.56, 0.05, 4, 4).rotateZ(Math.PI / 4).scale(0.8, 1, 1)
};
/* 납작한 모양 오려내기(정면이 카메라 쪽) */
function cut(draw, d = 0.08) { const s = new THREE.Shape(); draw(s); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -d / 2); }
function poly(s, n, r) { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.PI / 2, q = r(i); i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } }
function hole(s, r, x = 0, y = 0) { const h = new THREE.Path(); h.absarc(x, y, r, 0, Math.PI * 2, true); s.holes.push(h); }
/* 큐 종류. c = {root, parts, o, H, R, col, ms(t), P(at)→월드, L(at)→장치 안, run(길이, fn(k)), ghost} , v = 값 */
export const CUES = {
  flash: (c, v) => c.o.flash && c.o.flash(c.P(v.at), v.color ?? c.col, v.size ?? 0.8),
  burst: (c, v) => c.o.burst && c.o.burst(c.P(v.at), v.color ?? c.col, v.n ?? 12, v.spread ?? 1),
  shake: (c, v) => c.o.shake && c.o.shake(v.amp ?? 0.08),
  hold: (c, v) => { const t = c.ms(v.ms ?? 240); c.info.frozenMs += t; c.o.freeze && c.o.freeze(t); },            /* 상대만 멈칫 */
  sound: (c, v) => c.o.sound && c.o.sound(v.name),                                                                  /* js/ui/sfx.js 의 이름 */
  cam: (c, v) => c.o.cam && c.o.cam(v.k ?? 0.9),                                                                    /* 합 자리로 다가감 0~1(교환이 끝나면 무대가 되돌림) */
  ghost: (c, v) => c.o.ghost && c.o.ghost(v.who || "user", { color: v.color ?? c.col, ms: c.ms(v.ms ?? 420), n: v.n ?? 1, drift: v.drift ?? 0.35 }),   /* 잔상: user 쓴 쪽 · foe 상대 */
  light: (c, v) => { if (!c.lamp) return; c.lamp.color && c.lamp.color.setHex(v.color ?? c.col); c.run(v.ms ?? 500, k => { c.lamp.intensity = (v.power ?? 5) * (1 - k); }); },
  /* 부품 나타남(디졸브) : from 자리에서 제자리로, 크기 grow 배에서 1배로 */
  show: (c, v) => { const p = c.parts[v.part]; p.g.visible = true; p.on = true; const to = c.L(p.d.at), from = v.from ? c.L(v.from) : to, e = EASE[v.ease || "out"], g0 = v.grow ?? 1;
    c.run(v.ms ?? 260, k => { p.u.uD.value = 1.05 * (1 - cl(k * 1.4)); if (p.mat.isMeshBasicMaterial) p.mat.opacity = cl(k * 1.4) * 0.8; p.pos.lerpVectors(from, to, e(k)); p.k = g0 + (1 - g0) * e(k); }); },
  /* 부품 움직임: to 자리·크기 grow·회전 rot 로 */
  move: (c, v) => { const p = c.parts[v.part], from = p.pos.clone(), to = v.to ? c.L(v.to) : from.clone(), k0 = p.k, r0 = p.rot.clone(), r1 = v.rot ? new THREE.Vector3(...v.rot) : r0.clone(), e = EASE[v.ease || "io"];
    c.run(v.ms ?? 240, k => { const q = e(k); p.pos.lerpVectors(from, to, q); p.k = k0 + ((v.grow ?? k0) - k0) * q; p.rot.lerpVectors(r0, r1, q); }); },
  hide: (c, v) => { for (const n of v.part ? [].concat(v.part) : Object.keys(c.parts)) { const p = c.parts[n]; if (!p.on) continue; p.on = false; c.run(v.ms ?? 320, k => { p.u.uD.value = 1.05 * k; if (p.mat.isMeshBasicMaterial) p.mat.opacity = 0.8 * (1 - k); if (k >= 1) p.g.visible = false; }); } },
  /* 부품이 조각으로 부서짐 */
  shatter: (c, v) => { const p = c.parts[v.part]; if (!p.on) return; c.shards(p.pos, v.n ?? 10, v.color ?? c.col, v.spread ?? 1); CUES.hide(c, { part: v.part, ms: 140 }); },
  shards: (c, v) => c.shards(c.L(v.at), v.n ?? 10, v.color ?? c.col, v.spread ?? 1),
  /* 바닥에 퍼지는 고리(상대 발밑, size = 몸 반지름의 배수) */
  wave: (c, v) => { const m = c.track(glowMat(v.color ?? c.col, 0)), g = c.own(new THREE.RingGeometry(0.82, 1, 40).rotateX(-Math.PI / 2)), x = new THREE.Mesh(g, m); x.position.y = 0.03; c.root.add(x);
    c.run(v.ms ?? 520, k => { x.scale.setScalar(c.R * (0.5 + (v.size ?? 2.6) * EASE.out(k))); m.opacity = 0.7 * (1 - k) * cl(k * 6); if (k >= 1) c.root.remove(x); }); },
  /* 은은한 빛무리(번쩍임 대신 부풀었다 꺼짐) */
  glow: (c, v) => { const m = c.track(new THREE.SpriteMaterial({ map: glowTex(), color: v.color ?? c.col, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })), s = new THREE.Sprite(m); s.position.copy(c.L(v.at)); c.root.add(s);
    c.run(v.ms ?? 600, k => { m.opacity = 0.75 * Math.sin(Math.PI * k); s.scale.setScalar(c.H * (v.size ?? 0.8) * (0.7 + 0.3 * k)); if (k >= 1) c.root.remove(s); }); }
};
/* 짜인 표 검사(시험·개발용): 모르는 큐·부품 */
export function composeErrors(spec) {
  const out = [], P = spec.parts || {};
  for (const [n, d] of Object.entries(P)) if (!d.geo && !SHAPES[d.shape]) out.push(`부품 ${n}: 모르는 모양 "${d.shape}"`);
  const line = (L, w) => (L || []).forEach(([t, k, v]) => { if (!CUES[k]) out.push(`${w}: 모르는 큐 "${k}"`); if (!(t >= 0)) out.push(`${w}: 시각 ${t}`); for (const p of v && v.part ? [].concat(v.part) : []) if (!P[p]) out.push(`${w}: 없는 부품 "${p}"`); if (["show", "move", "shatter"].includes(k) && !(v && v.part)) out.push(`${w}: ${k} 에 part 없음`); });
  line(spec.start, "start"); (spec.beats || []).forEach((b, i) => line(b, "beats" + i)); line(spec.lose, "lose"); line(spec.finish, "finish");
  if (!(spec.beats || []).length) out.push("beats 없음"); if (spec.finish && !(spec.finishMs > 0)) out.push("finishMs 없음");
  return out;
}
export function composeRig(spec) {
  const maker = (fx, target, o = {}) => {
    const sp = o.speed || 1, ms = x => x / sp, H0 = Math.max(0.9, target.height || 1.6), K = spec.scale ?? 1, H = H0 * K;
    const bb = new THREE.Box3().setFromObject(target.obj), bw = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2, R = THREE.MathUtils.clamp(Number.isFinite(bw) && bw > 0 ? bw * 0.85 : H0 * 0.3, H0 * 0.28, H0 * 0.45) * K;
    const root = new THREE.Group(); root.position.copy(target.obj.position); root.name = "compose-rig";
    const mats = [], geos = [], col = spec.color ?? 0xffd24a, L = at => { const a = at || [0, 0.55, 1.05]; return new THREE.Vector3(a[0] * R, a[1] * H, a[2] * R); };
    const c = { root, o, H, R, col, ms, L, P: at => L(at).add(root.position), track: m => (mats.push(m), m), own: g => (geos.push(g), g), parts: {}, info: { seals: 0, ok: 0, failed: 0, cues: 0, frozenMs: 0, locked: false, done: false }, lamp: o.light ? o.light(col, 5, L([0, 0.9, 2.6]).add(root.position)) : null };
    if (c.lamp) c.lamp.intensity = 0;
    for (const [n, d] of Object.entries(spec.parts || {})) { const u = { uD: { value: 1.05 }, uEdge: { value: new THREE.Color(spec.edge ?? 0xfff2b8) } }, pc = new THREE.Color(d.color ?? col);
      const mat = c.track(d.glow ? glowMat(pc.getHex(), 0) : dissolvable(new THREE.MeshStandardMaterial({ color: pc, metalness: d.metal ?? 0.35, roughness: 0.42, emissive: pc.clone().multiplyScalar(0.45), emissiveIntensity: spec.lit ?? 0.5, flatShading: true }), u, 7));
      const mesh = new THREE.Mesh(d.geo ? d.geo() : c.own(SHAPES[d.shape]()), mat); mesh.visible = false; root.add(mesh);
      c.parts[n] = { g: mesh, d, u, mat, on: false, k: 1, pos: L(d.at), rot: new THREE.Vector3(...(d.rot || [0, 0, 0])), spin: 0 }; }
    /* 진행: runs = 지금 움직이는 것, events = 예약된 큐 */
    const runs = [], events = [], bits = []; let el = 0, closing = -1; const c0 = o.clock ? o.clock() : 0;
    c.run = (len, fn) => { runs.push({ t0: el, len: Math.max(1, ms(len)), fn }); fn(0); };
    const tet = c.own(new THREE.TetrahedronGeometry(0.05, 0));
    c.shards = (p, n, color, spread) => { const m = c.track(glowMat(color, 1)); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.random() * 0.5, x = new THREE.Mesh(tet, m); root.add(x); bits.push({ x, m, p: p.clone(), v: new THREE.Vector3(Math.cos(a) * 0.6 * spread, (0.4 + Math.random() * 0.7) * spread, Math.sin(a) * 0.5 * spread), t0: el }); } };
    const play = (list, t = el) => { let end = 0; (list || []).forEach(([at, kind, v]) => { events.push({ t: t + ms(at), kind, v: v || {} }); end = Math.max(end, ms(at)); }); return end; };
    const close = t => { if (closing < 0) { closing = t; events.push({ t, kind: "hide", v: {} }); } };
    function step(k, dt, e) {
      el = o.clock ? o.clock() - c0 : e; root.position.copy(target.obj.position);
      events.sort((a, b) => a.t - b.t); while (events.length && events[0].t <= el) { const q = events.shift(); c.info.cues++; CUES[q.kind](c, q.v); }
      for (let i = runs.length - 1; i >= 0; i--) { const r = runs[i], q = cl((el - r.t0) / r.len); r.fn(q); if (q >= 1) runs.splice(i, 1); }
      for (const p of Object.values(c.parts)) { if (!p.g.visible) continue; p.spin += dt * sp * (p.d.spin || 0) * Math.PI * 2; p.g.position.copy(p.pos); p.g.rotation.set(p.rot.x, p.rot.y + p.spin, p.rot.z); p.g.scale.setScalar(Math.max(0.001, H * (p.d.size ?? 0.4) * p.k)); }
      for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], q = (el - b.t0) / ms(720); if (q >= 1) { root.remove(b.x); bits.splice(i, 1); continue; } b.x.position.copy(b.p).addScaledVector(b.v, EASE.out(q)); b.x.position.y -= q * q * 0.35; b.x.rotation.set(q * 8, q * 5, 0); b.x.scale.setScalar(1 - q); }
      if (closing >= 0 && el - closing > ms(420) && !runs.length && !bits.length && !events.length && !c.info.done) { c.info.done = true; queueMicrotask(() => fx.kill && fx.kill(entry)); }
    }
    const entry = fx.add(root, Infinity, step, () => { if (c.lamp) c.lamp.release(); mats.forEach(m => m.dispose()); geos.forEach(g => g.dispose()); c.info.done = true; });
    play(spec.start);
    return { info: c.info, group: root,
      seal(i, ok = true) { c.info.seals++; if (ok) { c.info.ok++; play(spec.beats[Math.min(i, spec.beats.length - 1)]); } else { c.info.failed++; play(spec.lose); } },
      /* 맺음. 반환 = 기다릴 ms */
      lock() { if (closing >= 0) return 0; const last = events.reduce((t, e) => Math.max(t, e.t), el); if (!c.info.ok || !spec.finish) { close(last + ms(140)); return ms(300); }
        c.info.locked = true; const at = Math.max(el, last), len = ms(spec.finishMs); play(spec.finish, at); close(at + len); return at - el + len; },
      end() { c.info.done = true; fx.kill && fx.kill(entry); } };
  };
  maker.spec = spec; return maker;
}
/* 잔상: 지금 자세를 그대로 굳힌 메시 하나(뼈 계산은 여기서 한 번만 → 새 셰이더 없음) */
export function bakePose(obj) {
  obj.updateWorldMatrix(true, true); const out = [], v = new THREE.Vector3();
  obj.traverseVisible(n => { if (!n.isMesh || n.name === "side-ring" || n.userData.noGhost || !n.geometry || (n.material && n.material.transparent)) return; const g = n.geometry, N = g.attributes.position.count, P = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { n.getVertexPosition(i, v); v.applyMatrix4(n.matrixWorld); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; }
    const ix = g.index; if (ix) for (let i = 0; i < ix.count; i++) { const k = ix.getX(i) * 3; out.push(P[k], P[k + 1], P[k + 2]); } else for (let i = 0; i < P.length; i++) out.push(P[i]); });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(out, 3)); return g;
}
export function afterimage(fx, obj, o = {}) {
  const g = bakePose(obj), m = glowMat(o.color ?? 0xffffff, 0), n = Math.max(1, Math.min(3, o.n || 1)), grp = new THREE.Group(), back = o.back || new THREE.Vector3(-1, 0, 0); m.depthWrite = true;   /* 겹친 팔다리가 하얗게 타지 않게 맨 앞 면만 */
  const L = []; for (let i = 0; i < n; i++) { const x = new THREE.Mesh(g, m); L.push(x); grp.add(x); }
  fx.add(grp, o.ms || 420, k => { m.opacity = (0.42 / Math.sqrt(n)) * (1 - k) * cl(k * 8); L.forEach((x, i) => x.position.copy(back).multiplyScalar((o.drift ?? 0.35) * (i + EASE.out(k)))); }, () => { g.dispose(); m.dispose(); });
}
/* 책장 id → 조립한 연출. 전설이 아니어도 된다. 표는 page-rigs.js 에 채운다 */
export const PAGE_RIGS = {};
