/* 등불 문서고: 뒤쪽이 아치로 나뉜 책장 골목(깊이감), 바닥에 쌓인 기록 상자·두루마리 선반, 사슬에 매달린 등잔.
   따뜻한 등불 빛, 짙은 나무, 청록 그늘. 움직임: 등잔이 살짝 흔들리고 깜박임. */
import * as THREE from "three";
import { mtx } from "./kit.js";

export const T = {
  bg: 0x15110e, fog: [0x15110e, 12, 28],
  floor: 0x3b2b20, floorEdge: 0x271c15, shelf: 0x452d1e, column: 0x5e3f2a,
  books: [0x8a3b2e, 0x2e5a5a, 0xb08a3e, 0x3e4a6a, 0x6b4a2e],
  amb: [0x3a4c55, 1.0], key: [0xffcf9e, 1.6], rim: [0x4fa3a3, 0.7],
  spark: 0xffd28a, dust: 0xffc98a, foot: 0xffd9a0, spot: 0xffc684, pool: 0.4,
  lights: [[-3.8, 2.8, -2.8, 0xffa760, 1.4, 10], [3.8, 2.8, -2.8, 0xffa760, 1.4, 10], [0, 2.4, -11, 0xffa760, 1.6, 9]], flicker: true,
};

const BRASS = 0xb08a3e, STONE = 0x6a5440, DARK = 0x2a1d14, PAPER = 0xd9c9a3, LAMP = 0xffc070;

export function build(g, K) {
  const { P, G, R } = K;
  K.dais("oct"); K.planks(new THREE.Color(T.floor).multiplyScalar(0.62).getHex());

  /* ---- 뒤 아치 회랑: 가운데 다섯 칸. 가운데 셋은 안쪽으로 책장 골목이 깊게 이어진다 ---- */
  const RAD = 10, Z0 = 1.4;
  for (let k = -2; k <= 2; k++) {
    const a = k * 0.215, cx = Math.sin(a) * RAD, cz = -Math.cos(a) * RAD + Z0, base = mtx([cx, 0, cz], [0, -a, 0]);
    const at = (x, y, z, rot) => new THREE.Matrix4().multiplyMatrices(base, mtx([x, y, z], rot || [0, 0, 0]));
    K.arch(cx, cz, 1.9, 3.0, 0.36, STONE, -a);
    /* 아치 위 벽(세로 화면에서 보이는 높이까지) + 쐐기돌 */
    P.addM(new THREE.BoxGeometry(2.7, 5.2, 0.3), DARK, at(0, 6.9, -0.25));
    P.addM(new THREE.BoxGeometry(0.42, 3.0, 0.32), STONE, at(-1.3, 5.6, -0.1)); P.addM(new THREE.BoxGeometry(0.42, 3.0, 0.32), STONE, at(1.3, 5.6, -0.1));
    P.addM(new THREE.BoxGeometry(0.3, 0.42, 0.44), K.accent.clone().multiplyScalar(0.8).getHex(), at(0, 4.28, 0.05));
    if (Math.abs(k) <= 1) {
      /* 골목: 양옆 책장 두 칸씩(안쪽을 봄), 바닥, 천장, 끝 벽의 등불 */
      for (const s of [-1, 1]) for (const zz of [-1.25, -3.35]) K.shelf(new THREE.Matrix4().multiplyMatrices(base, mtx([s * 0.98, 0, zz], [0, -s * Math.PI / 2, 0])), { w: 2.0, h: 3.6, rows: 3, d: 0.42, top: false });
      P.addM(new THREE.BoxGeometry(2.2, 0.1, 5.2), DARK, at(0, -0.05, -2.4));
      P.addM(new THREE.BoxGeometry(2.6, 0.2, 5.2), DARK, at(0, 4.35, -2.4));
      K.shelf(at(0, 0, -4.75), { w: 1.9, h: 2.4, rows: 2, d: 0.4, top: false });
      G.addM(new THREE.BoxGeometry(0.5, 0.65, 0.05), LAMP, at(0, 3.2, -4.92));          /* 끝 벽 작은 창빛 */
      P.addM(new THREE.BoxGeometry(0.62, 0.06, 0.1), STONE, at(0, 3.2, -4.88)); P.addM(new THREE.BoxGeometry(0.05, 0.75, 0.1), STONE, at(0, 3.2, -4.88));
      P.addM(new THREE.BoxGeometry(2.0, 4.5, 0.1), DARK, at(0, 2.2, -5.0));
    } else K.shelf(at(0, 0, -0.1), { w: 1.85, h: 2.95, rows: 3, d: 0.42, top: false });
  }
  /* ---- 양옆: 높은 책장(바깥으로 갈수록 앞으로) + 기대 놓은 사다리 ---- */
  K.shelfArc(10, Z0, [-0.86, -0.645, 0.645, 0.86]);
  for (const s of [-1, 1]) { const a = s * 0.645, x = Math.sin(a) * 9.55, z = -Math.cos(a) * 9.55 + Z0 + 0.4;
    for (const dx of [-0.25, 0.25]) P.add(new THREE.BoxGeometry(0.06, 4.4, 0.06), 0x7a5634, [x + dx * Math.cos(a), 2.1, z + dx * Math.sin(a) + 0.4], [-0.2, -a, 0]);
    for (let i = 0; i < 9; i++) P.add(new THREE.BoxGeometry(0.5, 0.04, 0.05), 0x7a5634, [x, 0.3 + i * 0.47, z + 0.4 + 0.84 - i * 0.094], [0, -a, 0]); }

  /* ---- 바닥 잡동사니: 기록 상자 더미, 두루마리 선반, 바닥에 쌓인 책 ---- */
  for (const s of [-1, 1]) { const x = s * 5.7, z = -5.9;   /* 두루마리 선반(격자 칸 + 말린 종이) */
    P.box(DARK, x, 0.9, z, 1.4, 1.8, 0.5, [0, -s * 0.5, 0]);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) P.add(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 6), PAPER, [x + (c - 1.5) * 0.3 * Math.cos(s * 0.5), 0.35 + r * 0.55, z + 0.12 + (c - 1.5) * 0.3 * Math.sin(s * 0.5)], [Math.PI / 2, 0, 0]); }
  const pile = (x, z, n) => { for (let i = 0; i < n; i++) P.box(K.palette[Math.floor(R() * K.palette.length)].getHex(), x, 0.05 + i * 0.1, z, 0.5 - i * 0.03, 0.09, 0.36, [0, R() * 0.8, 0]); };
  pile(-2.2, -5.3, 4); pile(2.6, -5.6, 3); pile(-4.6, -5.9, 5);

  /* ---- 매달린 등잔(흔들림): 사슬 + 놋쇠 뚜껑 + 빛 ---- */
  const lanterns = [];
  for (const [x, , z] of T.lights.slice(0, 2)) {
    const grp = new THREE.Group(); grp.position.set(x, 5.8, z);
    const p = K.parts(), gl = K.parts();
    p.box(0x4a4a50, 0, -1.4, 0, 0.03, 2.8, 0.03);
    p.add(new THREE.ConeGeometry(0.26, 0.2, 6), BRASS, [0, -2.85, 0]); p.box(BRASS, 0, -3.35, 0, 0.36, 0.05, 0.36);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.box(BRASS, dx * 0.15, -3.1, dz * 0.15, 0.03, 0.5, 0.03);
    gl.add(new THREE.CylinderGeometry(0.12, 0.12, 0.38, 6), LAMP, [0, -3.1, 0]);
    grp.add(p.mesh(K.solid()), gl.mesh(K.glow())); g.add(grp); lanterns.push(grp);
  }

  /* KayKit 소품(CC0, kaykit.js) */
  K.kk("D:crates_stacked", -6.4, -4.7, { h: 1.6, ry: 0.4 }).kk("D:box_stacked", 6.5, -4.4, { h: 1.9, ry: -0.5 })
   .kk("D:barrel_small_stack", -5.0, -6.3, { h: 1.0, ry: 0.3 }).kk("D:trunk_large_A", 5.0, -6.1, { h: 0.7, ry: -0.3 })
   .kk("D:table_medium_decorated_A", -2.3, -6.3, { h: 1.0, ry: 0.1 }).kk("D:stool", -1.3, -5.6, { h: 0.45, ry: 0.5 })
   .kk("H:lantern_standing", 2.4, -6.1, { h: 0.6 }).kk("D:keyring_hanging", 2.4, -6.9, { h: 0.9, y: 2.2 });
  return {
    propSlots: [[-4.8, -2.6], [4.8, -2.6], [-3.0, -4.6], [3.0, -4.6], [-6.0, 0.6], [6.0, 0.6]],
    update(now) { lanterns.forEach((l, i) => { l.rotation.z = Math.sin(now / 1500 + i * 1.7) * 0.035; l.rotation.x = Math.sin(now / 2100 + i) * 0.02; }); },
  };
}
