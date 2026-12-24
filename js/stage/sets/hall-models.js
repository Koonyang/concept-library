/* 중앙 홀 부품(2026-12-24): assets/models/sets/hall.glb (Blender tools/assets/blender/hall-set.py, npm run assets:hall).
   attachHall 에 [이름, Matrix4] 목록을 주면 재질 묶음(재질 이름 첫 글자: W·S·M·C·P·G)마다 메시 하나로 합쳐 붙인다.
   모델을 못 받으면 화로만 단순한 모양으로 세운다(홀·소각 컷신은 그대로 돈다). */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { Parts } from "./kit.js";

const URL_GLB = new URL("../../../assets/models/sets/hall.glb", import.meta.url).href;
const KINDS = ["W", "S", "M", "C", "P", "G"], UV = { W: 0.4, S: 0.45, M: 1.5, C: 1.2, P: 1 };
let hallP = null;
/* 이름 → [{geo, color, k}] (원점 기준, Float32) */
export function loadHall() {
  if (hallP) return hallP;
  hallP = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(URL_GLB).then(gl => {
    const items = new Map(); gl.scene.updateMatrixWorld(true);
    for (const holder of gl.scene.children) { const list = [];
      holder.traverse(n => { if (!n.isMesh) return; const src = n.geometry.index ? n.geometry.toNonIndexed() : n.geometry, out = new THREE.BufferGeometry();
        for (const k of ["position", "normal"]) { const a = src.getAttribute(k), f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { f[i * 3] = a.getX(i); f[i * 3 + 1] = a.getY(i); f[i * 3 + 2] = a.getZ(i); } out.setAttribute(k, new THREE.BufferAttribute(f, 3)); }
        if (src !== n.geometry) src.dispose(); out.applyMatrix4(n.matrixWorld);
        const m = n.material || {}, k = String(m.name || "P")[0]; list.push({ geo: out, color: (m.color || new THREE.Color(1, 1, 1)).getHex(), k: KINDS.includes(k) ? k : "P" }); });
      if (list.length) items.set(holder.name, list); }
    return items;
  }).catch(e => { console.warn("[stage] 중앙 홀 모델을 못 받음 — 단순한 화로로", e && e.message); return null; });
  return hallP;
}
function plainFurnace(set, m) {
  const add = (k, g, c, p) => { set[k].addM(g, c, m.clone().multiply(new THREE.Matrix4().makeTranslation(...p))); g.dispose(); };
  add("S", new THREE.CylinderGeometry(1.6, 1.85, 0.3, 8), 0x6a6088, [0, 0.15, 0]); add("S", new THREE.CylinderGeometry(1.3, 1.45, 0.6, 8), 0x463e62, [0, 0.6, 0]); add("M", new THREE.CylinderGeometry(1.36, 0.75, 0.6, 16), 0xb8924e, [0, 1.18, 0]);
}
export function attachHall(g, K, list) {
  return loadHall().then(items => {
    if (!g.parent) return;
    const set = {}; for (const k of KINDS) set[k] = new Parts({ ao: k !== "G" });
    for (const [name, m] of list) { const L = items && items.get(name); if (!L) { if (name === "furnace") plainFurnace(set, m); else if (items) console.warn("[stage] 홀 부품 없음", name); continue; } for (const q of L) set[q.k].addM(q.geo, q.color, m); }
    for (const k of KINDS) if (!set[k].empty()) g.add(set[k].mesh(k === "G" ? K.glow() : K.mat(k), "hall" + k, UV[k]));
  });
}
