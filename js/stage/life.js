/* 중앙 홀 일상(2026-12-10 큐 양): 첫 화면에서 가진 사서 전원이 홀 곳곳(의자·책장·화로·책상·바닥)에서 지낸다.
   세트(sets/hall.js)가 spots 를 준다: {id, kind, x, z, ry, y?, seat?, via?}. kind:
     chair 의자 · floor 바닥에 앉기 · shelf 책장 앞 · warm 화로 앞 · talk 마주 선 두 자리 · desk 책상 · train 동작 연습 · star 별자리 위 · sweep 빗자루질
     자리에서 무엇을 하는지(몸짓·물건)는 hall-acts.js 표. 꼬마 몸(F.body)이 없으면 옛 몸짓(클립)만.
   사서마다: 자리에서 8~18초 지내다 → (일어나) → 빈 자리로 걸어가(화로는 돌아감) → (앉아) 다시 지낸다. 한 번에 걷는 사람은 최대 2명.
   createLife({figs:[{F,id}], spots, avoid:{x,z,r}, rand, root, mouth, pulse, eye, want, wantAct}) → {update(dt), dispose(), info, poke(사서 id)}
     want·wantAct 화면 확인·테스트용: 처음 자리 id 들과 처음 동작 이름들
     root 물건을 붙일 곳 · mouth 화로 입구 [x,y,z] · pulse() 불길이 훅 · eye() 카메라 자리 · poke = 톡 건드림(폴짝 뛰며 웃고 이쪽을 봄, 졸고 있으면 깸)
   가끔 책 한 아름을 안고 걷는다. 도착하면 책은 저절로 책장으로 날아간다.
   의자(2026-12-10 큐 양: 뒤에서 뚫고 나와 앉고, 앉으면 몸이 의자에 파묻혔다): x,z 는 의자 앞 "선 자리", seat {x,z,y} 는 방석 위 자리.
   via 를 거쳐 앞에서 다가와 선 자리에 서고 → 의자를 등지게 돈 뒤 → 앉는 동작 동안 선 자리에서 방석 위로 살짝 뛰어 올라 미끄러진다(일어날 땐 거꾸로).
   F 는 characters.js 꼬마(act(name,{once}) → Promise, obj 위치·방향). 시간은 update(dt) 로만 흐른다(화면이 멈추면 같이 멈춤). */
import * as THREE from "three";
import { pickAct, ACTS, ITEMS, drill, createBirds } from "./hall-acts.js";
const WALK_SPEED = 0.95, TURN = 7, MAX_WALKERS = 2;
const ZERO = [0, 0, 0, 0, 0, 0, 0], CARRY = 0.34;
const SIT = { chair: ["Sit_Chair_Down", "Sit_Chair_Idle", "Sit_Chair_StandUp"], floor: ["Sit_Floor_Down", "Sit_Floor_Idle", "Sit_Floor_StandUp"] };

export function createLife({ figs, spots, avoid, rand = Math.random, first = [3, 14], root = null, mouth = null, pulse = () => {}, eye = () => null, want = null, wantAct = null }) {   /* first: 첫 이동까지 초 범위(테스트는 짧게) */
  let dead = false, clock = 0, walkers = 0;
  const waits = new Set();
  /* 시계(update 의 dt 로 흐름)로 기다리기 */
  const sleep = s => new Promise(res => { if (dead) return res(); waits.add({ at: clock + s, res }); });
  const taken = new Map();   /* spot.id → 사서 id(앉아 있거나 가는 중) */
  const info = { walking: 0, moves: 0, acts: {}, did: {}, carried: 0 };
  const R = (a, b) => a + rand() * (b - a);
  const L = figs.map(({ F, id }) => ({ F, id, spot: null, path: null, face: null, pose: ZERO, poke: -9, busy: null }));
  const ticks = new Set(), birds = root ? createBirds(root, { people: () => L, mouth, rand, pulse: () => pulse() }) : null;
  /* fn(k, 초) 를 매 프레임. stop() 이 참이면 거기서 끝(k=1 로 건너뛰지 않음) */
  const run = (secs, fn, stop) => new Promise(res => { if (dead) return res(); fn(0, 0); ticks.add({ t: 0, dur: Math.max(0.01, secs), fn, stop, res }); });
  const later = [];   /* 사람 손을 떠난 물건(책장으로 날아가는 책) */
  const seatedIdle = l => l.spot && SIT[l.spot.kind] ? SIT[l.spot.kind][1] : "Idle";
  /* 동작 하나(hall-acts.js). 끝나거나 멈추면 물건을 치우고 몸·표정·손 물건을 제자리로 */
  async function perform(l, a) {
    const F = l.F, own = [], hand = F.parts && F.parts.hand, t0 = clock; let hid = false; l.busy = a[0]; info.did[a[0]] = (info.did[a[0]] || 0) + 1;
    const c = { F, person: l, rand, R, spot: l.spot, birds, mouth, pulse, clock: () => clock, alive: () => !dead, poked: () => l.poke > t0, pose: v => { l.pose = v; }, run, sleep,
      act: (n, o) => dead ? Promise.resolve() : F.act(n, { fadeMs: 180, ...o }), rest: () => { if (!dead) F.act(seatedIdle(l), { fadeMs: 220 }); }, face: n => { if (F.face) F.face(n); },
      add: (n, col, par) => { const o = ITEMS[n](col); (par || F.obj).add(o); own.push(o); return o; }, hideHand: () => { if (hand && hand.visible) { hand.visible = false; hid = true; } },
      mate: () => { const m = L.find(x => x !== l && x.spot && x.spot.kind === l.spot.kind && !x.path && x.settled); return m || null; }, first: m => l.id < m.id,
      move: kind => { l.free = true; return drill(F, kind, (ms, fn) => run(ms / 1000, k => fn(k))).finally(() => { l.free = false; }); } };
    try { await a[2](c); } finally { for (const o of own) o.parent && o.parent.remove(o); if (hid) hand.visible = true; l.pose = ZERO; l.busy = null; if (F.face) F.face(null); }
  }

  function place(l, sp) { const q = sp.seat || sp; l.F.obj.position.set(q.x, q.y || 0, q.z); l.F.obj.rotation.y = sp.ry; }
  /* 앉기·일어나기 동안 선 자리 ↔ 방석 위로 옮기기(update 가 움직임). 클립 길이에 맞춘다 */
  const clipLen = (F, name) => (F.clipLen && F.clipLen(name)) || 0.8;
  function slide(l, a, b, dur) { l.slide = { a: { x: a.x, y: a.y || 0, z: a.z }, b: { x: b.x, y: b.y || 0, z: b.z }, t: 0, dur: Math.max(0.2, dur) }; }
  /* 화로 같은 둥근 장애물을 지나가면 둘레를 따라(화로 앞쪽·카메라 쪽으로) 돌아가는 점들을 끼운다.
     점 하나만 끼우면 화로 뒤 양옆 자리끼리(책장↔반대편 의자 등) 다니다 화로를 가로질렀다(2026-12-09) */
  function route(a, b) {
    if (!avoid) return [b];
    const dx = b.x - a.x, dz = b.z - a.z, len2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((avoid.x - a.x) * dx + (avoid.z - a.z) * dz) / len2));
    const cx = a.x + dx * t - avoid.x, cz = a.z + dz * t - avoid.z;
    if (cx * cx + cz * cz >= avoid.r * avoid.r) return [b];
    const R = avoid.r * 1.08, ang = p => Math.atan2(p.z - avoid.z, p.x - avoid.x), FRONT = Math.PI / 2;   /* +z 가 앞(카메라 쪽) */
    const norm = v => { while (v <= -Math.PI) v += 2 * Math.PI; while (v > Math.PI) v -= 2 * Math.PI; return v; };
    const a0 = ang(a); let sweep = norm(ang(b) - a0);
    const via = norm(FRONT - a0);   /* 앞쪽을 지나는 방향으로 돈다 */
    if (!(sweep > 0 ? via >= 0 && via <= sweep : via <= 0 && via >= sweep)) sweep = sweep > 0 ? sweep - 2 * Math.PI : sweep + 2 * Math.PI;
    const n = Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 6))), pts = [];
    for (let i = 0; i <= n; i++) { const th = a0 + sweep * i / n; pts.push({ x: avoid.x + Math.cos(th) * R, z: avoid.z + Math.sin(th) * R }); }
    return [...pts, b];
  }
  function walk(l, sp, from) {   /* 의자는 앞쪽 via 를 거쳐 들고 난다(의자를 가로지르지 않게) */
    const o = l.F.obj.position, a = from && from.via ? from.via : { x: o.x, z: o.z };
    l.path = [...(a === from?.via ? [a] : []), ...(sp.via ? [...route(a, sp.via), { x: sp.x, z: sp.z }] : route(a, sp))];
    l.F.act("Walking_A", { fadeMs: 200 });
    return new Promise(res => { l.arrive = res; });
  }
  async function enter(l, sp) {
    l.face = sp.ry;
    if (SIT[sp.kind]) {
      if (sp.seat) { l.F.act("Idle", { fadeMs: 150 }); await sleep(0.35); if (dead) return; slide(l, sp, sp.seat, clipLen(l.F, SIT[sp.kind][0]) * 0.8); }   /* 먼저 의자를 등지게 돈다 */
      await l.F.act(SIT[sp.kind][0], { once: true, fadeMs: 180 }); if (!dead) l.F.act(SIT[sp.kind][1], { fadeMs: 150 }); }
    else l.F.act("Idle", { fadeMs: 200 });
  }
  async function exit(l, sp) {
    if (!SIT[sp.kind]) return;
    if (sp.seat) slide(l, sp.seat, sp, clipLen(l.F, SIT[sp.kind][2]) * 0.8);
    await l.F.act(SIT[sp.kind][2], { once: true, fadeMs: 150 }); l.slide = null;
  }
  /* 자리에서 지내기: 앉은 자리는 가만히, 선 자리는 가끔 몸짓 */
  async function stay(l, sp, secs) {
    const end = clock + secs; if (secs < 1) return void (info.acts[sp.kind] = (info.acts[sp.kind] || 0) + 1); info.acts[sp.kind] = (info.acts[sp.kind] || 0) + 1;
    if (l.F.body && root && ACTS[sp.kind]) { l.settled = true;
      while (!dead && clock < end) { const w = l.want; l.want = null; const a = (w && ACTS[sp.kind].find(x => x[0] === w)) || pickAct(sp.kind, rand, l.last); l.last = a[0]; await perform(l, a); if (dead) return; await sleep(R(0.8, 2.2)); }
      l.settled = false; return; }
    while (!dead && clock < end) {
      if (sp.kind === "shelf") { await l.F.act(rand() < 0.6 ? "Interact" : "PickUp", { once: true, speed: 0.8, fadeMs: 200 }); if (dead) return; l.F.act("Idle", { fadeMs: 250 }); await sleep(R(1.2, 2.6)); }
      else if (sp.kind === "desk") { await l.F.act("Use_Item", { once: true, speed: 0.8, fadeMs: 200 }); if (dead) return; l.F.act("Idle", { fadeMs: 250 }); await sleep(R(1.5, 3)); }
      else if (sp.kind === "warm" && rand() < 0.35) { await l.F.act("Spellcast_Long", { once: true, speed: 0.7, fadeMs: 250 }); if (dead) return; l.F.act("Idle", { fadeMs: 300 }); await sleep(R(2, 4)); }
      else if (sp.kind === "talk" && rand() < 0.3) { await l.F.act("Cheer", { once: true, speed: 0.9, fadeMs: 200 }); if (dead) return; l.F.act("Idle", { fadeMs: 250 }); await sleep(R(2, 4)); }
      else await sleep(R(2.5, 4.5));
    }
  }
  /* 책 한 아름: 가슴 앞에 안고 걷다가, 도착하면 한 권씩 떠올라 가까운 책장으로 */
  function pickUp(l) { const o = ITEMS.stack(), hand = l.F.parts && l.F.parts.hand; l.F.obj.add(o); info.carried++; l.load = o; if (hand) hand.visible = false; run(0.4, k => o.scale.setScalar(Math.max(0.001, k))); return o; }
  function putBack(l, o, sp) {
    const hand = l.F.parts && l.F.parts.hand; if (hand) hand.visible = true; l.load = null; l.F.obj.updateMatrixWorld(true);
    const s = Math.sign(sp.x) || 1, B = o.children.slice(), to = new THREE.Vector3(s * R(3, 5.4), R(1.6, 2.9), -8.8); l.F.obj.remove(o);
    B.forEach((b, i) => { root.attach(b); b.position.copy(l.F.obj.localToWorld(new THREE.Vector3(0, 0.45 + i * 0.082, 0.36))); b.scale.setScalar(1); later.push(b); const from = b.position.clone(), r0 = b.rotation.clone();
      sleep((B.length - 1 - i) * 0.22).then(() => run(1.5, k => { const e = k * k * (3 - 2 * k); b.position.lerpVectors(from, to, e); b.position.y += 0.9 * Math.sin(Math.PI * e); b.rotation.set(r0.x + (0 - r0.x) * e, r0.y + 6.28 * e, r0.z * (1 - e)); b.scale.setScalar(Math.max(0.001, 1 - Math.max(0, k - 0.88) / 0.12)); })).then(() => { root.remove(b); const j = later.indexOf(b); if (j >= 0) later.splice(j, 1); }); });
  }
  async function live(l, first) {
    await stay(l, l.spot, first);
    while (!dead) {
      const free = spots.filter(s => !taken.has(s.id));
      if (!free.length || walkers >= MAX_WALKERS) { await stay(l, l.spot, R(3, 6)); continue; }
      const next = free[Math.floor(rand() * free.length)], from = l.spot;
      taken.set(next.id, l.id); walkers++; info.walking = walkers;
      await exit(l, from); if (dead) return;
      taken.delete(from.id);
      const load = l.F.body && root && rand() < CARRY ? pickUp(l) : null;
      await walk(l, next, from); if (load && !dead) putBack(l, load, next); walkers--; info.walking = walkers; info.moves++; if (dead) return;
      l.spot = next; await enter(l, next); if (dead) return;
      await stay(l, next, R(8, 18));
    }
  }
  /* 처음: 자리를 하나씩 나눠 주고 이미 그 일을 하는 중으로(걸어 들어오지 않음). 첫 이동은 서로 엇갈리게 */
  const order = want ? spots.slice().sort((a, b) => (want.indexOf(b.id) >= 0) - (want.indexOf(a.id) >= 0) || want.indexOf(a.id) - want.indexOf(b.id)) : spots.slice().sort(() => rand() - 0.5);
  L.forEach((l, i) => { const sp = order[i]; if (!sp) { l.F.obj.visible = false; return; }
    l.spot = sp; taken.set(sp.id, l.id); place(l, sp); l.face = sp.ry;
    l.F.act(SIT[sp.kind] ? SIT[sp.kind][1] : "Idle", { fadeMs: 0 });
    if (wantAct && wantAct[i]) l.want = wantAct[i]; live(l, R(first[0], first[1])); });

  /* 몸 = 하는 동작의 자세 + 톡 건드렸을 때의 폴짝 */
  function bodyOf(l) {
    const v = l.pose, b = l.F.body, t = clock - l.poke, on = t < 0.75, j = on ? Math.sin(Math.PI * Math.min(1, t / 0.42)) * (t < 0.42 ? 1 : 0) : 0, land = on && t >= 0.42 ? Math.sin(Math.PI * (t - 0.42) / 0.33) : 0, q = v[6] - 0.08 * j + 0.1 * land;
    b.position.set(v[2], v[1] + 0.26 * j, v[0]); b.rotation.set(v[3], v[4], v[5]); b.scale.set(1 + q * 0.4, 1 - q, 1 + q * 0.4);
    if (l.smile && t > 1.1) { l.smile = false; if (l.F.face) l.F.face(null); if (!l.path && l.spot) l.face = l.spot.ry; }
  }
  function poke(id) {
    const l = L.find(x => x.id === id); if (!l || dead || !l.F.body || clock - l.poke < 0.5) return false; l.poke = clock; l.smile = true; info.pokes = (info.pokes || 0) + 1;
    const e = eye(); if (e && !l.path && !l.slide && l.spot && !SIT[l.spot.kind]) l.face = Math.atan2(e.x - l.F.obj.position.x, e.z - l.F.obj.position.z);
    if (l.F.face) l.F.face("Happy");
    if (root) for (let i = 0; i < 6; i++) { const s = ITEMS.star(), a = i / 6 * Math.PI * 2; l.F.obj.add(s); run(0.8, k => { const r = 0.25 + 0.5 * (1 - (1 - k) * (1 - k)); s.position.set(Math.cos(a) * r, 1.0 + Math.sin(a) * r * 0.9 + 0.1 * k, 0.15); s.scale.setScalar(Math.max(0.001, 1.3 * Math.sin(Math.PI * Math.min(1, k * 1.05)))); }).then(() => l.F.obj.remove(s)); }
    return true;
  }
  function update(dt) {
    if (dead) return; clock += dt;
    for (const w of [...waits]) if (clock >= w.at) { waits.delete(w); w.res(); }
    for (const q of [...ticks]) { q.t += dt; if (q.stop && q.stop()) { ticks.delete(q); q.res(); continue; } const k = Math.min(1, q.t / q.dur); q.fn(k, q.t); if (k >= 1) { ticks.delete(q); q.res(); } }
    if (birds) birds.update(dt);
    for (const l of L) {
      const o = l.F.obj; if (l.F.body && !l.free) bodyOf(l);
      if (l.load) { l.load.position.set(0, 0.42 + 0.018 * Math.abs(Math.sin(clock * 6.5)), 0.36); l.load.rotation.z = 0.05 * Math.sin(clock * 6.5); }
      if (l.slide) { const S = l.slide; S.t = Math.min(S.dur, S.t + dt); const k = S.t / S.dur, e = k * k * (3 - 2 * k), hop = Math.sin(Math.PI * k) * 0.08;
        o.position.set(S.a.x + (S.b.x - S.a.x) * e, S.a.y + (S.b.y - S.a.y) * e + hop, S.a.z + (S.b.z - S.a.z) * e); if (k >= 1) l.slide = null; }
      if (l.path && l.path.length) {
        const tgt = l.path[0], dx = tgt.x - o.position.x, dz = tgt.z - o.position.z, d = Math.hypot(dx, dz), step = WALK_SPEED * dt;
        l.face = Math.atan2(dx, dz);
        if (d <= step) { o.position.x = tgt.x; o.position.z = tgt.z; o.position.y = tgt.y || 0; l.path.shift(); if (!l.path.length) { l.path = null; const r = l.arrive; l.arrive = null; r && r(); } }
        else { o.position.x += dx / d * step; o.position.z += dz / d * step; o.position.y = 0; }
      }
      if (l.face != null) { let a = l.face - o.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); o.rotation.y += a * Math.min(1, dt * TURN); }
    }
  }
  function dispose() { dead = true; for (const q of ticks) q.res(); ticks.clear(); if (birds) birds.dispose(); for (const b of later.splice(0)) root.remove(b); for (const w of waits) w.res(); waits.clear(); for (const l of L) if (l.arrive) { const r = l.arrive; l.arrive = null; r(); } }
  return { update, dispose, info, people: L, birds, poke };
}
