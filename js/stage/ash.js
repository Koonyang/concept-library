/* 개념의 서고 — 몸이 종이로 바래 뜯겨 나가는 셰이더(2027-01-01 큐 양: 쓰러진 적이 작아지며 사라지지 말고 바스라지게)
   ashable(obj)   캐릭터 재질에 미리 심어 둔다(makeFigure). 평소엔 꺼져 있고, 쓰러질 때 쓰는 사본도 셰이더가 같아 새로 만들지 않는다
   ashSample      지금 자세의 겉면 점들(세계 좌표) — 낱장이 실제로 몸에서 떨어져 나오게
   ashStart       그 몸의 재질을 사본으로 바꾸고 { front(거리), end() } 를 준다. 경계가 dir 방향으로 훑고, 지나가기 직전 살갗은 종이색이 된다 */
import * as THREE from "three";

const OFF = -1e4, KEYS = new WeakMap();   /* 재질 → { prev, key }. userData 는 clone 이 JSON 으로 베껴서 못 쓴다 */
const fresh = () => ({ uAsh: { value: OFF }, uAshO: { value: new THREE.Vector3() }, uAshD: { value: new THREE.Vector3(0, 1, 0) } });
function inject(m, info, u) {
  m.onBeforeCompile = (sh, r) => {
    info.prev.call(m, sh, r); Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAsh;").replace("#include <project_vertex>", "#include <project_vertex>\nvAsh = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vAsh; uniform float uAsh; uniform vec3 uAshO; uniform vec3 uAshD;
float ashH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }`)
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
float ashE = 0.0;
if (uAsh > -1000.0) {   /* 비스듬한 네모 칸마다 뜯기는 때가 달라 낱장 모양으로 떨어진다 */
  vec3 ap = vAsh - uAshO, c = vec3(dot(ap, vec3(0.80, 0.36, -0.48)) * 11.0, dot(ap, vec3(-0.60, 0.48, -0.64)) * 8.0, dot(ap, vec3(0.0, 0.80, 0.60)) * 9.0);
  float av = dot(ap, uAshD) + 0.30 * ashH(floor(c)) + 0.05 * ashH(floor(c * 3.0)) - uAsh;
  if (av < 0.0) discard;
  ashE = 1.0 - smoothstep(0.08, 0.26, av);
}`)
      .replace("#include <dithering_fragment>", "gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.80, 0.69, 0.47) * (0.72 + 0.28 * ashH(floor(vAsh * 14.0))), ashE * 0.92);\n#include <dithering_fragment>");
  };
  m.customProgramCacheKey = () => info.key; return m;
}
export const ASH_ROUGH = 0.35;   /* 칸마다 어긋나는 폭: 경계가 이만큼 더 가야 다 사라진다 */
const mats = n => [].concat(n.material).filter(Boolean);
export function ashable(obj) {
  obj.traverse(n => { if (n.isMesh) for (const m of mats(n)) if (!m.isShaderMaterial && !KEYS.has(m)) { const info = { prev: m.onBeforeCompile, key: m.customProgramCacheKey() + "|ash" }; KEYS.set(m, info); inject(m, info, fresh()); } });
  return obj;
}
export function ashSample(obj, n) {
  const L = [], out = []; let total = 0; obj.updateWorldMatrix(true, true);
  obj.traverseVisible(m => { const p = m.isMesh && m.geometry.attributes.position; if (!p || !mats(m).some(x => KEYS.has(x) && !x.transparent)) return; L.push([m, p.count]); total += p.count; });
  for (const [m, c] of L) { const k = Math.max(2, Math.round(n * c / total)); for (let i = 0; i < k; i++) out.push(m.getVertexPosition(Math.floor((i * 0.618034 + 0.13) % 1 * c), new THREE.Vector3()).applyMatrix4(m.matrixWorld)); }
  return out;
}
export function ashStart(obj, origin, dir) {
  const u = fresh(), old = [], made = new Map(), fade = []; u.uAshO.value.copy(origin); u.uAshD.value.copy(dir);
  const swap = m => { const info = KEYS.get(m); if (!info) return m; if (!made.has(m)) { const c = inject(m.clone(), info, u); made.set(m, c); if (m.transparent && !m.depthWrite) fade.push([c, c.opacity]); } return made.get(m); };
  obj.traverse(n => { if (!n.isMesh) return; old.push([n, n.material]); n.material = Array.isArray(n.material) ? n.material.map(swap) : swap(n.material); });
  return { /* k = 훑은 정도 0~1: 발밑 그림자는 함께 옅어진다 */
    front(v, k) { u.uAsh.value = v; for (const [m, o] of fade) m.opacity = o * (1 - k); },
    end() { for (const [n, m] of old) n.material = m; made.forEach(m => m.dispose()); } };
}
