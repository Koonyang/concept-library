/* KayKit 소품(CC0) 넣기(2026-12-04). 파일은 assets/models/props/<팩>.glb (tools/assets/build-props.mjs 가 만듦).
   세트 build 안에서 K.kk("D:barrel_large", x, z, { h, ry, y, s, rx }) 로 자리만 적어 두면 finish 가
   팩을 받은 뒤 같은 팩 소품을 지오메트리 하나로 합쳐(팩 = 텍스처 하나) 팩마다 그리기 호출 1번으로 붙인다.
   - h: 높이(미터)에 맞춰 크기 조절. 없으면 s(배율, 기본 1). 바닥(y)에 밑면이 닿고 x·z 는 소품 밑면 가운데 기준.
   - 받기 전에는 안 보이다가(보통 첫 층에서 한 번) 받으면 나타난다. 팩은 한 번 받고 계속 쓴다.
   앞 글자: D 던전, F 가구, H 할로윈, R 식당, M 중세. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const KK_PACKS = { D: "dungeon", F: "furniture", H: "halloween", R: "restaurant", M: "medieval" };
const BASE = new URL("../../../assets/models/props/", import.meta.url).href;
const packs = new Map();

/* 양자화된 속성을 Float32 로 풀고 index 를 없앤 position·normal·uv 만 남긴 복사본(합치기 쉽게) */
function plain(src, m) {
  const g = src.index ? src.toNonIndexed() : src, out = new THREE.BufferGeometry();
  for (const [k, n] of [["position", 3], ["normal", 3], ["uv", 2]]) { const a = g.getAttribute(k), f = new Float32Array(g.getAttribute("position").count * n);
    if (a) for (let i = 0; i < a.count; i++) { f[i * n] = a.getX(i); f[i * n + 1] = a.getY(i); if (n === 3) f[i * n + 2] = a.getZ(i); }
    out.setAttribute(k, new THREE.BufferAttribute(f, n)); }
  if (g !== src) g.dispose();
  out.applyMatrix4(m); return out;
}

export function loadPack(id) {
  if (packs.has(id)) return packs.get(id);
  const p = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(BASE + id + ".glb").then(gl => {
    const items = new Map(); let map = null; gl.scene.updateMatrixWorld(true);
    for (const holder of gl.scene.children) {
      const parts = []; holder.traverse(n => { if (!n.isMesh) return; parts.push(plain(n.geometry, n.matrixWorld)); if (!map && n.material && n.material.map) map = n.material.map; });
      if (!parts.length) continue;
      const geo = parts.length > 1 ? mergeGeometries(parts) : parts[0]; if (parts.length > 1) parts.forEach(q => q.dispose());
      geo.computeBoundingBox(); items.set(holder.name, { geo, box: geo.boundingBox.clone() });
    }
    if (map) { map.userData.keep = true; map.anisotropy = 4; }
    return { items, map };
  }).catch(e => { console.warn("[stage] 소품 팩을 못 받음 — 소품 없이", id, e && e.message); return null; });
  packs.set(id, p); return p;
}
export const preloadKK = () => Promise.all(Object.values(KK_PACKS).map(loadPack));

/* 소품 한 개의 놓는 행렬 */
function placeM(it, o) {
  const b = it.box, ht = b.max.y - b.min.y, s = o.h ? o.h / ht : (o.s || 1);
  const c = new THREE.Vector3((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2);
  return new THREE.Matrix4().compose(new THREE.Vector3(o.x, o.y || 0, o.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), new THREE.Vector3(s, s, s))
    .multiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z));
}

/* finish 가 부름. 받으면 g(세트 묶음)에 붙인다 — 그새 층이 바뀌어 g 가 장면에서 빠졌으면 버린다. 끝나면 resolve */
export function attachKK(g, list, env, onMesh) {
  const by = {}; for (const q of list) { const [p, n] = q.name.split(":"); (by[p] = by[p] || []).push({ ...q, n }); }
  return Promise.all(Object.entries(by).map(([p, qs]) => loadPack(KK_PACKS[p]).then(pk => {
    if (!pk || !g.parent) return;
    const geos = []; for (const q of qs) { const it = pk.items.get(q.n); if (!it) { console.warn("[stage] 소품 없음", q.name); continue; } geos.push(it.geo.clone().applyMatrix4(placeM(it, q))); }
    if (!geos.length) return;
    const geo = mergeGeometries(geos); geos.forEach(x => x.dispose());
    geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3));
    /* 세트 재질(kit.js standardMat)과 기능을 똑같이(지도·bump·반사·정점 색) 맞춰 같은 셰이더를 쓴다 → 받은 뒤 그릴 때 컴파일 멈춤 없음 */
    const mat = new THREE.MeshStandardMaterial({ map: pk.map, bumpMap: pk.map, bumpScale: 0, vertexColors: true, roughness: 0.72, metalness: 0.05 });
    if (env) { mat.envMap = env; mat.envMapIntensity = 0.3; }
    const mesh = new THREE.Mesh(geo, mat); mesh.name = "kk:" + KK_PACKS[p]; mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); if (onMesh) onMesh(mesh);
  })));
}
