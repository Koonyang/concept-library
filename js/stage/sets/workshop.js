/* 기계 공방: 뒤 가운데 벽돌 화덕(아치 입이 주황으로 이글거림) + 위 굴뚝 갓, 양옆 큰 톱니 벽, 벽을 타는 구리 관과 밸브,
   왼쪽 작업대(바이스·연장), 오른쪽 모루, 리벳 박힌 철판 단. 주황 화덕 빛. 움직임: 톱니 회전, 관에서 김, 화덕 일렁임. */
import * as THREE from "three";
import { gearInto } from "./kit.js";

export const T = {
  bg: 0x120d0a, fog: [0x140e0b, 12, 28],
  floor: 0x46413d, floorEdge: 0x28231f, shelf: 0x3a2a20, column: 0x5a5048,
  books: [0x7a4a2a, 0x3a4a5a, 0xb07a3e, 0x5a3a2a, 0x4a5a4a],
  amb: [0x3a3440, 0.9], key: [0xffc890, 1.35], rim: [0xff8a4a, 0.8],
  spark: 0xffb060, dust: 0xffb070, foot: 0xffd0a0, spot: 0xffc080, pool: 0.38,
  lights: [[0, 1.3, -7.6, 0xff7a30, 2.2, 10], [-5.2, 3.0, -4.2, 0xffb070, 0.9, 8], [5.2, 3.0, -4.2, 0xffb070, 0.9, 8]], flicker: true,
};
const BRICK = 0x6a3a2a, BRICK_D = 0x4a2a1e, IRON = 0x3c3c42, STEEL = 0x6a6a72, COPPER = 0xb0643a, WOOD = 0x5a3e28, FIRE = 0xff6a10, FIRE2 = 0xffa030;

export function build(g, K) {
  const { P, G, R } = K;
  K.dais("oct");
  for (let x = -6.6; x <= 6.6; x += 2.2) P.box(0x34302c, x, 0.004, 0, 0.05, 0.008, 13.4);   /* 철판 이음 + 리벳 */
  for (let z = -6.6; z <= 6.6; z += 2.2) P.box(0x34302c, 0, 0.004, z, 13.4, 0.008, 0.05);
  for (let x = -6.6; x <= 6.6; x += 2.2) for (let z = -6.6; z <= 6.6; z += 0.55) if (x * x + z * z < 46) P.box(0x6a645e, x + 0.12, 0.012, z, 0.06, 0.02, 0.06);

  /* ---- 뒷벽: 벽돌 + 화덕(세트의 얼굴) ---- */
  P.box(BRICK_D, 0, 4.6, -9.3, 20, 9.6, 0.3);
  for (let y = 0.3, r = 0; y < 9.4; y += 0.32, r++) { P.box(0x3a2016, 0, y, -9.14, 20, 0.03, 0.03); for (let x = -9.8 + (r % 2) * 0.35; x < 10; x += 0.7) P.box(0x3a2016, x, y + 0.16, -9.14, 0.03, 0.32, 0.03); }
  const FZ = -8.4;
  P.box(BRICK, 0, 1.6, FZ, 3.8, 3.2, 1.4); P.box(0x5a3022, 0, 3.3, FZ + 0.1, 4.2, 0.25, 1.6);
  G.box(0x1a0806, 0, 1.0, FZ + 0.71, 1.8, 1.4, 0.02); G.add(new THREE.CircleGeometry(0.9, 14, 0, Math.PI), 0x1a0806, [0, 1.7, FZ + 0.715]);   /* 입 안 어둠 */
  K.arch(0, FZ + 0.72, 1.8, 1.7, 0.22, 0x7a4430);
  const fire = K.parts();   /* 이글거림(따로 깜박임) */
  for (let i = 0; i < 7; i++) { const h = 0.45 + R() * 0.55; fire.add(new THREE.ConeGeometry(0.15 + R() * 0.08, h, 5), i % 2 ? FIRE : FIRE2, [-0.6 + i * 0.2, 0.42 + h / 2, FZ + 0.74]); }
  fire.add(new THREE.BoxGeometry(1.6, 0.18, 0.06), 0xc03a10, [0, 0.38, FZ + 0.76]);
  const fireMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), fireMesh = fire.mesh(fireMat, "fire"); g.add(fireMesh);
  /* 굴뚝 갓(위로 좁아짐) + 굴뚝 */
  const hood = new THREE.CylinderGeometry(0.7, 2.0, 1.6, 4); P.add(hood, IRON, [0, 4.25, FZ], [0, Math.PI / 4, 0], [1, 1, 0.6]);
  P.box(IRON, 0, 7.0, FZ - 0.2, 1.0, 4.0, 0.8); for (const y of [5.4, 6.4, 7.4, 8.4]) P.box(STEEL, 0, y, FZ - 0.2, 1.1, 0.1, 0.9);
  P.box(K.accent.clone().multiplyScalar(0.7).getHex(), 0, 3.0, FZ + 0.75, 0.6, 0.3, 0.05);   /* 화덕 명판 */

  /* ---- 톱니 벽(돎): 화덕 양옆 ---- */
  const gears = [];
  for (const [x, y, r, n, dir] of [[-3.3, 2.4, 1.35, 16, 1], [-4.9, 4.0, 0.8, 11, -1.7], [3.3, 2.5, 1.2, 15, -1.1], [4.75, 0.95, 0.7, 10, 1.9], [-4.6, 0.95, 0.55, 9, -2.4]]) {
    const m = gearInto(K.parts(), r, n, x < 0 ? STEEL : 0x8a7a5a, { hub: COPPER, thick: 0.16 }).mesh(K.solid()); m.position.set(x, y, -8.95); g.add(m); gears.push([m, dir / r]); }
  /* ---- 구리 관: 가로·세로 + 밸브 바퀴 ---- */
  const pipe = (x0, y0, x1, y1, z, r = 0.09) => { const L = Math.hypot(x1 - x0, y1 - y0), c = new THREE.CylinderGeometry(r, r, L, 8); P.add(c, COPPER, [(x0 + x1) / 2, (y0 + y1) / 2, z], [0, 0, Math.atan2(x0 - x1, y1 - y0)]); };
  pipe(-9, 4.6, 9, 4.6, -8.95); pipe(-9, 5.0, -2.2, 5.0, -8.9, 0.07); pipe(2.0, 3.6, 2.0, 4.6, -8.7); pipe(-6.2, 0, -6.2, 4.6, -8.9, 0.12); pipe(6.4, 0, 6.4, 4.6, -8.9, 0.12);
  for (const [x, y] of [[-6.2, 2.4], [6.4, 1.8], [2.0, 4.1]]) { P.add(new THREE.TorusGeometry(0.22, 0.035, 3, 10), 0xc03a2a, [x, y, -8.6]); P.box(0xc03a2a, x, y, -8.6, 0.44, 0.04, 0.04); P.box(0xc03a2a, x, y, -8.6, 0.04, 0.44, 0.04); }
  for (const x of [-6.2, 6.4]) { P.add(new THREE.CylinderGeometry(0.25, 0.25, 0.3, 10), STEEL, [x, 3.4, -8.75], [Math.PI / 2, 0, 0]); G.add(new THREE.CircleGeometry(0.18, 10), 0xf0e0b0, [x, 3.4, -8.59]); }   /* 압력계 */

  /* ---- 왼쪽 작업대 + 바이스 + 연장걸이, 오른쪽 모루 ---- */
  const BX = -5.6, BZ = -4.9;
  P.box(WOOD, BX, 0.92, BZ, 2.4, 0.12, 0.9, [0, 0.35, 0]);
  for (const [dx, dz] of [[-1.05, -0.35], [1.05, -0.35], [-1.05, 0.35], [1.05, 0.35]]) P.box(WOOD, BX + dx * 0.94 + dz * 0.34, 0.45, BZ - dx * 0.34 + dz * 0.94, 0.1, 0.9, 0.1);
  P.box(IRON, BX + 0.6, 1.1, BZ + 0.1, 0.3, 0.24, 0.3, [0, 0.35, 0]); P.box(IRON, BX + 0.6, 1.25, BZ + 0.3, 0.06, 0.06, 0.5, [0, 0.35, 0]);
  for (let i = 0; i < 4; i++) P.box(STEEL, BX - 0.7 + i * 0.25, 1.0, BZ, 0.05, 0.04, 0.35, [0, 0.35 + i * 0.3, 0]);
  P.box(WOOD, -6.6, 2.6, -7.2, 2.0, 1.3, 0.08, [0, 0.6, 0]); for (let i = 0; i < 5; i++) P.box(STEEL, -7.3 + i * 0.32, 2.6, -6.85 + i * 0.18, 0.06, 0.7, 0.04, [0, 0.6, 0]);
  P.box(IRON, 5.4, 0.35, -4.9, 0.5, 0.7, 0.5); P.box(IRON, 5.4, 0.8, -4.9, 1.1, 0.25, 0.45); P.add(new THREE.ConeGeometry(0.22, 0.5, 4), IRON, [6.15, 0.8, -4.9], [0, 0, -Math.PI / 2], [1, 1, 0.8]);
  /* 양옆 책장(설계도 두루마리 섞임) */
  for (const a of [-0.88, -0.68, 0.68, 0.88]) { const m = new THREE.Matrix4().makeRotationY(-a).setPosition(Math.sin(a) * 10, 0, -Math.cos(a) * 10 + 1.4);
    K.shelf(m, { h: 4.6, rows: 4, fill: 0.7, frame: 0x2a1e16, trim: 0x4a3426 });
    for (let r = 0; r < 4; r++) if (R() < 0.6) { const v = new THREE.Vector3(0.5, 0.42 + r * 1.04, 0.05).applyMatrix4(m); P.add(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 6), 0x9ab0d0, [v.x, v.y, v.z], [0, 0, Math.PI / 2]); } }
  /* ---- 김(위로 올라가며 사라짐) ---- */
  const steamMat = new THREE.MeshBasicMaterial({ color: 0xe8e0d8, transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false });
  const sp = K.parts(); for (let i = 0; i < 5; i++) sp.add(new THREE.IcosahedronGeometry(0.18 + i * 0.05, 0), 0xffffff, [Math.sin(i * 1.7) * 0.15, i * 0.35, 0]);
  const steam = sp.mesh(steamMat, "steam"); steam.position.set(2.0, 4.75, -8.55); g.add(steam);


  /* KayKit 소품(CC0, kaykit.js) */
  K.kk("D:barrel_large", -6.8, -4.2, { h: 1.4, ry: 0.3 }).kk("D:keg_decorated", 6.7, -4.6, { h: 1.6, ry: -0.5 })
   .kk("M:crate_A_big", 6.9, -5.6, { h: 0.9, ry: 0.2 }).kk("M:weaponrack", -7.2, -6.2, { h: 1.5, ry: 0.4 })
   .kk("M:wheelbarrow", 4.8, -6.6, { h: 0.8, ry: -0.6 }).kk("M:bucket_empty", -4.6, -5.2, { h: 0.45 })
   .kk("R:pot_large", 2.3, -6.4, { h: 0.5 });
  return {
    propSlots: [[-3.2, -5.4], [3.0, -5.6], [-4.2, -2.4], [4.3, -2.6], [-6.0, 0.8], [6.0, 0.8]],
    update(now) { const t = now / 1000; for (const [m, w] of gears) m.rotation.z = t * 0.25 * w;
      const k = 0.8 + 0.12 * Math.sin(t * 9) + 0.08 * Math.sin(t * 23); fireMat.color.setScalar(k);
      const u = (t * 0.35) % 1; steam.position.y = 4.75 + u * 1.2; steam.scale.setScalar(0.7 + u * 0.8); steamMat.opacity = 0.35 * (1 - u); },
  };
}
