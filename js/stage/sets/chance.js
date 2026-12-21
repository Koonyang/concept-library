/* 아공간 「확률의 방」(2026-12-21, [경계] 책장 · 폭주 아키타입, docs/design-space.md 연습 ⑱):
   사서 책장 「확률의 방」이 열면 접대 도중 무대가 이것으로 바뀐다(층 세트가 아님, SET_KINDS 밖, 열리면 접대 끝까지 = 상주형).
   깊은 남색 별 공간, 은·남색 바둑판 단, 둘레에 큰 주사위들이 천천히 돌며 떠 있고(눈은 빛남), 단 위엔 확률 곡선 같은 빛 고리.
   모두 키트 부품(Blender 없음). 움직임: 주사위 회전·오르내림, 별 반짝임, 고리 회전. */
import * as THREE from "three";

export const T = {
  bg: 0x05081a, fog: [0x0a1030, 11, 30],
  floor: 0x1c2244, floorEdge: 0x10142c, shelf: 0x1a1e3a, column: 0x2a3060,
  books: [0x3a4a9a, 0x8a9ad8, 0x2a3462, 0xd5dbf0, 0x5a70c0],
  amb: [0x28306c, 0.95], key: [0xd6deff, 1.2], rim: [0x7f9fff, 0.95],
  spark: 0xa8c0ff, dust: 0xd0dcff, foot: 0xdce6ff, spot: 0xc4d0ff, pool: 0.32,
  lights: [[-4.6, 3.0, -5.6, 0x6f8cff, 1.2, 10], [4.6, 3.0, -5.6, 0x9f7fff, 1.1, 10], [0, 4.2, -7.0, 0xdfe6ff, 1.4, 9]], flicker: false,
  autoMat: false,
};
const TILE_A = 0x2a3264, TILE_B = 0x161c3e, SILVER = 0xc8d0e8, DIE = 0xeef0fa, DIE2 = 0x1c2250, PIP = 0x6f8cff, PIP2 = 0xffd27a;

/* 주사위 눈 자리(면 위 [-1,1] 좌표) */
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
/* 면 방향: [법선 축, 부호, 눈 수] — 마주 보는 면 합 7 */
const FACES = [["z", 1, 1], ["z", -1, 6], ["x", 1, 3], ["x", -1, 4], ["y", 1, 5], ["y", -1, 2]];

function makeDie(K, size, body, pip) {
  const grp = new THREE.Group(), S = K.parts(), Gl = K.parts(), h = size / 2, pr = size * 0.085, sp = size * 0.26;
  S.box(body, 0, 0, 0, size, size, size);
  for (const e of [-1, 1]) for (const f of [-1, 1]) {   /* 모서리 깎은 느낌: 가는 테 */
    S.box(DIE2, 0, e * h, f * h, size * 1.01, size * 0.06, size * 0.06); S.box(DIE2, e * h, 0, f * h, size * 0.06, size * 1.01, size * 0.06); S.box(DIE2, e * h, f * h, 0, size * 0.06, size * 0.06, size * 1.01); }
  const disc = new THREE.CircleGeometry(pr, 10);
  for (const [ax, sg, n] of FACES) for (const [u, v] of PIPS[n]) {
    const p = [0, 0, 0], r = [0, 0, 0], o = h + 0.004;
    if (ax === "z") { p[0] = u * sp; p[1] = v * sp; p[2] = sg * o; r[1] = sg > 0 ? 0 : Math.PI; }
    if (ax === "x") { p[2] = u * sp; p[1] = v * sp; p[0] = sg * o; r[1] = sg * Math.PI / 2; }
    if (ax === "y") { p[0] = u * sp; p[2] = v * sp; p[1] = sg * o; r[0] = -sg * Math.PI / 2; }
    Gl.add(disc, n === 6 ? PIP2 : pip, p, r); }
  disc.dispose();
  grp.add(S.mesh(K.solid(), "die", 1), Gl.mesh(K.glow(), "die-pips"));
  return grp;
}

export function build(g, K) {
  const { P, G, R } = K;
  K.dais("round");
  /* 바둑판 단(둥근 단 위 얇은 타일) */
  for (let i = -5; i <= 5; i++) for (let j = -6; j <= 3; j++) { const x = i * 1.1, z = j * 1.1 - 1.2; if (x * x + (z + 1.2) * (z + 1.2) > 34) continue;
    P.box((i + j) & 1 ? TILE_A : TILE_B, x, 0.012, z, 1.08, 0.02, 1.08); }
  /* 단 둘레 은 테 + 바닥 빛 고리 둘(확률 곡선) */
  P.add(new THREE.TorusGeometry(6.5, 0.07, 3, 48), SILVER, [0, 0.04, -1.2], [Math.PI / 2, 0, 0]);
  const ringG = new THREE.Group(); ringG.position.set(0, 0.03, -1.2); g.add(ringG);
  const rg = K.parts(); for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, r = 7.3 + 0.35 * Math.sin(a * 3); rg.box(i % 6 ? PIP : PIP2, Math.cos(a) * r, 0, Math.sin(a) * r, 0.5, 0.015, 0.05, [0, -a + Math.PI / 2, 0]); }
  ringG.add(rg.mesh(K.glow(), "chance-ring"));
  /* 뒤 별 하늘: 큰 반원 벽 대신 떠 있는 별들(반짝임) */
  const tw = K.parts();
  for (let i = 0; i < 90; i++) { const a = -Math.PI * 0.9 + R() * Math.PI * 0.8, r = 11 + R() * 5, y = 0.6 + R() * 8;
    tw.add(new THREE.OctahedronGeometry(0.03 + R() * 0.05, 0), R() < 0.15 ? PIP2 : 0xffffff, [Math.cos(a) * r, y, Math.sin(a) * r - 2]); }
  const twMat = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, toneMapped: false }); g.add(tw.mesh(twMat, "chance-stars"));
  /* 뒤 가운데: 은 받침 위 가장 큰 주사위(세트의 얼굴), 둘레 기둥 조각 */
  P.add(new THREE.CylinderGeometry(1.2, 1.5, 0.5, 8), SILVER, [0, 0.25, -8.4]); P.add(new THREE.CylinderGeometry(0.9, 1.1, 0.3, 8), DIE2, [0, 0.62, -8.4]);
  for (const [x, z, h] of [[-4.6, -9.6, 5.5], [4.8, -9.4, 6.2], [-8.4, -6.8, 4.4], [8.4, -6.6, 4.8]]) { P.box(DIE2, x, h / 2, z, 0.8, h, 0.8, [0, R(), 0]); P.box(SILVER, x, h + 0.08, z, 0.95, 0.16, 0.95); }
  /* 떠 있는 주사위: [x, y, z, 크기, 몸 색] — 하나하나 따로 돈다(그리기 2번씩) */
  const dice = [[0, 3.0, -8.4, 2.0, DIE], [-5.6, 2.4, -6.4, 1.1, DIE], [5.8, 2.8, -6.2, 1.25, DIE2], [-7.6, 4.6, -2.8, 0.8, DIE2], [7.4, 4.2, -2.4, 0.9, DIE]]
    .map(([x, y, z, s, c], k) => { const d = makeDie(K, s, c, c === DIE ? PIP : 0xa8c0ff); d.position.set(x, y, z); d.rotation.set(R() * 6, R() * 6, R() * 6); g.add(d);
      return { d, y, sp: [0.25 + R() * 0.3, 0.2 + R() * 0.3, 0.1 + R() * 0.2].map(v => v * (k ? 1 : 0.5)), ph: R() * 6 }; });

  return {
    propSlots: [[-4.6, -3.0], [4.6, -3.0], [-3.0, -5.2], [3.0, -5.2], [-6.2, 0.4], [6.2, 0.4]],
    update(now) { const t = now / 1000;
      for (const q of dice) { q.d.rotation.x = q.ph + t * q.sp[0]; q.d.rotation.y = q.ph * 0.7 + t * q.sp[1]; q.d.rotation.z = t * q.sp[2]; q.d.position.y = q.y + Math.sin(t * 0.8 + q.ph) * 0.25; }
      ringG.rotation.y = t * 0.05; twMat.color.setScalar(0.7 + 0.3 * Math.sin(t * 2.1)); },
  };
}
