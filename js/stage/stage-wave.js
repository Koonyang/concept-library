/* 무대 — 최후의 일격 충격파와 화면에 그리기(stage.js 가 부름) */
import * as THREE from "three";
import { FINISH_SLOW, FINISH_HOLD_MS, FINISH_WAVE_S } from "./stage-common.js";

export function installWave(hub) {
  Object.assign(hub, { waveTex, renderOut, finisher });
  /* ---------- 최후의 일격 충격파(2026-11-26 큐 양): 그 연출이 도는 동안만 장면을 한 번 렌더 타깃에 그리고,
     맞은 자리(화면 uv)에서 퍼지는 고리 둘레를 바깥으로 밀어 굴절처럼 + 가장자리 색 갈라짐 + 살짝 밝게. 평소엔 그대로 화면에 그린다 ---------- */
  const waveState = { on: null }, waveFB = { tex: null };
  const waveMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
    uniforms: { tDiffuse: { value: null }, center: { value: new THREE.Vector2(0.5, 0.5) }, radius: { value: 0 }, width: { value: 0.08 }, strength: { value: 0 }, aspect: { value: 1 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 center; uniform float radius, width, strength, aspect; varying vec2 vUv;
      void main(){
        vec2 d = vUv - center; d.x *= aspect; float r = length(d);
        float x = (r - radius) / width; float ring = exp(-x * x * 4.0);          /* 고리 둘레에서만 1 근처 */
        vec2 dir = r > 0.0001 ? d / r : vec2(0.0); dir.x /= aspect;
        vec2 off = dir * ring * strength;
        vec3 c = vec3(texture2D(tDiffuse, vUv - off * 1.25).r, texture2D(tDiffuse, vUv - off).g, texture2D(tDiffuse, vUv - off * 0.75).b);
        c += ring * strength * 9.0 * vec3(1.0, 0.92, 0.8);                       /* 둘레가 따뜻하게 밝아짐 */
        gl_FragColor = vec4(c, 1.0);                                             /* 화면에서 복사한 값(이미 sRGB) 그대로 */
      }` }); hub.waveMat = waveMat;
  const waveQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), waveMat), waveScene = new THREE.Scene(), waveCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); Object.assign(hub, { waveScene, waveCam });
  waveQuad.frustumCulled = false; waveScene.add(waveQuad);
  hub.debug.finisher = { n: 0, waveFrames: 0, wave: false }; hub.debug.waveState = waveState;   /* 화면 확인용(tools/shot.mjs finisher 가 중간에 멈춰 세움) */
  const vSize = new THREE.Vector2();
  /* 장면은 늘 그대로 화면에 그린다. 충격파 중에는 그려진 화면을 텍스처로 복사(copyFramebufferToTexture)해 일그러뜨린 판을 덮는다.
     렌더 타깃에 장면을 다시 그리면 three 가 모든 재질 셰이더를 새로 만들어 큰 멈칫이 생긴다(2026-11-26) */
  function waveTex() {
    hub.renderer.getDrawingBufferSize(vSize);
    if (!waveFB.tex || waveFB.tex.image.width !== vSize.x || waveFB.tex.image.height !== vSize.y) {
      if (waveFB.tex) waveFB.tex.dispose(); waveFB.tex = new THREE.FramebufferTexture(vSize.x, vSize.y); waveFB.tex.colorSpace = THREE.NoColorSpace; }
    return waveFB.tex;
  }
  function renderOut() {
    hub.renderer.render(hub.scene, hub.cam);
    const W = waveState.on; if (!W) return;
    if (W.t0 == null) W.t0 = performance.now();   /* 시계는 처음 그리는 프레임부터: 앞에 멈칫이 있어도 충격파를 건너뛰지 않는다 */
    const k = Math.min(1, (performance.now() - W.t0) / 1000 / W.dur);
    if (hub.debug.finisher.firstK == null) hub.debug.finisher.firstK = k;
    const tex = waveTex(); hub.renderer.copyFramebufferToTexture(tex);
    const u = waveMat.uniforms; u.tDiffuse.value = tex; u.center.value.copy(W.center); u.aspect.value = vSize.x / Math.max(1, vSize.y);
    u.radius.value = 0.02 + W.max * (1 - Math.pow(1 - k, 2.2)); u.width.value = 0.05 + 0.06 * k; u.strength.value = W.str * (1 - k);
    const ac = hub.renderer.autoClear; hub.renderer.autoClear = false; hub.renderer.render(waveScene, waveCam); hub.renderer.autoClear = ac; hub.debug.finisher.waveFrames++;
    if (k >= 1) { waveState.on = null; hub.debug.finisher.wave = false; }
  }
  /* 최후의 일격: pos(월드)에서 충격파, 빨리 감기가 아니면 슬로우 FINISH_SLOW 배를 FINISH_HOLD_MS 동안 → 0.5배 200ms → 원래대로 */
  hub.slowHoldUntil = 0;
  function finisher(pos, fast) {
    hub.debug.finisher.n++;
    const v = pos.clone().project(hub.cam);
    hub.debug.finisher.firstK = null; waveState.on = { t0: null, dur: fast ? 0.35 : FINISH_WAVE_S, center: new THREE.Vector2((v.x + 1) / 2, (v.y + 1) / 2), max: fast ? 0.24 : 0.38, str: fast ? 0.025 : 0.04 };
    hub.debug.finisher.wave = true; hub.camShake.amp = Math.max(hub.camShake.amp, fast ? 0.1 : 0.25);
    if (fast) return;
    hub.time.scale = FINISH_SLOW; hub.debug.slow.minScale = Math.min(hub.debug.slow.minScale, FINISH_SLOW); hub.slowHoldUntil = performance.now() + FINISH_HOLD_MS;
    setTimeout(() => { hub.time.scale = 0.5; setTimeout(() => { if (performance.now() >= hub.slowHoldUntil) hub.time.scale = 1; }, 200); }, FINISH_HOLD_MS);
  }

  /* 120Hz 휴대폰에서 두 배로 그리지 않게: 앞 장면에서 10ms 안이면 건너뛴다(120Hz→60, 60·90Hz 는 그대로). 배터리·발열 */
  const MIN_FRAME_MS = 10; hub.MIN_FRAME_MS = MIN_FRAME_MS;
}
