/* 아공간 「핏빛 정원」(2026-12-20, 큐 양 발상): 사서 책장 「핏빛 정원」이 열면 접대 도중 무대가 이것으로 바뀐다(층 세트가 아님, SET_KINDS 밖).
   검붉은 하늘·안개, 둥근 검은 돌 단에 핏물 웅덩이, 뒤 가운데 피가 넘치는 세 층 분수(꼭대기 큰 장미 = 세트의 얼굴),
   양옆 가시덩굴 아치·장미 덤불·바닥을 기는 가시, 위에서 꽃잎이 천천히 떨어진다.
   부품 모델은 Blender(tools/assets/blender/garden-set.py → assets/models/sets/blood-garden.glb, npm run assets:garden).
   받기 전엔 돌 단·웅덩이만 보이다가 받으면 나타난다(kaykit 소품과 같은 방식). 부품 재질 이름이 G_ 로 시작하면 빛남. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { Parts } from "./kit.js";

export const T = {
  bg: 0x12040a, fog: [0x1e0610, 9, 27],
  floor: 0x2a2024, floorEdge: 0x1a1216, shelf: 0x2a1a1c, column: 0x2e2228,
  books: [0x6a0a18, 0x3a0a14, 0x8a1a2a, 0x2a1a1e, 0x5a2a30],
  amb: [0x6a2a3a, 0.95], key: [0xffc8c8, 1.25], rim: [0xff4a6a, 0.9],
  spark: 0xff5a6a, dust: 0xff8a9a, foot: 0xff9aa8, spot: 0xffd0d4, pool: 0.3,
  lights: [[-4.4, 2.6, -6.4, 0xff3a4a, 1.1, 10], [4.4, 2.6, -6.4, 0xff3a4a, 1.1, 10], [0, 3.8, -6.6, 0xff8a9a, 1.6, 9]], flicker: false,
  autoMat: false,
};
const STONE = 0x2c2428, STONE2 = 0x1c1418, BLOOD = 0x5a0410, BLOOD_HI = 0x8a0a1c;

const URL_GLB = new URL("../../../assets/models/sets/blood-garden.glb", import.meta.url).href;
let gardenP = null;
/* 부품 = 이름 → [{geo(Float32, 원점 기준), color, glow}] */
export function loadGarden() {
  if (gardenP) return gardenP;
  gardenP = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(URL_GLB).then(gl => {
    const items = new Map(); gl.scene.updateMatrixWorld(true);
    for (const holder of gl.scene.children) {
      const list = [];   /* 부품은 모두 원점에서 지었다. 노드 행렬엔 meshopt 양자화를 푸는 배율이 들어 있으니 그대로 곱한다 */
      holder.traverse(n => { if (!n.isMesh) return;
        const src = n.geometry.index ? n.geometry.toNonIndexed() : n.geometry, out = new THREE.BufferGeometry();
        for (const [k, c] of [["position", 3], ["normal", 3]]) { const a = src.getAttribute(k), f = new Float32Array(a.count * c);
          for (let i = 0; i < a.count; i++) { f[i * c] = a.getX(i); f[i * c + 1] = a.getY(i); f[i * c + 2] = a.getZ(i); } out.setAttribute(k, new THREE.BufferAttribute(f, c)); }
        if (src !== n.geometry) src.dispose();
        out.applyMatrix4(n.matrixWorld);
        const m = n.material || {}; list.push({ geo: out, color: (m.color || new THREE.Color(1, 1, 1)).getHex(), glow: /^G_/.test(m.name || "") }); });
      if (list.length) items.set(holder.name, list);
    }
    return items;
  }).catch(e => { console.warn("[stage] 정원 모델을 못 받음 — 돌 단만", e && e.message); return null; });
  return gardenP;
}

/* 장미 한 송이 메시(적 발밑 꽃): 모델을 받았으면 Blender 장미, 아니면 null */
export function gardenRose(items, solid, glow) {
  const L = items && items.get("rose"); if (!L) return null;
  const P = new Parts({ ao: false }), G = new Parts({ ao: false }); for (const q of L) (q.glow ? G : P).addM(q.geo, q.color, new THREE.Matrix4());
  const grp = new THREE.Group(); if (!P.empty()) grp.add(P.mesh(solid, "rose", 1)); if (!G.empty()) grp.add(G.mesh(glow, "rose-g")); return grp;
}

/* 꽃잎 묶음(인스턴스 하나, 꽃잎마다 붉기가 조금씩 다름). 떨어지는 꽃잎과 닫힘 연출(garden-close.js)이 같이 쓴다 */
export function petalMesh(items, n) {
  const pl = items && items.get("petal"), geo = pl ? pl[0].geo.clone() : new THREE.PlaneGeometry(0.12, 0.14);
  return new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false }), n);
}
const TINT = [new THREE.Color(0x5e0a16), new THREE.Color(0xa01828), new THREE.Color(0xc4283a)];
export function petalTint(k) { return new THREE.Color().lerpColors(TINT[k < 0.5 ? 0 : 1], TINT[k < 0.5 ? 1 : 2], (k * 2) % 1); }

export function build(g, K) {
  const { P, G, R } = K;
  K.dais("round");
  /* 핏물 웅덩이(빛남, 납작) */
  for (const [x, z, r] of [[-1.6, -2.6, 0.9], [2.2, -3.4, 0.7], [-3.6, 0.6, 0.55], [3.4, 1.4, 0.5], [0.4, 2.4, 0.4], [-0.4, -5.2, 1.2]]) {
    const c = new THREE.CircleGeometry(r, 14); G.add(c, BLOOD, [x, 0.012, z], [-Math.PI / 2, 0, 0], [1, 0.75 + R() * 0.4, 1]); c.dispose();
    const c2 = new THREE.CircleGeometry(r * 0.55, 10); G.add(c2, BLOOD_HI, [x + 0.1, 0.014, z - 0.05], [-Math.PI / 2, 0, 0]); c2.dispose(); }
  /* 둘레 낮은 돌 턱(조각난 원) */
  for (let i = 0; i < 22; i++) { const a = -Math.PI + i / 22 * Math.PI * 2; if (Math.abs(a) < 0.5) continue;   /* 앞쪽은 비움 */
    const r = 8.6 + R() * 0.3; P.box(i % 3 ? STONE : STONE2, Math.sin(a) * r, 0.2 + R() * 0.15, -Math.cos(a) * r - 0.6, 1.1, 0.4 + R() * 0.4, 0.5, [0, -a, (R() - 0.5) * 0.1]); }
  /* 뒤 벽 대신 검은 돌 기둥 몇 개(분수 뒤로 깊이) */
  for (const [x, z, h] of [[-3.4, -10.4, 6.5], [3.6, -10.6, 7.2], [-7.6, -8.8, 5.2], [7.8, -8.6, 5.6]]) P.box(STONE2, x, h / 2, z, 0.7, h, 0.7, [0, R(), 0]);

  /* ---- Blender 부품 자리 ---- */
  const spots = [
    ["fountain", 0, -8.0, { s: 1.0 }],
    ["arch", -5.0, -6.2, { ry: 0.5, s: 1.0 }], ["arch", 5.0, -6.2, { ry: -0.5, s: 1.0 }],
    ["rosebush", -7.0, -3.2, { ry: 0.6, s: 1.4 }], ["rosebush", 7.1, -3.0, { ry: -0.6, s: 1.4 }],
    ["rosebush", -2.8, -7.6, { ry: 0.2, s: 1.2 }], ["rosebush", 2.9, -7.5, { ry: -0.3, s: 1.2 }],
    ["rosebush", -7.4, 1.6, { ry: 1.2, s: 1.1 }], ["rosebush", 7.4, 1.8, { ry: -1.2, s: 1.1 }],
    ["thorns", -5.6, -1.4, { ry: 0.9, s: 1.2 }], ["thorns", 5.7, -1.2, { ry: -0.9, s: 1.2 }],
    ["thorns", -1.4, -5.8, { ry: 0.1 }], ["thorns", 1.8, -6.0, { ry: -0.2 }],
  ];
  loadGarden().then(items => {
    if (!items || !g.parent) return;
    const A = new Parts(), B = new Parts({ ao: false }), m = new THREE.Matrix4();
    for (const [name, x, z, o] of spots) { const L = items.get(name); if (!L) continue;
      m.compose(new THREE.Vector3(x, o.y || 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, o.ry || 0, 0)), new THREE.Vector3(o.s || 1, o.s || 1, o.s || 1));
      for (const q of L) (q.glow ? B : A).addM(q.geo, q.color, m); }
    if (!A.empty()) { const me = A.mesh(K.solid(), "garden", 1); me.castShadow = me.receiveShadow = true; g.add(me); }
    if (!B.empty()) g.add(B.mesh(K.glow(), "garden-g"));
    /* 떨어지는 꽃잎: 인스턴스 하나(그리기 1번) */
    if (items.get("petal")) { const im = petalMesh(items, PETALS); im.geometry.scale(1.6, 1.6, 1.6); for (let i = 0; i < PETALS; i++) im.setColorAt(i, petalTint(i / PETALS));
      im.name = "petals"; im.frustumCulled = false; g.add(im); petals = im; }
  });
  let petals = null; const PETALS = 46, seeds = Array.from({ length: PETALS }, () => [R() * 16 - 8, R() * 7, R() * 9 - 8, R() * 6.28, 0.25 + R() * 0.35]);
  const pm = new THREE.Matrix4(), pq = new THREE.Quaternion(), pe = new THREE.Euler(), pv = new THREE.Vector3(), ps = new THREE.Vector3(1, 1, 1);
  return {
    propSlots: [[-4.6, -3.0], [4.6, -3.0], [-3.0, -5.2], [3.0, -5.2], [-6.2, 0.4], [6.2, 0.4]],
    update(now) {
      if (!petals) return; const t = now / 1000;
      for (let i = 0; i < PETALS; i++) { const [x, y0, z, ph, sp] = seeds[i], y = 7 - ((y0 + t * sp) % 7);
        pv.set(x + Math.sin(t * 0.7 + ph) * 0.6, y, z + Math.cos(t * 0.5 + ph) * 0.3); pe.set(t * 1.3 + ph, t * 0.9 + ph, t * 0.6); pq.setFromEuler(pe);
        pm.compose(pv, pq, ps); petals.setMatrixAt(i, pm); }
      petals.instanceMatrix.needsUpdate = true;
    },
  };
}
