/* 무대 공용: 카메라·자리·연출 시간 상수, 발밑 고리·감정 고리 그리기, WebGL 없을 때의 빈 무대 */
import * as THREE from "three";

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
export const CHAR_WAIT_MS = 9000;   /* 접대가 사서·사람 모델을 기다리는 한도(지나면 자리표시로라도 시작) */
export const MON_WAIT_MS = 2500, MON_LATE_MS = 8000;   /* 늦은 적 모델: 여기까지는 전투를 붙잡고 기다림 / 그 뒤 여기까지는 빈자리로 두고 기다림(지나면 사람 모델로 끝까지) */
export const FINISH_SLOW = 0.2, FINISH_HOLD_MS = 700, FINISH_WAVE_S = 0.9;   /* 최후의 일격: 슬로우 배율·유지(실제 ms)·충격파 길이(실제 초) */   /* 전투 시작 때 몬스터 모델을 기다리는 최대 시간 */
const ATTACK_ANIM = { 참격: "1H_Melee_Attack_Slice_Diagonal", 관통: "1H_Melee_Attack_Stab", 타격: "2H_Melee_Attack_Chop" };

function nullStage() {
  const done = () => Promise.resolve();
  return { ok: false, snapshot: () => null, glide() {}, setFloor() {}, warmRest() {}, resize() {}, orbit() {}, setPlace: done, placeToll: done, placeClose: done, place: () => null, preloadGuest: done, setUnits: done, syncStatus() {}, partyAct: done, addUnits: done, sceneEnd: done, showLibrarian: done, showParty: done, showLife: done, cheer: done, victory: () => 0, gestStop() {}, gestPlay: () => false, react: () => 0, enterUnits: done, enterGo() {}, cutIn: done, cutHurry() {}, cutStop() {}, changeOutfit: done, play: done, burnBook: done, mergeBooks: done, wrongBonk: done, emoDrop: () => 0, emoAbsorb: done, finishNow() {}, syncUnits() {}, syncEmotion() {}, setStaggered() {}, setCharging() {}, chargingIds: () => [], unitPoint: () => null, setArrows() {}, flashUnit: () => false, giftGlint: () => false, figure: () => null, timeScale: () => 1,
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
export { PIXEL_RATIO_MAX, SHADOWS, PIXEL_RATIO_MIN, SLOW_FRAME_MS, SLOW_WINDOW_MS, FX_LIGHTS, CAM, CAM_TALL, RING, PROP_SLOTS, MAX_PROP_LIGHTS, SET_LIGHTS, SLOTS, FACE, TALL_SPREAD, HIT_POSE_S, ATTACK_ANIM, nullStage, sideRing, emoState, setEmotionRing, paintEmo, ringNumber, rnd, softwareGL };
