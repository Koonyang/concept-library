/* 개념의 서고 — 중앙 홀 사서들의 몸짓과 물건(2026-12-30 작업장 2). life.js 가 자리(kind)마다 여기서 하나를 골라 부른다.
     chair 떠 있는 책 읽기(낱장이 저절로 넘어감) · 졸다가 화들짝 · 차 마시기      floor 책 읽기 · 종이새 접어 날리기
     shelf 책 불러내 훑고 꽂기 · 높은 책 뛰어서 꺼내기      warm 원고 구겨 불에 넣기 · 불 쬐기      desk 깃펜으로 쓰기
     talk 둘이 있으면 번갈아 말하고 끄덕이다 함께 웃기, 혼자면 기지개      train 전투 동작 연습      star 별자리 위에서 책 돌리기      sweep 빗자루질
   동작 하나 = async c => {}. c = { F, rand, R(a,b), alive(), pose([앞뒤,위,옆,숙임,비틀기,기울기,납작]), run(초, fn(k,초)), sleep(초), act(클립, 옵션), rest(), add(물건 이름, 색, 부모?), hideHand(), face(표정|null), poked(), spot, world, birds, surge(v), mate }
   물건은 전부 코드로 만든 로우폴리. 모양·재질은 한 번 만들어 같이 쓰고(투명도 대신 크기로 나타나고 사라짐), 동작이 끝나면 life.js 가 치운다 */
import * as THREE from "three";
import { glowMat } from "./legend.js";
import { libMove, pickMove } from "./moves.js";

const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x, sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, seg = (k, a, b) => cl((k - a) / (b - a)), PI = Math.PI;
const pop = x => { x = cl(x) - 1; return x <= -1 ? 0 : 1 + 2.4 * x * x * x + 1.4 * x * x; };
const G = {}, geo = (id, mk) => G[id] || (G[id] = (() => { const g = mk(); g.userData.keep = true; return g; })());
const MT = {}, solid = c => MT[c] || (MT[c] = new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.75, metalness: 0.05, emissive: new THREE.Color(c).multiplyScalar(0.16), side: THREE.DoubleSide }));
const glows = {}, glow = (c, o = 0.9) => glows[c + "|" + o] || (glows[c + "|" + o] = glowMat(c, o));
const PAPER = 0xf1e6c8, INK = 0x4a3a78, GOLD = 0xd9a441, WOOD = 0x7a5030, COVERS = [0x7468bc, 0xb86c56, 0x4f7f8c, 0xc79a4a, 0x5a4a94];
const box = (w, h, d) => geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
const mesh = (g, m, x = 0, y = 0, z = 0) => { const n = new THREE.Mesh(g, m); n.position.set(x, y, z); n.userData.noGhost = true; return n; };
const group = (...k) => { const g = new THREE.Group(); g.add(...k); return g; };
const tri = pts => new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pts.flat(), 3));
const flat = g => { g.computeVertexNormals(); return g; };

/* ---------- 물건 ---------- */
export const ITEMS = {
  /* 펼친 책: 두 쪽이 살짝 벌어지고 leaf 가 오른쪽에서 왼쪽으로 넘어간다. 앞면(글)이 -z = 읽는 사람 쪽 */
  open(c = INK) { const g = new THREE.Group(), half = s => { const h = group(mesh(box(0.2, 0.27, 0.025), solid(c), s * 0.1, 0, 0.018), mesh(box(0.185, 0.25, 0.022), solid(PAPER), s * 0.095, 0, -0.004)); for (const y of [0.07, 0.025, -0.02, -0.065]) h.add(mesh(box(0.13, 0.012, 0.004), solid(INK), s * 0.097, y, -0.017)); h.rotation.y = s * 0.32; return h; };
    const leaf = group(mesh(box(0.18, 0.24, 0.005), solid(PAPER), 0.092, 0, -0.022)); g.add(half(1), half(-1), leaf); g.userData.leaf = leaf; leaf.visible = false; return g; },
  book(c = COVERS[0]) { return group(mesh(box(0.2, 0.28, 0.075), solid(c)), mesh(box(0.185, 0.255, 0.055), solid(PAPER), 0.012, 0, 0), mesh(box(0.022, 0.05, 0.079), solid(GOLD), -0.09, 0.07, 0)); },
  stack() { const g = new THREE.Group(); COVERS.slice(0, 4).forEach((c, i) => { const b = ITEMS.book(c); b.rotation.set(PI / 2, 0, (i % 2 ? 0.14 : -0.1) + i * 0.05); b.position.y = i * 0.082; g.add(b); }); return g; },
  sheet() { return group(mesh(box(0.2, 0.26, 0.008), solid(PAPER)), ...[0.07, 0.02, -0.03].map(y => mesh(box(0.14, 0.013, 0.012), solid(INK), 0, y, 0))); },
  wad() { return group(mesh(geo("wad", () => new THREE.IcosahedronGeometry(0.075, 0)), solid(PAPER))); },
  cup() { return group(mesh(geo("cup", () => new THREE.CylinderGeometry(0.075, 0.055, 0.11, 10)), solid(0xf3ece0)), mesh(geo("tea", () => new THREE.CylinderGeometry(0.064, 0.064, 0.012, 10)), solid(0x9a5a2c), 0, 0.052, 0), mesh(geo("ear", () => new THREE.TorusGeometry(0.034, 0.012, 5, 10)), solid(0xf3ece0), 0.085, 0, 0), mesh(geo("rim", () => new THREE.TorusGeometry(0.075, 0.008, 4, 14).rotateX(PI / 2)), solid(GOLD), 0, 0.055, 0)); },
  quill() { return group(mesh(geo("quill", () => new THREE.ConeGeometry(0.045, 0.34, 4).scale(1, 1, 0.3).translate(0, 0.2, 0)), solid(0xe6ecff)), mesh(geo("nib", () => new THREE.ConeGeometry(0.014, 0.07, 5).rotateX(PI)), solid(GOLD))); },
  broom() { return group(mesh(geo("stick", () => new THREE.CylinderGeometry(0.02, 0.02, 0.85, 6)), solid(WOOD), 0, 0.62, 0), mesh(geo("band", () => new THREE.CylinderGeometry(0.05, 0.06, 0.06, 7)), solid(0xb8433f), 0, 0.22, 0), mesh(geo("straw", () => new THREE.CylinderGeometry(0.05, 0.15, 0.22, 7).scale(1, 1, 0.6)), solid(0xd8ae5c), 0, 0.1, 0)); },
  /* 말풍선: 둥근 종이 + 점 셋(점이 차례로 튄다) */
  say() { const g = group(mesh(geo("say", () => { const s = new THREE.Shape(); s.absellipse(0, 0, 0.17, 0.115, -PI * 0.36, PI * 1.5, false); s.lineTo(-0.02, -0.2); return new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: false, curveSegments: 16 }); }), solid(0xfff6e0))); g.userData.dots = [-0.075, 0, 0.075].map(x => { const d = mesh(geo("dot", () => new THREE.SphereGeometry(0.022, 8, 6)), solid(INK), x, 0, 0.035); g.add(d); return d; }); return g; },
  star(c = 0xffd98a) { return group(mesh(geo("star", () => new THREE.OctahedronGeometry(0.05, 0).scale(1, 1.7, 1)), glow(c))); },
  puff() { return group(mesh(geo("puff", () => new THREE.IcosahedronGeometry(0.06, 0)), glow(0xb9a6e8, 0.28))); },
  steam(c = 0xffffff, o = 0.22) { return group(mesh(geo("puff", () => new THREE.IcosahedronGeometry(0.06, 0)), glow(c, o))); },
  doze() { return group(mesh(geo("z", () => { const s = new THREE.Shape(); [[-0.5, 0.5], [0.5, 0.5], [0.5, 0.28], [-0.12, -0.28], [0.5, -0.28], [0.5, -0.5], [-0.5, -0.5], [-0.5, -0.28], [0.12, 0.28], [-0.5, 0.28]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }).scale(0.13, 0.13, 0.13); }), glow(0xcfc4ff, 0.95))); },
  /* 음표 · 색종이(승리 몸짓 gestures.js) */
  note(c = 0xffd98a) { const m = glow(c, 0.95); return group(mesh(geo("nhead", () => new THREE.SphereGeometry(0.045, 8, 6).scale(1.25, 0.9, 0.6)), m), mesh(box(0.014, 0.2, 0.014), m, 0.048, 0.1, 0), mesh(geo("nflag", () => new THREE.BoxGeometry(0.075, 0.03, 0.014).rotateZ(-0.5)), m, 0.08, 0.175, 0)); },
  conf(c = 0xe79aae) { return group(mesh(box(0.055, 0.075, 0.006), solid(c))); },
  /* 종이새: 몸·머리·꼬리 + 접힌 날개 둘. 앞 = +z */
  bird() { const m = solid(0xfffaf0), d = solid(0xe6dcff), wing = s => { const w = group(mesh(geo("wing" + s, () => flat(tri([[0, 0, 0.09], [0, 0, -0.09], [s * 0.26, 0.02, -0.05]]))), s > 0 ? m : d)); return w; }, L = wing(-1), R = wing(1);
    const g = group(mesh(geo("bbody", () => flat(tri([[0, 0.035, 0.02], [0, -0.05, 0.05], [0, 0, -0.13], [0, 0.035, 0.02], [0.03, 0, 0.03], [0, -0.05, 0.05], [0, 0.035, 0.02], [-0.03, 0, 0.03], [0, -0.05, 0.05]]))), m), mesh(geo("bhead", () => flat(tri([[0, 0.0, 0.05], [0.014, 0.1, 0.1], [-0.014, 0.1, 0.1], [0.014, 0.1, 0.1], [-0.014, 0.1, 0.1], [0, 0.07, 0.17]]))), d), mesh(geo("btail", () => flat(tri([[0, 0, -0.08], [0.02, 0.1, -0.2], [-0.02, 0.1, -0.2]]))), d), L, R); g.userData.wings = [L, R]; return g; }
};

/* 떠 있는 책을 n 쪽 읽는다. at = [옆, 높이, 앞] (몸 기준). 넘길 때 고개가 따라간다 */
async function readBook(c, at, pages, base = [0, 0, 0, 0.1, 0, 0, 0], color) {
  c.hideHand(); const b = c.add("open", color), leaf = b.userData.leaf; b.rotation.set(0.42, 0, 0);
  const put = (s, bob = 0) => { b.position.set(at[0], at[1] + bob - 0.12 * (1 - s), at[2]); b.scale.setScalar(Math.max(0.001, s)); };
  await c.run(0.5, (k, t) => { put(pop(k)); c.pose(base.map(v => v * sm(k))); });
  for (let i = 0; i < pages && c.alive() && !c.poked(); i++) {
    const wait = c.R(1.2, 2.4); await c.run(wait, (k, t) => { put(1, Math.sin(t * 1.9) * 0.012); const v = base.slice(); v[4] += 0.09 * Math.cos(PI * k); c.pose(v); });
    leaf.visible = true; await c.run(0.55, k => { put(1, 0.012 * Math.sin(PI * k)); leaf.rotation.y = 0.32 + (PI - 0.64) * sm(k); const v = base.slice(); v[4] -= 0.09 * Math.cos(PI * k); c.pose(v); }); leaf.visible = false;
  }
  await c.run(0.35, k => { put(1 - sm(k)); c.pose(base.map(v => v * (1 - sm(k)))); });
}
const steps = (c, n, s, fn) => (async () => { for (let i = 0; i < n && c.alive(); i++) await c.run(s, (k, t) => fn(k, i, t)); })();
const toss = (o, a, b, k, h) => { o.position.lerpVectors(a, b, k); o.position.y += Math.sin(PI * k) * h; };

export const ACTS = {
  chair: [
    ["read", 5, c => readBook(c, [0, 0.62, 0.42], 4)],
    ["doze", 2, async c => {
      c.hideHand(); const b = c.add("open"), Z = [0, 1, 2].map(() => c.add("doze")); b.rotation.set(0.42, 0, 0); Z.forEach(z => z.scale.setScalar(0.001));
      await c.run(0.5, k => { b.position.set(0, 0.62, 0.42); b.scale.setScalar(Math.max(0.001, pop(k))); });
      /* 꾸벅, 꾸벅, 푹 */
      for (const [d, s] of [[0.16, 1.4], [0.24, 1.6]]) await c.run(s, k => { const q = k < 0.7 ? sm(k / 0.7) : 1 - sm((k - 0.7) / 0.18); c.pose([0, 0, 0, d * q, 0, 0.05 * q, 0]); b.position.y = 0.62 - 0.08 * q; });
      c.face("Blink"); await c.run(0.8, k => { const q = sm(k); c.pose([0, -0.01 * q, 0, 0.3 * q, 0, 0.1 * q, 0.02 * q]); b.position.y = 0.62 - 0.2 * q; b.rotation.x = 0.42 + 0.9 * q; });
      const L = c.R(5, 8); let t0 = 0; await c.run(L, (k, t) => { t0 = t; const br = Math.sin(t * 1.7); c.pose([0, -0.01, 0, 0.3 + 0.03 * br, 0, 0.1, 0.02 + 0.012 * br]);
        Z.forEach((z, i) => { const q = (t / 2.6 + i / 3) % 1; z.position.set(0.18 + 0.22 * q + 0.04 * Math.sin(q * 7), 1.02 + 0.5 * q, 0.2); z.rotation.set(0, -c.F.obj.rotation.y, -0.15 + 0.25 * Math.sin(q * 5)); z.scale.setScalar(Math.max(0.001, (0.8 + 0.8 * q) * Math.sin(PI * Math.min(1, q * 1.05)) * Math.min(1, t / 1.2))); }); }, () => c.poked());
      Z.forEach(z => { z.visible = false; }); c.face(null);
      await c.run(0.45, k => { c.pose([0, 0.16 * Math.sin(PI * k), 0, 0.3 * (1 - sm(k * 3)) - 0.12 * Math.sin(PI * k), 0, 0.1 * (1 - k), -0.07 * Math.sin(PI * k)]); b.position.y = 0.42 + 0.55 * Math.sin(PI * 0.6 * k); b.rotation.x = 1.32 + 5 * k; });   /* 화들짝: 책이 튀어 오른다 */
      await c.run(0.7, k => { c.pose([0, 0, 0, 0, 0.28 * Math.sin(PI * 2 * k), 0, 0]); b.scale.setScalar(Math.max(0.001, 1 - sm(k * 2))); });   /* 두리번 */
    }],
    ["tea", 2, async c => {
      c.hideHand(); const u = c.add("cup"), S = [0, 1, 2].map(() => c.add("steam")), put = (s, up) => { u.position.set(0.05, 0.56 + 0.17 * up, 0.38 - 0.1 * up); u.rotation.x = -0.75 * up; u.scale.setScalar(Math.max(0.001, s)); };
      const vap = t => S.forEach((q, i) => { const k = (t / 2.2 + i / 3) % 1; q.position.set(u.position.x + 0.03 * Math.sin(k * 6 + i), u.position.y + 0.08 + 0.3 * k, u.position.z); q.scale.setScalar(Math.max(0.001, 0.9 * Math.sin(PI * k))); });
      let T = 0; await c.run(0.5, (k, t) => { put(pop(k), 0); vap(T + t); }); T += 0.5;
      for (let i = 0; i < 2 && c.alive(); i++) { const w = c.R(1.8, 2.8); await c.run(w, (k, t) => { put(1, 0); vap(T + t); }); T += w;
        await c.run(1.7, (k, t) => { const q = Math.min(sm(k / 0.3), 1 - sm((k - 0.72) / 0.28)); put(1, q); vap(T + t); c.pose([0, 0, 0, -0.14 * q, 0, 0, 0]); c.face(k > 0.3 && k < 0.9 ? "Blink" : null); }); T += 1.7; c.face("Happy"); await c.run(0.8, (k, t) => { vap(T + t); c.pose([0, 0.012 * Math.sin(PI * k), 0, 0, 0, 0.05 * Math.sin(PI * 2 * k), 0]); }); T += 0.8; c.face(null); }
      await c.run(0.3, k => { put(1 - sm(k), 0); S.forEach(q => q.scale.setScalar(0.001)); });
    }]
  ],
  floor: [
    ["read", 3, c => readBook(c, [0, 0.5, 0.45], 4, [0, 0, 0, 0.12, 0, 0, 0], 0x4f7f8c)],
    ["bird", 4, async c => {
      c.hideHand(); const p = c.add("sheet"); p.rotation.x = -0.9; await c.run(0.4, k => { p.position.set(0, 0.45, 0.42); p.scale.setScalar(Math.max(0.001, pop(k))); });
      for (const [ax, n] of [["x", 0], ["y", 1], ["x", 2]]) await c.run(0.6, k => { const q = sm(k), s = Math.pow(0.68, n); p.scale.set(ax === "y" ? s * (1 - 0.5 * q) : s, ax === "x" ? s * (1 - 0.5 * q) : s, 1); p.rotation[ax === "x" ? "z" : "y"] += 0.02; c.pose([0, 0, 0, 0.16 * Math.sin(PI * k), 0.06 * Math.sin(PI * 2 * k), 0, 0.015 * Math.sin(PI * k)]); });
      p.visible = false; const b = c.birds.make(c); if (!b) return; await c.run(0.5, k => { b.hold([0, 0.45 + 0.1 * sm(k), 0.42], pop(k)); });
      c.face("Happy"); await c.run(0.5, k => { b.hold([0, 0.55 + 0.25 * sm(k), 0.45], 1); c.pose([0, 0, 0, -0.16 * sm(k), 0, 0, -0.03 * sm(k)]); }); b.fly();
      await c.run(1.8, k => c.pose([0, 0, 0, -0.16 * (1 - sm((k - 0.6) / 0.4)), 0.2 * Math.sin(PI * k), 0, 0])); c.face(null);
    }]
  ],
  shelf: [
    ["fetch", 3, async c => {
      c.hideHand(); const col = COVERS[Math.floor(c.rand() * COVERS.length)], b = c.add("book", col), a = new THREE.Vector3(c.R(-0.35, 0.35), 1.75, 0.75), h = new THREE.Vector3(0, 0.66, 0.44); b.position.copy(a); b.scale.setScalar(0.001);
      c.act("Interact", { once: true, speed: 0.8 }); await c.run(1.1, k => { const q = sm(seg(k, 0.3, 1)); b.scale.setScalar(Math.max(0.001, pop(seg(k, 0.15, 0.4)))); toss(b, a, h, q, 0.12); b.position.z -= 0.25 * Math.sin(PI * q); b.rotation.set(0, PI * q, 0.4 * Math.sin(PI * q)); c.pose([0, 0.03 * Math.sin(PI * k), 0, -0.12 * (1 - q), 0, 0, 0]); });
      b.visible = false; c.rest(); await readBook(c, [0, 0.66, 0.44], 2, [0, 0, 0, 0.08, 0, 0, 0], col); if (!c.alive()) return;
      b.visible = true; await c.run(0.8, k => { const q = sm(k); toss(b, h, a, q, 0.1); b.rotation.set(0, PI * (1 - q), 0); b.scale.setScalar(Math.max(0.001, k < 0.85 ? 1 : 1 - (k - 0.85) / 0.15)); c.pose([0, 0, 0, -0.1 * Math.sin(PI * k), 0, 0, 0]); });
    }],
    ["hop", 2, async c => {   /* 높은 칸: 깡충, 깡충, 폴짝 — 셋째에 빠져나와 머리에 콩 */
      c.hideHand(); const b = c.add("book", COVERS[1]), a = new THREE.Vector3(0.05, 2.05, 0.78), top = new THREE.Vector3(0, 1.45, 0.05); b.position.copy(a);
      await steps(c, 3, 0.62, (k, i) => { const H = [0.16, 0.22, 0.42][i], j = seg(k, 0.25, 0.85), up = Math.sin(PI * j); c.pose([0.04 * up, H * up, 0, -0.18 * up, 0, 0, k < 0.25 ? 0.12 * Math.sin(PI * k / 0.25) : -0.05 * up + 0.1 * Math.sin(PI * seg(k, 0.85, 1))]); if (i === 2 && j > 0.5) b.position.z = a.z - 0.3 * seg(j, 0.5, 1); else b.rotation.z = 0.06 * i * Math.sin(k * 20) * (j > 0.4 ? 1 : 0); });
      const from = b.position.clone(); await c.run(0.42, k => { b.position.lerpVectors(from, top, k * k); b.rotation.set(1.6 * k, 0, 0.5 * k); });
      c.face("Hurt"); await c.run(0.9, k => { const q = Math.exp(-5 * k) * Math.cos(k * 18); c.pose([0, 0, 0, 0.1 * (1 - k), 0, 0.12 * q, 0.16 * Math.exp(-6 * k)]); const t = seg(k, 0, 0.55); b.position.set(0.32 * t, 1.45 + 0.35 * Math.sin(PI * t) - 1.4 * t * t, 0.05 + 0.4 * t); b.position.y = Math.max(0.06, b.position.y); b.rotation.set(1.6 + 3 * t, 0, 0.5 + 2 * t); }); c.face(null);
      c.act("PickUp", { once: true }); await c.run(0.9, k => { const q = sm(seg(k, 0.35, 0.9)); b.position.set(0.32 * (1 - q), 0.06 + 0.6 * q, 0.45); b.rotation.set(4.6 * (1 - q), 0, 2.5 * (1 - q)); }); b.visible = false; c.rest();
      await readBook(c, [0, 0.66, 0.44], 1, [0, 0, 0, 0.08, 0, 0, 0], COVERS[1]);
    }]
  ],
  warm: [
    ["feed", 3, async c => {
      c.hideHand(); const p = c.add("sheet"), w = c.add("wad"); w.visible = false; await c.run(0.4, k => { p.position.set(0, 0.68, 0.42); p.scale.setScalar(Math.max(0.001, pop(k))); });
      await c.run(1.3, k => { p.position.y = 0.68 + 0.01 * Math.sin(k * 9); c.pose([0, 0, 0, 0.1, 0.16 * Math.sin(PI * 4 * seg(k, 0.45, 1)), 0, 0]); });   /* 읽어 보고 고개를 젓는다 */
      await c.run(0.35, k => { p.scale.setScalar(Math.max(0.001, 1 - k)); p.rotation.z = 3 * k; }); p.visible = false; w.visible = true;
      const a = new THREE.Vector3(0.12, 0.72, 0.3), o = c.F.obj, m = c.mouth ? o.worldToLocal(new THREE.Vector3(c.mouth[0], c.mouth[1] + 0.5, c.mouth[2])) : new THREE.Vector3(0, 1.6, 2.2); c.act("Throw", { once: true, speed: 1.1 });
      let lit = false; await c.run(1.35, k => { const t = seg(k, 0.5, 1); w.scale.setScalar(1.6 * (k < 0.12 ? Math.max(0.001, pop(k / 0.12)) : 1 - 0.4 * t)); if (t > 0) toss(w, a, m, t, 0.75); else w.position.copy(a); w.rotation.set(t * 9, t * 7, 0); c.pose([0.06 * sm(t * 2), 0, 0, -0.14 * Math.sin(PI * seg(k, 0, 0.5)) + 0.16 * Math.sin(PI * t), 0, 0, 0]); });
      w.visible = false; c.rest(); c.pulse(); await c.run(0.9, k => c.pose([-0.1 * Math.sin(PI * k), 0, 0, -0.14 * Math.sin(PI * k), 0, 0, 0]));   /* 불길이 훅 올라 움찔 */
    }],
    ["bask", 3, async c => { c.face("Happy"); await c.run(c.R(3.5, 5), (k, t) => { const e = Math.min(1, k * 6, (1 - k) * 6); c.pose([0, 0.008 * Math.sin(t * 3) * e, 0, -0.05 * e, 0, 0.055 * Math.sin(t * 1.5) * e, 0.012 * Math.sin(t * 3) * e]); }); c.face(null); }]
  ],
  desk: [
    ["write", 1, async c => {
      c.hideHand(); const p = c.add("sheet"), q = c.add("quill"); p.rotation.x = -0.35; const n = 3 + Math.floor(c.rand() * 2);
      const at = (x, y) => q.position.set(-0.07 + 0.14 * x, 0.72 - 0.05 * y, 0.4); await c.run(0.45, k => { p.position.set(0, 0.66, 0.44); p.scale.setScalar(1.35 * Math.max(0.001, pop(k))); q.scale.setScalar(Math.max(0.001, pop(k))); at(0, 0); });
      for (let i = 0; i < n && c.alive(); i++) { await c.run(1.15, k => { at(k, i % 4); q.position.y += 0.008 * Math.sin(k * 60); q.rotation.set(0.2, 0, -0.35 + 0.12 * Math.sin(k * 38)); c.pose([0, 0, 0, 0.1, 0.07 - 0.14 * k, 0, 0]); }); await c.run(0.35, k => { at(1 - sm(k), i % 4 + k); q.position.y += 0.05 * Math.sin(PI * k); }); }
      await c.run(0.9, k => { q.position.y += 0.002; q.rotation.z = -0.35 + 6.28 * sm(k); c.pose([0, 0.05 * Math.sin(PI * seg(k, 0.5, 1)), 0, 0.1 * (1 - k), 0, 0, 0]); });   /* 다 썼다: 깃펜이 한 바퀴 */
      await c.run(0.3, k => { const s = Math.max(0.001, 1 - k); p.scale.setScalar(1.35 * s); q.scale.setScalar(s); });
    }]
  ],
  talk: [
    ["chat", 1, async c => {
      await c.sleep(0.2);   /* 같은 순간에 온 짝이 자리를 잡게 */
      const mate = c.mate(); if (!mate) { await c.run(1.9, k => { const q = Math.sin(PI * sm(k)); c.pose([0, 0.05 * q, 0, -0.16 * q, 0, 0.09 * Math.sin(PI * 2 * k), -0.07 * q]); c.face(k > 0.25 && k < 0.8 ? "Blink" : null); }); c.face(null); return; }
      const s = c.add("say"), D = s.userData.dots, me = c.first(mate) ? 0 : 1; s.position.set(0.1, 1.72, 0.05); s.scale.setScalar(0.001);
      /* 홀 시계 6.4초를 같이 본다: 0 내가 말함 · 1 상대가 말함 · 2 함께 웃음 · 3 숨 고르기 */
      await c.run(12.8, () => { const T = c.clock() % 6.4, turn = Math.floor(T / 1.9), k = (T - turn * 1.9) / 1.9, mine = turn < 2 && turn === me, laugh = turn === 2; s.rotation.y = -c.F.obj.rotation.y;
        const e = Math.min(1, k * 7, (1 - k) * 7); s.scale.setScalar(Math.max(0.001, mine ? pop(k * 5) * Math.min(1, (1 - k) * 8) : 0)); D.forEach((d, i) => { d.position.y = 0.028 * Math.max(0, Math.sin(k * 20 - i * 1.1)); });
        if (mine) c.pose([0.03 * e, 0.015 * Math.abs(Math.sin(k * 14)), 0, 0.05 * Math.sin(k * 14) * e, 0.12 * Math.sin(k * 7) * e, 0, 0]);
        else if (turn < 2) c.pose([0, 0, 0, 0.13 * Math.max(0, Math.sin(k * 13)) * e, 0, 0.05 * e, 0]);
        else if (laugh) c.pose([0, 0.035 * Math.abs(Math.sin(k * 17)) * e, 0, -0.1 * e, 0, 0.05 * Math.sin(k * 17) * e, 0.03 * Math.sin(k * 34) * e]); else c.pose([0, 0, 0, 0, 0, 0, 0]); c.face(laugh ? "Happy" : null); }, () => !c.mate());
      c.face(null);
    }]
  ],
  train: [
    ["drill", 1, async c => {
      for (let i = 0; i < 3 && c.alive() && !c.poked(); i++) { const L = ["참격", "타격", "관통"], kd = L[(i + Math.floor(c.rand() * 3)) % 3]; await c.move(kd); c.rest(); await c.sleep(c.R(0.7, 1.3)); }
      if (c.alive()) { c.face("Happy"); await c.act("Cheer", { once: true, speed: 1 }); c.face(null); c.rest(); }
    }]
  ],
  star: [
    ["orbit", 1, async c => {   /* 별자리 위에서 책 넷과 별을 몸 둘레로 돌린다: 커지며 돌다 → 하늘로 펼쳐 → 차곡차곡 내려온다 */
      c.hideHand(); const B = COVERS.slice(0, 4).map(x => c.add("book", x)), S = Array.from({ length: 6 }, () => c.add("star")), L = c.R(7, 10); c.act("Spellcast_Long", { speed: 0.55 });
      await c.run(L, (k, t) => { const on = sm(t / 0.9), off = 1 - sm((k - 0.88) / 0.12), burst = Math.sin(PI * seg(k, 0.6, 0.88)), sp = t * 1.5 + 5 * sm(seg(k, 0.45, 0.75));
        B.forEach((b, i) => { const a = sp + i * PI / 2, r = 0.62 * on * off + 0.3 * burst; b.position.set(Math.cos(a) * r, 0.75 + 0.14 * Math.sin(t * 2 + i * 1.6) + 0.75 * burst - 0.3 * (1 - off), Math.sin(a) * r); b.rotation.set(0.3 * Math.sin(t + i), -a, 0.25 + 4 * seg(k, 0.6, 0.88)); b.scale.setScalar(Math.max(0.001, on * off)); });
        S.forEach((s, i) => { const a = -sp * 0.8 + i * PI / 3; s.position.set(Math.cos(a) * (0.8 + 0.2 * burst), 0.12 + ((t * 0.35 + i / 6) % 1) * 1.6, Math.sin(a) * (0.8 + 0.2 * burst)); s.scale.setScalar(Math.max(0.001, on * off * Math.sin(PI * ((t * 0.35 + i / 6) % 1)))); });
        c.pose([0, (0.07 + 0.03 * Math.sin(t * 2)) * on * off + 0.16 * burst, 0, -0.1 * burst, 0, 0, 0]); }, () => c.poked());
      c.rest();
    }]
  ],
  sweep: [
    ["broom", 1, async c => {
      c.hideHand(); const b = c.add("broom"), P = Array.from({ length: 5 }, () => c.add("puff")); await c.run(0.35, k => { b.position.set(0.12, 0, 0.36); b.scale.setScalar(Math.max(0.001, pop(k))); });
      const n = 5 + Math.floor(c.rand() * 3); await steps(c, n, 0.95, (k, i) => { const d = i % 2 ? 1 : -1, w = d * Math.cos(PI * sm(seg(k, 0.1, 0.7))); b.position.set(0.12 + 0.24 * w, 0.02 + 0.05 * Math.sin(PI * seg(k, 0.7, 1)), 0.38); b.rotation.set(-0.3, 0, -0.42 * w); c.pose([0, 0, 0.05 * w, 0.1, 0.3 * w, 0, 0.02]);
        P.forEach((p, j) => { const t = seg(k, 0.25 + j * 0.05, 0.95); p.position.set(0.12 - d * (0.2 + (0.25 + j * 0.05) * t), 0.05 + 0.16 * Math.sin(PI * t * 0.8) + j * 0.015, 0.4 + 0.06 * (j - 2)); p.scale.setScalar(Math.max(0.001, 1.5 * Math.sin(PI * t))); }); });
      P.forEach(p => { p.visible = false; }); await c.run(1.0, k => { b.position.set(0.3, 0, 0.12); b.rotation.set(0, 0, 0.06); c.pose([0, 0, 0.04, -0.06 * Math.sin(PI * k), 0, 0.08 * sm(k * 3) * (1 - sm((k - 0.8) / 0.2)), 0]); });   /* 빗자루에 기대 한숨 */
      await c.run(0.3, k => b.scale.setScalar(Math.max(0.001, 1 - k)));
    }]
  ]
};
export function pickAct(kind, rand, last) { let L = ACTS[kind]; if (!L) return null; if (L.length > 1) L = L.filter(a => a[0] !== last); let r = rand() * L.reduce((s, a) => s + a[1], 0); for (const a of L) if ((r -= a[1]) <= 0) return a; return L[0]; }

/* 셰이더 미리 데우기(stage-play.js warmSet): 물건이 쓰는 재질 두 가지를 복사해 얹는다(함께 쓰는 재질은 건드리지 않게) */
export function warmItems(warm) { for (const m of [solid(PAPER), glow(0xffd98a)]) warm.add(new THREE.Mesh(box(0.2, 0.26, 0.008), m.clone())); }

/* 전투 동작 하나를 허공에(moves.js 그대로) */
export async function drill(F, kind, tween) { const m = pickMove(F, kind); await libMove(F, kind, { move: m, lead: 420, speed: 1, result: "win", tween }); }

/* ---------- 종이새: 접은 사람 손 → 화로를 돌아 → 다른 사서 머리 위에 앉아 쉬다 → 불 위로 올라가 빛이 된다 ---------- */
export function createBirds(root, { people, avoid, mouth, rand, pulse, max = 2 }) {
  let dead = false; const L = new Set(), v = new THREE.Vector3(), w = new THREE.Vector3();
  const C = mouth ? new THREE.Vector3(mouth[0], 2.7, mouth[2]) : new THREE.Vector3(0, 2.7, -4);
  const head = p => { const o = p.F.obj, b = p.F.body; return w.set(o.position.x, o.position.y + 1.44 * o.scale.y + (b ? b.position.y : 0) - (p.spot && p.spot.seat ? 0.12 : p.spot && p.spot.kind === "floor" ? 0.42 : 0), o.position.z); };
  const flap = (b, a) => { const [l, r] = b.o.userData.wings; l.rotation.z = -a; r.rotation.z = a; };
  const go = (b, phase) => { b.phase = phase; b.t = 0; b.from = b.o.position.clone(); };
  function make(c) { if (dead || L.size >= max) return null; const o = ITEMS.bird(), b = { o, t: 0, phase: "hold", from: null, who: null }; o.scale.setScalar(0.001); root.add(o); L.add(b);
    b.owner = c.person; return { hold(at, s) { o.position.copy(c.F.obj.localToWorld(v.set(...at))); o.rotation.set(0, c.F.obj.rotation.y, 0); o.scale.setScalar(Math.max(0.001, 1.7 * s)); flap(b, 1.1); }, fly() { const others = people().filter(p => p !== c.person && p.spot && !p.path && ![...L].some(x => x.who === p)); b.who = others.length ? others[Math.floor(rand() * others.length)] : null; b.a0 = Math.atan2(o.position.z - C.z, o.position.x - C.x); go(b, "loop"); } }; }
  const face = (b, to) => { w.subVectors(to, b.o.position); if (w.lengthSq() > 1e-7) { const y = Math.atan2(w.x, w.z), d = Math.atan2(Math.sin(y - b.o.rotation.y), Math.cos(y - b.o.rotation.y)); b.o.rotation.y += d * 0.25; b.o.rotation.z = Math.max(-0.5, Math.min(0.5, -d * 1.2)); b.o.rotation.x = -Math.max(-0.5, Math.min(0.5, w.y / Math.max(0.02, Math.hypot(w.x, w.z)) * 0.6)); } };
  function update(dt) {
    for (const b of [...L]) { b.t += dt; const t = b.t, o = b.o;
      if (b.phase === "hold") { if (t > 12) kill(b); continue; }
      if (b.phase === "loop") { const k = cl(t / 6), a = b.a0 + PI * 2 * sm(k), r = 3.1 + 0.5 * Math.sin(t * 1.1); v.set(C.x + Math.cos(a) * r, C.y + 0.35 * Math.sin(t * 1.7), C.z + Math.sin(a) * r * 0.85); v.lerpVectors(b.from, v, sm(t / 1.5)); face(b, v); o.position.copy(v); flap(b, 0.55 * Math.sin(t * 15) + 0.15); if (k >= 1) go(b, b.who && b.who.spot && !b.who.path ? "land" : "rise"); }
      else if (b.phase === "land") { const k = cl(t / 1.8); head(b.who); v.lerpVectors(b.from, w, sm(k)); v.y += 0.5 * Math.sin(PI * k); face(b, v); o.position.copy(v); flap(b, k < 0.92 ? 0.6 * Math.sin(t * 17) : 0.9); if (k >= 1) { go(b, "perch"); if (b.who.notice) b.who.notice(); } }
      else if (b.phase === "perch") { o.position.copy(head(b.who)); o.rotation.x = o.rotation.z = 0; o.rotation.y = b.who.F.obj.rotation.y + 0.5 * Math.sin(Math.floor(t * 0.9) * 2.1); flap(b, 0.35 + (t % 2.6 < 0.3 ? 0.5 * Math.sin(t * 40) : 0)); if (t > 9 || (b.who.path && t > 1)) go(b, "rise"); }
      else { const k = cl(t / 2.6); v.set(C.x, C.y + 0.4 * (1 - k), C.z); v.lerpVectors(b.from, v, sm(k)); v.y += 0.7 * Math.sin(PI * k); face(b, v); o.position.copy(v); flap(b, 0.6 * Math.sin(t * 16)); o.scale.setScalar(Math.max(0.001, 1.7 * (1 - sm((k - 0.85) / 0.15)))); if (k >= 1) { kill(b); pulse(); } } }
  }
  function kill(b) { root.remove(b.o); L.delete(b); }
  return { make, update, dispose() { dead = true; for (const b of [...L]) kill(b); }, list: L };
}
