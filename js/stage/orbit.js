/* 첫 화면 돌려 보기(2026-12-22 큐 양): 빈 곳을 밀면 카메라가 중앙 홀 안을 한 바퀴 돈다.
   좌우로 밀기 = 돌기(놓으면 관성), 위아래 = 높이, 두 손가락 벌리기·휠 = 다가가기, 두 번 톡톡 = 정면.
   세트가 view 를 준다(sets/hall.js): { pivotZ 돌 때 가운데 z, room:{z,r} 카메라가 못 나가는 둥근 방, backZ 뒷벽 앞 한계,
     back:{y, look:[x,y,z]} 화로 뒤에 섰을 때 높이·볼 곳, front 돌릴 때만 보이는 앞쪽 홀 묶음 }
   az 0 · el 0 · zoom 1 이면 원래 카메라와 똑같다(place 가 false 를 돌려주고 손대지 않음). */
import * as THREE from "three";
const PX = 0.0048, PX_EL = 0.0026, EL = [-0.14, 0.5], ZOOM = [0.5, 1], TAU = Math.PI * 2, FRICTION = 3.2, FOLLOW = 14, TAP_MS = 320, TAP_PX = 10;
const clamp = (v, [a, b]) => Math.max(a, Math.min(b, v));

export function createOrbit(canvas, onTap = null) {   /* onTap(x, y): 짧은 탭 자리(캔버스 안 0~1). 참을 돌려주면 두 번 톡톡으로 세지 않는다 */
  const cur = { az: 0, el: 0, zoom: 1 }, tgt = { az: 0, el: 0, zoom: 1 }, pts = new Map(), look = new THREE.Vector3(), pos = new THREE.Vector3();
  let on = false, view = null, vel = 0, lastMove = 0, moved = 0, lastTap = 0, pinch = 0;
  const active = () => !!view && (Math.abs(cur.az) > 1e-3 || Math.abs(cur.el) > 1e-3 || cur.zoom < 0.999);
  const showFront = () => { if (view && view.front) view.front.visible = active(); };
  function snap() { cur.az = tgt.az = cur.el = tgt.el = 0; cur.zoom = tgt.zoom = 1; vel = 0; showFront(); }
  function home() { vel = 0; tgt.az = Math.round(cur.az / TAU) * TAU; tgt.el = 0; tgt.zoom = 1; }
  function setView(v) { view = v || null; snap(); }
  function enable(v) { on = !!v; canvas.style.touchAction = on ? "none" : ""; canvas.style.cursor = on ? "grab" : ""; if (!on) { pts.clear(); home(); } }

  const spread = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  function down(e) {
    if (!on || !view || (e.pointerType === "mouse" && e.button !== 0)) return;
    if (!pts.size) moved = 0;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); vel = 0; tgt.az = cur.az;
    if (pts.size === 2) { pinch = spread(); moved = TAP_PX + 1; }
    try { canvas.setPointerCapture(e.pointerId); } catch (er) {}
    canvas.style.cursor = "grabbing";
  }
  function move(e) {
    const p = pts.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.hypot(dx, dy);
    if (pts.size >= 2) { const s = spread(); if (pinch > 0 && s > 0) tgt.zoom = clamp(tgt.zoom * pinch / s, ZOOM); pinch = s; return; }
    const now = performance.now(), dt = Math.max(8, now - lastMove) / 1000; lastMove = now;
    tgt.az -= dx * PX; tgt.el = clamp(tgt.el + dy * PX_EL, EL);
    vel += (clamp(-dx * PX / dt, [-5, 5]) - vel) * 0.4;
  }
  function up(e) {
    if (!pts.delete(e.pointerId)) return;
    const now = performance.now(); canvas.style.cursor = on && !pts.size ? "grab" : canvas.style.cursor;
    if (pts.size) { vel = 0; return; }
    if (now - lastMove > 90) vel = 0;      /* 멈췄다 놓으면 그 자리 */
    if (e.type === "pointerup" && moved < TAP_PX) { const r = canvas.getBoundingClientRect(), hit = onTap && onTap((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if (hit) lastTap = 0; else if (now - lastTap < TAP_MS) { home(); lastTap = 0; } else lastTap = now; }
  }
  function wheel(e) { if (!on || !view) return; e.preventDefault(); tgt.zoom = clamp(tgt.zoom * Math.exp(e.deltaY * 0.001), ZOOM); }
  const EV = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up], ["wheel", wheel]];
  for (const [k, f] of EV) canvas.addEventListener(k, f, { passive: false });

  function update(dt) {
    if (!view) return;
    if (!pts.size && vel) { tgt.az += vel * dt; vel *= Math.exp(-FRICTION * dt); if (Math.abs(vel) < 0.02) vel = 0; }
    const k = 1 - Math.exp(-(on ? FOLLOW : 8) * dt);
    for (const n of ["az", "el", "zoom"]) { cur[n] += (tgt[n] - cur[n]) * k; if (Math.abs(tgt[n] - cur[n]) < 4e-4) cur[n] = tgt[n]; }
    if (!pts.size && !vel && cur.az === tgt.az && Math.abs(cur.az - Math.round(cur.az / TAU) * TAU) < 1e-6) cur.az = tgt.az = 0;   /* 한 바퀴 돌아 정면이면 0 으로 */
    showFront();
  }
  /* 방 안에서 갈 수 있는 수평 거리: 둥근 벽과 뒷벽 중 가까운 쪽으로 부드럽게 줄어든다 */
  function reach(az, want) {
    const s = Math.sin(az), c = Math.cos(az), d = view.pivotZ - view.room.z, b = d * c;
    const wall = -b + Math.sqrt(Math.max(0, b * b - d * d + view.room.r * view.room.r)), back = c < -1e-3 ? (view.backZ - view.pivotZ) / c : 1e3;
    return Math.pow(Math.pow(want, -8) + Math.pow(wall, -8) + Math.pow(back, -8), -1 / 8);
  }
  /* base:{pos,look} 정면 카메라. 돌려 보는 중이면 cam 을 놓고 true */
  function place(cam, base, swayX = 0) {
    if (!active()) return false;
    const P = base.pos, L = base.look, slope = (P.y - L.y) / (P.z - L.z), py = L.y + (view.pivotZ - L.z) * slope, D = P.z - view.pivotZ, el0 = Math.atan(slope);
    const w = (1 - Math.cos(cur.az)) / 2, b = THREE.MathUtils.smoothstep(w, 0.5, 1), rh = reach(cur.az, D) * D / reach(0, D), B = view.back;
    look.set(0, py, view.pivotZ); pos.set(Math.sin(cur.az) * rh, py + rh * slope, view.pivotZ + Math.cos(cur.az) * rh);
    pos.y = THREE.MathUtils.lerp(pos.y, B.y, b); look.lerp(new THREE.Vector3(...B.look), b);
    pos.y = clamp(pos.y + rh * (Math.tan(el0 + cur.el) - slope), [0.8, 7]);
    const z = THREE.MathUtils.lerp(cur.zoom, Math.max(cur.zoom, 0.86), b); pos.sub(look).multiplyScalar(z).add(look);
    look.y += (1 - z) * 2.6 * (1 - b);      /* 다가가면 바닥 말고 화로 불꽃 쪽을 본다 */
    pos.x += Math.cos(cur.az) * swayX; pos.z -= Math.sin(cur.az) * swayX;
    cam.position.copy(pos); cam.lookAt(look); return true;
  }
  function dispose() { for (const [k, f] of EV) canvas.removeEventListener(k, f); }
  return { enable, setView, snap, home, update, place, active, dispose, state: cur, target: tgt, get on() { return on; } };
}
