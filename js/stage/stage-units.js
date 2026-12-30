/* 무대 — 유닛: 세우기·일상·움찔·환호·정리(stage.js 가 부름) */
import * as THREE from "three";
import { loadCharacters, loadMonsters, makeFigure, monsterPending, lateFigure } from "./characters.js";
import { lookOf } from "./looks.js";
import { createLife } from "./life.js";
import { burst, flash, ring, fragments, dropBook, loadHitFx, preloadCover, LEGEND_GOLD } from "./fx.js";
import { loadLegendModels } from "./legend.js";
import { RING, SLOTS, FACE, HITLAG_HEAVY_MS, KNOCK_MIN, KNOCK_MAX, KNOCK_MS, KNOCK_FAST_MS, KNOCK_ROOM, MON_WAIT_MS, MON_LATE_MS, CHAR_WAIT_MS, sideRing, setEmotionRing, ringNumber } from "./stage-common.js";

export function installUnits(hub) {
  Object.assign(hub, { preloadGuest, setUnits, addUnits, placeUnits, placeLibrarian, showLibrarian, showParty, showLife, hitlag, knockOf, cheer, syncUnits, syncEmotion });
  /* ---------- 유닛 ---------- */
  const figures = new Map(); hub.figures = figures;   /* id → {F, home:Vector3, side} */
  hub.unitsReady = true;
  let unitsRoot = null, unitsSeq = 0;
  /* 있던 유닛을 다 치우고(자원 정리) 빈 묶음을 새로 만든다 */
  function resetUnits() {
    if (hub.life) { hub.life.dispose(); hub.life = null; hub.debug.life = null; }
    if (unitsRoot) { hub.scene.remove(unitsRoot); for (const f of figures.values()) disposeFigure(f); }
    hub.emo.clear(); hub.emoHeld.clear(); hub.emoPulse.clear();
    hub.clearRoses(); figures.clear(); unitsRoot = new THREE.Group(); unitsRoot.name = "units"; hub.scene.add(unitsRoot);
  }
  async function setUnits(units, guest) {
    const my = ++unitsSeq; await loadCharacters(CHAR_WAIT_MS); if (my !== unitsSeq) return;   /* 그새 다른 setUnits/showLibrarian 이 불렸으면 그쪽이 이김 */
    /* 이 전투에 나오는 몬스터 모델만 받는다(못 받으면 그 적은 사람 모델로) */
    const monIds = (units || []).filter(u => u.side === "enemy").map(u => lookOf(u, guest).monster).filter(Boolean);
    /* 느린 회선·멈춘 요청에도 전투가 기다리지 않게 MON_WAIT_MS 까지만 기다린다. 그때도 오는 중이면 빈자리로 서 있다가 오는 순간 나타난다(lateFigure). 정말 못 받은 적만 사람 모델 */
    if (monIds.length) { await Promise.race([loadMonsters(monIds), new Promise(r => setTimeout(r, MON_WAIT_MS))]); if (my !== unitsSeq) return; }
    resetUnits(); hub.guestNow = guest || null; hub.debug.librarian = null; hub.sway = (units || []).length ? 0 : 0.3; hub.focus.target = 0; hub.focus.k = 0;
    for (const side of ["ally", "enemy"]) {
      /* 우두머리를 가운데 줄(첫 자리)에 */
      const list = units.filter(u => u.side === side).sort((a, b) => (b.leader ? 1 : 0) - (a.leader ? 1 : 0));
      const slots = SLOTS[Math.min(3, list.length)] || SLOTS[3];
      list.forEach((u, i) => stand(u, guest, slots[i] || [2.6 + i * 0.3, 0], i + 1));
    }
    preloadCover(hub.coverUrl(), t => hub.renderer.initTexture(t));   /* 이 전투 책 표지를 미리(셰이더 데우기는 빛 구성이 바뀌는 setFloor 에서) */
    loadHitFx();   /* 타격·방어·회피 이펙트 모델(hit-fx.glb 69KB) */
    if ((units || []).some(u => u.side === "ally")) loadLegendModels();   /* 전설 책장 장치 모델(봉인 36KB·밤 22KB): 사서가 있는 전투면 미리 */
  }
  /* 늦은 모델이 온 순간: 번쩍 + 조각 */
  function arrive(id) { const f = figures.get(id); if (!f || f.dead) return; const at = f.F.obj.position.clone().setY(0.9), c = new THREE.Color(f.look.palette.light).getHex(); flash(hub.fx, at, c, 1); burst(hub.fx, at, c, 12, 1); }
  /* 접대할 손님을 고르는 동안 그 적 모델을 미리 받아 둔다(손님 정보 탭) */
  function preloadGuest(guest) { return loadMonsters(((guest && guest.enemies) || []).map(e => e.model)); }
  /* 유닛 하나를 자리에 세운다(slot = 가운데에서의 거리·앞뒤, no = 바닥 번호) */
  function stand(u, guest, slot, no) {
    const side = u.side, [ax, z] = slot, x = side === "ally" ? -ax : ax;
    const look = lookOf(u, guest), F = look.monster && monsterPending(look.monster) ? lateFigure(look, new Promise(r => setTimeout(r, MON_LATE_MS)), () => arrive(u.id)) : makeFigure(look);
    F.obj.scale.setScalar(look.scale);                    /* 뒷줄을 따로 줄이지 않는다(원근으로 충분) */
    F.obj.position.set(x * hub.slotSpread, 0, z); F.obj.rotation.y = side === "ally" ? FACE : -FACE;
    F.act("Idle"); unitsRoot.add(F.obj); hub.inFront(F.obj);
    const R = side === "ally" ? RING.ally : u.leader ? RING.leader : RING.enemy, ringM = sideRing(R);
    ringM.add(ringNumber(u.emotion || 0, R, F.obj.rotation.y)); setEmotionRing(ringM, u);   /* 숫자·고리 = 감정 단계·다음 단계까지 찬 조각(2026-12-12, 전엔 선 순서) */
    F.obj.add(ringM);
    F.look = look; figures.set(u.id, { F, home: F.obj.position.clone(), homeRy: F.obj.rotation.y, slot: [x, z], side, unit: u, look, dead: u.hp <= 0, ring: ringM, ringR: R.r, ringOp: R.op, no });
    if (u.hp <= 0) { F.obj.visible = false; ringM.visible = false; }
    if (look.aura) attachAura(figures.get(u.id));
    return figures.get(u.id);
  }
  /* 전투 도중 나타난 적(분신·소환, gimmick.js mbSpawn): 부모 몸에서 갈라져 나와 빈자리로 미끄러져 선다. 쓰러진 적이 비운 자리를 먼저, 없으면 EXTRA_SLOTS.
     o.fast 빠르게 · o.skip 연출 없이. 문제·규칙은 모름 */
  const EXTRA_SLOTS = [[4.75, 0.2], [0.95, -0.35], [5.4, -0.9]], SPAWN_MS = 620;
  async function addUnits(units, o = {}) {
    const list = (units || []).filter(u => u.hp > 0 && !figures.has(u.id)); if (!list.length) return 0;
    const my = unitsSeq, mons = list.map(u => lookOf(u, hub.guestNow).monster).filter(Boolean);
    if (mons.length) { await Promise.race([loadMonsters(mons), new Promise(r => setTimeout(r, MON_WAIT_MS))]); if (my !== unitsSeq) return 0; }
    const runs = list.map((u, n) => { const mine = [...figures.values()].filter(f => f.side === u.side && f.slot), used = new Set(mine.filter(f => !f.dead).map(f => f.slot.join())), all = [...mine.filter(f => f.dead).map(f => f.slot.map(Math.abs)), ...EXTRA_SLOTS];
      const sign = u.side === "ally" ? -1 : 1, free = all.find(s => !used.has([sign * s[0], s[1]].join()) && !used.has([sign * s[0], -s[1]].join())) || EXTRA_SLOTS[n % 3];
      const real = (mine.find(f => f.dead && Math.abs(f.slot[0]) === free[0] && Math.abs(f.slot[1]) === free[1]) || {}).slot, slot = real ? [Math.abs(real[0]), real[1]] : free;
      const f = stand(u, hub.guestNow, slot, mine.length + 1), p = figures.get(u.parentId), from = p ? p.F.obj.position.clone() : f.home.clone(), S = f.F.obj.scale.x, obj = f.F.obj;
      hub.debug.spawned = (hub.debug.spawned || 0) + 1; if (o.skip) return null;
      const pal = f.look.palette, col = new THREE.Color(pal.light).getHex(), k0 = SPAWN_MS / (o.fast ? 2.5 : 1), delay = n * (o.fast ? 40 : 130);
      obj.position.copy(from); obj.scale.setScalar(S * 0.05); if (f.ring) f.ring.visible = false;
      flash(hub.fx, from.clone().setY(0.9), col, 1); burst(hub.fx, from.clone().setY(0.9), col, 10, 1);
      return new Promise(res => { const t0 = performance.now() + delay; const tick = () => { if (my !== unitsSeq || !figures.has(u.id)) { hub.tickers.delete(tick); return res(); }
        const k = Math.max(0, Math.min(1, (performance.now() - t0) / k0)), e = 1 - Math.pow(1 - k, 3); obj.position.lerpVectors(from, f.home, e); obj.position.y = Math.sin(Math.PI * k) * 0.55; obj.scale.setScalar(S * (0.05 + 0.95 * Math.min(1, e * 1.06)));
        if (k >= 1) { obj.position.copy(f.home); obj.scale.setScalar(S); if (f.ring) f.ring.visible = true; hub.tickers.delete(tick); ring(hub.fx, f.home.clone().setY(0.05), col, 1.2); res(); } }; hub.tickers.add(tick); }); });
    await Promise.all(runs); return list.length;
  }
  /* 화면 비율이 바뀌면 전투 유닛 자리를 다시 잡는다(제자리에 서 있는 유닛만 옮김) */
  function placeUnits() {
    for (const f of figures.values()) { if (!f.slot) continue; const atHome = f.F.obj.position.distanceTo(f.home) < 0.05;
      f.home.set(f.slot[0] * hub.slotSpread, 0, f.slot[1]); if (atHome) f.F.obj.position.copy(f.home); }
  }
  /* 도서관: 사서 한 명만, 정면에서 조금 비스듬히. 장서복(복장)을 바꾼 뒤 다시 부르면 새로 입힌다.
     목록 패널을 피한다: 가로(aspect ≥ 1)는 패널이 오른쪽 64% → 화면 왼쪽 1/3 가운데쯤, 세로는 패널이 아래 54% → 가운데 위쪽 */
  const LIB_POSE = { wideX: -2.6, tallX: 0, z: 0.4, ry: 0.35 }; hub.LIB_POSE = LIB_POSE;
  function placeLibrarian() {
    if (!hub.debug.librarian || hub.life) return; const f = figures.get("lib:" + hub.debug.librarian); if (!f) return;
    const w = hub.canvas.clientWidth || hub.canvas.width, h = hub.canvas.clientHeight || hub.canvas.height, x = w / h >= 1 ? LIB_POSE.wideX : LIB_POSE.tallX;
    f.F.obj.position.set(x, 0, LIB_POSE.z); f.home.copy(f.F.obj.position);
  }
  async function showLibrarian(libId) {
    const my = ++unitsSeq; await loadCharacters(); if (my !== unitsSeq) return;
    resetUnits(); hub.guestNow = null; hub.debug.librarian = libId || "kyu"; hub.sway = 0.3;
    const u = { id: "lib:" + hub.debug.librarian, side: "ally", libId: hub.debug.librarian, hp: 1 };
    const look = lookOf(u, null), F = makeFigure(look);
    F.obj.scale.setScalar(look.scale); F.obj.position.set(LIB_POSE.tallX, 0, LIB_POSE.z); F.obj.rotation.y = LIB_POSE.ry;
    F.act("Idle"); unitsRoot.add(F.obj); hub.inFront(F.obj);
    const ringM = sideRing(RING.ally); ringM.visible = false; F.obj.add(ringM);   /* 편 고리는 전투에서만 */
    F.look = look; figures.set(u.id, { F, home: F.obj.position.clone(), homeRy: F.obj.rotation.y, side: "ally", unit: u, look, dead: false, ring: ringM, ringR: RING.ally.r });
    if (look.aura) attachAura(figures.get(u.id));
    placeLibrarian();
  }
  /* 층 고르기 화면(2026-12-25): 접대에 나갈 사서들이 장서복 차림으로 오른쪽에 선다(왼쪽은 층 안내판). 첫 사서가 앞. 발밑 고리·숫자는 전투에서만 */
  const PARTY_POSE = [[1.5, 1.0, -0.1], [0.2, 0.1, 0.2], [2.9, 0.1, -0.35]];
  async function showParty(ids) {
    const my = ++unitsSeq; await loadCharacters(); if (my !== unitsSeq) return;
    resetUnits(); hub.guestNow = null; hub.debug.librarian = null; hub.sway = 0.3;
    (ids && ids.length ? ids : ["kyu"]).slice(0, PARTY_POSE.length).forEach((id, i) => {
      const [x, z, ry] = PARTY_POSE[i], f = stand({ id: "lib:" + id, side: "ally", libId: id, hp: 1 }, null, [-x, z], i + 1);
      f.ring.visible = false; f.F.obj.rotation.y = f.homeRy = ry;
      f.F.update(i * 0.45);   /* 숨쉬기가 셋 다 똑같이 맞지 않게 */
    });
  }
  /* 중앙 홀 일상(2026-12-10): 가진 사서 전원이 홀 자리(세트 spots)에서 지내고 오간다(life.js). 자리가 없는 무대면 첫 사서 한 명만.
     자리보다 사서가 많으면 자리 수 − 1 명까지(한 자리는 비워 둬야 오갈 수 있음) */
  const lifeRoot = new THREE.Group(); lifeRoot.name = "life"; hub.scene.add(lifeRoot);
  /* 종이가 들어가면 화로 불길이 훅(소각 컷신 중엔 손대지 않음) */
  let fireT = -1; const firePulse = () => { fireT = 0; };
  hub.tickers.add(dt => { if (fireT < 0) return; fireT += dt; const k = Math.min(1, fireT / 0.9); if (hub.burnTok) { fireT = -1; return; } if (hub.furnace) hub.furnace.surge(0.42 * Math.sin(Math.PI * Math.sqrt(k)) * (k < 1 ? 1 : 0)); if (k >= 1) fireT = -1; });
  /* 첫 화면에서 사서를 톡 건드리면 반응(orbit.js 의 짧은 탭). x·y 는 캔버스 안 0~1 */
  hub.tapLife = (x, y) => { if (!hub.life) return false; let best = null, bd = 0.09; const v = new THREE.Vector3(), asp = hub.cam.aspect || 2;
    for (const l of hub.life.people) { if (!l.F.obj.visible) continue; for (const h of [0.35, 0.75, 1.1]) { v.copy(l.F.obj.position); v.y += h; v.project(hub.cam); if (v.z > 1) continue; const d = Math.hypot((v.x + 1) / 2 - x, ((1 - v.y) / 2 - y) / asp); const r = 0.6 / Math.max(3, hub.cam.position.distanceTo(l.F.obj.position)) * 0.55; if (d < Math.max(0.028, r) && d < bd) { bd = d; best = l; } } }
    return best ? hub.life.poke(best.id) : false; };
  async function showLife(ids, o = {}) {   /* o.first: 첫 이동까지 초 범위(테스트용) */
    ids = (ids || []).filter(Boolean); if (!ids.length) ids = ["kyu"];
    if (!hub.lifeSpots) return showLibrarian(ids[0]);
    const my = ++unitsSeq; await loadCharacters(); if (my !== unitsSeq) return;
    resetUnits(); hub.guestNow = null; hub.debug.librarian = ids[0]; hub.sway = 0.3;
    const figs = ids.slice(0, hub.lifeSpots.length - 1).map(id => {
      const u = { id: "lib:" + id, side: "ally", libId: id, hp: 1 }, look = lookOf(u, null), F = makeFigure(look);
      F.obj.scale.setScalar(look.scale); F.act("Idle"); unitsRoot.add(F.obj); hub.inFront(F.obj);
      const ringM = sideRing(RING.ally); ringM.visible = false; F.obj.add(ringM); F.look = look;
      const f = { F, home: F.obj.position.clone(), homeRy: 0, side: "ally", unit: u, look, dead: false, ring: ringM, ringR: RING.ally.r };
      figures.set(u.id, f); if (look.aura) attachAura(f);
      return { F, id };
    });
    hub.life = createLife({ figs, spots: hub.lifeSpots, avoid: hub.lifeAvoid, root: lifeRoot, mouth: hub.furnace && hub.furnace.mouth, pulse: firePulse, eye: () => hub.cam.position, want: o.want, wantAct: o.wantAct, ...(o.first ? { first: o.first } : {}) }); hub.debug.life = hub.life.info; hub.debug.lifeN = figs.length;
  }
  hub.tickers.add(dt => { if (hub.life) hub.life.update(dt * hub.time.scale); });
  /* 히트렉: freezeUntil 까지 캐릭터 동작 0배(슬로우 배율 time.scale 과 따로 둔다), 맞은 쪽은 제자리에서 좌우로 떨리다가
     멈춤이 풀리는 순간 때린 방향으로 밀려난다(knock = {x, z} 옮길 만큼, ms). 새 한 방이 오면 지금 자리에서 이어진다. endJolts = 전부 끝자리로 */
  let freezeUntil = 0; const jolts = new Map();
  const animScale = () => performance.now() < freezeUntil ? 0 : hub.time.scale;
  function hitlag(f, ms, dir, knock) {
    if (!f || ms <= 0) return; freezeUntil = Math.max(freezeUntil, performance.now() + ms); hub.debug.hitlag.n++; hub.debug.hitlag.maxMs = Math.max(hub.debug.hitlag.maxMs, ms);
    const prev = jolts.get(f); if (prev) prev.stop();
    const o = f.F.obj, x0 = o.position.x, z0 = o.position.z, kx = knock ? knock.x : 0, kz = knock ? knock.z : 0, kms = knock ? knock.ms : 0;
    const t0 = performance.now(), amp = ms >= HITLAG_HEAVY_MS ? 0.06 : 0.035; let bx = x0;
    const off = () => { hub.tickers.delete(tick); if (jolts.get(f) === j) jolts.delete(f); };
    const tick = () => { const t = performance.now() - t0, k = t / ms;
      if (k < 1) { o.position.x = x0 + Math.sign(dir || 1) * amp * (1 - k) * (Math.floor(k * 8) % 2 ? -0.6 : 1); return; }
      const q = kms ? Math.min(1, (t - ms) / kms) : 1, e = 1 - Math.pow(1 - q, 4); bx = x0 + kx * e; o.position.x = bx; o.position.z = z0 + kz * e; if (q >= 1) off(); };
    const j = { stop: () => { o.position.x = bx; off(); }, end: () => { o.position.x = x0 + kx; o.position.z = z0 + kz; off(); } };
    hub.tickers.add(tick); jolts.set(f, j);
  }
  const endJolts = () => { for (const j of [...jolts.values()]) j.end(); }; hub.endJolts = endJolts;
  /* 한 방의 밀려남: 때린 쪽 → 맞은 쪽 방향, 세기 pow(0~1). 제자리보다 KNOCK_ROOM 넘게 바깥으로는 안 나간다(여러 번 맞아도 화면 안) */
  function knockOf(f, from, pow, fast) {
    const p = f.F.obj.position, d = new THREE.Vector3(p.x - from.x, 0, p.z - from.z); if (d.lengthSq() < 1e-4) d.set(Math.sign(f.home.x) || 1, 0, 0); d.normalize();
    const amt = (KNOCK_MIN + (KNOCK_MAX - KNOCK_MIN) * pow) * (fast ? 0.7 : 1), lim = Math.max(Math.abs(f.home.x) + KNOCK_ROOM, Math.abs(p.x)), x = THREE.MathUtils.clamp(p.x + d.x * amt, -lim, lim) - p.x;
    hub.debug.knock.n++; hub.debug.knock.last = amt; hub.debug.knock.max = Math.max(hub.debug.knock.max, amt);
    return { x, z: d.z * amt, dx: d.x, dz: d.z, ms: fast ? KNOCK_FAST_MS : KNOCK_MS };
  }
  /* 서 있는 사서가 Cheer 한 번 하고 Idle 로. 그새 사서가 치워져도 3초 안에 끝난다 */
  function cheer() {
    const list = [...figures.values()].filter(f => f.side === "ally" && !f.dead);
    const capped = pr => Promise.race([pr, new Promise(r => setTimeout(r, 3000))]);
    return Promise.all(list.map(f => capped(f.F.act("Cheer", { once: true })).then(() => { if (figures.get(f.unit.id) === f && f.F.current === "Cheer") f.F.act("Idle", { fadeMs: 200 }); })));
  }
  /* f.frozenUntil: 그 유닛만 동작 정지(전설 봉인 등), 히트렉과 따로 */
  hub.tickers.add(dt => { const k = animScale(), t = performance.now(); for (const f of figures.values()) f.F.update(t < (f.frozenUntil || 0) ? 0 : dt * k); });
  /* 전설(L) 장서복을 입은 사서: 발밑에서 숨 쉬는 금빛 고리 + 몸을 감고 오르는 금 조각 (2026-12-02) */
  function attachAura(f) {
    const F = f.F, h = F.height || 1.8, g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: LEGEND_GOLD, transparent: true, opacity: 0.85, depthWrite: false });
    const disc = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.62, 32), new THREE.MeshBasicMaterial({ color: LEGEND_GOLD, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.025; g.add(disc);
    const sparkGeo = new THREE.TetrahedronGeometry(0.045, 0), sparks = [];
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(sparkGeo, mat); g.add(m); sparks.push({ m, a: i / 14 * Math.PI * 2, y: (i % 7) / 7, sp: 0.8 + (i % 3) * 0.25 }); }
    g.traverse(n => { if (n.isMesh) n.userData.own = true; });
    F.obj.add(g); f.aura = g;
    let t = 0;
    const tick = dt => { t += dt; disc.material.opacity = 0.3 + Math.sin(t * 2.4) * 0.12; disc.scale.setScalar(1 + Math.sin(t * 2.4) * 0.05);
      for (const s of sparks) { const a = s.a + t * s.sp, yy = ((s.y + t * 0.18 * s.sp) % 1); s.m.position.set(Math.cos(a) * 0.55, 0.1 + yy * h, Math.sin(a) * 0.55); s.m.rotation.set(t * 3, t * 2, 0); s.m.visible = !f.dead; }
      g.visible = F.obj.visible; };
    hub.tickers.add(tick); f.auraOff = () => hub.tickers.delete(tick);
    hub.debug.auras = (hub.debug.auras || 0) + 1;
  }
  function disposeFigure(f) {
    if (f.auraOff) f.auraOff(); if (f.chargeOff) f.chargeOff();
    if (f.starsOff) f.starsOff(); if (f.F.dispose) f.F.dispose();
    f.F.obj.traverse(n => { if (n.userData.own) { if (n.geometry) n.geometry.dispose(); [].concat(n.material || []).forEach(m => m && m.dispose()); } else if (n.userData.ownMat && n.material) n.material.dispose(); });
    if (f.ring) f.ring.traverse(n => { if (n.isMesh) n.geometry && n.geometry.dispose(); if ((n.isMesh || n.isSprite) && n.material) n.material.dispose(); });   /* 번호 판도(Sprite 지오메트리·숫자 텍스처는 공유라 남김) */
  }
  /* 연출 없이 지나간 교환(길게 눌러 건너뛰기)까지 포함해, 규칙 상태에 무대를 맞춘다: 쓰러짐(조각·책 한 번)·흐트러짐 */
  function syncUnits(units) {
    for (const u of units || []) { const f = figures.get(u.id); if (!f) continue;
      if (u.hp <= 0 && !f.dead) { f.dead = true; if (f.ring) f.ring.visible = false; const pos = f.F.obj.position.clone();
        const pal = f.look ? [f.look.palette.accent, f.look.palette.cloth, f.look.palette.light] : [0x6e2c38];
        fragments(hub.fx, pos, pal.map(c => new THREE.Color(c).getHex()), 14); f.F.obj.visible = false;
        if (f.side === "enemy") { dropBook(hub.fx, pos, hub.coverUrl(), new THREE.Color(hub.debug.spark || 0xffd28a).getHex(), 700); hub.debug.bookDrops++; } }
      hub.setStaggered(u.id, u.hp > 0 && !!u.staggered); ringSync(f, u); }
    if (hub.syncStatus) hub.syncStatus(units);
  }
  /* 바닥에 감정 빛이 남은 캐릭터는 흡수 때까지 고리를 그대로 두고 마지막 상태만 기억한다 */
  function ringSync(f, u) { if (!f.ring || f.ring.userData.emo == null) return; if (hub.emoHeld.has(u.id)) { f.emoLatest = u; return; } setEmotionRing(f.ring, u); }
  /* 감정 고리만 규칙 상태에 맞춤(답을 낼 때마다 UI 가 부름, 바뀐 것만 다시 그림) */
  function syncEmotion(units) { for (const u of units || []) { const f = figures.get(u.id); if (f) ringSync(f, u); } }
}
