/* 중앙 홀의 시간대(2026-12-31 작업장 3): 기기 시계로 새벽·낮·저녁·밤. 화로 뒤 큰 아치와 양옆 창의 하늘, 홀 전체의 빛, 바닥에 드는 창빛이 함께 바뀐다.
   밤은 처음부터 있던 홀 그대로. 하늘은 색 띠를 층층이 쌓은 로우폴리(셰이더·텍스처·빛을 늘리지 않음) */
import * as THREE from "three";

/* sky 위→아래 띠 색 · star 별 비율 · disc 해·달 [종류, 색, 아치 안 자리 x,y, 반지름] · cloud 구름 색(없으면 없음) · beam 바닥 창빛 · T 홀 빛 덮어쓰기 */
export const PHASES = {
  night: { star: 1, disc: ["moon", 0xf0eaff, -1.1, 3.95, 0.34], beam: [0.015, 0.02, 0.06], T: {} },
  dawn: { sky: [0x2c2c66, 0x4a4488, 0x7a5a98, 0xb0708e, 0xd88a7c, 0xe8a878], star: 0.35, disc: ["sun", 0xffe2b0, 1.45, 2.95, 0.3], cloud: 0xa06a92, beam: [0.09, 0.045, 0.04],
    T: { bg: 0x17122a, fog: [0x2a2040, 12, 29], amb: [0x7a64a0, 1.3], key: [0xffc8b0, 0.95], rim: [0xffa07a, 0.5], dust: 0xffdcc8 } },
  day: { sky: [0x4a78b8, 0x5c8cc4, 0x74a0cc, 0x8fb4d2, 0xa9c4d2, 0xc0cfcc], star: 0, disc: ["sun", 0xfff0c8, -1.3, 3.6, 0.3], cloud: 0xd4dce0, beam: [0.13, 0.11, 0.07],
    T: { bg: 0x1a1a30, fog: [0x2c2e48, 14, 32], amb: [0x8a8cc0, 1.45], key: [0xfff0d8, 1.1], rim: [0xffc890, 0.45], dust: 0xfff0d0 } },
  dusk: { sky: [0x2a2458, 0x55306e, 0x8e3f68, 0xc05848, 0xd87c38, 0xe0a044], star: 0.2, disc: ["sun", 0xffb45a, 1.45, 2.7, 0.36], cloud: 0x7a3a5c, beam: [0.14, 0.06, 0.025],
    T: { bg: 0x1a0f22, fog: [0x2e1a30, 12, 28], amb: [0x7a5488, 1.25], key: [0xffb488, 0.95], rim: [0xff8a4a, 0.6], dust: 0xffc89a } }
};
export const phaseOf = d => { const h = d.getHours(); return h >= 5 && h < 8 ? "dawn" : h >= 8 && h < 17 ? "day" : h >= 17 && h < 20 ? "dusk" : "night"; };
export const skyT = (T, d) => { const phase = phaseOf(d || new Date()); return { ...T, ...PHASES[phase].T, phase }; };

const flat = L => { const g = new THREE.BufferGeometry(), n = L.length / 3, N = new Float32Array(L.length); for (let i = 0; i < n; i++) N[i * 3 + 2] = 1; g.setAttribute("position", new THREE.Float32BufferAttribute(L, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); return g; };
/* 둥근 머리 창(폭 w, 아래 y0, 직선부 끝 h) 모양 하늘. m = 창 행렬(앞 +z) */
export function paintSky(G, m, w, y0, h, S) {
  const r = w / 2, H = h + r - y0, half = y => y <= h ? r : Math.sqrt(Math.max(0, r * r - (y - h) * (y - h))), cols = S.sky.map(c => new THREE.Color(c)), N = 18;
  for (let i = 0; i < N; i++) { const a = y0 + H * i / N, b = y0 + H * (i + 1) / N, p = half(a), q = half(b), u = (1 - (i + 0.5) / N) * (cols.length - 1), k = Math.min(cols.length - 2, Math.floor(u)), c = cols[k].clone().lerp(cols[k + 1], u - k);
    const g = flat([-p, a, 0, p, a, 0, q, b, 0, -p, a, 0, q, b, 0, -q, b, 0]); G.addM(g, c.getHex(), m); g.dispose(); }
  const at = (x, y, z, s) => m.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(...s)));
  if (S.cloud) { const c = new THREE.CircleGeometry(1, 10), base = new THREE.Color(S.cloud), k = w / 4.2; for (const [x, y, s] of [[-0.75, 0.3, 1], [0.8, 0.47, 0.8], [-0.35, 0.62, 0.6]]) for (const [dx, dy, q] of [[-0.42, 0, 0.7], [0, 0.07, 1], [0.45, -0.01, 0.75]]) { const X = (x * 0.9 + dx * s) * k, Y = y0 + H * y + dy * s * k, R = 0.42 * q * s * k; if (Math.abs(X) + R < half(Y)) G.addM(c, base.clone().multiplyScalar(0.92 + 0.12 * q).getHex(), at(X, Y, 0.03, [R * 1.25, R * 0.4, 1])); } c.dispose(); }
}
/* 해: 옅은 겹 둘 + 해. 겹 색은 하늘 띠와 섞은 색 */
export function paintSun(G, m, x, y, r, S) { const c = new THREE.CircleGeometry(1, 28), sun = new THREE.Color(S.disc[1]), sky = new THREE.Color(S.sky[Math.round((S.sky.length - 1) * Math.min(1, Math.max(0, 1 - (y - 0.4) / 6)))]);
  [[2.1, 0.22], [1.5, 0.45], [1, 1]].forEach(([k, a], i) => G.addM(c, sky.clone().lerp(sun, a).getHex(), m.clone().multiply(new THREE.Matrix4().makeScale(r * k, r * k, 1).setPosition(x, y, 0.012 + i * 0.004)))); c.dispose(); }
