/* 개념의 서고 — 동료를 돕는 책장의 연출(2026-12-28 큐 양: 지원 책장에 모션이 없다). 때리는 대신 "무엇이 누구에게 갔나"를 보여 준다. 규칙 이벤트 종류마다:
     entrust 맡겨 둠: 발 앞(카메라 쪽, 옆 동료에게 안 가리게)에 상자가 솟아 열리고 → 몸을 굽혀 제 힘(주사위 종류 모양)을 담고 → 뚜껑이 닫힌다
     claim   찾아감: 맡긴 사서 앞 상자가 열리며 그 힘이 튀어나와 달려가는 동료에게(교환과 같이 흐른다, 안 기다림)
     lend    빌려줌: 책장이 두 장으로 갈라지고 → 사본만 던져 → 받은 동료 가슴에 덮인 채 들어간다
     relay   이어받음: 친 힘을 낮게 던져 다음 동료 손으로(뒤에 꼬리)
     open    사본 펼침: 덮인 책장이 돌아 앞면이 되고 몸에 스민다     gone 사본 사라짐: 책장이 바래며 조각으로 흩어져 떨어진다
   stage.partyAct(f, {fast, skip}) → 끝나면 풀리는 Promise. 건너뛰기(finishNow)는 바로 치운다. 재질은 이미 데운 두 가지(빛·단단한 것)만. */
import * as THREE from "three";
import { glowMat } from "./legend.js";
import { SHAPES } from "./compose.js";
import { libMove } from "./moves.js";

const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x, sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, seg = (k, a, b) => cl((k - a) / (b - a)), out = x => 1 - Math.pow(1 - cl(x), 3);
const pop = x => { x = cl(x) - 1; return x <= -1 ? 0 : 1 + 2.2 * x * x * x + 1.2 * x * x; };   /* 살짝 넘쳤다 제 크기 */
const geos = {}, geo = (id, mk) => geos[id] || (geos[id] = (() => { const g = mk(); g.userData.keep = true; return g; })());
const solid = (c, metalness = 0.2) => new THREE.MeshStandardMaterial({ color: c, metalness, roughness: 0.45, flatShading: true, emissive: new THREE.Color(c).multiplyScalar(0.35), transparent: true });
/* 건네는 힘의 모양: 주사위 종류를 글자 없이 알아보게 */
const FORCE = { 참격: ["moon", 0.3], 관통: ["sabre", 0.42], 타격: ["gem", 0.26] };
const GOLD = 0xd08a1e, INK = 0x4a3a78;

/* 끝나는 시각(ms)·소리 자리 cues [ms, js/ui/sfx.js 이름](그림이 움직이는 순간. 찾아감은 받는 때가 타격음과 겹쳐 튀어나올 때만)·건네는 쪽 동작·받는 쪽 동작. 동작 = moves.js 와 같은 형식, lead = 시작부터 손이 닿는 순간까지 */
export const PARTY = {
  entrust: { ms: 1000, cues: [[90, "party-lid"], [690, "party-shut"]], give: { lead: 480, move: { id: "party-stow", clip: "PickUp", at: 0.55, wind: [-0.06, 0.08, 0, -0.18, 0, 0, -0.05], hit: [0.14, -0.05, 0, 0.3, 0, 0, 0.14] } } },
  claim: { ms: 700, cues: [[140, "party-claim"]], give: { lead: 130, move: { id: "party-send", clip: "Throw", at: 0.75, wind: [-0.08, 0.02, 0, -0.2, -0.3, 0, -0.03], hit: [0.16, 0.05, 0, 0.22, 0.3, 0, -0.03] } } },
  lend: { ms: 960, cues: [[110, "party-copy"], [390, "party-toss"], [690, "party-catch"]], give: { lead: 400, move: { id: "party-lend", clip: "Throw", at: 0.75, wind: [-0.12, -0.05, 0, -0.22, -0.55, 0, 0.1], hit: [0.2, 0.06, 0, 0.26, 0.4, 0, -0.05] } }, take: { at: 480, lead: 240, move: { id: "party-catch", clip: "Interact", at: 0.45, wind: [0.08, 0.1, 0, -0.14, 0, 0, -0.08], hit: [-0.12, -0.03, 0, 0.12, 0, 0, 0.12] } } },
  relay: { ms: 680, cues: [[160, "party-relay"], [440, "party-grab"]], give: { lead: 200, move: { id: "party-pass", clip: "Dualwield_Melee_Attack_Slice", at: 0.7, wind: [-0.08, -0.08, 0, 0.26, -0.4, 0, 0.16], hit: [0.18, 0.12, 0, -0.18, 0.4, 0, -0.08] } }, take: { at: 250, lead: 190, move: { id: "party-take", clip: "Block", at: 0.35, wind: [0.1, -0.06, 0, 0.16, -0.4, 0, 0.14], hit: [-0.12, 0.06, 0, -0.12, 0.35, 0, -0.06] } } },
  open: { ms: 860, cues: [[290, "party-open"]], take: { at: 60, lead: 300, move: { id: "party-open", clip: "Use_Item", at: 0.6, wind: [0, -0.06, 0, 0.14, 0, 0, 0.14], hit: [0.04, 0.12, 0, -0.14, 0, 0, -0.1] } } },
  gone: { ms: 900, cues: [[320, "party-gone"]] }
};
export const partyKind = f => f && PARTY[f.kind] ? f.kind : null;

/* 그림. A·B = {pos(), hand(), h} 건네는 쪽·받는 쪽(없으면 null). 반환 step(k), 재질은 mats 에 */
export function partyArt(g, mats, kind, { A, B, type }) {
  const own = m => { m.transparent = true; m.userData.op = m.opacity || 1; mats.push(m); return m; };
  const mesh = (ge, m, parent = g) => { const x = new THREE.Mesh(ge, m); x.userData.noGhost = true; x.visible = false; parent.add(x); return x; };
  const size = (x, s) => { x.visible = s > 0.002; x.scale.setScalar(Math.max(0.001, s)); }, fade = (m, k) => { m.opacity = m.userData.op * cl(k); };
  const src = A || B, dst = B || A, H = Math.min(1.9, src.h), HB = Math.min(1.9, dst.h), a = new THREE.Vector3(), b = new THREE.Vector3(), p = new THREE.Vector3();
  const arc = (q, from, to, lift, v) => { v.lerpVectors(from, to, q); v.y += Math.sin(Math.PI * q) * lift; v.z += Math.sin(Math.PI * q) * H * 0.4; return v; };
  const chest = (u, h, v, front = 0.34) => { v.copy(u.pos()); v.y += h * 0.46; v.z += h * front; return v; };
  const ringOf = c => { const m = own(glowMat(c, 0.9)), x = mesh(geo("wave", () => new THREE.RingGeometry(0.86, 1, 40)), m); return (pos, k, r, flat) => { x.position.copy(pos); x.rotation.x = flat ? -Math.PI / 2 : 0; size(x, k > 0 && k < 1 ? r * (0.25 + 0.75 * out(k)) : 0); fade(m, 1 - k); }; };

  if (kind === "entrust" || kind === "claim") {
    const [shape, fs] = FORCE[type] || FORCE.타격, wood = own(solid(0x6e4526)), brass = own(solid(0xc8953a, 0.5)), fm = own(glowMat(GOLD, 0.95)), box = new THREE.Group(); g.add(box);
    const W = 0.56, D = 0.38, T = 0.26, tray = mesh(geo("tray", () => new THREE.BoxGeometry(W, T, D).translate(0, T / 2, 0)), wood, box), lid = mesh(geo("lid", () => new THREE.BoxGeometry(W * 1.06, 0.1, D * 1.08).translate(0, 0.05, D * 0.54)), wood, box);
    const strap = mesh(geo("strap", () => new THREE.BoxGeometry(0.1, T * 1.04, D * 1.06).translate(0, T / 2, 0)), brass, box), lock = mesh(geo("lock", () => new THREE.BoxGeometry(0.12, 0.12, 0.05).translate(0, 0, D * 1.1)), brass, lid), item = mesh(geo("f-" + shape, () => SHAPES[shape]()), fm), wave = ringOf(GOLD);
    for (const x of [tray, lid, strap, lock]) x.visible = true; lid.position.set(0, T, -D * 0.54);
    const spot = new THREE.Vector3(), place = () => { const q = src.pos(); spot.set(q.x + (src.side || 1) * H * 0.16, q.y, q.z + H * 0.86); box.position.copy(spot); box.rotation.y = 0.22 * (src.side || 1); };
    if (kind === "entrust") return k => { place(); const s = pop(k / 0.18) * (1 - sm((k - 0.86) / 0.14)), shut = seg(k, 0.6, 0.7), thud = Math.sin(Math.PI * seg(k, 0.69, 0.82));
      size(box, H * 0.56 * s); box.scale.y *= 1 - 0.18 * thud; lid.rotation.x = -1.95 * sm(seg(k, 0.1, 0.26)) * (1 - shut * shut);
      a.copy(src.hand()); b.copy(spot); b.y += H * 0.1; const q = sm(seg(k, 0.34, 0.6)); arc(q, a, b, H * 0.3 * (1 - q), p); item.position.copy(p); item.rotation.set(0, 0, k * 9); size(item, H * fs * pop(seg(k, 0.08, 0.3)) * (1 - 0.55 * q) * (k < 0.64 ? 1 : 0));
      b.y = spot.y + 0.04; wave(b, seg(k, 0.69, 1), H * 0.62, true); };
    const wave2 = ringOf(GOLD);
    return k => { place(); const s = pop(k / 0.1) * (1 - sm((k - 0.5) / 0.2)); size(box, A ? H * 0.56 * s : 0); lid.rotation.x = -1.95 * out(seg(k, 0.04, 0.16));
      b.copy(dst.pos()); b.y += HB * 0.46; a.copy(A ? spot : b); a.y = A ? spot.y + H * 0.1 : 0.05; const q = sm(seg(k, 0.1, 0.55)); arc(q, a, b, H * 0.55, p); item.position.copy(p); item.rotation.set(0, 0, k * 14); size(item, H * fs * pop(seg(k, 0.06, 0.2)) * (1 - sm(seg(k, 0.52, 0.66))));
      b.z += HB * 0.3; wave(b, seg(k, 0.54, 0.86), HB * 0.42); wave2(b, seg(k, 0.64, 1), HB * 0.6); };
  }
  if (kind === "relay") {
    const [shape, fs] = FORCE[type] || FORCE.타격, L = Array.from({ length: 5 }, (_, i) => { const m = own(glowMat(GOLD, 0.95 * Math.pow(0.55, i))); return { m, x: mesh(geo("f-" + shape, () => SHAPES[shape]()), m) }; }), wave = ringOf(GOLD);
    return k => { a.copy(src.hand()); b.copy(dst.hand()); L.forEach(({ x }, i) => { const t = seg(k, 0.26 + i * 0.03, 0.66 + i * 0.03), q = sm(t); arc(q, a, b, H * 0.3, p); x.position.copy(p); x.rotation.set(0, 0, -(k - i * 0.03) * 16); size(x, H * fs * (i ? (t > 0 && t < 1 ? 1 - i * 0.13 : 0) : pop(seg(k, 0.02, 0.24)) * (1 - sm(seg(k, 0.74, 0.92))))); }); wave(b, seg(k, 0.66, 1), HB * 0.45); };
  }
  /* 책장: 앞면(밝은 종이+빛 줄) · 뒷면(짙은 표지) */
  const page = (tint = 0xefe2bd) => { const r = new THREE.Group(), front = own(solid(tint, 0)), backM = own(solid(INK)), mark = own(solid(0xc8953a, 0.4)); g.add(r);
    const add = (ge, m, y, z) => { const x = mesh(ge, m, r); x.visible = true; x.position.set(0, y, z); return x; }, sheet = geo("page", () => SHAPES.page()), line = geo("line", () => new THREE.BoxGeometry(0.46, 0.045, 0.012));
    add(sheet, front, 0, 0.008); add(sheet, backM, 0, -0.008); add(geo("frame", () => SHAPES.frame()), mark, 0, -0.018).scale.setScalar(0.5); for (const y of [0.24, 0.1, -0.04, -0.18]) add(line, backM, y, 0.016); return { r, front, backM, mark, all: [front, backM, mark] }; };
  if (kind === "lend") {
    const orig = page(), copy = page(0xd6dcff), wave = ringOf(0x5a62d8), trail = Array.from({ length: 4 }, (_, i) => { const m = own(glowMat(0x5a62d8, 0.5 * Math.pow(0.6, i))); return mesh(geo("page", () => SHAPES.page()), m); });
    return k => { chest(src, H, a); chest(dst, HB, b); const side = Math.sign(b.x - a.x) || -1, split = sm(seg(k, 0.12, 0.34)), S = H * 0.3 * pop(k / 0.14), ox = H * 0.17 * split * side;
      orig.r.position.copy(a); orig.r.position.x -= ox; orig.r.rotation.set(0, 0, 0.12 * split * side); size(orig.r, S * (1 - sm(seg(k, 0.42, 0.58)))); orig.all.forEach(m => fade(m, 1 - seg(k, 0.44, 0.58)));
      a.x += ox; const at = (t, v) => arc(sm(t), a, b, H * 0.55, v), t = seg(k, 0.42, 0.74); at(t, p); copy.r.position.copy(p); copy.r.rotation.set(0.5 * Math.sin(Math.PI * t), Math.PI * 3 * sm(t), -0.12 * split * side * (1 - t));   /* 돌며 날아가 뒷면(덮인 채)으로 닿는다 */
      size(copy.r, S * (1 - 0.8 * sm(seg(k, 0.84, 1)))); copy.r.position.z -= HB * 0.3 * sm(seg(k, 0.84, 1)); copy.all.forEach(m => fade(m, 1 - seg(k, 0.88, 1)));
      trail.forEach((x, i) => { const u = seg(k, 0.42 + (i + 1) * 0.025, 0.74 + (i + 1) * 0.025), on = u > 0 && u < 1; at(u, p); x.position.copy(p); x.rotation.set(0.5 * Math.sin(Math.PI * u), Math.PI * 3 * sm(u), 0); size(x, on ? S * (0.92 - i * 0.12) : 0); }); wave(b, seg(k, 0.73, 1), HB * 0.45); };
  }
  if (kind === "open") {
    const c = page(0xd6dcff), wave = ringOf(0x5a62d8), wave2 = ringOf(0x5a62d8);
    return k => { chest(dst, HB, b); const t = seg(k, 0.2, 0.48), into = sm(seg(k, 0.74, 1)); c.r.position.copy(b); c.r.position.y += HB * (0.1 * out(t) - 0.06 * into); c.r.position.z -= HB * 0.3 * into; c.r.rotation.set(0, Math.PI * (1 + sm(t)), 0); size(c.r, HB * (0.28 + 0.07 * Math.sin(Math.PI * seg(k, 0.4, 0.7))) * pop(k / 0.18) * (1 - 0.8 * into)); c.all.forEach(m => fade(m, 1 - seg(k, 0.84, 1)));
      p.copy(c.r.position); p.z -= 0.05; wave(p, seg(k, 0.4, 0.74), HB * 0.42); wave2(p, seg(k, 0.52, 0.9), HB * 0.56); };
  }
  /* gone: 바래며 처지다가 여섯 조각으로 갈라져 팔랑이며 떨어진다 */
  const c = page(0xd6dcff), bitM = own(solid(0xc4c0d4, 0)), c0 = c.front.color.clone(), i0 = c.backM.color.clone(), grey = new THREE.Color(0x77747e), bits = Array.from({ length: 6 }, (_, i) => ({ i, x: mesh(geo("bit", () => new THREE.BoxGeometry(0.35, 0.32, 0.02)), bitM) }));
  return k => { chest(dst, HB, b); const S = HB * 0.28, w = sm(seg(k, 0.12, 0.4)); c.front.color.copy(c0).lerp(grey, w); c.backM.color.copy(i0).lerp(grey, w * 0.6); c.r.position.copy(b); c.r.position.y -= HB * 0.04 * w; c.r.rotation.set(0.25 * w, Math.PI, 0.22 * w); size(c.r, k < 0.42 ? S * pop(k / 0.16) : 0);
    for (const { i, x } of bits) { const t = seg(k, 0.42, 0.98), cx = (i % 2 - 0.5) * 0.36, cy = (Math.floor(i / 3 * 1.5) - 1) * -0.33, y0 = b.y - HB * 0.04 + cy * S; x.position.set(b.x + cx * S * (1 + 5 * out(t)) + Math.sin(t * 7 + i * 1.9) * 0.09 * t, Math.max(0.03, y0 + (0.12 * Math.sin(Math.PI * Math.min(1, t * 2.4)) - y0 * t * t) * 1), b.z + Math.cos(t * 5 + i) * 0.07 * t); x.rotation.set(0.25 + t * (3 + i), Math.PI + t * 2, 0.22 + t * (i % 2 ? 4 : -4)); size(x, k >= 0.42 ? S * (1.35 - 0.35 * t) : 0); }
    fade(bitM, 1 - sm(seg(k, 0.88, 1))); };
}

export function installParty(hub) {
  const toks = hub.partyToks = new Set(), tmp = () => new THREE.Vector3();
  const alive = id => { const f = id && hub.figures.get(id); return f && !f.dead && f.F.obj.visible ? f : null; };
  const spot = f => { if (!f) return null; const o = f.F.obj, v = tmp(), h = f.F.height * o.scale.y; return { h, side: Math.sign(-f.home.x) || 1, pos: () => o.position, hand: () => { const n = f.F.hand && f.F.hand("r"); if (n) { n.getWorldPosition(v); if (Number.isFinite(v.x)) { v.z += h * 0.12; return v; } } return v.copy(o.position).add({ x: 0, y: h * 0.45, z: h * 0.3 }); } }; };
  /* 몸동작 하나: at ms 뒤에 시작, 끝나면 쉬는 자세로. 그새 다른 연출이 몸을 가져갔으면 손대지 않는다 */
  async function gesture(tok, f, w, sp, look) {
    if (!f || !w) return; const F = f.F; await hub.sleep(tok, (w.at || 0) / sp); if (tok.abort || f.dead) return;
    if (look) F.obj.rotation.y = Math.atan2(look.x - F.obj.position.x, look.z - F.obj.position.z);
    if (F.body) await libMove(F, "참격", { move: w.move, lead: w.lead / sp, speed: sp, result: "win", tween: (ms, fn) => hub.tween(tok, ms, fn) }); else { F.act(w.move.clip, { once: true, speed: 1.4 * sp, fadeMs: 80 }); await hub.sleep(tok, (w.lead + 250) / sp); }
    if (!f.dead && F.current === w.move.clip) F.act("Idle", { fadeMs: 140 });
  }
  /* f = 규칙 이벤트 {unit, kind, type, n, from}. busy = 지금 교환에 끼는 유닛 id(그 몸은 건드리지 않음) */
  hub.partyAct = async (f, { fast = false, skip = false, busy = [], onCue = null } = {}) => {
    const kind = partyKind(f); if (!kind || skip) return false;
    const self = kind === "entrust", b = self ? null : alive(f.unit), a = self ? alive(f.unit) : alive(f.from); if (self ? !a : !b) return false; if ((kind === "lend" || kind === "relay") && !a) return false;
    const P = PARTY[kind], sp = fast ? 3 : 1, tok = { abort: false, waits: new Set() }, g = new THREE.Group(), mats = []; toks.add(tok); g.name = "party-act";
    const A = spot(a), B = spot(b), step = partyArt(g, mats, kind, { A, B, type: f.type }); let k = 0;
    const done = () => { mats.forEach(m => m.dispose()); }, e = hub.fx.add(g, Infinity, () => step(k), done); (hub.debug.party = hub.debug.party || []).push(kind);
    if (!fast && (self || kind === "lend" || kind === "relay")) { const p = a.F.obj.position, q = b ? b.F.obj.position : p; hub.focus.x = (p.x + q.x) / 2; hub.focus.z = (p.z + q.z) / 2; hub.focus.target = self ? 0.45 : 0.12; hub.camwork.home(320); }   /* 건네는 둘이 함께 보이게 */
    const free = x => x && !busy.includes(x.unit.id) && (kind !== "claim" || x.F.obj.position.distanceTo(x.home) < 0.05), turned = [a, b].filter(free).map(x => [x, x.F.obj.rotation.y]), box = a && new THREE.Vector3(a.F.obj.position.x + A.side * 0.2, 0, a.F.obj.position.z + 1);
    if (onCue) for (const [at, n] of fast ? P.cues.slice(-1) : P.cues) hub.sleep(tok, at / sp).then(() => { if (!tok.abort) onCue(n); });   /* 빨리 감기는 마지막 소리 하나만 */
    try { await Promise.all([hub.tween(tok, P.ms / sp, x => { k = x; }), free(a) && gesture(tok, a, P.give, sp, self ? box : b && b.F.obj.position), free(b) && gesture(tok, b, P.take, sp, a && a.F.obj.position)]); }
    finally { toks.delete(tok); hub.fx.kill(e); for (const [x, ry] of turned) if (!x.dead) x.F.obj.rotation.y = ry; }
    return true;
  };
}
