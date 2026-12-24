/* 효과음: 도서관 소리(종이·나무, ElevenLabs로 만든 assets/audio/sfx/*.mp3, 프롬프트는 tools/sfx/prompts.json).
   첫 사용자 입력 뒤에 AudioContext 를 만들고 파일을 받는다(브라우저 규칙). 파일이 아직 없으면 예전 합성음으로 대신한다.
   sfx.tap() clash() hit() book() drawer() bookmark() burn() stagger() wrong() correct(), sfx.setMuted(bool) */
const FILES = { tap: ["tap-1", "tap-2", "tap-3"], correct: ["correct"], wrong: ["wrong"], clash: ["correct"], hit: ["hit"], hit참격: ["hit-slash-1", "hit-slash-2"], hit관통: ["hit-pierce-1", "hit-pierce-2"], hit타격: ["hit-blunt-1", "hit-blunt-2"], hitHeavy: ["hit-heavy"], stagger: ["stagger"], book: ["book"], drawer: ["drawer"], bookmark: ["bookmark"], burn: ["burn"] };
/* 합 들어갈 때(clash)도 정답과 같은 핑거스냅(2026-11-20 큐 양: 둔탁한 나무 소리 대신) */
const VOL = { tap: 0.15, correct: 0.8, wrong: 0.9, clash: 0.75, hit: 0.8, hit참격: 0.8, hit관통: 0.85, hit타격: 0.9, hitHeavy: 0.9, stagger: 0.7, book: 0.8, drawer: 0.7, bookmark: 0.6, burn: 0.85 };   // 소리별 크기(탭은 자주 나니 작게)
const bufs = {}; let loading = false, lastTap = -1;
function load(c) {
  if (loading) return; loading = true;
  for (const list of Object.values(FILES)) for (const n of list)
    fetch(new URL(`../../assets/audio/sfx/${n}.mp3`, import.meta.url)).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
      .then(a => c.decodeAudioData(a)).then(b => { bufs[n] = b; }).catch(() => {});
}
/* 파일 소리를 낸다. 낼 수 있으면 true(못 내면 호출한 쪽이 합성음으로 대신) */
function play(kind, { rate = 1, gain = 1 } = {}) {
  const c = ac(); if (!c) return true;
  let list = FILES[kind].filter(n => bufs[n]); if (!list.length) return false;
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && i === lastTap) i = (i + 1) % list.length; if (kind === "tap") lastTap = i;
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = bufs[list[i]];
  s.playbackRate.value = rate * (0.94 + Math.random() * 0.12);   // 같은 소리가 반복돼도 덜 기계적으로
  g.gain.value = VOL[kind] * gain; s.connect(g).connect(master); s.start(); return true;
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
  book() { play("book") || (tone(523, 0.18, { gain: 0.16 }), tone(784, 0.25, { gain: 0.14, delay: 0.1 }), tone(1046, 0.35, { gain: 0.12, delay: 0.2 })); },
};
["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, () => sfx.prime(), { capture: true, passive: true, once: false }));
/* 화면이 가려지면 효과음 컨텍스트도 쉬게(백그라운드 재생 금지, 2026-12-12) */
document.addEventListener("visibilitychange", () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else if (!muted) ctx.resume().catch(() => {}); });
