/* 개념의 서고 — 전투·도서관에 선 사서들의 몸짓(2026-12-31 작업장 3). 규칙과 무관한 그림.
     VICTORY  이긴 순간 사서마다 다른 승리 몸짓(머리 모양 = 사람). 이긴 자리에서 이쪽을 보고 바로 시작, 1.4초 안에 읽히고 그대로 머문다.
     IDLE     기다리는 동안(문제를 풀고 책장을 놓는 동안) 몇 초마다 한 사람씩 하는 잔몸짓. 체력이 적으면 숨을 고른다.
   동작 하나 = async c => {}. c = { F, rand, R(a,b), run(초, fn(k,초)), pose([앞뒤,위,옆,숙임,비틀기,기울기,납작]), add(물건, 색), act(클립,옵션), face(표정|null), hideHand(), on() }
   교환이 시작되거나(hub.play) 동작이 바뀌면(맞음·움직임) 바로 멈추고 물건·표정·자세를 치운다. 시간은 무대 시계로만 흐른다.
   installGestures(hub) → hub.victory() · hub.gestStop(버틸 초) · hub.gestPlay(유닛 id, 이름) */
import * as THREE from "three";
import { MONSTERS } from "./monsters.js";
import { ITEMS } from "./hall-acts.js";

const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x, sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, seg = (k, a, b) => cl((k - a) / (b - a)), PI = Math.PI, S = Math.sin;
const pop = x => { x = cl(x) - 1; return x <= -1 ? 0 : 1 + 2.4 * x * x * x + 1.4 * x * x; };
const size = (o, s) => o.scale.setScalar(Math.max(0.001, s)), Z = [0, 0, 0, 0, 0, 0, 0];
const HOLD = 30;   /* 마지막 자세로 머무는 시간(그 전에 화면이 넘어간다) */
/* 몸 둘레에 물건 n 개를 늘어놓는 각 */
const around = (n, i, off = 0) => off + i / n * PI * 2;
const many = (c, n, name, cols) => Array.from({ length: n }, (_, i) => c.add(name, cols && cols[i % cols.length]));
const hop = (k, h) => { const j = seg(k, 0.2, 0.8), up = S(PI * j); return { y: h * up, q: k < 0.2 ? 0.13 * S(PI * k / 0.2) : k > 0.8 ? 0.12 * S(PI * seg(k, 0.8, 1)) : -0.06 * up }; };
/* 층 무대는 홀보다 밝아 빛나는 것이 하얗게 탄다: 짙은 색으로 */
const GOLD = [0xd8801c], NOTES = [0xd98a1e, 0x2f9c86, 0xc8506e, 0x7a5ad0], STEAM = [0x4a4e58];
const COLORS = [0xe79aae, 0xffd98a, 0x8fc7c0, 0xb9a6e8, 0xf3ece0];

export const VICTORY = {
  /* 펼친 책을 눈앞에서 탁 덮고 고개를 끄덕 */
  async kyu(c) {
    c.hideHand(); const b = c.add("open"), G = many(c, 5, "star", GOLD), [r, l] = b.children; G.forEach(s => size(s, 0));
    await c.run(0.35, k => { size(b, pop(k) * 1.15); b.position.set(0, 0.62 + 0.12 * sm(k), 0.45); b.rotation.set(0.35, 0, 0); c.pose([0, 0, 0, 0.1 * sm(k), 0, 0, 0]); });
    await c.run(0.16, k => { const q = k * k; r.rotation.y = 0.32 + 1.2 * q; l.rotation.y = -r.rotation.y; });
    await c.run(0.5, k => { const e = 1 - (1 - k) * (1 - k); G.forEach((s, i) => { const a = around(5, i, 0.3); s.position.set(Math.cos(a) * 0.34 * e, 0.74 + S(a) * 0.3 * e, 0.5); size(s, 1.1 * S(PI * cl(k * 1.05))); }); c.pose([0, 0, 0, 0.1 - 0.02 * k, 0, 0, 0.05 * S(PI * k)]); });
    c.face("Happy"); await c.run(0.4, k => c.pose([0, 0, 0, 0.1 + 0.14 * S(PI * k), 0, 0, 0]));
    await c.run(HOLD, (k, t) => { const q = sm(t / 0.45); b.position.set(0.06 * q, 0.74 - 0.3 * q + 0.01 * S(t * 2), 0.45 - 0.06 * q); b.rotation.set(0.35 * (1 - q), 0.9 * q, 0.12 * q); c.pose([0, 0, 0, 0.1 * (1 - sm(t / 0.4)), 0, 0.03 * S(t * 1.3), 0]); });
  },
  /* 치맛자락 인사: 낱장이 둘레에 내려앉는다 */
  async lib2(c) {
    const P = many(c, 7, "sheet"); const fall = t => P.forEach((p, i) => { const q = cl((t - i * 0.07) / 1.5), a = around(7, i, 0.5) + 0.6 * q, r = 0.45 + 0.28 * q; p.position.set(Math.cos(a) * r + 0.07 * S(q * 9 + i), 0.04 + 1.5 * (1 - q) * (1 - 0.25 * S(q * 7)), S(a) * r); p.rotation.set(-PI / 2 * sm(q) + 0.7 * S(q * 8 + i) * (1 - q), a, 0.5 * S(q * 6 + i) * (1 - q)); size(p, 0.8 * sm(q * 8)); });
    await c.run(0.3, (k, t) => { fall(t); c.pose([0, 0.05 * S(PI * k), 0, -0.06 * S(PI * k), 0.25 * sm(k), 0, 0]); });
    c.face("Blink"); await c.run(0.75, (k, t) => { fall(0.3 + t); const q = sm(k * 2) * (1 - sm((k - 0.72) / 0.28)); c.pose([-0.06 * q, -0.02 * q, 0, 0.34 * q, 0.25 * (1 - sm(k)), 0.1 * q, 0.1 * q]); });
    c.face("Happy"); await c.run(HOLD, (k, t) => { fall(1.05 + t); c.pose([0, 0, 0, 0, 0.05 * S(t * 1.1), 0.03 * S(t * 1.1), 0]); });
  },
  /* 책장 다섯 장을 부채처럼 펼쳤다가 한 번에 접어 갈무리 */
  async lib3(c) {
    c.hideHand(); const P = many(c, 5, "sheet"); const fan = (o, s, y = 0) => P.forEach((p, i) => { const a = (i - 2) * 0.36 * o; p.position.set(0.02 + S(a) * 0.24, 0.6 + Math.cos(a) * 0.24 + y, 0.45 + i * 0.012); p.rotation.set(0, 0, -a); size(p, s); });
    await c.run(0.25, k => { fan(0, pop(k)); c.pose([0, 0, 0, 0.08 * k, 0.3 * k, 0, 0]); });
    await c.run(0.3, k => { fan(pop(k), 1); c.pose([0.05 * k, 0, 0, 0.08 - 0.12 * k, 0.3 - 0.5 * pop(k), 0, 0]); }); c.face("Happy");
    await c.run(HOLD, (k, t) => { fan(1 + 0.05 * S(t * 2.2), 1, 0.012 * S(t * 2.2)); c.pose([0.05, 0, 0, -0.04, -0.2 + 0.05 * S(t * 1.1), 0.03 * S(t * 1.1), 0]); });
  },
  /* 폴짝, 폴짝 한 바퀴 */
  async pony(c) {
    c.act("Cheer", { fadeMs: 120 }); c.face("Happy");
    await c.run(0.42, k => { const h = hop(k, 0.2); c.pose([0, h.y, 0, 0, 0, 0, h.q]); });
    await c.run(0.6, k => { const h = hop(k, 0.42); c.pose([0, h.y, 0, 0, PI * 2 * sm(seg(k, 0.15, 0.85)), 0, h.q]); });
    await c.run(HOLD, (k, t) => { const h = hop((t / 0.9) % 1, 0.07); c.pose([0, h.y, 0, 0, 0, 0.04 * S(t * 3.5), h.q * 0.5]); });
  },
  /* 등을 돌렸다가 어깨 너머로 돌아본다 */
  async wolf(c) {
    const D = many(c, 4, "puff"); await c.run(0.4, k => { const q = sm(k); c.pose([0, 0, 0, 0.05 * q, 2.35 * q, 0, 0.04 * S(PI * k)]); D.forEach((d, i) => { const a = around(4, i, 0.4) + 2 * q; d.position.set(Math.cos(a) * (0.25 + 0.3 * q), 0.06 + 0.08 * q, S(a) * (0.25 + 0.3 * q)); size(d, 1.7 * S(PI * cl(k * 1.02))); }); });
    await c.run(0.35, () => {}); await c.run(0.4, k => { const q = sm(k); c.pose([0, 0, 0, 0.05 - 0.12 * q, 2.35 - 1.6 * q, 0.06 * q, 0]); });
    await c.run(HOLD, (k, t) => c.pose([0, 0.006 * S(t * 2), 0, -0.07, 0.75 + 0.03 * S(t), 0.06, 0]));
  },
  /* 별을 휘감고 두 바퀴 → 양손 번쩍 */
  async twin(c) {
    const G = many(c, 9, "star", GOLD); c.face("Happy");
    await c.run(0.75, k => { const q = sm(k); c.pose([0, 0.12 * S(PI * k), 0, 0, PI * 4 * q, 0, -0.05 * S(PI * k)]); G.forEach((s, i) => { const u = cl(k * 1.5 - i * 0.055), a = PI * 4 * sm(u) + i * 0.1; s.position.set(Math.cos(a) * 0.55, 0.1 + 1.25 * u, S(a) * 0.55); size(s, S(PI * cl(u * 1.02)) * 1.2); }); });
    c.act("Cheer", { fadeMs: 90 }); await c.run(0.45, k => { const e = 1 - (1 - k) * (1 - k); G.forEach((s, i) => { const a = around(9, i); s.position.set(Math.cos(a) * 0.75 * e, 1.05 + S(a) * 0.6 * e, 0.1); size(s, 1.3 * S(PI * cl(k * 1.02))); }); c.pose([0, 0.1 * S(PI * k), 0, 0, 0, 0, 0]); });
    await c.run(HOLD, (k, t) => c.pose([0, 0.02 * Math.abs(S(t * 3.4)), 0, 0, 0.12 * S(t * 1.7), 0, 0]));
  },
  /* 고개를 숙였다 들면 안경알이 한 번 번쩍 */
  async slick(c) {
    const s = c.add("star", 0xe8b45a), t2 = c.add("star", 0xe8b45a); size(s, 0); size(t2, 0); c.face("Blink");
    await c.run(0.45, k => c.pose([0, 0, 0, 0.24 * sm(k), 0.12 * sm(k), 0, 0])); await c.run(0.22, () => {}); c.face(null);
    await c.run(0.3, k => c.pose([0, 0, 0, 0.24 - 0.32 * pop(k), 0.12 - 0.24 * sm(k), 0, 0]));
    await c.run(0.5, k => { for (const [g, r] of [[s, 0], [t2, PI / 2]]) { g.position.set(0.17, 0.98, 0.5); g.rotation.z = r + 0.5 * k; size(g, 2.2 * S(PI * cl(k * 1.02))); } });
    await c.run(HOLD, (k, t) => c.pose([0, 0, 0, -0.08, -0.12 + 0.04 * S(t), 0, 0]));
  },
  /* 깃펜으로 허공에 한 획 → 획이 별이 되어 흩어진다 */
  async hime(c) {
    c.hideHand(); const q = c.add("quill"), G = many(c, 10, "star", GOLD), at = u => [-0.42 + 0.84 * u, 0.5 + 0.16 * S(PI * 1.5 * u), 0.5]; G.forEach(s => size(s, 0));
    await c.run(0.22, k => { q.position.set(...at(0)); size(q, pop(k) * 1.2); q.rotation.z = -0.4; });
    await c.run(0.6, k => { const u = sm(k); q.position.set(...at(u)); q.rotation.z = -0.4 + 0.5 * u; G.forEach((s, i) => { const v = cl((u - i / 10) * 6); s.position.set(...at(i / 10 + 0.03)); size(s, 0.75 * v); }); c.pose([0, 0, 0.03 * (u - 0.5), 0, 0.22 - 0.44 * u, 0, 0]); });
    c.face("Happy"); await c.run(0.6, k => { G.forEach((s, i) => { const p = at(i / 10 + 0.03); s.position.set(p[0] * (1 + 0.5 * k), p[1] + (0.25 + 0.05 * (i % 3)) * k, p[2]); size(s, 0.75 * (1 - sm(k)) + 0.3 * S(PI * k)); }); q.rotation.z = 0.1 + PI * 2 * sm(k); c.pose([0, 0, 0.015, 0.2 * S(PI * k), -0.22 * (1 - sm(k)), 0, 0.04 * S(PI * k)]); });
    await c.run(HOLD, (k, t) => { q.position.y = at(1)[1] + 0.02 * S(t * 2); c.pose([0, 0, 0, 0, 0.05 * S(t), 0.03 * S(t), 0]); });
  },
  /* 음악에 맞춰 까딱까딱, 음표가 떠오른다 */
  async curly(c) {
    c.face("Happy"); const N = many(c, 4, "note", NOTES);
    await c.run(HOLD, (k, t) => { const e = sm(t / 0.2), b = t * PI * 2 / 0.56, up = Math.abs(S(b / 2)); c.pose([0, 0.07 * up * e, 0.06 * S(b / 2) * e, 0.06 * S(b) * e, 0.22 * S(b / 4) * e, 0.13 * S(b / 2) * e, (0.06 - 0.09 * up) * e]);
      N.forEach((n, i) => { const q = (t / 1.5 + i / 4) % 1, s = i % 2 ? 1 : -1; n.position.set(s * (0.42 + 0.1 * S(q * 8)), 0.85 + 0.75 * q, 0.15); n.rotation.z = 0.3 * S(q * 8 + i); size(n, 1.1 * S(PI * q) * cl(t * 4)); }); });
  },
  /* 찻잔을 들어 건배하고 한 모금 */
  async bun(c) {
    c.hideHand(); const u = c.add("cup"), V = many(c, 3, "steam", STEAM); const vap = t => V.forEach((q, i) => { const k = (t / 1.8 + i / 3) % 1; q.position.set(u.position.x + 0.03 * S(k * 6 + i), u.position.y + 0.08 + 0.28 * k, u.position.z); size(q, 0.9 * S(PI * k)); }); let T = 0;
    await c.run(0.3, (k, t) => { u.position.set(0.08, 0.58, 0.42); size(u, pop(k) * 1.15); vap(t); }); T = 0.3; c.face("Happy");
    await c.run(0.5, (k, t) => { const q = S(PI * k); u.position.set(0.08 + 0.12 * q, 0.58 + 0.36 * q, 0.42 + 0.08 * q); vap(T + t); c.pose([0, 0.05 * q, 0, -0.1 * q, -0.1 * q, 0.06 * q, -0.03 * q]); }); T += 0.5;
    c.face("Blink"); await c.run(0.75, (k, t) => { const q = Math.min(sm(k / 0.3), 1 - sm((k - 0.72) / 0.28)); u.position.set(0.05, 0.58 + 0.15 * q, 0.42 - 0.12 * q); u.rotation.x = -0.75 * q; vap(T + t); c.pose([0, 0, 0, -0.14 * q, 0, 0, 0]); }); T += 0.75;
    c.face("Happy"); await c.run(HOLD, (k, t) => { vap(T + t); u.position.y = 0.58 + 0.01 * S(t * 2); c.pose([0, 0, 0, 0, 0, 0.045 * S(t * 1.6), 0]); });
  },
  /* 품에서 종이새 셋을 날려 보낸다 */
  async braid(c) {
    c.hideHand(); const B = many(c, 3, "bird"); const flap = (b, a) => { const [l, r] = b.userData.wings; l.rotation.z = -a; r.rotation.z = a; };
    await c.run(0.32, k => { B.forEach((b, i) => { b.position.set((i - 1) * 0.12, 0.52 + 0.03 * i, 0.42); size(b, 1.3 * pop(k)); flap(b, 1.1); }); c.pose([0, 0, 0, 0.16 * sm(k), 0, 0, 0.06 * sm(k)]); });
    c.face("Happy"); c.act("Cheer", { fadeMs: 120 });
    await c.run(1.7, (k, t) => { B.forEach((b, i) => { const u = cl((k - i * 0.07) / 0.86), a = (i - 1) * 0.8 + u * 5, r = 0.15 + 0.75 * S(PI * 0.7 * u); b.position.set(S(a) * r + (i - 1) * 0.12 * (1 - u), 0.55 + 1.75 * sm(u), 0.42 * (1 - u) + Math.cos(a) * r * 0.7 * u); b.rotation.set(-0.35, a + PI / 2, 0.3); flap(b, 0.6 * S(t * 17 + i)); size(b, 1.3 * (1 - sm((u - 0.8) / 0.2))); }); c.pose([0, 0.04 * S(PI * cl(k * 3)), 0, 0.16 * (1 - sm(k * 5)) - 0.12 * sm(k * 4) * (1 - sm((k - 0.7) / 0.3)), 0, 0, 0.06 * (1 - sm(k * 6))]); });
    await c.run(HOLD, (k, t) => c.pose([0, 0, 0, 0, 0.05 * S(t), 0.03 * S(t), 0]));
  },
  /* 색종이를 한 줌 쥐어 머리 위로 흩뿌린다 */
  async wave(c) {
    c.face("Happy"); const P = many(c, 14, "conf", COLORS), V = P.map((_, i) => ({ a: around(14, i, 0.2), r: 0.35 + 0.5 * ((i * 0.618) % 1), h: 0.2 + 0.32 * ((i * 0.37) % 1), s: 5 + i % 4 })); c.act("Cheer", { fadeMs: 100 });
    await c.run(0.25, k => { P.forEach(p => size(p, 0)); c.pose([0, 0, 0, 0.08 * sm(k), 0, 0, 0.12 * sm(k)]); });
    const fall = t => P.forEach((p, i) => { const v = V[i], u = cl(t / 1.7), up = 1.25 + v.h * S(PI * cl(u * 1.6)) * (u < 0.625 ? 1 : 0) - 1.22 * sm((u - 0.3) / 0.7); p.position.set(Math.cos(v.a) * v.r * (1 - (1 - u) * (1 - u)) + 0.05 * S(t * v.s), Math.max(0.02, up), S(v.a) * v.r * u + 0.1); p.rotation.set(u < 1 ? t * v.s : PI / 2, t * 2 * (1 - u) + i, u < 1 ? t * 3 : 0); size(p, 1.35 * sm(t * 9)); });
    await c.run(1.7, (k, t) => { fall(t); const j = S(PI * cl(k * 4)); c.pose([0, 0.16 * j, 0, 0.08 * (1 - sm(k * 8)), 0, 0.05 * S(t * 3), 0.12 * (1 - sm(k * 8)) - 0.05 * j]); });
    await c.run(HOLD, (k, t) => c.pose([0, 0, 0, 0, 0, 0.05 * S(1.7 * 3 + t * 2) * Math.max(0.4, 1 - t), 0]));
  }
};

/* 잔몸짓: 작고 짧게(글자·주사위 표시가 몸 둘레에 있으니 크게 뛰지 않는다) */
export const IDLE = {
  look: async c => { const s = c.rand() < 0.5 ? 1 : -1; await c.run(2.2, k => { const q = sm(k / 0.2) * (1 - sm((k - 0.8) / 0.2)); c.pose([0, 0, 0, 0.02 * q, s * 0.42 * q * (k < 0.5 ? 1 : 1 - 1.5 * sm((k - 0.5) / 0.15)), 0, 0]); }); },
  stretch: async c => { await c.run(1.8, k => { const q = S(PI * sm(k)); c.pose([0, 0.02 * q, 0, -0.13 * q, 0, 0.06 * S(PI * 2 * k), -0.07 * q]); c.face(k > 0.25 && k < 0.75 ? "Blink" : null); }); },
  sway: async c => { await c.run(2.8, k => { const e = Math.min(1, k * 5, (1 - k) * 5), a = S(PI * 4 * k); c.pose([0, 0.01 * Math.abs(a) * e, 0.035 * a * e, 0, 0.05 * a * e, 0.05 * a * e, 0]); }); },
  lean: async c => { await c.run(2.4, k => { const q = sm(k / 0.22) * (1 - sm((k - 0.78) / 0.22)); c.pose([0.09 * q, 0, 0, 0.14 * q, 0.1 * S(PI * 3 * k) * q, 0, 0.03 * q]); }); },   /* 상대 쪽을 기웃 */
  toes: async c => { for (let i = 0; i < 2; i++) await c.run(0.5, k => { const h = hop(k, 0.06); c.pose([0, h.y, 0, 0, 0, 0, h.q * 0.5]); }); },
  nod: async c => { await c.run(1.6, k => { const e = Math.min(1, k * 6, (1 - k) * 6); c.pose([0, 0, 0, 0.07 * (1 - Math.cos(PI * 4 * k)) * e, 0, 0, 0]); }); },
  think: async c => { await c.run(2.6, k => { const q = sm(k / 0.18) * (1 - sm((k - 0.82) / 0.18)); c.pose([0, 0, 0, 0.05 * q, 0.12 * q, 0.13 * q, 0]); c.face(k > 0.35 && k < 0.42 || k > 0.6 && k < 0.66 ? "Blink" : null); }); },
  /* 사람마다 하나씩 더 */
  read: async c => { c.hideHand(); const b = c.add("open"), f = b.userData.leaf; b.rotation.x = 0.42; const put = s => { b.position.set(0, 0.62 - 0.1 * (1 - s), 0.42); size(b, 0.9 * s); };
    await c.run(0.4, k => { put(pop(k)); c.pose([0, 0, 0, 0.1 * sm(k), 0, 0, 0]); });
    for (let i = 0; i < 2; i++) { await c.run(0.9, (k, t) => { b.position.y = 0.62 + 0.01 * S(t * 3); c.pose([0, 0, 0, 0.1, 0.07 * Math.cos(PI * k), 0, 0]); }); f.visible = true; await c.run(0.45, k => { f.rotation.y = 0.32 + (PI - 0.64) * sm(k); c.pose([0, 0, 0, 0.1, -0.07 * Math.cos(PI * k), 0, 0]); }); f.visible = false; }
    await c.run(0.3, k => { put(1 - sm(k)); c.pose([0, 0, 0, 0.1 * (1 - k), 0, 0, 0]); }); },
  cards: async c => { c.hideHand(); const P = many(c, 3, "sheet"); await c.run(2.2, k => { const o = pop(k * 5) * (1 - sm((k - 0.85) / 0.15)), w = 1 + 0.25 * S(PI * 4 * k); P.forEach((p, i) => { const a = (i - 1) * 0.34 * o * w; p.position.set(S(a) * 0.2, 0.56 + Math.cos(a) * 0.16, 0.42 + i * 0.012); p.rotation.z = -a; size(p, 0.75 * o); }); c.pose([0, 0, 0, 0.09 * o, 0.05 * S(PI * 3 * k), 0, 0]); }); },
  glint: async c => { const s = c.add("star", 0xe8b45a); size(s, 0); await c.run(0.5, k => c.pose([0, 0, 0, 0.13 * sm(k), 0, 0, 0])); await c.run(0.7, k => { c.pose([0, 0, 0, 0.13 * (1 - sm(k * 2)), 0, 0, 0]); s.position.set(0.16, 0.98, 0.5); s.rotation.z = k; size(s, 1.3 * S(PI * seg(k, 0.3, 1))); }); },
  hum: async c => { const N = many(c, 2, "note", NOTES); await c.run(2.8, (k, t) => { const e = Math.min(1, k * 6, (1 - k) * 6), b = t * PI * 2 / 0.7; c.pose([0, 0.015 * Math.abs(S(b / 2)) * e, 0, 0.03 * S(b) * e, 0, 0.06 * S(b / 2) * e, 0]); N.forEach((n, i) => { const q = cl((t - i * 0.7) / 1.7); n.position.set(0.36 + 0.06 * S(q * 7), 0.95 + 0.4 * q, 0.15); n.rotation.z = 0.25 * S(q * 7); size(n, 0.75 * S(PI * q)); }); }); },
  sip: async c => { c.hideHand(); const u = c.add("cup"); await c.run(2.4, k => { const on = pop(k * 6) * (1 - sm((k - 0.9) / 0.1)), q = sm(seg(k, 0.25, 0.4)) * (1 - sm(seg(k, 0.65, 0.8))); u.position.set(0.05, 0.56 + 0.17 * q, 0.4 - 0.1 * q); u.rotation.x = -0.75 * q; size(u, on); c.pose([0, 0, 0, -0.12 * q, 0, 0, 0]); c.face(q > 0.5 ? "Blink" : null); }); },
  bird: async c => { c.hideHand(); const b = c.add("bird"), [l, r] = b.userData.wings; await c.run(2.8, (k, t) => { const u = sm(seg(k, 0.15, 0.85)), a = u * PI * 2 - 0.2, on = pop(k * 6) * (1 - sm((k - 0.88) / 0.12)); b.position.set(S(a) * 0.5 * S(PI * u), 0.6 + 0.62 * S(PI * u), 0.42 - 0.8 * (S(PI * u) ** 2) * (u > 0.25 && u < 0.75 ? 0.6 : 0.3)); b.rotation.set(-0.2, a + PI / 2, 0.2); const f = 0.6 * S(t * 16); l.rotation.z = -f; r.rotation.z = f; size(b, 1.1 * on); c.pose([0, 0, 0, -0.1 * S(PI * u), 0.2 * S(a), 0, 0]); }); },
  spin: async c => { await c.run(0.8, k => { const h = hop(k, 0.08); c.pose([0, h.y, 0, 0, PI * 2 * sm(seg(k, 0.12, 0.88)), 0, h.q * 0.6]); }); },
  /* 체력이 3분의 1 아래: 몸을 숙이고 어깨로 숨 */
  tired: async c => { await c.run(3.4, (k, t) => { const e = sm(k / 0.12) * (1 - sm((k - 0.86) / 0.14)), b = S(t * 6.2); c.pose([0.02 * e, 0, 0, (0.2 + 0.035 * b) * e, 0, 0.03 * e, (0.03 + 0.028 * b) * e]); c.face(k > 0.1 && k < 0.8 ? "Hurt" : null); }); }
};
/* 적 잔몸짓: 몸 전체(F.rig)를 기울이고 누르고 띄운다(클립은 Idle 그대로). pose 의 앞뒤·위·옆은 키 1.4 기준이라 큰 적은 크게 움직인다.
   같은 c 를 받지만 물건은 안 든다. 종류는 js/stage/monsters.js 의 kind, 사람 모델은 human */
const inout = (k, a = 0.2) => sm(k / a) * (1 - sm((k - 1 + a) / a));
export const FOE = {
  wobble: async c => { await c.run(1.7, k => { const e = 1 - k, a = S(PI * 7 * k); c.pose([0, 0, 0.02 * a * e, 0, 0, 0.06 * a * e, 0.2 * S(PI * 5 * k) * e]); }); },   /* 출렁 */
  bounce: async c => { for (let i = 0; i < 3; i++) await c.run(0.52, k => { const h = hop(k, 0.13 + 0.07 * i); c.pose([0, h.y, 0, 0, 0, 0, h.q * 1.5]); }); },
  drift: async c => { await c.run(3.2, k => { const e = inout(k, 0.2), a = PI * 2 * k; c.pose([0.07 * S(a) * e, 0.17 * e + 0.03 * S(a * 2) * e, 0.12 * S(a) * e, 0.1 * Math.cos(a) * e, 0.28 * S(a) * e, 0.1 * S(a) * e, -0.05 * e]); }); },   /* 떠올라 맴돈다 */
  shudder: async c => { await c.run(1.3, k => { const e = inout(k, 0.22), a = S(k * 1.3 * 62); c.pose([0, 0, 0.012 * a * e, 0.05 * e, 0.09 * a * e, 0.05 * a * e, 0.04 * e]); }); },   /* 물 털듯 부르르 */
  prowl: async c => { await c.run(2.3, k => { const e = inout(k, 0.25); c.pose([0.06 * e + 0.03 * S(PI * 4 * k) * e, 0, 0.05 * S(PI * 3 * k) * e, 0.13 * e, 0.16 * S(PI * 2 * k) * e, 0, 0.1 * e]); }); },   /* 몸을 낮추고 노린다 */
  reboot: async c => { await c.run(0.75, k => c.pose([0, 0, 0, 0.22 * sm(k), 0, 0.05 * sm(k), 0.05 * sm(k)])); await c.run(0.55, () => {}); await c.run(0.7, k => { const e = 1 - k, j = S(k * 48) * e; c.pose([0, 0, 0, 0.22 - 0.22 * pop(k * 1.6), 0.05 * j, 0.05 * (1 - pop(k * 1.6)) + 0.04 * j, 0.05 * e - 0.05 * S(PI * cl(k * 2))]); }); },   /* 푹 꺼졌다 덜컥 켜진다 */
  scan: async c => { const at = [0, 0.4, 0.4, -0.4, -0.4, 0]; for (let i = 1; i < at.length; i++) await c.run(i % 2 ? 0.2 : 0.45, k => c.pose([0, 0, 0, 0, at[i - 1] + (at[i] - at[i - 1]) * pop(k * 1.4), 0, 0])); },   /* 뚝뚝 끊어 훑어본다 */
  stagger: async c => { await c.run(2.6, k => { const e = inout(k, 0.15), a = S(PI * 3 * k); c.pose([0.03 * S(PI * 5 * k) * e, 0, 0.07 * a * e, 0.07 * e, 0.12 * a * e, 0.15 * a * e, 0]); }); },   /* 비틀 */
  rock: async c => { await c.run(1.9, k => { const e = (1 - k) * (1 - k), a = S(PI * 6 * k); c.pose([0, 0.055 * Math.abs(a) * e, 0.05 * a * e, 0, 0, 0.2 * a * e, 0]); }); },   /* 물건: 뒤뚱뒤뚱 */
  hopTurn: async c => { await c.run(0.75, k => { const h = hop(k, 0.16); c.pose([0, h.y, 0, 0, PI * 2 * sm(seg(k, 0.15, 0.85)), 0, h.q]); }); },
  puff: async c => { await c.run(2.0, k => { const u = sm(k / 0.45) * (1 - sm((k - 0.62) / 0.12)), d = S(PI * seg(k, 0.62, 1)); c.pose([0.05 * d, 0, 0, -0.12 * u + 0.12 * d, 0, 0, -0.12 * u + 0.09 * d]); }); },   /* 부풀렸다 훅 */
  stomp: async c => { for (let i = 0; i < 2; i++) await c.run(0.6, k => { const s = i ? 1 : -1, u = S(PI * cl(k / 0.55)), d = S(PI * seg(k, 0.55, 1)); c.pose([0, 0.07 * u, 0.03 * s * u, 0, 0, 0.12 * s * u, 0.09 * d]); }); },
  yank: async c => { await c.run(0.22, k => c.pose([0, 0.2 * pop(k), 0, 0, 0, 0.1 * sm(k), -0.09 * sm(k)])); await c.run(1.6, k => { const e = (1 - k) * (1 - k); c.pose([0.04 * S(k * 14) * e, 0.2 * (1 - sm(k * 2.6)), 0, 0.12 * S(PI * k), 0.35 * S(k * 11) * e, 0.1 * Math.cos(k * 13) * e, 0.07 * S(PI * cl(k * 2.6 - 0.8)) - 0.09 * (1 - sm(k * 2.6))]); }); },   /* 줄이 홱 당겨졌다 축 늘어진다 */
  laugh: async c => { await c.run(1.8, k => { const e = inout(k, 0.15); c.pose([0, 0.025 * Math.abs(S(PI * 9 * k)) * e, 0, (-0.13 + 0.03 * S(PI * 18 * k)) * e, 0, 0, 0.035 * S(PI * 18 * k) * e]); }); },
  taunt: async c => { const s = c.rand() < 0.5 ? 1 : -1; await c.run(2.0, k => { const e = inout(k, 0.2); c.pose([0.1 * e, 0, 0, 0.14 * e, 0.1 * s * e, 0.09 * s * S(PI * 4 * k) * e, 0]); }); },
  glance: async c => { const s = c.rand() < 0.5 ? 1 : -1; await c.run(2.2, k => { const q = inout(k, 0.18); c.pose([0, 0, 0, 0, s * 0.38 * q * (k < 0.5 ? 1 : 1 - 1.6 * sm((k - 0.5) / 0.14)), 0, 0]); }); },
  loom: async c => { await c.run(3.0, k => { const e = S(PI * k); c.pose([0.09 * e, 0.01 * e, 0, 0.11 * e, 0, 0.02 * S(PI * 2 * k), -0.07 * e]); }); }   /* 우두머리: 서서히 부풀어 내려다본다 */
};
const FOES = { slime: ["wobble", "bounce", "puff"], ghost: ["drift", "shudder", "glance"], animal: ["shudder", "prowl", "glance"], robot: ["reboot", "scan", "shudder"], undead: ["stagger", "shudder", "laugh"], object: ["rock", "hopTurn", "wobble"], monster: ["puff", "stomp", "prowl"], puppet: ["yank", "stagger", "scan"], boss: ["loom"], human: ["taunt", "glance", "laugh"] };
export const foesOf = f => { const m = f.look && f.look.monster; return FOES[m && MONSTERS[m] ? MONSTERS[m].kind : "human"] || FOES.monster; };
/* 구경꾼: 옆에서 묵직한 한 방이 터지면 맞은 편은 움찔, 때린 편 사서는 작게 폴짝 */
const WATCH = {
  flinch: async c => { c.face("Hurt"); await c.run(0.62, k => { const q = pop(k * 5) * (1 - sm((k - 0.35) / 0.65)); c.pose([-0.1 * q, 0, 0, -0.17 * q, 0, 0.03 * S(k * 50) * (1 - k), 0.05 * q]); }); },
  yay: async c => { c.face("Happy"); await c.run(0.26, k => c.pose([0, 0, 0, 0.05 * S(PI * k), 0, 0, 0.05 * S(PI * k)])); await c.run(0.5, k => { const h = hop(k, 0.12); c.pose([0, h.y, 0, -0.06 * S(PI * k), 0, 0, h.q * 0.8]); }); }
};
/* 답을 낸 순간(0.7~1.1초, 막지 않음): 맞히면 기뻐하고 틀리면 풀이 죽는다. 우두머리는 반대로 */
export const ANSWER = {
  yes: { idea: async c => { const s = c.add("star", 0xe8b45a); c.face("Happy"); await c.run(0.95, k => { const h = hop(cl(k * 1.7), 0.1); c.pose([0, h.y, 0, -0.07 * S(PI * cl(k * 1.7)), 0, 0, h.q]); s.position.set(0.44, 0.75 + 0.3 * pop(k * 2.2), 0.25); s.rotation.z = 0.5 * S(k * 9) * (1 - k); size(s, 1.5 * pop(k * 3) * (1 - sm((k - 0.72) / 0.28))); }); },
    fist: async c => { c.face("Happy"); await c.run(0.18, k => c.pose([0, 0, 0, 0.12 * sm(k), 0.14 * sm(k), 0, 0.07 * sm(k)])); await c.run(0.62, k => { const e = 1 - sm(k), u = S(PI * cl(k * 1.6)); c.pose([0, 0.05 * u, 0, 0.12 * e - 0.1 * u, 0.14 * e - 0.16 * u, 0.05 * u, 0.07 * e - 0.05 * u]); }); },
    clap: async c => { c.face("Happy"); await c.run(0.9, k => { const e = inout(k, 0.15), a = Math.abs(S(PI * 4 * k)); c.pose([0, 0.035 * a * e, 0, 0.04 * e, 0, 0.07 * S(PI * 4 * k) * e, (0.03 - 0.05 * a) * e]); }); } },
  no: { droop: async c => { c.face("Hurt"); await c.run(1.1, k => { const q = sm(k / 0.22) * (1 - sm((k - 0.72) / 0.28)); c.pose([0.02 * q, 0, 0, 0.24 * q, 0, 0, 0.09 * q]); }); },
    shake: async c => { c.face("Hurt"); await c.run(0.95, k => { const e = inout(k, 0.2); c.pose([0, 0, 0, 0.09 * e, 0.24 * S(PI * 5 * k) * e, 0, 0.03 * e]); }); },
    sigh: async c => { c.face("Blink"); await c.run(1.1, k => { const u = S(PI * cl(k / 0.4)), d = S(PI * seg(k, 0.4, 1)); c.pose([0, 0, 0, -0.07 * u + 0.15 * d, 0, 0, -0.05 * u + 0.08 * d]); }); } }
};
const COMMON = ["look", "stretch", "sway", "lean", "toes", "nod", "think"];
const OWN = { kyu: "read", lib2: "sway", lib3: "cards", pony: "toes", wolf: "look", twin: "spin", slick: "glint", hime: "read", curly: "hum", bun: "sip", braid: "bird", wave: "spin" };
const personOf = f => String((f.look && f.look.hair) || "Hair_kyu").replace("Hair_", "");
export const victoryOf = f => VICTORY[personOf(f)] ? personOf(f) : "kyu";

export function installGestures(hub, { rand = Math.random } = {}) {
  const runs = new Map(); let next = 5, last = null, lastName = ""; hub.debug.gest = { n: 0, wins: 0, now: [] };
  const say = () => { hub.debug.gest.now = [...runs.values()].map(r => r.name); };
  function stop(id) {
    const r = runs.get(id); if (!r) return; runs.delete(id); r.dead = true; const F = r.f.F, b = r.body, B = r.base;
    for (const o of r.own) o.removeFromParent(); if (r.hand) r.hand.visible = true; if (F.face) F.face(null);
    if (F._libMove === r.lm) { b.position.copy(B.p); b.rotation.copy(B.r); b.scale.copy(B.s); }   /* 전투 동작이 이미 몸을 잡았으면 그쪽이 이어 간다 */
    for (const t of r.ticks) t.res(); r.ticks.length = 0; say();
  }
  function start(f, name, fn, win) {
    const id = f.unit.id, F = f.F, body = F.body || (f.side === "enemy" ? F.rig : null); if (!body) return false; stop(id); const B = { p: body.position.clone(), r: body.rotation.clone(), s: body.scale.clone() }, z = (F.height || 1.4) / 1.4;
    const r = { f, name, win, body, base: B, own: [], ticks: [], hand: null, lm: F._libMove, clip: F.current, dead: false }, hand = F.parts && F.parts.hand; runs.set(id, r); hub.debug.gest.n++; say();
    const c = { F, rand, R: (a, b) => a + rand() * (b - a), on: () => !r.dead,
      run: (secs, tick) => r.dead ? Promise.resolve() : new Promise(res => { tick(0, 0); r.ticks.push({ t: 0, dur: secs, fn: tick, res }); }),
      pose: v => { if (r.dead) return; const b = body, q = v[6]; b.position.set(B.p.x + v[2] * z, B.p.y + v[1] * z, B.p.z + v[0] * z); b.rotation.set(B.r.x + v[3], B.r.y + v[4], B.r.z + v[5]); b.scale.set(B.s.x * (1 + q * 0.4), B.s.y * (1 - q), B.s.z * (1 + q * 0.4)); },
      add: (n, col) => { const o = ITEMS[n](col); size(o, 0); if (!r.dead) { F.obj.add(o); r.own.push(o); } return o; },
      act: (n, o) => { if (r.dead) return; r.clip = n; F.act(n, o); }, face: n => { if (!r.dead && F.face) F.face(n); }, hideHand: () => { if (!r.dead && hand && hand.visible) { hand.visible = false; r.hand = hand; } } };
    fn(c).catch(e => console.warn("[stage] 몸짓", name, e)).finally(() => { if (runs.get(id) === r) stop(id); });
    return true;
  }
  const free = f => !f.dead && !runs.has(f.unit.id) && (f.F.body || f.side === "enemy" && f.F.rig) && !(hub.debug.enter && hub.debug.enter.live) && f.F.obj.visible && f.F.current === "Idle" && !f.stars && !f.F._libPose && !((f.frozenUntil || 0) > performance.now());
  /* hold: 이 초 동안은 새 잔몸짓을 시작하지 않는다 */
  let pend = 0; hub.gestStop = (hold = 3) => { pend++; for (const id of [...runs.keys()]) stop(id); next = Math.max(next, hold); };
  hub.gestPlay = (id, name) => { const f = hub.figures.get(id), fn = f && f.side === "ally" && (ANSWER.yes[name] || ANSWER.no[name]) || (f && f.side === "enemy" ? FOE[name] || WATCH[name] : IDLE[name] || VICTORY[name] || WATCH[name]); return !!(f && fn && start(f, name, fn, !!VICTORY[name])); };
  /* 이긴 순간: 서 있는 자리에서 이쪽을 보고 저마다. 같은 막에 두 번 불러도 한 번 */
  hub.victory = () => {
    const L = [...hub.figures.values()].filter(f => f.side === "ally" && !f.dead && f.F.obj.visible); let n = 0;
    for (const f of L) { if (runs.get(f.unit.id)?.win) continue; if (!f.F.body) { f.F.act("Cheer"); continue; } const v = victoryOf(f); f.F.act("Idle", { fadeMs: 120 }); f.turnTo = Math.sign(f.homeRy || 1) * 0.3; if (start(f, v, VICTORY[v], true)) n++; }
    if (n) hub.debug.gest.wins++; return n;
  };
  /* 묵직한 한 방: 싸우는 둘(ids)을 뺀 나머지가 반응한다 */
  hub.watch = (hitF, ids) => { let n = 0; for (const f of hub.figures.values()) { if (ids.includes(f.unit.id) || !free(f)) continue; const nm = f.side === hitF.side ? "flinch" : f.side === "ally" ? "yay" : null; if (nm && start(f, nm, WATCH[nm], false)) n++; } hub.debug.gest.watch = (hub.debug.gest.watch || 0) + n; return n; };
  /* 답: 산 사서 모두(저마다 다른 몸짓, 조금씩 엇갈려)와 우두머리. 교환이 시작되면 비킨다 */
  hub.react = (right, after = 0) => {   /* after: 사서들만 이만큼(ms) 뒤에(오답은 머리에 책이 떨어진 다음) */
    hub.gestStop(2.5 + after / 1000); const P = Object.values(ANSWER[right ? "yes" : "no"]), nm = Object.keys(ANSWER[right ? "yes" : "no"]), o = Math.floor(rand() * P.length); let n = 0;
    for (const f of hub.figures.values()) { if (!free(f)) continue;
      if (f.side === "ally") { const i = (o + n) % P.length, late = n * 0.09, go = () => start(f, nm[i], async c => { if (late) await c.run(late, () => {}); await P[i](c); }, false); if (after) { n++; const my = pend; setTimeout(() => { if (my === pend && hub.figures.get(f.unit.id) === f && free(f)) go(); }, after); } else if (go()) n++; }
      else if (f.unit.leader) start(f, right ? "flinch" : "laugh", right ? WATCH.flinch : FOE.laugh, false); }
    hub.debug.gest.reacts = (hub.debug.gest.reacts || 0) + 1; return n;
  };
  /* 도서관에서 옷을 갈아입고: 그 사서의 승리 몸짓을 한 번 하고 다시 선다 */
  hub.showOff = (id, delay = 0) => { const f = hub.figures.get(id); if (!f || !f.F.body) return false; const v = victoryOf(f); setTimeout(() => { if (hub.figures.get(id) !== f || !start(f, v, VICTORY[v], false)) return; const r = runs.get(id); r.until = 2.6; }, delay); return true; };
  hub.tickers.add(dt0 => {
    const dt = dt0 * hub.time.scale;
    for (const [id, r] of [...runs]) {
      const { f } = r, F = f.F; if (hub.figures.get(id) !== f || f.dead || F.current !== r.clip || F._libMove !== r.lm || (!r.win && f.stars)) { stop(id); continue; }
      if (r.win && f.turnTo != null) { const o = F.obj.rotation, d = Math.atan2(Math.sin(f.turnTo - o.y), Math.cos(f.turnTo - o.y)); o.y += d * Math.min(1, dt * 12); }
      if (r.until && (r.until -= dt) <= 0) { stop(id); F.act("Idle", { fadeMs: 220 }); continue; }
      for (const t of r.ticks.slice()) { t.t += dt; const k = Math.min(1, t.t / t.dur); t.fn(k, t.t); if (k >= 1) { r.ticks.splice(r.ticks.indexOf(t), 1); t.res(); } }
    }
    if (hub.life || hub.burnTok || hub.debug.still || hub.busyPlay && hub.busyPlay()) { next = Math.max(next, 2.5); return; }
    if ((next -= dt) > 0 || runs.size) return;
    const L = [...hub.figures.values()].filter(free); next = L.length > 1 ? 2 + rand() * 3 : 5 + rand() * 5; if (!L.length) return;
    const pool = L.length > 1 ? L.filter(f => f.unit.id !== last) : L, f = pool[Math.floor(rand() * pool.length)], u = f.unit; last = u.id;
    if (f.side === "enemy") { const P = foesOf(f); let nm = u.leader && rand() < 0.4 ? "loom" : P[Math.floor(rand() * P.length)]; if (nm === lastName) nm = P[0]; lastName = nm; start(f, nm, FOE[nm], false); return; }
    let name = u.maxHp && u.hp / u.maxHp < 0.34 && rand() < 0.6 ? "tired" : rand() < 0.35 ? OWN[personOf(f)] || "look" : COMMON[Math.floor(rand() * COMMON.length)]; if (name === lastName) name = "look"; lastName = name;
    start(f, name, IDLE[name], false);
  });
}
