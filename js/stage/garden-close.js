/* 무대 — 아공간 「핏빛 정원」이 닫히는 연출(2026-12-28 큐 양: 아무 이펙트 없이 닫히면 허전하다). stage-place.js placeClose 가 부른다.
   단계마다 하는 일이 다르다: ① 시듦 — 못 바친 적의 장미가 고개를 숙이고 꽃잎이 떠오른다 → ② 모임 — 꽃잎이 소용돌이치며 적마다 감싸 봉오리로 조여든다
   → ③ 터짐 — 거둔 출혈이 터진다(피해 숫자는 이때, onBurst) → ④ 장막 — 흩어진 꽃잎이 화면 앞으로 쏟아져 덮고, 그 뒤에서 원래 층으로 바뀐다(onSwap)
   → ⑤ 짐 — 꽃잎이 아래로 쏟아져 내리며 원래 층이 드러난다.
   꽃잎은 인스턴스 하나(그리기 1번), 정원의 떨어지는 꽃잎과 같은 재질이라 새 셰이더를 만들지 않는다. */
import * as THREE from "three";
import { petalMesh, petalTint } from "./sets/garden.js";

export const CLOSE = { gather: 500, tight: 1250, burst: 1800, cover: 2420, open: 2560, end: 3500 }, QUICK = 4;
const COLS = 36, ROWS = 19, N = COLS * ROWS, DEPTH = 2.2;
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), out = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/* targets = [{pos: Vector3, h}] 봉오리가 감쌀 몸. o.quick()·o.skip() 은 도는 중에도 읽는다 → Promise */
export function closeGarden(hub, items, targets, o = {}) {
  const mesh = petalMesh(items, N); mesh.name = "garden-close"; mesh.frustumCulled = false;
  const r = Math.random, P = Array.from({ length: N }, (_, i) => ({ T: targets[i % targets.length],
    from: new THREE.Vector3(r() * 13 - 6.5, 0.1 + r() * 3.4, r() * 7 - 5.5), a: r() * 6.283, v: r(), late: r() * 420, spin: r() * 6.283, up: 0.5 + r(), far: 0.9 + r() * 1.3,
    gx: ((i % COLS) + 0.5 + (r() - 0.5) * 0.5) / COLS * 2 - 1, gy: (Math.floor(i / COLS) + 0.5 + (r() - 0.5) * 0.5) / ROWS * 2 - 1, gz: r() * 0.35 }));
  P.forEach((p, i) => mesh.setColorAt(i, petalTint(r())));
  const cam = hub.cam, m = new THREE.Matrix4(), q = new THREE.Quaternion(), qz = new THREE.Quaternion(), e = new THREE.Euler(), pos = new THREE.Vector3(), scr = new THREE.Vector3(), s = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  function draw(t) {
    const hh = DEPTH * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2), hw = hh * cam.aspect, cell = Math.max(2 * hw / COLS, 2 * hh / ROWS) / 0.12;
    const tight = 1 - 0.42 * sm((t - CLOSE.tight) / (CLOSE.burst - CLOSE.tight)), boom = out((t - CLOSE.burst) / 420), veil = sm((t - CLOSE.burst - 160) / (CLOSE.cover - CLOSE.burst - 160));
    P.forEach((p, i) => {
      const g = sm((t - CLOSE.gather - p.late) / 700), show = Math.min(1, t / 420), h = p.T.h, R = (0.34 + 0.3 * h) * tight * (0.35 + 0.65 * Math.sin(Math.PI * (0.12 + 0.76 * p.v)));
      /* 떠오름 → 봉오리: 가까워질수록 몸 둘레로 감아 돈다 */
      const a = p.a + t / 520 + (1 - g) * 2.4, far = 1 + (1 - g) * 1.5 + boom * p.far * 2.2;
      pos.set(p.T.pos.x + Math.cos(a) * R * far, p.T.pos.y + 0.08 + h * 1.12 * p.v + boom * (p.up - 0.4) * 1.3, p.T.pos.z + Math.sin(a) * R * far);
      if (g < 1) { scr.copy(p.from); scr.y += t / 1000 * 0.5 * p.up; pos.lerpVectors(scr, pos, g); }
      let size = 1.25 * show;
      e.set(t / 300 + p.spin, -a, t / 420 + p.spin); q.setFromEuler(e);
      if (veil > 0) {
        const f = Math.max(0, t - CLOSE.open - (p.gy + 1) * 130 - p.late * 0.35) / 520, fall = f * f;   /* 아래 줄부터 쏟아진다 */
        scr.set((p.gx * 1.12 + Math.sin(p.spin + f * 3) * 0.12 * f) * hw, (p.gy * 1.12 - fall * 2.4) * hh, -DEPTH - p.gz).applyMatrix4(cam.matrixWorld);
        pos.lerp(scr, veil); size = size + (cell * 2.7 - size) * veil; if (f > 0) size *= Math.max(0.12, 1 - f * 0.75); if (fall * 2.4 > 2.5 + p.gy) size = 0;
        qz.setFromAxisAngle(Z, p.spin + f * 2.2).premultiply(cam.quaternion); if (f > 0) { e.set(f * 2.4 * (p.up - 0.8), f * 1.8, 0); qz.multiply(m1.setFromEuler(e)); } q.slerp(qz, veil);
      }
      m.compose(pos, q, s.setScalar(Math.max(1e-4, size))); mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }
  const m1 = new THREE.Quaternion();
  return new Promise(res => {
    let t = 0, en = null, over = false; const fired = new Set(), once = (k, f) => { if (!fired.has(k)) { fired.add(k); if (f) try { f(); } catch (x) { console.warn(x); } } };
    const beats = () => { if (t >= CLOSE.gather) once("gather", o.onGather); if (t >= CLOSE.burst) once("burst", o.onBurst); if (t >= CLOSE.cover + 40) once("swap", o.onSwap); };
    en = hub.fx.add(mesh, Infinity, (k, dt) => { if (over) return;
      const skip = o.skip && o.skip(); t = skip ? CLOSE.end : t + dt * 1000 * (o.quick && o.quick() ? QUICK : 1);
      if (!fired.has("swap") && !skip) t = Math.min(t, CLOSE.cover + 40);   /* 빨라도 화면이 다 덮인 한 장면은 지난 뒤에 무대를 바꾼다 */
      beats(); hub.debug.closeT = t;
      if (t >= CLOSE.end) { over = true; hub.fx.kill(en); res(); return; }
      draw(t); }, () => { mesh.geometry.dispose(); mesh.material.dispose(); mesh.dispose(); });
  });
}
