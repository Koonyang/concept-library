/* 화로 소각 컷신 "불 속으로"(2026-12-25 큐 양 C안: 화로가 주인공, 카메라가 불 속까지 들어간다).
   furnaceCut(fx, cam, {cover, n, pages}) → {group, info, set(k), end()}. 시간은 부르는 쪽이 정한다(k 0→1). 카메라 다가가기도 stage 가 한다.
   전부 카메라 앞 좌표(카메라가 -z 를 봄)에 그린다: 카메라가 움직이거나 제자리로 돌아가도 불 속 화면은 그대로.
   단계(BEAT): 떠오름 → 뛰어듦(불 장막이 아래서 차오름) → 불 속에서 탐 → 고요(불이 가라앉고 불씨가 한 점으로 모임) → 정화된 책장이 펼쳐짐 → 장막이 걷히며 홀로.
   오염은 화로와 같은 색(주황·보라) 불티, 책은 디졸브(2026-12-10 결정). info = {mode, papers: 보이는 책장, smudge: 보이는 불티, inside: 장막 0~1, total} */
import * as THREE from "three";
import { coverTex, glowTex, addDissolve } from "./fx.js";

export const BEAT = { rise: 0.17, dive: 0.31, burn: 0.60, hush: 0.70, bloom: 0.80, open: 0.91 };
export const PAGE_MAX = 5;
const RARITY = { N: 0xd8c8a4, R: 0x6fb4e6, SR: 0xa88cf4, SSR: 0xe07cf6, L: 0xffc83c };
const RANK = { N: 0, R: 1, SR: 2, SSR: 3, L: 4 };
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const span = (k, a, b) => sm((k - a) / (b - a));

const NOISE = `
float h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(h3(i), h3(i+vec3(1,0,0)), f.x), mix(h3(i+vec3(0,1,0)), h3(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i+vec3(0,0,1)), h3(i+vec3(1,0,1)), f.x), mix(h3(i+vec3(0,1,1)), h3(i+vec3(1,1,1)), f.x), f.y), f.z); }`;
const FULL = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2., .9999, 1.); }";
/* 불 속: 가운데(불의 심)에서 바깥으로 불길이 흘러 지나가는 굴. 홀의 불처럼 색을 몇 단으로 끊는다.
   uIn 0→1 아래에서 불 혀가 차올라 화면을 덮음, uOut 0→1 아래부터 걷혀 올라감, uCalm 1 = 고요(짙은 보라, 느린 결) */
const INSIDE = `
uniform float uFlow, uAsp, uIn, uOut, uCalm; varying vec2 vUv;${NOISE}
void main(){
  vec2 q = (vUv - .5) * vec2(uAsp, 1.);
  float d = 1.;
  if (uIn < 1. || uOut > 0.) {   /* 장막 가장자리는 차오르고 걷힐 때만 셈한다 */
  float tx = q.x * 3.2, tong = n3(vec3(tx * 1.3, vUv.y * 1.6 - uFlow * 1.6, 3.)) * .6 + n3(vec3(tx * 3.4, vUv.y * 3. - uFlow * 2.6, 8.)) * .4;
  float f = vUv.y * .62 + (1. - tong) * .38, up = uIn * 1.12 - f, off = f - (uOut * 1.12 - .06);
  d = min(up, uOut > 0. ? off : 1.); if (d < 0.) discard; }
  float r = length(q), z = .34 / (r + .10); vec2 dir = q / max(r, 1e-3);
  float sw = z * .55 + uFlow * .12; dir = mat2(cos(sw), -sin(sw), sin(sw), cos(sw)) * dir;                  /* 살짝 휘감기는 굴 */
  float w = n3(vec3(dir * 3., z * 1.2 + uFlow * 1.1 + 30.)) - .5; dir += w * .5 * vec2(-dir.y, dir.x);           /* 결이 휘청임 */
  float a = n3(vec3(dir * 3.4, z * 1.15 + uFlow * 1.6)), b = n3(vec3(dir * 8., z * 2.0 + uFlow * 2.7 + 9.)), e = n3(vec3(dir * 17., z * 3.6 + uFlow * 4. + 4.));
  float v = a * .54 + b * .32 + e * .14 + (.40 - r) * .40;
  v = mix(v, v + (.5 - r) * .25, 1. - uCalm); float s1 = smoothstep(.36, .372, v), s2 = smoothstep(.47, .482, v), s3 = smoothstep(.575, .587, v), s4 = smoothstep(.69, .702, v);
  vec3 hot = mix(vec3(.17,.07,.42), vec3(.46,.16,.74), s1); hot = mix(hot, vec3(.90,.24,.30), s2); hot = mix(hot, vec3(1.,.48,.14), s3); hot = mix(hot, vec3(1.,.80,.42), s4);
  vec3 cool = mix(vec3(.12,.06,.27), vec3(.17,.09,.37), s1); cool = mix(cool, vec3(.25,.13,.50), s2); cool = mix(cool, vec3(.36,.20,.62), s3);
  vec3 c = mix(hot, cool, uCalm); c *= 1. - .45 * smoothstep(.35, 1.15, r);
  c = mix(vec3(.93,.30,.16), c, step(.055, d)); c = mix(vec3(1.,.80,.42), c, step(.022, d));   /* 장막 가장자리 불빛 */
  gl_FragColor = vec4(pow(max(c, 0.), vec3(2.2)), 1.);   /* 색은 화면에 보이는 값으로 적었다 */
  #include <colorspace_fragment>
}`;
/* 책 앞을 스치는 불 혀: 아래와 양옆에서만, 책 가운데는 비운다 */
const LICK = `
uniform float uFlow, uAsp, uAmt; varying vec2 vUv;${NOISE}
void main(){
  if (uAmt < .01 || vUv.y > .58) discard; vec2 q = vec2((vUv.x - .5) * uAsp, vUv.y);
  float side = smoothstep(.35, 1.1, abs(q.x)), y = q.y - side * .24;
  float t = n3(vec3(q.x * 5., q.y * 2. - uFlow * 2.8, 21.)) * .6 + n3(vec3(q.x * 13., q.y * 4. - uFlow * 4.4, 5.)) * .4;
  float d = t * .74 - .20 - y * 1.7 - (1. - uAmt) * .8; if (d < 0.) discard;
  float s1 = smoothstep(.09, .10, d), s2 = smoothstep(.24, .25, d);
  vec3 c = mix(mix(vec3(.62,.20,.80), vec3(.96,.36,.16), s1), vec3(1.,.66,.28), s2);
  gl_FragColor = vec4(pow(c, vec3(2.2)), mix(.55, .9, s1));
  #include <colorspace_fragment>
}`;
/* 정화된 책장: 등급 빛깔 테두리의 종이. uForm 0→1 아래서부터 빛나는 선을 그리며 생겨난다 */
const PAGE_V = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
const PAGE_F = `
uniform vec3 uCol; uniform float uForm, uOp, uTime; varying vec2 vUv;${NOISE}
float box(vec2 p, vec2 b, float r){ vec2 d = abs(p) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
void main(){
  vec2 p = (vUv - .5) * vec2(1., 1.4); float o = box(p, vec2(.48, .68), .05); if (o > 0.) discard;
  float g = uForm * 1.25 - (vUv.y * .8 + n3(vec3(vUv * 7., 2.)) * .2) - .02; if (g < 0.) discard;
  vec3 c = mix(vec3(.93,.87,.74), vec3(1.,.97,.89), vUv.y);
  float line = step(abs(box(p, vec2(.405, .605), .02)), .007); c = mix(c, uCol * .78, line);
  c = mix(c, uCol, step(-.045, o));                                                                      /* 바깥 테 */
  vec2 e = p - vec2(0., .22); float dm = abs(e.x) * 1.15 + abs(e.y); c = mix(c, uCol, step(dm, .20)); c = mix(c, vec3(1.,.98,.92), step(dm, .135)); c = mix(c, uCol, step(dm, .085));   /* 마름모 문장 */
  for (int i = 0; i < 4; i++) { float y = -.12 - float(i) * .115, w = i == 3 ? .17 : .30; c = mix(c, vec3(.62,.52,.42), step(abs(p.y - y), .014) * step(abs(p.x + .30 - w), w)); }
  float sh = p.x * .7 + p.y - mod(uTime * .9, 3.2) + 1.4; c += vec3(.35) * smoothstep(.10, 0., abs(sh));       /* 스치는 윤기 */
  c = mix(vec3(1.,.86,.5) * 1.3, c, smoothstep(0., .09, g));
  gl_FragColor = vec4(c, uOp);
  #include <colorspace_fragment>
}`;

export function furnaceCut(fx, cam, o = {}) {
  const g = new THREE.Group(), geos = [], mats = [], geo = x => (geos.push(x), x), mat = x => (mats.push(x), x);
  /* 그리는 순간의 카메라를 따라간다(흔들림에도 한 프레임 밀리지 않음) */
  g.updateMatrixWorld = function () { this.matrixWorld.copy(cam.matrixWorld); for (const c of this.children) c.updateMatrixWorld(true); };
  const put = (m, order) => { m.frustumCulled = false; m.renderOrder = order; g.add(m); return m; };
  const asp = () => cam.aspect || 2.16, basic = p => mat(new THREE.MeshBasicMaterial({ transparent: true, fog: false, ...p }));

  /* ---- 불 속 장막. 깊이를 가장 먼 값으로 다시 써서, 뒤이어 그리는 책이 홀 물건에 가려지지 않는다 ---- */
  const full = geo(new THREE.PlaneGeometry(1, 1));
  const clear = put(new THREE.Mesh(full, mat(new THREE.ShaderMaterial({ vertexShader: FULL, fragmentShader: "void main(){ gl_FragColor = vec4(0.); }", transparent: true, colorWrite: false, depthFunc: THREE.AlwaysDepth }))), 20);
  const inU = { uFlow: { value: 0 }, uAsp: { value: 2 }, uIn: { value: 0 }, uOut: { value: 0 }, uCalm: { value: 0 } };
  const inside = put(new THREE.Mesh(full, mat(new THREE.ShaderMaterial({ vertexShader: FULL, fragmentShader: INSIDE, uniforms: inU, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }))), 21);
  const lkU = { uFlow: inU.uFlow, uAsp: inU.uAsp, uAmt: { value: 0 } };
  const lick = put(new THREE.Mesh(full, mat(new THREE.ShaderMaterial({ vertexShader: FULL, fragmentShader: LICK, uniforms: lkU, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }))), 27);
  void clear;

  /* ---- 책(최대 3권): 표지가 늘 이쪽을 본다. 덮개 두 장 + 책등 + 속지 ---- */
  const gCover = geo(new THREE.BoxGeometry(0.80, 0.035, 1.02)), gPages = geo(new THREE.BoxGeometry(0.75, 0.12, 0.96)), gSpine = geo(new THREE.BoxGeometry(0.05, 0.17, 1.02)),
    gStain = [0, 1, 2].map(j => { const c = geo(new THREE.CircleGeometry(0.15, 30)), P = c.attributes.position; for (let i = 1; i < P.count; i++) { const a = (i - 1) / 30 * Math.PI * 2, w = 1 + 0.16 * Math.sin(a * 3 + j * 2) + 0.11 * Math.sin(a * 5 + j) + 0.07 * Math.sin(a * 9 + j * 4); P.setXY(i, P.getX(i) * w, P.getY(i) * w); } return c; });
  const tex = coverTex(o.cover || null), nb = Math.min(3, Math.max(1, Math.floor(o.n || 1))), books = [];
  const HOT = new THREE.Color(0xff8a3a), WHITE = new THREE.Color(0xffffff), STAIN = new THREE.Color(0x35204e);
  for (let i = 0; i < nb; i++) {
    const u = { uD: { value: 0 }, uEdge: { value: new THREE.Color(0xffa040) } }, B = new THREE.Group();
    const top = basic({ map: tex, color: 0xffffff }), side = basic({ color: 0x4a2c20 }), page = basic({ color: 0xd9c9a4 }), stain = basic({ color: STAIN, opacity: 0.8, depthWrite: false });
    [top, side, page, stain].forEach(m => addDissolve(m, u));
    const add = (ge, m, x, y, z) => { const s = new THREE.Mesh(ge, m); s.position.set(x, y, z); s.renderOrder = 23; s.frustumCulled = false; B.add(s); return s; };
    add(gPages, page, 0.01, 0, 0); add(gCover, side, 0, -0.075, 0); add(gCover, [side, side, top, side, side, side], 0, 0.075, 0); add(gSpine, side, -0.4, 0, 0);
    /* 오염 얼룩: 크기가 다른 얼룩이 뭉쳐 번져 있다 */
    const spots = [[-0.2, -0.28, 1.1], [-0.08, -0.36, 0.7], [-0.29, -0.13, 0.6], [0.2, 0.2, 1.25], [0.28, 0.02, 0.7], [0.08, 0.33, 0.8], [-0.16, 0.3, 0.5], [0.12, -0.16, 0.45]].map(([x, z, s], j) => {
      const m = add(gStain[j % 3], stain, x, 0.096 + j * 0.0004, z); m.rotation.set(-Math.PI / 2, 0, j * 1.9); m.renderOrder = 24; m.userData.s = s; return m; });
    g.add(B); books.push({ B, u, top, side, page, stain, spots, x: (i - (nb - 1) / 2) * 0.98, tilt: -(i - (nb - 1) / 2) * 0.16, lag: i * 0.045 });
  }

  /* ---- 불티: 책 가장자리에서 떨어져 휘돌며 바깥으로 → 고요에서 한 점으로 모임 → 펼쳐질 때 터져 흩어짐 ---- */
  const NE = 110, ep = new Float32Array(NE * 3), ec = new Float32Array(NE * 4), em = [], R = Math.random;
  const C0 = new THREE.Color(0xffd890), C1 = new THREE.Color(0xff7a30), C2 = new THREE.Color(0xb070ff), tc = new THREE.Color();
  for (let i = 0; i < NE; i++) em.push({ b: i % nb, t0: BEAT.dive - 0.02 + R() * (BEAT.burn - BEAT.dive), ex: (R() - 0.5) * 0.8, ey: (R() - 0.5) * 1.0, a: R() * 6.283, r: 0.9 + R() * 1.5, z: R() * 0.9 - 0.2, sp: 1.2 + R() * 2.4, c: R(), out: 1.0 + R() * 1.6 });
  const eg = geo(new THREE.BufferGeometry()); eg.setAttribute("position", new THREE.BufferAttribute(ep, 3)); eg.setAttribute("color", new THREE.BufferAttribute(ec, 4));
  put(new THREE.Points(eg, mat(new THREE.PointsMaterial({ map: glowTex(), vertexColors: true, size: 0.2, transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending }))), 25);

  /* ---- 정화된 책장(이번에 얻은 것, 등급 높은 것이 가운데) + 뒤 빛 ---- */
  const want = (o.pages && o.pages.length ? o.pages : ["N"]).map(r => RARITY[r] ? r : "N").sort((a, b) => RANK[b] - RANK[a]).slice(0, PAGE_MAX), best = want[0], np = want.length;
  const slots = [...want.keys()].map(i => (i % 2 ? 1 : -1) * Math.ceil(i / 2)), mid = np % 2 ? 0 : 0.5;   /* 0,1,-1,2,-2 → 짝수 장이면 반 칸 밀어 가운데로 */
  const gPage = geo(new THREE.PlaneGeometry(0.72, 1.008));
  const pages = want.map((r, i) => { const u = { uCol: { value: new THREE.Color(RARITY[r]) }, uForm: { value: 0 }, uOp: { value: 0 }, uTime: { value: 0 } }, s = slots[i] - mid;
    const m = put(new THREE.Mesh(gPage, mat(new THREE.ShaderMaterial({ vertexShader: PAGE_V, fragmentShader: PAGE_F, uniforms: u, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }))), 30 + np - i); m.visible = false;
    return { m, u, s }; });
  const spr = (color, order) => put(new THREE.Sprite(mat(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, toneMapped: false }))), order);
  const seed = spr(0xffe2b0, 26), aura = spr(RARITY[best], 22); seed.position.set(0, 0, -3); aura.position.set(0, 0, -3.3);

  const info = { mode: "furnace", papers: 0, smudge: 0, inside: 0, total: np, best, group: g };
  let last = performance.now(), flow = R() * 40;
  function set(k) {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    const calm = span(k, BEAT.burn - 0.02, BEAT.hush - 0.02), dive = span(k, BEAT.rise, BEAT.dive), out = sm((k - BEAT.open) / (1 - BEAT.open)), bloom = span(k, BEAT.hush, BEAT.bloom);
    flow += dt * (1 + 1.1 * dive * (1 - calm) - 0.82 * calm); inU.uFlow.value = flow; inU.uAsp.value = asp();
    inU.uIn.value = Math.max(0, Math.min(1, (k - BEAT.rise) / (BEAT.dive - BEAT.rise))); inU.uOut.value = out; inU.uCalm.value = calm * (1 - 0.12 * bloom);
    inside.visible = inU.uIn.value > 0 && out < 1; info.inside = inside.visible ? inU.uIn.value * (1 - out) : 0;
    lkU.uAmt.value = dive * (1 - calm); lick.visible = lkU.uAmt.value > 0.01;
    const fit = Math.min(1, asp() / 1.7);   /* 좁은 화면이면 옆으로 덜 벌린다 */
    /* 책: 아래에서 떠올라 표지를 보임 → 불 속으로 함께 들어감 → 얼룩이 먼저 달아오르고 가장자리부터 탐 */
    books.forEach((b, i) => {
      const up = span(k, 0.01 + b.lag, BEAT.rise + b.lag * 0.6), d = Math.max(0, Math.min(1, (k - (BEAT.dive + 0.045) - b.lag * 1.6) / (BEAT.burn - BEAT.dive - 0.045 - (nb - 1) * 0.072)));
      const heat = span(k, BEAT.dive - 0.03 + b.lag, BEAT.dive + 0.09 + b.lag), t = now / 1000 + i * 1.7;
      b.B.visible = up > 0 && d < 1;
      b.B.position.set(b.x * fit * (0.75 + 0.25 * up), -1.75 * (1 - up) + Math.sin(t * 1.9) * 0.025, -3.0 - 0.22 * Math.sin(dive * Math.PI) + 0.25 * d);
      b.B.rotation.set(Math.PI / 2 - 0.9 * (1 - up) + Math.sin(t * 1.3) * 0.05, Math.sin(t * 1.1) * 0.04 + b.tilt, -0.55 * (1 - up) + Math.sin(t * 0.9) * 0.10 + 0.12 * d, "XYZ");
      b.B.scale.setScalar((nb > 1 ? 0.84 : 1) * (0.8 + 0.2 * up));
      b.u.uD.value = d <= 0 ? 0 : 0.06 + d * 1.0;
      const lit = 0.72 + 0.28 * heat;   /* 홀에선 조금 어둡게, 불 속에선 환하게 */
      b.top.color.copy(WHITE).multiplyScalar(lit).lerp(HOT, 0.18 * heat); b.side.color.set(0x4a2c20).lerp(HOT, 0.45 * heat); b.page.color.set(0xb9a67e).lerp(HOT, 0.35 * heat);
      b.stain.color.copy(STAIN).lerp(C2, span(heat, 0, 0.55)).lerp(HOT, span(heat, 0.45, 1)); b.stain.opacity = 0.82 * (1 - span(d, 0.05, 0.3));
      b.spots.forEach((s, j) => s.scale.setScalar(s.userData.s * (0.9 + 0.12 * Math.sin(t * 2.2 + j)) * (1 + 0.35 * heat)));
    });
    /* 불티 */
    const gather = span(k, BEAT.burn - 0.03, BEAT.hush - 0.01), blow = (k - BEAT.hush) / (1 - BEAT.hush); let ne = 0;
    em.forEach((e, i) => { const j = i * 3, j4 = i * 4, s = (k - e.t0) / 0.16; if (s <= 0 || blow >= 1) { ec[j4 + 3] = 0; return; }
      const q = sm(s), bx = books[e.b].x * fit, a = e.a + now / 1000 * 0.35 * e.sp * (1 - 0.7 * calm) + q * 0.9, rr = e.r * q;
      let x = bx + e.ex * (1 - q) + Math.cos(a) * rr * 1.25, y = e.ey * (1 - q) + Math.sin(a) * rr * 0.72, z = -3 + e.z * q;
      const pull = Math.pow(gather, 1.5); x *= 1 - pull; y *= 1 - pull; z += (-3 - z) * pull;
      if (blow > 0) { const w = 1 - Math.pow(1 - blow, 3); x = Math.cos(e.a) * e.out * w * 1.7; y = Math.sin(e.a) * e.out * w * 0.9 + 0.25 * w; }
      ep[j] = x; ep[j + 1] = y; ep[j + 2] = z; ne++;
      tc.copy(C0).lerp(C1, Math.min(1, e.c * 1.6)).lerp(C2, Math.max(0, e.c * 2 - 1)); if (blow > 0) tc.lerp(aura.material.color, 0.6);
      ec[j4] = tc.r; ec[j4 + 1] = tc.g; ec[j4 + 2] = tc.b; ec[j4 + 3] = sm(s * 3) * (0.7 + 0.3 * Math.sin(now / 90 + e.a * 9)) * (blow > 0 ? 1 - sm(blow) : 1); });
    eg.attributes.position.needsUpdate = eg.attributes.color.needsUpdate = true; info.smudge = ne;
    seed.material.opacity = 0.95 * gather * (1 - bloom); seed.scale.setScalar(0.25 + 0.75 * gather + 1.6 * bloom);
    aura.material.opacity = (0.42 + 0.12 * RANK[best]) * bloom * (1 - span(k, BEAT.open - 0.02, 0.98)); aura.scale.set((3.2 + np * 0.5) * (0.5 + 0.5 * bloom), 3.2 * (0.5 + 0.5 * bloom), 1);
    /* 책장: 한 점에서 생겨나 부채꼴로 → 잠깐 머묾 → 앞으로 날아와 스쳐 사라짐 */
    let live = 0;
    pages.forEach((P, i) => { const a = span(k, BEAT.hush + 0.015 * i, BEAT.bloom + 0.015 * i), f = sm((k - BEAT.open - 0.008 * i) / (0.985 - BEAT.open)), t = now / 1000 + i;
      P.m.visible = a > 0 && f < 1; if (!P.m.visible) return; live++;
      const gap = Math.min(0.8, 3.0 / np) * fit;
      P.m.position.set(P.s * gap * a * (1 + 0.9 * f), -0.045 * P.s * P.s * a + Math.sin(t * 1.7) * 0.02 - 0.12 * (1 - a) + 0.12 * f, -3 + 1.15 * f);
      P.m.rotation.set(0, (1 - a) * 1.5 * (P.s < 0 ? -1 : 1), -P.s * 0.09 * a); P.m.scale.setScalar(0.35 + 0.65 * a);
      P.u.uForm.value = a; P.u.uOp.value = 1 - span(f, 0.35, 1); P.u.uTime.value = t; });
    info.papers = live;
  }
  const entry = fx.add(g, Infinity, () => {}, () => { geos.forEach(x => x.dispose()); mats.forEach(x => x.dispose()); });
  set(0);
  return { group: g, info, set, end() { info.papers = info.smudge = info.inside = 0; fx.kill(entry); } };
}
