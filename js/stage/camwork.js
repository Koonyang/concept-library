/* 무대 — 카메라 연출(2026-12-26 큐 양: 전설 책장처럼 주목할 순간엔 카메라도 움직인다). stage.js 가 만들고 stage-play.js 가 순간마다 부른다.
   focus(합 자리로 다가감)가 정한 카메라 위에 덧붙이는 층: 바라보는 점을 축으로 옆으로 돌기 yaw · 위로 pitch(올려다보기 없음) · 더 다가가기 push(0~1) ·
   기울기 roll · 바라보는 점을 상대 쪽으로 옮기기 aim(0~1) · 시선 높이 lift.
   to(값, ms, {ease, creep}) 지금 자리에서 그 자리로. 안 적은 값은 그대로 이어짐. creep = 도착한 뒤에도 초당 이만큼 천천히(멈춘 화면이 안 되게, 최대 CREEP_S 초)
   jab(세기, ms) 맞는 순간 확 다가갔다 풀림 · home(ms) 정면으로 · cut() 바로 정면(건너뛰기). 시계는 실제 시간이라 슬로우 중에도 흐른다 */
import * as THREE from "three";
const KEYS = ["yaw", "pitch", "push", "roll", "aim", "lift"], ZERO = { yaw: 0, pitch: 0, push: 0, roll: 0, aim: 0, lift: 0 }, CREEP_S = 1.6;
export const CAM_LIMIT = { yaw: 0.42, pitch: 0.3, push: 0.34, roll: 0.07, aim: 1, lift: 0.6 }, MIN_Y = 1.15;
const EASES = { out: x => 1 - Math.pow(1 - x, 3), io: x => x * x * (3 - 2 * x), in: x => x * x * x, snap: x => 1 - Math.pow(1 - x, 5) };
const clamp = (k, v) => THREE.MathUtils.clamp(v, k === "pitch" || k === "push" || k === "aim" ? 0 : -CAM_LIMIT[k], CAM_LIMIT[k]);

export function createCamwork(now = () => performance.now()) {
  let from = { ...ZERO }, dest = { ...ZERO }, creep = null, t0 = 0, len = 0, ease = EASES.out, jb = null, tAim = 0;
  const goal = new THREE.Vector3(), at = new THREE.Vector3(), off = new THREE.Vector3(), look = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3(), stat = { n: 0, yaw: 0, push: 0, y: 9 };
  function value() {
    const t = now() - t0, k = len > 0 ? Math.min(1, Math.max(0, t / len)) : 1, e = ease(k), s = creep ? Math.min(CREEP_S, Math.max(0, (t - len) / 1000)) : 0, v = {};
    const cs = s - s * s / (2 * CREEP_S);   /* 천천히 잦아드는 흐름 */
    for (const n of KEYS) v[n] = clamp(n, from[n] + (dest[n] - from[n]) * e + (creep && creep[n] || 0) * cs);
    if (jb) { const q = (now() - jb.t0) / jb.ms; if (q >= 1) jb = null; else v.push = Math.min(CAM_LIMIT.push, v.push + jb.amp * (q < 0.14 ? EASES.out(q / 0.14) : 1 - EASES.io((q - 0.14) / 0.86))); }
    return v;
  }
  function to(v, ms = 400, o = {}) { const j = jb; jb = null; from = value(); jb = j; dest = { ...from }; for (const n of KEYS) if (v[n] != null) dest[n] = clamp(n, v[n]); t0 = now(); len = ms; ease = EASES[o.ease || "io"]; creep = o.creep || null; stat.n++; }
  function jab(amp, ms = 420) { jb = { amp, ms, t0: now() }; }
  const home = (ms = 420) => { if (KEYS.some(n => dest[n] || from[n]) || creep) to(ZERO, ms); };
  function cut() { from = { ...ZERO }; dest = { ...ZERO }; creep = null; jb = null; len = 0; }
  /* cam 은 이미 자리·방향이 정해진 상태, L = 바라보던 점(world), fk = 합 자리로 다가간 정도(멀리 있을 땐 덜 움직임) */
  function place(cam, L, fk) {
    const v = value(); stat.now = v; if (!KEYS.some(n => Math.abs(v[n]) > 1e-4)) return;
    const tn = now(), q = v.aim < 0.02 ? 1 : 1 - Math.exp(-Math.max(0, tn - tAim) / 140); tAim = tn; at.lerp(goal, q);   /* 바라볼 상대가 바뀌어도 이어서 옮김 */
    off.copy(cam.position).sub(L); look.copy(L); look.x += (at.x - L.x) * v.aim * fk; look.z += (at.z - L.z) * v.aim * fk; look.y += v.lift;
    /* 무대 가장자리를 보면서 바깥으로 더 돌면 세트 끝 빈 곳이 보인다 → 그쪽으로는 덜 돈다 */
    const yaw = v.yaw * look.x < 0 ? v.yaw * (1 - 0.6 * Math.min(1, Math.abs(look.x) / 1.6)) : v.yaw;
    off.applyAxisAngle(Y, yaw); side.crossVectors(Y, off).normalize(); off.applyAxisAngle(side, -v.pitch).multiplyScalar(1 - v.push);
    cam.position.copy(look).add(off); cam.position.y = Math.max(MIN_Y, cam.position.y - v.lift * 0.5);
    cam.lookAt(look); if (v.roll) cam.rotateZ(v.roll);
    if (Math.abs(v.yaw) > Math.abs(stat.yaw)) stat.yaw = v.yaw; stat.push = Math.max(stat.push, v.push); stat.y = Math.min(stat.y, cam.position.y);
  }
  return { to, jab, home, cut, place, value, aimAt: p => goal.copy(p), stat, reset() { Object.assign(stat, { n: 0, yaw: 0, push: 0, y: 9 }); } };
}

/* ---------- 책장·순간별 카메라 표 ----------
   s = 책장 쓴 쪽이 선 방향(-1 왼쪽, 1 오른쪽). 카메라가 쓴 쪽으로 돌아가 상대의 얼굴을 보는 것이 +s.
   open 달려가는 동안 · beat(i, 이겼나) 주사위마다 · lock 맺음(ms = 맺는 순간까지) · click 맺는 순간 */
/* 세 갈래의 봉인: 봉인이 하나 물릴 때마다 반대쪽으로 휘돌며 한 걸음씩 조여들고, 잠길 때 정면으로 확 */
const SEAL_CAM = {
  open: (c, s) => c.to({ yaw: 0.3 * s, pitch: 0.1, aim: 0.35 }, 520),
  beat: (c, s, i, ok) => ok ? c.to({ yaw: (i % 2 ? -0.24 : 0.2) * s, pitch: 0.03, push: 0.07 + 0.06 * Math.min(3, i), aim: 0.6, roll: (i % 2 ? 0.022 : -0.022) * s }, 520, { ease: "out", creep: { yaw: (i % 2 ? -0.05 : 0.05) * s } }) : c.to({ push: 0, roll: 0.05 * s, aim: 0.3 }, 260, { ease: "out" }),
  lock: (c, s, ms) => c.to({ yaw: 0.08 * s, pitch: 0.12, push: 0.04, aim: 0.8, roll: 0 }, ms, { ease: "io" }),
  click: (c, s) => c.to({ yaw: 0, pitch: 0, push: 0.24, aim: 0.9 }, 130, { ease: "snap", creep: { push: 0.03 } }), clickMs: 330
};
/* 밤에 들어 올린 것: 손이 내려올 땐 위에서 내려다보다 바짝, 들어 올릴 땐 시선이 달을 따라 올라가고, 보름달에 뒤로 크게 물러남 */
const NIGHT_CAM = {
  open: (c, s) => c.to({ yaw: -0.18 * s, pitch: 0.24, aim: 0.5 }, 560),
  beat: (c, s, i, ok) => !ok ? c.to({ push: 0, lift: 0, roll: 0.05 * s }, 260, { ease: "out" }) : i === 0 ? c.to({ yaw: 0.22 * s, pitch: 0.02, push: 0.18, aim: 0.9 }, 460, { ease: "out", creep: { yaw: 0.05 * s } }) : c.to({ yaw: 0.1 * s, push: 0.06, lift: 0.38, aim: 0.9 }, 560),
  lock: (c, s, ms) => c.to({ yaw: 0, push: 0.12, lift: 0.42 }, ms),
  click: (c, s) => c.to({ yaw: -0.14 * s, pitch: 0.06, push: 0, lift: 0.22, aim: 0.6 }, 700, { ease: "out", creep: { yaw: -0.05 * s } }), clickMs: 360
};
/* 그 밖의 희귀·전설 연출: 비스듬히 들어가 주사위마다 조금씩 다가가고, 맺음에 정면으로 툭. k = 세기(SR 0.7 · SSR 1 · 전설 1.2) */
const rigCam = k => ({
  open: (c, s) => c.to({ yaw: 0.2 * s * k, pitch: 0.06 * k, aim: 0.3 }, 460),
  beat: (c, s, i, ok) => ok ? c.to({ yaw: (i % 2 ? -0.1 : 0.16) * s * k, push: (0.04 + 0.04 * Math.min(3, i)) * k, aim: 0.45, roll: 0 }, 460, { ease: "out", creep: { yaw: (i % 2 ? -0.04 : 0.04) * s * k } }) : c.to({ push: 0, roll: 0.03 * s * k }, 240, { ease: "out" }),
  lock: (c, s, ms) => c.to({ yaw: 0.05 * s * k, push: 0.15 * k, pitch: 0, aim: 0.5, roll: 0 }, Math.max(200, ms), { ease: "io", creep: { push: 0.03 } }), clickMs: 0
});
const BY_CARD = { "three-seals": SEAL_CAM, "lifted-at-night": NIGHT_CAM }, BY_RANK = [rigCam(0.7), rigCam(0.7), rigCam(0.7), rigCam(1), rigCam(1.2)];
/* 표에 없는 책장: 전용 장치가 있거나 SR 이상(적의 큰 일격 포함)이면 등급 세기로, 아니면 null(카메라는 가만히) */
export const camPlan = (card, rank, hasRig) => BY_CARD[card] || (hasRig || rank >= 2 ? BY_RANK[rank] : null);
