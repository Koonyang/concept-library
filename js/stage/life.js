/* 중앙 홀 일상(2026-12-10 큐 양): 첫 화면에서 가진 사서 전원이 홀 곳곳(의자·책장·화로·책상·바닥)에서 지낸다.
   세트(sets/hall.js)가 spots 를 준다: {id, kind, x, z, ry, y?}. kind:
     chair 의자에 앉아 읽기 · floor 바닥에 앉기 · shelf 책장 만지기·꺼내기 · warm 화로 쬐기(가끔 불 지피기) · talk 서서 이야기(가끔 환호) · desk 물건 쓰기
   사서마다: 자리에서 8~18초 지내다 → (일어나) → 빈 자리로 걸어가(화로는 돌아감) → (앉아) 다시 지낸다. 한 번에 걷는 사람은 최대 2명.
   createLife({figs:[{F,id}], spots, avoid:{x,z,r}, rand}) → {update(dt), dispose(), info}
   F 는 characters.js 꼬마(act(name,{once}) → Promise, obj 위치·방향). 시간은 update(dt) 로만 흐른다(화면이 멈추면 같이 멈춤). */
const WALK_SPEED = 0.95, TURN = 7, MAX_WALKERS = 2;
const SIT = { chair: ["Sit_Chair_Down", "Sit_Chair_Idle", "Sit_Chair_StandUp"], floor: ["Sit_Floor_Down", "Sit_Floor_Idle", "Sit_Floor_StandUp"] };

export function createLife({ figs, spots, avoid, rand = Math.random, first = [3, 14] }) {   /* first: 첫 이동까지 초 범위(테스트는 짧게) */
  let dead = false, clock = 0, walkers = 0;
  const waits = new Set();
  /* 시계(update 의 dt 로 흐름)로 기다리기 */
  const sleep = s => new Promise(res => { if (dead) return res(); waits.add({ at: clock + s, res }); });
  const taken = new Map();   /* spot.id → 사서 id(앉아 있거나 가는 중) */
  const info = { walking: 0, moves: 0, acts: {} };
  const R = (a, b) => a + rand() * (b - a);
  const L = figs.map(({ F, id }) => ({ F, id, spot: null, path: null, face: null }));

  function place(l, sp) { l.F.obj.position.set(sp.x, sp.y || 0, sp.z); l.F.obj.rotation.y = sp.ry; }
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
  function walk(l, sp) {
    const o = l.F.obj.position; l.path = route({ x: o.x, z: o.z }, sp);
    l.F.act("Walking_A", { fadeMs: 200 });
    return new Promise(res => { l.arrive = res; });
  }
  async function enter(l, sp) {
    l.face = sp.ry;
    if (SIT[sp.kind]) { await l.F.act(SIT[sp.kind][0], { once: true, fadeMs: 180 }); if (!dead) l.F.act(SIT[sp.kind][1], { fadeMs: 150 }); }
    else l.F.act("Idle", { fadeMs: 200 });
  }
  async function exit(l, sp) { if (SIT[sp.kind]) await l.F.act(SIT[sp.kind][2], { once: true, fadeMs: 150 }); }
  /* 자리에서 지내기: 앉은 자리는 가만히, 선 자리는 가끔 몸짓 */
  async function stay(l, sp, secs) {
    const end = clock + secs; if (secs < 1) return void (info.acts[sp.kind] = (info.acts[sp.kind] || 0) + 1); info.acts[sp.kind] = (info.acts[sp.kind] || 0) + 1;
    while (!dead && clock < end) {
      if (sp.kind === "shelf") { await l.F.act(rand() < 0.6 ? "Interact" : "PickUp", { once: true, speed: 0.8, fadeMs: 200 }); if (dead) return; l.F.act("Idle", { fadeMs: 250 }); await sleep(R(1.2, 2.6)); }
      else if (sp.kind === "desk") { await l.F.act("Use_Item", { once: true, speed: 0.8, fadeMs: 200 }); if (dead) return; l.F.act("Idle", { fadeMs: 250 }); await sleep(R(1.5, 3)); }
      else if (sp.kind === "warm" && rand() < 0.35) { await l.F.act("Spellcast_Long", { once: true, speed: 0.7, fadeMs: 250 }); if (dead) return; l.F.act("Idle", { fadeMs: 300 }); await sleep(R(2, 4)); }
      else if (sp.kind === "talk" && rand() < 0.3) { await l.F.act("Cheer", { once: true, speed: 0.9, fadeMs: 200 }); if (dead) return; l.F.act("Idle", { fadeMs: 250 }); await sleep(R(2, 4)); }
      else await sleep(R(2.5, 4.5));
    }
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
      await walk(l, next); walkers--; info.walking = walkers; info.moves++; if (dead) return;
      l.spot = next; await enter(l, next); if (dead) return;
      await stay(l, next, R(8, 18));
    }
  }
  /* 처음: 자리를 하나씩 나눠 주고 이미 그 일을 하는 중으로(걸어 들어오지 않음). 첫 이동은 서로 엇갈리게 */
  const order = spots.slice().sort(() => rand() - 0.5);
  L.forEach((l, i) => { const sp = order[i]; if (!sp) { l.F.obj.visible = false; return; }
    l.spot = sp; taken.set(sp.id, l.id); place(l, sp); l.face = sp.ry;
    l.F.act(SIT[sp.kind] ? SIT[sp.kind][1] : "Idle", { fadeMs: 0 });
    live(l, R(first[0], first[1])); });

  function update(dt) {
    if (dead) return; clock += dt;
    for (const w of [...waits]) if (clock >= w.at) { waits.delete(w); w.res(); }
    for (const l of L) {
      const o = l.F.obj;
      if (l.path && l.path.length) {
        const tgt = l.path[0], dx = tgt.x - o.position.x, dz = tgt.z - o.position.z, d = Math.hypot(dx, dz), step = WALK_SPEED * dt;
        l.face = Math.atan2(dx, dz);
        if (d <= step) { o.position.x = tgt.x; o.position.z = tgt.z; o.position.y = tgt.y || 0; l.path.shift(); if (!l.path.length) { l.path = null; const r = l.arrive; l.arrive = null; r && r(); } }
        else { o.position.x += dx / d * step; o.position.z += dz / d * step; o.position.y = 0; }
      }
      if (l.face != null) { let a = l.face - o.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); o.rotation.y += a * Math.min(1, dt * TURN); }
    }
  }
  function dispose() { dead = true; for (const w of waits) w.res(); waits.clear(); for (const l of L) if (l.arrive) { const r = l.arrive; l.arrive = null; r(); } }
  return { update, dispose, info, people: L };
}
