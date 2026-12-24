/* 무대 세트 공통 부품(2026-12-04). 세트 파일(court.js …)이 이것으로 자기 서고를 짓는다.
   그리기 호출을 아끼려고 같은 재질의 부품은 정점 색을 구워 한 메시로 합친다(Parts).
   - K.P   : 보통 부품(빛 받음, Lambert flat)        K.G : 빛나는 부품(빛 안 받음, 톤매핑 없음)
   - K.shelf(m, opt) : 책장 한 칸(틀은 K.P, 책은 K.books → 인스턴스 하나)
   - K.dais(shape)   : 싸우는 단(윗면 y=0) + 둘레 낮은 바닥(y=-0.22)
   - K.finish(g)     : 모아 둔 것을 g 에 붙인다
   좌표: 앞(카메라 쪽) +z. 유닛은 x∈[-4.2,4.2], z∈[-1,1] 에 선다. 카메라 위 끝은 가로 화면에서 뒤(z≈-9) 높이 ~4.4. */
import * as THREE from "three";
import { attachKK } from "./kaykit.js";
import { woodTex, stoneTex, clothTex, metalTex, spineTex, pagesTex, whiteTex, cheapBump } from "./textures.js";

export const lam = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c, flatShading: true }, o || {}));
export const box = new THREE.BoxGeometry(1, 1, 1); box.userData.keep = true;   /* 인스턴스용 단위 상자(공유) */
export function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
export function mtx(pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  return new THREE.Matrix4().compose(_v.set(pos[0], pos[1], pos[2]), _q.setFromEuler(_e.set(rot[0], rot[1], rot[2])), typeof scale === "number" ? _s.setScalar(scale) : _s.set(scale[0], scale[1], scale[2]));
}

/* 합쳐 그릴 부품 묶음: add 할 때 모양·색·위치를 굽는다 */
export class Parts {
  /* ao: 바닥 가까운 곳을 어둡게 구움(접지 그늘). 빛나는 부품은 끔 */
  constructor(o = {}) { this.list = []; this.tris = 0; this.ao = o.ao !== false; this.jit = o.jitter || 0; this.R = rnd(o.seed || 97); }
  /* geo 는 복사해서 쓴다(원본은 버려도 됨). pos·rot·scale 또는 Matrix4 */
  add(geo, color, pos, rot, scale) { return this.addM(geo, color, pos instanceof THREE.Matrix4 ? pos : mtx(pos, rot, scale)); }
  addM(geo, color, m) {
    if (this.route) { const t = this.route(color); if (t && t !== this) { t.addM(geo, color, m); return this; } }
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()); g.deleteAttribute("uv"); if (!g.attributes.normal) g.computeVertexNormals();
    g.applyMatrix4(m);
    const c = new THREE.Color(color); if (this.jit) c.multiplyScalar(1 + (this.R() - 0.5) * 2 * this.jit);
    const n = g.attributes.position.count, col = new Float32Array(n * 3), P = g.attributes.position;
    for (let i = 0; i < n; i++) { let k = 1; if (this.ao) { const t = Math.min(1, Math.max(0, (P.getY(i) + 0.25) / 1.6)); k = 0.42 + 0.58 * t * t * (3 - 2 * t); }
      col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k; }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); this.list.push(g); this.tris += n / 3; return this;
  }
  /* 상자 하나(가장 많이 씀): 가운데 x,y,z, 크기 w,h,d */
  box(color, x, y, z, w, h, d, rot) { return this.add(box, color, [x, y, z], rot || [0, 0, 0], [w, h, d]); }
  empty() { return !this.list.length; }
  /* uvScale 를 주면 면 방향에 따라 월드 좌표로 UV 를 만든다(질감이 상자 크기와 상관없이 같은 밀도로 덮임) */
  mesh(material, name, uvScale) {
    let n = 0; for (const g of this.list) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
    for (const g of this.list) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); }
    this.list = [];
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    if (uvScale) { const uv = new Float32Array(n * 2);
      for (let t = 0; t < n; t += 3) { let ax = 0, ay = 0, az = 0; for (let k = 0; k < 3; k++) { ax += Math.abs(nor[(t + k) * 3]); ay += Math.abs(nor[(t + k) * 3 + 1]); az += Math.abs(nor[(t + k) * 3 + 2]); }
        for (let k = 0; k < 3; k++) { const i = t + k, x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
          const [u, v] = ay >= ax && ay >= az ? [x, z] : ax >= az ? [z, y] : [x, y]; uv[i * 2] = u * uvScale; uv[i * 2 + 1] = v * uvScale; } }
      geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); }
    geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, material); if (name) m.name = name; return m;
  }
}
export function standardMat(k, env) {
  const d = MATS[k] || MATS.P, m = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: d.rough, metalness: d.metal });
  if (d.tex) { const t = d.tex(); m.map = t; if (d.bump) { m.bumpMap = t; m.bumpScale = d.bump; cheapBump(m); } }
  if (env) { m.envMap = env; m.envMapIntensity = d.env; }
  return m;
}
export const solidMat = () => lam(0xffffff, { vertexColors: true });
export const glowMat = () => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });

/* 세트 하나를 짓는 도구 상자 */
/* 재질 묶음: 같은 재질 부품끼리 한 메시. 나무·돌·금속·천은 질감 + 반사, P 는 무늬 없는 칠, G 는 빛남 */
const MATS = {
  P: { tex: whiteTex, uv: 1, rough: 0.8, metal: 0.05, env: 0.1, bump: 0 },
  W: { tex: woodTex, uv: 0.4, rough: 0.5, metal: 0.0, env: 0.18, bump: 0.6 },
  S: { tex: stoneTex, uv: 0.45, rough: 0.85, metal: 0.0, env: 0.1, bump: 1.2 },
  M: { tex: metalTex, uv: 1.5, rough: 0.32, metal: 0.85, env: 1.2, bump: 0.15 },
  C: { tex: clothTex, uv: 1.2, rough: 0.95, metal: 0.0, env: 0.05, bump: 0.4, sheen: true },
};
export function makeKit(T, accent, o = {}) {
  const R = rnd(o.seed || 7919), P = new Parts(), G = new Parts({ ao: false }), books = [], W = new Parts({ jitter: 0.14, seed: 3 }), S = new Parts({ jitter: 0.12, seed: 5 }), M = new Parts(), C = new Parts({ jitter: 0.06, seed: 7 });
  /* K.P 에 넣은 부품은 색으로 재질을 골라 보낸다(2026-12-04): 갈색 = 나무, 회색·푸른 회색 = 돌, 밝은 놋쇠·구리색 = 금속, 나머지(종이·초·풀·유리) = 그대로.
     세트가 직접 W·S·M·C 를 고르면 그게 우선. T.autoMat === false 면 끔 */
  if (T.autoMat !== false) { const hsl = {}; P.route = c => { new THREE.Color(c).getHSL(hsl); const { h, s, l } = hsl;
    if (l < 0.03 || l > 0.8) return null;
    if (h > 0.03 && h < 0.17 && s > 0.38 && l >= 0.36) return M;
    if (s < 0.22) return S;
    if (h > 0.5 && h < 0.72 && s < 0.4) return S;
    if ((h < 0.13 || h > 0.97) && l < 0.42) return W;
    return null; }; }
  const palette = [...T.books, accent.getHex()].map(c => new THREE.Color(c));
  const shelfCol = new THREE.Color(T.shelf), trimCol = shelfCol.clone().multiplyScalar(1.35);
  const K = {
    T, accent, R, P, G, W, S, M, C, books, palette, env: o.env || null, kkList: [], subs: [], gaps: [], waits: [], shelfAt: [], bare: !!o.bare,
    /* 따로 켜고 끄는 구역: 묶음 g 에 자기 kit 를 하나 더 준다(finish 가 같이 마무리) */
    sub(g) { const k = makeKit(T, accent, { env: o.env, seed: 4241, bare: true }); K.subs.push({ K: k, g }); return k; },
    /* KayKit 소품 자리: K.kk("D:barrel_large", x, z, { h, ry, y, s }) — kaykit.js 참고 */
    kk(name, x, z, q = {}) { K.kkList.push({ ...q, name, x, z }); return K; },
    /* 재질 하나: K.mat("W") — 따로 움직이는 묶음에 쓰려면 */
    mat: k => standardMat(k, o.env),
    /* 새 묶음(따로 움직이는 부품용): K.parts().box(...).mesh(K.solid()) */
    parts: () => new Parts(), solid: () => standardMat("P", o.env), glow: glowMat,
    /* 책장 한 칸. m = 바닥 가운데의 Matrix4(앞 +z). w 폭, h 높이, rows 칸 수, d 깊이. frame/trim 색 바꿀 수 있음 */
    shelf(m, o = {}) {
      const w = o.w || 2.1, h = o.h || 4.8, rows = o.rows || 4, d = o.d || 0.5, fc = o.frame != null ? o.frame : shelfCol.getHex(), tc = o.trim != null ? o.trim : trimCol.getHex();
      const L = (x, y, z, sw, sh, sd, c) => W.addM(box, c, new THREE.Matrix4().multiplyMatrices(m, mtx([x, y, z], [0, 0, 0], [sw, sh, sd])));
      L(0, h / 2, -d / 2 + 0.04, w, h, 0.08, fc);                       /* 뒤판 */
      L(-w / 2 + 0.06, h / 2 + 0.05, 0, 0.14, h + 0.1, d + 0.08, tc); L(w / 2 - 0.06, h / 2 + 0.05, 0, 0.14, h + 0.1, d + 0.08, tc);   /* 옆 기둥 */
      K.shelfAt.push({ m, w, d }); if (!K.bare) L(0, -0.12, 0.05, w + 0.15, 0.24, d + 0.12, fc);   /* 단 둘레 바닥은 한 단 낮다: 받침을 거기까지 내린다 */
      const rowH = (h - 0.45) / rows;
      for (let r = 0; r <= rows; r++) L(0, 0.22 + r * rowH, 0.02, w - 0.12, 0.06, d, tc);   /* 선반 판 */
      if (o.top !== false) L(0, h + 0.12, 0.04, w + 0.3, 0.22, d + 0.2, tc);   /* 윗 몰딩 */
      L(0, 0.1, 0.05, w + 0.15, 0.2, d + 0.12, tc);                         /* 받침 */
      const fill = o.fill == null ? 1 : o.fill;
      for (let r = 0; r < rows; r++) { let bx = -w / 2 + 0.15;
        while (bx < w / 2 - 0.22) {
          /* deco(중앙 홀): 눕혀 쌓은 책 · 소품 자리(K.gaps 에 놓는 행렬) · 빈틈 */
          if (o.deco && bx < w / 2 - 0.68) { const q = R(), y0 = 0.25 + r * rowH;
            if (q < 0.045) { let y = y0; for (let i = 0, n = 2 + Math.floor(R() * 3); i < n; i++) { const th = 0.08 + R() * 0.05, L = 0.4 + R() * 0.1; books.push({ m: new THREE.Matrix4().multiplyMatrices(m, mtx([bx + 0.27 + (R() - 0.5) * 0.05, y + th / 2, 0.03], [0, (R() - 0.5) * 0.2, Math.PI / 2], [th, L, 1])), c: palette[Math.floor(R() * palette.length)] }); y += th + 0.004; } bx += 0.56; continue; }
            if (q < 0.085) { K.gaps.push(new THREE.Matrix4().multiplyMatrices(m, mtx([bx + 0.27, y0, 0.06]))); bx += 0.56; continue; }
            if (q < 0.1) { bx += 0.12 + R() * 0.12; continue; } }
          const bw = 0.08 + R() * 0.11, bh = rowH * (0.55 + R() * 0.3), c = palette[Math.floor(R() * palette.length)];
          if (R() < fill) { const lean = R() < 0.1 ? (R() - 0.5) * 0.45 : 0;
            books.push({ m: new THREE.Matrix4().multiplyMatrices(m, mtx([bx + bw / 2, 0.25 + r * rowH + bh / 2, 0.02], [0, 0, lean], [bw, bh, Math.min(1, d / 0.5)])), c }); }
          bx += bw + 0.012; } }
    },
    /* 책장 호: 반지름 r 원 위(가운데 z0), 각도 목록. 뒤쪽(-z)에서 가운데를 본다 */
    shelfArc(r, z0, angles, o) { for (const a of angles) K.shelf(mtx([Math.sin(a) * r, o && o.y || 0, -Math.cos(a) * r + z0], [0, -a, 0]), o); },
    /* 싸우는 단: shape "oct"|"round"|"square". 윗면 y=0, 둘레 바닥 y=-0.22(한 단 낮다) */
    dais(shape, o = {}) {
      const P = K[o.mat || "P"], top = new THREE.Color(T.floor), edge = new THREE.Color(T.floorEdge);
      if (shape === "square") { P.box(top.getHex(), 0, -0.15, 0.8, 13.4, 0.3, 12.4); P.box(edge.getHex(), 0, -0.2, 7.05, 13.8, 0.2, 0.5); }
      else { const seg = shape === "round" ? 40 : 8, g = new THREE.CylinderGeometry(7.2, 7.4, 0.3, seg); P.add(g, top.getHex(), [0, -0.15, 0], [0, shape === "oct" ? Math.PI / 8 : 0, 0]); g.dispose();
        const lip = new THREE.CylinderGeometry(7.45, 7.6, 0.12, seg); P.add(lip, edge.getHex(), [0, -0.1, 0], [0, shape === "oct" ? Math.PI / 8 : 0, 0]); lip.dispose(); }
      if (o.trim !== false && shape !== "square") { const seg = shape === "round" ? 48 : 8, t = new THREE.TorusGeometry(7.25, 0.04, 3, seg);
        G.add(t, accent.clone().multiplyScalar(0.55).getHex(), [0, 0.01, 0], [Math.PI / 2, 0, shape === "oct" ? Math.PI / 8 : 0]); t.dispose(); }
      const ground = new THREE.CylinderGeometry(15, 15, 0.1, 24); P.add(ground, o.ground != null ? o.ground : edge.clone().multiplyScalar(0.7).getHex(), [0, -0.27, -2]); ground.dispose();
      K.shape = shape;
    },
    /* 단 위 줄무늬: 마루 판(세로 줄) */
    planks(color, step = 0.5, R0 = 6.9) {
      for (let x = -R0 + 0.15; x <= R0; x += step) { const L = 2 * Math.sqrt(Math.max(0, R0 * R0 - x * x)) * 0.96; if (L > 0.5) P.box(color, x, 0.003, 0, 0.03, 0.006, L); }
    },
    /* 단 위 바둑판 줄(돌·타일) */
    grid(color, step = 1.1, R0 = 6.8) {
      for (let x = -R0; x <= R0 + 0.01; x += step) { const L = 2 * Math.sqrt(Math.max(0, R0 * R0 - x * x)) * 0.97; if (L > 0.4) P.box(color, x, 0.003, 0, 0.04, 0.006, L); }
      for (let z = -R0; z <= R0 + 0.01; z += step) { const L = 2 * Math.sqrt(Math.max(0, R0 * R0 - z * z)) * 0.97; if (L > 0.4) P.box(color, 0, 0.003, z, L, 0.006, 0.04); }
    },
    /* 동심원 고리 줄(원판 단) */
    rings(color, radii, w = 0.05) { for (const r of radii) { const g = new THREE.TorusGeometry(r, w, 2, 48); P.add(g, color, [0, 0.008, 0], [Math.PI / 2, 0, 0], [1, 1, 0.12]); g.dispose(); } },
    /* 기둥(받침+8각 몸통+머리) */
    column(x, z, h = 4.6, r = 0.3, color, mk = "S") {
      const c = color != null ? color : T.column || T.shelf, P = K[mk];
      P.box(c, x, 0.05, z, r * 3.2, 0.58, r * 3.2);
      const g = new THREE.CylinderGeometry(r, r * 1.12, h - 0.7, 8); P.add(g, c, [x, 0.34 + (h - 0.7) / 2, z]); g.dispose();
      P.box(c, x, h - 0.28, z, r * 2.6, 0.16, r * 2.6); P.box(c, x, h - 0.12, z, r * 3.1, 0.24, r * 3.1);
    },
    /* 아치(두 기둥 + 반원 띠). 가운데 x,z, 안쪽 폭 w, 기둥 높이 h, 띠 굵기 t, 방향 ry */
    arch(x, z, w, h, t, color, ry = 0, mk = "S") {
      const P = K[mk], base = mtx([x, 0, z], [0, ry, 0]), L = (px, py, pz, sw, sh, sd) => P.addM(box, color, new THREE.Matrix4().multiplyMatrices(base, mtx([px, py, pz], [0, 0, 0], [sw, sh, sd])));
      L(-w / 2 - t / 2, h / 2, 0, t, h, t * 1.1); L(w / 2 + t / 2, h / 2, 0, t, h, t * 1.1);
      L(-w / 2 - t / 2, h + 0.05, 0, t * 1.3, 0.1, t * 1.3); L(w / 2 + t / 2, h + 0.05, 0, t * 1.3, 0.1, t * 1.3);
      const g = new THREE.TorusGeometry(w / 2 + t / 2, t / 2, 4, 10, Math.PI); P.addM(g, color, new THREE.Matrix4().multiplyMatrices(base, mtx([0, h, 0], [0, 0, 0], [1, 1, 1.1]))); g.dispose();
    },
  };
  return K;
}

/* 풋라이트: 단 앞 가장자리를 따라. shape 에 맞춘 자리 */
export function footlights(g, T, shape) {
  const pts = [];
  if (shape === "square") for (let i = 0; i < 17; i++) pts.push([-6.2 + 12.4 * i / 16, 6.8]);
  else for (let i = 0; i < 17; i++) { const a = -1.15 + 2.3 * i / 16;
    const r = shape === "round" ? 7.05 : 7.05 / Math.cos(((a + Math.PI / 8) % (Math.PI / 4) + Math.PI / 4) % (Math.PI / 4) - Math.PI / 8);
    pts.push([Math.sin(a) * Math.min(r, 7.6) * 0.97, Math.cos(a) * Math.min(r, 7.6) * 0.97]); }
  const foot = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.07, 0), new THREE.MeshBasicMaterial({ color: T.foot, toneMapped: false }), pts.length); foot.name = "footlights";
  const tmp = new THREE.Object3D(); pts.forEach(([x, z], i) => { tmp.position.set(x, 0.07, z); tmp.updateMatrix(); foot.setMatrixAt(i, tmp.matrix); });
  g.add(foot); return foot;
}
/* 가운데 핀 조명 웅덩이(가짜 빛, 덧셈 섞기) */
let poolT = null;
function poolTex() {
  if (poolT) return poolT;
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), gr = x.createRadialGradient(64, 64, 4, 64, 64, 63);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.55, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128); poolT = new THREE.CanvasTexture(c); poolT.userData.keep = true; return poolT;
}
export function spotPool(g, T) {
  const pool = new THREE.Mesh(new THREE.CircleGeometry(4.4, 32), new THREE.MeshBasicMaterial({ map: poolTex(), color: T.spot, transparent: true, opacity: T.pool || 0.42, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  pool.name = "spotPool"; pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.014, 0.2); pool.renderOrder = 1; g.add(pool); return pool;
}
/* 모아 둔 부품을 붙인다 */
export function finish(K, g) {
  for (const k of ["P", "W", "S", "M", "C"]) if (!K[k].empty()) { const m = K[k].mesh(standardMat(k, K.env), "set" + k, MATS[k].uv); if (k === "P") m.name = "setSolid"; m.receiveShadow = true; g.add(m); }   /* 그림자는 받기만(드리우기는 캐릭터·소품만 — 세트 전체를 그림자 패스로 또 그리면 느림) */
  if (!K.G.empty()) g.add(K.G.mesh(glowMat(), "setGlow"));
  if (K.books.length) { const b = bookMesh(K.books, K.env); b.receiveShadow = true; g.add(b); }
  if (!K.bare) { footlights(g, K.T, K.shape || "oct"); spotPool(g, K.T); }   /* bare: 덧붙인 구역(중앙 홀 앞쪽) — 단·조명은 본 세트에 이미 있음 */
  K.kkReady = K.kkList.length ? attachKK(g, K.kkList, K.env) : Promise.resolve();
  if (K.waits.length) K.kkReady = Promise.all([K.kkReady, ...K.waits]);   /* 세트가 따로 받는 모델 */
  if (K.subs.length) { for (const s of K.subs) finish(s.K, s.g); K.kkReady = Promise.all([K.kkReady, ...K.subs.map(s => s.K.kkReady)]); }
}
/* 책: 앞(+z)=책등(아틀라스 4칸 중 하나, 금박 띠), 위·아래=종이 단면(물들지 않음), 옆=가죽 */
function bookMesh(books, env) {
  const geo = new THREE.BoxGeometry(1, 1, 0.3), n = books.length;
  const spine = new THREE.MeshStandardMaterial({ map: spineTex(), bumpMap: spineTex(), bumpScale: 0.5, roughness: 0.62, metalness: 0.15 });
  const leather = new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0.05 });
  const pages = new THREE.MeshStandardMaterial({ map: pagesTex(), roughness: 0.9 });
  if (env) for (const m of [spine, leather]) { m.envMap = env; m.envMapIntensity = 0.35; }
  spine.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float aVar;").replace("#include <uv_vertex>", "#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv.x = (vMapUv.x + aVar) * 0.25;\n#endif"); };
  spine.customProgramCacheKey = () => "bookSpine"; cheapBump(spine);
  pages.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace("vColor.xyz *= instanceColor.xyz", "vColor.xyz *= 1.0"); };
  pages.customProgramCacheKey = () => "bookPages";
  const inst = new THREE.InstancedMesh(geo, [leather, leather, pages, pages, spine, leather], n), v = new Float32Array(n);
  books.forEach((b, i) => { inst.setMatrixAt(i, b.m); inst.setColorAt(i, b.c); v[i] = Math.floor((b.var != null ? b.var : (i * 7919 % 97) / 97) * 4); });
  geo.setAttribute("aVar", new THREE.InstancedBufferAttribute(v, 1)); inst.name = "books"; return inst;
}
/* 톱니바퀴(XY 평면, 앞 +z, 가운데 원점): 테 + 이 + 바퀴살 + 축. 돌리려면 따로 묶음(parts)에 넣어 mesh 를 rotation.z 로 */
export function gearInto(parts, r, teeth, color, o = {}) {
  const th = o.thick || 0.12, ring = new THREE.TorusGeometry(r, r * 0.12, 3, Math.max(12, teeth * 2)); parts.add(ring, color, [0, 0, 0], [0, 0, 0], [1, 1, th / (r * 0.24)]); ring.dispose();
  for (let i = 0; i < teeth; i++) { const a = i / teeth * Math.PI * 2; parts.box(color, Math.cos(a) * r * 1.16, Math.sin(a) * r * 1.16, 0, r * 0.2, r * 0.18, th, [0, 0, a]); }
  const sp = o.spokes || 4; for (let i = 0; i < sp; i++) parts.box(color, 0, 0, 0, r * 2, r * 0.1, th * 0.7, [0, 0, i / sp * Math.PI]);
  const hub = new THREE.CylinderGeometry(r * 0.2, r * 0.2, th * 1.6, 8); parts.add(hub, o.hub != null ? o.hub : color, [0, 0, 0], [Math.PI / 2, 0, 0]); hub.dispose();
  return parts;
}
