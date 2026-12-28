/* 무대 — 아공간(핏빛 정원) 열고 닫기(stage.js 가 부름) */
import * as THREE from "three";
import { standardMat, glowMat } from "./sets/kit.js";
import { loadGarden, gardenRose } from "./sets/garden.js";
import { burst, flash } from "./fx.js";

export function installPlace(hub) {
  Object.assign(hub, { clearRoses, setPlace, placeToll });
  /* ---------- 아공간(2026-12-20) ---------- */
  const roses = new Map();   /* unitId → {g, k, target, wilt, pulse} 적 발밑 장미 */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function clearRoses() { for (const r of roses.values()) { if (r.g.parent) r.g.parent.remove(r.g); r.g.traverse(n => { if (n.isMesh) n.geometry.dispose(); }); } roses.clear(); hub.debug.roses = 0; }
  hub.tickers.add(dt => { for (const [id, r] of roses) { r.k += (r.target - r.k) * Math.min(1, dt * (r.wilt ? 3 : 5)); r.pulse = Math.max(0, r.pulse - dt * 2.2);
      const f = hub.figures.get(id), sc = f ? f.F.obj.scale.x || 1 : 1, s = (0.95 * r.k * (1 + 0.35 * Math.sin(Math.PI * Math.min(1, r.pulse)))) / sc;
      r.g.scale.setScalar(Math.max(0.0001, s)); r.g.rotation.x = r.wilt ? -0.9 * (1 - r.k) - 0.5 : 0;
      if (r.wilt) r.g.traverse(n => { if (n.isMesh && n.material.color) n.material.color.setScalar(0.35 + 0.65 * r.k); });
      if (r.k < 0.02 && r.target === 0) { if (r.g.parent) r.g.parent.remove(r.g); roses.delete(id); } } hub.debug.roses = roses.size; });
  async function bloomRoses() {
    const items = await loadGarden(); if (hub.placeKind !== "garden") return;
    for (const [id, f] of hub.figures) { if (f.side !== "enemy" || f.dead || roses.has(id)) continue;
      const rm = standardMat("P", null); rm.emissive.set(0x6a0c1a);
      const g = gardenRose(items, rm, glowMat()) || (() => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.4, 6), new THREE.MeshLambertMaterial({ color: 0x9a1024 })); const q = new THREE.Group(); q.add(m); return q; })();
      g.position.set(0.42, 0.02, -0.3); g.scale.setScalar(0.0001); f.F.obj.add(g); roses.set(id, { g, k: 0, target: 1, wilt: false, pulse: 0 }); }
  }
  /* 여는 사서 발밑에서 핏물 원판이 번져 나가며 어두워짐 → 세트 바뀜 → 밝아짐 */
  /* 아공간마다 여는 물결 색·세트 강조색 */
  const PLACE_LOOK = { garden: { wave: 0x8a0a1c, light: 0xff2a3a, accent: "#c4283a" }, chance: { wave: 0x2a3cb0, light: 0x6f8cff, accent: "#6f8cff" } };
  function bloodWave(pos, ms, inward, look) {
    look = look || PLACE_LOOK.garden;
    const m = new THREE.MeshBasicMaterial({ color: look.wave, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }), d = new THREE.Mesh(new THREE.CircleGeometry(1, 40), m);
    d.rotation.x = -Math.PI / 2; d.position.set(pos.x, 0.03, pos.z);
    const L = hub.borrowLight(look.light, 9, new THREE.Vector3(pos.x, 1.2, pos.z + 0.4));
    hub.fx.add(d, ms, k => { const e = inward ? 1 - k : k, s = 0.2 + 15 * e * e * (3 - 2 * e); d.scale.setScalar(s); m.opacity = Math.min(1, k * 4) * (inward ? 0.85 : 0.85 * (1 - Math.max(0, k - 0.7) / 0.3)); if (L) L.intensity = Math.sin(Math.PI * k) * 5; },
      () => { d.geometry.dispose(); m.dispose(); L && L.release(); });
  }
  async function setPlace(kind, o = {}) {
    kind = kind || null; if (kind === hub.placeKind) return;
    const ms = o.skip ? 0 : o.fast ? 240 : 720, from = o.from && hub.figures.get(o.from), at = from ? from.F.obj.position : new THREE.Vector3(0, 0, 0);
    if (hub.S && hub.S.onPlace) hub.S.onPlace(kind, { fast: !!o.fast, skip: !!o.skip });   /* 배경음(app.js) */
    hub.debug.placeSwitches = (hub.debug.placeSwitches || 0) + 1;
    if (!kind) for (const r of roses.values()) { r.target = 0; r.wilt = true; }
    const look = PLACE_LOOK[kind || hub.placeKind] || PLACE_LOOK.garden;
    if (ms) { bloodWave(at, ms * 1.6, !kind, look); hub.dim.target = 0.9; if (!o.fast) { hub.camwork.aimAt(at); hub.focus.x = at.x; hub.focus.z = at.z; if (kind) { hub.focus.target = 0.7; hub.camwork.to({ yaw: 0, pitch: 0.24, push: 0.1 }, ms); } } await wait(ms); }
    hub.placeKind = kind; hub.debug.place = kind;
    hub.setFloor(kind ? { kind, accent: look.accent, props: [] } : (hub.floorCfg || {}), true);
    if (!kind) clearRoses();
    if (ms && !o.fast) { hub.focus.target = 0; hub.camwork.home(ms * 1.3); }   /* 여는 사서에게 내려다보며 다가갔다가, 바뀐 무대에서 뒤로 물러나 전체를 보여 준다 */
    hub.dim.target = 0; if (kind && from) { const F = from.F; if (F.act) F.act("Spellcast_Long", { once: true }); }
    if (kind === "garden") bloomRoses();
    if (ms) await wait(ms);
  }
  /* 핏빛 정원 통행세: pay = 바친 적 id, fail = 못 바친 적 id, burst = [{unit,hp}] 터진 꽃 */
  async function placeToll(t = {}, o = {}) {
    for (const id of t.pay || []) { const r = roses.get(id); if (r) r.pulse = 1; const f = hub.figures.get(id); if (f && !o.fast) burst(hub.fx, f.F.obj.position.clone().add(new THREE.Vector3(0, 0.3, 0.3)), 0x9a1024, 6, 0.5); }
    for (const id of t.fail || []) { const r = roses.get(id); if (r) { r.wilt = true; r.target = 0.35; } }
    if (t.fail && t.fail.length && !o.skip) await wait(o.fast ? 120 : 520);
    for (const b of t.burst || []) { const f = hub.figures.get(b.unit), r = roses.get(b.unit); if (r) { r.pulse = 1; r.target = 0; r.wilt = false; }
      if (f) { const p = f.F.obj.position.clone().add(new THREE.Vector3(0, 0.5, 0.2)); burst(hub.fx, p, 0xc4283a, 18, 1.6); flash(hub.fx, p, 0xff3a4a, 1.2); } }
    if ((t.burst || []).length && !o.skip) await wait(o.fast ? 150 : 480);
  }
}
