/* 화로 불(2026-12-24 리뉴얼): 카메라를 늘 마주 보는 세로 판(원통 빌보드) 세 겹에 노이즈로 일렁이는 불꽃을 그린다.
   아래 푸른 보라 → 위 따뜻한 주황(큐 양의 섞인 불)을 지키고, 로우폴리 무대에 맞게 색을 몇 단으로 끊어 칠한다.
   heat(0~1, 소각)로 높이·밝기가 오른다. */
import * as THREE from "three";

const VERT = `
uniform vec2 uSize; uniform float uGrow; varying vec2 vUv; varying float vNear;
void main(){
  vUv = uv; vNear = smoothstep(2.2, 5., distance(cameraPosition, (modelMatrix * vec4(0.,1.,0.,1.)).xyz));   /* 돌려 보다 불 바로 앞이면 옅게 */ vec3 c = (modelMatrix * vec4(0.,0.,0.,1.)).xyz, f = cameraPosition - c; f.y = 0.; f = normalize(f);
  vec3 r = vec3(f.z, 0., -f.x), p = c + r * position.x * uSize.x * (1. + uGrow * .22) + vec3(0., (position.y + .5) * uSize.y * (1. + uGrow * .55), 0.);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
const FRAG = `
uniform float uTime, uSeed, uOp, uHeat, uWarm; varying vec2 vUv; varying float vNear;
float h(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
void main(){
  float y = vUv.y, x = vUv.x * 2. - 1., t = uTime;
  x += (n(vec2(uSeed, y * 2.2 - t * 1.3)) - .5) * .75 * y;                       /* 몸통이 휘청임 */
  float a = n(vec2(x * 2.6 + uSeed, y * 2.4 - t * 2.1)), b = n(vec2(x * 5.6 - uSeed, y * 4.6 - t * 3.4)), tongue = a * .68 + b * .32;
  float w = mix(.80, .05, pow(y, .82)) * smoothstep(0., .10, y + .05);            /* 아래 통통, 위로 뾰족 */
  float body = 1. - abs(x) / max(w, .001);
  float d = body + (tongue - .52) * (1.1 + y * 2.1) - y * .12;                    /* 혀가 갈라짐 */
  float edge = smoothstep(.0, .07, d); if (edge < .01) discard;
  float core = smoothstep(.74, .80, d), mid = smoothstep(.30, .36, d);
  vec3 lo = mix(vec3(.20,.12,.80), vec3(.42,.26,.98), mid), hi = mix(vec3(.86,.20,.16), vec3(1.,.44,.12), mid);
  lo = mix(lo, vec3(.92,.22,.05) * (.7 + .3 * mid), uWarm); vec3 c = mix(lo, hi, smoothstep(.24, .74, y + (b - .5) * .25));
  c = mix(c, mix(mix(vec3(.74,.62,1.), vec3(1.,.86,.5), uWarm), vec3(1.,.78,.40), smoothstep(.12, .55, y)), core * .9);
  float al = edge * mix(.55, .92, mid) * smoothstep(1., .78, y) * smoothstep(-.01, .06, y) * uOp * (.12 + .88 * vNear);
  gl_FragColor = vec4(c * al * (1. + uHeat * .2), al * .94);
  #include <colorspace_fragment>
}`;

/* o.warm: 보라 없이 주황 불(공방 화덕), o.layers: 겹 [폭, 높이, 속도, 씨, 불투명, x, z] */
export function makeFire(pos, o = {}) {
  const grp = new THREE.Group(); grp.position.set(pos[0], pos[1], pos[2]); grp.name = "furnaceFire";
  const geo = new THREE.PlaneGeometry(1, 1);
  /* [폭, 높이, 속도, 씨, 불투명, x, z] — 뒤·옆의 작은 불 + 가운데 큰 불 */
  const L = (o.layers || [[2.1, 1.55, 0.8, 3.1, 0.8, -0.3, -0.28], [2.0, 1.35, 1.15, 7.7, 0.8, 0.36, -0.1], [2.15, 2.5, 0.95, 12.4, 1, 0, 0.12]]).map(([w, h, sp, seed, op, x, z], i) => {
    const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, premultipliedAlpha: true,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { uSize: { value: new THREE.Vector2(w, h) }, uGrow: { value: 0 }, uTime: { value: seed }, uSeed: { value: seed }, uOp: { value: op }, uHeat: { value: 0 }, uWarm: { value: o.warm ? 1 : 0 } } });
    const q = new THREE.Mesh(geo, m); q.position.set(x, 0, z); q.frustumCulled = false; q.renderOrder = 3 + i * 0.01; q.userData.sp = sp; grp.add(q); return q; });
  return { group: grp, update(t, heat) { for (const q of L) { const u = q.material.uniforms; u.uTime.value = t * q.userData.sp * 0.8 + u.uSeed.value; u.uGrow.value = heat; u.uHeat.value = heat; } } };
}
