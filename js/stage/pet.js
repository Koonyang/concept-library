/* 개념의 서고 — 곁눈: 사서를 따라다니는 작은 것(2026-12-29 큐 양, 규칙은 js/core/effects.js pet). 규칙은 모르고 "누구 곁에 있나" 만 받는다.
   hub.syncPets([{unit, left, sulk}], {quick})  목록에 맞춰 나타남(위에서 떨어져 통통)·떠남(깃만 남기고 떠오름)·토라짐(오답 막: 등을 돌리고 앉음)
   hub.petStrike(tok, 주인 figure, 상대 figure, lead ms, fast)  책장 끝 주사위: 달려들어 lead 뒤에 콕 쪼고 물러남. 곁에 없으면 false
   몸은 공작 보스의 떨어진 깃눈과 같은 모델(monsters.js sidelong). 주인보다 늘 카메라 쪽 뒤에 서서 몸·숫자를 가리지 않는다 */
import * as THREE from "three";
import { loadMonsters, makeFigure, monsterReady } from "./characters.js";
import { lookOf } from "./looks.js";
import { burst, flash } from "./fx.js";

export const PET = { model: "sidelong", scale: 1.15, back: 0.66, front: 0.52, speed: 2.6, dropMs: 420, leaveMs: 620, tint: 0x6fd8c4, lit: 1.7, peckAt: 0.43 };   /* peckAt = Attack 클립에서 부리가 닿는 순간(초) */
const out = k => 1 - Math.pow(1 - k, 3), cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x;

export function installPet(hub) {
  const pets = new Map();   /* 주인 id → {F, scale, state: "drop"|"stay"|"strike"|"leave", t, sulk} */
  const spot = f => { const o = f.F.obj.position, s = Math.sign(f.home.x) || -1; return new THREE.Vector3(o.x + s * PET.back, 0, o.z + PET.front); };
  const faceOf = f => f.homeRy * 0.35 - Math.sign(f.homeRy) * 0.45;   /* 하나뿐인 눈이 보이게 카메라 쪽으로 돌아선다 */
  const say = () => { hub.debug.pets = [...pets].map(([id, p]) => [id, p.state, !!p.sulk]); };
  function remove(id) { const p = pets.get(id); if (!p) return; pets.delete(id); p.F.obj.removeFromParent(); if (p.F.dispose) p.F.dispose();
    p.F.obj.traverse(n => { if (n.userData.own) { if (n.geometry && !n.geometry.userData.keep) n.geometry.dispose(); [].concat(n.material || []).forEach(m => m && m.dispose()); } else if (n.userData.ownMat && n.material) n.material.dispose(); }); say(); }
  const play = (p, name, o) => { p.anim = name; p.F.act(name, o); };
  function born(id, f, quick) {
    const look = { ...lookOf({ id: "pet", side: "enemy", model: PET.model }, null), accessory: null }, F = makeFigure(look), p = { F, scale: PET.scale, state: quick ? "stay" : "drop", t: 0, sulk: false };
    F.obj.traverse(n => { if (!n.isMesh || Array.isArray(n.material) || !n.material.color || n.userData.own) return; n.material = n.material.clone(); n.userData.ownMat = true; n.material.color.multiplyScalar(PET.lit); });   /* 옆자리는 등잔에서 멀어 어둡다: 작은 몸이 묻히지 않게 */
    F.obj.name = "pet"; F.obj.scale.setScalar(p.scale); F.obj.userData.noGhost = true; F.obj.position.copy(spot(f)); F.obj.rotation.y = faceOf(f); hub.scene.add(F.obj); hub.inFront && hub.inFront(F.obj); play(p, "Idle"); pets.set(id, p); if (!quick) F.obj.position.y = 3; say(); return p; }
  const want = new Set(); let wanted = [];
  hub.preloadPet = () => loadMonsters([PET.model]);
  hub.syncPets = (list, { quick = false } = {}) => {
    wanted = list || []; want.clear(); for (const w of wanted) want.add(w.unit);
    if (wanted.length && !monsterReady(PET.model)) { hub.preloadPet().then(() => { if (monsterReady(PET.model)) hub.syncPets(wanted, { quick }); }); return; }
    for (const w of wanted) { const f = hub.figures.get(w.unit); if (!f || f.dead) continue; const p = pets.get(w.unit) || born(w.unit, f, quick); if (p.state === "leave") { p.state = "stay"; p.t = 0; p.F.obj.scale.setScalar(p.scale); }
      if (p.sulk !== !!w.sulk) { p.sulk = !!w.sulk; say(); } }
    for (const [id, p] of pets) if (!want.has(id) && p.state !== "leave") { if (quick) remove(id); else { p.state = "leave"; p.t = 0; play(p, "Dodge_Backward", { once: true, fadeMs: 80 }); say(); } }
  };
  hub.petPos = id => { const p = pets.get(id); return p ? p.F.obj.position : null; };
  hub.petStrike = (tok, f, foe, lead, fast) => {
    const p = f && pets.get(f.unit.id); if (!p || !foe || p.state === "leave") return false; p.state = "strike"; say();
    const o = p.F.obj, from = o.position.clone().setY(0), dir = Math.sign(foe.F.obj.position.x - f.F.obj.position.x) || 1, H = foe.F.height * foe.F.obj.scale.y, up = Math.min(H * 0.42, 0.8);
    const hit = () => foe.F.obj.position.clone().add(new THREE.Vector3(-dir * Math.min(0.75, 0.3 + H * 0.2), up, 0.42)), run = Math.max(60, lead), back = fast ? 130 : 300, landed = new THREE.Vector3();
    play(p, "Melee_Attack", { once: true, fadeMs: 40, speed: Math.min(4, PET.peckAt * 1000 / run) }); hub.debug.petHits = (hub.debug.petHits || 0) + 1;
    const pr = (async () => {
      await hub.tween(tok, run, k => { const q = k * k * (3 - 2 * k), to = hit(); o.position.lerpVectors(from, to, q); o.position.y = up * q + Math.sin(Math.PI * k) * 0.45; o.rotation.y = Math.atan2(to.x - from.x, to.z - from.z) || o.rotation.y; });
      if (tok.abort) return; landed.copy(o.position); flash(hub.fx, landed.clone(), 0xd9fff4, 0.42); burst(hub.fx, landed.clone(), PET.tint, fast ? 4 : 8, 0.7);
      await hub.tween(tok, back, k => { const to = spot(f); o.position.lerpVectors(landed, to, out(k)); o.position.y = landed.y * (1 - k) + Math.sin(Math.PI * k) * 0.35; });
    })().catch(e => console.warn(e)).finally(() => { if (pets.get(f.unit.id) !== p) return; o.position.y = 0; if (p.state === "strike") p.state = "stay"; play(p, "Idle", { fadeMs: 100 }); say(); });
    tok.moves = (tok.moves || []).concat(pr); return true; };
  hub.tickers.add(dt => { if (!pets.size) return;
    for (const [id, p] of pets) { const f = hub.figures.get(id), o = p.F.obj; if (!f || (f.dead && p.state !== "leave")) { remove(id); continue; }
      p.F.update(dt); p.t += dt * 1000; o.visible = f.F.obj.visible || p.state === "leave";
      if (p.state === "drop") {   /* 떨어짐 → 눌림 → 통 튀고 섬 */
        const k = cl(p.t / PET.dropMs), a = spot(f); o.position.set(a.x, k < 1 ? 2.6 * (1 - k * k) : 0, a.z); o.rotation.y = faceOf(f) + (1 - k) * 5;
        if (k >= 1) { const q = cl((p.t - PET.dropMs) / 320), s = Math.sin(q * Math.PI * 2) * (1 - q) * 0.32; if (!p.puff) { p.puff = true; burst(hub.fx, o.position.clone().setY(0.25), PET.tint, 9, 0.8); } o.scale.set(p.scale * (1 + s * 0.7), p.scale * (1 - s), p.scale * (1 + s * 0.7)); if (q >= 1) { o.scale.setScalar(p.scale); p.state = "stay"; say(); } }
      } else if (p.state === "leave") { const k = cl(p.t / PET.leaveMs); o.position.y = out(k) * 1.1; o.rotation.y += dt * 7 * k; o.scale.setScalar(p.scale * Math.max(0.001, 1 - k * k)); if (k >= 1) { burst(hub.fx, o.position.clone(), PET.tint, 7, 0.6); remove(id); } }
      else if (p.state === "stay") {   /* 곁을 따라다님 */
        const a = spot(f), d = a.clone().sub(o.position).setY(0), L = d.length(), run = L > (p.walk ? 0.05 : 0.18), v = Math.min(L, dt * PET.speed * (1 + L * 1.4));
        if (run) { o.position.addScaledVector(d.normalize(), v); if (!p.walk) { p.walk = true; play(p, "Running_A", { fadeMs: 80 }); } } else if (p.walk) { p.walk = false; play(p, "Idle", { fadeMs: 120 }); }
        const ry = run ? Math.atan2(d.x, d.z) : faceOf(f) + (p.sulk ? Math.PI * 0.8 : 0), turn = Math.atan2(Math.sin(ry - o.rotation.y), Math.cos(ry - o.rotation.y)); o.rotation.y += turn * Math.min(1, dt * 9);
        const low = p.sulk && !run ? 0.84 : 1; o.scale.y += (p.scale * low - o.scale.y) * Math.min(1, dt * 8); } } });
}
