/* 도서관 중앙 홀(2026-12-09 큐 양): 첫 화면·도서관 화면의 무대. 층 세트가 아니다(SET_KINDS 밖, index.js HUB_KIND).
   뒤 가운데 큰 화로 — 아래는 푸른 보랏빛, 위로 갈수록 따뜻한 주황으로 번지는 불(섞인 불, 몽환적). 화로 위로 떠도는 책 고리·불씨,
   양옆 높은 책장 벽과 아치. 세트 빛 0번이 화로 빛(stage 가 소각 때 세기를 올린다).
   build 는 furnace:{mouth, surge(v)} 를 돌려준다: 소각 컷신이 책을 mouth 로 넣고 surge(0→1)로 불길을 키운다. */
import * as THREE from "three";

const FX = 0, FZ = -5.8;          /* 화로 자리 */
/* 안락의자에 앉기(2026-12-10): Sit_Chair 클립은 엉덩이가 발 자리보다 0.28 뒤·0.28 위라, 꼬마 발 자리를 의자 가운데서 앞으로 SEAT_F,
   위로 SEAT_Y 에 두면 방석(높이 0.41) 위에 등받이에 기대 앉는다. 걸어 오는 끝은 의자 앞 STAND_F(방석 앞 끝 0.65 밖), 그 전에 VIA_F 를 거친다 */
const SEAT_F = 0.42, SEAT_Y = 0.22, STAND_F = 0.95, VIA_F = 1.6;
export const T = {
  bg: 0x0b0918, fog: [0x120e26, 12, 27],
  floor: 0x2c2840, floorEdge: 0x1c182e, shelf: 0x261f36, column: 0x5a5078,
  books: [0x5a4f9a, 0xc79a6a, 0x3a3462, 0xe0cfa8, 0x7a70b0, 0x9a5a48],
  amb: [0x2a2252, 0.85], key: [0xd2c6ff, 0.85], rim: [0xff9a5a, 0.75],
  spark: 0xffb070, dust: 0xd8c8ff, foot: 0xcbb8ff, spot: 0xb7a6ff, pool: 0.3,
  lights: [[FX, 1.9, FZ + 1.1, 0xff8a4a, 2.4, 9], [-5.2, 3.0, -5.6, 0x8a7cff, 0.9, 7], [5.2, 3.0, -5.6, 0x6fa8ff, 0.8, 7]], flicker: true,
};
const BRASS = 0xb4975a, STONE = 0x46405e, STONE_L = 0x6a6288, VIOLET = 0x7a6cff, ORANGE = 0xffa04a;

/* 아래 보라 → 위 주황 정점 색 원뿔(빛남, 가산 혼합) */
function flameCone(r, h, seg, lo, hi, op) {
  const geo = new THREE.ConeGeometry(r, h, seg, 4, true); geo.translate(0, h / 2, 0);
  const P = geo.attributes.position, col = new Float32Array(P.count * 3), a = new THREE.Color(lo), b = new THREE.Color(hi), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) { const t = Math.min(1, Math.max(0, P.getY(i) / h)); c.copy(a).lerp(b, t * t * 0.6 + t * 0.4); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false });
  return new THREE.Mesh(geo, m);
}
let glowT = null;
function glowTex() {
  if (glowT) return glowT;
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64); glowT = new THREE.CanvasTexture(c); glowT.colorSpace = THREE.SRGBColorSpace; return glowT;
}

export function build(g, K) {
  const { P, G, R } = K;
  K.dais("round"); K.rings(0x3a3454, [3.2, 6.4], 0.05);
  /* 바닥 무늬: 화로를 향해 모이는 빛 선 */
  const ac = new THREE.Color(VIOLET).multiplyScalar(0.3).getHex();   /* 화로 뒤쪽 반원에만(카메라 가까이엔 두지 않음) */
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.5 + i / 8), r = 2.6; G.box(ac, FX + Math.sin(a) * r, 0.01, FZ + 1.2 + Math.cos(a) * r, 0.025, 0.01, 1.4, [0, a, 0]); }

  /* ---- 뒷벽 + 큰 아치(화로 뒤) ---- */
  P.box(STONE, 0, 4.6, -9.35, 22, 9.6, 0.3);
  K.arch(0, -9.1, 4.2, 4.6, 0.45, STONE_L);
  G.add(new THREE.PlaneGeometry(4.2, 4.6), 0x1a1438, [0, 2.3, -9.18]);
  G.add(new THREE.CircleGeometry(2.1, 32, 0, Math.PI), 0x1a1438, [0, 4.6, -9.18]);
  /* 아치 안 별빛 */
  for (let i = 0; i < 30; i++) G.add(new THREE.OctahedronGeometry(0.015 + R() * 0.025, 0), R() < 0.5 ? 0xcabaff : 0xffd2a0, [(R() - 0.5) * 3.8, 0.6 + R() * 5.4, -9.12]);
  /* 책장 벽: 아치 양옆 + 둥글게 감싸는 책장 */
  for (const x of [-3.4, -5.5, 3.4, 5.5]) K.shelf(new THREE.Matrix4().makeTranslation(x, 0, -8.95), { w: 2.0, h: 5.4, rows: 5, d: 0.45, frame: 0x1e1830, trim: 0x372e52 });
  K.shelfArc(10.4, 1.4, [-0.92, -0.74, 0.74, 0.92], { h: 5.0, frame: 0x1e1830, trim: 0x372e52 });
  for (const x of [-2.0, 2.0]) K.column(x, -8.6, 6.0, 0.28, STONE_L);

  /* ---- 화로: 팔각 돌 받침 + 놋쇠 그릇 + 테 + 위로 휘어 오르는 받침대 + 떠 있는 고리 ---- */
  P.add(new THREE.CylinderGeometry(1.55, 1.75, 0.3, 8), STONE_L, [FX, 0.15, FZ], [0, Math.PI / 8, 0]);
  P.add(new THREE.CylinderGeometry(1.15, 1.4, 0.45, 8), STONE, [FX, 0.52, FZ], [0, Math.PI / 8, 0]);
  P.add(new THREE.CylinderGeometry(1.25, 0.75, 0.7, 12), BRASS, [FX, 1.08, FZ]);
  const lip = new THREE.TorusGeometry(1.22, 0.08, 4, 24); P.add(lip, BRASS, [FX, 1.43, FZ], [Math.PI / 2, 0, 0]); lip.dispose();
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4, x = FX + Math.cos(a) * 1.15, z = FZ + Math.sin(a) * 1.15;
    P.box(BRASS, x, 1.95, z, 0.07, 1.1, 0.07, [Math.sin(a) * -0.25, 0, Math.cos(a) * 0.25]);
    G.add(new THREE.OctahedronGeometry(0.08, 0), 0xffc890, [FX + Math.cos(a) * 0.95, 2.52, FZ + Math.sin(a) * 0.95]); }
  G.add(new THREE.CircleGeometry(1.12, 24), 0x2a1a3a, [FX, 1.42, FZ], [-Math.PI / 2, 0, 0]);   /* 그릇 속 어둠(불이 그 위에) */
  const halo = new THREE.Group(); halo.position.set(FX, 2.95, FZ); g.add(halo);
  const hp = K.parts(); const t1 = new THREE.TorusGeometry(0.95, 0.025, 3, 40); hp.add(t1, 0xd8c8ff, [0, 0, 0], [Math.PI / 2, 0, 0]); t1.dispose();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; hp.box(0xffc890, Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95, 0.12, 0.02, 0.05, [0, -a, 0]); }
  halo.add(hp.mesh(K.glow(), "furnaceHalo"));

  /* 불: 원뿔 3겹(바깥 주황 끝, 가운데, 안쪽 보라 심지) + 둥근 빛 */
  const fire = new THREE.Group(); fire.position.set(FX, 1.38, FZ); fire.name = "furnaceFire"; g.add(fire);
  /* 혀 모양 불꽃 여러 개: 가운데 큰 것 + 둘레 작은 것. 가산 혼합이라 겹치면 하얘지므로 각각은 옅게 */
  const TONGUES = [[0, 0, 0.62, 2.1, 0.34], [0.45, 0.1, 0.36, 1.35, 0.3], [-0.42, 0.2, 0.34, 1.5, 0.3], [0.1, -0.45, 0.3, 1.2, 0.28], [-0.2, 0.48, 0.3, 1.25, 0.28], [0.55, -0.35, 0.24, 0.9, 0.26], [-0.6, -0.25, 0.24, 1.0, 0.26]];
  const cones = TONGUES.map(([x, z, r, h, op], i) => { const c = flameCone(r, h, 7, i ? 0x5a48ff : 0x6a58ff, i % 2 ? 0xff7a2a : 0xff9a3a, op); c.position.set(x, 0, z); c.userData.op = op; c.userData.ph = i * 1.3; fire.add(c); return c; });
  const core = flameCone(0.3, 1.0, 6, 0x9fb0ff, 0xd8c8ff, 0.32); core.userData.op = 0.32; core.userData.ph = 9; fire.add(core); cones.push(core);
  const glowM = new THREE.SpriteMaterial({ map: glowTex(), color: 0xa07cff, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
  const glow = new THREE.Sprite(glowM); glow.scale.setScalar(4.2); glow.position.y = 1.0; fire.add(glow);
  const warmM = glowM.clone(); warmM.color.set(0xff8a3a); warmM.opacity = 0.3;   /* 불꽃 윗부분의 따뜻한 빛(보라와 섞임) */
  const warm = new THREE.Sprite(warmM); warm.scale.setScalar(2.6); warm.position.y = 1.9; fire.add(warm);
  /* 불씨: 화로에서 피어올라 흩어진다(보라·주황 섞임) */
  const NE = 40, ep = new Float32Array(NE * 3), ec = new Float32Array(NE * 3), seeds = [];
  for (let i = 0; i < NE; i++) { seeds.push({ a: R() * 6.28, r: 0.2 + R() * 0.8, sp: 0.25 + R() * 0.35, ph: R() }); const c = new THREE.Color(R() < 0.5 ? 0xb8a0ff : 0xffb070); ec.set([c.r, c.g, c.b], i * 3); }
  const eg = new THREE.BufferGeometry(); eg.setAttribute("position", new THREE.BufferAttribute(ep, 3)); eg.setAttribute("color", new THREE.BufferAttribute(ec, 3));
  const em = new THREE.PointsMaterial({ map: glowTex(), vertexColors: true, size: 0.12, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const embers = new THREE.Points(eg, em); embers.position.set(FX, 1.4, FZ); embers.frustumCulled = false; embers.name = "furnaceEmbers"; g.add(embers);

  /* ---- 떠도는 책(화로 위를 천천히 도는 고리) ---- */
  const orbit = new THREE.Group(); orbit.position.set(FX, 0, FZ); g.add(orbit);
  const ob = K.parts(), cols = T.books;
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = 2.4 + (i % 3) * 0.45, y = 2.7 + Math.sin(i * 1.7) * 0.5;
    ob.box(cols[i % cols.length], Math.cos(a) * r, y, Math.sin(a) * r, 0.34, 0.08, 0.46, [Math.sin(i) * 0.5, -a, Math.cos(i * 2) * 0.4]);
    ob.box(0xefe2c0, Math.cos(a) * r, y + 0.01, Math.sin(a) * r, 0.3, 0.06, 0.42, [Math.sin(i) * 0.5, -a, Math.cos(i * 2) * 0.4]); }
  orbit.add(ob.mesh(K.solid(), "floatingBooks"));

  /* KayKit 소품(CC0): 양옆 쉼터 */
  K.kk("F:armchair_pillows", -6.4, -3.6, { h: 1.0, ry: 0.8 }).kk("F:table_low", -5.4, -5.4, { h: 0.45, ry: 0.4 })
   .kk("F:book_set", -5.4, -5.4, { h: 0.35, y: 0.45, ry: 0.4 }).kk("F:armchair_pillows", 6.3, -3.8, { h: 1.0, ry: -0.8 })
   .kk("F:cabinet_small_decorated", 6.2, -6.4, { h: 1.1, ry: -0.5 }).kk("F:lamp_table", 6.2, -6.4, { h: 0.55, y: 1.1, ry: -0.5 });

  /* 바닥에 쌓인 책(바닥에 앉아 읽는 자리 옆) */
  [[-3.5, -0.5, 0.3], [-3.45, -0.48, 0.1], [-3.55, -0.52, -0.2]].forEach(([x, z, r], i) => P.box(cols[(i + 2) % cols.length], x, 0.05 + i * 0.09, z, 0.42, 0.08, 0.55, [0, r, 0]));

  /* 일상 자리(js/stage/life.js): 사서들이 여기서 지내고 오간다. ry = 바라보는 방향 */
  const look = (x, z, tx, tz) => Math.atan2(tx - x, tz - z), fw = (x, z, ry, d) => [x + Math.sin(ry) * d, z + Math.cos(ry) * d];
  const spot = (id, kind, x, z, ry, y = 0) => ({ id, kind, x, z, ry, y });
  const chair = (id, cx, cz, ry) => { const at = d => { const [x, z] = fw(cx, cz, ry, d); return { x, z }; };
    return { ...spot(id, "chair", at(STAND_F).x, at(STAND_F).z, ry), seat: { ...at(SEAT_F), y: SEAT_Y }, via: at(VIA_F) }; };
  const spots = [
    chair("chairL", -6.4, -3.6, 0.8), chair("chairR", 6.3, -3.8, -0.8),
    spot("shelfL", "shelf", -3.4, -8.15, Math.PI), spot("shelfR", "shelf", 3.4, -8.15, Math.PI),
    spot("warmL", "warm", -1.8, -3.6, look(-1.8, -3.6, FX, FZ)), spot("warmR", "warm", 1.8, -3.6, look(1.8, -3.6, FX, FZ)),
    spot("floor", "floor", -2.8, -0.9, 0.5),
    spot("talkA", "talk", 2.3, -1.1, look(2.3, -1.1, 3.4, -1.8)), spot("talkB", "talk", 3.4, -1.8, look(3.4, -1.8, 2.3, -1.1)),
    spot("desk", "desk", -4.95, -4.85, look(-4.95, -4.85, -5.4, -5.4)), spot("cabinet", "desk", 5.65, -5.75, look(5.65, -5.75, 6.2, -6.4)),
  ];
  let heat = 0;
  return {
    propSlots: [[-3.2, -6.4], [3.2, -6.4], [-6.4, -1.8], [6.4, -1.8], [-6.0, 0.8], [6.0, 0.8]],
    spots, avoid: { x: FX, z: FZ, r: 2.3 },
    furnace: { mouth: [FX, 1.6, FZ], surge(v) { heat = Math.max(0, Math.min(1, v)); }, get heat() { return heat; } },
    update(now) {
      const t = now / 1000, h = heat;
      cones.forEach(c => { const ph = c.userData.ph, w = 1 + Math.sin(t * 5.3 + ph) * 0.08 + Math.sin(t * 13 + ph * 2) * 0.04;
        c.scale.set(w * (1 + h * 0.3), (1 + Math.sin(t * 3.4 + ph * 1.7) * 0.16 + Math.sin(t * 8.1 + ph) * 0.06) * (1 + h * 0.7), w * (1 + h * 0.3));
        c.rotation.z = Math.sin(t * 1.9 + ph) * 0.06; c.rotation.x = Math.sin(t * 2.3 + ph * 0.7) * 0.06; c.material.opacity = c.userData.op * (1 - h * 0.45); });
      glowM.opacity = 0.38 + Math.sin(t * 2.2) * 0.05 + h * 0.1; glow.scale.setScalar(4.2 * (1 + h * 0.5)); warmM.opacity = 0.3 + Math.sin(t * 3.1) * 0.04 + h * 0.3; warm.scale.setScalar(2.6 * (1 + h * 0.6));
      seeds.forEach((s, i) => { const k = (t * s.sp * (1 + h * 2) + s.ph) % 1, a = s.a + k * 2;
        ep[i * 3] = Math.cos(a) * s.r * (1 + k); ep[i * 3 + 1] = k * (3.2 + h * 1.5); ep[i * 3 + 2] = Math.sin(a) * s.r * (1 + k); });
      eg.attributes.position.needsUpdate = true; em.opacity = 0.85;
      halo.rotation.y = t * 0.35; halo.position.y = 2.95 + Math.sin(t * 0.9) * 0.08;
      orbit.rotation.y = -t * 0.06; orbit.position.y = Math.sin(t * 0.5) * 0.12;
    },
  };
}
