/* 3D 무대(배경층). 규칙은 모른다: UI 가 층 설정·유닛·교환 이벤트를 넘기면 그리기만 한다.
   const S = await createStage(canvas)
     S.ok                   WebGL 을 못 만들면 false (그 뒤 모든 호출은 아무것도 안 하고 play 는 바로 끝남)
     S.setFloor({kind, accent, props})   층 무대 세트·포인트 색·소품 (Game.data.floorStage(id) 결과 그대로, js/stage/sets/)
     S.resize()             캔버스 크기에 맞춤(창 크기 변화는 자동)
     S.play(ev, opts)       교환 연출 → Promise (Task 5)
     S.showLibrarian(libId) 유닛 없이 그 사서 한 명만 가운데에 세움(장착 장서복 복장 반영) → Promise
     S.orbit(on)            첫 화면 돌려 보기 켜기/끄기(js/stage/orbit.js). 세트가 view 를 줄 때만(중앙 홀)
     S.cheer()              서 있는 사서가 Cheer 한 번 → Promise
     S.giftGlint(unitId)    기프트 발동: 그 사서 몸에 희미한 빛 알갱이가 1.1초 떠올랐다 사라짐(겹치면 하나) → true/false
     S.mergeBooks({covers:[url…], boss:url, fast}) 보스 책 합쳐짐: 하위 책 셋이 펼쳐지고 낱장이 소용돌이쳐 한 권의 보스 책이 됨(3.6초, fast 1.1초) → Promise
     S.burnBook({cover, n, fast}) 도서관 책 소각: 사서 앞에서 책이 빛나다 낱장으로 흩날리며 사라짐(1.4초, fast 0.4초). 중앙 홀이면 화로 컷신 "불 속으로"(burncut.js, 4.8초, pages·onCue) → Promise
     S.wrongBonk(ids?)      오답: 살아 있는 사서(ids, 없으면 전부) 머리에 작은 책이 떨어져 콩 → 움찔·짧은 흔들림(0.6초) → Promise
     S.emoDrop(id, pos, neg, {fast})  감정 코인 pos·neg 개만큼 그 캐릭터 발치에 빛이 떨어져 머묾(고리는 흡수 때까지 그대로) → 떨군 빛 수
     S.emoAbsorb({fast, skip})  막 끝: 바닥 빛이 각자 발밑 고리로 빨려 듦(하나마다 고리 한 조각) → Promise (js/stage/emolight.js)
     S.sceneEnd({fast})     막 끝: 합 치러 나간 유닛을 제자리로 되돌리고 카메라를 원래대로 → Promise (fast·건너뛰기는 바로)
     S.setPlace(kind|null, {fast, skip, from})  아공간(2026-12-20): 무대를 임시 세트로 바꿨다가(null) 원래 층으로. 여는 사서(from) 발밑에서 핏물 물결이 퍼지며 어두워졌다 바뀜 → Promise
     S.placeToll({pay, fail, burst}, {fast})  핏빛 정원 막 끝: 바친 적 꽃은 맥박, 못 바친 적 꽃은 시듦, burst 면 꽃이 터져 꽃잎 → Promise
     S.debug                {kind, props, frames, ...} 테스트용 */
import * as THREE from "three";
import { SETS, resolveKind } from "./sets/index.js";
import { makeKit, finish as finishSet, standardMat, glowMat } from "./sets/kit.js";
import { loadGarden, gardenRose } from "./sets/garden.js";
import { makeEnv } from "./sets/textures.js";
import { buildProp } from "./props.js";
import { loadCharacters, loadMonsters, makeFigure } from "./characters.js";
import { lookOf, MAGIC_MODELS, HAND_ATTACK } from "./looks.js";
import { SPECIAL_MOVES, libMove, pickMove, pickCombo } from "./moves.js";
import { createLife } from "./life.js";
import { createOrbit } from "./orbit.js";
import { CUSTOM_FX, registerFx, TIERS, tierRank, burst, flash, ring, fragments, dropBook, burnBook as burnBookFx, bonkBook, BONK_HIT_AT, typeFx, HIT_LEAD, loadHitFx, warmHitFx, preloadCover, giftMotes, legendFx, LEGEND_GOLD, mergeBooks as mergeBooksFx, MERGE_MS } from "./fx.js";
import { furnaceCut, BEAT as BURN_BEAT } from "./burncut.js";
import { createEmoLights } from "./emolight.js";
import { LEGEND_RIGS, SEAL_BEAT_MS, loadLegendModels, sealRig, nightRig } from "./legend.js";
import { PAGE_RIGS, afterimage } from "./compose.js";
export { registerFx };

const PIXEL_RATIO_MAX = 1.5;
/* 느린 기기: 2초 평균 프레임이 34ms 를 넘으면 픽셀 비율을 0.25씩 내린다(1.0 까지, 다시 올리지 않음) */
/* 그림자(2026-12-04 시험 후 끔): 켜면 모든 재질 셰이더가 무거워져(그림자 표본) 소프트웨어 렌더 테스트에서 연출 시간이 두세 배. 코드는 남겨 둠 */
const SHADOWS = false;
const PIXEL_RATIO_MIN = 1, SLOW_FRAME_MS = 34, SLOW_WINDOW_MS = 2000;
/* 연출용 점광원 묶음(타격 빛, 책 빛). 점광원 수가 바뀌면 셰이더를 다시 만들어 멈칫하므로 처음부터 이 수만큼 둔다 */
const FX_LIGHTS = 1;
const CAM = { fov: 34, pos: new THREE.Vector3(0, 2.7, 8.2), look: new THREE.Vector3(0, 1.05, 0), baseAspect: 844 / 390 };
/* 세로 화면(390×844) 카메라: 앞으로 당기고 더 내려다본다(약 26°, 가로는 약 11°). 유닛 6명이 폭의 80% 넘게,
   머리~발이 화면 위쪽 30%~45%쯤에 온다. 아래 40%는 문제·손패 UI 자리. 가로와 세로 사이 비율은 둘을 섞는다. */
const CAM_TALL = { hfov: 61, pos: new THREE.Vector3(0, 2.25, 6.75), look: new THREE.Vector3(0, -1.0, 0), aspect: 390 / 844 };
/* 편 고리(발밑): 사서 청록, 적 붉은색. 우두머리는 더 크고 진하게 */
const RING = { ally: { color: 0x8fd3c8, r: 0.52, op: 0.85 }, enemy: { color: 0xe88a7e, r: 0.52, op: 0.85 }, leader: { color: 0xf06e5e, r: 0.66, op: 1 } };
/* 소품 자리: 무대 가장자리, 가운데(유닛 자리 x∈[-3.4,3.4], z∈[-0.9,0.9])를 피해서 */
const PROP_SLOTS = [[-5.0, -2.4], [5.0, -2.4], [-6.0, 0.6], [6.0, 0.6], [-3.0, -4.3], [3.0, -4.3]];   /* 세트가 propSlots 로 바꿀 수 있다 */
const MAX_PROP_LIGHTS = 1;   /* 꺼져 있어도 모든 픽셀이 빛 수만큼 계산한다. 지금 층 소품 중 빛나는 건 층마다 하나뿐(2026-12-24 최적화, 전엔 3) */
/* 세트 빛: 세트마다 정확히 3개(T.lights). 소품 빛도 3개를 늘 두고 안 쓰면 꺼 둔다 → 층을 바꿔도 빛 수가 같아 셰이더를 다시 만들지 않는다 */
const SET_LIGHTS = 3;
/* 유닛 자리: 사서 왼쪽, 적 오른쪽(대칭). 한 편 n명일 때 [x, z] (z 앞=+).
   뒷줄이 앞줄에 가리지 않게 옆으로 넉넉히 벌리고 앞뒤 차이는 작게(원근만으로 조금 작아 보임) */
const SLOTS = { 1: [[2.6, 0]], 2: [[3.3, -0.45], [1.75, 0.45]], 3: [[2.75, 0], [3.95, -0.7], [1.6, 0.7]] };
const FACE = Math.PI / 2 * 0.62;
const TALL_SPREAD = 0.86;                  /* 세로 화면에서는 좌우 자리를 이만큼 좁힌다(바깥 유닛이 화면 끝에 잘리지 않게) */
let slotSpread = 1;          /* 서로 마주 보되 카메라 쪽으로 조금 */
/* 교환 연출 시간(ms): 합 1.0초, 단계가 늘면 +0.2초, 최대 1.6초. 빨리 감기 0.35초. 맞는 순간은 40% 지점 */
export const CLASH_MS = 1000, STEP_MS = 200, MAX_MS = 1600, FAST_MS = 350, HIT_AT = 0.4;
export const SLOW_MS = 150, SLOW_SCALE = 0.25;   /* 맞는 순간 슬로우(실제 ms, 배율) */
/* 히트렉(2026-12-09 큐 양: 타격감): 맞는 순간 캐릭터 동작을 실제 HITLAG_MS 동안 멈추고 맞은 쪽만 잘게 떨린다(빨리 감기는 짧게).
   한 방이 최대 체력의 HEAVY_HIT 이상이면 더 길게 멈추고 화면(카메라)을 HEAVY_SHAKE 만큼 흔든다 */
export const HITLAG_MS = 60, HITLAG_HEAVY_MS = 120, HITLAG_FAST_MS = 30, HEAVY_HIT = 0.25, HEAVY_SHAKE = 0.16;
/* 밀려남·카메라 반동(2026-12-23 큐 양: 타격감): 한 방의 세기(피해/최대 체력, HEAVY_HIT 이면 1)에 비례. 멈춤이 풀리는 순간 빠르게 튕겨 나가 천천히 선다 */
export const KNOCK_MIN = 0.1, KNOCK_MAX = 0.42, KNOCK_MS = 190, KNOCK_FAST_MS = 90, KNOCK_ROOM = 0.6, KICK_MIN = 0.05, KICK_MAX = 0.17, KICK_MS = 80;
const HIT_POSE_S = 0.1;   /* 멈추기 전에 피격 동작을 이만큼 미리 돌려 맞은 자세로 멈춘다 */
/* 도서관 책 소각 연출 시간(ms) */
export const BURN_MS = 1400, BURN_FAST_MS = 400;
export const BURN_HALL_MS = 4800, BURN_HALL_FAST_MS = 600, BURN_LEGEND_MS = 700;   /* 중앙 홀 화로 컷신(2026-12-25 불 속으로), 전설이 나오면 고요가 더 긴 시간 */
/* 오답 연출 시간(ms): 책이 떨어져 맞고 튕겨 사라질 때까지 */
export const BONK_MS = 600;
export const MON_WAIT_MS = 2500;
export const FINISH_SLOW = 0.2, FINISH_HOLD_MS = 700, FINISH_WAVE_S = 0.9;   /* 최후의 일격: 슬로우 배율·유지(실제 ms)·충격파 길이(실제 초) */   /* 전투 시작 때 몬스터 모델을 기다리는 최대 시간 */
const ATTACK_ANIM = { 참격: "1H_Melee_Attack_Slice_Diagonal", 관통: "1H_Melee_Attack_Stab", 타격: "2H_Melee_Attack_Chop" };

function nullStage() {
  const done = () => Promise.resolve();
  return { ok: false, snapshot: () => null, glide() {}, setFloor() {}, resize() {}, orbit() {}, setPlace: done, placeToll: done, place: () => null, setUnits: done, addUnits: done, sceneEnd: done, showLibrarian: done, showLife: done, cheer: done, play: done, burnBook: done, mergeBooks: done, wrongBonk: done, emoDrop: () => 0, emoAbsorb: done, finishNow() {}, syncUnits() {}, syncEmotion() {}, setStaggered() {}, setCharging() {}, chargingIds: () => [], unitPoint: () => null, setArrows() {}, flashUnit: () => false, giftGlint: () => false, figure: () => null, timeScale: () => 1,
    ring: () => null, onFrame() {}, dispose() {}, debug: { mood: null, props: [], frames: 0 } };
}

/* 발밑 편 고리: 부드러운 가장자리의 얇은 고리 텍스처 하나를 색만 바꿔 쓴다(더하기 섞기라 바닥에서 살짝 빛남) */
let ringTex = null;
function sideRing(R) {
  if (!ringTex) { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.66, "rgba(255,255,255,0)"); g.addColorStop(0.74, "rgba(255,255,255,.35)");
    g.addColorStop(0.8, "rgba(255,255,255,1)"); g.addColorStop(0.86, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); ringTex = new THREE.CanvasTexture(c); ringTex.colorSpace = THREE.SRGBColorSpace; }
  const size = R.r / 0.8 * 2;     /* 텍스처의 가장 밝은 곳(반지름 80%)이 R.r 에 오게 */
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: ringTex, color: R.color, transparent: true, opacity: R.op,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.02; m.renderOrder = 1; m.name = "side-ring"; return m;
}

/* 발밑 번호(2026-11-23 큐 양): 체력바의 번호와 같은 숫자를 고리 앞(카메라 쪽) 바닥 위에 세운다. 늘 카메라를 보는 작은 판(Sprite)이라
   눕힌 글자처럼 찌그러지지 않는다. 고리의 자식이라 고리와 함께 숨고 반짝인다. ry = 캐릭터가 돌아선 각도(되돌려서 늘 카메라 쪽에) */
const numTex = new Map();
function numTexOf(n) {
  let t = numTex.get(n);
  if (!t) { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
    x.font = "700 46px 'Space Grotesk', 'Pretendard', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    x.lineWidth = 7; x.strokeStyle = "rgba(0,0,0,.6)"; x.strokeText(String(n), 32, 35); x.fillStyle = "#fff"; x.fillText(String(n), 32, 35);
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; numTex.set(n, t); }
  return t;
}
/* 발밑 감정 고리(2026-12-12 큐 양): 번호 대신 감정 단계. 고리를 한 단계에 필요한 충전 수만큼 조각으로 나누고,
   다음 단계까지 찬 만큼만 밝힌다(나머지는 흐린 바탕). 숫자 = 지금 감정 단계. 최고 단계면 고리 전체가 밝다.
   텍스처는 흰색(색은 재질 색), (찬 조각, 조각 수, 최고) 조합마다 하나를 공유한다 */
const emoTex = new Map();
function emoTexOf(filled, per, full) {
  const k = full ? "full" : filled + "/" + per; let t = emoTex.get(k); if (t) return t;
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), R = 51.2, gap = per > 1 ? Math.min(0.22, Math.PI * 2 / per * 0.3) : 0;
  x.lineCap = "round";
  x.strokeStyle = "rgba(255,255,255,.22)"; x.lineWidth = 5; x.beginPath(); x.arc(64, 64, R, 0, Math.PI * 2); x.stroke();   /* 흐린 바탕 고리 */
  const n = full ? per : filled, seg = Math.PI * 2 / per, a0 = Math.PI / 2;   /* 화면 앞쪽(캔버스 아래)부터 시계 방향으로 찬다 */
  x.shadowColor = "#fff"; x.shadowBlur = 8; x.strokeStyle = "#fff"; x.lineWidth = 7;
  for (let i = 0; i < n; i++) { x.beginPath(); x.arc(64, 64, R, a0 + i * seg + gap / 2, a0 + (i + 1) * seg - gap / 2); x.stroke(); }
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; emoTex.set(k, t); return t;
}
const emoState = u => { const per = Math.max(1, u.chargesPerEmotion || 2), lv = u.emotion || 0, max = u.emotionMax || 5;
  return { lv, per, full: lv >= max, filled: Math.max(0, Math.min(per, u.emotionCharge || 0)) }; };
function setEmotionRing(ringM, u) { return paintEmo(ringM, emoState(u)); }
/* 감정 고리를 그 상태 {lv, per, filled, full} 로 그린다(감정 빛 흡수 중엔 한 조각씩 직접 부름) */
function paintEmo(ringM, e) {
  const key = e.lv + ":" + (e.full ? "full" : e.filled + "/" + e.per); if (ringM.userData.emo === key) return false;
  ringM.userData.emo = key; ringM.userData.st = { ...e }; ringM.material.map = emoTexOf(e.filled, e.per, e.full); ringM.material.needsUpdate = true;
  const num = ringM.getObjectByName("ring-number"); if (num) { num.material.map = numTexOf(e.lv); num.material.needsUpdate = true; num.userData.n = e.lv; }
  return true;
}
function ringNumber(n, R, ry) {
  const t = numTexOf(n);
  const size = 0.3, d = R.r + 0.2;
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: R.color, transparent: true, depthWrite: false, toneMapped: false, fog: false }));
  /* 고리 평면 좌표: +y = 화면 안쪽(-z), +z = 위. 바닥에 닿게 판 높이의 반만큼 띄운다 */
  m.position.set(-d * Math.sin(ry), -d * Math.cos(ry), size / 2); m.scale.setScalar(size); m.renderOrder = 1; m.name = "ring-number"; m.userData.n = n; return m;
}

/* 무대(바닥·책장·책)는 거친 무광이라 Lambert 로 충분하다(Standard 보다 픽셀당 계산이 훨씬 가벼움) */
function mat(c, o) { return new THREE.MeshLambertMaterial(Object.assign({ color: c, flatShading: true }, o || {})); }
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

function softwareGL(renderer) {
  try { const g = renderer.getContext(), e = g.getExtension("WEBGL_debug_renderer_info"); return /swiftshader|llvmpipe|softpipe|software/i.test(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)); } catch (e) { return false; }
}
export async function createStage(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power", preserveDrawingBuffer: false });
  } catch (e) { console.warn("[stage] WebGL 없음 — 무대 없이 진행", e && e.message); return nullStage(); }
  let pixelRatio = Math.min(window.devicePixelRatio || 1, PIXEL_RATIO_MAX), prMin = PIXEL_RATIO_MIN;
  /* 그래픽 카드 없이 CPU 로 그리는 브라우저(SwiftShader·llvmpipe 등, 2026-12-04): 무대 세트의 질감·반사가 너무 무거워 연출이 늘어지므로 절반 해상도로.
     화면 확인용 스크린샷은 window.__stageFullRes = true 로 원래 해상도(tools/shot.mjs) */
  if (!window.__stageFullRes && softwareGL(renderer)) { pixelRatio = prMin = 0.5; }
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  /* 2026-12-03 색감: Neutral 톤매핑 — 밝은 곳이 하얗게 날아가지 않고 색조·채도는 그대로 둔다(ACES·AgX 는 색을 바꾼다) */
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(CAM.fov, CAM.baseAspect, 0.1, 80);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 1); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 1); key.position.set(-5.5, 7, 1.6); scene.add(key);   /* 왼쪽 위에서: 그림자가 오른쪽으로 보이게(정면이면 몸 뒤로 숨음) */
  /* 그림자(2026-12-04): 열쇠 빛 하나만. 무대 세트·캐릭터가 드리우고 받는다 */
  renderer.shadowMap.enabled = SHADOWS; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 30 }); key.shadow.camera.updateProjectionMatrix(); scene.add(key.target);
  const rim = new THREE.DirectionalLight(0xffffff, 0); rim.position.set(4, 3, -5); scene.add(rim);
  let world = null, flicker = [], dust = null, setUpdate = null, furnace = null, lifeSpots = null, lifeAvoid = null, life = null;   /* lifeSpots: 일상 자리(중앙 홀), life: 돌고 있는 일상(life.js) */   /* furnace: 세트가 돌려준 화로 {mouth, surge, heat}(중앙 홀만) */
  const tickers = new Set();          /* (dt, now) => void — 캐릭터·연출이 매 프레임 쓰는 것 */
  const debug = { special: { n: 0, flash: 0, live: false, ry0: 0 }, kind: null, mood: null, setUpdates: 0, props: [], frames: 0, lastTier: null, bookDrops: 0, lastPlayMs: 0, pixelRatio, slow: { n: 0, minScale: 1 }, hitlag: { n: 0, maxMs: 0 }, knock: { n: 0, max: 0, last: 0 }, kick: 0, hitClock: [], heavyHits: 0 };
  /* 연출용 빛 묶음: 늘 장면에 있고 꺼져 있다가 fx.light 로 빌려 쓴다 */
  const fxLights = Array.from({ length: FX_LIGHTS }, () => { const L = new THREE.PointLight(0xffffff, 0, 6, 2); L.userData.free = true; scene.add(L); return L; });
  const setLights = Array.from({ length: SET_LIGHTS }, () => { const L = new THREE.PointLight(0xffffff, 0, 10, 2); L.name = "setLight"; scene.add(L); return L; });
  const propLights = Array.from({ length: MAX_PROP_LIGHTS }, () => { const L = new THREE.PointLight(0xffffff, 0, 4, 2); L.name = "propLight"; scene.add(L); return L; });
  function borrowLight(color, distance, pos) {
    const L = fxLights.find(l => l.userData.free); if (!L) return null;
    L.userData.free = false; L.color.set(color); L.distance = distance; L.intensity = 0; L.position.copy(pos);
    return { get intensity() { return L.intensity; }, set intensity(v) { L.intensity = v; }, release() { L.intensity = 0; L.userData.free = true; } };
  }
  const camShake = { amp: 0 }, camKick = { x: 0, z: 0, t0: 0, hold: 0 }, orbit = createOrbit(canvas);
  const camBase = { pos: CAM.pos.clone(), look: CAM.look.clone() };   /* 화면 비율에 따라 resize 가 정한다 */
  const FOCUS0 = { dz: 3.4, dy: -0.7, ly: 0.15 };   /* 당길 때 카메라가 앞으로·아래로 가는 거리, 바라보는 높이 */
  const focus = { k: 0, target: 0, x: 0, z: 0, ...FOCUS0 }, dim = { k: 0, target: 0 }, time = { scale: 1 };
  let floorCfg = null, placeKind = null;   /* 아공간: 원래 층 설정 · 지금 열린 아공간 */
  /* 대기 중 카메라 흔들림: 전투(유닛이 있을 때)는 끈다 — 머리 위 주사위가 카메라를 따라 움직이다 막대에 부딪혀 튀지 않게 */
  let sway = 0.3, unitsReady = false;   /* unitsReady: 유닛 표(figures)가 만들어진 뒤에만 resize 가 자리를 다시 잡는다 */
  let lightBase = { hemi: 1, key: 1, rim: 0 };

  function disposeTree(o) { o.traverse(n => { if (n.geometry && !n.geometry.userData.keep) n.geometry.dispose(); if (n.material) [].concat(n.material).forEach(m => m.dispose()); }); }

  /* 지난 무대의 재질을 버리면 three 가 그 셰이더도 버려, 무대를 바꿀 때마다 10여 개를 다시 만드느라 멈칫했다(2026-12-24 최적화).
     셰이더 종류마다 재질 하나는 버리지 않고 쥐고 있는다(질감은 어차피 공유, 모양은 버림 → 늘어나는 건 셰이더 종류 수만큼) */
  const heldPrograms = new Set();
  function holdsProgram(m) { const P = renderer.properties.get(m).programs; let hold = false; if (P) for (const k of P.keys()) if (!heldPrograms.has(k)) { heldPrograms.add(k); hold = true; } return hold; }
  function disposeWorld(o) { const mats = new Set();   /* 재질 하나를 여러 면이 같이 쓰기도 한다(책) → 한 번씩만 */
    o.traverse(n => { if (n.geometry && !n.geometry.userData.keep) n.geometry.dispose(); if (n.material) [].concat(n.material).forEach(m => mats.add(m)); }); for (const m of mats) if (!holdsProgram(m)) m.dispose(); }

  function setFloor(cfg, keepPlace) {
    cfg = cfg || {};
    if (!keepPlace) { floorCfg = cfg; if (placeKind) { placeKind = null; debug.place = null; } }
    const kind = resolveKind(cfg), SET = SETS[kind], T = SET.T;
    const accent = new THREE.Color(cfg.accent || 0xd9a35a);
    if (world) { scene.remove(world); disposeWorld(world); }
    world = new THREE.Group(); world.name = "world"; scene.add(world); flicker = []; setUpdate = null;
    scene.background = new THREE.Color(T.bg); scene.fog = new THREE.Fog(T.fog[0], T.fog[1], T.fog[2]);
    hemi.color.set(T.amb[0]); hemi.groundColor.set(T.bg); hemi.intensity = T.amb[1];
    key.color.set(T.key[0]); key.intensity = T.key[1]; rim.color.set(T.rim[0]); rim.intensity = T.rim[1];
    lightBase = { hemi: T.amb[1], key: T.key[1], rim: T.rim[1] };

    /* 세트: 단·책장·벽·구조물·움직이는 것(js/stage/sets/<kind>.js) */
    const set = new THREE.Group(); set.name = "set:" + kind; world.add(set);
    const K = makeKit(T, accent, { env: makeEnv(renderer, T) }), built = SET.build(set, K) || {}; finishSet(K, set); debug.kkReady = K.kkReady; debug.kk = K.kkList.length;
    setUpdate = typeof built.update === "function" ? built.update : null;
    furnace = built.furnace || null; debug.furnace = furnace ? furnace.mouth.slice() : null;
    lifeSpots = Array.isArray(built.spots) && built.spots.length ? built.spots : null; lifeAvoid = built.avoid || null; orbit.setView(built.view);
    T.lights.forEach(([x, y, z, c, inten, dist], i) => { const L = setLights[i]; L.position.set(x, y, z); L.color.set(c); L.distance = dist; L.intensity = inten;
      flicker.push({ L, base: inten, i, still: !T.flicker }); });
    /* 소품 */
    const slots = built.propSlots || PROP_SLOTS;
    debug.props = []; let lights = 0; propLights.forEach(L => { L.intensity = 0; });
    for (const name of cfg.props || []) {
      if (debug.props.length >= slots.length) break;
      const prop = buildProp(name, accent); if (!prop) continue;
      const [x, z] = slots[debug.props.length]; prop.position.set(x, 0, z); prop.rotation.y = -x * 0.08; prop.scale.setScalar(1.25); world.add(prop);
      if (prop.userData.light && lights < MAX_PROP_LIGHTS) { const L = propLights[lights]; L.color.set(prop.userData.light.color); L.position.set(x, prop.userData.light.y * 1.25, z); flicker.push({ L, base: 0.9, i: lights + 3 }); lights++; }
      debug.props.push(name);
    }
    /* 떠다니는 먼지 */
    const R = rnd(7919), N = 90, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (R() - 0.5) * 13; pos[i * 3 + 1] = R() * 5; pos[i * 3 + 2] = R() * 5 - 4.5; }   /* 카메라 쪽(z>0.5)엔 두지 않는다: 가까운 입자는 큰 네모로 보임 */
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: T.dust, size: 0.04, transparent: true, opacity: 0.7 })); world.add(dust);
    debug.kind = kind; debug.mood = kind; debug.spark = T.spark; debug.setUpdates = setUpdate ? 1 : 0;
    warmFx();
  }

  function resize() {
    const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height; if (!w || !h) return;
    renderer.setSize(w, h, false);
    const aspect = w / h; cam.aspect = aspect;
    /* 가로(844×390)보다 좁으면 세로 카메라 쪽으로 섞는다(t=1 이 390×844). 가로 시야각도 섞어서 세로 시야를 정한다 */
    const t = THREE.MathUtils.clamp((CAM.baseAspect - aspect) / (CAM.baseAspect - CAM_TALL.aspect), 0, 1);
    const hHalfWide = Math.atan(Math.tan(THREE.MathUtils.degToRad(CAM.fov / 2)) * CAM.baseAspect);
    const hHalf = THREE.MathUtils.lerp(hHalfWide, THREE.MathUtils.degToRad(CAM_TALL.hfov / 2), t);
    cam.fov = aspect >= CAM.baseAspect ? CAM.fov : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hHalf) / aspect));
    camBase.pos.lerpVectors(CAM.pos, CAM_TALL.pos, t); camBase.look.lerpVectors(CAM.look, CAM_TALL.look, t);
    slotSpread = THREE.MathUtils.lerp(1, TALL_SPREAD, t); if (unitsReady) placeUnits();
    cam.updateProjectionMatrix(); placeCamera(performance.now());
    if (typeof placeLibrarian === "function") placeLibrarian();
  }
  /* 맞은 방향으로 화면이 한 번 툭 밀렸다 돌아온다(카메라는 반대로). hold = 히트렉 동안 밀린 채로 */
  function kickCam(dx, dz, amp, hold) { camKick.x = -dx * amp; camKick.z = -dz * amp; camKick.t0 = performance.now(); camKick.hold = hold; debug.kick = Math.max(debug.kick, amp); }
  /* 화면을 옮길 때 카메라가 제자리로 다가온다(in = 뒤에서 앞으로, out = 앞에서 뒤로). 부르기 직전 무대 사진(snapshot)이 첫 자리를 가려 준다 */
  const drift = { z: 0, t0: 0, ms: 0 };
  function glide(kind) { drift.z = kind === "out" ? -0.9 : 1.1; drift.t0 = performance.now(); drift.ms = 720; }
  function driftCam() { const p = drift.ms ? (performance.now() - drift.t0) / drift.ms : 1; if (p < 1) cam.translateZ(drift.z * Math.pow(1 - p, 3)); }
  /* 지금 무대를 한 장 찍은 2D 캔버스(못 찍으면 null) */
  function snapshot() {
    if (debug.contextLost || !canvas.width || !world) return null;
    renderOut(); const k = Math.min(1, 1000 / canvas.width), c = document.createElement("canvas"); c.width = Math.round(canvas.width * k); c.height = Math.round(canvas.height * k);
    const g = c.getContext("2d"); if (!g) return null; g.drawImage(canvas, 0, 0, c.width, c.height); return c;
  }
  function placeCamera(now) {
    const kt = performance.now() - camKick.t0, kk = kt > 900 ? 0 : kt < 25 ? kt / 25 : Math.exp(-Math.max(0, kt - Math.max(25, camKick.hold)) / KICK_MS), kx = camKick.x * kk, kz = camKick.z * kk * 0.5;
    const fk = focus.k, P = camBase.pos, L = camBase.look;
    if (fk < 1e-3 && orbit.place(cam, camBase, Math.sin(now / 4200) * sway)) { driftCam(); cam.updateMatrixWorld(); return; }
    cam.position.set(P.x + Math.sin(now / 4200) * sway * (1 - fk) + focus.x * 0.55 * fk + kx + (Math.random() - 0.5) * camShake.amp,
      P.y + focus.dy * fk + (Math.random() - 0.5) * camShake.amp, P.z - focus.dz * fk + kz);
    cam.lookAt(L.x + (focus.x - L.x) * fk + kx, L.y + focus.ly * fk, focus.z * fk + kz);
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
    if (slow.t / slow.n > SLOW_FRAME_MS) { pixelRatio = Math.max(prMin, pixelRatio - 0.25); renderer.setPixelRatio(pixelRatio); debug.pixelRatio = pixelRatio; resize(); }
    slow.t = 0; slow.n = 0;
  }
  /* ---------- 대상 화살표(2026-11-23 큐 양: 캐릭터를 가리지 않게 캐릭터 뒤로) ----------
     UI 가 화면 좌표의 2차 곡선(a·c·b)과 모양을 주면, 같은 화면 자리에 얇은 띠로 그린다. 깊이 검사 없이 배경·바닥 다음,
     캐릭터(renderOrder 2) 앞에 그려서 캐릭터가 선을 덮는다. 선은 불투명(투명 패스는 캐릭터 뒤에 그려져 앞에 나옴) — 흐린 선은 바닥색 쪽으로 섞어 낸다.
     setArrows([{a:{x,y}, c:{x,y}, b:{x,y}, color:"#rrggbb", width:px, dash:[칠함,빔]|null, alpha:0~1}]) — 매 프레임 불러도 된다 */
  let arrowSpec = [];
  const arrowRoot = new THREE.Object3D(); arrowRoot.name = "arrows"; scene.add(arrowRoot);
  const arrowMeshes = [], arrowBg = new THREE.Color(0x1c130e), av = new THREE.Vector3(), aDir = new THREE.Vector3();
  function setArrows(list) { arrowSpec = Array.isArray(list) ? list : []; }
  function screenToWorld(x, y, r, out) {   /* 화면 점 → 카메라 앞 1.0 거리의 점(깊이 검사를 안 하니 거리는 상관없음) */
    av.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1, 0.5).unproject(cam);
    aDir.copy(av).sub(cam.position).normalize(); return out.copy(cam.position).addScaledVector(aDir, 1.0);
  }
  let arrowKey = "";
  function buildArrows() {
    if (!arrowSpec.length && !arrowKey) return;
    /* 화살표도 카메라도 그대로면 다시 만들지 않는다(전투 배치 중엔 거의 늘 그대로) */
    const r = canvas.getBoundingClientRect(), key = arrowSpec.length ? JSON.stringify([arrowSpec, r.left, r.top, r.width, r.height, cam.matrixWorld.elements, cam.projectionMatrix.elements]) : "";
    if (key === arrowKey) return; arrowKey = key; let used = 0;
    if (r.width && r.height) for (const A of arrowSpec) {
      const pts = [], q = t => { const u = 1 - t; return { x: u * u * A.a.x + 2 * u * t * A.c.x + t * t * A.b.x, y: u * u * A.a.y + 2 * u * t * A.c.y + t * t * A.b.y }; };
      const approx = Math.hypot(A.c.x - A.a.x, A.c.y - A.a.y) + Math.hypot(A.b.x - A.c.x, A.b.y - A.c.y), n = Math.max(12, Math.min(160, Math.ceil(approx / 3)));
      for (let i = 0; i <= n; i++) pts.push(q(i / n));
      const w = (A.width || 2) / 2, dash = A.dash, period = dash ? dash[0] + dash[1] : 0, pos = [], tmp = new THREE.Vector3();
      let len = 0;
      for (let i = 0; i < n; i++) {
        const p0 = pts[i], p1 = pts[i + 1], sl = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1e-6, mid = len + sl / 2; len += sl;
        if (dash && (mid % period) > dash[0]) continue;
        const nx = -(p1.y - p0.y) / sl * w, ny = (p1.x - p0.x) / sl * w;
        const v = [[p0.x + nx, p0.y + ny], [p0.x - nx, p0.y - ny], [p1.x + nx, p1.y + ny], [p1.x - nx, p1.y - ny]].map(([x, y]) => screenToWorld(x, y, r, tmp).toArray());
        pos.push(...v[0], ...v[1], ...v[2], ...v[1], ...v[3], ...v[2]);
      }
      if (!pos.length) continue;
      let m = arrowMeshes[used];
      if (!m) { m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false }));
        m.renderOrder = 1; m.frustumCulled = false; arrowMeshes.push(m); arrowRoot.add(m); }
      m.geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      m.material.color.set(A.color || "#ffffff").lerp(arrowBg, 1 - (A.alpha == null ? 1 : A.alpha)); m.visible = true; used++;
    }
    for (let i = used; i < arrowMeshes.length; i++) arrowMeshes[i].visible = false;
    debug.arrows = used;
  }
  /* 캐릭터는 화살표 다음에 그린다(불투명 메시만, 투명한 그림자·고리는 원래대로) */
  /* 캐릭터는 뒤 무대보다 나중에 그리고, 열쇠 빛 그림자를 드리운다(발밑 그림자 원반·투명한 것은 제외) */
  const inFront = obj => obj.traverse(n => { if (n.isMesh && !(n.material && n.material.transparent) && !n.renderOrder) n.renderOrder = 2; if (n.isMesh && !(n.material && (n.material.transparent || n.material.isMeshBasicMaterial))) n.castShadow = true; });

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
      }` });
  const waveQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), waveMat), waveScene = new THREE.Scene(), waveCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  waveQuad.frustumCulled = false; waveScene.add(waveQuad);
  debug.finisher = { n: 0, waveFrames: 0, wave: false }; debug.waveState = waveState;   /* 화면 확인용(tools/shot.mjs finisher 가 중간에 멈춰 세움) */
  const vSize = new THREE.Vector2();
  /* 장면은 늘 그대로 화면에 그린다. 충격파 중에는 그려진 화면을 텍스처로 복사(copyFramebufferToTexture)해 일그러뜨린 판을 덮는다.
     렌더 타깃에 장면을 다시 그리면 three 가 모든 재질 셰이더를 새로 만들어 큰 멈칫이 생긴다(2026-11-26) */
  function waveTex() {
    renderer.getDrawingBufferSize(vSize);
    if (!waveFB.tex || waveFB.tex.image.width !== vSize.x || waveFB.tex.image.height !== vSize.y) {
      if (waveFB.tex) waveFB.tex.dispose(); waveFB.tex = new THREE.FramebufferTexture(vSize.x, vSize.y); waveFB.tex.colorSpace = THREE.NoColorSpace; }
    return waveFB.tex;
  }
  function renderOut() {
    renderer.render(scene, cam);
    const W = waveState.on; if (!W) return;
    if (W.t0 == null) W.t0 = performance.now();   /* 시계는 처음 그리는 프레임부터: 앞에 멈칫이 있어도 충격파를 건너뛰지 않는다 */
    const k = Math.min(1, (performance.now() - W.t0) / 1000 / W.dur);
    if (debug.finisher.firstK == null) debug.finisher.firstK = k;
    const tex = waveTex(); renderer.copyFramebufferToTexture(tex);
    const u = waveMat.uniforms; u.tDiffuse.value = tex; u.center.value.copy(W.center); u.aspect.value = vSize.x / Math.max(1, vSize.y);
    u.radius.value = 0.02 + W.max * (1 - Math.pow(1 - k, 2.2)); u.width.value = 0.05 + 0.06 * k; u.strength.value = W.str * (1 - k);
    const ac = renderer.autoClear; renderer.autoClear = false; renderer.render(waveScene, waveCam); renderer.autoClear = ac; debug.finisher.waveFrames++;
    if (k >= 1) { waveState.on = null; debug.finisher.wave = false; }
  }
  /* 최후의 일격: pos(월드)에서 충격파, 빨리 감기가 아니면 슬로우 FINISH_SLOW 배를 FINISH_HOLD_MS 동안 → 0.5배 200ms → 원래대로 */
  let slowHoldUntil = 0;
  function finisher(pos, fast) {
    debug.finisher.n++;
    const v = pos.clone().project(cam);
    debug.finisher.firstK = null; waveState.on = { t0: null, dur: fast ? 0.35 : FINISH_WAVE_S, center: new THREE.Vector2((v.x + 1) / 2, (v.y + 1) / 2), max: fast ? 0.24 : 0.38, str: fast ? 0.025 : 0.04 };
    debug.finisher.wave = true; camShake.amp = Math.max(camShake.amp, fast ? 0.1 : 0.25);
    if (fast) return;
    time.scale = FINISH_SLOW; debug.slow.minScale = Math.min(debug.slow.minScale, FINISH_SLOW); slowHoldUntil = performance.now() + FINISH_HOLD_MS;
    setTimeout(() => { time.scale = 0.5; setTimeout(() => { if (performance.now() >= slowHoldUntil) time.scale = 1; }, 200); }, FINISH_HOLD_MS);
  }

  /* 120Hz 휴대폰에서 두 배로 그리지 않게: 앞 장면에서 10ms 안이면 건너뛴다(120Hz→60, 60·90Hz 는 그대로). 배터리·발열 */
  const MIN_FRAME_MS = 10;
  function frame(now) {
    raf = 0;
    const rawMs = now - last;
    if (rawMs < MIN_FRAME_MS) { if (!document.hidden && !debug.contextLost) raf = requestAnimationFrame(frame); return; }
    const dt = Math.min(0.05, rawMs / 1000); last = now;
    adaptResolution(rawMs);
    for (const f of tickers) f(dt, now);
    if (!focus.hold) focus.k += (focus.target - focus.k) * Math.min(1, dt * 9); debug.focusK = focus.k;   /* hold: 컷신이 focus.k 를 직접 몬다 */ dim.k += (dim.target - dim.k) * Math.min(1, dt * 9);
    const lit = 1 - dim.k * 0.85;
    hemi.intensity = lightBase.hemi * lit; key.intensity = lightBase.key * (1 - dim.k * 0.6); rim.intensity = lightBase.rim * lit;
    const fh = furnace ? 1 + 1.2 * furnace.heat : 1;
    for (const { L, base, i, still } of flicker) L.intensity = (still ? base : base + Math.sin(now / 170 + i * 2) * 0.12 + Math.sin(now / 53 + i) * 0.05) * lit * (i === 0 ? fh : 1);
    if (setUpdate) setUpdate(now, dt);
    if (dust) { dust.rotation.y = Math.sin(now / 20000) * 0.15;   /* 크게 돌면 뒤쪽 입자가 카메라 앞으로 온다 */ dust.position.y = Math.sin(now / 3000) * 0.1; }
    camShake.amp *= 0.86; orbit.update(dt);
    placeCamera(now); buildArrows();
    renderOut(); debug.frames++;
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

  /* ---------- 유닛 ---------- */
  const figures = new Map();   /* id → {F, home:Vector3, side} */
  unitsReady = true;
  let unitsRoot = null, unitsSeq = 0;
  /* 있던 유닛을 다 치우고(자원 정리) 빈 묶음을 새로 만든다 */
  function resetUnits() {
    if (life) { life.dispose(); life = null; debug.life = null; }
    if (unitsRoot) { scene.remove(unitsRoot); for (const f of figures.values()) disposeFigure(f); }
    emo.clear(); emoHeld.clear(); emoPulse.clear();
    clearRoses(); figures.clear(); unitsRoot = new THREE.Group(); unitsRoot.name = "units"; scene.add(unitsRoot);
  }
  async function setUnits(units, guest) {
    const my = ++unitsSeq; await loadCharacters(); if (my !== unitsSeq) return;   /* 그새 다른 setUnits/showLibrarian 이 불렸으면 그쪽이 이김 */
    /* 이 전투에 나오는 몬스터 모델만 받는다(못 받으면 그 적은 사람 모델로) */
    const monIds = (units || []).filter(u => u.side === "enemy").map(u => lookOf(u, guest).monster).filter(Boolean);
    /* 느린 회선·멈춘 요청에도 전투가 기다리지 않게 MON_WAIT_MS 까지만 기다린다. 그때 못 받은 적은 사람 모델(받기는 뒤에서 계속 → 다음 전투엔 몬스터) */
    if (monIds.length) { await Promise.race([loadMonsters(monIds), new Promise(r => setTimeout(r, MON_WAIT_MS))]); if (my !== unitsSeq) return; }
    resetUnits(); guestNow = guest || null; debug.librarian = null; sway = (units || []).length ? 0 : 0.3; focus.target = 0; focus.k = 0;
    for (const side of ["ally", "enemy"]) {
      /* 우두머리를 가운데 줄(첫 자리)에 */
      const list = units.filter(u => u.side === side).sort((a, b) => (b.leader ? 1 : 0) - (a.leader ? 1 : 0));
      const slots = SLOTS[Math.min(3, list.length)] || SLOTS[3];
      list.forEach((u, i) => stand(u, guest, slots[i] || [2.6 + i * 0.3, 0], i + 1));
    }
    preloadCover(coverUrl(), t => renderer.initTexture(t));   /* 이 전투 책 표지를 미리(셰이더 데우기는 빛 구성이 바뀌는 setFloor 에서) */
    loadHitFx();   /* 타격·방어·회피 이펙트 모델(hit-fx.glb 69KB) */
    if ((units || []).some(u => u.side === "ally")) loadLegendModels();   /* 전설 책장 장치 모델(봉인 36KB·밤 22KB): 사서가 있는 전투면 미리 */
  }
  /* 유닛 하나를 자리에 세운다(slot = 가운데에서의 거리·앞뒤, no = 바닥 번호) */
  function stand(u, guest, slot, no) {
    const side = u.side, [ax, z] = slot, x = side === "ally" ? -ax : ax;
    const look = lookOf(u, guest), F = makeFigure(look);
    F.obj.scale.setScalar(look.scale);                    /* 뒷줄을 따로 줄이지 않는다(원근으로 충분) */
    F.obj.position.set(x * slotSpread, 0, z); F.obj.rotation.y = side === "ally" ? FACE : -FACE;
    F.act("Idle"); unitsRoot.add(F.obj); inFront(F.obj);
    const R = side === "ally" ? RING.ally : u.leader ? RING.leader : RING.enemy, ringM = sideRing(R);
    ringM.add(ringNumber(u.emotion || 0, R, F.obj.rotation.y)); setEmotionRing(ringM, u);   /* 숫자·고리 = 감정 단계·다음 단계까지 찬 조각(2026-12-12, 전엔 선 순서) */
    F.obj.add(ringM);
    F.look = look; figures.set(u.id, { F, home: F.obj.position.clone(), homeRy: F.obj.rotation.y, slot: [x, z], side, unit: u, look, dead: u.hp <= 0, ring: ringM, ringR: R.r, ringOp: R.op, no });
    if (u.hp <= 0) { F.obj.visible = false; ringM.visible = false; }
    if (look.aura) attachAura(figures.get(u.id));
    return figures.get(u.id);
  }
  /* 전투 도중 나타난 적(분신·소환, gimmick.js mbSpawn): 부모 몸에서 갈라져 나와 빈자리로 미끄러져 선다. 쓰러진 적이 비운 자리를 먼저, 없으면 EXTRA_SLOTS.
     o.fast 빠르게 · o.skip 연출 없이. 문제·규칙은 모름 */
  const EXTRA_SLOTS = [[4.75, 0.2], [0.95, -0.35], [5.4, -0.9]], SPAWN_MS = 620;
  async function addUnits(units, o = {}) {
    const list = (units || []).filter(u => u.hp > 0 && !figures.has(u.id)); if (!list.length) return 0;
    const my = unitsSeq, mons = list.map(u => lookOf(u, guestNow).monster).filter(Boolean);
    if (mons.length) { await Promise.race([loadMonsters(mons), new Promise(r => setTimeout(r, MON_WAIT_MS))]); if (my !== unitsSeq) return 0; }
    const runs = list.map((u, n) => { const mine = [...figures.values()].filter(f => f.side === u.side && f.slot), used = new Set(mine.filter(f => !f.dead).map(f => f.slot.join())), all = [...mine.filter(f => f.dead).map(f => f.slot.map(Math.abs)), ...EXTRA_SLOTS];
      const sign = u.side === "ally" ? -1 : 1, free = all.find(s => !used.has([sign * s[0], s[1]].join()) && !used.has([sign * s[0], -s[1]].join())) || EXTRA_SLOTS[n % 3];
      const real = (mine.find(f => f.dead && Math.abs(f.slot[0]) === free[0] && Math.abs(f.slot[1]) === free[1]) || {}).slot, slot = real ? [Math.abs(real[0]), real[1]] : free;
      const f = stand(u, guestNow, slot, mine.length + 1), p = figures.get(u.parentId), from = p ? p.F.obj.position.clone() : f.home.clone(), S = f.F.obj.scale.x, obj = f.F.obj;
      debug.spawned = (debug.spawned || 0) + 1; if (o.skip) return null;
      const pal = f.look.palette, col = new THREE.Color(pal.light).getHex(), k0 = SPAWN_MS / (o.fast ? 2.5 : 1), delay = n * (o.fast ? 40 : 130);
      obj.position.copy(from); obj.scale.setScalar(S * 0.05); if (f.ring) f.ring.visible = false;
      flash(fx, from.clone().setY(0.9), col, 1); burst(fx, from.clone().setY(0.9), col, 10, 1);
      return new Promise(res => { const t0 = performance.now() + delay; const tick = () => { if (my !== unitsSeq || !figures.has(u.id)) { tickers.delete(tick); return res(); }
        const k = Math.max(0, Math.min(1, (performance.now() - t0) / k0)), e = 1 - Math.pow(1 - k, 3); obj.position.lerpVectors(from, f.home, e); obj.position.y = Math.sin(Math.PI * k) * 0.55; obj.scale.setScalar(S * (0.05 + 0.95 * Math.min(1, e * 1.06)));
        if (k >= 1) { obj.position.copy(f.home); obj.scale.setScalar(S); if (f.ring) f.ring.visible = true; tickers.delete(tick); ring(fx, f.home.clone().setY(0.05), col, 1.2); res(); } }; tickers.add(tick); }); });
    await Promise.all(runs); return list.length;
  }
  /* 화면 비율이 바뀌면 전투 유닛 자리를 다시 잡는다(제자리에 서 있는 유닛만 옮김) */
  function placeUnits() {
    for (const f of figures.values()) { if (!f.slot) continue; const atHome = f.F.obj.position.distanceTo(f.home) < 0.05;
      f.home.set(f.slot[0] * slotSpread, 0, f.slot[1]); if (atHome) f.F.obj.position.copy(f.home); }
  }
  /* 도서관: 사서 한 명만, 정면에서 조금 비스듬히. 장서복(복장)을 바꾼 뒤 다시 부르면 새로 입힌다.
     목록 패널을 피한다: 가로(aspect ≥ 1)는 패널이 오른쪽 64% → 화면 왼쪽 1/3 가운데쯤, 세로는 패널이 아래 54% → 가운데 위쪽 */
  const LIB_POSE = { wideX: -2.6, tallX: 0, z: 0.4, ry: 0.35 };
  function placeLibrarian() {
    if (!debug.librarian || life) return; const f = figures.get("lib:" + debug.librarian); if (!f) return;
    const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height, x = w / h >= 1 ? LIB_POSE.wideX : LIB_POSE.tallX;
    f.F.obj.position.set(x, 0, LIB_POSE.z); f.home.copy(f.F.obj.position);
  }
  async function showLibrarian(libId) {
    const my = ++unitsSeq; await loadCharacters(); if (my !== unitsSeq) return;
    resetUnits(); guestNow = null; debug.librarian = libId || "kyu"; sway = 0.3;
    const u = { id: "lib:" + debug.librarian, side: "ally", libId: debug.librarian, hp: 1 };
    const look = lookOf(u, null), F = makeFigure(look);
    F.obj.scale.setScalar(look.scale); F.obj.position.set(LIB_POSE.tallX, 0, LIB_POSE.z); F.obj.rotation.y = LIB_POSE.ry;
    F.act("Idle"); unitsRoot.add(F.obj); inFront(F.obj);
    const ringM = sideRing(RING.ally); ringM.visible = false; F.obj.add(ringM);   /* 편 고리는 전투에서만 */
    F.look = look; figures.set(u.id, { F, home: F.obj.position.clone(), homeRy: F.obj.rotation.y, side: "ally", unit: u, look, dead: false, ring: ringM, ringR: RING.ally.r });
    if (look.aura) attachAura(figures.get(u.id));
    placeLibrarian();
  }
  /* 중앙 홀 일상(2026-12-10): 가진 사서 전원이 홀 자리(세트 spots)에서 지내고 오간다(life.js). 자리가 없는 무대면 첫 사서 한 명만.
     자리보다 사서가 많으면 자리 수 − 1 명까지(한 자리는 비워 둬야 오갈 수 있음) */
  async function showLife(ids, o = {}) {   /* o.first: 첫 이동까지 초 범위(테스트용) */
    ids = (ids || []).filter(Boolean); if (!ids.length) ids = ["kyu"];
    if (!lifeSpots) return showLibrarian(ids[0]);
    const my = ++unitsSeq; await loadCharacters(); if (my !== unitsSeq) return;
    resetUnits(); guestNow = null; debug.librarian = ids[0]; sway = 0.3;
    const figs = ids.slice(0, lifeSpots.length - 1).map(id => {
      const u = { id: "lib:" + id, side: "ally", libId: id, hp: 1 }, look = lookOf(u, null), F = makeFigure(look);
      F.obj.scale.setScalar(look.scale); F.act("Idle"); unitsRoot.add(F.obj); inFront(F.obj);
      const ringM = sideRing(RING.ally); ringM.visible = false; F.obj.add(ringM); F.look = look;
      const f = { F, home: F.obj.position.clone(), homeRy: 0, side: "ally", unit: u, look, dead: false, ring: ringM, ringR: RING.ally.r };
      figures.set(u.id, f); if (look.aura) attachAura(f);
      return { F, id };
    });
    life = createLife({ figs, spots: lifeSpots, avoid: lifeAvoid, ...(o.first ? { first: o.first } : {}) }); debug.life = life.info; debug.lifeN = figs.length;
  }
  tickers.add(dt => { if (life) life.update(dt * time.scale); });
  /* 히트렉: freezeUntil 까지 캐릭터 동작 0배(슬로우 배율 time.scale 과 따로 둔다), 맞은 쪽은 제자리에서 좌우로 떨리다가
     멈춤이 풀리는 순간 때린 방향으로 밀려난다(knock = {x, z} 옮길 만큼, ms). 새 한 방이 오면 지금 자리에서 이어진다. endJolts = 전부 끝자리로 */
  let freezeUntil = 0; const jolts = new Map();
  const animScale = () => performance.now() < freezeUntil ? 0 : time.scale;
  function hitlag(f, ms, dir, knock) {
    if (!f || ms <= 0) return; freezeUntil = Math.max(freezeUntil, performance.now() + ms); debug.hitlag.n++; debug.hitlag.maxMs = Math.max(debug.hitlag.maxMs, ms);
    const prev = jolts.get(f); if (prev) prev.stop();
    const o = f.F.obj, x0 = o.position.x, z0 = o.position.z, kx = knock ? knock.x : 0, kz = knock ? knock.z : 0, kms = knock ? knock.ms : 0;
    const t0 = performance.now(), amp = ms >= HITLAG_HEAVY_MS ? 0.06 : 0.035; let bx = x0;
    const off = () => { tickers.delete(tick); if (jolts.get(f) === j) jolts.delete(f); };
    const tick = () => { const t = performance.now() - t0, k = t / ms;
      if (k < 1) { o.position.x = x0 + Math.sign(dir || 1) * amp * (1 - k) * (Math.floor(k * 8) % 2 ? -0.6 : 1); return; }
      const q = kms ? Math.min(1, (t - ms) / kms) : 1, e = 1 - Math.pow(1 - q, 4); bx = x0 + kx * e; o.position.x = bx; o.position.z = z0 + kz * e; if (q >= 1) off(); };
    const j = { stop: () => { o.position.x = bx; off(); }, end: () => { o.position.x = x0 + kx; o.position.z = z0 + kz; off(); } };
    tickers.add(tick); jolts.set(f, j);
  }
  const endJolts = () => { for (const j of [...jolts.values()]) j.end(); };
  /* 한 방의 밀려남: 때린 쪽 → 맞은 쪽 방향, 세기 pow(0~1). 제자리보다 KNOCK_ROOM 넘게 바깥으로는 안 나간다(여러 번 맞아도 화면 안) */
  function knockOf(f, from, pow, fast) {
    const p = f.F.obj.position, d = new THREE.Vector3(p.x - from.x, 0, p.z - from.z); if (d.lengthSq() < 1e-4) d.set(Math.sign(f.home.x) || 1, 0, 0); d.normalize();
    const amt = (KNOCK_MIN + (KNOCK_MAX - KNOCK_MIN) * pow) * (fast ? 0.7 : 1), lim = Math.max(Math.abs(f.home.x) + KNOCK_ROOM, Math.abs(p.x)), x = THREE.MathUtils.clamp(p.x + d.x * amt, -lim, lim) - p.x;
    debug.knock.n++; debug.knock.last = amt; debug.knock.max = Math.max(debug.knock.max, amt);
    return { x, z: d.z * amt, dx: d.x, dz: d.z, ms: fast ? KNOCK_FAST_MS : KNOCK_MS };
  }
  /* 서 있는 사서가 Cheer 한 번 하고 Idle 로. 그새 사서가 치워져도 3초 안에 끝난다 */
  function cheer() {
    const list = [...figures.values()].filter(f => f.side === "ally" && !f.dead);
    const capped = pr => Promise.race([pr, new Promise(r => setTimeout(r, 3000))]);
    return Promise.all(list.map(f => capped(f.F.act("Cheer", { once: true })).then(() => { if (figures.get(f.unit.id) === f && f.F.current === "Cheer") f.F.act("Idle", { fadeMs: 200 }); })));
  }
  /* f.frozenUntil: 그 유닛만 동작 정지(전설 봉인 등), 히트렉과 따로 */
  tickers.add(dt => { const k = animScale(), t = performance.now(); for (const f of figures.values()) f.F.update(t < (f.frozenUntil || 0) ? 0 : dt * k); });
  /* 전설(L) 장서복을 입은 사서: 발밑에서 숨 쉬는 금빛 고리 + 몸을 감고 오르는 금 조각 (2026-12-02) */
  function attachAura(f) {
    const F = f.F, h = F.height || 1.8, g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: LEGEND_GOLD, transparent: true, opacity: 0.85, depthWrite: false });
    const disc = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.62, 32), new THREE.MeshBasicMaterial({ color: LEGEND_GOLD, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.025; g.add(disc);
    const sparkGeo = new THREE.TetrahedronGeometry(0.045, 0), sparks = [];
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(sparkGeo, mat); g.add(m); sparks.push({ m, a: i / 14 * Math.PI * 2, y: (i % 7) / 7, sp: 0.8 + (i % 3) * 0.25 }); }
    g.traverse(n => { if (n.isMesh) n.userData.own = true; });
    F.obj.add(g); f.aura = g;
    let t = 0;
    const tick = dt => { t += dt; disc.material.opacity = 0.3 + Math.sin(t * 2.4) * 0.12; disc.scale.setScalar(1 + Math.sin(t * 2.4) * 0.05);
      for (const s of sparks) { const a = s.a + t * s.sp, yy = ((s.y + t * 0.18 * s.sp) % 1); s.m.position.set(Math.cos(a) * 0.55, 0.1 + yy * h, Math.sin(a) * 0.55); s.m.rotation.set(t * 3, t * 2, 0); s.m.visible = !f.dead; }
      g.visible = F.obj.visible; };
    tickers.add(tick); f.auraOff = () => tickers.delete(tick);
    debug.auras = (debug.auras || 0) + 1;
  }
  function disposeFigure(f) {
    if (f.auraOff) f.auraOff(); if (f.chargeOff) f.chargeOff();
    if (f.starsOff) f.starsOff(); if (f.F.dispose) f.F.dispose();
    f.F.obj.traverse(n => { if (n.userData.own) { if (n.geometry) n.geometry.dispose(); [].concat(n.material || []).forEach(m => m && m.dispose()); } else if (n.userData.ownMat && n.material) n.material.dispose(); });
    if (f.ring) f.ring.traverse(n => { if (n.isMesh) n.geometry && n.geometry.dispose(); if ((n.isMesh || n.isSprite) && n.material) n.material.dispose(); });   /* 번호 판도(Sprite 지오메트리·숫자 텍스처는 공유라 남김) */
  }
  /* 연출 없이 지나간 교환(길게 눌러 건너뛰기)까지 포함해, 규칙 상태에 무대를 맞춘다: 쓰러짐(조각·책 한 번)·흐트러짐 */
  function syncUnits(units) {
    for (const u of units || []) { const f = figures.get(u.id); if (!f) continue;
      if (u.hp <= 0 && !f.dead) { f.dead = true; if (f.ring) f.ring.visible = false; const pos = f.F.obj.position.clone();
        const pal = f.look ? [f.look.palette.accent, f.look.palette.cloth, f.look.palette.light] : [0x6e2c38];
        fragments(fx, pos, pal.map(c => new THREE.Color(c).getHex()), 14); f.F.obj.visible = false;
        if (f.side === "enemy") { dropBook(fx, pos, coverUrl(), new THREE.Color(debug.spark || 0xffd28a).getHex(), 700); debug.bookDrops++; } }
      setStaggered(u.id, u.hp > 0 && !!u.staggered); ringSync(f, u); }
  }
  /* 바닥에 감정 빛이 남은 캐릭터는 흡수 때까지 고리를 그대로 두고 마지막 상태만 기억한다 */
  function ringSync(f, u) { if (!f.ring || f.ring.userData.emo == null) return; if (emoHeld.has(u.id)) { f.emoLatest = u; return; } setEmotionRing(f.ring, u); }
  /* 감정 고리만 규칙 상태에 맞춤(답을 낼 때마다 UI 가 부름, 바뀐 것만 다시 그림) */
  function syncEmotion(units) { for (const u of units || []) { const f = figures.get(u.id); if (f) ringSync(f, u); } }

  /* ---------- 이펙트 묶음 ---------- */
  const fxRoot = new THREE.Group(); scene.add(fxRoot);
  const live = new Set();
  const fx = debug.fxApi = { light: borrowLight, add(obj, ms, step, cleanup) { fxRoot.add(obj); const e = { obj, ms, step, cleanup, el: 0 }; live.add(e); step(0, 0, 0); return e; },
    /* 수명 전에 바로 치움(시간을 스스로 재는 연출용, ms=Infinity 로 붙인 것) */
    kill(e) { if (!live.delete(e)) return; fxRoot.remove(e.obj); e.cleanup && e.cleanup(); } };
  tickers.add(dt => { for (const e of live) { e.el += dt * 1000; const k = Math.min(1, e.el / e.ms); e.step(k, dt, e.el);
    if (k >= 1) { live.delete(e); fxRoot.remove(e.obj); e.cleanup && e.cleanup(); } } });

  /* ---------- 감정 빛(2026-12-16 큐 양, js/stage/emolight.js) ----------
     떨어진 빛이 남은 동안 그 캐릭터 고리는 막 시작 때 모습(emoHeld)으로 멈춰 있고, 빛이 하나 들어올 때마다 한 조각씩 차며 톡 부푼다.
     마지막 빛이 들어오면 규칙 상태(f.emoLatest) 그대로 맞춘다 */
  const emoHeld = new Map(), emoPulse = new Map();
  const emo = createEmoLights(scene, {
    owner: id => { const f = figures.get(id); return f ? { pos: f.F.obj.position, alive: !f.dead && f.F.obj.visible } : null; },
    onArrive(id, n) {
      const f = figures.get(id), st = emoHeld.get(id); if (!f || !f.ring || !st) return;
      const fin = emoState(f.emoLatest || f.unit || {});
      for (let i = 0; i < n && !st.full; i++) {
        st.filled++;
        if (st.filled >= st.per) { if (st.lv < fin.lv) { st.lv++; st.filled = 0; if (st.lv === fin.lv) st.per = fin.per; st.full = fin.full && st.lv === fin.lv; } else st.filled = st.per; }
      }
      paintEmo(f.ring, st); emoPulse.set(id, 0); debug.emoArrived = (debug.emoArrived || 0) + 1;
      if (!emo.count(id)) emoRelease(id);
    } });
  function emoRelease(id) { const f = figures.get(id); emoHeld.delete(id); if (f && f.ring) setEmotionRing(f.ring, f.emoLatest || f.unit || {}); if (f) f.emoLatest = null; }
  tickers.add(dt => { emo.tick(dt);
    for (const [id, el] of emoPulse) { const f = figures.get(id), t = el + dt * 1000, k = t / 260; emoPulse.set(id, t);
      if (!f || !f.ring || flashes.has(id)) { emoPulse.delete(id); continue; }
      if (k >= 1) { f.ring.scale.setScalar(1); f.ring.material.opacity = f.ringOp; emoPulse.delete(id); continue; }
      const p = (1 - k) * (1 - k); f.ring.scale.setScalar(1 + 0.2 * p); f.ring.material.opacity = f.ringOp + (1 - f.ringOp) * p; } });
  function emoDrop(id, pos, neg, o = {}) {
    const f = figures.get(id); if (!f || f.dead || !f.ring || !(pos > 0 || neg > 0)) return 0;
    if (!emoHeld.has(id)) emoHeld.set(id, { ...(f.ring.userData.st || emoState(f.unit || {})) });
    const n = emo.drop(id, pos | 0, neg | 0, o); debug.emoDropped = (debug.emoDropped || 0) + n; return n;
  }
  async function emoAbsorb(o = {}) { try { await emo.absorb(o); } finally { for (const id of [...emoHeld.keys()]) if (!emo.count(id)) emoRelease(id); } }
  debug.emo = () => ({ orbs: emo.count(), held: [...emoHeld.keys()], busy: emo.busy() });

  /* ---------- 교환 연출 ---------- */
  let current = null;                                   /* 진행 중인 play 의 토큰 */
  let guestNow = null;
  const sleep = (tok, ms) => new Promise(res => { if (tok.abort || ms <= 0) return res(); const t = setTimeout(done, ms); tok.waits.add(done); function done() { clearTimeout(t); tok.waits.delete(done); res(); } });
  /* 프레임마다 fn(k), 끝은 프레임이 아니라 시계로 정한다 — 느린 기기에서도 연출(특히 빨리 감기)이 제시간에 끝난다 */
  const tween = (tok, ms, fn) => new Promise(res => { if (tok.abort || ms <= 0) { fn(1); return res(); } const t0 = performance.now(); let done = false;
    const end = () => { if (done) return; done = true; clearTimeout(timer); off(); tok.waits.delete(end); fn(1); res(); };
    const off = S.onFrame(() => { const k = Math.min(1, (performance.now() - t0) / ms); if (k >= 1 || tok.abort) return end(); fn(k); });
    const timer = setTimeout(end, ms); tok.waits.add(end); });
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const cardTier = card => { if (!card) return "N"; const P = (window.Game && Game.data.PAGE_BY[card]); if (P) return P.rarity || "N";
    const ci = window.Game && Game.battle.cardInfo(card); return ci && ci.big ? "SR" : "N"; };
  const tierOf = ev => [ev.a && ev.a.card, ev.b && ev.b.card].map(cardTier).reduce((m, t) => tierRank(t) > tierRank(m) ? t : m, "N");
  const dieType = (st, which) => { const d = st && st[which + "Die"]; return d && d.type; };
  function attackClip(f, type) { if (type === "방어") return "Block"; if (type === "회피") return "Dodge_Backward";
    return (f.look && (f.look.magic || MAGIC_MODELS.has(f.look.model))) ? "Spellcast_Shoot" : (ATTACK_ANIM[type] || "1H_Melee_Attack_Slice_Diagonal"); }
  const coverUrl = () => { try { const src = window.Game && guestNow && Game.data.bookCoverSrc(guestNow); return src ? new URL("../../" + src, import.meta.url).href : null; } catch (e) { return null; } };
  const homeOf = f => f.home.clone();

  /* 전용 책장 모션(moves.js): 건너뛰기(tok.abort)면 tween 이 바로 끝 상태로 → 몸은 원래 방향 */
  function specialMove(tok, f, card, fast) {
    const sp = debug.special; sp.n++; sp.live = true; sp.ry0 = f.F.obj.rotation.y; sp.card = card;
    const ctx = { speed: fast ? 2.2 : 1, tween: (ms, fn) => tween(tok, ms, fn),
      flash: p => { sp.flash++; flash(fx, p, 0xffffff, 2.2); burst(fx, p, 0xdff6ff, 16, 1.4); camShake.amp = Math.max(camShake.amp, fast ? 0.05 : 0.12); } };
    const pr = SPECIAL_MOVES[card](f.F, ctx).catch(e => console.warn(e)).finally(() => { sp.live = false; });
    tok.moves = (tok.moves || []).concat(pr); return pr;
  }
  /* 사서 전투 몸동작(moves.js libMove): 그 단계 주사위 종류의 동작 여러 개 중 하나(pickMove). 사서가 아니거나 주사위가 없으면 false(손님은 attackClip 그대로)
     lead = 그 단계 맞는 순간까지 남은 ms. o = {big: 마무리 한 방, slow: 앞 단계 슬로우 초, next: 다음 단계}. 공격이 이어지면 두 동작이 한 벌(pickCombo, 지거나 비기면 끊김). 전용 책장 모션(막기)이 나올 단계는 건드리지 않는다 */
  function libStep(tok, f, which, st, lead, card, fast, o = {}) {
    if (!f || f.dead || !f.F.body || !st) return false;
    const kind = dieType(st, which); if (!LIB_KIND.test(kind || "")) return false;
    const res = st[which + "Result"]; if (res === "block" && SPECIAL_MOVES[card]) return true;
    const side = Math.sign(Math.sin(f.F.obj.rotation.y)) || 1, look = f.look || {};
    const hand = HAND_ATTACK[look.hand] || "slash", ok = res !== "lose" && res !== "draw", nk = o.next && dieType(o.next, which);
    const link = f.combo; f.combo = null;   /* 앞 단계에서 정해 둔 이어지는 동작 */
    const pair = ok && OFFENSE.test(kind) && OFFENSE.test(nk || "") ? pickCombo(f.F, kind, nk, { hand, mid: !!link }) : null; if (pair) f.combo = pair.next;
    const move = link || (pair ? pair.first : pickMove(f.F, kind, { hand, libId: look.libId, big: !!o.big && ok })); f.libMove = move; if (link) f.F._libBag.last = link;
    (debug.libMoves = debug.libMoves || []).push(kind); (debug.libMoveIds = debug.libMoveIds || []).push(move.id);
    const pr = libMove(f.F, kind, { tween: (ms, fn) => tween(tok, ms, fn), lead, speed: fast ? 2.2 : 1, move, result: res, side, slow: o.slow }).catch(e => console.warn(e));
    tok.moves = (tok.moves || []).concat(pr); return true;
  }
  /* 마무리 한 방: 주사위 둘 이상인 교환의 마지막 단계에서 이김, 또는 그 단계로 상대가 쓰러짐 → 큰 동작 */
  function bigStep(ev, i, which) {
    const L = ev.steps || [], st = L[i]; if (!st || i !== L.length - 1 || !st.dmg || st[which + "Result"] === "lose") return false;
    return st.dmg.unit !== (ev[which] && ev[which].unit) && (L.length > 1 || ((ev.result && ev.result.dead) || []).includes(st.dmg.unit));
  }
  /* 건너뛰기로 끊긴 교환 정리: 자리는 그대로 둔다(막이 끝날 때 sceneEnd 가 되돌림) */
  function settle(tok) {
    for (const [id, f] of figures) { if (f.dead) continue; f.F.act("Idle", { fadeMs: 80 }); }
    dim.target = 0; time.scale = 1;
  }
  const away = f => f.F.obj.position.distanceTo(f.home) > 0.05;
  const faceTo = (f, p) => { const o = f.F.obj.position; f.F.obj.rotation.y = Math.atan2(p.x - o.x, p.z - o.z); };
  /* 합 치러 나간 유닛이 설 자리: 상대 옆(자기 편 쪽으로 1.25). 다른 유닛이 이미 서 있으면 앞뒤로 비켜 선다 */
  function meetSpot(anchor, mover) {
    const ap = anchor.F.obj.position, dir = mover.side === "ally" ? -1 : 1;    /* 사서는 상대 왼쪽, 적은 오른쪽에 선다(편이 섞이지 않게) */
    const base = new THREE.Vector3(ap.x + dir * 1.25, 0, ap.z);
    for (const dz of [0, -1.05, 1.05, -1.9, 1.9]) { const c = base.clone().setZ(THREE.MathUtils.clamp(ap.z + dz, -2.0, 2.0));
      if (![...figures.values()].some(o => o !== mover && o !== anchor && !o.dead && o.F.obj.position.distanceTo(c) < 1.05)) return c; }
    return base;
  }

  async function killUnit(tok, id, isFinal) {
    const f = figures.get(id); if (!f || f.dead) return; f.dead = true;
    const fast = tok.fast; f.ring.visible = false;
    f.F.act("Death_A", { once: true, speed: fast ? 2.4 : 1.4 });
    await sleep(tok, fast ? 220 : 520);
    const pos = f.F.obj.position.clone();
    const pal = f.look ? [f.look.palette.accent, f.look.palette.cloth, f.look.palette.light] : [0x6e2c38];
    fragments(fx, pos, pal.map(c => new THREE.Color(c).getHex()));
    f.F.obj.visible = false;
    if (f.side === "enemy") { dropBook(fx, pos, coverUrl(), new THREE.Color(debug.spark || 0xffd28a).getHex(), isFinal ? 1760 : 1100); debug.bookDrops++; }
    await sleep(tok, fast ? 150 : (isFinal ? 1100 : 600));
  }

  /* 종류별 로우폴리 타격 이펙트(fx.js typeFx): 맞은 쪽 몸에 이긴 주사위 종류(참격·관통·타격), 막거나 흘린 쪽엔 방어·회피. 비김엔 없음 */
  debug.typeFx = []; debug.typeFxLive = 0;
  /* 첫 타격·첫 쓰러짐·최후의 일격 때 셰이더를 만드느라 멈칫하지 않게, 쓰일 재질을 보이지 않는 곳에 한 번 붙여 미리 컴파일한다.
     셰이더는 안개·빛 구성(층마다 등불·소품 빛 수가 다름)에 따라 달라지므로 setFloor 끝에 부른다 */
  let dummyCover = null, warmKeep = null;
  function warmFx() {
    try {
      /* compile() 만으로는 실제 그릴 때와 셰이더 키가 어긋나는 재질이 있어(투명 여부 등), 카메라 앞에 두고 색을 쓰지 않게(colorWrite=false) 한 프레임 실제로 그린다 */
      const warm = new THREE.Group(), fake = { add: obj => warm.add(obj) }, far = new THREE.Vector3(0, 0, 0); fxRoot.add(warm);
      warm.position.copy(cam.position).add(cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(3));
      for (const k of ["참격", "관통", "타격", "방어", "회피"]) typeFx(fake, k, far);
      warmHitFx(fake);   /* Blender 타격 이펙트 셰이더(fxSweep): 모델을 받기 전이어도 미리 */
      if (!dummyCover) { const c = document.createElement("canvas"); c.width = c.height = 1; dummyCover = c.toDataURL(); }
      sealRig(fake, { obj: new THREE.Object3D(), height: 1.6 }).group.traverse(n => { n.visible = true; });   /* 전설 봉인 디졸브 재질 */
      nightRig(fake, { obj: new THREE.Object3D(), height: 1.6 }).group.traverse(n => { n.visible = true; });   /* 「밤에 들어 올린 것」 달·손·보석·밤 웅덩이 */
      burst(fake, far, 0xffffff, 2); flash(fake, far, 0xffffff); ring(fake, far, 0xffffff); fragments(fake, far, [0xffffff], 2); dropBook(fake, far, dummyCover, 0xffffff); bonkBook(fake, far); giftMotes(fake, null); emo.warm(warm);   /* 감정 빛 방울·물결 */
      if (furnace) { const B = furnaceCut(fake, cam, { cover: dummyCover, n: 1 }); B.set(0.45); B.group.traverse(n => { n.visible = true; }); }   /* 화로 소각 컷신 */
      warm.add(new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), new THREE.MeshBasicMaterial({ map: chargeTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })));   /* 큰 일격 경고 기운 */
      warm.traverse(n => { if (n.material) [].concat(n.material).forEach(m => { m.colorWrite = false; m.depthWrite = false; }); if (n.isMesh) n.frustumCulled = false; });
      renderer.compile(scene, cam); renderer.render(scene, cam);
      waveMat.uniforms.tDiffuse.value = waveTex(); waveMat.colorWrite = false; const ac = renderer.autoClear; renderer.autoClear = false; renderer.render(waveScene, waveCam); renderer.autoClear = ac; waveMat.colorWrite = true;
      /* 재질을 지우면 three 가 그 셰이더도 버려 실제로 쓸 때 다시 만든다 → 마지막 데움 묶음 하나는 지우지 않고 쥐고 있는다(이전 묶음만 지움) */
      fxRoot.remove(warm); if (warmKeep) warmKeep.traverse(n => { if (n.material) [].concat(n.material).forEach(m => m.dispose()); if (n.geometry && !n.geometry.userData.keep) n.geometry.dispose(); }); warmKeep = warm;
    } catch (e) { debug.warmErr = String(e && e.stack || e); /* WebGL 없음 등 — 그냥 넘어감 */ }
  }
  const bodyPos = f => { const o = f.F.obj; return o.position.clone().add(new THREE.Vector3(0, f.F.height * o.scale.y * 0.55, 0.3)); };
  /* 이 단계에서 피해를 준 공격 종류(없으면 null). part "strike" = 공격 이펙트(맞는 순간보다 HIT_LEAD 먼저), "guard" = 방어·회피(맞는 순간) */
  const strikeType = st => { const t = st && st.dmg ? dieType(st, st.winner === "b" ? "b" : "a") : null; return /^(참격|관통|타격)$/.test(t || "") ? t : null; };
  function typeFxStep(st, A, B, T, part) {
    const side = w => w === "a" ? A : w === "b" ? B : null, other = f => f === A ? (B || T) : A;
    const shot = (kind, f, from) => { if (!f || f.dead) return; const dir = from ? Math.sign(f.F.obj.position.x - from.F.obj.position.x) || 1 : 1;
      if (typeFx(fx, kind, bodyPos(f), dir, () => debug.typeFxLive--)) { debug.typeFx.push(kind); debug.typeFxLive++; } };
    /* 공격 이펙트는 공격자 기준(2026-12-18 큐 양): 공격자 몸에서 시작해 맞는 쪽 몸으로 */
    const strike = (kind, hitF, atk) => { if (!hitF) return; if (!atk || atk === hitF) return shot(kind, hitF, null);
      const to = bodyPos(hitF), dir = Math.sign(to.x - atk.F.obj.position.x) || 1;
      if (typeFx(fx, kind, bodyPos(atk), dir, () => debug.typeFxLive--, to)) { debug.typeFx.push(kind); debug.typeFxLive++; debug.typeFxFrom = atk.unit ? atk.unit.id : null; } };
    if (part === "strike") { const t = strikeType(st); if (t) { const w = st.winner === "b" ? "b" : "a"; strike(t, figures.get(st.dmg.unit), side(w)); } return; }
    for (const [w, r] of [["a", st.aResult], ["b", st.bResult]]) { if (r === "block") shot("방어", side(w), other(side(w))); else if (r === "evade") shot("회피", side(w), other(side(w))); }
  }
  /* 합에서 다가가는 쪽: 공격 주사위 쪽, 같은 갈래(공격끼리·수비끼리)면 무작위 */
  const OFFENSE = /^(참격|관통|타격)$/, LIB_KIND = /^(참격|관통|타격|방어|회피)$/;
  function clashMover(ev, A, D, st) {
    if (ev.kind !== "clash" || D !== figures.get(ev.b && ev.b.unit)) return A;
    const oa = OFFENSE.test(dieType(st, "a") || ""), ob = OFFENSE.test(dieType(st, "b") || "");
    const who = oa === ob ? (Math.random() < 0.5 ? A : D) : oa ? A : D; debug.clashMover = who === A ? "a" : "b"; return who;
  }
  async function playDefault(tok, ev, o) {
    endJolts();
    const A = figures.get(ev.a.unit), B = ev.b ? figures.get(ev.b.unit) : null, T = figures.get(ev.target) || B;
    if (!A || !T) return;
    for (const f of [A, B, T]) if (f) f.combo = null;
    const steps = ev.steps || [], tier = tok.tier, rank = tierRank(tier), fast = tok.fast;
    /* 한 교환 = 달려가기(~0.3) → 맞기(0.4, 단계가 여럿이면 0.8까지) → 밀려남 0.12 → 돌아오기 0.2 (×dur).
       빨리 감기는 그 합이 FAST_MS 가 되게 dur 를 줄인다 */
    /* 전설(L) 책장: 쓴 쪽 책장 id(그 책장 전용 연출을 고른다). 장치(LEGEND_RIGS)가 있는 책장은 단계 사이를 봉인 박자(SEAL_BEAT_MS)로 늘린다 */
    const legendCard = rank >= 4 ? [ev.a && ev.a.card, ev.b && ev.b.card].find(c => cardTier(c) === "L") : null;
    const rigCard = legendCard && LEGEND_RIGS[legendCard] ? legendCard : [ev.a && ev.a.card, ev.b && ev.b.card].find(c => c && PAGE_RIGS[c]);   /* 조립 연출(compose.js)은 등급과 상관없이 */
    const rigMaker = rigCard && (LEGEND_RIGS[rigCard] || PAGE_RIGS[rigCard]);
    const span = (steps.length > 1 ? 0.8 : HIT_AT) + 0.32;
    const dur = fast ? FAST_MS / span : Math.min(MAX_MS, CLASH_MS + STEP_MS * Math.max(0, steps.length - 1));
    const runMs = dur * 0.3, hitMs = dur * HIT_AT;
    /* 기다림은 교환 시작 시각 기준으로 잰다: 프레임이 늦어 한 구간이 밀려도 다음 구간이 줄어 전체 길이는 그대로 */
    const T0 = performance.now(), left = at => Math.max(0, T0 + at - performance.now());
    /* 한쪽은 제자리, 다가가는 쪽만 상대 옆으로 걸어간다(2026-12-10 큐 양: 맞는 쪽이 맞으러 달려가지 않게).
       일방 공격 = 공격하는 쪽(A)이 간다. 합 = 공격 주사위(참격·관통·타격) 쪽이 수비 주사위(방어·회피) 쪽으로, 둘이 같은 갈래면 무작위.
       자리는 막이 끝날 때까지 그대로(sceneEnd 가 되돌림) */
    const D = (ev.kind === "clash" && B) ? B : T;
    const [anchor, mover] = D === A ? [D, A] : clashMover(ev, A, D, steps[0]) === D ? [A, D] : [D, A];
    const from = mover.F.obj.position.clone(), to = meetSpot(anchor, mover);
    const movers = from.distanceTo(to) > 0.05 ? [[mover, from, to]] : [];
    /* 앞 합에 나와 있던 유닛 중 이번 합에 안 끼는 쪽은 새로 나오는 유닛과 동시에 제자리로(나와 있는 건 늘 2명 안팎) */
    for (const f of figures.values()) if (!f.dead && f !== A && f !== B && f !== T && away(f)) { movers.push([f, f.F.obj.position.clone(), f.home.clone(), true]); }
    const mid = anchor.F.obj.position.clone().lerp(to, 0.5);
    movers.forEach(([f, , dst]) => { f.F.act("Running_A", { fadeMs: 80 }); faceTo(f, dst); });
    if (movers.some(m => m[0] === mover)) faceTo(anchor, to);   /* 기다리는 쪽은 다가오는 상대를 본다 */
    /* 사서는 달려가는 끝자락부터 첫 동작을 시작한다(2026-12-23): 준비 → 휘두름이 맞는 순간 전에 보이게. 교환 길이는 그대로 */
    const st0 = steps[0] || {}, cardA = ev.a && ev.a.card, cardB = ev.b && ev.b.card, begun = new Set(), pre = Math.min(hitMs, fast ? 130 : 250);
    const open1 = (f, w, card) => { if (f && !tok.abort && !begun.has(f) && libStep(tok, f, w, st0, left(hitMs), card, fast, { big: bigStep(ev, 0, w), next: steps[1] })) begun.add(f); };
    sleep(tok, left(hitMs - pre)).then(() => { open1(A, "a", cardA); if (ev.kind === "clash") open1(B, "b", cardB); });
    /* 카메라는 이번 합 자리로 옮겨 간다(센 책장일수록 더 가까이). 막 안에서는 다음 합 자리로 이어서 옮긴다 */
    focus.x = mid.x; focus.z = mid.z; focus.target = rank >= 2 && !fast ? 0.75 : 0.3;
    if (rank >= 2 && !fast) dim.target = rank >= 4 ? 0.8 : rank >= 3 ? 0.7 : 0.4; else if (rank >= 3) dim.target = 0.5;
    await tween(tok, left(runMs), k => { const e = ease(k); movers.forEach(([f, from, to]) => f.F.obj.position.lerpVectors(from, to, e)); });
    movers.forEach(([f, , , home]) => { if (!begun.has(f)) f.F.act("Idle", { fadeMs: 60 }); if (home) f.F.obj.rotation.y = f.homeRy; });
    faceTo(A, (A === anchor ? mover : anchor).F.obj.position); if (D !== A) faceTo(D, A.F.obj.position);
    /* 공격 동작 */
    open1(A, "a", cardA); if (ev.kind === "clash") open1(B, "b", cardB);
    if (!begun.has(A)) A.F.act(attackClip(A, dieType(st0, "a")), { once: true, speed: fast ? 2.2 : 1.3, fadeMs: 60 });
    if (ev.kind === "clash" && B && !begun.has(B)) B.F.act(attackClip(B, dieType(st0, "b")), { once: true, speed: fast ? 2.2 : 1.3, fadeMs: 60 });
    /* 공격 이펙트를 먼저 띄우고(HIT_LEAD) 몸에 닿는 순간까지 기다린다. 달려가는 중엔 띄우지 않는다 */
    const approach = async (i, at, from) => { const st = steps[i] || {}, t = strikeType(st);
      if (t) { await sleep(tok, left(Math.max(from, at - HIT_LEAD[t]))); if (tok.abort) return; if (debug.hitClock.length > 40) debug.hitClock.shift(); debug.hitClock.push({ kind: t, fx: performance.now() }); typeFxStep(st, A, B, T, "strike"); }
      await sleep(tok, left(at)); };
    await approach(0, hitMs, runMs);
    let knocked = null;
    /* 맞는 순간들: 40%~80% 사이에 단계마다 */
    const hitSpan = steps.length > 1 ? (rigMaker && !fast ? SEAL_BEAT_MS : (dur * 0.4) / (steps.length - 1)) : 0, hp = mid.clone().setY(1.35), deadNow = (ev.result && ev.result.dead) || [];
    const spark = new THREE.Color(rank >= 4 ? LEGEND_GOLD : (debug.spark || 0xffd28a)).getHex();
    /* 전설 장치: 책장 쓴 쪽의 상대에게 건다(legend.js). 단계마다 rig.seal, 끝에 rig.lock */
    let rig = null, holder = null, opp = null;
    if (rigMaker) { const w = ev.a && ev.a.card === rigCard ? "a" : "b"; holder = w === "a" ? A : B; opp = w === "a" ? (ev.kind === "clash" && B ? B : T) : A;
      if (opp && !opp.dead) { const o3 = opp.F.obj;
        rig = rigMaker(fx, { obj: o3, height: opp.F.height * o3.scale.y }, { clock: () => performance.now(), light: borrowLight, speed: fast ? 2.5 : 1,
          flash: (p, c, sz) => flash(fx, p, c, sz), burst: (p, c, n, sp) => burst(fx, p, c, n, sp), shake: a => { camShake.amp = Math.max(camShake.amp, fast ? a * 0.5 : a); },
          sound: n => { if (o.onCue) try { o.onCue(n); } catch (e) { console.warn(e); } }, cam: k => { if (!fast) focus.target = THREE.MathUtils.clamp(k, 0, 1); },
          ghost: (who, g) => { const f = who === "foe" ? opp : holder; if (f && !f.dead) { const d = f.F.obj.position.clone().sub((f === opp ? holder : opp).F.obj.position).setY(0); afterimage(fx, f.F.obj, { ...g, back: d.lengthSq() > 1e-4 ? d.normalize() : new THREE.Vector3(-1, 0, 0) }); debug.ghosts = (debug.ghosts || 0) + 1; } },
          freeze: ms => { opp.frozenUntil = Math.max(opp.frozenUntil || 0, performance.now() + ms); } });
        debug.legendRig = rig.info; } }
    for (let i = 0; i < Math.max(1, steps.length); i++) {
      if (tok.abort) break;
      const st = steps[i] || {};
      /* 전설 장치가 있으면 큰 번쩍임·고리는 빼고 장치가 그 단계를 말한다(화면을 덮지 않게) */
      burst(fx, hp, spark, rig ? 12 : rank >= 1 ? 28 : 14, rig ? 1.2 : rank >= 1 ? 2 : 1.5); flash(fx, hp, spark, rig ? 1 : rank >= 3 ? 2.6 : 1.6);
      if (rank >= 3 && !rig) ring(fx, hp, spark, 4);
      if (rig) { rig.seal(i, !(st.dmg && holder && st.dmg.unit === holder.unit.id)); debug.legend = (debug.legend || 0) + 1; }
      else if (legendCard) { legendFx(fx, legendCard, hp); debug.legend = (debug.legend || 0) + 1; }
      /* 히트렉 + 큰 피해(최대 체력의 HEAVY_HIT 이상)면 화면 흔들림 */
      const hitF = st.dmg && figures.get(st.dmg.unit), heavy = !!(hitF && hitF.unit && hitF.unit.maxHp && st.dmg.hp >= hitF.unit.maxHp * HEAVY_HIT);
      if (heavy) debug.heavyHits++;
      camShake.amp = Math.max(camShake.amp, heavy ? (fast ? HEAVY_SHAKE * 0.5 : HEAVY_SHAKE) : fast ? 0.02 : (rank >= 2 ? 0.05 : 0.03));
      if (hitF && !tok.abort) {
        /* 맞은 자세로 먼저 꺾고 → 그 자세로 멈춤 → 풀리며 밀려남. 세기는 최대 체력 대비 피해 */
        const pow = hitF.unit && hitF.unit.maxHp ? Math.min(1, (st.dmg.hp || 0) / (hitF.unit.maxHp * HEAVY_HIT)) : 0, atk = hitF === A ? (B || T) : A;
        hitF.F.act(i % 2 ? "Hit_B" : "Hit_A", { once: true, speed: fast ? 2 : 1.2, fadeMs: 50 }); hitF.F.update(HIT_POSE_S);
        const lag = fast ? HITLAG_FAST_MS : HITLAG_MS + (HITLAG_HEAVY_MS - HITLAG_MS) * pow, kn = knockOf(hitF, atk && atk !== hitF ? atk.F.obj.position : mid, pow, fast);
        hitlag(hitF, lag, kn.dx, kn); knocked = hitF;
        kickCam(kn.dx, kn.dz, (KICK_MIN + (KICK_MAX - KICK_MIN) * pow) * (fast ? 0.5 : 1), lag);
        const hc = debug.hitClock[debug.hitClock.length - 1]; if (hc && !hc.hit) hc.hit = performance.now();
      }
      if (!fast && !rig) {   /* 찰나의 슬로우(전설 장치는 빼고 — 상대만 멈추고 사서 동작은 제 속도): 실제 SLOW_MS 동안 SLOW_SCALE 배, 그다음 SSR 은 0.4배 300ms 더 */
        time.scale = SLOW_SCALE; debug.slow.n++; debug.slow.minScale = Math.min(debug.slow.minScale, SLOW_SCALE);
        setTimeout(() => { if (performance.now() < slowHoldUntil) return; time.scale = rank >= 4 ? 0.25 : rank >= 3 ? 0.4 : 1; setTimeout(() => { if (performance.now() >= slowHoldUntil) time.scale = 1; }, 300); }, SLOW_MS);
      }
      if (o.onStep) { try { o.onStep(i); } catch (e) { console.warn(e); } }
      /* 반응 */
      if (st.aResult === "block" || st.bResult === "block") { const d = st.aResult === "block" ? A : B, card = d === A ? ev.a && ev.a.card : ev.b && ev.b.card;
        if (d && SPECIAL_MOVES[card] && !d.dead) specialMove(tok, d, card, fast); else if (d && !(d.F.body && d.libMove && d.libMove.keep)) d.F.act("Block_Hit", { once: true, fadeMs: 50 }); }
      if (st.aResult === "evade" || st.bResult === "evade") { const d = st.aResult === "evade" ? A : B; if (d && !d.F.body) d.F.act("Dodge_Backward", { once: true, fadeMs: 50 }); }   /* 사서는 libStep 이 옆으로 피함 */
      typeFxStep(st, A, B, T, "guard");
      /* 최후의 일격: 전투를 끝내는 교환(o.final)에서 쓰러질 적에게 들어가는 마지막 한 방 */
      if (o.final && st.dmg && deadNow.includes(st.dmg.unit) && !steps.slice(i + 1).some(x => x && x.dmg && x.dmg.unit === st.dmg.unit) && figures.get(st.dmg.unit)) {
        const f = figures.get(st.dmg.unit), q = f.F.obj; finisher(q.position.clone().add(new THREE.Vector3(0, f.F.height * q.scale.y * 0.55, 0)), fast); }
      if (st.dmg && o.onHit) { try { o.onHit(i); } catch (e) { console.warn(e); } }
      if (i < steps.length - 1) {   /* 다음 단계: 사서는 그 주사위 종류 동작을 미리 시작(맞는 순간에 맞춰) */
        const nx = steps[i + 1] || {}, lead = left(hitMs + hitSpan * (i + 1));
        if (!tok.abort) { const so = w => ({ big: bigStep(ev, i + 1, w), next: steps[i + 2], slow: fast || rig ? 0 : 0.11 }); libStep(tok, A, "a", nx, lead, cardA, fast, so("a")); if (ev.kind === "clash") libStep(tok, B, "b", nx, lead, cardB, fast, so("b")); }
        await approach(i + 1, hitMs + hitSpan * (i + 1), 0);
      }
    }
    /* 전설 장치: 마지막 단계 뒤 잠금. 책장 쓴 쪽은 손을 들어 잠그는 동작, 잠김이 보일 때까지 기다린다(빨리 감기는 안 기다림) */
    let late = 0;
    if (rig && !tok.abort) { const t1 = performance.now(), lockMs = rig.lock();
      if (!fast) { if (holder && !holder.dead) sleep(tok, Math.max(0, rig.info.lockIn - 150)).then(() => { if (!tok.abort && !holder.dead) holder.F.act("Spellcast_Long", { once: true, speed: 1.5, fadeMs: 80 }); });
        await sleep(tok, lockMs); }
      late = performance.now() - t1; }
    if (rig && tok.abort) { rig.end(); if (opp) opp.frozenUntil = 0; }
    if (tok.abort) endJolts();
    /* 진 쪽 밀려남: 맞아서 이미 밀려난 쪽은 시간만 채운다 */
    const loser = ev.win === "ally" ? (A.side === "enemy" ? A : B) : ev.win === "enemy" ? (A.side === "ally" ? A : B) : (ev.kind !== "clash" ? T : null);
    const pushAt = hitMs + hitSpan * Math.max(0, steps.length - 1) + dur * 0.12 + late;
    if (loser && !loser.dead && loser === knocked) await sleep(tok, left(pushAt));
    else if (loser && !loser.dead) { const from = loser.F.obj.position.clone(), to = from.clone().add(new THREE.Vector3(Math.sign(loser.home.x) * 0.3, 0, 0));
      await tween(tok, left(pushAt), k => loser.F.obj.position.lerpVectors(from, to, 1 - Math.pow(1 - k, 3))); }
    dim.target = 0;
    /* 쓰러짐 → 조각 → 책 */
    const dead = (ev.result && ev.result.dead) || [];
    for (const id of dead) await killUnit(tok, id, o.final && id === dead[dead.length - 1]);
    /* 흐트러짐 표시 */
    for (const id of (ev.result && ev.result.staggered) || []) setStaggered(id, true);
    /* 제자리로 돌아가지 않는다: 남은 시간만 채우고 다음 합으로(막이 끝나면 sceneEnd) */
    const endAt = hitMs + hitSpan * Math.max(0, steps.length - 1) + dur * 0.32 + late;
    if (!dead.length) await sleep(tok, left(endAt));
    if (tok.moves) await Promise.all(tok.moves);   /* 전용 모션이 정면으로 돌아올 때까지 */
    for (const f of [A, B, T]) if (f && !f.dead && f.F.current !== "Idle" && !/Death/.test(f.F.current || "")) f.F.act("Idle", { fadeMs: 120 });
    if (o.final) { for (const f of figures.values()) if (!f.dead && f.side === "ally") f.F.act("Cheer"); }
  }

  /* 흐트러진 유닛 머리 위 별 고리 */
  function setStaggered(id, on) {
    const f = figures.get(id); if (!f) return;
    if (on && !f.stars) { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xffe08a });
      for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), m); const a = i / 5 * Math.PI * 2; s.position.set(Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3); g.add(s); }
      g.position.y = f.F.height + 0.15; f.F.obj.add(g); f.stars = g; f.starsOff = S.onFrame(dt => { g.rotation.y += dt * 3; }); g.traverse(n => { if (n.isMesh) n.userData.own = true; }); }
    if (!on && f.stars) { f.F.obj.remove(f.stars); f.starsOff(); f.starsOff = null; f.stars.traverse(n => { if (n.isMesh) { n.geometry.dispose(); n.material.dispose(); } }); f.stars = null; }
  }

  /* 큰 일격을 준비하는 적(2026-12-05 큐 양): 발밑에서 퍼져 나가는 붉은 경고 고리 + 몸으로 빨려 드는 불씨. 빛은 새로 안 씀(셰이더 그대로) */
  const CHARGE_COLOR = 0xff5236;
  let chargeTexC = null;   /* 세로 그라데이션(아래 진함 → 위 투명) + 옅은 세로 줄, 여러 적이 같이 씀 → 지우지 않게 복제해서 씀 */
  function chargeTex() {
    if (!chargeTexC) { const c = document.createElement("canvas"); c.width = 64; c.height = 64; const x = c.getContext("2d");
      const gr = x.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); x.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(0,0,0,${0.25 + (i % 3) * 0.15})`; x.fillRect(i * 8 + 3, 0, 3, 64); }
      chargeTexC = new THREE.CanvasTexture(c); chargeTexC.userData.keep = true; }
    const t = chargeTexC.clone(); t.needsUpdate = true; return t;
  }
  function setCharging(id, on) {
    const f = figures.get(id); if (!f) return;
    if (on && !f.charge && !f.dead) {
      const g = new THREE.Group(), h = f.F.height || 1.8, add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide };
      const base = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.6, 40), new THREE.MeshBasicMaterial({ color: CHARGE_COLOR, opacity: 0.5, ...add }));
      base.rotation.x = -Math.PI / 2; base.position.y = 0.03; g.add(base);
      const waves = [0, 1].map(() => { const w = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.63, 40), new THREE.MeshBasicMaterial({ color: CHARGE_COLOR, opacity: 0, ...add })); w.rotation.x = -Math.PI / 2; w.position.y = 0.035; g.add(w); return w; });
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.6, h * 0.95, 24, 1, true), new THREE.MeshBasicMaterial({ color: CHARGE_COLOR, map: chargeTex(), opacity: 0.4, ...add }));
      col.position.y = h * 0.475; g.add(col);   /* 아래가 진하고 위로 사라지는 붉은 기운 */
      const emMat = new THREE.MeshBasicMaterial({ color: 0xff8a4a, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
      const emGeo = new THREE.TetrahedronGeometry(0.05, 0), embers = [];
      for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(emGeo, emMat); g.add(m); embers.push({ m, a: i / 12 * Math.PI * 2, ph: (i * 0.37) % 1 }); }
      g.traverse(n => { if (n.isMesh) n.userData.own = true; });
      f.F.obj.add(g); f.charge = g;
      let t = 0;
      const tick = dt => { t += dt; const beat = 0.5 + 0.5 * Math.sin(t * 5);
        base.material.opacity = 0.35 + beat * 0.3; col.material.opacity = 0.22 + beat * 0.2; col.material.map.offset.y = -(t * 0.35 % 1) * 0.15;
        waves.forEach((w, i) => { const k = (t / 1.1 + i * 0.5) % 1; w.scale.setScalar(1 + k * 0.9); w.material.opacity = 0.55 * (1 - k); });
        for (const e of embers) { const k = (e.ph + t * 0.7) % 1, r = 0.75 * (1 - k) + 0.12, a = e.a + k * 2.2;   /* 바깥 아래 → 가슴 높이 안쪽으로 */
          e.m.position.set(Math.cos(a) * r, 0.08 + k * h * 0.55, Math.sin(a) * r); e.m.scale.setScalar(0.6 + (1 - k) * 0.8); e.m.rotation.set(t * 4, t * 3, 0); }
        emMat.opacity = 0.55 + beat * 0.35; g.visible = F_vis(); };
      const F_vis = () => f.F.obj.visible && !f.dead;
      tickers.add(tick); f.chargeOff = () => tickers.delete(tick);
      debug.charging = (debug.charging || 0) + 1;
    }
    if (!on && f.charge) { f.chargeOff(); f.chargeOff = null; f.F.obj.remove(f.charge);
      f.charge.traverse(n => { if (n.isMesh) { n.geometry.dispose(); if (n.material.map) n.material.map.dispose(); n.material.dispose(); } }); f.charge = null; debug.charging = Math.max(0, (debug.charging || 0) - 1); }
  }
  const chargingIds = () => [...figures.entries()].filter(([, f]) => f.charge).map(([id]) => id);

  async function play(ev, o = {}) {
    if (!ev || ev.kind === "skip" || !ev.a) return;
    if (current) finishNow();
    const tok = current = { abort: false, fast: !!o.fast, waits: new Set(), tier: tierOf(ev) };
    debug.lastTier = tok.tier; const t0 = performance.now();
    try {
      const custom = CUSTOM_FX.get(ev.a.card) || (ev.b && CUSTOM_FX.get(ev.b.card));
      if (custom) {
        const hitDone = sleep(tok, (tok.fast ? FAST_MS : CLASH_MS) * HIT_AT);
        await custom({ stage: S, ev, a: (figures.get(ev.a.unit) || {}).F, b: ev.b ? (figures.get(ev.b.unit) || {}).F : null, target: (figures.get(ev.target) || {}).F,
          fast: tok.fast, wait: ms => sleep(tok, ms), burst: (p, c, n) => burst(fx, p, c, n), flash: (p, c) => flash(fx, p, c), shake: a => { camShake.amp = a; }, hitAt: hitDone });
        (ev.steps || []).forEach((st, i) => { if (o.onStep) o.onStep(i); if (st.dmg && o.onHit) o.onHit(i); });
        for (const id of (ev.result && ev.result.dead) || []) await killUnit(tok, id, o.final);
      } else await playDefault(tok, ev, o);
    } finally {
      if (tok.abort) { /* 건너뛰기: 남은 반응을 바로 정리 */
        for (const id of (ev.result && ev.result.dead) || []) { const f = figures.get(id); if (f && !f.dead) { f.dead = true; f.F.obj.visible = false; f.ring.visible = false; if (f.side === "enemy") debug.bookDrops++; } }
        if (o.onHit && !tok.hitsSent) {}
        settle(tok);
      }
      if (current === tok) current = null;
      debug.lastPlayMs = performance.now() - t0;
    }
  }
  /* 막 끝: 나간 유닛을 제자리로(걸어서 0.35초, fast 는 바로), 방향·카메라도 원래대로 */
  let sceneTok = null;
  async function sceneEnd(o = {}) {
    if (sceneTok) { sceneTok.abort = true; for (const w of [...sceneTok.waits]) w(); }
    const tok = sceneTok = { abort: false, waits: new Set() };
    focus.target = 0; dim.target = 0; time.scale = 1; endJolts();
    const back = [...figures.values()].filter(f => !f.dead && (away(f) || Math.abs(f.F.obj.rotation.y - f.homeRy) > 0.01));
    const froms = back.map(f => f.F.obj.position.clone());
    back.forEach(f => { if (away(f)) { f.F.act("Running_A", { fadeMs: 80 }); faceTo(f, f.home); } });
    try { await tween(tok, o.fast ? 0 : 350, k => back.forEach((f, i) => f.F.obj.position.lerpVectors(froms[i], f.home, ease(k)))); }
    finally { back.forEach(f => { f.F.obj.position.copy(f.home); f.F.obj.rotation.y = f.homeRy; if (!f.dead && f.F.current !== "Cheer") f.F.act("Idle", { fadeMs: 120 }); });
      if (sceneTok === tok) sceneTok = null; }
  }
  function finishNow() { for (const tok of [current, burnTok, mergeTok, bonkTok]) { if (!tok) continue; tok.abort = true; for (const w of [...tok.waits]) w(); endJolts(); }
    if (emo.busy()) emo.finish(); }   /* 감정 빛은 흡수 중일 때만 바로 넣는다(막 중간의 바닥 빛은 그대로) */

  /* ---------- 도서관 책 소각 ---------- */
  /* 사서 앞 공중, 상반신 높이. 가로는 사서(x=-2.6) 조금 오른쪽 앞, 세로는 가운데 */
  function burnPoint() {
    const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height, wide = w / h >= 1;
    const f = debug.librarian && figures.get("lib:" + debug.librarian);
    const p = f ? f.F.obj.position : new THREE.Vector3(wide ? LIB_POSE.wideX : LIB_POSE.tallX, 0, LIB_POSE.z);
    const ht = f ? f.F.height * f.F.obj.scale.y : 1.9;
    return new THREE.Vector3(p.x + (wide ? 0.85 : 0.55), p.y + ht * 0.62, p.z + 0.9);
  }
  let burnTok = null;
  /* 소각: 중앙 홀(화로가 있는 세트)이면 화로 정화 컷신, 아니면 사서 앞 허공에서 흩날림 */
  async function burnBook(o = {}) {
    if (burnTok) finishNow();
    if (furnace) return burnFurnace(o);
    const tok = burnTok = { abort: false, fast: !!o.fast, waits: new Set() };
    const B = burnBookFx(fx, burnPoint(), o.cover || null, new THREE.Color(debug.spark || 0xffb46a).getHex(), o.n || 1);
    B.info.mode = "air"; debug.burn = B.info; debug.burns = (debug.burns || 0) + 1;
    try { await tween(tok, tok.fast ? BURN_FAST_MS : BURN_MS, k => B.set(k)); }
    finally { B.end(); if (burnTok === tok) burnTok = null; B.info.papers = 0; }
    cheer();
  }
  /* 화로 소각 컷신(2026-12-25 큐 양 C안 "불 속으로", burncut.js): 책이 떠오르고 카메라가 점점 빨리 화로로 → 불 속 → 탐 → 고요 → 정화된 책장 → 홀.
     불 장막이 화면을 다 덮은 사이에 카메라를 제자리로 돌려 둔다. o.pages 얻은 것 등급들, o.onCue("burn"|"pages") 소리 자리, o.seek() 화면 확인용(진행도를 밖에서 정함) */
  async function burnFurnace(o) {
    const tok = burnTok = { abort: false, fast: !!o.fast, waits: new Set() }, F = furnace;
    const mouth = new THREE.Vector3(...F.mouth);
    const pull = { dz: Math.max(3.4, camBase.pos.z - mouth.z - 2.6), dy: mouth.y + 0.5 - camBase.pos.y, ly: mouth.y + 0.7 - camBase.look.y };
    const B = furnaceCut(fx, cam, o);
    debug.burn = B.info; debug.burns = (debug.burns || 0) + 1;
    Object.assign(focus, { x: mouth.x, z: mouth.z }, pull); focus.target = 0; focus.hold = true;
    const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), cues = [["burn", BURN_BEAT.rise], ["pages", BURN_BEAT.hush]];
    const hold = !tok.fast && B.info.best === "L" ? BURN_LEGEND_MS : 0, ms = tok.fast ? BURN_HALL_FAST_MS : BURN_HALL_MS + hold, h0 = BURN_BEAT.hush * BURN_HALL_MS;
    const step = k => {
      B.set(k); F.surge(sm(k / BURN_BEAT.dive) * (1 - sm((k - BURN_BEAT.open) / 0.09)));
      focus.k = k < BURN_BEAT.burn ? Math.pow(Math.min(1, k / 0.25), 2.4) : 0;   /* 천천히 출발해 점점 빨리 뛰어든다 */
      while (cues.length && k >= cues[0][1]) { const [n] = cues.shift(); if (o.onCue && !tok.fast) try { o.onCue(n); } catch (e) { console.warn(e); } }
    };
    try { await tween(tok, o.seek ? 1e9 : ms, k => {
      if (o.seek) return step(o.seek());
      const t = k * ms; step(tok.abort || !hold || t < h0 ? Math.min(1, t / (ms - hold)) : t < h0 + hold ? BURN_BEAT.hush : (t - hold) / (ms - hold)); }); }
    finally { B.end(); F.surge(0); focus.target = 0; focus.hold = false; focus.k = 0; debug.focusK = 0; Object.assign(focus, FOCUS0);
      if (burnTok === tok) burnTok = null; }
    cheer();
  }
  /* ---------- 보스 책 합쳐짐 (접대 화면) ---------- */
  let mergeTok = null;
  function mergePoint() {
    const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height, wide = w / h >= 1;
    return new THREE.Vector3(wide ? -1.35 : 0, wide ? 1.35 : 2.0, 1.4);   /* 가로: 오른쪽 목록 때문에 왼쪽으로 */
  }
  async function mergeBooks(o = {}) {
    if (mergeTok) finishNow();
    const tok = mergeTok = { abort: false, fast: !!o.fast, waits: new Set() };
    const B = mergeBooksFx(fx, mergePoint(), o.covers || [], o.boss || null);
    debug.merge = B.info; debug.merges = (debug.merges || 0) + 1;
    try { await tween(tok, tok.fast ? 1100 : MERGE_MS, k => B.set(k)); }
    finally { B.end(); if (mergeTok === tok) mergeTok = null; B.info.papers = 0; }
  }
  /* ---------- 오답 연출 ---------- */
  /* 머리 위에서 책이 떨어져 콩(맞는 순간 Hit_A·흔들림) → 옆으로 튕겨 사라짐. 입력은 막지 않는다(UI 가 기다리지 않아도 됨).
     겹쳐 부르면 앞의 것은 바로 치우고 새로. finishNow() 로 바로 끝 */
  let bonkTok = null; debug.bonk = { books: 0, count: 0, hits: 0 };
  async function wrongBonk(ids) {
    if (bonkTok) { bonkTok.abort = true; for (const w of [...bonkTok.waits]) w(); }
    const tok = bonkTok = { abort: false, waits: new Set() };
    const want = Array.isArray(ids) ? new Set(ids) : null;
    const list = [...figures.entries()].filter(([id, f]) => f.side === "ally" && !f.dead && f.F.obj.visible && (!want || want.has(id))).map(([, f]) => f);
    const books = list.map((f, i) => { const o = f.F.obj; return bonkBook(fx, new THREE.Vector3(o.position.x, o.position.y + f.F.height * o.scale.y, o.position.z), i); });
    debug.bonk.books = books.length; debug.bonk.count++;
    let hit = false;
    const doHit = () => { if (hit) return; hit = true; camShake.amp = Math.max(camShake.amp, 0.09);
      debug.bonk.hits++;
      const capped = pr => Promise.race([pr, new Promise(r => setTimeout(r, 1500))]);
      list.forEach(f => { if (figures.get(f.unit.id) !== f || f.dead) return;
        capped(f.F.act("Hit_A", { once: true, speed: 1.7, fadeMs: 40 })).then(() => { if (figures.get(f.unit.id) === f && !f.dead && f.F.current === "Hit_A") f.F.act("Idle", { fadeMs: 150 }); }); }); };
    /* 맞는 순간은 프레임이 아니라 시계로(느린 기기에서 프레임이 늦어도 움찔·흔들림이 제때) */
    sleep(tok, BONK_MS * BONK_HIT_AT).then(() => { if (!tok.abort) doHit(); });
    try { await tween(tok, BONK_MS, k => books.forEach(B => B.set(k))); }
    finally {
      if (!tok.abort) doHit();     /* 프레임·타이머가 아주 늦은 기기에서도 움찔·흔들림은 빠지지 않게 */
      books.forEach(B => B.end());
      if (bonkTok === tok) { bonkTok = null; debug.bonk.books = 0; }
    }
  }
  const v3 = new THREE.Vector3();
  /* 화면 좌표: part "head"(기본) = 머리 위(주사위 줄 자리), "body" = 몸통 가운데(일방 공격·흐트러진 대상을 노리는 자리) */
  function unitPoint(id, part = "head") {
    const f = figures.get(id); if (!f) return null;
    const o = f.F.obj, y = part === "body" ? f.F.height * 0.4 : f.F.height + 0.25 / o.scale.y;
    v3.set(o.position.x, o.position.y + y * o.scale.y, o.position.z).project(cam);
    const r = canvas.getBoundingClientRect();
    return { x: r.left + (v3.x + 1) / 2 * r.width, y: r.top + (1 - v3.y) / 2 * r.height };
  }

  /* 그 유닛의 발밑 고리를 잠깐 반짝(체력바를 누르면, 2026-11-23): 0.9초 동안 밝아졌다 커졌다 돌아온다 */
  const flashes = new Map();
  /* 시간은 장면 dt(0.05초로 자름)로 센다: 느린 기기에서 한 장면이 0.9초를 넘어도 반짝임이 한 번은 보이게 */
  function flashUnit(id) { const f = figures.get(id); if (!f || !f.ring || f.dead) return false; flashes.set(id, 0); debug.flash = id; return true; }
  tickers.add(dt => { for (const [id, el] of flashes) { const f = figures.get(id), k = (el + dt * 1000) / 900; flashes.set(id, el + dt * 1000);
    if (!f || !f.ring || k >= 1) { if (f && f.ring) { f.ring.material.opacity = f.ringOp; f.ring.scale.setScalar(1); } flashes.delete(id); continue; }
    const p = Math.sin(Math.PI * k) * (0.6 + 0.4 * Math.cos(k * Math.PI * 6) ** 2);   /* 한 번 크게 + 잔물결 */
    f.ring.material.opacity = f.ringOp + (1 - f.ringOp) * p; f.ring.scale.setScalar(1 + 0.35 * p); } });

  /* 기프트 발동: 그 사서 몸에 은은한 빛 알갱이 한 번(겹쳐 불러도 하나만) */
  const glinting = new Set();
  function giftGlint(id) { const f = figures.get(id); if (!f || f.dead || glinting.has(id)) return false; glinting.add(id); debug.giftGlints = (debug.giftGlints || 0) + 1;
    const o = f.F.obj; giftMotes(fx, () => o.position, f.F.height * o.scale.y); setTimeout(() => glinting.delete(id), 1100); return true; }
  debug.glinting = () => glinting.size;
  /* 편 고리 상태(테스트·UI용): {color:"#rrggbb", radius(월드), opacity, visible} */
  function ringInfo(id) {
    const f = figures.get(id); if (!f) return null;
    return { color: "#" + f.ring.material.color.getHexString(), radius: f.ringR * f.F.obj.scale.x, opacity: f.ring.material.opacity, visible: f.ring.visible && f.F.obj.visible };
  }

  /* ---------- 아공간(2026-12-20) ---------- */
  const roses = new Map();   /* unitId → {g, k, target, wilt, pulse} 적 발밑 장미 */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function clearRoses() { for (const r of roses.values()) { if (r.g.parent) r.g.parent.remove(r.g); r.g.traverse(n => { if (n.isMesh) n.geometry.dispose(); }); } roses.clear(); debug.roses = 0; }
  tickers.add(dt => { for (const [id, r] of roses) { r.k += (r.target - r.k) * Math.min(1, dt * (r.wilt ? 3 : 5)); r.pulse = Math.max(0, r.pulse - dt * 2.2);
      const f = figures.get(id), sc = f ? f.F.obj.scale.x || 1 : 1, s = (0.95 * r.k * (1 + 0.35 * Math.sin(Math.PI * Math.min(1, r.pulse)))) / sc;
      r.g.scale.setScalar(Math.max(0.0001, s)); r.g.rotation.x = r.wilt ? -0.9 * (1 - r.k) - 0.5 : 0;
      if (r.wilt) r.g.traverse(n => { if (n.isMesh && n.material.color) n.material.color.setScalar(0.35 + 0.65 * r.k); });
      if (r.k < 0.02 && r.target === 0) { if (r.g.parent) r.g.parent.remove(r.g); roses.delete(id); } } debug.roses = roses.size; });
  async function bloomRoses() {
    const items = await loadGarden(); if (placeKind !== "garden") return;
    for (const [id, f] of figures) { if (f.side !== "enemy" || f.dead || roses.has(id)) continue;
      const rm = standardMat("P", null); rm.emissive.set(0x6a0c1a);
      const g = gardenRose(items, rm, glowMat()) || (() => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.4, 6), new THREE.MeshLambertMaterial({ color: 0x9a1024 })); const q = new THREE.Group(); q.add(m); return q; })();
      g.position.set(0.42, 0.02, -0.3); g.scale.setScalar(0.0001); f.F.obj.add(g); roses.set(id, { g, k: 0, target: 1, wilt: false, pulse: 0 }); }
  }
  /* 여는 사서 발밑에서 핏물 원판이 번져 나가며 어두워짐 → 세트 바뀜 → 밝아짐 */
  /* 아공간마다 여는 물결 색·세트 강조색 */
  const PLACE_LOOK = { garden: { wave: 0x8a0a1c, light: 0xff2a3a, accent: "#c4283a" }, chance: { wave: 0x2a3cb0, light: 0x6f8cff, accent: "#6f8cff" } };
  function bloodWave(pos, ms, inward, look) {
    look = look || PLACE_LOOK.garden;
    const m = new THREE.MeshBasicMaterial({ color: look.wave, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }), d = new THREE.Mesh(new THREE.CircleGeometry(1, 40), m);
    d.rotation.x = -Math.PI / 2; d.position.set(pos.x, 0.03, pos.z);
    const L = borrowLight(look.light, 9, new THREE.Vector3(pos.x, 1.2, pos.z + 0.4));
    fx.add(d, ms, k => { const e = inward ? 1 - k : k, s = 0.2 + 15 * e * e * (3 - 2 * e); d.scale.setScalar(s); m.opacity = Math.min(1, k * 4) * (inward ? 0.85 : 0.85 * (1 - Math.max(0, k - 0.7) / 0.3)); if (L) L.intensity = Math.sin(Math.PI * k) * 5; },
      () => { d.geometry.dispose(); m.dispose(); L && L.release(); });
  }
  async function setPlace(kind, o = {}) {
    kind = kind || null; if (kind === placeKind) return;
    const ms = o.skip ? 0 : o.fast ? 240 : 720, from = o.from && figures.get(o.from), at = from ? from.F.obj.position : new THREE.Vector3(0, 0, 0);
    debug.placeSwitches = (debug.placeSwitches || 0) + 1;
    if (!kind) for (const r of roses.values()) { r.target = 0; r.wilt = true; }
    const look = PLACE_LOOK[kind || placeKind] || PLACE_LOOK.garden;
    if (ms) { bloodWave(at, ms * 1.6, !kind, look); dim.target = 0.9; await wait(ms); }
    placeKind = kind; debug.place = kind;
    setFloor(kind ? { kind, accent: look.accent, props: [] } : (floorCfg || {}), true);
    if (!kind) clearRoses();
    dim.target = 0; if (kind && from) { const F = from.F; if (F.act) F.act("Spellcast_Long", { once: true }); }
    if (kind === "garden") bloomRoses();
    if (ms) await wait(ms);
  }
  /* 핏빛 정원 통행세: pay = 바친 적 id, fail = 못 바친 적 id, burst = [{unit,hp}] 터진 꽃 */
  async function placeToll(t = {}, o = {}) {
    for (const id of t.pay || []) { const r = roses.get(id); if (r) r.pulse = 1; const f = figures.get(id); if (f && !o.fast) burst(fx, f.F.obj.position.clone().add(new THREE.Vector3(0, 0.3, 0.3)), 0x9a1024, 6, 0.5); }
    for (const id of t.fail || []) { const r = roses.get(id); if (r) { r.wilt = true; r.target = 0.35; } }
    if (t.fail && t.fail.length && !o.skip) await wait(o.fast ? 120 : 520);
    for (const b of t.burst || []) { const f = figures.get(b.unit), r = roses.get(b.unit); if (r) { r.pulse = 1; r.target = 0; r.wilt = false; }
      if (f) { const p = f.F.obj.position.clone().add(new THREE.Vector3(0, 0.5, 0.2)); burst(fx, p, 0xc4283a, 18, 1.6); flash(fx, p, 0xff3a4a, 1.2); } }
    if ((t.burst || []).length && !o.skip) await wait(o.fast ? 150 : 480);
  }

  const S = {
    ok: true, three: THREE, scene, camera: cam, renderer, debug, camShake, tickers,
    setFloor, resize, snapshot, glide, orbit: orbit.enable, orbitNow: orbit, setPlace, placeToll, place: () => placeKind,
    timeScale: () => time.scale,
    setUnits, syncEmotion, showLibrarian, showLife, lifeNow: () => ({ life, spots: lifeSpots }), cheer, unitPoint, setArrows, flashUnit, giftGlint, ring: ringInfo, figure: id => (figures.get(id) || {}).F || null, figures,
    addUnits, play, finishNow, sceneEnd, emoDrop, emoAbsorb, burnBook, mergeBooks, wrongBonk, setStaggered, setCharging, chargingIds, syncUnits, fx,
    onFrame(f) { tickers.add(f); return () => tickers.delete(f); },
    dispose() { cancelAnimationFrame(raf); ro.disconnect(); orbit.dispose(); document.removeEventListener("visibilitychange", wake); if (world) disposeTree(world); renderer.dispose(); },
  };
  return S;
}
