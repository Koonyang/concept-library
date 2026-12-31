/* 개념의 서고 — 전투 컷신(2026-12-31 큐 양: "아예 컷씬도 있으면 멋있겠네"). 규칙과 무관한 그림.
     boss     우두머리 등장: 빈 자리 가까이 → 책장이 모여 몸이 되는 것을 돌며 봄 → 물러나며 제자리(entrance.js 가 부름)
     big      적의 큰 일격: 얼굴로 확 다가감. 책장 바람이 뒤로 몰아치고, 두르고 있던 기운이 몸속으로 빨려 듦 → 풀리며 돌진으로 이어짐
     legend   전설 책장: 사서가 띄운 책장 한 장이 펼쳐져 낱장 고리가 되고, 고리가 손으로 빨려 듦
     fall     마지막 사서가 쓰러짐: 불이 잦아드는 동안 마지막 책장 한 장이 내려와 홀로 남음(패배)
     imprint  각인 고르기: 카메라가 사서를 휘감아 들어오고 허공에 펼친 책 중 하나를 집음(choose.js)
     finale   마지막 적: 쓰러진 몸을 낮게 돌며 책장이 책으로 엮이는 것을 봄 → 책이 떠올라 사서에게 → 품에 받아 안음(stage-play.js killUnit)
   카메라는 cutCam 하나가 평소 카메라 위에 섞인다(k 0~1). 시계는 무대 틱(실제 시간): quick() 이면 QUICK 배로, skip() 이면 그 자리에서 끝.
   화면 쪽(위아래 띠·이름)은 hub.S.onCut(정보|null) 로 알린다. 가리는 유닛은 도는 동안만 숨긴다 */
import * as THREE from "three";
import { pages } from "./entrance.js";
import { sheet } from "./unravel.js";
import { glowMat } from "./legend.js";
import { burst } from "./fx.js";
import { installChoose } from "./choose.js";

const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x, sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, seg = (t, a, b) => cl((t - a) / (b - a)), out = x => 1 - Math.pow(1 - cl(x), 4), mix = (a, b, k) => a + (b - a) * k;
export const CUT_MS = { boss: 1900, big: 1050, legend: 1450, carry: 1500, fall: 2300 }, QUICK = 4;
const Y = new THREE.Vector3(0, 1, 0);

/* 책장 바람: 카메라 앞(인물 뒤)을 가로질러 흐르는 낱장. 빠르기 선 대신 */
function wind(fx, cam, dir, colors, far) {
  const N = 34, B = pages(N, colors), _ = B.I.material.emissive.set(0x2a2016), L = Array.from({ length: N }, (_, i) => ({ x: ((i * 0.618) % 1) * 7 - 3.5, y: ((i * 0.382 + 0.13) % 1) * 2.7 - 1.35, z: -far - 0.5 - ((i * 0.71) % 1) * 1.3, v: 6 + ((i * 0.37) % 1) * 6, r: i * 1.7 }));
  let a = 0, t = 0; const e = fx.add(B.I, Infinity, (_k, dt) => { t += dt; B.I.position.copy(cam.position); B.I.quaternion.copy(cam.quaternion);
    L.forEach((p, i) => { const x = ((p.x + dir * p.v * t + 3.5) % 7 + 7) % 7 - 3.5; B.put(i, x, p.y + 0.08 * Math.sin(t * 5 + p.r), p.z, 0.5 * Math.sin(t * 7 + p.r), p.r + t * 5, dir * 1.35, a * (0.8 + (i % 3) * 0.35)); }); B.I.instanceMatrix.needsUpdate = true; }, B.done);
  return { e, set(k) { a = k; } };
}
/* 띄운 책장 한 장: 종이 + 뒤에 번지는 테 */
function pageCard(color, op = 0.4) {
  const g = new THREE.Group(), pm = new THREE.MeshStandardMaterial({ color: 0xf0e6cc, emissive: 0x4a3a20, flatShading: true, transparent: true }), gm = glowMat(color, op);
  const p = new THREE.Mesh(sheet, pm), b = new THREE.Mesh(sheet, gm); b.scale.set(1.16, 1.12, 0.6); b.position.z = -0.012; g.add(p, b); return { g, done() { pm.dispose(); gm.dispose(); } };
}
export const warmCuts = fx => { const c = pageCard(0xffffff); fx.add(c.g); };

export function installCuts(hub) {
  const cc = { k: 0, pos: new THREE.Vector3(), look: new THREE.Vector3(), roll: 0 }, q0 = new THREE.Quaternion(), hid = new Set(); let run = null;
  hub.debug.cut = { n: 0, live: null, log: [], k: 0 };
  /* 평소 카메라가 정해진 다음 덧씌움(stage.js placeCamera) */
  hub.placeCut = cam => { hub.debug.cut.k = cc.k; if (cc.k <= 0) return; q0.copy(cam.quaternion); const k = cc.k; cam.position.lerp(cc.pos, k); cam.lookAt(cc.look); if (cc.roll) cam.rotateZ(cc.roll); if (k < 1) cam.quaternion.slerpQuaternions(q0, cam.quaternion.clone(), k); };
  const face = f => Math.sign(Math.sin(f.homeRy || 0)) || (f.side === "ally" ? 1 : -1), tall = f => Math.min(2.4, f.F.height * (f.entering || f.F.obj.scale.y));
  /* 인물 p(발밑)를 보는 자리. az 앞(+)·옆, el 높이, d 키 대비 거리, h 볼 높이(키 비율), dx 보는 방향으로 비켜 봄(이름 자리) */
  function shot(p, H, s, { az = 0.5, el = 0.08, d = 1.2, h = 0.7, dx = 0, roll = 0 }) {
    cc.look.set(p.x + s * dx * H, p.y + H * h, p.z); cc.pos.set(Math.sin(az * s) * Math.cos(el), Math.sin(el), Math.cos(az * s) * Math.cos(el)).multiplyScalar(d * H).add(cc.look); cc.pos.y = Math.max(0.25, cc.pos.y); cc.roll = roll * s; }
  /* 카메라와 인물 사이를 막는 유닛은 숨긴다 */
  function clear(keep) { if (cc.k < 0.45) return unhide(); for (const f of hub.figures.values()) if (f.ring && f.ring.visible) { f.ring.visible = false; hid.add(f.ring); } const a = cc.pos, b = cc.look, ab = b.clone().sub(a).setY(0), L = ab.length() || 1;
    for (const f of hub.figures.values()) { const o = f.F.obj; if (keep.includes(f) || !o.visible || hid.has(o)) continue; const v = o.position.clone().sub(a).setY(0), u = v.dot(ab) / (L * L), off = v.addScaledVector(ab, -u).length(); if (u > -0.1 && u < 0.92 && off < 0.75) { o.visible = false; hid.add(o); } } }
  function unhide() { for (const f of hub.figures.values()) { if (hid.has(f.F.obj)) f.F.obj.visible = !f.dead; if (f.ring && hid.has(f.ring)) f.ring.visible = !f.dead; } hid.clear(); }
  /* step(t ms) 를 끝까지 돌린다. ctl = {quick(), skip()} */
  function play(kind, ms, step, end, ctl = {}, info = {}) {
    if (run) run.stop();
    return new Promise(res => { let t = 0, tick, guard; const r = run = { kind, hurry: false, stop };
      function stop() { if (run !== r) return; run = null; clearTimeout(guard); hub.tickers.delete(tick); cc.k = 0; unhide(); try { end && end(); } catch (e) { console.warn(e); } hub.debug.cut.live = null; if (hub.S && hub.S.onCut) hub.S.onCut(null); res(); }
      tick = dt => { t += dt * 1000 * (r.hurry || ctl.quick && ctl.quick() ? QUICK : 1); if (t >= ms || ctl.skip && ctl.skip()) return stop(); hub.debug.cut.t = t; try { step(t); } catch (e) { console.warn("[stage] 컷신", kind, e); stop(); } };
      hub.debug.cut.n++; hub.debug.cut.live = kind; hub.debug.cut.log.push(kind); if (hub.S && hub.S.onCut) hub.S.onCut({ kind, ms, ...info }); step(0); hub.tickers.add(tick); guard = hub.debug.cut.byHand || ms === Infinity ? 0 : setTimeout(stop, ms * 3 + 2000); });   /* 그리기가 멈춰도 전투는 이어진다 */
  }
  const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  hub.cutHurry = () => { if (run) run.hurry = true; }; hub.cutStop = soft => { if (run) (soft && run.leap || run.stop)(); };
  installChoose(hub, { play, cc, shot, tall, face, still, now: () => run });

  /* ---------- 우두머리 등장 ---------- */
  hub.cutBoss = (f, info) => { const H = tall(f), s = face(f);
    return play("boss", CUT_MS.boss, t => { const k = t / CUT_MS.boss, e = sm(k / 0.75); cc.k = 1 - sm(seg(t, 1450, CUT_MS.boss));
      shot(f.home, H, s, { az: mix(0.5, 0.08, e), el: mix(0.05, 0.12, e), d: mix(1.15, 1.75, e), h: mix(0.35, 0.62, sm(k / 0.55)), dx: 0.32, roll: mix(0.07, 0, e) }); clear([f]); }, null, {}, { ...info, side: s }); };

  /* ---------- 얼굴로 다가가는 컷인 둘 ---------- */
  hub.cutIn = async (id, kind, ctl = {}, info = {}) => {
    const f = hub.figures.get(id); if (!f || f.dead || !f.F.obj.visible || still()) return; hub.gestStop(4); hub.enterFinish();
    const H = tall(f), s = face(f), p = f.F.obj.position, pal = f.look.palette, ry = f.F.obj.rotation.y, big = kind === "big", ms = CUT_MS[kind], fxs = []; f.F.obj.rotation.y = f.homeRy;
    const W = wind(hub.fx, hub.cam, -s, big ? [0x7a1f16, 0x3a1a1c] : [pal.accent, 0xc8860a], (big ? 1.15 : 1.3) * H); fxs.push(W.e); hub.dim.target = big ? 0.75 : 0.65;
    let step; if (ctl.onCue) ctl.onCue("cutWind");
    if (big) { let hit = false; hub.gestPlay(id, "loom"); const C = f.charge, y0 = 1;
      step = t => { const into = sm(seg(t, 300, 640)), go = seg(t, 800, ms); cc.k = out(t / 200) * (1 - sm(go)); W.set(sm(t / 160) * (1 - go));
        shot(p, H, s, { az: mix(0.5, 0.26, t / ms), el: 0.03, d: mix(1.42, 1.12, sm(t / 640)) + 0.12 * out(seg(t, 640, 760)), h: 0.64, dx: 0.3, roll: mix(-0.1, -0.05, t / ms) });
        if (C && f.charge === C) C.scale.set(1.25 - 1.0 * into, y0 + 0.25 * into, 1.25 - 1.0 * into);
        if (into >= 1 && !hit) { hit = true; if (f.charge) hub.setCharging(id, false); hub.camShake.amp = Math.max(hub.camShake.amp, 0.07); burst(hub.fx, p.clone().add(new THREE.Vector3(0, H * 0.6, 0)), 0xc23a1e, 14, 1.1); if (ctl.onCue) ctl.onCue("cutBig"); } clear([f]); };
    } else { const card = pageCard(0xc8860a), N = 22, R = pages(N, [pal.accent, 0xd9a441]), at = p.clone().add(new THREE.Vector3(s * H * 0.44, 0, H * 0.16)), hand = new THREE.Vector3(); let open = false, took = false; R.I.material.emissive.set(0x5a3c12);
      fxs.push(hub.fx.add(card.g, Infinity, () => {}, card.done), hub.fx.add(R.I, Infinity, () => {}, R.done)); f.F.act("Spellcast_Raise", { once: true, speed: 0.75, fadeMs: 120 }); if (f.F.face) f.F.face(null);
      step = t => { const rise = out(t / 420), spin = seg(t, 0, 560), ring = sm(seg(t, 520, 800)), into = seg(t, 980, 1220), go = seg(t, 1230, ms); cc.k = out(t / 220) * (1 - sm(go)); W.set(sm(seg(t, 480, 760)) * (1 - go));
        shot(p, H, s, { az: mix(0.15, 0.5, sm(t / 1100)), el: mix(0.16, 0.04, sm(t / 900)), d: mix(1.55, 1.15, sm(t / 700)), h: 0.72, dx: 0.3, roll: mix(0.05, -0.03, t / ms) });
        hand.copy(at).setY(H * mix(0.3, 0.66, rise)); card.g.position.copy(hand); card.g.rotation.set(0, 0.3 * s + (1 - sm(spin)) * 7, 0.08 * s); card.g.scale.setScalar(Math.max(0.001, H * 0.95 * rise * (1 - ring)));
        for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + t / 420, r = H * 0.52 * ring * (1 - into * into); R.put(i, hand.x + Math.cos(a) * r * 0.55, hand.y + Math.sin(a) * r, hand.z - 0.1 - Math.cos(a) * r * 0.5 * s, 0, 0.7 * s, a, H * 0.38 * ring * (1 - 0.85 * into * into) * (into < 1 ? 1 : 0)); } R.I.instanceMatrix.needsUpdate = true;
        if (ring > 0 && !open) { open = true; if (ctl.onCue) ctl.onCue("cutOpen"); } if (into >= 1 && !took) { took = true; burst(hub.fx, hand, 0xd08a10, 16, 1.2); hub.camShake.amp = Math.max(hub.camShake.amp, 0.05); if (ctl.onCue) ctl.onCue("cutTake"); } clear([f]); }; }
    return play(kind, ms, step, () => { fxs.forEach(e => hub.fx.kill(e)); if (big && f.charge) hub.setCharging(id, false); hub.dim.target = 0; if (!f.dead) f.F.obj.rotation.y = ry; hub.gestStop(3); if (!big && !f.dead) f.F.act("Idle", { fadeMs: 80 }); }, ctl, { ...info, side: s });
  };

  /* ---------- 마지막 사서가 쓰러짐 ---------- 흩날린 책장이 내려앉고 서고의 불이 잦아드는 동안, 마지막 한 장이 천천히 내려와 홀로 남는다 */
  hub.cutFall = (f, ctl) => { const p = f.F.obj.position.clone(), H = tall(f), s = face(f), ms = CUT_MS.fall, card = pageCard(new THREE.Color(f.look.palette.accent).getHex(), 0.2), at = new THREE.Vector3(), e = hub.fx.add(card.g, Infinity, () => {}, card.done);
    return play("fall", ms, t => { const q = seg(t, 200, 1650), y = H * 1.15 * (1 - q) * (1 - 0.25 * q), sway = Math.sin(q * 11) * 0.2 * (1 - q), lie = sm(seg(q, 0.8, 1)), u = sm(t / ms); at.set(p.x + sway, 0.045 + y, p.z + 0.25 + 0.06 * Math.sin(q * 7) * (1 - q)); cc.k = sm(t / 380);
      card.g.position.copy(at); card.g.rotation.set(mix(-1.0 + 0.45 * Math.sin(q * 9), -Math.PI / 2, lie), sway * 1.5, mix(sway * 2.4, 0.35, lie)); card.g.scale.setScalar(H * 0.95 * sm(seg(t, 200, 420))); hub.dim.target = 0.35 + 0.65 * sm(seg(t, 500, 1700));
      at.setY(at.y * 0.8); shot(at, H, s, { az: mix(-0.5, -0.15, u), el: mix(0.12, 0.62, sm(seg(t, 300, 1700))), d: mix(1.6, 0.95, u), h: 0, roll: mix(0.06, -0.03, u) }); clear([f]); }, () => { hub.fx.kill(e); }, ctl); };

  /* ---------- 마지막 적이 책이 되어 사서 손에 ---------- 앞(weave) 뒤(carry) 둘로. pos = 쓰러진 자리 */
  hub.cutWeave = async (f, bookMs, wait, ctl, turn) => { let book = null; const p = f.F.obj.position.clone(), H = Math.min(1.9, tall(f)), s = face(f), ms = wait + bookMs * 0.62 + 160;
    await play("finale", ms, t => { if (t >= wait && !book) book = turn(); const u = t / ms, b = seg(t, wait, wait + bookMs * 0.47), dn = sm(seg(t, wait + bookMs * 0.42, wait + bookMs * 0.62)); cc.k = sm(t / 420); hub.dim.target = 0.25;
      shot(p, H, s, { az: mix(-0.35, 0.75, sm(u)), el: mix(0.14, 0.3, dn), d: mix(2.3, 1.95, sm(b)) - 0.35 * dn, h: 0.25 + 0.75 * sm(b) * (1 - dn), dx: 0, roll: mix(0.05, 0, sm(u)) }); clear([f]); }, () => { book = book || turn(); }, ctl); return book; };
  hub.cutCarry = (g, f, ctl) => { const a = g.position.clone(), H = tall(f), s = Math.sign(a.x - f.F.obj.position.x) || 1, p = f.F.obj.position, ry = Math.atan2(a.x - p.x, a.z - p.z + 1.2), end = p.clone().add(new THREE.Vector3(Math.sin(ry) * 0.34, H * 0.42, Math.cos(ry) * 0.34)); let got = false; f.F.obj.rotation.y = ry; f.F.act("Idle", { fadeMs: 120 });
    const ms = CUT_MS.carry, mid = new THREE.Vector3(), m2 = new THREE.Vector3();
    return play("carry", ms, t => { const k = sm(seg(t, 60, 820)), hold = seg(t, 820, 1150), go = seg(t, 1120, ms); g.position.lerpVectors(a, end, k); g.position.y += Math.sin(Math.PI * k) * 0.55 - 0.1 * k; g.scale.setScalar(Math.max(0.001, mix(1, 0.5, k) * (1 - sm(seg(t, 1000, 1250))))); g.rotation.x = 0.9 * k;
      if (t > 560 && !got) { got = true; f.F.act("Interact", { once: true, speed: 1.1, fadeMs: 90 }); if (ctl.onCue) ctl.onCue("slot"); }
      /* 책을 따라가다 사서에게 */ mid.copy(g.position).setY(0); m2.copy(p); const w = sm(seg(t, 250, 900)); mid.lerp(m2, w); shot(mid, mix(1.9, H, w), s, { az: mix(0.75, 0.5, w), el: mix(0.3, 0.1, w), d: mix(1.6, 1.5, w), h: mix(0.25, 0.62, w), dx: 0.1 * w }); cc.k = 1 - sm(go); hub.dim.target = 0.25 * (1 - hold); clear([f]); },
      () => { hub.dim.target = 0; g.visible = false; if (!f.dead) f.F.act("Idle", { fadeMs: 120 }); }, ctl); };
}
