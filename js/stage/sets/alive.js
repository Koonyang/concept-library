/* 층 무대에 사는 것들(2026-12-31 작업장 3): 날아다니는 책·태엽 새·나방·나비·도깨비불 + 저절로 쓰는 깃펜·유성·튀는 불티.
   createAlive(kind, {date}) → {group, update(dt), startle(세기), info} | null. 규칙과 무관한 배경 그림.
   날것 = 자리(waypoint)를 향해 날다가 가끔 앉을 자리(perch)에 내려앉아 쉰다. 묵직한 한 방이 터지면(startle) 놀라 흩어진다.
   사는 구역은 무대 뒤쪽 위(z −8 ~ −4, y 2.3 위): 캐릭터·주사위·막대와 겹쳐 보이지 않는 깊이. 같은 종류는 인스턴스 메시로 묶는다(종류마다 그리기 2~4번) */
import * as THREE from "three";
import { ITEMS } from "../hall-acts.js";
import { glowMat } from "../legend.js";

const PI = Math.PI, cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x, sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, R = (a, b) => a + Math.random() * (b - a);
const tri = (...p) => { const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p.flat(), 3)); g.computeVertexNormals(); return g; };
const bx = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed();
const join = L => { const n = L.reduce((s, g) => s + g.attributes.position.count, 0), out = new THREE.BufferGeometry(); for (const k of ["position", "normal"]) { const a = new Float32Array(n * 3); let o = 0; for (const g of L) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(a, 3)); } L.forEach(g => g.dispose()); return out; };
/* 날것의 생김새: wing 오른쪽 날개(경첩 x=0, 앞 +z) · page 날개에 덧댄 속(색 고정) · body 몸 */
const FORM = {
  book: { wing: () => bx(0.21, 0.022, 0.29, 0.105, 0, 0), page: () => bx(0.19, 0.03, 0.26, 0.1, 0.024, 0), pageColor: 0xe6d8b4, body: () => bx(0.035, 0.03, 0.29, 0, -0.012, 0), beat: 7.5, amp: 0.75, rest: 0.16, speed: 1.35 },
  tin: { wing: () => join([tri([0, 0, 0.09], [0.3, 0, 0.02], [0, 0, 0]), tri([0, 0, 0.03], [0.25, -0.004, -0.06], [0, 0, -0.05]), tri([0, 0, -0.02], [0.17, -0.008, -0.12], [0, 0, -0.09])]), body: () => join([new THREE.OctahedronGeometry(0.075, 0).scale(0.75, 0.8, 1.7).toNonIndexed(), new THREE.IcosahedronGeometry(0.052, 0).translate(0, 0.055, 0.12).toNonIndexed(), new THREE.ConeGeometry(0.02, 0.08, 4).rotateX(PI / 2).translate(0, 0.05, 0.2).toNonIndexed(), tri([0, 0, -0.1], [0.07, 0.03, -0.24], [-0.07, 0.03, -0.24]), new THREE.TorusGeometry(0.035, 0.009, 4, 6).translate(0, 0.12, -0.03).toNonIndexed()]), beat: 15, amp: 0.85, rest: 1.25, speed: 1.6 },
  fly: { wing: () => join([tri([0, 0, 0.015], [0.13, 0, 0.1], [0.12, 0, -0.01]), tri([0, 0, 0], [0.12, 0, -0.01], [0.075, 0, -0.1])]), body: () => bx(0.014, 0.014, 0.11, 0, 0, 0), beat: 19, amp: 1.1, rest: 1.2, speed: 0.75 },
  wisp: { body: () => new THREE.IcosahedronGeometry(0.07, 0).scale(0.8, 1.35, 0.8).toNonIndexed(), glow: true, beat: 3, amp: 0, rest: 0, speed: 0.5 }
};
const COVERS = [0xa8443c, 0x3f7f8c, 0xb98a34, 0x6a5ab0, 0x4f8a5a];
/* 층마다: flock [종류, 수, 색들, 배율, 구역{x,y,z}] · perch 앉을 자리 [x, 윗면 y, z] · quill 쓰는 깃펜 자리 · stars 유성 창 · sparks 불티 자리 */
const BOX = { x: [-4.2, 4.2], y: [2.35, 3.5], z: [-6.6, -4.2] }, LOW = { x: [-3.9, 3.9], y: [1.55, 2.45], z: [-5.4, -4.2] };   /* LOW: 천장이 낮게 잡히는 층 */
export const LIVES = {
  archive: { flock: [["book", 3, COVERS, 1.65]], more: [["fly", 4, [0xe8d2a0], 0.95, { x: [-4.3, -3.3], y: [2.3, 3.2], z: [-3.4, -2.3] }]], perch: [[2.7, 1.52, -6.3], [-2.9, 1.08, -5.9]] },
  court: { flock: [["tin", 2, [0xc89030, 0xb8c0d0], 1.7]], perch: [[-1.3, 1.44, -4.7], [1.3, 1.44, -4.7], [-3.85, 3.09, -7.35]], quill: [0, 1.98, -5.88] },
  clock: { flock: [["tin", 3, [0xd8a850, 0x9ab8d8, 0xd8a850], 1.8]], perch: [[-4.3, 1.22, -8.6], [4.3, 1.22, -8.6]] },
  observatory: { flock: [["book", 2, [0x7a6ad0, 0x4f7fc0], 1.7]], perch: [], stars: [0, 3.5, -8.7, 1.45] },
  workshop: { flock: [["tin", 2, [0xd88a48, 0x9aa4b8], 1.8]], perch: [[1.55, 0.86, -5.9], [-4.6, 0.98, -6.2]], sparks: [0, 0.95, -6.5] },
  crypt: { flock: [["wisp", 5, [0x5fae6a, 0x4f9a90], 1.6, LOW]], perch: [] },
  greenhouse: { flock: [["fly", 7, [0xf0b84a, 0xe88a9a, 0x8ac8e8, 0xf4ecd0], 2, { x: [-4.6, 4.6], y: [1.2, 3.4], z: [-7, -4] }]], perch: [] },
  scriptorium: { flock: [["book", 2, COVERS, 1.65, LOW]], perch: [] },
  station: { flock: [["fly", 6, [0xf0e0b0], 1.6, LOW]], perch: [] }
};

/* 중앙 홀의 계절(기기 날짜): 겨울 눈 · 봄 꽃잎 · 여름 반딧불 · 가을 낙엽. 연말연시(12/31~1/3)엔 화로 양옆에 작은 불꽃놀이 */
export const seasonOf = d => ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"][d.getMonth()];
export const isNewYear = d => (d.getMonth() === 11 && d.getDate() === 31) || (d.getMonth() === 0 && d.getDate() <= 3);
const FALL = {
  winter: { n: 60, geo: () => new THREE.IcosahedronGeometry(0.028, 0), cols: [0xe8ecff, 0xc9d2ff], glow: 0.8, v: 0.32, sway: 0.25, spin: 0.6 },
  spring: { n: 34, geo: () => tri([0, 0, 0.11], [0.075, 0.018, -0.045], [-0.075, 0.018, -0.045]), cols: [0xf7b3c8, 0xf4cfdb, 0xe98fb0], v: 0.36, sway: 0.5, spin: 1.8 },
  summer: { n: 22, geo: () => new THREE.IcosahedronGeometry(0.036, 0), cols: [0x7fa018, 0xb08a1c], glow: 0.95, v: 0, sway: 0.7, spin: 0 },
  autumn: { n: 30, geo: () => join([tri([0, 0, 0.15], [0.095, 0.015, 0], [-0.095, 0.015, 0]), tri([0, 0, -0.14], [-0.095, 0.015, 0], [0.095, 0.015, 0])]), cols: [0xd8702a, 0xb8402a, 0xe0a83a], v: 0.42, sway: 0.6, spin: 2.4 }
};

export function createAlive(kind, o = {}) {
  const today = o.date || new Date(), D = LIVES[kind] || (kind === "hall" ? { flock: [], perch: [], season: seasonOf(today), party: isNewYear(today) } : null); if (!D) return null;
  const group = new THREE.Group(); group.name = "alive"; const info = { n: 0, perched: 0, startles: 0, stars: 0, words: 0 }, steps = [], flocks = [];
  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.7, metalness: 0.1, side: THREE.DoubleSide, emissive: 0x0c0a07, ...o });
  for (const [type, n, cols, size, zone] of [...D.flock, ...(D.more || [])]) flocks.push(flock(type, n, cols, size, zone || BOX, zone ? [] : D.perch));

  function flock(type, n, cols, size, Z, perches) {
    const F = FORM[type], parts = []; const put = (geo, m, side, tinted) => { const I = new THREE.InstancedMesh(geo, m, side ? n * 2 : n); I.frustumCulled = false; I.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (tinted) for (let i = 0; i < I.count; i++) I.setColorAt(i, new THREE.Color(cols[i % n % cols.length]).multiplyScalar(F.glow ? 1 : type === "tin" ? 3.2 : 2.2)); group.add(I); parts.push({ I, side }); };
    const main = F.glow ? new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false }) : mat(0xffffff); if (F.wing) { put(F.wing(), main, 1, true); }
    if (F.page) { const m = mat(F.pageColor); m.color.multiplyScalar(1.5); put(F.page(), m, 1); } put(F.body(), main, 0, true); info.n += n;
    const pick = v => v.set(R(...Z.x), R(...Z.y), R(...Z.z));
    const L = Array.from({ length: n }, (_, i) => ({ p: pick(new THREE.Vector3()), v: new THREE.Vector3(R(-1, 1), 0, 0), to: pick(new THREE.Vector3()), t: R(3, 14), seat: null, sit: 0, ph: i * 1.7, yaw: 0, bank: 0, up: 0, scare: 0, a: 0 }));
    const q = new THREE.Quaternion(), qw = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, "YXZ"), M = new THREE.Matrix4(), W = new THREE.Matrix4(), s = new THREE.Vector3(size, size, size), d = new THREE.Vector3(), axis = new THREE.Vector3(0, 0, 1), sides = [new THREE.Vector3(1, 1, 1), new THREE.Vector3(-1, 1, 1)], zero = new THREE.Vector3(); let T = 0;
    const leave = b => { b.seat = null; b.sit = 0; b.t = R(9, 20); pick(b.to); b.v.y = 0.9; };
    return { scare(pow) { for (const b of L) { if (b.sit) leave(b); b.scare = 1.1 + pow; b.to.set(Math.sign(b.p.x || 1) * Z.x[1] * 1.05, Z.y[1] + 0.35, b.p.z); } },
      step(dt) { T += dt; let i = -1;
        for (const b of L) { i++; b.t -= dt; b.scare = Math.max(0, b.scare - dt);
          if (b.sit) {   /* 앉아 쉼: 날개를 접고 가끔 한 번 턴다 */
            b.p.lerp(d.set(b.seat[0], b.seat[1] + 0.03 * size, b.seat[2]), Math.min(1, dt * 7)); b.up *= 1 - Math.min(1, dt * 6); b.bank *= 1 - Math.min(1, dt * 6); const w = (T + b.ph) % 4.2; b.a += (F.rest + (w < 0.5 ? 0.35 * Math.sin(w * 25) : 0) - b.a) * Math.min(1, dt * 12); if (b.t <= 0) leave(b);
          } else {
            const near = b.p.distanceTo(b.to), sp = F.speed * (b.scare ? 2.3 : b.seat && near < 0.9 ? 0.45 + near * 0.6 : 1);
            if (b.seat && near < 0.12) { b.sit = 1; b.v.set(0, 0, 0); b.t = R(5, 11); }
            else if (!b.seat && near < 0.6) pick(b.to);
            if (!b.seat && b.t <= 0) { const free = perches.filter(x => !L.some(o => o.seat === x)); if (free.length) { b.seat = free[Math.floor(Math.random() * free.length)]; b.to.set(b.seat[0], b.seat[1] + 0.03 * size, b.seat[2]); } else b.t = R(6, 12); }
            d.subVectors(b.to, b.p).normalize().multiplyScalar(sp); if (!b.seat || near > 0.9) d.y += 0.22 * sp * Math.sin(T * 1.7 + b.ph); b.v.lerp(d, Math.min(1, dt * (b.scare ? 5 : b.seat ? 4 : 1.6))); b.p.addScaledVector(b.v, dt);
            const yaw = Math.atan2(b.v.x, b.v.z), dy = Math.atan2(Math.sin(yaw - b.yaw), Math.cos(yaw - b.yaw)); b.yaw += dy * Math.min(1, dt * 4); b.bank += (cl(Math.abs(dy)) * -Math.sign(dy) * 0.7 - b.bank) * Math.min(1, dt * 4); b.up += (Math.atan2(-b.v.y, Math.hypot(b.v.x, b.v.z) + 0.2) * 0.7 - b.up) * Math.min(1, dt * 4);
            const glide = !b.scare && b.v.y < 0 && !(b.seat && near < 1) ? 0.35 : 1; b.a = F.amp * glide * Math.sin(T * F.beat * (b.scare ? 1.6 : 1) + b.ph) + 0.12;
          }
          e.set(b.up, b.yaw, b.bank); q.setFromEuler(e); if (F.glow) { const k = size * (0.8 + 0.25 * Math.sin(T * F.beat + b.ph)); s.setScalar(k); } M.compose(b.p, q, s);
          for (const { I, side } of parts) { if (side) for (let k = 0; k < 2; k++) { qw.setFromAxisAngle(axis, k ? -b.a : b.a); W.compose(zero, qw, sides[k]).premultiply(M); I.setMatrixAt(i + k * n, W); } else I.setMatrixAt(i, M); } }
        for (const { I } of parts) I.instanceMatrix.needsUpdate = true; return L.filter(b => b.sit).length; } };
  }

  if (D.quill) {   /* 저절로 쓰는 깃펜: 한 줄 긋고 되돌아와 다음 줄, 넉 줄이면 잉크를 찍듯 떠올랐다 다시. 놀라면 붕 떴다가 떨어진다 */
    const q = ITEMS.quill(); q.scale.setScalar(1.9); group.add(q); const [x, y, z] = D.quill; let t = 0, lift = 0;
    q.userData.jump = () => { lift = 1; };
    steps.push(dt => { t += dt * (lift > 0.05 ? 0 : 1); lift *= Math.exp(-dt * 2.2); const c = t % 8.4, k = c < 6 ? (c % 1.5) / 1.5 : 0, row = c < 6 ? Math.floor(c / 1.5) : 3, w = k < 0.78 ? k / 0.78 : 1 - sm((k - 0.78) / 0.22), dip = c >= 6 ? Math.sin(PI * (c - 6) / 2.4) : 0; if (c < dt) info.words++;
      q.position.set(x - 0.4 + 0.75 * w * (c < 6 ? 1 : 0), y + (k >= 0.78 ? 0.08 * Math.sin(PI * (k - 0.78) / 0.22) : 0.006 * Math.sin(t * 40)) + 0.3 * dip + 0.8 * lift, z - 0.16 + row * 0.1 * (c < 6 ? 1 : 1 - dip)); q.rotation.set(-0.25, 0, -0.45 + (c < 6 && k < 0.78 ? 0.13 * Math.sin(t * 26) : 0) + PI * 2 * lift); });
    group.userData.quill = q;
  }
  if (D.stars) {   /* 유성: 둥근 창 안을 비스듬히 스친다(꼬리가 길어졌다 사라짐) */
    const [x, y, z, r] = D.stars, g = tri([0, 0.018, 0], [0, -0.018, 0], [-1, 0, 0]), m = glowMat(0xd8dcff, 0), s = new THREE.Mesh(g, m); s.visible = false; group.add(s); let t = 0, next = R(2, 5), a = 0, h = 0;
    steps.push(dt => { t += dt; if (!s.visible) { if (t > next) { t = 0; s.visible = true; info.stars++; a = R(-0.75, -0.35); h = R(-0.1, 0.7) * r; } return; } const k = t / 0.75; if (k >= 1) { s.visible = false; t = 0; next = R(3, 9); return; }
      const half = Math.sqrt(r * r - h * h) * 0.92, u = -half + 2 * half * k, c = Math.cos(a), n = Math.sin(a), len = Math.min(0.7, (u + half)) * Math.sin(PI * Math.min(1, k * 1.05)); s.position.set(x + c * u - n * h, y + n * u + c * h, z); s.rotation.z = a; s.scale.set(Math.max(0.001, len), 1 + 0.6 * Math.sin(PI * k), 1); m.opacity = 0.95 * Math.sin(PI * k); });
  }
  if (D.sparks) {   /* 화덕에서 튀는 불티: 몇 초마다 한 줌이 포물선으로 튀어 바닥에서 꺼진다 */
    const N = 12, [x, y, z] = D.sparks, I = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.03, 0), glowMat(0xff8a2a, 0.95), N), S = Array.from({ length: N }, () => ({ v: new THREE.Vector3(), k: R(0.7, 1) })), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(); I.frustumCulled = false; group.add(I); let t = 0, next = 1.5;
    const pop = () => { t = 0; next = R(2.4, 5.5); for (const o of S) { const a = R(0.25, PI - 0.25); o.v.set(Math.cos(a) * R(0.4, 1.1), R(1.3, 2.7), Math.sin(a) * R(0.5, 1.3)); } }; pop(); t = 9; I.userData.pop = pop; group.userData.sparks = I;
    steps.push(dt => { t += dt; if (t > next + 1) pop(); S.forEach((o, i) => { const u = Math.min(1.3, t * o.k), h = y + o.v.y * u - 2.6 * u * u, on = u < 1.3 && h > 0 ? 1 - u / 1.3 : 0; p.set(x + o.v.x * u, Math.max(0, h), z + o.v.z * u); e.set(t * 9, t * 7 + i, 0); s.setScalar(Math.max(0.0001, on)); I.setMatrixAt(i, M.compose(p, q.setFromEuler(e), s)); }); I.instanceMatrix.needsUpdate = true; });
  }
  if (D.season) {   /* 홀 천장에서 내려와 바닥 앞에서 스러진다. 화로 위로 들어간 것은 열기에 떠밀려 올라가며 사라진다 */
    const F = FALL[D.season], I = new THREE.InstancedMesh(F.geo(), F.glow ? glowMat(0xffffff, F.glow) : mat(0xffffff, { emissive: 0x3a2c30 }), F.n), P = Array.from({ length: F.n }, () => ({ x: R(-6.2, 6.2), z: R(-7.2, 1.6), y: R(0, 5.6), a: R(0, 6), s: R(0.7, 1.25), hot: 0 })), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(); let T = 0;
    const eye = new THREE.Vector3(0, 99, 0); I.onBeforeRender = (r, sc, cam) => { cam.getWorldPosition(eye); };   /* 카메라 바로 앞의 것은 큰 덩어리로 보여 줄인다 */
    I.name = "season"; I.frustumCulled = false; for (let i = 0; i < F.n; i++) I.setColorAt(i, new THREE.Color(F.cols[i % F.cols.length]).multiplyScalar(F.glow ? 1 : 2.4)); group.add(I); info.season = D.season; info.n += F.n;
    steps.push(dt => { T += dt; P.forEach((f, i) => { const near = Math.hypot(f.x, f.z + 5.8); let k;
      if (F.v) { if (near < 1.5 && f.y < 4) f.hot = Math.min(1, f.hot + dt * 1.4); f.y -= F.v * f.s * dt * (1 - 2.2 * f.hot); f.x += Math.sin(T * 0.8 + f.a) * F.sway * dt; f.z += Math.cos(T * 0.6 + f.a * 2) * F.sway * 0.5 * dt; k = sm(f.y / 0.5) * sm((5.7 - f.y) / 0.6) * (1 - f.hot); if (f.y < 0.02 || f.hot >= 1) { f.x = R(-6.2, 6.2); f.z = R(-7.2, 1.6); f.y = 5.65; f.hot = 0; } p.set(f.x, f.y, f.z); }
      else { k = sm(Math.sin(T * 0.9 * f.s + f.a * 3) * 1.6 - 0.2); p.set(f.x + Math.sin(T * 0.35 * f.s + f.a) * F.sway * 1.4, 0.5 + f.y * 0.45 + 0.25 * Math.sin(T * 0.7 + f.a * 2), f.z + Math.cos(T * 0.3 * f.s + f.a) * F.sway); }
      e.set(T * F.spin * f.s + f.a, f.a * 2, Math.sin(T * 1.3 + f.a) * 0.8); s.setScalar(Math.max(0.0001, f.s * k * sm((p.distanceTo(eye) - 2.6) / 4))); I.setMatrixAt(i, M.compose(p, q.setFromEuler(e), s)); }); I.instanceMatrix.needsUpdate = true; });
  }
  if (D.party) {   /* 작은 불꽃놀이: 꼬리가 올라가 → 둥글게 터져 → 처지며 꺼진다. 양쪽이 번갈아 */
    const N = 30, I = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.035, 0).scale(1, 1.8, 1), glowMat(0xffffff, 0.95), N), M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), pal = [0xd8801c, 0xc83058, 0x2a80c0, 0x7a48d8, 0x4aa030]; I.name = "firework"; I.frustumCulled = false; group.add(I);
    const dir = Array.from({ length: N }, (_, i) => { const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); }), c = new THREE.Vector3(); let t = -1.2, side = 1, n = 0; for (let i = 0; i < N; i++) I.setColorAt(i, new THREE.Color(pal[0]));
    const aim = () => { side = -side; n++; info.fireworks = n; c.set(side * R(2.3, 3.5), R(2.5, 3.1), R(-6.2, -5.2)); const a = new THREE.Color(pal[n % 5]), b = new THREE.Color(pal[(n + 2) % 5]); for (let i = 0; i < N; i++) I.setColorAt(i, i % 3 ? a : b); I.instanceColor.needsUpdate = true; }; aim();
    steps.push(dt => { t += dt; if (t > 2.3) { t = -R(0.4, 2.2); aim(); } const rise = cl(t / 0.55), k = cl((t - 0.55) / 1.35), out = 1 - Math.pow(1 - k, 3); for (let i = 0; i < N; i++) {
      if (t < 0) s.setScalar(0.0001); else if (k <= 0) { const u = Math.max(0, rise - i * 0.018); p.set(c.x + 0.03 * Math.sin(i * 2 + t * 30), 1.3 + (c.y - 1.3) * (1 - (1 - u) * (1 - u)), c.z); q.identity(); s.setScalar(i < 9 ? 0.9 * (1 - i / 10) : 0.0001); }
      else { const r = 0.95 * out; p.copy(c).addScaledVector(dir[i], r); p.y -= 0.55 * k * k; v.copy(dir[i]); v.y -= 1.1 * k; q.setFromUnitVectors(up, v.normalize()); s.setScalar(Math.max(0.0001, 1.5 * (1 - sm((k - 0.35) / 0.65)))); }
      I.setMatrixAt(i, M.compose(p, q, s)); } I.instanceMatrix.needsUpdate = true; });
  }
  const update = dt => { dt = Math.min(dt, 0.05); let p = 0; for (const f of flocks) p += f.step(dt); info.perched = p; for (const s of steps) s(dt); }; update(0);
  return { group, info, update, startle(pow = 0.5) { info.startles++; for (const f of flocks) f.scare(pow); const { quill, sparks } = group.userData; if (quill) quill.userData.jump(); if (sparks) sparks.userData.pop(); } };
}
