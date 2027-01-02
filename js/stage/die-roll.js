/* 개념의 서고 — 다시 굴리는 주사위의 연출(2027-01-02 큐 양: 폭주·골라 굴리기가 과정 없이 결과만 나온다). 치기 직전에 사서가 주사위를 던진다:
     pick 골라 굴리기: 굴린 수만큼 차례로 구르고 → 가장 큰 눈만 달아올라 남고 나머지는 빛을 잃고 굴러떨어진다 → 손으로
     boom 폭주: 구르고 → 최댓값이 나오면 달아올라 떨다 터지며 한 개가 더 튀어나와 구른다(그 눈도 최댓값이면 그것이 또 터진다) → 모두 맞부딪혀 더한 눈 하나가 된다 → 손으로
     miss 폭주 주사위지만 최댓값이 아님: 한 번 굴러 그대로(짧게)
   hub.dieRoll(tok, f, die, {foe, quick, onPhase, onCue}) → 걸린 시간(ms). onPhase(이름, 번호) = 합 패널이 같은 순간에 눈을 적는 신호:
     land(k번째 눈이 섬) · pick(고름) · boom(터짐) · add(더할 눈이 섬) · sum(더한 눈) */
import * as THREE from "three";
import { glowMat } from "./legend.js";
import { libMove } from "./moves.js";

const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x, seg = (t, a, b) => cl((t - a) / (b - a)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, out = x => 1 - Math.pow(1 - cl(x), 3);
const pop = x => { x = cl(x) - 1; return x <= -1 ? 0 : 1 + 2.7 * x * x * x + 1.7 * x * x; };
export const rollKind = d => !d || !d.rolls ? null : d.rolls.length > 1 ? "pick" : d.booms ? "boom" : "miss";
/* 순간(ms). 굴러가는 데 TOSS, 여러 개는 GAP 간격 */
const TOSS = 300, GAP = 130, HOT = 0xff8a3a;
export function rollPlan(d) {
  const kind = rollKind(d); if (!kind) return null; const n = d.rolls.length, last = TOSS + GAP * (n - 1), P = { kind, n, land: d.rolls.map((_, i) => TOSS + GAP * i), cues: [], phases: [] };
  P.land.forEach((t, i) => { P.cues.push([t - 170, "die-roll"]); P.phases.push([t, "land", i]); });
  let end = last + 90;   /* 눈을 읽을 틈 */
  if (kind === "pick") { P.choose = end + 60; P.cues.push([P.choose, "die-drop"]); P.phases.push([P.choose, "pick", 0]); end = P.choose + 260; }
  if (d.booms) { P.heat = end; P.b = d.booms.map((_, i) => { const at = end + (i ? 200 : 180), add = at + (i ? 290 : 320); P.cues.push([at, "die-boom"]); P.phases.push([at, "boom", i], [add, "add", i]); const x = { from: end, at, add }; end = add + (i < d.booms.length - 1 ? 40 : 0); return x; });
    P.sum = end + 210; P.cues.push([P.sum, "die-sum"]); P.phases.push([P.sum, "sum", 0]); end = P.sum + 240; }
  P.go = end; P.ms = end + 110; return P;
}

/* ---------- 주사위 하나: 여섯 면에 눈을 그린 둥근 상자. 앞면(+z)이 나온 눈 ---------- */
const BODY = { 참격: "#b03f22", 관통: "#1f6a99", 타격: "#8a5f00", 방어: "#2b7a45", 회피: "#6b44a8" };
let boxGeo = null, bitGeo = null, ringGeo = null;
function dieGeo() {
  if (boxGeo) return boxGeo; const N = 6, R = 0.16, g = new THREE.BoxGeometry(1, 1, 1, N, N, N), p = g.attributes.position, nm = g.attributes.normal, uv = g.attributes.uv, v = new THREE.Vector3(), c = new THREE.Vector3(), per = (N + 1) * (N + 1);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.copy(v).clampScalar(-0.5 + R, 0.5 - R); v.sub(c).normalize(); nm.setXYZ(i, v.x, v.y, v.z); c.addScaledVector(v, R); p.setXYZ(i, c.x, c.y, c.z);
    const f = Math.floor(i / per); uv.setXY(i, (f % 3 + uv.getX(i)) / 3, (1 - Math.floor(f / 3) + uv.getY(i)) / 2); }
  g.userData.keep = true; return boxGeo = g;
}
const bits = () => bitGeo || (bitGeo = (() => { const g = new THREE.TetrahedronGeometry(1, 0); g.userData.keep = true; return g; })()), ringG = () => ringGeo || (ringGeo = (() => { const g = new THREE.RingGeometry(0.84, 1, 40); g.userData.keep = true; return g; })());
function faceTex(type, front, min, max) {
  const S = 96, c = document.createElement("canvas"); c.width = S * 3; c.height = S * 2; const x = c.getContext("2d"), span = Math.max(1, max - min + 1);
  for (let f = 0; f < 6; f++) { const X = f % 3 * S, Y = Math.floor(f / 3) * S, v = f === 4 ? front : min + (front - min + f * 2 + 1) % span;
    x.fillStyle = BODY[type] || "#5a4636"; x.fillRect(X, Y, S, S); x.strokeStyle = "rgba(240,215,156,.75)"; x.lineWidth = 3; x.strokeRect(X + 9, Y + 9, S - 18, S - 18);
    x.fillStyle = "#fff6e0"; x.font = `700 ${v > 9 ? 50 : 62}px "Space Grotesk", sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(v, X + S / 2, Y + S / 2 + 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const dieMat = map => new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.4, metalness: 0.1, transparent: true, depthTest: false });   /* 앞에 선 다른 몸에 가려지지 않게(볼록한 상자라 뒷면만 빼면 그대로 그려진다) */
const C0 = new THREE.Color(0xffffff), C1 = new THREE.Color(HOT);
function makeDie(g, mats, type, value, d) {
  const m = dieMat(faceTex(type, value, d.min, Math.max(d.max, value))), hold = new THREE.Group(), x = new THREE.Mesh(dieGeo(), m); x.userData.noGhost = true; x.renderOrder = 60 + mats.length; hold.visible = false; hold.add(x); g.add(hold); mats.push(m);
  return { hold, x, m, size(s) { hold.visible = s > 0.002; hold.scale.setScalar(Math.max(0.001, s)); },
    /* q 0→1: 구르다 앞면으로 섬 */ spin(q, a = 1) { const r = 1 - out(q); x.rotation.set(0.16 + r * 9.5 * a, -0.24 + r * 7 * a, r * 3.2 * a); },
    heat(k) { m.emissive.copy(C0).lerp(C1, k); m.emissiveIntensity = 0.55 + 1.5 * k; } };
}
/* 처음 쓸 때 셰이더를 만들지 않게 미리(stage-play.js warmSet) */
export function warmDice(warm) { const m = new THREE.Mesh(dieGeo(), dieMat(faceTex("참격", 1, 1, 6))); m.scale.setScalar(0.05); warm.add(m); }

export function installDice(hub) {
  hub.dieRoll = async (tok, f, d, { foe, quick = () => false, onPhase = () => {}, onCue = () => {}, move = true } = {}) => {
    const P = rollPlan(d); if (!P || !f || f.dead || tok.abort) return 0;
    const g = new THREE.Group(), mats = [], F = f.F, o = F.obj, H = Math.min(1.9, F.height * o.scale.y), L = H * 0.33, t00 = performance.now(); g.name = "die-roll";
    const dir = Math.sign((foe ? foe.F.obj.position.x : 0) - o.position.x) || 1, V = () => new THREE.Vector3(), a = V(), b = V(), p = V(), q = V();
    const rolls = d.rolls, best = rolls.indexOf(Math.max(...rolls)), dice = rolls.map(v => makeDie(g, mats, d.type, v, d)), extra = (d.booms || []).map(v => makeDie(g, mats, d.type, v, d)), sum = d.booms ? makeDie(g, mats, d.type, d.booms.reduce((t, v) => t + v, rolls[best]), d) : null;
    const glow = glowMat(HOT, 0), wave = new THREE.Mesh(ringG(), glow), sh = Array.from({ length: sum ? 9 : 0 }, (_, i) => { const m = new THREE.Mesh(bits(), glowMat(i % 2 ? 0xffd28a : HOT, 0.95)); m.visible = false; m.userData.noGhost = true; g.add(m); mats.push(m.material); return m; });
    glow.depthTest = false; wave.renderOrder = 59; for (const m of sh) { m.material.depthTest = false; m.renderOrder = 80; }
    wave.visible = false; wave.userData.noGhost = true; g.add(wave); mats.push(glow);
    /* 자리: 머리 위(표정을 안 가리게), 상대 쪽으로 조금. 늘 카메라를 본다 */
    const mid = v => { v.copy(o.position); v.x += dir * H * 0.34; v.y += H * 1.3; v.z += H * 0.3; return v; }, hand = v => { const n = F.hand && F.hand("r"); if (n) { n.getWorldPosition(v); if (Number.isFinite(v.x)) { v.z += H * 0.15; return v; } } v.copy(o.position); v.y += H * 0.45; v.z += H * 0.3; return v; };
    const slot = (i, n, v) => { mid(v); v.x += (i - (n - 1) / 2) * L * 1.2; return v; };
    const toss = (D, t, at, i, n) => { const k = seg(t, at - TOSS, at), b1 = Math.sin(Math.PI * seg(t, at - 70, at + 60)); hand(a); slot(i, n, b); p.lerpVectors(a, b, sm(k)); p.y += Math.sin(Math.PI * k) * H * 0.34; D.hold.position.copy(p); D.spin(k); D.size(L * Math.min(1, 0.35 + k) * (k > 0 ? 1 : 0)); D.hold.scale.y *= 1 - 0.14 * b1; };
    const step = t => { const cam = hub.cam.quaternion; for (const D of [...dice, ...extra, sum]) if (D) D.hold.quaternion.copy(cam); wave.quaternion.copy(cam);
      const away = sm(seg(t, P.go, P.ms));
      dice.forEach((D, i) => { toss(D, t, P.land[i], i, P.n); if (P.kind !== "pick" || t < P.choose) return;
        const k = seg(t, P.choose, P.choose + 260);
        if (i === best) { slot(i, P.n, a); mid(b); D.hold.position.lerpVectors(a, b, sm(k)); D.hold.position.y += Math.sin(Math.PI * k) * H * 0.06; D.size(L * (1 + 0.22 * pop(k))); D.heat(0.35 * Math.sin(Math.PI * k)); }
        else { const s = Math.sign(i - best), e = seg(t, P.choose, P.choose + 330); slot(i, P.n, a); D.hold.position.set(a.x + s * L * 1.1 * e, a.y + L * (0.9 * e - 5.2 * e * e), a.z - 0.1 * e); D.x.rotation.set(0.16 + e * 3, -0.24, -s * e * 4.2); D.m.color.setScalar(1 - 0.72 * cl(e * 3)); D.m.emissiveIntensity = 0.55 * (1 - cl(e * 3)); D.size(L * (1 - 0.25 * e)); D.m.opacity = 1 - sm(seg(e, 0.55, 1)); if (e >= 1) D.hold.visible = false; } });
      const W = dice[best];
      if (sum && t >= P.heat) {
        /* 줄: 터질 때마다 한 자리씩 늘며 벌어지고, 끝에 살짝 더 벌어졌다 가운데로 맞부딪힌다 */
        const row = [W, ...extra], N = P.b.reduce((n, x) => n + sm(seg(t, x.at, x.at + 130)), 0), hit = Math.pow(seg(t, P.sum - 110, P.sum), 2), wide = 1 - 0.72 * hit + 0.3 * Math.sin(Math.PI * seg(t, P.sum - 210, P.sum - 90)), base = P.kind === "pick" ? 1.22 : 1;
        const at = (i, v) => { mid(v); v.x += dir * (i - N / 2) * L * 1.36 * wide; return v; };
        row.forEach((D, i) => { const own = i ? P.b[i - 1] : null, nx = P.b[i], h = nx ? seg(t, nx.from, nx.at) : 0, gone = nx ? out(seg(t, nx.at, nx.at + 120)) : 0; at(i, p); D.hold.position.copy(p);
          if (nx && t < nx.at) { const j = L * 0.07 * h * h; D.hold.position.x += Math.sin(t * 0.19) * j; D.hold.position.y += Math.cos(t * 0.23) * j; }
          let sz = (i ? 1 : base) + 0.24 * h * h - (0.24 + (i ? 0 : base - 1)) * gone;
          if (own) { const e = seg(t, own.at, own.add); at(i - 1, q); D.hold.position.lerpVectors(q, D.hold.position, sm(e)); D.hold.position.y += Math.sin(Math.PI * e) * H * 0.3; D.spin(e, 1.1); D.heat(0.8 + 0.4 * h * h); sz *= t >= own.at ? 0.5 + 0.5 * out(e) : 0; } else D.heat(h * h);
          D.size(t < P.sum ? L * sz : 0); });
        mid(b); sum.hold.position.copy(b); sum.spin(1); sum.heat(1 - 0.75 * seg(t, P.sum, P.go)); sum.size(t >= P.sum ? L * (1.05 + 0.14 * extra.length + 0.3 * pop(seg(t, P.sum, P.sum + 190))) : 0);
        const ci = P.b.reduce((n, x, i) => t >= x.at ? i : n, 0), cur = P.b[ci], w2 = seg(t, P.sum, P.sum + 220), w = w2 > 0 ? w2 : seg(t, cur.at, cur.at + 260); if (w2 > 0) q.copy(b); else at(ci, q);
        wave.visible = w > 0 && w < 1; wave.position.copy(q); wave.position.z -= 0.05; wave.scale.setScalar(L * (0.6 + (w2 > 0 ? 1.9 + 0.4 * ci : 2.5 + 0.6 * ci) * out(w))); glow.opacity = 0.9 * (1 - w);
        sh.forEach((m, i) => { const k = seg(t, cur.at, cur.at + 340 + i * 14), A = i * 2.4 + ci; m.visible = k > 0 && k < 1; const r = L * (0.5 + 2.1 * out(k)); m.position.set(q.x + Math.cos(A) * r, q.y + Math.sin(A) * r - L * 1.5 * k * k, q.z + 0.1); m.rotation.set(k * 7 + i, k * 9, 0); m.scale.setScalar(L * 0.17 * (1 - k)); });
      }
      if (away > 0) { const D = sum || W; hand(a); D.hold.position.lerp(a, away); D.size(D.hold.scale.x * (1 - 0.85 * away)); D.m.opacity = 1 - seg(away, 0.6, 1); }
    };
    let t = 0; const e = hub.fx.add(g, Infinity, () => step(t), () => mats.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); })); (hub.debug.dice = hub.debug.dice || []).push(P.kind);
    /* 던지는 몸짓(가만히 서 있을 때만 — 이어지는 단계에선 앞 동작을 끊지 않는다) */
    if (move && F.body) libMove(F, "참격", { move: { id: "die-toss", clip: "Throw", at: 0.7, wind: [-0.06, -0.05, 0, -0.14, -0.2, 0, 0.08], hit: [0.08, 0.08, 0, 0.14, 0.2, 0, -0.05] }, lead: 110, speed: 1.3, result: "win", tween: (ms, fn) => hub.tween(tok, ms, fn) }).catch(() => {});
    /* 시계: 도중에 탭하면(quick) 그때부터 빨라진다. 화면이 가려져 프레임이 멈춰도 끝은 난다 */
    await new Promise(res => { let prev = performance.now(), ci = 0, pi = 0, done = false; const cues = P.cues.slice().sort((x, y) => x[0] - y[0]);
      const end = () => { if (done) return; done = true; off(); clearTimeout(guard); tok.waits.delete(end); res(); };
      const off = hub.S.onFrame(() => { const now = performance.now(), fast = quick(); t = Math.min(P.ms, t + (now - prev) * (fast ? 4 : 1)); prev = now; if (tok.abort) return end();
        for (; ci < cues.length && t >= cues[ci][0]; ci++) if (!fast) onCue(cues[ci][1]);
        for (; pi < P.phases.length && t >= P.phases[pi][0]; pi++) { const [, n, i] = P.phases[pi]; onPhase(n, i); if (n === "boom" || n === "sum") { if (!fast) hub.camwork.jab(n === "boom" ? 0.07 + 0.03 * i : 0.09, 300); hub.camShake.amp = Math.max(hub.camShake.amp, n === "boom" ? 0.05 : 0.07); } }
        if (t >= P.ms) end(); });
      const guard = setTimeout(end, P.ms * 3 + 500); tok.waits.add(end); });
    hub.fx.kill(e); return performance.now() - t00;
  };
}
