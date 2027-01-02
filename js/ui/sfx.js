/* 효과음: 도서관 소리(종이·나무, ElevenLabs로 만든 assets/audio/sfx/*.mp3, 프롬프트는 tools/sfx/prompts.json).
   첫 사용자 입력 뒤에 AudioContext 를 만들고 파일을 받는다(브라우저 규칙). 파일이 아직 없으면 예전 합성음으로 대신한다.
   한 소리는 한 자리에만 쓴다(2026-12-25 큐 양: 책 펼치는 소리 돌려막기 금지). 새 자리가 생기면 새 소리를 만든다.
   sfx.<이름>() 은 아래 sfx 객체, sfx.setMuted(bool) */
const FILES = { tap: ["tap-1", "tap-2", "tap-3"], correct: ["correct"], wrong: ["wrong"], clash: ["correct"], hit: ["hit"], hit참격: ["hit-slash-1", "hit-slash-2"], hit관통: ["hit-pierce-1", "hit-pierce-2"], hit타격: ["hit-blunt-1", "hit-blunt-2"], hitHeavy: ["hit-heavy"], stagger: ["stagger"], drawer: ["drawer"], bookmark: ["bookmark"], burn: ["burn"],
  enter: ["enter"], enterPages: ["enter-pages"], reopen: ["reopen"], fall: ["fall"], offer: ["offer"], seal: ["seal"], lift: ["lift"], merge: ["merge"], mergeClose: ["merge-close"], slab: ["slab"], gather: ["gather"], bossWind: ["boss-wind"], bossLand: ["boss-land"], bossPages: ["boss-pages"], imGulp: ["im-gulp"], imFull: ["im-full"], imShut: ["im-shut"],
  guest: ["guest"], back: ["back"], floors: ["floors"], floor: ["floor"], library: ["library"], moon: ["moon"], own: ["own"], starSet: ["star-set"], starFade: ["star-fade"], starDrop: ["star-drop"],
  "garden-gather": ["garden-gather"], "garden-burst": ["garden-burst"],   /* 핏빛 정원이 닫힘(stage/garden-close.js): 꽃잎이 휘몰아 모임 / 봉오리가 터져 쏟아짐 */
  "party-lid": ["party-lid"], "party-shut": ["party-shut"], "party-claim": ["party-claim"], "party-copy": ["party-copy"], "party-toss": ["party-toss"], "party-catch": ["party-catch"], "party-relay": ["party-relay"], "party-grab": ["party-grab"], "party-open": ["party-open"], "party-gone": ["party-gone"],
  "die-roll": ["die-roll"], "die-drop": ["die-drop"], "die-boom": ["die-boom"], "die-sum": ["die-sum"]   /* 다시 굴리는 주사위(stage/die-roll.js): 구름 / 작은 눈이 굴러떨어짐 / 터짐 / 둘이 맞부딪혀 더해짐 */ };
/* 희귀 책장 전용 연출(js/stage/page-rigs.js)의 소리: 한 순간에 하나씩, 파일 이름 = 큐 이름 "rig-…". [이름, 크기] */
const RIGS = [["dot", 0.7], ["pillars", 0.7], ["scale-tip", 0.7], ["scale-level", 0.7], ["step", 0.7], ["aim", 0.7], ["mirror", 0.7], ["gate", 0.7], ["bolt", 0.7], ["hook", 0.7], ["net", 0.7], ["press", 0.7], ["warn", 0.7], ["bracket", 0.7], ["layer", 0.7], ["gear", 0.7], ["stone", 0.7], ["clock", 0.7], ["overlap", 0.7], ["stars", 0.7], ["fence", 0.7], ["verdict", 0.7], ["tape", 0.7], ["house", 0.7], ["chain", 0.7], ["key-snap", 0.7], ["lock", 0.7], ["door", 0.7], ["pawn", 0.7], ["dice", 0.7], ["rim", 0.7], ["swish", 0.7]];
for (const [n, v] of RIGS) FILES["rig-" + n] = ["rig-" + n];
/* 합 들어갈 때(clash)도 정답과 같은 핑거스냅(2026-11-20 큐 양: 둔탁한 나무 소리 대신) */
const VOL = { tap: 0.15, correct: 0.8, wrong: 0.9, clash: 0.75, hit: 0.8, hit참격: 0.8, hit관통: 0.85, hit타격: 0.9, hitHeavy: 0.9, stagger: 0.7, drawer: 0.7, bookmark: 0.6, burn: 0.85,
  enter: 0.8, enterPages: 0.75, reopen: 0.75, fall: 0.75, offer: 0.6, seal: 0.8, lift: 0.7, merge: 0.8, mergeClose: 0.85, slab: 0.85, gather: 0.8, guest: 0.6, back: 0.65, floors: 0.65, floor: 0.7, library: 0.65, moon: 0.6, own: 0.6, starSet: 0.85, starFade: 0.7, starDrop: 0.5, bossWind: 0.6, bossLand: 0.95, bossPages: 0.7, imGulp: 0.6, imFull: 0.55, imShut: 0.95,
  "garden-gather": 0.7, "garden-burst": 0.9,
  "party-lid": 0.7, "party-shut": 0.8, "party-claim": 0.7, "party-copy": 0.55, "party-toss": 0.65, "party-catch": 0.75, "party-relay": 0.65, "party-grab": 0.75, "party-open": 0.7, "party-gone": 0.65,
  "die-roll": 0.6, "die-drop": 0.5, "die-boom": 0.8, "die-sum": 0.8 };   // 소리별 크기(탭은 자주 나니 작게)
for (const [n, v] of RIGS) VOL["rig-" + n] = v;
const bufs = {}; let loading = false, lastTap = -1;
function load(c) {
  if (loading) return; loading = true;
  for (const list of Object.values(FILES)) for (const n of list)
    fetch(new URL(`../../assets/audio/sfx/${n}.mp3`, import.meta.url)).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
      .then(a => c.decodeAudioData(a)).then(b => { bufs[n] = b; }).catch(() => {});
}
/* 파일 소리를 낸다. 낼 수 있으면 참(소리 노드), 못 내면 false(호출한 쪽이 합성음으로 대신). delay 초 뒤에 낼 수도 있다 */
function play(kind, { rate = 1, gain = 1, delay = 0 } = {}) {
  const c = ac(); if (!c) return true;
  let list = FILES[kind].filter(n => bufs[n]); if (!list.length) return false;
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && i === lastTap) i = (i + 1) % list.length; if (kind === "tap") lastTap = i;
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = bufs[list[i]];
  s.playbackRate.value = rate * (0.94 + Math.random() * 0.12);   // 같은 소리가 반복돼도 덜 기계적으로
  g.gain.value = VOL[kind] * gain; s.connect(g).connect(master); s.start(delay ? c.currentTime + delay : 0); return s;
}
let ctx = null, muted = false, master = null;
function ac() {
  if (muted) return null;
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C || !sfx.primed) return null;
    ctx = new C(); master = ctx.createGain(); master.gain.value = 0.6; master.connect(ctx.destination); load(ctx); }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}
function tone(freq, dur, { type = "sine", gain = 0.3, slide = 0, delay = 0 } = {}) {
  const c = ac(); if (!c) return; const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, { gain = 0.3, hp = 800, lp = 6000, delay = 0 } = {}) {
  const c = ac(); if (!c) return; const t = c.currentTime + delay, n = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(), h = c.createBiquadFilter(), l = c.createBiquadFilter(), g = c.createGain();
  s.buffer = buf; h.type = "highpass"; h.frequency.value = hp; l.type = "lowpass"; l.frequency.value = lp; g.gain.value = gain;
  s.connect(h).connect(l).connect(g).connect(master); s.start(t);
}
export const sfx = {
  primed: false,
  prime() { sfx.primed = true; ac(); },
  setMuted(m) { muted = !!m; if (muted && ctx) ctx.suspend().catch(() => {}); },
  tap() { play("tap") || noise(0.05, { gain: 0.08, hp: 1200, lp: 4500 }); },   /* 파일을 아직 못 받았을 때도 삑 소리 대신 종이 스침 */
  correct() { play("correct") || (tone(660, 0.09, { type: "triangle", gain: 0.18 }), tone(990, 0.12, { type: "triangle", gain: 0.16, delay: 0.07 })); },
  wrong() { play("wrong") || tone(220, 0.22, { type: "square", gain: 0.08, slide: 0.6 }); },
  clash() { play("clash") || (noise(0.12, { gain: 0.35, hp: 1500 }), tone(320, 0.18, { type: "triangle", gain: 0.2, slide: 0.5 })); },
  /* 맞는 소리는 공격 종류마다 따로(2026-12-23 큐 양). power 0~1 = 한 방의 세기: 셀수록 크고 낮게, 큰 한 방(heavy)은 묵직한 소리를 겹친다 */
  hit(kind, power = 0.5, heavy = false) {
    const k = FILES["hit" + kind] ? "hit" + kind : "hit", o = { rate: 1.08 - 0.16 * power, gain: 0.7 + 0.3 * power };
    if (heavy) play("hitHeavy");
    play(k, o) || play("hit", o) || (noise(0.09, { gain: 0.3, hp: 300, lp: 2500 }), tone(140, 0.14, { type: "sine", gain: 0.3, slide: 0.5 }));
  },
  stagger() { play("stagger") || tone(500, 0.25, { type: "sawtooth", gain: 0.06, slide: 0.4 }); },
  /* 도서관 탭 바꾸기: 나무 서랍이 그륵 열리는 소리(2026-12-05 큐 양, 책장 넘기는 소리 대신) */
  drawer() { play("drawer") || noise(0.28, { gain: 0.3, hp: 120, lp: 1400 }); },
  /* 책갈피 메뉴 펼치기: 작은 수첩 한 장 넘기는 소리(2026-12-09 큐 양, 기계음 같던 탭 대신) */
  bookmark() { play("bookmark") || noise(0.12, { gain: 0.18, hp: 900, lp: 5000 }); },
  /* 화로에 책 태우기: 불이 확 붙어 타닥거리는 소리(2026-12-09 큐 양, 책 펼치는 소리 대신) */
  burn(gain = 1) { play("burn", { gain }) || (noise(0.5, { gain: 0.3, hp: 200, lp: 3000 }), noise(0.08, { gain: 0.2, hp: 2000, lp: 8000, delay: 0.3 })); },
  /* 책·기프트가 칸에 꽂힐 때: 나무 타격음을 작고 높게 */
  slot() { play("hit타격", { rate: 1.5, gain: 0.4 }) || noise(0.05, { gain: 0.16, hp: 200, lp: 1800 }); },
  /* ---------- 책 펼치는 소리 하나로 돌려쓰던 자리들(2026-12-25 큐 양) ---------- */
  /* 전투 입장: 책장이 촤르륵 넘어가고 묵직한 표지가 젖혀져 닿는다 */
  enter() { play("enterPages", { delay: 0.1 }) || noise(0.4, { gain: 0.2, hp: 700, lp: 5000, delay: 0.1 }); play("enter", { delay: 0.26 }); },
  /* 같은 손님 재도전: 두꺼운 종이 한 장 휙 */
  reopen() { play("reopen") || noise(0.15, { gain: 0.2, hp: 500, lp: 5000 }); },
  /* 적 쓰러짐: 낱장이 흩어져 바닥에 내려앉는다 */
  fall() { play("fall") || noise(0.6, { gain: 0.2, hp: 900, lp: 6000 }); },
  /* 각인 고르기가 뜰 때: 책이 권수만큼 탁·탁·탁 놓인다 */
  offer(n = 3) { for (let i = 0; i < n; i++) play("offer", { delay: i * 0.1, gain: 0.85 + i * 0.07 }) || noise(0.05, { gain: 0.16, hp: 200, lp: 1800, delay: i * 0.1 }); },
  /* 각인을 고를 때: 책장에 꾹 눌러 찍는다 */
  seal() { play("seal") || tone(120, 0.16, { gain: 0.3, slide: 0.6 }); },
  /* 화로 소각 컷신의 시작: 책이 떠오르는 낮은 바람 */
  lift() { play("lift") || noise(0.7, { gain: 0.16, hp: 100, lp: 1200 }); },
  /* 보스 책 합쳐짐: 낱장 소용돌이 → 번쩍일 때 큰 책이 쿵 닫힘(fx.js mergeBooks 의 flash 2.8초). 돌려준 함수를 부르면 멈춘다(탭 = 건너뛰기) */
  merge() { const on = [play("merge", { delay: 0.5 }), play("mergeClose", { delay: 2.81 })]; return () => on.forEach(s => { if (s && s.stop) try { s.stop(); } catch (e) {} }); },
  /* 전투 컷신(stage/cutscene.js): 책장 바람이 임 / 큰 일격의 기운이 몸에 쿵 들어감 / 띄운 책장이 펼쳐짐 / 낱장 고리를 움켜쥠. 있는 소리를 낮게 다시 쓴다 */
  /* 시전 컷신(castpage.js): 책장이 돌며 떠오름 · 적의 책장이 내리찍힘 · 주사위가 하나씩 찍힘(점점 높게) · 화면으로 달려듦 */
  castPage() { play("lift", { rate: 1.4, gain: 0.8 }) || noise(0.4, { gain: 0.14, hp: 200, lp: 2200 }); },
  castFoe() { play("lift", { rate: 0.95, gain: 0.8 }) || noise(0.3, { gain: 0.14, hp: 120, lp: 1200 }); },
  castLand() { play("slab", { rate: 0.85 }) || tone(70, 0.3, { gain: 0.3, slide: 0.6 }); },
  castDie1() { play("seal", { rate: 1.25, gain: 0.55 }) || tone(170, 0.1, { gain: 0.2, slide: 0.7 }); }, castDie2() { play("seal", { rate: 1.4, gain: 0.55 }) || tone(200, 0.1, { gain: 0.2, slide: 0.7 }); }, castDie3() { play("seal", { rate: 1.55, gain: 0.6 }) || tone(230, 0.1, { gain: 0.2, slide: 0.7 }); },
  castGo() { play("enterPages", { rate: 1.45, gain: 0.8 }) || noise(0.3, { gain: 0.2, hp: 700, lp: 5000 }); },
  cutWhirl() { play("lift", { rate: 0.8, gain: 0.9 }) || noise(0.9, { gain: 0.14, hp: 120, lp: 1300 }); },   /* 각인: 카메라가 사서를 휘감음 */
  /* 각인: 남은 책을 한 권씩 삼킴(갈수록 높게) / 넘칠 듯 떪 / 온몸으로 탁 덮음 */
  cutGulp1() { play("imGulp") || noise(0.12, { gain: 0.2, hp: 300, lp: 2500 }); }, cutGulp2() { play("imGulp", { rate: 1.18, gain: 1.1 }) || noise(0.12, { gain: 0.24, hp: 400, lp: 3000 }); },
  cutFull() { play("imFull") || noise(0.3, { gain: 0.14, hp: 700, lp: 5000 }); },
  cutTake() { play("imShut") || tone(140, 0.16, { gain: 0.26, slide: 0.6 }); },
  /* 우두머리의 책: 떠오르며 떪 / 바닥에 내리꽂혀 펼쳐지고 책장이 촤르륵 */
  bossWind() { play("bossWind") || noise(0.4, { gain: 0.14, hp: 300, lp: 2500 }); },
  bossLand() { play("bossLand") || (tone(70, 0.3, { gain: 0.34, slide: 0.5 })); }, bossPages() { play("bossPages") || noise(0.5, { gain: 0.2, hp: 700, lp: 5000 }); },
  /* 희귀 책장 연출(page-rigs.js): 돌 석판이 내려앉음 / 서류를 탁 추려 모음 */
  slab() { play("slab") || tone(80, 0.3, { gain: 0.35, slide: 0.6 }); },
  gather() { play("gather") || noise(0.06, { gain: 0.2, hp: 500, lp: 4000 }); },
  /* 화면 옮기기: 손님 서류철 열기 / 뒤로 = 색인 카드 도로 꽂기 / 접대 = 책장 사다리 굴리기 / 층 고르기 = 나무 계단 디딤 / 도서관 = 나무 문 / 달의 계시 = 망원경 태엽 / 내 서고 = 펜으로 쓰기 */
  guest() { play("guest") || noise(0.14, { gain: 0.16, hp: 400, lp: 3500 }); },
  back() { play("back") || noise(0.1, { gain: 0.14, hp: 700, lp: 4000 }); },
  floors() { play("floors") || noise(0.3, { gain: 0.2, hp: 100, lp: 1200 }); },
  floor() { play("floor") || noise(0.08, { gain: 0.22, hp: 80, lp: 900 }); },
  library() { play("library") || noise(0.2, { gain: 0.2, hp: 100, lp: 1500 }); },
  moon() { play("moon") || noise(0.05, { gain: 0.12, hp: 2000, lp: 6000 }); },
  /* 결과 화면의 별: 거푸집에 박힘 / 모자라 식음 */
  starSet() { play("starSet") || tone(96, 0.22, { gain: 0.32, slide: 0.6 }); },
  starDrop(k = 0) { play("starDrop", { rate: 0.85 + 0.4 * k, gain: 0.7 + 0.3 * k }) || noise(0.05, { gain: 0.1, hp: 1500, lp: 6000 }); },   /* 빛 조각이 별에 녹아듦. 찰수록 높게 */
  starFade() { play("starFade") || noise(0.6, { gain: 0.14, hp: 1500, lp: 6000 }); },
  own() { play("own") || noise(0.2, { gain: 0.1, hp: 1500, lp: 6000 }); },
};
for (const [n] of RIGS) sfx["rig-" + n] = () => { play("rig-" + n) || noise(0.05, { gain: 0.12, hp: 400, lp: 3500 }); };
/* 동료를 돕는 책장(stage/party-act.js): 순간마다 하나씩. 상자 열림·닫힘 / 상자에서 튀어나옴 / 책장이 갈라짐·날아감·받음 / 힘을 던짐·받아 쥠 / 사본 펼침·바스라짐 */
for (const n of Object.keys(FILES).filter(k => /^(party|garden|die)-/.test(k))) sfx[n] = () => { play(n) || noise(0.06, { gain: 0.12, hp: 300, lp: 3500 }); };
["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, () => sfx.prime(), { capture: true, passive: true, once: false }));
/* 화면이 가려지면 효과음 컨텍스트도 쉬게(백그라운드 재생 금지, 2026-12-12) */
document.addEventListener("visibilitychange", () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else if (!muted) ctx.resume().catch(() => {}); });
