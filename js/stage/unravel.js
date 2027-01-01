/* 개념의 서고 — 몸이 책장으로 풀리는 연출 두 가지(2026-12-25 작업장)
   unravel  쓰러짐: 몸이 발끝부터 종이로 바래 뜯겨 나가고(ash.js), 뜯긴 낱장은 휘돌아 떨어지는 책으로 모인다("손님은 책이 된다"). 몇 장은 흩날려 바닥에 앉는다.
            사서는 책이 되지 않으니 낱장이 모두 흩날려 내려앉다 옅어진다. 몸 크기는 줄이지 않는다.
   levelUp  감정 단계 오름: 발밑 고리에서 단계 수만큼 조각이 떠올라 몸을 반 바퀴 감고 가슴으로 스민다. 글자 없음. 최고 단계면 고리 하나가 발밑에서 몸을 훑고 올라가며 옅어진다. */
import * as THREE from "three";
import { glowMat } from "./legend.js";
import { ashSample, ashStart, ASH_ROUGH } from "./ash.js";

const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x, sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
/* 살짝 휜 책장 한 장(함께 씀) */
export const sheet = (() => { const g = new THREE.BoxGeometry(0.2, 0.27, 0.009, 3, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + 0.05 * Math.cos(p.getX(i) * 9)); g.computeVertexNormals(); g.userData.keep = true; return g; })();
const gem = new THREE.OctahedronGeometry(0.075, 0).scale(0.7, 1.35, 0.7); gem.userData.keep = true;
const halo = new THREE.TorusGeometry(0.5, 0.035, 6, 30).rotateX(Math.PI / 2); halo.userData.keep = true;
const wave = new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2); wave.userData.keep = true;

/* 떨어지는 책(fx.js dropBook)의 높이. t = 지난 시간/ms */
const bookY = t => { const q = Math.min(1, t / 0.62); return 3.2 - 3.1 * q * q; };
export const UNRAVEL_MEET = 0.47;   /* 책장이 책에 다 들어가는 때(책 낙하 시간의 비율) */

/* body = 바스라질 몸(Object3D, 끝나면 숨김), pos 발밑, h 키, colors 몸 색들, book = 책 낙하 시간 ms(없으면 모두 흩날림), lead = 책이 떨어지기 시작할 때까지 ms.
   경계가 발끝에서 머리로 훑고(ash.js), 낱장은 경계가 지나는 겉면 자리에서 그때 떨어져 나온다 */
const UP = new THREE.Vector3(0, 1, 0), M4 = new THREE.Matrix4(), EU = new THREE.Euler(), QT = new THREE.Quaternion(), VP = new THREE.Vector3(), VS = new THREE.Vector3();
export function unravel(fx, { body, pos, h = 1.8, colors = [0x6e2c38], book = 0, lead = 0, ms = 1100, n = 72 }) {
  h = Math.min(h, 1.9); const back = body ? new THREE.Vector3(-Math.sin(body.rotation.y), 0, -Math.cos(body.rotation.y)) : new THREE.Vector3(0, 0, -1);   /* 누운 몸의 머리 쪽 */
  const dir = back.clone().addScaledVector(UP, 0.35).normalize(), pts = body ? ashSample(body, n) : [];
  while (pts.length < n) { const i = pts.length, u = (i * 0.618034) % 1, a = i * 2.39996; pts.push(pos.clone().addScaledVector(back, h * 0.9 * u).add(new THREE.Vector3(Math.cos(a) * 0.16 * h, h * (0.06 + 0.1 * ((i * 0.37) % 1)), Math.sin(a) * 0.16 * h))); }
  let lo = Infinity, hi = -Infinity; const ss = pts.map(p => { const s = VP.copy(p).sub(pos).dot(dir); lo = Math.min(lo, s); hi = Math.max(hi, s); return s; }), span = Math.max(0.1, hi - lo);
  const T = book ? lead + book * UNRAVEL_MEET : ms, len = book ? T + 650 : ms, SWEEP = T * (book ? 0.56 : 0.45);
  const cols = [0xf0e6cc, 0xe2d4b2, ...colors], mat = new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, side: THREE.DoubleSide, transparent: true });
  const I = new THREE.InstancedMesh(sheet, mat, pts.length), g = new THREE.Group(), C = new THREE.Color(); g.position.copy(pos); g.add(I); I.frustumCulled = false; I.userData.noGhost = true;
  const list = pts.map((p, i) => { I.setColorAt(i, C.set(cols[i % 6 < 5 ? i % 2 : 2 + i % Math.max(1, colors.length)]));
    const f = j => (i * j + 0.17) % 1, loose = !book || i % 10 < 3;   /* 열에 셋은 책으로 가지 않고 흩날린다 */
    return { o: p.sub(pos), t0: SWEEP * 0.94 * (ss[i] - lo) / span + 20 * f(0.37), loose, a: i * 2.39996, s: h * (0.24 + 0.2 * f(0.73)), tilt: i * 1.7, w: 2 + 2 * f(0.53), up: h * (0.3 + 0.45 * f(0.29)), far: h * (0.35 + 0.6 * f(0.91)) }; });
  let ash = body ? ashStart(body, pos, dir) : null; const done = () => { if (!ash) return; ash.end(); ash = null; body.visible = false; };
  const hide = i => I.setMatrixAt(i, M4.makeScale(0, 0, 0));
  return fx.add(g, len, (k, _dt, el) => {
    if (ash) { const q = cl(el / SWEEP); if (q >= 1) done(); else ash.front(lo - 0.05 + (span + ASH_ROUGH + 0.1) * q, q); }
    list.forEach((p, i) => { const t = el - p.t0, end = p.loose ? len : T, q = t / (end - p.t0); if (q <= 0 || (q >= 1 && !p.loose)) return hide(i);
      const on = sm(t / 90); let size = p.s * (0.35 + 0.65 * on);
      if (!p.loose) {   /* 들썩 벗겨짐 → 휘돌아 오름 → 책으로 모임 */
        const e = q * q * (1.6 - 0.6 * q), c = 1 - e, sw = Math.sin(Math.PI * Math.min(1, q * 1.05)) * 0.3 * h, a = p.a + p.w * q * 1.6, by = bookY(Math.max(0, el - lead) / book) + 0.05;
        VP.set(p.o.x * c + Math.cos(a) * sw, p.o.y * c + by * e + 0.16 * h * Math.sin(Math.PI * q), p.o.z * c + Math.sin(a) * sw); EU.set(p.tilt + q * 5, -a, 0.4 + q * 4); size *= 1 - 0.75 * sm((q - 0.8) / 0.2);
      } else {          /* 떠올라 팔랑이며 내려앉음(바닥에 눕는다) */
        const v = cl(q * 1.25), r = p.far * (1 - (1 - v) * (1 - v)), y = (p.o.y + p.up * Math.sin(Math.PI * Math.min(1, v * 1.5) / 2) * 1.0) * (1 - sm((v - 0.3) / 0.7)), flat = sm((v - 0.7) / 0.3), sway = Math.sin(v * 11 + p.tilt) * 0.1 * h * v * (1 - flat);
        VP.set(p.o.x + Math.cos(p.a) * r + sway, Math.max(0.025, y), p.o.z + Math.sin(p.a) * r * 0.8); EU.set((p.tilt % 3 + v * 5) * (1 - flat) - Math.PI / 2 * flat, p.a * (1 - flat), Math.sin(v * 8 + p.tilt) * 0.7 * (1 - flat) + p.tilt * flat);
      }
      I.setMatrixAt(i, M4.compose(VP, QT.setFromEuler(EU), VS.setScalar(size))); });
    I.instanceMatrix.needsUpdate = true; mat.opacity = 1 - sm((k - 0.78) / 0.22);
  }, () => { done(); I.dispose(); mat.dispose(); });
}

/* at() = 지금 발밑, h = 키, lv = 새 단계, kind = "pos"|"neg"(마지막에 들어온 빛), max = 최고 단계인가 */
export function levelUp(fx, { at, h = 1.7, lv = 1, kind = "pos", max = false, fast = false }) {
  const g = new THREE.Group(), color = kind === "neg" ? 0x3f6fd8 : 0xe0820c, m = glowMat(color, 0), wm = glowMat(color, 0), hm = max ? glowMat(color, 0) : null, R = Math.min(0.62, h * 0.32), n = Math.max(1, Math.min(6, lv)), list = [];
  for (let i = 0; i < n; i++) { const x = new THREE.Mesh(gem, m); x.userData.noGhost = true; g.add(x); list.push(x); }
  const w = new THREE.Mesh(wave, wm); w.position.y = 0.035; g.add(w); const ring = max ? new THREE.Mesh(halo, hm) : null; if (ring) g.add(ring);
  return fx.add(g, fast ? 420 : max ? 1150 : 860, k => { const p = at && at(); if (p) g.position.copy(p);
    const q = max ? cl(k / 0.75) : k, up = sm(q / 0.62), into = sm((q - 0.62) / 0.38), a0 = q * 4.2;
    list.forEach((x, i) => { const a = a0 + i / n * Math.PI * 2, r = R * 1.15 * (1 - into); x.position.set(Math.cos(a) * r, 0.05 + h * 0.52 * up, Math.sin(a) * r + 0.1 * into); x.rotation.y = k * 8; x.scale.setScalar(h * 0.62 * sm(q / 0.1) * (1 - 0.85 * into)); });
    m.opacity = 0.95 * (1 - sm((q - 0.9) / 0.1)); w.scale.setScalar(R * (0.8 + 1.0 * sm(q / 0.5))); wm.opacity = 0.6 * (1 - sm(q / 0.55));
    if (ring) { const z = cl((k - 0.55) / 0.45); ring.visible = z > 0; ring.position.set(0, h * (0.05 + 0.9 * sm(z)), 0); ring.scale.setScalar(R * 2.7 * (1 - 0.45 * z)); hm.opacity = 0.9 * sm(z / 0.3) * (1 - sm((z - 0.7) / 0.3)); }
  }, () => { m.dispose(); wm.dispose(); if (hm) hm.dispose(); });
}
export const warmUnravel = (fx, far) => { unravel(fx, { pos: far, n: 5 }); };
