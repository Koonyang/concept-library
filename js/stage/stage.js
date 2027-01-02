/* 3D 무대(배경층). 규칙은 모른다: UI 가 층 설정·유닛·교환 이벤트를 넘기면 그리기만 한다.
   const S = await createStage(canvas)
     S.ok                   WebGL 을 못 만들면 false (그 뒤 모든 호출은 아무것도 안 하고 play 는 바로 끝남)
     S.setFloor({kind, accent, props})   층 무대 세트·포인트 색·소품 (Game.data.floorStage(id) 결과 그대로, js/stage/sets/)
     S.resize()             캔버스 크기에 맞춤(창 크기 변화는 자동)
     S.play(ev, opts)       교환 연출 → Promise (Task 5)
     S.showParty(ids) 층 고르기 화면: 접대에 나갈 사서들을 오른쪽에 세움 → Promise
     S.showLibrarian(libId) 유닛 없이 그 사서 한 명만 가운데에 세움(장착 장서복 복장 반영) → Promise
     S.orbit(on)            첫 화면 돌려 보기 켜기/끄기(js/stage/orbit.js). 세트가 view 를 줄 때만(중앙 홀)
     S.cheer()              서 있는 사서가 Cheer 한 번 → Promise
     S.victory()            서 있는 사서마다 다른 승리 몸짓(gestures.js). 이미 하는 중이면 그대로
     S.enterUnits()         세워 둔 유닛을 숨겼다가 glide("in") 때 등장시킴(entrance.js)   S.changeOutfit(libId) 갈아입기
     S.giftGlint(unitId)    기프트 발동: 그 사서 몸에 희미한 빛 알갱이가 1.1초 떠올랐다 사라짐(겹치면 하나) → true/false
     S.mergeBooks({covers:[url…], boss:url, fast}) 보스 책 합쳐짐: 하위 책 셋이 펼쳐지고 낱장이 소용돌이쳐 한 권의 보스 책이 됨(3.6초, fast 1.1초) → Promise
     S.burnBook({cover, n, fast}) 도서관 책 소각: 사서 앞에서 책이 빛나다 낱장으로 흩날리며 사라짐(1.4초, fast 0.4초). 중앙 홀이면 화로 컷신 "불 속으로"(burncut.js, 4.8초, pages·onCue) → Promise
     S.wrongBonk(ids?)      오답: 살아 있는 사서(ids, 없으면 전부) 머리에 작은 책이 떨어져 콩 → 움찔·짧은 흔들림(0.6초) → Promise
     S.emoDrop(id, pos, neg, {fast})  감정 코인 pos·neg 개만큼 그 캐릭터 발치에 빛이 떨어져 머묾(고리는 흡수 때까지 그대로) → 떨군 빛 수
     S.emoAbsorb({fast, skip})  막 끝: 바닥 빛이 각자 발밑 고리로 빨려 듦(하나마다 고리 한 조각) → Promise (js/stage/emolight.js)
     S.sceneEnd({fast})     막 끝: 합 치러 나간 유닛을 제자리로 되돌리고 카메라를 원래대로 → Promise (fast·건너뛰기는 바로)
     S.setPlace(kind|null, {fast, skip, from})  아공간(2026-12-20): 무대를 임시 세트로 바꿨다가(null) 원래 층으로. 여는 사서(from) 발밑에서 핏물 물결이 퍼지며 어두워졌다 바뀜 → Promise
     S.placeToll({pay, fail, burst}, {fast})  핏빛 정원 막 끝: 바친 적 꽃은 맥박, 못 바친 적 꽃은 시듦, burst 면 꽃이 터져 꽃잎 → Promise
     S.placeClose({fail, burst}, {quick(), skip(), onBurst, onCue})  핏빛 정원이 닫힘: 꽃잎이 적을 감싸 터지고 화면을 덮은 사이 원래 층으로 → Promise
     S.debug                {kind, props, frames, ...} 테스트용 */
import { install as installAura } from "./status-aura.js";
import { installParty } from "./party-act.js";
import { installDice } from "./die-roll.js";
import { installPet } from "./pet.js";
import { createAlive } from "./sets/alive.js";
import { installGestures } from "./gestures.js";
import { installEntrance } from "./entrance.js";
import { installCuts } from "./cutscene.js";
import * as THREE from "three";
import { SETS, resolveKind } from "./sets/index.js";
import { makeKit, finish as finishSet } from "./sets/kit.js";
import { makeEnv } from "./sets/textures.js";
import { buildProp, mergeProp } from "./props.js";
import { createOrbit } from "./orbit.js";
import { createCamwork } from "./camwork.js";
import { registerFx } from "./fx.js";
import { createEmoLights } from "./emolight.js";
import { levelUp } from "./unravel.js";
import { PIXEL_RATIO_MAX, SHADOWS, PIXEL_RATIO_MIN, SLOW_FRAME_MS, SLOW_WINDOW_MS, FX_LIGHTS, CAM, CAM_TALL, PROP_SLOTS, MAX_PROP_LIGHTS, SET_LIGHTS, TALL_SPREAD, KICK_MS, nullStage, emoState, setEmotionRing, paintEmo, rnd, softwareGL } from "./stage-common.js";
import { installArrows } from "./stage-arrows.js";
import { installWave } from "./stage-wave.js";
import { installUnits } from "./stage-units.js";
import { installPlay } from "./stage-play.js";
import { installBooks } from "./stage-books.js";
import { installPlace } from "./stage-place.js";
export { registerFx };

export { CLASH_MS, STEP_MS, MAX_MS, FAST_MS, HIT_AT, SLOW_MS, SLOW_SCALE, HITLAG_MS, HITLAG_HEAVY_MS, HITLAG_FAST_MS, HEAVY_HIT, HEAVY_SHAKE, KNOCK_MIN, KNOCK_MAX, KNOCK_MS, KNOCK_FAST_MS, KNOCK_ROOM, KICK_MIN, KICK_MAX, KICK_MS, BURN_MS, BURN_FAST_MS, BURN_HALL_MS, BURN_HALL_FAST_MS, BURN_LEGEND_MS, BONK_MS, MON_WAIT_MS, FINISH_SLOW, FINISH_HOLD_MS, FINISH_WAVE_S } from "./stage-common.js";
export async function createStage(canvas) {
  const hub = {};   /* 나눈 파일들이 함께 쓰는 것 */
  Object.assign(hub, { canvas, borrowLight, setFloor, kickCam });
  hub.renderer = undefined; hub.slotSpread = 1;   /* slotSpread: 세로 화면에서 자리를 좁히는 배율(resize) */
  try {
    hub.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power", preserveDrawingBuffer: false });
  } catch (e) { console.warn("[stage] WebGL 없음 — 무대 없이 진행", e && e.message); return nullStage(); }
  let pixelRatio = Math.min(window.devicePixelRatio || 1, PIXEL_RATIO_MAX), prMin = PIXEL_RATIO_MIN;
  /* 그래픽 카드 없이 CPU 로 그리는 브라우저(SwiftShader·llvmpipe 등, 2026-12-04): 무대 세트의 질감·반사가 너무 무거워 연출이 늘어지므로 절반 해상도로.
     화면 확인용 스크린샷은 window.__stageFullRes = true 로 원래 해상도(tools/shot.mjs) */
  if (!window.__stageFullRes && softwareGL(hub.renderer)) { pixelRatio = prMin = 0.5; }
  hub.renderer.setPixelRatio(pixelRatio);
  hub.renderer.outputColorSpace = THREE.SRGBColorSpace;
  /* 2026-12-03 색감: Neutral 톤매핑 — 밝은 곳이 하얗게 날아가지 않고 색조·채도는 그대로 둔다(ACES·AgX 는 색을 바꾼다) */
  hub.renderer.toneMapping = THREE.NeutralToneMapping; hub.renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene(); hub.scene = scene;
  const cam = new THREE.PerspectiveCamera(CAM.fov, CAM.baseAspect, 0.1, 80); hub.cam = cam;
  const hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 1); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 1); key.position.set(-5.5, 7, 1.6); scene.add(key);   /* 왼쪽 위에서: 그림자가 오른쪽으로 보이게(정면이면 몸 뒤로 숨음) */
  /* 그림자(2026-12-04): 열쇠 빛 하나만. 무대 세트·캐릭터가 드리우고 받는다 */
  hub.renderer.shadowMap.enabled = SHADOWS; hub.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 30 }); key.shadow.camera.updateProjectionMatrix(); scene.add(key.target);
  const rim = new THREE.DirectionalLight(0xffffff, 0); rim.position.set(4, 3, -5); scene.add(rim);
  let world = null; let flicker = []; let dust = null; let setUpdate = null; hub.furnace = null; hub.lifeSpots = null; hub.lifeAvoid = null; hub.life = null;   /* lifeSpots: 일상 자리(중앙 홀), life: 돌고 있는 일상(life.js) */   /* furnace: 세트가 돌려준 화로 {mouth, surge, heat}(중앙 홀만) */
  const tickers = new Set(); hub.tickers = tickers;          /* (dt, now) => void — 캐릭터·연출이 매 프레임 쓰는 것 */
  const debug = { special: { n: 0, flash: 0, live: false, ry0: 0 }, kind: null, mood: null, setUpdates: 0, props: [], frames: 0, lastTier: null, bookDrops: 0, lastPlayMs: 0, pixelRatio, slow: { n: 0, minScale: 1 }, hitlag: { n: 0, maxMs: 0 }, knock: { n: 0, max: 0, last: 0 }, kick: 0, hitClock: [], heavyHits: 0 }; hub.debug = debug;
  /* 연출용 빛 묶음: 늘 장면에 있고 꺼져 있다가 fx.light 로 빌려 쓴다 */
  const fxLights = Array.from({ length: FX_LIGHTS }, () => { const L = new THREE.PointLight(0xffffff, 0, 6, 2); L.userData.free = true; scene.add(L); return L; });
  const setLights = Array.from({ length: SET_LIGHTS }, () => { const L = new THREE.PointLight(0xffffff, 0, 10, 2); L.name = "setLight"; scene.add(L); return L; });
  const propLights = Array.from({ length: MAX_PROP_LIGHTS }, () => { const L = new THREE.PointLight(0xffffff, 0, 4, 2); L.name = "propLight"; scene.add(L); return L; });
  function borrowLight(color, distance, pos) {
    const L = fxLights.find(l => l.userData.free); if (!L) return null;
    L.userData.free = false; L.color.set(color); L.distance = distance; L.intensity = 0; L.position.copy(pos);
    return { get intensity() { return L.intensity; }, set intensity(v) { L.intensity = v; }, release() { L.intensity = 0; L.userData.free = true; } };
  }
  const camShake = { amp: 0 }, camKick = { x: 0, z: 0, t0: 0, hold: 0 }, orbit = createOrbit(canvas, (x, y) => hub.tapLife ? hub.tapLife(x, y) : false), camwork = createCamwork(); hub.camShake = camShake; hub.camwork = camwork; debug.camwork = camwork;
  const camBase = { pos: CAM.pos.clone(), look: CAM.look.clone() }; hub.camBase = camBase;   /* 화면 비율에 따라 resize 가 정한다 */
  const FOCUS0 = { dz: 3.4, dy: -0.7, ly: 0.15 }; hub.FOCUS0 = FOCUS0;   /* 당길 때 카메라가 앞으로·아래로 가는 거리, 바라보는 높이 */
  const focus = { k: 0, target: 0, x: 0, z: 0, ...FOCUS0 }, dim = { k: 0, target: 0 }, time = { scale: 1 }, spot = { x: 0, z: 0 }; Object.assign(hub, { focus, dim, time });
  hub.floorCfg = null; hub.placeKind = null;   /* 아공간: 원래 층 설정 · 지금 열린 아공간 */
  /* 대기 중 카메라 흔들림: 전투(유닛이 있을 때)는 끈다 — 머리 위 주사위가 카메라를 따라 움직이다 막대에 부딪혀 튀지 않게 */
  hub.sway = 0.3; hub.unitsReady = false;   /* unitsReady: 유닛 표(figures)가 만들어진 뒤에만 resize 가 자리를 다시 잡는다 */
  let lightBase = { hemi: 1, key: 1, rim: 0 };

  function disposeTree(o) { o.traverse(n => { if (n.geometry && !n.geometry.userData.keep) n.geometry.dispose(); if (n.material) [].concat(n.material).forEach(m => m.dispose()); }); }

  /* 지난 무대의 재질을 버리면 three 가 그 셰이더도 버려, 무대를 바꿀 때마다 10여 개를 다시 만드느라 멈칫했다(2026-12-24 최적화).
     셰이더 종류마다 재질 하나는 버리지 않고 쥐고 있는다(질감은 어차피 공유, 모양은 버림 → 늘어나는 건 셰이더 종류 수만큼) */
  const heldPrograms = new Set();
  function holdsProgram(m) { const P = hub.renderer.properties.get(m).programs; let hold = false; if (P) for (const k of P.keys()) if (!heldPrograms.has(k)) { heldPrograms.add(k); hold = true; } return hold; }
  function disposeWorld(o) { const mats = new Set();   /* 재질 하나를 여러 면이 같이 쓰기도 한다(책) → 한 번씩만 */
    o.traverse(n => { if (n.geometry && !n.geometry.userData.keep) n.geometry.dispose(); if (n.material) [].concat(n.material).forEach(m => mats.add(m)); }); for (const m of mats) if (!holdsProgram(m)) m.dispose(); }

  function setFloor(cfg, keepPlace) {
    cfg = cfg || {};
    if (!keepPlace) { hub.floorCfg = cfg; if (hub.placeKind) { hub.placeKind = null; debug.place = null; } }
    const kind = resolveKind(cfg), SET = SETS[kind], T = SET.at ? SET.at(cfg.date) : SET.T; debug.phase = T.phase || null;
    const accent = new THREE.Color(cfg.accent || 0xd9a35a);
    if (world) { scene.remove(world); disposeWorld(world); }
    world = new THREE.Group(); world.name = "world"; scene.add(world); flicker = []; setUpdate = null;
    scene.background = new THREE.Color(T.bg); scene.fog = new THREE.Fog(T.fog[0], T.fog[1], T.fog[2]);
    hemi.color.set(T.amb[0]); hemi.groundColor.set(T.bg); hemi.intensity = T.amb[1];
    key.color.set(T.key[0]); key.intensity = T.key[1]; rim.color.set(T.rim[0]); rim.intensity = T.rim[1];
    lightBase = { hemi: T.amb[1], key: T.key[1], rim: T.rim[1] };

    /* 세트: 단·책장·벽·구조물·움직이는 것(js/stage/sets/<kind>.js) */
    const set = new THREE.Group(); set.name = "set:" + kind; world.add(set);
    const K = makeKit(T, accent, { env: makeEnv(hub.renderer, T) }), built = SET.build(set, K) || {}; finishSet(K, set); debug.kkReady = K.kkReady; debug.kk = K.kkList.length;
    hub.alive = createAlive(kind, { date: cfg.date }); if (hub.alive) world.add(hub.alive.group); debug.alive = hub.alive ? hub.alive.info : null;   /* 무대에 사는 것들: sets/alive.js */
    setUpdate = typeof built.update === "function" ? built.update : null;
    hub.furnace = built.furnace || null; debug.furnace = hub.furnace ? hub.furnace.mouth.slice() : null;
    hub.lifeSpots = Array.isArray(built.spots) && built.spots.length ? built.spots : null; hub.lifeAvoid = built.avoid || null; orbit.setView(built.view);
    T.lights.forEach(([x, y, z, c, inten, dist], i) => { const L = setLights[i]; L.position.set(x, y, z); L.color.set(c); L.distance = dist; L.intensity = inten;
      flicker.push({ L, base: inten, i, still: !T.flicker }); });
    /* 소품 */
    const slots = built.propSlots || PROP_SLOTS;
    debug.props = []; let lights = 0; propLights.forEach(L => { L.intensity = 0; });
    for (const name of cfg.props || []) {
      if (debug.props.length >= slots.length) break;
      const prop = buildProp(name, accent); if (!prop) continue; mergeProp(prop);
      const [x, z] = slots[debug.props.length]; prop.position.set(x, 0, z); prop.rotation.y = -x * 0.08; prop.scale.setScalar(1.25); world.add(prop);
      if (prop.userData.light && lights < MAX_PROP_LIGHTS) { const L = propLights[lights]; L.color.set(prop.userData.light.color); L.position.set(x, prop.userData.light.y * 1.25, z); flicker.push({ L, base: 0.9, i: lights + 3 }); lights++; }
      debug.props.push(name);
    }
    /* 떠다니는 먼지 */
    const R = rnd(7919), N = 90, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (R() - 0.5) * 13; pos[i * 3 + 1] = R() * 5; pos[i * 3 + 2] = R() * 5 - 4.5; }   /* 카메라 쪽(z>0.5)엔 두지 않는다: 가까운 입자는 큰 네모로 보임 */
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: T.dust, size: 0.04, transparent: true, opacity: 0.7 })); world.add(dust);
    debug.kind = kind; debug.mood = kind; debug.spark = T.spark; debug.setUpdates = setUpdate ? 1 : 0;
    if (cfg.lazyWarm) hub.warmLater(); else hub.warmFx();   /* lazyWarm: 앱을 켤 때 첫 화면만 — 이펙트 데우기는 S.warmRest() 를 부른 뒤 조금씩 */
  }

  function resize() {
    const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height; if (!w || !h) return;
    hub.renderer.setSize(w, h, false);
    const aspect = w / h; cam.aspect = aspect;
    /* 가로(844×390)보다 좁으면 세로 카메라 쪽으로 섞는다(t=1 이 390×844). 가로 시야각도 섞어서 세로 시야를 정한다 */
    const t = THREE.MathUtils.clamp((CAM.baseAspect - aspect) / (CAM.baseAspect - CAM_TALL.aspect), 0, 1);
    const hHalfWide = Math.atan(Math.tan(THREE.MathUtils.degToRad(CAM.fov / 2)) * CAM.baseAspect);
    const hHalf = THREE.MathUtils.lerp(hHalfWide, THREE.MathUtils.degToRad(CAM_TALL.hfov / 2), t);
    cam.fov = aspect >= CAM.baseAspect ? CAM.fov : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hHalf) / aspect));
    camBase.pos.lerpVectors(CAM.pos, CAM_TALL.pos, t); camBase.look.lerpVectors(CAM.look, CAM_TALL.look, t);
    hub.slotSpread = THREE.MathUtils.lerp(1, TALL_SPREAD, t); if (hub.unitsReady) hub.placeUnits();
    cam.updateProjectionMatrix(); placeCamera(performance.now());
    if (typeof hub.placeLibrarian === "function") hub.placeLibrarian();
  }
  /* 맞은 방향으로 화면이 한 번 툭 밀렸다 돌아온다(카메라는 반대로). hold = 히트렉 동안 밀린 채로 */
  function kickCam(dx, dz, amp, hold) { camKick.x = -dx * amp; camKick.z = -dz * amp; camKick.t0 = performance.now(); camKick.hold = hold; debug.kick = Math.max(debug.kick, amp); }
  /* 화면을 옮길 때 카메라가 제자리로 다가온다(in = 뒤에서 앞으로, out = 앞에서 뒤로). 부르기 직전 무대 사진(snapshot)이 첫 자리를 가려 준다 */
  const drift = { z: 0, t0: 0, ms: 0 };
  function glide(kind) { if (kind === "in" && hub.enterGo) hub.enterGo(); drift.z = kind === "out" ? -0.9 : 1.1; drift.t0 = performance.now(); drift.ms = 720; }
  function driftCam() { const p = drift.ms ? (performance.now() - drift.t0) / drift.ms : 1; if (p < 1) cam.translateZ(drift.z * Math.pow(1 - p, 3)); }
  /* 지금 무대를 한 장 찍은 2D 캔버스(못 찍으면 null) */
  function snapshot() {
    if (debug.contextLost || !canvas.width || !world) return null;
    hub.renderOut(); const k = Math.min(1, 1000 / canvas.width), c = document.createElement("canvas"); c.width = Math.round(canvas.width * k); c.height = Math.round(canvas.height * k);
    const g = c.getContext("2d"); if (!g) return null; g.drawImage(canvas, 0, 0, c.width, c.height); return c;
  }
  const camLook = new THREE.Vector3();
  function placeCamera(now) {
    const kt = performance.now() - camKick.t0, kk = kt > 900 ? 0 : kt < 25 ? kt / 25 : Math.exp(-Math.max(0, kt - Math.max(25, camKick.hold)) / KICK_MS), kx = camKick.x * kk, kz = camKick.z * kk * 0.5;
    const fk = focus.k, P = camBase.pos, L = camBase.look;
    if (fk < 1e-3 && orbit.place(cam, camBase, Math.sin(now / 4200) * hub.sway)) { driftCam(); cam.updateMatrixWorld(); return; }
    cam.position.set(P.x + Math.sin(now / 4200) * hub.sway * (1 - fk) + spot.x * 0.55 * fk + kx + (Math.random() - 0.5) * camShake.amp,
      P.y + focus.dy * fk + (Math.random() - 0.5) * camShake.amp, P.z - focus.dz * fk + kz);
    camLook.set(L.x + (spot.x - L.x) * fk + kx, L.y + focus.ly * fk, spot.z * fk + kz); cam.lookAt(camLook);
    if (!focus.hold) camwork.place(cam, camLook, fk);   /* 카메라 연출(camwork.js). 화로 컷신은 제 카메라 그대로 */
    if (hub.placeCut) hub.placeCut(cam);   /* 전투 컷신(cutscene.js) */
    driftCam(); cam.updateMatrixWorld();
  }
  resize();
  const ro = new ResizeObserver(resize); ro.observe(canvas);

  let raf = 0, last = performance.now();
  const slow = { t: 0, n: 0 };
  function adaptResolution(ms) {
    if (pixelRatio <= prMin || ms > 1000) return;       /* 탭 전환 뒤 같은 아주 긴 틈은 빼고 */
    slow.t += ms; slow.n++;
    if (slow.t < SLOW_WINDOW_MS) return;
    if (slow.t / slow.n > SLOW_FRAME_MS) { pixelRatio = Math.max(prMin, pixelRatio - 0.25); hub.renderer.setPixelRatio(pixelRatio); debug.pixelRatio = pixelRatio; resize(); }
    slow.t = 0; slow.n = 0;
  }
  installArrows(hub);   /* 대상 화살표: stage-arrows.js */
  installWave(hub);   /* 최후의 일격 충격파: stage-wave.js */
  function frame(now) {
    raf = 0;
    const rawMs = now - last;
    if (rawMs < hub.MIN_FRAME_MS) { if (!document.hidden && !debug.contextLost) raf = requestAnimationFrame(frame); return; }
    const dt = Math.min(0.05, rawMs / 1000); last = now;
    adaptResolution(rawMs);
    for (const f of tickers) f(dt, now);
    /* 다음 합 자리로는 이어서 흘러간다(한 프레임에 튀지 않게). 정면에서 새로 다가갈 때와 컷신은 바로 그 자리 */
    { const q = focus.hold || focus.k < 0.02 ? 1 : Math.min(1, dt * 7); spot.x += (focus.x - spot.x) * q; spot.z += (focus.z - spot.z) * q; }
    if (!focus.hold) focus.k += (focus.target - focus.k) * Math.min(1, dt * 9); debug.focusK = focus.k;   /* hold: 컷신이 focus.k 를 직접 몬다 */ dim.k += (dim.target - dim.k) * Math.min(1, dt * 9);
    const lit = 1 - dim.k * 0.85;
    hemi.intensity = lightBase.hemi * lit; key.intensity = lightBase.key * (1 - dim.k * 0.6); rim.intensity = lightBase.rim * lit;
    const fh = hub.furnace ? 1 + 1.2 * hub.furnace.heat : 1;
    for (const { L, base, i, still } of flicker) L.intensity = (still ? base : base + Math.sin(now / 170 + i * 2) * 0.12 + Math.sin(now / 53 + i) * 0.05) * lit * (i === 0 ? fh : 1);
    if (setUpdate) setUpdate(now, dt);
    if (hub.alive) hub.alive.update(dt * time.scale);
    if (dust) { dust.rotation.y = Math.sin(now / 20000) * 0.15;   /* 크게 돌면 뒤쪽 입자가 카메라 앞으로 온다 */ dust.position.y = Math.sin(now / 3000) * 0.1; }
    camShake.amp *= 0.86; orbit.update(dt);
    placeCamera(now); hub.buildArrows();
    hub.renderOut(); debug.frames++;
    if (!document.hidden && !debug.contextLost) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && !document.hidden && !debug.contextLost) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  document.addEventListener("visibilitychange", wake);
  /* 휴대폰이 앱을 내리거나 메모리가 모자라면 3D 메모리를 회수한다(컨텍스트 손실). 그동안은 그리지 않고,
     돌려받으면(복구) three.js 가 재질·텍스처를 다시 올리므로 그리기만 다시 시작한다 → 검은 화면으로 남지 않게 */
  debug.contextLost = false;
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); debug.contextLost = true; cancelAnimationFrame(raf); raf = 0; }, false);
  canvas.addEventListener("webglcontextrestored", () => { debug.contextLost = false; resize(); wake(); }, false);
  wake();

  installUnits(hub);   /* 유닛: stage-units.js */
  /* ---------- 이펙트 묶음 ---------- */
  const fxRoot = new THREE.Group(); hub.fxRoot = fxRoot; scene.add(fxRoot);
  const live = new Set();
  const fx = debug.fxApi = { light: borrowLight, add(obj, ms, step, cleanup) { fxRoot.add(obj); const e = { obj, ms, step, cleanup, el: 0 }; live.add(e); step(0, 0, 0); return e; },
    /* 수명 전에 바로 치움(시간을 스스로 재는 연출용, ms=Infinity 로 붙인 것) */
    kill(e) { if (!live.delete(e)) return; fxRoot.remove(e.obj); e.cleanup && e.cleanup(); } }; hub.fx = fx;
  tickers.add(dt => { for (const e of live) { e.el += dt * 1000; const k = Math.min(1, e.el / e.ms); e.step(k, dt, e.el);
    if (k >= 1) { live.delete(e); fxRoot.remove(e.obj); e.cleanup && e.cleanup(); } } });

  /* ---------- 감정 빛(2026-12-16 큐 양, js/stage/emolight.js) ----------
     떨어진 빛이 남은 동안 그 캐릭터 고리는 막 시작 때 모습(emoHeld)으로 멈춰 있고, 빛이 하나 들어올 때마다 한 조각씩 차며 톡 부푼다.
     마지막 빛이 들어오면 규칙 상태(f.emoLatest) 그대로 맞춘다 */
  const emoHeld = new Map(), emoPulse = new Map(); Object.assign(hub, { emoHeld, emoPulse });
  const emo = createEmoLights(scene, {
    owner: id => { const f = hub.figures.get(id); return f ? { pos: f.F.obj.position, alive: !f.dead && f.F.obj.visible } : null; },
    onArrive(id, n, kind) {
      const f = hub.figures.get(id), st = emoHeld.get(id); if (!f || !f.ring || !st) return; const lv0 = st.lv;
      const fin = emoState(f.emoLatest || f.unit || {});
      for (let i = 0; i < n && !st.full; i++) {
        st.filled++;
        if (st.filled >= st.per) { if (st.lv < fin.lv) { st.lv++; st.filled = 0; if (st.lv === fin.lv) st.per = fin.per; st.full = fin.full && st.lv === fin.lv; } else st.filled = st.per; }
      }
      paintEmo(f.ring, st); emoPulse.set(id, 0);
      if (st.lv > lv0 && emo.busy()) { levelUp(hub.fx, { at: () => f.F.obj.position, h: f.F.height * f.F.obj.scale.y, lv: st.lv, kind, max: st.full }); debug.levelUps = (debug.levelUps || 0) + 1; }   /* 단계가 오르는 순간(건너뛰기로 한꺼번에 넣을 땐 없음) */
      debug.emoArrived = (debug.emoArrived || 0) + 1;
      if (!emo.count(id)) emoRelease(id);
    } }); hub.emo = emo;
  function emoRelease(id) { const f = hub.figures.get(id); emoHeld.delete(id); if (f && f.ring) setEmotionRing(f.ring, f.emoLatest || f.unit || {}); if (f) f.emoLatest = null; }
  tickers.add(dt => { emo.tick(dt);
    for (const [id, el] of emoPulse) { const f = hub.figures.get(id), t = el + dt * 1000, k = t / 260; emoPulse.set(id, t);
      if (!f || !f.ring || hub.flashes.has(id)) { emoPulse.delete(id); continue; }
      if (k >= 1) { f.ring.scale.setScalar(1); f.ring.material.opacity = f.ringOp; emoPulse.delete(id); continue; }
      const p = (1 - k) * (1 - k); f.ring.scale.setScalar(1 + 0.2 * p); f.ring.material.opacity = f.ringOp + (1 - f.ringOp) * p; } });
  function emoDrop(id, pos, neg, o = {}) {
    const f = hub.figures.get(id); if (!f || f.dead || !f.ring || !(pos > 0 || neg > 0)) return 0;
    if (!emoHeld.has(id)) emoHeld.set(id, { ...(f.ring.userData.st || emoState(f.unit || {})) });
    const n = emo.drop(id, pos | 0, neg | 0, o); debug.emoDropped = (debug.emoDropped || 0) + n; return n;
  }
  async function emoAbsorb(o = {}) { try { await emo.absorb(o); } finally { for (const id of [...emoHeld.keys()]) if (!emo.count(id)) emoRelease(id); } }
  debug.emo = () => ({ orbs: emo.count(), held: [...emoHeld.keys()], busy: emo.busy() });

  installPlay(hub);   /* 교환 연출: stage-play.js */
  installBooks(hub);   /* 책 연출·오답·반짝임: stage-books.js */
  installPlace(hub);   /* 아공간: stage-place.js */
  installParty(hub);   /* 동료를 돕는 책장: party-act.js */
  installDice(hub);   /* 다시 굴리는 주사위: die-roll.js */
  installPet(hub);   /* 사서를 따라다니는 곁눈: pet.js */
  installAura(hub);   /* 몸에 붙는 상태 표시: status-aura.js */
  installGestures(hub);   /* 승리 몸짓·기다리는 동안의 잔몸짓: gestures.js */
  installCuts(hub);   /* 전투 컷신: cutscene.js */
  installEntrance(hub);   /* 접대 시작 등장·장서복 갈아입기: entrance.js */

  const S = {
    ok: true, three: THREE, scene, camera: cam, renderer: hub.renderer, debug, camShake, tickers,
    onCut: null, enterGo: n => hub.enterGo(n), cutIn: hub.cutIn, castPrep: hub.castPrep, cutChoose: hub.cutChoose, cutHurry: hub.cutHurry, cutStop: hub.cutStop,
    setFloor, warmRest: () => hub.warmRest(), resize, snapshot, glide, orbit: orbit.enable, orbitNow: orbit, setPlace: hub.setPlace, placeToll: hub.placeToll, placeClose: hub.placeClose, place: () => hub.placeKind,
    timeScale: () => time.scale, alive: () => hub.alive,
    preloadGuest: hub.preloadGuest, setUnits: hub.setUnits, syncEmotion: hub.syncEmotion, syncStatus: hub.syncStatus, statusAct: hub.statusAct, partyAct: hub.partyAct, syncPets: hub.syncPets, preloadPet: hub.preloadPet, petPos: hub.petPos, showLibrarian: hub.showLibrarian, showParty: hub.showParty, showLife: hub.showLife, lifeNow: () => ({ life: hub.life, spots: hub.lifeSpots }), cheer: hub.cheer, victory: hub.victory, gestStop: hub.gestStop, gestPlay: hub.gestPlay, watch: hub.watch, react: hub.react, enterUnits: hub.enterUnits, changeOutfit: hub.changeOutfit, unitPoint: hub.unitPoint, setArrows: hub.setArrows, flashUnit: hub.flashUnit, giftGlint: hub.giftGlint, ring: hub.ringInfo, figure: id => (hub.figures.get(id) || {}).F || null, figures: hub.figures,
    addUnits: hub.addUnits, play: hub.play, finishNow: hub.finishNow, sceneEnd: hub.sceneEnd, emoDrop, emoAbsorb, burnBook: hub.burnBook, mergeBooks: hub.mergeBooks, wrongBonk: hub.wrongBonk, setStaggered: hub.setStaggered, setCharging: hub.setCharging, chargingIds: hub.chargingIds, syncUnits: hub.syncUnits, fx,
    onFrame(f) { tickers.add(f); return () => tickers.delete(f); },
    dispose() { cancelAnimationFrame(raf); ro.disconnect(); orbit.dispose(); document.removeEventListener("visibilitychange", wake); if (world) disposeTree(world); hub.renderer.dispose(); },
  }; hub.S = S;
  return S;
}
