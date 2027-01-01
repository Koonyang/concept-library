/* 개념의 서고 — 전투 컷신(2026-12-31 큐 양: "아예 컷씬도 있으면 멋있겠네"). 규칙과 무관한 그림.
     boss     우두머리 등장: 빈 자리에 그 손님의 책이 떠 표지를 보임 → 떨다가 바닥에 내리꽂혀 펼쳐지고, 넘어가는 책장 속에서 낱장이 솟아 몸이 됨 → 물러나며 제자리(entrance.js 가 부름)
     big·legend  시전(적의 큰 일격 / 전설·최상급 책장): 달려가 휘두르기 직전에 멈추고 그 책장이 화면의 주인공으로 뜬다(castpage.js).
              들어옴(사서 것은 손에서 돌며 떠오르고, 적의 것은 위에서 내리찍힘) → 주사위가 하나씩 찍힘 → 읽을 멈춤 → 화면을 덮고 종류대로 갈라짐 → 그 틈으로 실제 타격(stage-play.js)
     fall     마지막 사서가 쓰러짐: 불이 잦아드는 동안 마지막 책장 한 장이 내려와 홀로 남음(패배)
     imprint  각인 고르기: 카메라가 사서를 휘감아 들어오고 허공에 펼친 책 중 하나를 집음(choose.js)
     finale   마지막 적: 쓰러진 몸을 낮게 돌며 책장이 책으로 엮이는 것을 봄 → 바닥에 놓인 책 → 카메라가 물러나며 사서들의 승리 몸짓으로(stage-play.js killUnit)
   카메라는 cutCam 하나가 평소 카메라 위에 섞인다(k 0~1). 시계는 무대 틱(실제 시간): quick() 이면 QUICK 배로, skip() 이면 그 자리에서 끝.
   화면 쪽(위아래 띠·이름)은 hub.S.onCut(정보|null) 로 알린다. 가리는 유닛은 도는 동안만 숨긴다 */
import * as THREE from "three";
import { pages } from "./entrance.js";
import { sheet } from "./unravel.js";
import { glowMat } from "./legend.js";
import { burst } from "./fx.js";
import { installChoose, tome, gleam } from "./choose.js";
import { makePage, prepPage, warmPage } from "./castpage.js";

const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x, sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, seg = (t, a, b) => cl((t - a) / (b - a)), out = x => 1 - Math.pow(1 - cl(x), 4), mix = (a, b, k) => a + (b - a) * k;
export const BOSS_SLOW = 1.6;   /* 우두머리 등장 전체 박자(2027-01-01 큐 양: 카메라 템포가 너무 빠름). 아래 cutBoss 와 entrance.js 의 시각표는 이 배수를 곱하기 전 값 */
export const CUT_MS = { boss: 2500 * BOSS_SLOW, big: 1500, legend: 1750, fall: 2300 }, REST_MS = 750, AWAY_MS = 560, QUICK = 4, BOOK_MS = 850, CAST = { stamp: 470, gap: 130, rush: 250, fill: 4.3 };   /* 시전: 첫 주사위가 찍히는 때 · 주사위 사이 · 화면을 덮는 데 · 덮었을 때 배율. BOOK_MS 우두머리의 책이 펼쳐지는 때. REST_MS 떨어진 책이 바닥에 놓여 있는 시간, AWAY_MS 그다음 카메라가 물러나는 시간 */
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
export const warmCuts = fx => { const c = pageCard(0xffffff), g = gleam(0xffffff, 1, 0); g.put(new THREE.Vector3(), 0.1, 1, 0); fx.add(c.g); fx.add(g.g); warmPage(fx); };

export function installCuts(hub) {
  const cc = { k: 0, pos: new THREE.Vector3(), look: new THREE.Vector3(), roll: 0 }, q0 = new THREE.Quaternion(), hid = new Set(); let run = null;
  hub.debug.cut = { n: 0, live: null, log: [], k: 0 };
  /* 평소 카메라가 정해진 다음 덧씌움(stage.js placeCamera) */
  hub.cutNear = 0; hub.placeCut = cam => { hub.debug.cut.k = cc.k; { const n = cc.k > 0.6 && hub.cutNear || 0.1; if (cam.near !== n) { cam.near = n; cam.updateProjectionMatrix(); } } if (cc.k <= 0) return; q0.copy(cam.quaternion); const k = cc.k; cam.position.lerp(cc.pos, k); cam.lookAt(cc.look); if (cc.roll) cam.rotateZ(cc.roll); if (k < 1) cam.quaternion.slerpQuaternions(q0, cam.quaternion.clone(), k); };
  const face = f => Math.sign(Math.sin(f.homeRy || 0)) || (f.side === "ally" ? 1 : -1), tall = f => Math.min(2.4, f.F.height * (f.entering || f.F.obj.scale.y));
  /* 인물 p(발밑)를 보는 자리. az 앞(+)·옆, el 높이, d 키 대비 거리, h 볼 높이(키 비율), dx 보는 방향으로 비켜 봄(이름 자리) */
  function shot(p, H, s, { az = 0.5, el = 0.08, d = 1.2, h = 0.7, dx = 0, roll = 0 }) {
    cc.look.set(p.x + s * dx * H, p.y + H * h, p.z); cc.pos.set(Math.sin(az * s) * Math.cos(el), Math.sin(el), Math.cos(az * s) * Math.cos(el)).multiplyScalar(d * H).add(cc.look); cc.pos.y = Math.max(0.25, cc.pos.y); cc.roll = roll * s; }
  /* 컷신 카메라의 흔들림(평소 camShake 는 컷신이 덮어써 안 보인다). shot 다음에 부른다 */
  function quake(a, t) { if (a < 1e-4) return; const x = a * Math.sin(t / 13), y = a * Math.sin(t / 9 + 1); cc.pos.x += x; cc.look.x += x * 0.6; cc.pos.y += y; cc.look.y += y; }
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
  hub.cutHurry = () => { if (run) run.hurry = true; }; hub.cutStop = soft => { if (run) (soft && run.leap || run.stop)(); if (!soft && hub.castLive) hub.castLive.kill(); };
  installChoose(hub, { play, cc, shot, tall, face, still, now: () => run, quake });

  /* ---------- 우두머리 등장 ---------- */
  /* 떠서 표지를 보임 → 더 떠오르며 떨고 틈으로 빛이 샘 → 내리꽂혀 펼쳐짐(바닥 종이가 밀려나고 빛이 솟음) → 책장이 촤르륵 넘어가며 그 속에서 낱장이 솟아 몸이 됨(entrance.js gather from) */
  hub.cutBoss = (f, info) => { const H = tall(f), s = face(f), url = hub.coverUrl && hub.coverUrl(), B = url ? tome(url, 0x4a2a22) : null, lamp = hub.fx.light && hub.fx.light(0xffd9a0, 6, f.home.clone().add(new THREE.Vector3(0.6 * s, H * 1.1, H * 1.3))); hub.dim.target = 0.5;
    const L = BOOK_MS, N = 30, G = B && pages(N, [f.look.palette.accent]), GL = B && gleam(0xffcf7a, 7, 0.75), E = B ? [hub.fx.add(B.g, Infinity, () => {}, B.done), hub.fx.add(G.I, Infinity, () => {}, G.done), hub.fx.add(GL.g, Infinity, () => {}, GL.done)] : [], at = new THREE.Vector3(); let cue = 0;
    if (B) { G.I.position.copy(f.home); GL.g.visible = false; }
    return play("boss", CUT_MS.boss, ms => { const t = ms / BOSS_SLOW, T = CUT_MS.boss / BOSS_SLOW, go = sm(seg(t, T - 600, T)), body = sm(seg(t, L + 60, L + 800)), low = sm(seg(t, L - 120, L + 50)) * (1 - sm(seg(t, L + 300, L + 850))), wound = sm(seg(t, L - 300, L - 130)), fall = Math.pow(seg(t, L - 110, L), 2), hit = t >= L ? Math.exp(-(t - L) / 85) : 0; cc.k = 1 - go; hub.dim.target = 0.5 * (1 - body); if (lamp) lamp.intensity = (3 * sm(t / 200) + 6 * hit) * (1 - body);
      shot(f.home, H, s, { az: mix(0.5, 0.08, sm(t / (T * 0.8))), el: mix(0.05, 0.12, body) + 0.42 * low, d: mix(1.35, 1.8, body) + 0.35 * low - 0.12 * sm(t / L) * (1 - body) - 0.1 * wound * (1 - fall) + 0.14 * hit, h: 0.6 + 0.07 * wound * (1 - low) - 0.36 * low, dx: 0.36, roll: mix(0.06, 0, body) }); quake(0.06 * H * hit + 0.004 * H * wound * (1 - fall), t);
      if (B) { const up = out(t / 380), op = mix(0.2 * wound, 1, fall), off = sm(seg(t, L + 480, L + 850)), k = H * 0.6 * up * (1 - off) * (1 + 0.12 * hit), shiver = wound * (1 - fall);
        B.g.position.set(f.home.x + 0.01 * H * shiver * Math.sin(t * 0.19), mix(H * (mix(0.3, 0.58, up) + 0.13 * wound + 0.015 * Math.sin(t / 260)), 0.1, fall), f.home.z + 0.12); B.g.rotation.set(mix(-0.06 + 0.16 * wound, -1.5, fall), s * mix(0.32, 0.2, t / L) + (1 - up) * 5 * s, 0.05 * s * (1 - fall) + 0.02 * shiver * Math.sin(t * 0.23)); B.open(op); B.glow(0.5 * shiver + hit);
        { const x = seg(t, L - 20, L + 700); B.flip(3.4 * (1 - (1 - x) * (1 - x)), x > 0 && x < 1 && off < 1); } B.g.scale.set(Math.max(1e-3, k * 1.5), Math.max(1e-3, k), Math.max(1e-3, k));
        at.copy(B.g.position); at.y += 0.06 * H; at.z += mix(0.16, 0.05, fall) * H; at.x += 0.2 * H * (1 - fall);   /* 떠 있을 땐 벌어진 오른쪽 틈에서 */ GL.put(at, H * mix(0.42, 0.72, fall), t < L ? 0.85 * shiver : Math.min(1, 0.55 * (1 - sm(seg(t, L + 350, L + 800))) + 0.5 * hit), t);
        for (let i = 0; i < N; i++) { const r1 = (i * 0.618) % 1, r2 = (i * 0.37) % 1, q = cl((t - L) / (380 + 260 * r2)), a = i * 2.39996, r = H * (0.45 + (0.5 + 0.75 * r1) * (1 - Math.pow(1 - q, 3))); G.put(i, Math.cos(a) * r, 0.03 + H * (0.3 + 0.35 * r2) * 2.6 * q * (1 - q), Math.sin(a) * r * 0.9 + 0.1, Math.PI / 2 + (1 - q) * Math.sin(q * 11 + i) * 1.5, a, q * 5, t < L ? 0 : H * 0.42 * (1 - sm(seg(t, L + 620, L + 950)))); } G.I.instanceMatrix.needsUpdate = true;
        if (info.onCue) { if (cue < 1 && t > L - 300) { cue = 1; info.onCue("bossWind"); } if (cue < 2 && t > L - 15) { cue = 2; info.onCue("bossLand"); } if (cue < 3 && t > L + 40) { cue = 3; info.onCue("bossPages"); } } }
      clear([f]); }, () => { E.forEach(e => hub.fx.kill(e)); if (lamp) lamp.release(); hub.dim.target = 0; }, {}, { ...info, side: s }); };

  /* ---------- 시전: 책장이 주인공 ---------- info.face = castpage.js 의 책장 앞면 */
  const faceOf = (kind, info) => info.face || { key: "", name: info.title || "", foe: kind === "big", dice: [] };
  hub.castPrep = face => { if (!still()) prepPage(hub, face); };
  hub.cutIn = async (id, kind, ctl = {}, info = {}) => {
    const f = hub.figures.get(id); if (!f || f.dead || !f.F.obj.visible || still()) return; hub.gestStop(4); hub.enterFinish();
    const H = tall(f), s = face(f), p = f.F.obj.position, pal = f.look.palette, ry = f.F.obj.rotation.y, big = kind === "big", ms = CUT_MS[kind], F = faceOf(kind, info), n = F.dice.length, dim0 = hub.dim.target, P = prepPage(hub, F);
    if (!P.done) await Promise.race([P.ready, new Promise(r => setTimeout(r, 250))]); if (f.dead || hub.figures.get(id) !== f || ctl.skip && ctl.skip()) return;
    const page = makePage(hub, F), W = wind(hub.fx, hub.cam, -s, big ? [0x7a1f16, 0x3a1a1c] : [pal.accent, 0xc8860a], 1.5 * H), cue = nm => { if (ctl.onCue) ctl.onCue(nm); }, C = f.charge, go = ms - CAST.rush; let landed = false, stamped = 0, last = 0, rushed = false;
    f.F.obj.rotation.y = f.homeRy; hub.dim.target = 0.82; f.F.act(big ? "Idle" : "Spellcast_Raise", { once: !big, speed: 0.6, fadeMs: 120 }); cue(big ? "castFoe" : "castPage");
    /* 책장이 놓이는 자리: 가운데에서 쓴 쪽 반대로 조금. 쓴 쪽은 그 옆에 작게 */
    const X = 0.12 * s, step = t => { last = t; const land = big ? 250 : 430, k = cl(t / land), hold = seg(t, land, go), pull = sm(seg(t, go - 60, go + 40)), r = cl((t - go - 40) / (CAST.rush - 70)), rush = r * r * (2.2 - 1.2 * r);
      const covered = r >= 1; cc.k = covered ? 0 : sm(t / 200); W.set(sm(t / 240) * (1 - r));
      shot(p, H, s, { az: mix(0.5, 0.3, sm(t / ms)), el: 0.05, d: mix(2.6, 2.3, t / ms), h: 0.6, dx: 1.05, roll: 0.04 * (1 - sm(t / ms)) }); if (covered) unhide(); else for (const x of hub.figures.values()) for (const o of [x !== f && x.F.obj, x.ring]) if (o && o.visible && cc.k > 0.3) { o.visible = false; hid.add(o); }
      const jolt = landed ? Math.exp(-(t - land) / 70) : 0, bump = Math.max(0, ...F.dice.map((_, i) => { const u = t - CAST.stamp - i * CAST.gap - 90; return u < 0 ? 0 : Math.exp(-u / 60); }));
      let q; if (big) { const e = k * k * k; q = { x: X, y: mix(0.42, 0, e), h: mix(1.9, 0.93, e), rz: mix(0.34, 0.045, e) + 0.03 * jolt * Math.sin(t / 14), rx: mix(-0.7, 0, e), o: cl(t / 90) }; }
      else { const e = out(k); q = { x: mix(-0.62 * s, X, e), y: mix(-0.12, 0, e) + 0.1 * Math.sin(Math.PI * e), h: mix(0.12, 0.93, e), ry: (1 - e) * -s * Math.PI * 3, rz: mix(0.5 * s, -0.035 * s, e), o: cl(t / 60) }; }
      if (k >= 1) { q.h *= 1 + 0.035 * hold - 0.045 * pull * (1 - r) - 0.03 * jolt * (big ? 1 : 0.4) - 0.012 * bump; q.ry = (0.13 - 0.2 * hold) * s * (1 - rush); q.rz *= 1 - 0.5 * hold; q.rz *= 1 - rush; q.halo = sm((t - land) / 160) * (0.75 + 0.25 * pull); }
      if (r > 0) { const h1 = CAST.fill; q.h = Math.exp(mix(Math.log(q.h), Math.log(h1), rush)); const c = page.focus; q.x = mix(q.x, 0, rush) - c[0] * q.h * rush; q.y = mix(q.y, 0, rush) - c[1] * q.h * rush; q.halo = 0; }
      page.set(q); F.dice.forEach((_, i) => { const u = (t - CAST.stamp - i * CAST.gap) / 90; page.stamp(i, u); if (u >= 1 && stamped === i) { stamped++; cue("castDie" + Math.min(3, i + 1)); } });
      if (k >= 1 && !landed) { landed = true; if (big) { hub.camShake.amp = Math.max(hub.camShake.amp, 0.09); cue("castLand"); } }
      if (big && C && f.charge === C) C.scale.setScalar(Math.max(0.05, 1.25 * (1 - sm(seg(t, land, land + 500)))));
      if (t >= go && !rushed) { rushed = true; cue("castGo"); } };
    return play(kind, ms, step, () => { hub.fx.kill(W.e); const ok = last > go && !(ctl.skip && ctl.skip()) && !f.dead; if (ok) page.tear(CAST.fill); else page.kill(); if (f.charge && big) hub.setCharging(id, false); hub.dim.target = dim0; if (!f.dead) { f.F.obj.rotation.y = ry; if (!big) f.F.act("Idle", { fadeMs: 60 }); } hub.gestStop(3); }, ctl, { ...info, title: "", side: s });
  };

  /* ---------- 마지막 사서가 쓰러짐 ---------- 흩날린 책장이 내려앉고 서고의 불이 잦아드는 동안, 마지막 한 장이 천천히 내려와 홀로 남는다 */
  hub.cutFall = (f, ctl) => { const p = f.F.obj.position.clone(), H = tall(f), s = face(f), ms = CUT_MS.fall, card = pageCard(new THREE.Color(f.look.palette.accent).getHex(), 0.2), at = new THREE.Vector3(), e = hub.fx.add(card.g, Infinity, () => {}, card.done);
    return play("fall", ms, t => { const q = seg(t, 200, 1650), y = H * 1.15 * (1 - q) * (1 - 0.25 * q), sway = Math.sin(q * 11) * 0.2 * (1 - q), lie = sm(seg(q, 0.8, 1)), u = sm(t / ms); at.set(p.x + sway, 0.045 + y, p.z + 0.25 + 0.06 * Math.sin(q * 7) * (1 - q)); cc.k = sm(t / 380);
      card.g.position.copy(at); card.g.rotation.set(mix(-1.0 + 0.45 * Math.sin(q * 9), -Math.PI / 2, lie), sway * 1.5, mix(sway * 2.4, 0.35, lie)); card.g.scale.setScalar(H * 0.95 * sm(seg(t, 200, 420))); hub.dim.target = 0.35 + 0.65 * sm(seg(t, 500, 1700));
      at.setY(at.y * 0.8); shot(at, H, s, { az: mix(-0.5, -0.15, u), el: mix(0.12, 0.62, sm(seg(t, 300, 1700))), d: mix(1.6, 0.95, u), h: 0, roll: mix(0.06, -0.03, u) }); clear([f]); }, () => { hub.fx.kill(e); }, ctl); };

  /* ---------- 마지막 적이 책이 됨 ---------- */
  hub.cutWeave = (f, bookMs, wait, ctl, turn) => { let book = null; const p = f.F.obj.position.clone(), H = Math.min(1.9, tall(f)), s = face(f), land = wait + bookMs * 0.62, away = land + REST_MS, ms = away + AWAY_MS;
    return play("finale", ms, t => { if (t >= wait && !book) book = turn(); const u = Math.min(1, t / away), b = seg(t, wait, wait + bookMs * 0.47), dn = sm(seg(t, wait + bookMs * 0.42, land)), rest = sm(seg(t, land - 100, away)), back = sm(seg(t, away, ms));   /* rest: 놓인 책으로 천천히 더 다가감 */ cc.k = sm(t / 420) * (1 - back); hub.dim.target = 0.25 * (1 - back);
      shot(p, H, s, { az: mix(-0.35, 0.75, sm(u)), el: mix(0.14, 0.3, dn), d: mix(2.3, 1.95, sm(b)) - 0.35 * dn - 0.18 * rest, h: 0.25 + 0.75 * sm(b) * (1 - dn), dx: 0, roll: mix(0.05, 0, sm(u)) }); clear([f]); }, () => { hub.dim.target = 0; book = book || turn(); }, ctl); };
}
