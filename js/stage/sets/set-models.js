/* 무대 세트 부품(2026-12-24): assets/models/sets/hall.glb(중앙 홀 + 층 공용 소품, npm run assets:hall) · floors.glb(전투 층, npm run assets:floors).
   attachModels 에 [이름, Matrix4] 목록을 주면 재질 묶음(재질 이름 첫 글자: W·S·M·C·P·G)마다 메시 하나로 합쳐 붙인다.
   모델을 못 받으면 화로만 단순한 모양으로 세운다(홀·소각 컷신은 그대로 돈다). */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { Parts } from "./kit.js";

const BASE = new URL("../../../assets/models/sets/", import.meta.url).href;
const KINDS = ["W", "S", "M", "C", "P", "G"], UV = { W: 0.4, S: 0.45, M: 1.5, C: 1.2, P: 1 };
const files = new Map();
/* 이름 → [{geo, color, k}] (원점 기준, Float32) */
export function loadSet(id) {
  if (files.has(id)) return files.get(id);
  const p = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(BASE + id + ".glb").then(gl => {
    const items = new Map(); gl.scene.updateMatrixWorld(true);
    for (const holder of gl.scene.children) { const list = [];
      holder.traverse(n => { if (!n.isMesh) return; const src = n.geometry.index ? n.geometry.toNonIndexed() : n.geometry, out = new THREE.BufferGeometry();
        for (const k of ["position", "normal"]) { const a = src.getAttribute(k), f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { f[i * 3] = a.getX(i); f[i * 3 + 1] = a.getY(i); f[i * 3 + 2] = a.getZ(i); } out.setAttribute(k, new THREE.BufferAttribute(f, 3)); }
        if (src !== n.geometry) src.dispose(); out.applyMatrix4(n.matrixWorld);
        const m = n.material || {}, k = String(m.name || "P")[0]; list.push({ geo: out, color: (m.color || new THREE.Color(1, 1, 1)).getHex(), k: KINDS.includes(k) ? k : "P" }); });
      if (list.length) items.set(holder.name, list); }
    return items;
  }).catch(e => { console.warn("[stage] 세트 모델을 못 받음", id, e && e.message); return null; });
  files.set(id, p); return p;
}
function plainFurnace(set, m) {
  const add = (k, g, c, p) => { set[k].addM(g, c, m.clone().multiply(new THREE.Matrix4().makeTranslation(...p))); g.dispose(); };
  add("S", new THREE.CylinderGeometry(1.6, 1.85, 0.3, 8), 0x6a6088, [0, 0.15, 0]); add("S", new THREE.CylinderGeometry(1.3, 1.45, 0.6, 8), 0x463e62, [0, 0.6, 0]); add("M", new THREE.CylinderGeometry(1.36, 0.75, 0.6, 16), 0xb8924e, [0, 1.18, 0]);
}
/* o.from: 받을 파일들, o.name: 메시 이름 앞말, o.tint: {S, W} 층 색 — 모델의 명암은 두고 색만 바꾼다(부품 하나를 여러 층이 같이 씀) */
const REF = { S: 0.21, W: 0.065 }, _c = new THREE.Color();
const lum = c => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
function tinted(color, to, ref) { const k = Math.min(1.7, Math.max(0.45, Math.pow(lum(_c.set(color)) / ref, 0.7))); return _c.set(to).multiplyScalar(k).getHex(); }
export function attachModels(g, K, list, o = {}) {
  const from = o.from || ["hall"], name0 = o.name || "hall", tint = o.tint || {};
  return Promise.all(from.map(loadSet)).then(all => {
    if (!g.parent) return;
    const set = {}, got = all.every(Boolean); for (const k of KINDS) set[k] = new Parts({ ao: k !== "G" });
    for (const [name, m] of list) { const L = all.map(q => q && q.get(name)).find(Boolean); if (!L) { if (name === "furnace") plainFurnace(set, m); else if (got) console.warn("[stage] 세트 부품 없음", name); continue; }
      for (const q of L) set[q.k].addM(q.geo, tint[q.k] != null ? tinted(q.color, tint[q.k], REF[q.k]) : q.color, m); }
    for (const k of KINDS) if (!set[k].empty()) g.add(set[k].mesh(k === "G" ? K.glow() : K.mat(k), name0 + k, UV[k]));
  });
}
