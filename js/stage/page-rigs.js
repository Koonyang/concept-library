/* 개념의 서고 — 희귀 책장 전용 연출 표(2026-12-25 작업장). 부품·큐 설명은 compose.js 머리글.
   한 책장 = 한 문장짜리 그림: 부품이 "무엇을 하는지" 가 보여야 한다(번쩍임 되풀이 금지). 주사위마다 다른 역할, 맺음은 짧게(빠른 템포).
   자리 at=[옆, 높이, 앞]. 옆은 상대 몸 반지름의 배수(− = 화면 왼쪽), 높이는 상대 키의 비율, 앞 = 카메라 쪽 */
import { PAGE_RIGS, composeRig } from "./compose.js";
const PI = Math.PI, show = (part, ms, v) => ["show", { part, ms, ...v }], move = (part, ms, v) => ["move", { part, ms, ...v }], hide = (part, ms = 200) => ["hide", { part, ms }];
const at = (t, q) => [t, ...q], hold = ms => ["hold", { ms }], shake = amp => ["shake", { amp }], burst = (p, n = 8, v) => ["burst", { at: p, n, spread: 0.8, ...v }], flash = (p, size = 0.55, v) => ["flash", { at: p, size, ...v }], glow = (p, size = 0.6, v) => ["glow", { at: p, size, ...v }], wave = v => ["wave", { size: 2.2, ...v }], sound = name => ["sound", { name }], ghost = (who, v) => ["ghost", { who, ...v }], shatter = (part, v) => ["shatter", { part, ...v }];
const GOLD = 0xf0c25e, IRON = 0xb4c0cf, PAPER = 0xf1e6c8, INK = 0x2a2540, WOOD = 0x7a5236;
const rig = (ids, spec) => { for (const id of [].concat(ids)) PAGE_RIGS[id] = composeRig({ scale: 0.8, lit: 1, ...spec }); };

/* 개념의 정점(참격): 펜촉이 위에서 내려와 한 줄을 긋고 → 줄 끝에 마침표가 박힘 */
rig("apex", { color: 0xffe9b0, edge: 0xffffff,
  parts: { nib: { shape: "nail", size: 0.62, at: [-1.2, 0.95, 1.2], rot: [0, 0, -0.5], color: 0x3a3558, metal: 0.8 }, line: { shape: "slash", size: 0.95, at: [0, 0.56, 1.15], rot: [0, 0, -0.28], glow: true, color: 0xd98a2a }, dot: { shape: "ball", size: 0.16, at: [0.95, 0.36, 1.2], color: 0xffd98a } },
  start: [at(0, ["cam", { k: 0.95 }]), at(0, wave())],
  beats: [[at(0, show("nib", 150, { from: [-1.35, 1.45, 1.2] })), at(150, move("nib", 170, { to: [0.95, 0.72, 1.2], rot: [0, 0, 0.1], ease: "in" })), at(180, show("line", 150, { grow: 0.3 })), at(300, ghost("foe", { ms: 420, drift: 0.22 })), at(310, shake(0.1)), at(310, hold(280))]],
  finish: [at(0, move("nib", 110, { to: [0.95, 0.98, 1.2] })), at(110, move("nib", 90, { to: [0.95, 0.66, 1.2], ease: "in" })), at(190, show("dot", 90, { grow: 2.4 })), at(200, sound("rig-dot")), at(200, shake(0.13)), at(200, burst([0.95, 0.4, 1.3], 12)), at(200, ["light", {}]), at(320, hide("line", 260)), at(330, hide("nib"))], finishMs: 520 });

/* 형법 제10조(방어·타격): 돌기둥 넷이 솟아 막아 세우고 → 조문 석판이 위에 얹혀 내려찍음 */
rig("article-ten", { color: 0xffe2a0, edge: 0xfff6da,
  parts: { p0: { shape: "pillar", size: 0.95, at: [-1.3, 0.47, 0.35], color: 0xd8cfbd, metal: 0.05 }, p1: { shape: "pillar", size: 0.95, at: [-0.8, 0.47, -0.9], color: 0xd8cfbd, metal: 0.05 }, p2: { shape: "pillar", size: 0.95, at: [0.8, 0.47, -0.9], color: 0xd8cfbd, metal: 0.05 }, p3: { shape: "pillar", size: 0.95, at: [1.3, 0.47, 0.35], color: 0xd8cfbd, metal: 0.05 }, slab: { shape: "slab", size: 1.0, at: [0, 1.04, -0.1], color: 0xc9b88f, metal: 0.1 } },
  start: [at(0, ["cam", { k: 0.95 }])],
  beats: [["p0", "p3", "p1", "p2"].flatMap((p, i) => { const x = [-1.3, 1.3, -0.8, 0.8][i], z = i < 2 ? 0.35 : -0.9; return [at(i * 70, show(p, 150, { from: [x, -0.4, z], ease: "back" })), at(i * 70 + 110, shake(0.035))]; }).concat([at(330, wave()), at(0, sound("rig-pillars")), at(330, hold(240))]),
    [at(0, show("slab", 200, { from: [0, 1.75, -0.1] })), at(230, move("slab", 90, { to: [0, 1.02, -0.1], ease: "in" })), at(315, shake(0.12)), at(315, burst([0, 0.95, 1], 12)), at(315, hold(260))]],
  lose: [at(0, show("slab", 140, { from: [0, 1.6, -0.1] })), at(200, shatter("slab", { color: 0xb9a87f, n: 8 }))],
  finish: [at(0, move("slab", 120, { to: [0, 1.2, -0.1] })), at(120, move("slab", 80, { to: [0, 0.86, 0.1], ease: "in" })), at(195, shake(0.16)), at(195, wave({ size: 3 })), at(195, sound("slab")), ...["p0", "p1", "p2", "p3"].map((p, i) => at(200 + i * 25, shatter(p, { color: 0xe6dcc6, n: 5 }))), at(200, ["light", {}])], finishMs: 520 });

/* 비례의 저울(방어·관통): 저울대가 떠올라 받아낸 무게만큼 기울고 → 기운 접시가 같은 무게로 되돌아 내려침 */
const scaleParts = { post: { shape: "beam", size: 1.0, at: [0, 0.72, -0.75], color: GOLD, metal: 0.35 }, beam: { shape: "bar", size: 0.85, at: [0, 1.16, -0.75], color: GOLD, metal: 0.35 }, l: { shape: "disc", size: 0.4, at: [-1.2, 0.82, -0.75], color: 0xe8c878, metal: 0.35 }, r: { shape: "disc", size: 0.4, at: [1.2, 0.82, -0.75], color: 0xe8c878, metal: 0.35 } };
rig("proportion-scale", { color: 0xffdf90, edge: 0xfff4cf, parts: scaleParts,
  beats: [[...["post", "beam", "l", "r"].map((p, i) => at(i * 45, show(p, 190, { grow: 0.6 }))), at(260, move("beam", 200, { rot: [0, 0, 0.26], ease: "back" })), at(260, move("l", 200, { to: [-1.18, 0.62, -0.75], ease: "back" })), at(260, move("r", 200, { to: [1.18, 1.0, -0.75], ease: "back" })), at(300, glow([-1.18, 0.7, 1.2], 0.5)), at(320, hold(200))],
    [at(0, show("beam", 60)), at(0, show("l", 60)), at(0, show("r", 60)), at(60, move("beam", 150, { rot: [0, 0, -0.32], ease: "in" })), at(60, move("l", 150, { to: [-1.18, 1.08, -0.75] })), at(60, move("r", 150, { to: [0.75, 0.62, 0.7], ease: "in" })), at(200, shake(0.1)), at(200, burst([0.6, 0.6, 0.8], 10)), at(200, sound("rig-scale-tip")), at(200, hold(240))]],
  lose: [at(0, show("r", 140, { grow: 0.6 })), at(180, shatter("r"))],
  finish: [at(0, move("beam", 220, { rot: [0, 0, 0], ease: "back" })), at(0, move("l", 220, { to: [-1.2, 0.82, -0.75], ease: "back" })), at(0, move("r", 220, { to: [1.2, 0.82, -0.75], ease: "back" })), at(240, glow([0, 1.1, 1.2], 0.7)), at(240, sound("rig-scale-level"))], finishMs: 380 });

/* 복수 아닌 예방(참격·참격): 엇갈린 두 번의 벤 자국이 울타리(X)로 남아 다시 못 오게 막음 */
rig(["prevention-not-revenge", "armed-night"], { color: 0xbfe0ff, edge: 0xf2faff,
  parts: { a: { shape: "slash", size: 1.25, at: [0, 0.56, 1.15], rot: [0, 0, 0.75], glow: true, color: 0x2f78c8 }, b: { shape: "slash", size: 1.25, at: [0, 0.56, 1.2], rot: [0, 0, -0.75], glow: true, color: 0x2f78c8 }, ka: { shape: "sabre", size: 0.8, at: [-1.1, 0.2, 1.2], rot: [0, 0, 0.78], color: IRON, metal: 0.5 }, kb: { shape: "sabre", size: 0.8, at: [1.1, 0.2, 1.25], rot: [0, 0, -0.78], color: IRON, metal: 0.5 } },
  beats: [[at(0, show("ka", 110, { from: [-1.6, -0.1, 1.2] })), at(110, move("ka", 130, { to: [1.05, 0.95, 1.2], ease: "in" })), at(140, show("a", 110, { grow: 0.4 })), at(230, hide("ka", 150)), at(230, shake(0.07)), at(230, hold(200))],
    [at(0, show("kb", 110, { from: [1.6, -0.1, 1.25] })), at(110, move("kb", 130, { to: [-1.05, 0.95, 1.25], ease: "in" })), at(140, show("b", 110, { grow: 0.4 })), at(230, hide("kb", 150)), at(230, shake(0.09)), at(230, burst([0, 0.56, 1.3], 10)), at(230, hold(240))]],
  lose: [at(0, show("ka", 110, { from: [-1.6, -0.1, 1.2] })), at(150, shatter("ka", { color: 0xaab6c4 }))],
  finish: [at(0, move(  "a", 130, { grow: 1.22 })), at(0, move("b", 130, { grow: 1.22 })), at(130, move("a", 90, { grow: 0.9, ease: "in" })), at(130, move("b", 90, { grow: 0.9, ease: "in" })), at(220, flash([0, 0.56, 1.2], 0.6)), at(220, ghost("foe", { ms: 420 })), at(220, shake(0.1))], finishMs: 420 });

/* 한계 억제(타격·회피): 층계가 한 칸씩 쌓여 앞을 막고 → 옆으로 물러난 자리에 마지막 칸이 닫힘 */
rig("marginal-brake", { color: 0xffc58a, edge: 0xffe6c8,
  parts: { s0: { shape: "slab", size: 0.7, at: [0, 0.09, 1.3], color: 0x9a7d5e, metal: 0.05 }, s1: { shape: "slab", size: 0.58, at: [0, 0.24, 1.2], color: 0xb08f6c, metal: 0.05 }, s2: { shape: "slab", size: 0.46, at: [0, 0.37, 1.1], color: 0xc5a27c, metal: 0.05 }, top: { shape: "plate", size: 0.62, at: [0, 0.82, 1.05], color: 0xd08a5a, metal: 0.2 } },
  beats: [["s0", "s1", "s2"].flatMap((p, i) => [at(i * 110, show(p, 120, { from: [i % 2 ? 2 : -2, [0.09, 0.24, 0.37][i], [1.3, 1.2, 1.1][i]], ease: "out" })), at(i * 110 + 100, shake(0.04 + i * 0.02)), at(i * 110 + 100, sound("rig-step"))]).concat([at(330, hold(220))]),
    [at(0, ghost("user", { n: 2 })), at(60, show("top", 210, { from: [0, 1.6, 1.05], ease: "in" })), at(270, shake(0.07)), at(270, wave()), at(270, hold(200))]],
  lose: [at(0, show("s0", 130, { from: [-2, 0.09, 1.3] })), at(170, shatter("s0", { color: 0xb08f6c }))],
  finish: [at(0, move("top", 130, { to: [0, 0.72, 1.3], rot: [-0.25, 0, 0], ease: "in" })), at(130, burst([0, 0.6, 1.4], 10)), at(130, shake(0.1)), at(220, hide(null, 220))], finishMs: 380 });

/* 잡힐 확률(관통): 조준 고리 셋이 차례로 좁혀 들어와 겹친 순간 한가운데로 바늘이 박힘 */
rig(["catch-chance", "intent-to-defame"], { color: 0xff8f7a, edge: 0xffe0d8,
  parts: { h0: { shape: "hoop", size: 0.95, at: [0, 0.56, 1.1], glow: true, color: 0xa8402c }, h1: { shape: "hoop", size: 0.62, at: [0, 0.56, 1.15], glow: true, color: 0xb84a30 }, h2: { shape: "hoop", size: 0.3, at: [0, 0.56, 1.2], glow: true, color: 0xd05a38 }, needle: { shape: "nail", size: 0.8, at: [0, 0.62, 1.2], rot: [0.9, 0, -0.75], color: 0xd8dde6, metal: 0.9 } },
  beats: [[at(0, show("h0", 150, { from: [-0.9, 0.7, 1.1], grow: 1.9 })), at(70, show("h1", 160, { from: [0.8, 0.4, 1.15], grow: 2.1 })), at(140, show("h2", 170, { from: [0, 0.95, 1.2], grow: 2.6 })), at(300, sound("rig-aim")), at(300, hold(260)), at(330, show("needle", 90, { from: [-1.6, 1.25, 1.6], ease: "in" })), at(410, shake(0.11)), at(410, burst([0, 0.56, 1.25], 12)), at(410, wave())]],
  lose: [at(0, show("h0", 150, { grow: 1.9 })), at(190, hide("h0", 180))],
  finish: [at(0, move("h0", 130, { grow: 0.35, ease: "in" })), at(0, move("h1", 130, { grow: 0.5, ease: "in" })), at(130, flash([0, 0.56, 1.25], 0.55)), at(130, ghost("foe", { ms: 380 })), at(160, hide(["h0", "h1", "h2"], 200))], finishMs: 360 });

/* 등 뒤의 거울(방어): 거울이 등 뒤에서 떠올라 상대를 비추고 → 비친 모습이 되돌아 나와 깨짐 */
rig("mirror-turn", { color: 0xb8e6ff, edge: 0xffffff,
  parts: { glass: { shape: "plate", size: 1.15, at: [0, 0.6, -1.15], color: 0x9fc4dc, metal: 0.95 }, rim: { shape: "frame", size: 1.25, at: [0, 0.6, -1.1], color: GOLD, metal: 0.8 } },
  beats: [[at(0, show("rim", 220, { from: [0, 0.1, -1.15] })), at(40, show("glass", 240, { from: [0, 0.1, -1.2] })), at(260, glow([0, 0.75, -0.9], 0.9)), at(280, ghost("foe", { ms: 560, drift: 0.5 })), at(290, sound("rig-mirror")), at(290, hold(300))]],
  lose: [at(0, show("glass", 180)), at(220, shatter("glass"))],
  finish: [at(0, move("glass", 120, { grow: 1.12 })), at(120, shatter("glass", { n: 14, spread: 1.3 })), at(120, shake(0.08)), at(170, hide("rim", 240))], finishMs: 400 });

/* 닫힌 철문 앞에서(타격·관통): 철문 두 짝이 닫히고 → 문틈으로 쇠꼬챙이가 뚫고 들어감 */
rig(["closed-gate", "night-entry-robbery"], { color: 0xffb27a, edge: 0xffe2c4,
  parts: { l: { shape: "gate", size: 1.05, at: [-0.72, 0.54, 1.0], color: 0x707b8a, metal: 0.45 }, r: { shape: "gate", size: 1.05, at: [0.72, 0.54, 1.0], color: 0x707b8a, metal: 0.45 }, bolt: { shape: "bar", size: 0.8, at: [0, 0.58, 1.3], color: 0xb98a4a, metal: 0.8 }, pick: { shape: "sabre", size: 1.0, at: [0, 0.58, 1.6], rot: [0, 0, -PI / 2], color: 0xd2d8e0, metal: 0.5 } },
  beats: [[at(0, show("l", 130, { from: [-2.2, 0.56, 1.1], ease: "in" })), at(0, show("r", 130, { from: [2.2, 0.56, 1.1], ease: "in" })), at(125, shake(0.09)), at(125, sound("rig-gate")), at(170, show("bolt", 110, { from: [-1.2, 0.58, 1.3] })), at(280, sound("rig-bolt")), at(280, hold(220))],
    [at(0, show("pick", 140, { from: [-2.6, 0.58, 1.6] })), at(140, move("pick", 90, { to: [0.5, 0.58, 1.5], ease: "in" })), at(215, shake(0.11)), at(215, burst([0.1, 0.58, 1.6], 12)), at(215, shatter("bolt", { color: 0xe0b070, n: 6 })), at(215, hold(240))]],
  lose: [at(0, show("l", 130, { from: [-2.2, 0.56, 1.1] })), at(170, shatter("l", { color: 0x8a93a0, n: 7 }))],
  finish: [at(0, move("l", 200, { to: [-1.7, 0.5, 1.1], rot: [0, -0.9, 0.12] })), at(0, move("r", 200, { to: [1.7, 0.5, 1.1], rot: [0, 0.9, -0.12] })), at(60, glow([0, 0.55, 1], 0.8)), at(180, hide(null, 220))], finishMs: 380 });

/* 담합의 그물(타격·타격): 양쪽에서 같은 고리가 하나씩 걸리고 → 그물코가 한꺼번에 조여듦 */
rig(["bid-collusion", "others-possession"], { color: 0xd9b8ff, edge: 0xf6eaff,
  parts: { a: { shape: "band", size: 0.98, at: [0, 0.76, 0], rot: [0.3, 0, 0.42], color: 0x8f74b8, metal: 0.6 }, b: { shape: "band", size: 0.98, at: [0, 0.38, 0], rot: [0.3, 0, -0.42], color: 0x8f74b8, metal: 0.6 }, lock: { shape: "gem", size: 0.2, at: [0, 0.57, 1.35], color: GOLD, metal: 0.7 } },
  beats: [[at(0, show("a", 260, { from: [-1.6, 0.95, 0], grow: 1.8, ease: "in" })), at(260, shake(0.06)), at(260, sound("rig-hook")), at(260, hold(200))], [at(0, show("b", 260, { from: [1.6, 0.6, 0], grow: 1.8, ease: "in" })), at(260, shake(0.08)), at(260, sound("rig-hook")), at(260, hold(240))]],
  lose: [at(0, show("a", 200, { grow: 1.6 })), at(220, shatter("a"))],
  finish: [at(0, show("lock", 130, { grow: 2.2 })), at(120, move("a", 110, { grow: 0.8, ease: "in" })), at(120, move("b", 110, { grow: 0.8, ease: "in" })), at(220, flash([0, 0.57, 1.4], 0.5)), at(220, shake(0.1)), at(220, sound("rig-net")), at(220, hold(260))], finishMs: 440 });

/* 압박의 강도(타격·타격): 위아래 누름판이 다가와 끼우고 → 한 번 더 조여 납작하게 */
rig(["pressure-intensity", "extort-or-rob"], { color: 0xff9a6a, edge: 0xffdcc8,
  parts: { top: { shape: "disc", size: 0.95, at: [0, 1.18, 0], color: 0x8d95a0, metal: 0.5 }, screw: { shape: "pillar", size: 0.6, at: [0, 1.5, 0], color: 0xa9855a, metal: 0.8, spin: 0.9 }, base: { shape: "disc", size: 1.05, at: [0, 0.03, 0], color: 0x8d95a0, metal: 0.5 } },
  beats: [[at(0, show("base", 130)), at(40, show("top", 190, { from: [0, 1.8, 0], ease: "in" })), at(40, show("screw", 190, { from: [0, 2.12, 0], ease: "in" })), at(230, shake(0.07)), at(230, sound("rig-press")), at(230, hold(200))], [at(0, move("top", 160, { to: [0, 1.0, 0], ease: "in" })), at(0, move("screw", 160, { to: [0, 1.32, 0], ease: "in" })), at(155, shake(0.11)), at(155, wave()), at(155, burst([0, 0.95, 0.9], 10)), at(155, hold(250))]],
  lose: [at(0, show("top", 170, { from: [0, 1.8, 0] })), at(200, shatter("top", { color: 0x9aa1ab }))],
  finish: [at(0, move("top", 100, { to: [0, 0.9, 0], ease: "in" })), at(0, move("screw", 100, { to: [0, 1.22, 0], ease: "in" })), at(100, shake(0.12)), at(100, glow([0, 0.9, 0.9], 0.6)), at(190, hide(null, 230))], finishMs: 380 });

/* 심야 열람(관통): 달이 떠올라 비추고 → 달빛 한 줄이 필촉으로 모여 찌름 */
rig("night-study", { color: 0xc9d6ff, edge: 0xffffff,
  parts: { moon: { shape: "moon", size: 0.42, at: [-1.35, 1.12, 0.6], rot: [0, 0, 0.35], color: 0xe9e4c0, metal: 0.1 }, ray: { shape: "beam", size: 1.25, at: [-0.6, 0.82, 0.95], rot: [0, 0, 1.0], glow: true, color: 0x5468b8 }, nib: { shape: "sabre", size: 0.7, at: [0, 0.56, 1.15], rot: [0, 0, -2.1], color: 0xb9c4ee, metal: 0.8 } },
  beats: [[at(0, show("moon", 200, { from: [-1.35, 0.6, 0.6] })), at(60, glow([-1.35, 1.12, 0.5], 0.7)), at(190, show("ray", 130, { grow: 0.2 })), at(300, show("nib", 90, { from: [-1.2, 1.05, 1.1], ease: "in" })), at(385, shake(0.08)), at(385, burst([0.1, 0.55, 1.2], 9)), at(385, hold(220))]],
  finish: [at(0, hide(["ray", "nib"], 200)), at(60, move("moon", 240, { to: [-1.35, 1.3, 0.6] })), at(140, hide("moon", 240))], finishMs: 320 });

/* 전전두엽의 경고(타격): 경고 표지가 앞에 세워져 두 번 깜빡이고 → 표지째로 눌러 침 */
rig("prefrontal-warning", { color: 0xffc23a, edge: 0xfff0b8,
  parts: { sign: { shape: "star", size: 0.62, at: [0, 0.7, 1.25], color: 0xe0a52a, metal: 0.4 }, halo: { shape: "hoop", size: 0.85, at: [0, 0.7, 1.2], glow: true, color: 0xb87818 } },
  beats: [[at(0, show("sign", 160, { from: [0, 1.4, 1.25], ease: "back" })), at(150, show("halo", 90)), at(150, sound("rig-warn")), at(240, hide("halo", 60)), at(310, show("halo", 60)), at(310, sound("rig-warn")), at(390, move("sign", 80, { to: [0, 0.55, 0.95], grow: 1.25, ease: "in" })), at(465, shake(0.12)), at(465, burst([0, 0.55, 1.1], 12)), at(465, hold(240))]],
  lose: [at(0, show("sign", 160)), at(200, shatter("sign"))],
  finish: [at(0, move("halo", 200, { grow: 1.6 })), at(40, hide(null, 240))], finishMs: 300 });

/* 신뢰 구간(방어): 괄호 둘이 양옆에서 좁혀 오고 → 사이의 값 하나가 멈춰 섬 */
rig(["confidence-interval", "complaint-only"], { color: 0x9ff0d8, edge: 0xecfff9,
  parts: { l: { shape: "bracket", size: 0.95, at: [-1.3, 0.56, 1.1], color: 0x3f9c86, metal: 0.5 }, r: { shape: "bracket", size: 0.95, at: [1.3, 0.56, 1.1], rot: [0, 0, PI], color: 0x3f9c86, metal: 0.5 }, v: { shape: "ball", size: 0.15, at: [0, 0.56, 1.3], color: 0xeafff8 } },
  beats: [[at(0, show("l", 200, { from: [-2.6, 0.56, 1.1] })), at(0, show("r", 200, { from: [2.6, 0.56, 1.1] })), at(120, show("v", 100, { from: [-0.9, 0.56, 1.3] })), at(220, move("v", 90, { to: [0.6, 0.56, 1.3] })), at(310, move("v", 80, { to: [0, 0.56, 1.3] })), at(300, move("l", 110, { to: [-0.95, 0.56, 1.1], ease: "in" })), at(300, move("r", 110, { to: [0.95, 0.56, 1.1], ease: "in" })), at(405, sound("rig-bracket")), at(405, shake(0.05)), at(405, hold(240))]],
  lose: [at(0, show("l", 160, { from: [-2.6, 0.56, 1.1] })), at(200, shatter("l"))],
  finish: [at(0, glow([0, 0.56, 1.3], 0.6)), at(120, hide(null, 220))], finishMs: 300 });

/* 겹겹의 층(타격·관통·참격): 층판이 한 장씩 겹쳐 서고, 신호가 층을 지날 때마다 밝아져 마지막에 쏟아짐 */
rig(["many-layers", "forward-pass", "blame-backward"], { color: 0x8fd0ff, edge: 0xeaf8ff,
  parts: { l0: { shape: "plate", size: 0.72, at: [-1.5, 0.56, 1.0], rot: [0, 1.15, 0], color: 0x3f6f9c, metal: 0.4 }, l1: { shape: "plate", size: 0.86, at: [-0.85, 0.56, 1.1], rot: [0, 1.15, 0], color: 0x4f88b8, metal: 0.4 }, l2: { shape: "plate", size: 1.0, at: [-0.2, 0.56, 1.2], rot: [0, 1.15, 0], color: 0x68a6d6, metal: 0.4 }, sig: { shape: "ball", size: 0.17, at: [-2.2, 0.56, 1.35], glow: true, color: 0x3a8fd0 } },
  beats: [[at(0, show("l0", 150, { from: [-1.5, 1.2, 1.0] })), at(120, show("sig", 80)), at(180, move("sig", 130, { to: [-1.15, 0.56, 1.35], ease: "in" })), at(300, glow([-1.4, 0.56, 1.2], 0.5)), at(300, shake(0.05)), at(300, sound("rig-layer")), at(300, hold(180))],
    [at(0, show("l1", 150, { from: [-0.85, 1.2, 1.1] })), at(60, show("sig", 60)), at(160, move("sig", 130, { to: [-0.5, 0.56, 1.45], grow: 1.3, ease: "in" })), at(280, glow([-0.7, 0.56, 1.3], 0.6)), at(280, shake(0.07)), at(280, sound("rig-layer")), at(280, hold(200))],
    [at(0, show("l2", 150, { from: [-0.2, 1.2, 1.2] })), at(160, move("sig", 120, { to: [0.35, 0.56, 1.5], grow: 1.7, ease: "in" })), at(270, burst([0.3, 0.56, 1.4], 12)), at(270, shake(0.09)), at(270, hold(220))]],
  lose: [at(0, show("l0", 130)), at(160, shatter("l0", { n: 7 }))],
  finish: [at(0, ["light", {}]), at(0, flash([0.3, 0.56, 1.3], 0.6)), at(0, hide("sig", 140)), at(60, move("l0", 180, { to: [-0.6, 0.56, 1.0] })), at(60, move("l1", 180, { to: [-0.4, 0.56, 1.1] })), at(180, hide(null, 220))], finishMs: 400 });

/* 잘했어, 한 번 더(타격·회피): 톱니가 한 칸 돌아 쿡 치고 → 되돌아온 별 하나가 떠오름 */
rig("one-more-treat", { color: 0xffd76a, edge: 0xfff6d2,
  parts: { gear: { shape: "gear", size: 0.56, at: [-1.2, 0.5, 1.15], color: 0xb98d52, metal: 0.7 }, star: { shape: "star", size: 0.36, at: [0, 1.22, 0.9], color: 0xffcf4a, spin: 0.5 } },
  beats: [[at(0, show("gear", 170, { from: [-2, 0.5, 1.15] })), at(170, move("gear", 130, { rot: [0, 0, -0.9], to: [-0.85, 0.5, 1.15], ease: "back" })), at(260, shake(0.07)), at(260, burst([0, 0.5, 1.2], 8)), at(260, sound("rig-gear")), at(260, hold(180))], [at(0, ghost("user", { n: 2 })), at(40, show("star", 220, { from: [0, 0.5, 1.2], ease: "back" })), at(240, glow([0, 1.22, 0.9], 0.55)), at(240, hold(160))]],
  lose: [at(0, show("gear", 150)), at(190, shatter("gear", { color: 0xd8b078 }))],
  finish: [at(0, move("star", 220, { to: [0, 1.5, 0.9], grow: 1.3 })), at(150, hide(null, 220))], finishMs: 340 });

/* 안개 속의 한 걸음(방어): 발 디딜 돌 하나씩 나타나고, 화살표가 기울기 쪽을 가리킴 */
rig("step-in-fog", { color: 0xbcd6e6, edge: 0xffffff,
  parts: { s0: { shape: "disc", size: 0.36, at: [-1.7, 0.05, 1.2], color: 0x8fa6b4, metal: 0.05 }, s1: { shape: "disc", size: 0.36, at: [-0.8, 0.05, 1.45], color: 0x9fb6c4, metal: 0.05 }, s2: { shape: "disc", size: 0.42, at: [0.1, 0.05, 1.6], color: 0xb4cad6, metal: 0.05 }, arr: { shape: "arrow", size: 0.7, at: [0.1, 0.58, 1.35], rot: [0, 0, -0.5], color: 0x5f9cc0, metal: 0.4 } },
  beats: [["s0", "s1", "s2"].map((p, i) => at(i * 90, show(p, 130, { grow: 0.4, ease: "back" }))).concat([at(40, glow([-1.4, 0.2, 1.3], 0.7)), at(250, show("arr", 150, { from: [-1.2, 1.0, 1.35], ease: "back" })), at(390, shake(0.05)), at(390, sound("rig-stone")), at(390, hold(220))])],
  lose: [at(0, show("s0", 130)), at(170, shatter("s0", { color: 0xb4cad6, n: 6 }))],
  finish: [at(0, move("arr", 180, { to: [1.3, 0.3, 1.35], ease: "in" })), at(120, hide(null, 220))], finishMs: 320 });

/* 같은 때, 같은 곳(참격·타격): 시계 고리와 자리 고리가 따로 떠 있다가 → 한 점에서 겹침 */
rig(["same-time-same-place", "theft-time-assault-time"], { color: 0xa9c0ff, edge: 0xf0f4ff,
  parts: { time: { shape: "hoop", size: 0.72, at: [-1.1, 0.8, 1.15], color: 0x6c86d8, metal: 0.6 }, hand: { shape: "arrow", size: 0.34, at: [-1.1, 0.8, 1.25], rot: [0, 0, PI / 2], color: 0xe8edff, metal: 0.4 }, place: { shape: "gear", size: 0.56, at: [1.1, 0.34, 1.15], color: 0xc99a52, metal: 0.6 } },
  beats: [[at(0, show("time", 170, { grow: 1.5 })), at(60, show("hand", 140)), at(200, move("hand", 160, { rot: [0, 0, -PI / 3], ease: "back" })), at(320, sound("rig-clock")), at(320, hold(180))], [at(0, show("place", 180, { from: [2.2, 0.1, 1.15] })), at(180, shake(0.06)), at(180, hold(200))]],
  lose: [at(0, show("time", 150)), at(180, shatter("time"))],
  finish: [at(0, move("time", 160, { to: [0, 0.56, 1.15], ease: "in" })), at(0, move("hand", 160, { to: [0, 0.56, 1.25], ease: "in" })), at(0, move("place", 160, { to: [0, 0.56, 1.1], ease: "in" })), at(155, flash([0, 0.56, 1.25], 0.6)), at(155, shake(0.11)), at(155, wave()), at(155, sound("rig-overlap")), at(155, hold(240)), at(260, hide(null, 220))], finishMs: 460 });

/* 최대 다수의 최대 행복(참격·방어): 별이 하나씩 켜져 상대를 에워싸고 → 별빛이 이어져 울타리가 됨 */
const starAt = i => { const a = i / 5 * PI * 2 + 0.3; return [Math.cos(a) * 1.35, 0.62 + (i % 2) * 0.16, Math.sin(a) * 1.35]; };
rig("greatest-happiness", { color: 0xffe08a, edge: 0xfffbe0,
  parts: { ...Object.fromEntries([0, 1, 2, 3, 4].map(i => ["s" + i, { shape: "star", size: 0.24, at: starAt(i), color: [0xffd45a, 0xff9f7a, 0x9fe0a8, 0x8fc8ff, 0xe0a8ff][i], spin: 0.35 }])), ring: { shape: "band", size: 0.95, at: [0, 0.66, 0], glow: true, color: 0xb07a1a } },
  beats: [[...[0, 1, 2, 3, 4].flatMap(i => [at(i * 60, show("s" + i, 150, { from: [starAt(i)[0] * 0.2, 0.3, starAt(i)[2] * 0.2], ease: "back" }))]), at(120, sound("rig-stars")), at(330, burst([0, 0.6, 1.2], 8)), at(330, shake(0.07)), at(330, hold(200))], [at(0, show("ring", 260, { grow: 1.6, ease: "in" })), at(260, wave()), at(260, sound("rig-fence")), at(260, hold(220))]],
  lose: [at(0, show("s0", 140)), at(180, shatter("s0"))],
  finish: [...[0, 1, 2, 3, 4].map(i => at(i * 25, move("s" + i, 220, { to: [starAt(i)[0] * 0.6, 1.25, starAt(i)[2] * 0.6] }))), at(0, move("ring", 220, { to: [0, 1.25, 0], grow: 0.6 })), at(220, glow([0, 1.2, 0], 0.7)), at(240, hide(null, 220))], finishMs: 380 });

/* 피고인의 입증(관통·방어): 서류 석 장이 차례로 펴지고 → 도장이 꿰뚫듯 찍힘 */
rig(["defendant-burden", "protected-work"], { color: 0xffd9a0, edge: 0xfff4e0,
  parts: { p0: { shape: "page", size: 0.5, at: [-0.85, 0.6, 1.0], rot: [0, 0.3, 0.22], color: PAPER, metal: 0 }, p1: { shape: "page", size: 0.5, at: [0, 0.7, 1.15], color: PAPER, metal: 0 }, p2: { shape: "page", size: 0.5, at: [0.85, 0.6, 1.0], rot: [0, -0.3, -0.22], color: PAPER, metal: 0 }, seal: { shape: "coin", size: 0.26, at: [0, 0.66, 1.25], color: 0xc0392b, metal: 0.1 }, guard: { shape: "shield", size: 0.72, at: [0, 0.56, 1.35], color: 0x5f86b8, metal: 0.4 } },
  beats: [[at(0, show("p0", 140, { from: [0, 0.2, 1.1] })), at(70, show("p1", 140, { from: [0, 0.2, 1.1] })), at(140, show("p2", 140, { from: [0, 0.2, 1.1] })), at(270, show("seal", 90, { from: [0, 0.8, 2.2], grow: 2, ease: "in" })), at(350, sound("rig-verdict")), at(350, shake(0.09)), at(350, hold(220))],
    [at(0, show("guard", 180, { from: [0, 0.1, 1.35], ease: "back" })), at(180, shake(0.06)), at(180, flash([0, 0.6, 1.4], 0.45)), at(180, hold(200))]],
  lose: [at(0, show("p1", 140)), at(180, shatter("p1", { color: PAPER, n: 8 }))],
  finish: [at(0, move("p0", 160, { to: [0, 0.62, 1.1], rot: [0, 0, 0], ease: "in" })), at(0, move("p2", 160, { to: [0, 0.62, 1.12], rot: [0, 0, 0], ease: "in" })), at(160, sound("gather")), at(160, shake(0.07)), at(200, hide(null, 220))], finishMs: 360 });

/* 공무의 경계선(참격): 바닥에 선 하나가 그어지고 기둥이 서서 넘어오지 못하게 함 */
rig("public-duty-line", { color: 0xffe070, edge: 0xfffbd8,
  parts: { a: { shape: "pillar", size: 0.55, at: [-1.4, 0.27, 1.2], color: 0x3a4c78, metal: 0.4 }, b: { shape: "pillar", size: 0.55, at: [1.4, 0.27, 1.2], color: 0x3a4c78, metal: 0.4 }, t0: { shape: "bar", size: 1.05, at: [0, 0.4, 1.3], color: 0xf2c230, metal: 0.1 }, t1: { shape: "bar", size: 1.05, at: [0, 0.24, 1.3], color: 0xf2c230, metal: 0.1 }, cut: { shape: "slash", size: 1.1, at: [0, 0.6, 1.25], glow: true, color: 0xb0801c } },
  beats: [[at(0, show("a", 130, { from: [-1.4, -0.3, 1.2], ease: "back" })), at(60, show("b", 130, { from: [1.4, -0.3, 1.2], ease: "back" })), at(170, show("t0", 120, { from: [-1.8, 0.4, 1.3] })), at(220, show("t1", 120, { from: [1.8, 0.24, 1.3] })), at(320, show("cut", 100, { grow: 0.3 })), at(380, shake(0.09)), at(380, burst([0, 0.6, 1.3], 10)), at(380, sound("rig-tape")), at(380, hold(240))]],
  lose: [at(0, show("t0", 120)), at(160, shatter("t0"))],
  finish: [at(0, hide("cut", 180)), at(60, wave()), at(160, hide(null, 220))], finishMs: 340 });

/* 주거의 평온(방어·타격): 작은 집이 상대 앞에 내려앉아 막고 → 창에 불이 켜지며 밀어냄 */
rig("peace-of-dwelling", { color: 0xffcf8a, edge: 0xfff0d0,
  parts: { house: { shape: "house", size: 0.85, at: [0, 0.44, 1.15], color: 0xb5704a, metal: 0.05 }, lamp: { shape: "coin", size: 0.2, at: [0, 0.355, 1.24], glow: true, color: 0xd08a20 } },
  beats: [[at(0, show("house", 210, { from: [0, 1.5, 1.15], ease: "in" })), at(210, shake(0.08)), at(210, wave()), at(210, sound("rig-house")), at(210, hold(220))], [at(0, show("lamp", 110)), at(60, glow([0, 0.4, 1.3], 0.9)), at(150, move("house", 90, { grow: 1.14, ease: "in" })), at(235, shake(0.09)), at(235, burst([0, 0.4, 1.3], 10)), at(240, move("house", 110, { grow: 1 })), at(235, hold(220))]],
  lose: [at(0, show("house", 170)), at(210, shatter("house", { color: 0xd89a70 }))],
  finish: [at(0, ["light", { power: 4 }]), at(60, hide("lamp", 260)), at(140, hide("house", 260))], finishMs: 340 });

/* 속임과 압박의 이중주(참격·관통): 웃는 가면이 다가와 베고 → 뒤의 가시가 드러나 찌름 */
rig("deceit-and-pressure", { color: 0xe08aff, edge: 0xfbe8ff,
  parts: { mask: { shape: "shield", size: 0.5, at: [-0.5, 0.78, 1.3], rot: [0, 0.25, 0.12], color: 0xf0e6f4, metal: 0.1 }, eye: { shape: "slash", size: 0.24, at: [-0.5, 0.8, 1.45], glow: true, color: 0x9a3cc0 }, k0: { shape: "sabre", size: 0.72, at: [-0.7, 0.6, 1.0], rot: [0, 0, -1.9], color: 0x7a4c98, metal: 0.4 }, k1: { shape: "sabre", size: 0.72, at: [-0.7, 0.44, 1.0], rot: [0, 0, -1.57], color: 0x7a4c98, metal: 0.4 }, k2: { shape: "sabre", size: 0.72, at: [-0.7, 0.28, 1.0], rot: [0, 0, -1.24], color: 0x7a4c98, metal: 0.4 } },
  beats: [[at(0, show("mask", 220, { from: [-1.8, 0.9, 1.3] })), at(200, show("eye", 100)), at(300, ghost("foe", { ms: 380 })), at(300, shake(0.05)), at(300, hold(200))], [at(0, move("mask", 160, { to: [-1.0, 1.1, 1.2], rot: [0, 0.6, 0.7] })), at(0, hide("eye", 100)), ...[0, 1, 2].map(i => at(80 + i * 50, show("k" + i, 110, { from: [-2.2, [0.85, 0.44, 0.05][i], 1.0], ease: "in" }))), at(280, shake(0.1)), at(280, burst([0, 0.45, 1.1], 11)), at(280, hold(230))]],
  lose: [at(0, show("mask", 160)), at(200, shatter("mask", { color: 0xf0e6f4 }))],
  finish: [at(0, shatter("mask", { color: 0xf0e6f4, n: 8 })), at(60, move("k0", 140, { grow: 1.15 })), at(60, move("k1", 140, { grow: 1.15 })), at(60, move("k2", 140, { grow: 1.15 })), at(180, hide(null, 220))], finishMs: 340 });

/* 가까이서 기다린 공범(참격·관통): 그림자 하나가 먼저 베고 → 뒤에 숨어 있던 등불과 칼이 나옴 */
rig("waiting-accomplice", { color: 0x9fb0d8, edge: 0xe8eeff,
  parts: { a: { shape: "slash", size: 1.05, at: [0, 0.56, 1.15], rot: [0, 0, 0.4], glow: true, color: 0x44588c }, lamp: { shape: "gem", size: 0.2, at: [1.4, 0.85, -0.5], color: 0xffc860, metal: 0.1 }, k: { shape: "sabre", size: 0.85, at: [0.35, 0.5, 0.9], rot: [0, 0, 1.9], color: IRON, metal: 0.5 } },
  beats: [[at(0, ghost("user", { n: 3, ms: 480, drift: 0.45 })), at(140, show("a", 120, { grow: 0.4 })), at(230, shake(0.07)), at(230, hold(180))], [at(0, show("lamp", 170, { from: [1.4, 0.4, -0.5] })), at(60, glow([1.4, 0.85, -0.4], 0.7, { color: 0xffc860 })), at(180, show("k", 110, { from: [2.6, 0.7, 0.9], ease: "in" })), at(285, shake(0.1)), at(285, burst([0.2, 0.5, 1.1], 10)), at(285, hold(230))]],
  lose: [at(0, show("k", 130)), at(170, shatter("k"))],
  finish: [at(0, hide(["a", "k"], 200)), at(120, hide("lamp", 260))], finishMs: 300 });

/* 풀려나지 않는 몸값(방어·관통): 사슬 고리가 몸을 감고 → 동전이 떨어져도 열쇠가 부러짐 */
rig("hostage-ransom", { color: 0xe8c070, edge: 0xfff2d0,
  parts: { ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * PI * 2; return ["c" + i, { shape: "link", size: 0.34, at: [Math.cos(a) * 1.15, 0.52, Math.sin(a) * 1.15], rot: [i % 2 ? PI / 2 : 0, -a + PI / 2, 0], color: 0x98a0ac, metal: 0.5 }]; })), coin: { shape: "coin", size: 0.3, at: [0, 1.15, 0.9], color: 0xffc83a, metal: 0.3, spin: 1.2 }, key: { shape: "key", size: 0.6, at: [0, 0.55, 1.5], color: GOLD, metal: 0.4 } },
  beats: [[...[0, 1, 2, 3, 4, 5].map(i => at(i * 45, show("c" + i, 130, { grow: 2 }))), at(330, shake(0.07)), at(60, sound("rig-chain")), at(330, hold(240))], [at(0, show("coin", 160, { from: [0, 1.7, 0.9] })), at(150, show("key", 130, { from: [-1.9, 0.55, 1.5], ease: "in" })), at(280, sound("rig-key-snap")), at(280, shake(0.09)), at(280, burst([0, 0.55, 1.4], 10)), at(280, hold(220))]],
  lose: [at(0, show("c0", 130)), at(160, shatter("c0"))],
  finish: [at(0, shatter("key", { n: 8 })), at(0, move("coin", 200, { to: [0, 0.1, 1.5], ease: "in" })), ...[0, 1, 2, 3, 4, 5].map(i => at(60, move("c" + i, 130, { grow: 0.85 }))), at(220, wave()), at(260, hide(null, 220))], finishMs: 420 });

/* 착수와 기수(관통·타격): 손잡이가 반쯤 돌고(착수) → 문이 열려 닫힘(기수) */
rig("attempt-and-completion", { color: 0xffb878, edge: 0xffeedd,
  parts: { door: { shape: "door", size: 0.8, at: [0, 0.42, 1.05], color: 0x8a5a38, metal: 0.05 }, key: { shape: "key", size: 0.5, at: [0.3, 0.38, 1.35], color: GOLD, metal: 0.4 } },
  beats: [[at(0, show("door", 180, { from: [0, 0.2, 1.05] })), at(140, show("key", 120, { from: [-1.6, 0.38, 1.6], ease: "in" })), at(260, sound("rig-lock")), at(260, shake(0.05)), at(270, move("key", 130, { rot: [PI / 2, 0, 0] })), at(260, hold(220))], [at(0, move("door", 130, { rot: [0, -0.8, 0], to: [-0.35, 0.5, 1.15] })), at(60, glow([0.2, 0.5, 1.0], 0.8)), at(190, move("door", 100, { rot: [0, 0, 0], to: [0, 0.5, 0.95], grow: 1.08, ease: "in" })), at(285, sound("rig-door")), at(285, shake(0.11)), at(285, burst([0, 0.5, 1.2], 11)), at(285, hold(240))]],
  lose: [at(0, show("key", 130)), at(170, shatter("key"))],
  finish: [at(0, hide("key", 140)), at(60, wave()), at(100, hide("door", 260))], finishMs: 300 });

/* 한 판만 아는 수(관통·방어): 판이 발밑에 깔리고 말 하나가 한 칸씩 다가와 → 앞을 막아섬 */
rig("one-board-move", { color: 0xd8e6c8, edge: 0xffffff,
  parts: { board: { shape: "board", size: 1.15, at: [0, 0.04, 0.2], rot: [PI / 2, 0, 0], color: 0xd9c9a0, metal: 0.05 }, pawn: { shape: "pawn", size: 0.5, at: [-1.6, 0.34, 0.9], color: 0xf0ead8, metal: 0.1 }, top: { shape: "ball", size: 0.2, at: [-1.6, 0.62, 0.9], color: 0xf0ead8, metal: 0.1 } },
  beats: [[at(0, show("board", 200, { grow: 0.5 })), at(120, show("pawn", 120)), at(120, show("top", 120)), ...[[-0.95, 220], [-0.3, 330]].flatMap(([x, t]) => [at(t, move("pawn", 90, { to: [x, 0.34, 0.95] })), at(t, move("top", 90, { to: [x, 0.62, 0.95] })), at(t + 85, sound("rig-pawn"))]), at(420, shake(0.08)), at(420, burst([0, 0.5, 1.1], 9)), at(420, hold(200))], [at(0, move("pawn", 140, { to: [0, 0.38, 1.35], grow: 1.25, ease: "back" })), at(0, move("top", 140, { to: [0, 0.76, 1.35], grow: 1.25, ease: "back" })), at(140, wave()), at(140, hold(220))]],
  lose: [at(0, show("pawn", 120)), at(160, shatter("pawn", { color: 0xf0ead8 }))],
  finish: [at(0, move("board", 200, { grow: 0.8 })), at(100, hide(null, 240))], finishMs: 300 });

/* 확률의 방(참격): 주사위 셋이 굴러와 돌다가 → 한꺼번에 멈춰 같은 눈 */
rig("chance-room", { color: 0xff9ad0, edge: 0xffe8f4,
  parts: { ring: { shape: "band", size: 1.05, at: [0, 0.06, 0], glow: true, color: 0xa03070 }, d0: { shape: "die", size: 0.26, at: [-1.05, 0.95, 0.9], color: 0xf4eef2, metal: 0, spin: 1.6 }, d1: { shape: "die", size: 0.26, at: [0, 1.15, 1.0], color: 0xf4eef2, metal: 0, spin: -1.9 }, d2: { shape: "die", size: 0.26, at: [1.05, 0.95, 0.9], color: 0xf4eef2, metal: 0, spin: 1.3 } },
  beats: [[at(0, show("ring", 220, { grow: 0.4 })), ...[0, 1, 2].map(i => at(i * 70, show("d" + i, 160, { from: [-2.4 + i, 1.7, 1.2], ease: "back" }))), ...[0, 1, 2].flatMap(i => [at(320 + i * 60, move("d" + i, 70, { to: [-0.6 + i * 0.6, 0.55, 1.15], ease: "in" })), at(385 + i * 60, sound("rig-dice")), at(385 + i * 60, shake(0.05))]), at(510, burst([0, 0.55, 1.2], 12)), at(510, hold(240))]],
  lose: [at(0, show("d1", 130)), at(170, shatter("d1", { color: 0xf4eef2 }))],
  finish: [at(0, glow([0, 0.55, 1.2], 0.8)), at(0, move("ring", 260, { to: [0, 1.0, 0], grow: 0.8 })), at(200, hide(null, 240))], finishMs: 380 });

/* 수만 번의 자유투(타격·타격): 공이 고리를 맞고 튕기고 → 다음 공은 깨끗이 통과해 내려찍음 */
rig("ten-thousand-throws", { color: 0xffa04a, edge: 0xffe4c8,
  parts: { hoop: { shape: "band", size: 0.6, at: [0, 1.22, 0.3], color: 0xe0582c, metal: 0.3 }, a: { shape: "ball", size: 0.26, at: [0.3, 1.3, 0.45], color: 0xe08a3a, metal: 0, spin: 1.5 }, b: { shape: "ball", size: 0.26, at: [0, 1.5, 0.3], color: 0xe08a3a, metal: 0, spin: 1.5 } },
  beats: [[at(0, show("hoop", 150, { grow: 0.5 })), at(60, show("a", 190, { from: [-2, 0.9, 0.9], ease: "line" })), at(250, sound("rig-rim")), at(250, move("a", 170, { to: [0.5, 0.5, 1.1], ease: "in" })), at(415, shake(0.07)), at(415, burst([0.4, 0.5, 1.1], 8)), at(415, hold(180))], [at(0, hide("a", 100)), at(20, show("b", 180, { from: [-2, 1.1, 0.9] })), at(200, move("b", 130, { to: [0, 0.6, 0.6], ease: "in" })), at(325, sound("rig-swish")), at(325, shake(0.11)), at(325, wave()), at(325, hold(240))]],
  lose: [at(0, show("a", 150, { from: [-2, 0.9, 0.9] })), at(190, move("a", 200, { to: [1.8, 0.2, 0.8] })), at(380, hide("a", 160))],
  finish: [at(0, move("b", 140, { to: [0.5, 0.95, 0.9], ease: "out" })), at(120, hide(null, 220))], finishMs: 300 });

/* 무작위로 꺼 보기(관통·타격): 불 켜진 뉴런 다섯 중 둘이 꺼져 가라앉고 → 남은 셋이 모여 들이받음 → 상대도 잠깐 꺼짐 */
const nodeAt = [[-1.4, 0.95, 1.0], [-1.55, 0.3, 1.15], [-0.75, 0.62, 1.3], [1.4, 0.95, 1.0], [1.5, 0.3, 1.15]];
rig("random-off", { color: 0xff9a8a, edge: 0xffe6dc,
  parts: { ...Object.fromEntries(nodeAt.map((p, i) => ["n" + i, { shape: "ball", size: 0.24, at: p, color: i === 1 || i === 3 ? 0x6a5560 : 0xff7f6a, metal: 0.1 }])), spike: { shape: "nail", size: 0.7, at: [-0.5, 0.58, 1.25], rot: [0, 0, PI / 2], color: 0xd8697a, metal: 0.5 } },
  beats: [[...nodeAt.map((p, i) => at(i * 35, show("n" + i, 130, { grow: 0.3, ease: "back" }))), ...[1, 3].flatMap(i => [at(210, move("n" + i, 200, { to: [nodeAt[i][0], 0.08, nodeAt[i][2]], grow: 0.55, ease: "in" })), at(400, hide("n" + i, 120))]), at(220, show("spike", 110, { from: [-1.9, 0.58, 1.25], ease: "in" })), at(330, shake(0.07)), at(330, burst([0, 0.58, 1.2], 8)), at(330, sound("rig-dot")), at(330, hold(200))],
    [at(0, hide("spike", 120)), at(20, move("n0", 230, { to: [-0.3, 0.8, 1.3], ease: "in" })), at(50, move("n2", 210, { to: [0, 0.5, 1.35], ease: "in" })), at(20, move("n4", 230, { to: [0.35, 0.72, 1.3], ease: "in" })), at(255, shake(0.1)), at(255, burst([0, 0.62, 1.3], 11)), at(255, sound("rig-layer")), at(255, hold(240))]],
  lose: [at(0, show("n2", 130)), at(180, shatter("n2", { n: 7 }))],
  finish: [...[0, 2, 4].map((i, k) => at(k * 90, hide("n" + i, 130))), at(0, ghost("foe", { ms: 380, drift: 0.12 })), at(60, hold(260)), at(200, wave())], finishMs: 380 });

/* 선에서 얼굴까지(참격·관통): 흩어진 선 셋이 그어지고 → 선이 모여 귀와 눈이 붙은 고양이 얼굴이 됨 */
rig("line-to-face", { color: 0x7fe0e0, edge: 0xeaffff,
  parts: { a: { shape: "bar", size: 0.6, at: [-0.9, 0.9, 1.15], rot: [0, 0, 0.9], color: 0x4fb0b8, metal: 0.3 }, b: { shape: "bar", size: 0.6, at: [0.9, 0.7, 1.15], rot: [0, 0, -0.7], color: 0x4fb0b8, metal: 0.3 }, c: { shape: "bar", size: 0.6, at: [0, 0.35, 1.2], color: 0x4fb0b8, metal: 0.3 },
    face: { shape: "hoop", size: 0.62, at: [0, 0.6, 1.3], color: 0x3f98a0, metal: 0.3 }, e0: { shape: "blade", size: 0.3, at: [-0.52, 0.97, 1.3], rot: [0, 0, 0.35], color: 0x5fc4ca, metal: 0.2 }, e1: { shape: "blade", size: 0.3, at: [0.52, 0.97, 1.3], rot: [0, 0, -0.35], color: 0x5fc4ca, metal: 0.2 }, y0: { shape: "ball", size: 0.09, at: [-0.3, 0.65, 1.4], color: 0xffe27a }, y1: { shape: "ball", size: 0.09, at: [0.3, 0.65, 1.4], color: 0xffe27a } },
  beats: [[at(0, show("a", 120, { from: [-1.9, 0.6, 1.15] })), at(90, show("b", 120, { from: [1.9, 1.0, 1.15] })), at(180, show("c", 120, { from: [-1.4, 0.35, 1.2] })), at(290, shake(0.07)), at(290, burst([0, 0.55, 1.2], 8)), at(290, sound("rig-tape")), at(290, hold(200))],
    [at(0, move("a", 170, { to: [-0.4, 0.75, 1.25], ease: "in" })), at(0, move("b", 170, { to: [0.4, 0.75, 1.25], ease: "in" })), at(0, move("c", 170, { to: [0, 0.42, 1.25], ease: "in" })), at(140, show("face", 130, { grow: 1.5 })), at(150, hide(["a", "b", "c"], 120)), at(220, show("e0", 100, { grow: 0.3, ease: "back" })), at(260, show("e1", 100, { grow: 0.3, ease: "back" })), at(340, show("y0", 60)), at(340, show("y1", 60)), at(380, shake(0.09)), at(380, sound("rig-stars")), at(380, hold(230))]],
  lose: [at(0, show("c", 120)), at(170, shatter("c", { n: 7 }))],
  finish: [at(0, glow([0, 0.62, 1.4], 0.7)), at(60, move("y0", 80, { grow: 0.3 })), at(60, move("y1", 80, { grow: 0.3 })), at(150, move("y0", 80, { grow: 1 })), at(150, move("y1", 80, { grow: 1 })), at(240, hide(null, 200))], finishMs: 420 });

/* 다음에 올 말(참격·관통): 첫 쪽지에 줄이 그어지고 → 줄 끝의 잉크 방울이 다음 쪽지로 건너가 화살촉이 되어 나감 */
rig("next-word", { color: 0xe6d4a4, edge: 0xfffbea,
  parts: { p0: { shape: "page", size: 0.52, at: [-1.1, 0.62, 1.05], rot: [0, 0.3, 0.08], color: PAPER, metal: 0 }, ln: { shape: "bar", size: 0.32, at: [-1.05, 0.66, 1.25], rot: [0, 0.3, 0.08], color: INK, metal: 0 }, ink: { shape: "ball", size: 0.13, at: [-0.75, 0.66, 1.35], color: INK, metal: 0.2 }, p1: { shape: "page", size: 0.52, at: [0.9, 0.62, 1.05], rot: [0, -0.3, -0.08], color: PAPER, metal: 0 }, tip: { shape: "arrow", size: 0.62, at: [0.7, 0.66, 1.4], rot: [0, 0, PI], color: 0x4a4470, metal: 0.3 } },
  beats: [[at(0, show("p0", 150, { from: [-1.8, 0.4, 1.05] })), at(150, show("ln", 130, { grow: 0.1 })), at(270, show("ink", 80, { grow: 0.3, ease: "back" })), at(320, shake(0.06)), at(320, burst([0, 0.6, 1.2], 8)), at(320, sound("rig-dot")), at(320, hold(200))],
    [at(0, show("p1", 140, { from: [1.7, 0.4, 1.05] })), at(20, show("ink", 40)), at(60, move("ink", 170, { to: [0.75, 0.66, 1.35], grow: 1.5 })), at(230, hide("ink", 90)), at(230, show("tip", 90, { grow: 0.3 })), at(330, move("tip", 100, { to: [-0.1, 0.62, 1.35], ease: "in" })), at(425, shake(0.1)), at(425, burst([0, 0.62, 1.3], 11)), at(425, sound("rig-layer")), at(425, hold(230))]],
  lose: [at(0, show("p0", 140)), at(180, shatter("p0", { color: PAPER, n: 8 }))],
  finish: [at(0, hide("tip", 140)), at(0, move("p0", 170, { to: [-0.28, 0.62, 1.15], rot: [0, 0, 0], ease: "in" })), at(0, move("ln", 170, { to: [-0.26, 0.66, 1.3], rot: [0, 0, 0], ease: "in" })), at(0, move("p1", 170, { to: [0.28, 0.62, 1.15], rot: [0, 0, 0], ease: "in" })), at(170, sound("gather")), at(170, shake(0.05)), at(200, hide(null, 200))], finishMs: 380 });

/* 꼬리에서 떨어진 눈(전설, 관통): 상대 뒤로 눈 달린 깃 다섯이 부채처럼 펼쳐져 일제히 노려보고 → 가운데 깃 하나가 떨어져 나와 상대를 꿰뚫음 → 나머지는 접히고, 떨어진 깃은 쓴 사람 쪽으로 돌아감(거기서 곁눈이 됨, pet.js) */
const FAN = [-0.9, -0.45, 0, 0.45, 0.9], fanAt = (a, r, z) => [Math.sin(a) * r * 1.5, 0.52 + Math.cos(a) * r * 0.62, z];
rig("fallen-eye", { color: 0x8ff0dc, edge: 0xeafff8,
  parts: Object.fromEntries(FAN.flatMap((a, i) => [["f" + i, { shape: "leaf", size: 0.78, at: fanAt(a, 1, -0.75), rot: [0, 0, -a], color: i % 2 ? 0x2a9a5a : 0x1c8a78, metal: 0.15 }], ["w" + i, { shape: "ball", size: 0.23, at: fanAt(a, 1.16, -0.62), color: 0xe0a02e, metal: 0.25 }], ["e" + i, { shape: "ball", size: 0.15, at: fanAt(a, 1.16, -0.4), color: 0x1a2f8a, metal: 0.2 }]])),
  start: [at(0, ["cam", { k: 0.95 }]), at(0, wave({ size: 2.6 }))],
  beats: [[...FAN.flatMap((a, i) => { const t = Math.abs(i - 2) * 45; return [at(t, show("f" + i, 170, { from: [0, 0.35, -0.75], grow: 0.4, ease: "back" })), at(t + 120, show("w" + i, 90, { grow: 0.2, ease: "back" })), at(t + 170, show("e" + i, 80, { grow: 0.2, ease: "back" }))]; }), at(290, sound("rig-stars")),
    ...["f2", "w2", "e2"].map((p, k) => at(330, move(p, 90, { to: [0, 1.45, 0.4 + k * 0.12], rot: [0, 0, PI] }))), ...["f2", "w2", "e2"].map((p, k) => at(430, move(p, 90, { to: [0, k ? 0.52 : 0.7, 1.1 + k * 0.16], ease: "in" }))),
    at(515, shake(0.13)), at(515, burst([0, 0.6, 1.3], 14, { spread: 1.1 })), at(515, ["light", {}]), at(515, sound("rig-aim")), at(515, ghost("foe", { ms: 460, drift: 0.2 })), at(515, hold(300))]],
  lose: [at(0, show("f2", 150, { from: [0, 1.6, 0.9] })), at(180, shatter("f2", { n: 9 }))],
  finish: [...[0, 1, 3, 4].flatMap((i, k) => [at(k * 40, move("f" + i, 170, { to: [0, 0.7, -0.75], rot: [0, 0, 0], ease: "in" })), at(k * 40, hide(["w" + i, "e" + i], 120)), at(k * 40 + 150, hide("f" + i, 130))]), ...["f2", "w2", "e2"].map(p => at(120, move(p, 330, { to: [-3.2, p === "f2" ? 1.05 : 1.2, 0.9], rot: [0, 0, -0.4], grow: 0.8, ease: "io" }))), at(150, sound("rig-swish")), at(420, hide(["f2", "w2", "e2"], 140))], finishMs: 580 });

/* 챕터마다 한 사람씩(관통·참격·타격): 책 세 권이 한꺼번에 떠 있고, 주사위마다 한 권이 펼쳐져 부딪힘 → 셋이 한 권으로 겹침 */
rig("all-at-once", { color: 0xc3a8ff, edge: 0xf4ecff,
  parts: Object.fromEntries([-1.3, 0, 1.3].map((x, i) => ["b" + i, { shape: "book", size: 0.34, at: [x, i === 1 ? 1.2 : 0.95, 0.5], color: [0x6a4f9e, 0x4f7bb0, 0xb0719a][i] }])),
  start: [0, 1, 2].map(i => at(0, show("b" + i, 170, { grow: 0.5, ease: "back" }))),
  beats: [0, 1, 2].map(i => [at(60, move("b" + i, 110, { to: [[-1.6, 0, 1.6][i], i === 1 ? 1.5 : 1.1, 0.7] })), at(170, move("b" + i, 100, { to: [[-0.35, 0, 0.35][i], 0.6, 1.3], rot: [0, 0, [-0.5, 0, 0.5][i]], ease: "in" })), at(265, shake(0.07)), at(265, burst([[-0.3, 0, 0.3][i], 0.6, 1.3], 8)), at(265, sound("rig-layer")), at(265, hold(190))]),
  lose: [at(0, ["shards", { at: [0, 0.6, 1.3], n: 7, color: PAPER }])],
  finish: [at(0, move("b0", 150, { to: [0, 0.5, 1.2], rot: [0, 0, 0], ease: "in" })), at(0, move("b1", 150, { to: [0, 0.6, 1.25], rot: [0, 0, 0], ease: "in" })), at(0, move("b2", 150, { to: [0, 0.7, 1.3], rot: [0, 0, 0], ease: "in" })), at(150, sound("gather")), at(150, shake(0.08)), at(160, wave()), at(220, hide(null, 180))], finishMs: 400 });

/* 목에 감긴 줄거리(참격·관통): 종이 띠가 돌며 감기고 → 띠가 조이며 잉크 방울이 튐 */
rig("ink-necklace", { color: 0xe8dcc0, edge: 0xfffaf0,
  parts: { s0: { shape: "band", size: 1.05, at: [0, 0.72, 0], rot: [0.25, 0, 0.1], color: PAPER, metal: 0, spin: 0.7 }, s1: { shape: "band", size: 1.15, at: [0, 0.48, 0], rot: [-0.2, 0, -0.12], color: INK, metal: 0.1, spin: -0.7 }, d0: { shape: "ball", size: 0.13, at: [-0.6, 0.4, 1.2], color: INK }, d1: { shape: "ball", size: 0.1, at: [0.55, 0.35, 1.2], color: INK } },
  beats: [[at(0, show("s0", 240, { grow: 1.6, ease: "in" })), at(70, show("s1", 220, { grow: 1.7, ease: "in" })), at(290, shake(0.07)), at(290, sound("rig-tape")), at(290, burst([0, 0.6, 1.1], 8)), at(290, hold(200))],
    [at(60, move("s0", 170, { grow: 0.72, ease: "in" })), at(60, move("s1", 170, { grow: 0.72, ease: "in" })), at(230, show("d0", 70, { from: [-0.2, 0.55, 1.1] })), at(230, show("d1", 70, { from: [0.2, 0.55, 1.1] })), at(230, shake(0.1)), at(230, burst([0, 0.55, 1.2], 12, { color: 0x4a4470 })), at(230, sound("rig-press")), at(230, hold(240))]],
  lose: [at(0, show("s0", 130, { grow: 1.5 })), at(170, shatter("s0", { color: PAPER, n: 8 }))],
  finish: [at(0, move("d0", 170, { to: [-0.65, 0.04, 1.2], ease: "in" })), at(30, move("d1", 170, { to: [0.6, 0.04, 1.2], ease: "in" })), at(180, wave({ size: 1.8, color: 0x4a4470 })), at(190, hide(null, 200))], finishMs: 380 });

/* 백 갈래로 나눈 눈길(관통·타격): 눈 다섯이 빙 둘러 뜨고 → 하나로 모여 커다란 눈이 됨 */
const GAZE = [0, 1, 2, 3, 4].map(i => { const a = i / 5 * PI * 2 + PI / 2; return [Math.cos(a) * 1.35, 0.6 + Math.sin(a) * 0.42, 1.05]; });
rig("hundred-gazes", { color: 0x9fe8ff, edge: 0xf0fdff,
  parts: { ...Object.fromEntries(GAZE.flatMap((p, i) => [["g" + i, { shape: "ball", size: 0.2, at: p, color: 0xfff3d8, metal: 0 }], ["p" + i, { shape: "ball", size: 0.105, at: [p[0] * 0.95, p[1], 1.28], color: 0x2a8fa0, metal: 0.2 }]])), rim: { shape: "hoop", size: 0.56, at: [0, 0.6, 1.3], color: GOLD, metal: 0.4 }, big: { shape: "ball", size: 0.3, at: [0, 0.6, 1.32], color: 0x35b6c4, metal: 0.2 } },
  beats: [[...GAZE.flatMap((p, i) => [at(i * 38, show("g" + i, 110, { grow: 0.2, ease: "back" })), at(i * 38 + 60, show("p" + i, 80, { grow: 0.2, ease: "back" }))]), at(300, glow([0, 0.6, 1.3], 0.7)), at(300, shake(0.06)), at(300, sound("rig-aim")), at(300, burst([0, 0.6, 1.2], 8)), at(300, hold(200))],
    [...GAZE.flatMap((p, i) => [at(20, move("g" + i, 180, { to: [0, 0.6, 1.1], grow: 0.5, ease: "in" })), at(20, move("p" + i, 180, { to: [0, 0.6, 1.2], grow: 0.5, ease: "in" }))]), at(180, show("rim", 90, { grow: 1.8 })), at(190, show("big", 90, { grow: 0.3, ease: "back" })), at(210, hide(GAZE.flatMap((p, i) => ["g" + i, "p" + i]), 90)), at(255, shake(0.11)), at(255, burst([0, 0.6, 1.3], 12)), at(255, sound("rig-overlap")), at(255, hold(240))]],
  lose: [at(0, show("g0", 120)), at(160, shatter("g0", { color: 0xfff3d8, n: 7 }))],
  finish: [at(40, move("big", 90, { grow: 0.3 })), at(150, move("big", 100, { grow: 1 })), at(240, hide(null, 180))], finishMs: 380 });

/* 이쪽이 더 나아요(관통·참격): 답지 두 장이 나란히 떠서 저울질하듯 오르내리고 → 한 장은 바스라지고 고른 장이 별을 달고 날아가 부딪힘. 둘째 주사위는 반대쪽이 뽑힘 */
rig("better-answer", { color: 0xffc766, edge: 0xfff4d8,
  parts: { a: { shape: "page", size: 0.52, at: [-0.95, 0.66, 1.1], rot: [0, 0.25, 0.08], color: PAPER, metal: 0 }, b: { shape: "page", size: 0.52, at: [0.95, 0.66, 1.1], rot: [0, -0.25, -0.08], color: 0xdccfae, metal: 0 }, c: { shape: "page", size: 0.52, at: [-0.95, 0.66, 1.1], rot: [0, 0.25, 0.08], color: 0xdccfae, metal: 0 }, d: { shape: "page", size: 0.52, at: [0.95, 0.66, 1.1], rot: [0, -0.25, -0.08], color: PAPER, metal: 0 }, s: { shape: "star", size: 0.24, at: [-0.95, 1.05, 1.25], color: GOLD, metal: 0.3 }, s2: { shape: "star", size: 0.24, at: [0.95, 1.05, 1.25], color: GOLD, metal: 0.3 } },
  beats: [["a", "b", "s", 1], ["d", "c", "s2", -1]].map(([win, out, star, k]) => [at(0, show(win, 140, { from: [-0.95 * k, 0.2, 1.1] })), at(40, show(out, 140, { from: [0.95 * k, 0.2, 1.1] })), at(170, move(win, 90, { to: [-0.95 * k, 0.78, 1.1] })), at(170, move(out, 90, { to: [0.95 * k, 0.54, 1.1] })), at(250, show(star, 80, { grow: 2, ease: "back" })), at(250, sound("rig-dot")), at(260, shatter(out, { color: PAPER, n: 6 })), at(340, move(win, 100, { to: [0, 0.6, 1.25], rot: [0, 0, 0], ease: "in" })), at(340, move(star, 100, { to: [0, 0.6, 1.4], ease: "in" })), at(435, shake(0.09)), at(435, burst([0, 0.6, 1.3], 10)), at(435, sound("rig-layer")), at(435, hold(210)), at(520, hide([win, star], 100))]),
  lose: [at(0, show("a", 130)), at(170, shatter("a", { color: PAPER, n: 7 }))],
  finish: [at(0, glow([0, 0.6, 1.3], 0.6)), at(60, hide(null, 200))], finishMs: 300 });

/* 견본 두 장(참격·관통): 접은 견본 두 장이 차례로 놓이고 → 셋째 장이 같은 각도로 따라 접히며 내리꽂힘 */
rig("two-samples", { color: 0x9fe0a8, edge: 0xf0fff2,
  parts: { p0: { shape: "gem", size: 0.36, at: [-1.25, 0.95, 0.9], rot: [0, 0, 0.5], color: 0xe9f3dc, metal: 0 }, p1: { shape: "gem", size: 0.36, at: [-0.45, 1.2, 0.9], rot: [0, 0, 0.5], color: 0xe9f3dc, metal: 0 }, flat: { shape: "page", size: 0.42, at: [0.55, 1.15, 1.0], color: PAPER, metal: 0 }, p2: { shape: "gem", size: 0.44, at: [0.55, 1.15, 1.0], rot: [0, 0, 0.5], color: 0x8fd39a, metal: 0.1 }, cut: { shape: "slash", size: 0.85, at: [0, 0.56, 1.2], rot: [0, 0, -0.3], glow: true, color: 0x3f9a58 } },
  beats: [[at(0, show("p0", 120, { from: [-1.25, 1.4, 0.9], ease: "back" })), at(110, sound("rig-dot")), at(120, show("p1", 120, { from: [-0.45, 1.6, 0.9], ease: "back" })), at(230, sound("rig-dot")), at(290, show("cut", 100, { grow: 0.3 })), at(360, shake(0.07)), at(360, burst([0, 0.56, 1.2], 8)), at(360, hold(200)), at(480, hide("cut", 140))],
    [at(0, show("flat", 110, { from: [0.55, 1.6, 1.0] })), at(110, move("flat", 100, { rot: [0, 1.4, 0.5], grow: 0.6, ease: "in" })), at(200, hide("flat", 60)), at(200, show("p2", 90, { grow: 0.4, ease: "back" })), at(320, move("p2", 100, { to: [0, 0.58, 1.3], ease: "in" })), at(415, shake(0.11)), at(415, burst([0, 0.58, 1.3], 12)), at(415, sound("rig-aim")), at(415, hold(240))]],
  lose: [at(0, show("p0", 130)), at(170, shatter("p0", { color: 0xe9f3dc, n: 7 }))],
  finish: [at(0, move("p0", 160, { to: [-0.6, 1.1, 0.9] })), at(0, move("p1", 160, { to: [0, 1.2, 0.9] })), at(0, move("p2", 160, { to: [0.6, 1.1, 0.9] })), at(170, glow([0, 1.15, 1.0], 0.6)), at(210, hide(null, 200))], finishMs: 400 });

/* 적어 가며 푸는 식(방어·관통): 두루마리 위에 줄이 하나, 둘, 셋 적히며 막아 서고 → 마지막 줄이 화살이 되어 앞줄들을 딛고 날아감 */
rig("written-steps", { color: 0xcfe8b0, edge: 0xfbfff0,
  parts: { sheet: { shape: "page", size: 0.6, at: [-0.7, 0.66, 1.55], color: PAPER, metal: 0 }, l0: { shape: "bar", size: 0.24, at: [-0.78, 0.81, 1.7], color: INK }, l1: { shape: "bar", size: 0.28, at: [-0.74, 0.68, 1.7], color: INK }, l2: { shape: "bar", size: 0.32, at: [-0.7, 0.55, 1.7], color: 0x3f8a4c }, arr: { shape: "arrow", size: 0.55, at: [-0.7, 0.55, 1.75], color: 0x4fae60, metal: 0.3 } },
  beats: [[at(0, show("sheet", 150, { from: [-0.7, 1.2, 1.55] })), ...["l0", "l1", "l2"].flatMap((p, i) => [at(130 + i * 90, show(p, 90, { grow: 0.1 })), at(150 + i * 90, sound("rig-dot"))]), at(400, shake(0.06)), at(400, glow([-0.7, 0.66, 1.75], 0.45)), at(400, hold(200))],
    [at(0, show("sheet", 60)), at(0, move("l0", 110, { to: [-0.78, 0.63, 1.7], ease: "in" })), at(90, move("l1", 110, { to: [-0.74, 0.59, 1.7], ease: "in" })), at(180, hide(["l0", "l1", "l2"], 80)), at(190, show("arr", 90, { grow: 0.3 })), at(300, move("arr", 110, { to: [0.1, 0.56, 1.4], grow: 1.25, ease: "in" })), at(405, shake(0.1)), at(405, burst([0.1, 0.56, 1.35], 11)), at(405, sound("rig-aim")), at(405, hold(230))]],
  lose: [at(0, show("sheet", 140)), at(180, shatter("sheet", { color: PAPER, n: 8 }))],
  finish: [at(0, move("arr", 180, { to: [1.4, 0.56, 1.4], ease: "in" })), at(60, hide(null, 220))], finishMs: 320 });

/* 한 겹씩 걷어 내기(타격): 잡음 칸이 뭉친 덩어리가 떠 있고 → 끌이 세 번 두드릴 때마다 칸이 떨어져 나가 → 속에 있던 고양이(둥근 머리·귀 둘)가 드러나 들이받음 */
const DUST = [[-0.32, 0.72, 0x6b7899], [0.3, 0.8, 0xc79fb5], [-0.28, 0.46, 0x38405c], [0.34, 0.5, 0x86c4bc], [0.02, 0.86, 0x9a8fb0], [0.02, 0.42, 0x6b7899]];
rig("chip-away", { color: 0xffc9a0, edge: 0xfff3e2,
  parts: { ...Object.fromEntries(DUST.map(([x, y, color], i) => ["n" + i, { shape: "die", size: 0.34, at: [x, y, 1.35 + (i % 2) * 0.1], rot: [0.2 * i, 0.3 * i, 0.15 * i], color, metal: 0.05 }])),
    head: { shape: "ball", size: 0.4, at: [0, 0.62, 1.25], color: 0xf3ead8, metal: 0 }, ea: { shape: "gem", size: 0.17, at: [-0.26, 0.83, 1.3], color: 0xf3ead8, metal: 0 }, eb: { shape: "gem", size: 0.17, at: [0.26, 0.83, 1.3], color: 0xf3ead8, metal: 0 }, chisel: { shape: "nail", size: 0.5, at: [-1.25, 0.98, 1.5], rot: [0, 0, -1.0], color: IRON, metal: 0.6 } },
  beats: [[...DUST.map((_, i) => at(i * 12, show("n" + i, 90, { grow: 1.6 }))), at(20, show("chisel", 90, { from: [-1.7, 1.25, 1.5] })),
    ...[0, 1, 2].flatMap(k => [at(110 + k * 90, move("chisel", 40, { to: [-0.72 + k * 0.12, 0.8 - k * 0.08, 1.5], ease: "in" })), at(150 + k * 90, sound("rig-stone")), at(150 + k * 90, shake(0.04 + k * 0.01)), at(150 + k * 90, shatter("n" + k * 2, { color: DUST[k * 2][2], n: 5 })), at(155 + k * 90, shatter("n" + (k * 2 + 1), { color: DUST[k * 2 + 1][2], n: 5 })), at(160 + k * 90, move("chisel", 35, { to: [-1.15, 0.95, 1.5] }))]),
    at(300, ["show", { part: "head", ms: 60, grow: 0.7 }]), at(330, show("ea", 60, { grow: 0.3, ease: "back" })), at(330, show("eb", 60, { grow: 0.3, ease: "back" })), at(400, hide("chisel", 90)),
    ...[["head", 0], ["ea", -0.26], ["eb", 0.26]].map(([p, x]) => at(410, move(p, 80, { to: [x, p === "head" ? 0.56 : 0.77, 1.7], grow: 1.2, ease: "in" }))), at(485, shake(0.11)), at(485, burst([0, 0.56, 1.5], 12)), at(485, sound("rig-press")), at(485, hold(250))]],
  lose: [at(0, show("n0", 90)), at(30, show("n1", 90)), at(170, shatter("n0", { color: DUST[0][2], n: 6 })), at(200, shatter("n1", { color: DUST[1][2], n: 6 }))],
  finish: [...["ea", "eb"].map((p, i) => at(i * 50, move(p, 90, { rot: [0, 0, i ? -0.4 : 0.4], ease: "back" }))), at(130, glow([0, 0.6, 1.6], 0.5)), at(170, hide(null, 200))], finishMs: 370 });

/* 둘을 한 숫자로(관통·타격): 높이가 다른 두 기둥(점수 막대)이 서고 바늘이 낮은 쪽을 짚음 → 가로대가 낮은 기둥 높이로 내려와 높은 기둥까지 눌러 맞추고 그대로 내려찍음 */
rig("harmonic-two", { color: 0xb9d4f2, edge: 0xf4faff,
  parts: { hi: { shape: "pillar", size: 0.85, at: [-0.75, 0.43, 1.1], color: 0x7fa8d4, metal: 0.2 }, lo: { shape: "pillar", size: 0.4, at: [0.75, 0.2, 1.1], color: 0xd98a6a, metal: 0.2 }, pin: { shape: "nail", size: 0.55, at: [1.35, 0.85, 1.4], rot: [0, 0, 0.75], color: GOLD, metal: 0.5 }, bar: { shape: "slab", size: 0.95, at: [0, 1.15, 1.2], color: 0xdfe8f2, metal: 0.3 } },
  beats: [[at(0, show("hi", 130, { from: [-0.75, -0.4, 1.1], ease: "back" })), at(80, show("lo", 130, { from: [0.75, -0.3, 1.1], ease: "back" })), at(200, sound("rig-step")), at(210, show("pin", 80, { from: [1.7, 1.2, 1.4] })), at(310, move("pin", 90, { to: [0.3, 0.55, 1.5], ease: "in" })), at(395, shake(0.08)), at(395, burst([0.1, 0.55, 1.4], 9)), at(395, sound("rig-aim")), at(395, hold(210)), at(490, hide("pin", 100))],
    [at(0, show("hi", 40)), at(0, show("lo", 40)), at(0, show("bar", 120, { from: [0, 1.6, 1.2] })), at(160, move("bar", 130, { to: [0, 0.86, 1.2] })), at(300, move("bar", 100, { to: [0, 0.42, 1.3], ease: "in" })), at(310, move("hi", 90, { to: [-0.75, 0.2, 1.1], grow: 0.47, ease: "in" })), at(395, sound("rig-scale-level")), at(395, shake(0.12)), at(395, burst([0, 0.5, 1.4], 12)), at(395, hold(240))]],
  lose: [at(0, show("lo", 130, { from: [0.75, -0.3, 1.1] })), at(170, shatter("lo", { color: 0xd98a6a, n: 6 }))],
  finish: [at(0, move("hi", 130, { to: [-0.35, 0.2, 1.2] })), at(0, move("lo", 130, { to: [0.35, 0.2, 1.2] })), at(140, glow([0, 0.45, 1.5], 0.6)), at(190, hide(null, 190))], finishMs: 380 });

/* 두 번째 흔적(관통·타격): 번호 깃발 하나가 꽂히고 점선이 나가다 멈춤 → 반대편에 둘째 깃발이 꽂히고 두 점선이 한 점에서 만나 그 자리를 누름 */
const dots = (s, n) => [0, 1, 2].map(i => [s + i, { shape: "ball", size: 0.085, at: [n * (0.92 - i * 0.28), 0.34 + i * 0.07, 1.45], color: 0xffe2a8, glow: true }]);
rig("second-trace", { color: 0xe8dcb4, edge: 0xfffbea,
  parts: { f0: { shape: "nail", size: 0.5, at: [-1.15, 0.3, 1.4], rot: [0, 0, 0.12], color: 0xb9523e, metal: 0.2 }, t0: { shape: "plate", size: 0.24, at: [-1.05, 0.6, 1.4], rot: [0, 0, 0.1], color: 0xf0c25e, metal: 0.05 }, f1: { shape: "nail", size: 0.5, at: [1.15, 0.3, 1.4], rot: [0, 0, -0.12], color: 0xb9523e, metal: 0.2 }, t1: { shape: "plate", size: 0.24, at: [1.05, 0.6, 1.4], rot: [0, 0, -0.1], color: 0xf0c25e, metal: 0.05 }, ...Object.fromEntries([...dots("a", -1), ...dots("b", 1)]), lens: { shape: "hoop", size: 0.52, at: [0, 0.56, 1.5], color: 0xd8b36a, metal: 0.5 } },
  beats: [[at(0, show("f0", 110, { from: [-1.15, 0.9, 1.4], ease: "in" })), at(105, sound("rig-dot")), at(105, shake(0.04)), at(110, show("t0", 90, { grow: 0.4, ease: "back" })), ...["a0", "a1", "a2"].map((p, i) => at(200 + i * 60, show(p, 60, { grow: 0.2 }))), at(380, burst([-0.2, 0.52, 1.5], 7)), at(380, shake(0.07)), at(380, sound("rig-aim")), at(380, hold(190))],
    [at(0, show("f1", 100, { from: [1.15, 0.9, 1.4], ease: "in" })), at(95, sound("rig-dot")), at(100, show("t1", 80, { grow: 0.4, ease: "back" })), ...["b0", "b1", "b2"].map((p, i) => at(160 + i * 50, show(p, 50, { grow: 0.2 }))), at(300, show("lens", 110, { grow: 2.2, ease: "in" })), at(410, sound("rig-press")), at(410, shake(0.12)), at(410, burst([0, 0.56, 1.5], 13)), at(410, hold(250))]],
  lose: [at(0, show("f0", 110, { from: [-1.15, 0.9, 1.4] })), at(160, shatter("f0", { color: 0xb9523e, n: 6 }))],
  finish: [at(0, move("lens", 120, { grow: 0.6 })), at(120, glow([0, 0.56, 1.5], 0.6)), at(160, hide(null, 200))], finishMs: 370 });

/* 진품보다 그럴듯한(전설, 관통·참격): 금테 두른 빈 액자가 상대 앞에 걸리고 상대의 잔상이 그 안으로 빨려 들어감 → 액자가 환해지며 같은 모습이 걸어 나와 꿰뚫음 → 액자가 둘로 늘어 나란히 서고, 붓이 둘을 한 획에 그어 진품 쪽이 부서짐 */
rig("truer-than-real", { color: 0xffd98a, edge: 0xfffbe6,
  parts: { fr: { shape: "frame", size: 1.2, at: [-0.15, 0.62, -0.95], color: GOLD, metal: 0.6 }, cv: { shape: "plate", size: 1.05, at: [-0.15, 0.62, -1.02], color: 0xefe2c6, metal: 0 }, spear: { shape: "nail", size: 0.95, at: [0, 0.62, -0.6], rot: [1.57, 0, 0], color: 0xffd24a, metal: 0.5 },
    fa: { shape: "frame", size: 0.62, at: [-1.0, 0.72, 1.0], rot: [0, 0.3, 0.06], color: GOLD, metal: 0.6 }, ca: { shape: "plate", size: 0.52, at: [-1.0, 0.72, 0.95], rot: [0, 0.3, 0.06], color: 0xa3263a, metal: 0 }, fb: { shape: "frame", size: 0.62, at: [1.0, 0.72, 1.0], rot: [0, -0.3, -0.06], color: GOLD, metal: 0.6 }, cb: { shape: "plate", size: 0.52, at: [1.0, 0.72, 0.95], rot: [0, -0.3, -0.06], color: 0x3a6a9a, metal: 0 },
    brush: { shape: "sabre", size: 0.75, at: [-1.5, 1.05, 1.5], rot: [0, 0, -0.9], color: WOOD, metal: 0.1 }, line: { shape: "slash", size: 1.2, at: [0, 0.6, 1.35], rot: [0, 0, -0.18], glow: true, color: 0xd8402a } },
  start: [at(0, ["cam", { k: 0.95 }]), at(0, wave({ size: 2.6 }))],
  beats: [[at(0, show("fr", 170, { from: [-0.15, 1.5, -0.95], ease: "back" })), at(40, show("cv", 150, { from: [-0.15, 1.5, -1.02], ease: "back" })), at(165, sound("rig-door")), at(190, ghost("foe", { ms: 420, drift: 0.35 })), at(200, hold(320)), at(250, glow([-0.15, 0.66, -0.7], 1.0)), at(260, sound("rig-mirror")), at(330, show("spear", 70, { grow: 0.4 })), at(410, move("spear", 90, { to: [0, 0.58, 1.5], grow: 1.15, ease: "in" })), at(495, shake(0.13)), at(495, burst([0, 0.58, 1.5], 14, { spread: 1.1 })), at(495, ["light", {}]), at(495, sound("rig-aim"))],
    [at(0, hide("spear", 90)), ...[["fa", "ca", -1], ["fb", "cb", 1]].flatMap(([f, c, s], i) => [at(i * 90, show(f, 110, { from: [0, 0.62, -0.5], grow: 0.5, ease: "back" })), at(i * 90, show(c, 110, { from: [0, 0.62, -0.55], grow: 0.5, ease: "back" }))]), at(200, sound("rig-layer")), at(230, show("brush", 80)), at(330, move("brush", 120, { to: [1.45, 0.45, 1.5], rot: [0, 0, 0.5], ease: "in" })), at(360, show("line", 100, { grow: 0.3 })), at(450, shatter("cb", { color: 0x3a6a9a, n: 7 })), at(455, shatter("fb", { color: GOLD, n: 8 })), at(450, shake(0.14)), at(450, burst([0.1, 0.6, 1.4], 14)), at(450, sound("rig-swish")), at(450, ghost("foe", { ms: 420, drift: 0.25 })), at(450, hold(300))]],
  lose: [at(0, show("fa", 130, { grow: 0.5 })), at(0, show("ca", 130, { grow: 0.5 })), at(180, shatter("ca", { color: 0xa3263a, n: 6 })), at(190, shatter("fa", { color: GOLD, n: 7 }))],
  finish: [at(0, hide(["brush", "line"], 180)), at(0, move("fa", 200, { to: [0, 0.9, 0.9], rot: [0, 0, 0], grow: 1.25 })), at(0, move("ca", 200, { to: [0, 0.9, 0.85], rot: [0, 0, 0], grow: 1.25 })), at(210, glow([0, 0.9, 1.1], 0.8)), at(210, sound("rig-dot")), at(260, hide(["fr", "cv"], 180)), at(380, hide(["fa", "ca"], 180))], finishMs: 580 });

/* 여섯째 손가락(참격·참격·관통): 긁힌 자국이 셋 → 둘 더, 다섯에서 그칠 줄 알았는데 → 여섯째가 한가운데로 뚫고 나옴 */
const CLAW = [-0.62, -0.31, 0, 0.31, 0.62], claw = i => ({ shape: "slash", size: 0.72, at: [CLAW[i], 0.6, 1.3], rot: [0, 0, 1.15], glow: true, color: 0xc9b6a2 });
rig("six-fingers", { color: 0xfff0dc, edge: 0xffffff,
  parts: { s0: claw(0), s1: claw(1), s2: claw(2), s3: claw(3), s4: claw(4), six: { shape: "nail", size: 0.95, at: [0, 0.6, 1.5], rot: [0, 0, 2.3], color: 0xf4ece0, metal: 0.05 } },
  beats: [[...[0, 1, 2].map(i => at(i * 55, show("s" + i, 80, { from: [CLAW[i] - 0.15, 0.95, 1.3], grow: 0.4 }))), at(190, shake(0.06)), at(190, burst([-0.3, 0.6, 1.4], 7)), at(190, sound("rig-swish")), at(190, hold(170))],
    [...[3, 4].map((i, k) => at(k * 70, show("s" + i, 80, { from: [CLAW[i] - 0.15, 0.95, 1.3], grow: 0.4 }))), at(160, shake(0.07)), at(160, burst([0.45, 0.6, 1.4], 7)), at(160, sound("rig-swish")), at(160, hold(170))],
    [at(0, hold(300)), at(140, show("six", 90, { from: [1.5, 1.35, 1.8], ease: "back" })), at(250, move("six", 90, { to: [0.05, 0.55, 1.5], grow: 1.2, ease: "in" })), at(335, shake(0.13)), at(335, burst([0, 0.56, 1.5], 13)), at(335, sound("rig-press")), at(335, hold(240))]],
  lose: [at(0, show("s2", 100, { grow: 0.4 })), at(150, hide("s2", 160))],
  finish: [...[0, 1, 2, 3, 4].map(i => at(i * 30, hide("s" + i, 140))), at(190, move("six", 90, { to: [0.05, 0.7, 1.5] })), at(260, hide("six", 140))], finishMs: 410 });

/* 망설임 없는 다음 획(방어·관통): 획 셋이 잇달아 그어져 화살괄호처럼 막아 서고 → 마지막 획 끝에서 붓촉이 멈추지 않고 그대로 뻗어 나가 꿰뚫음 */
rig("next-stroke", { color: 0xff9f8a, edge: 0xfff0ea,
  parts: { a: { shape: "slash", size: 0.75, at: [-0.5, 0.82, 1.3], rot: [0, 0, 0.5], glow: true, color: 0xa02838 }, b: { shape: "slash", size: 0.75, at: [0.45, 0.7, 1.35], rot: [0, 0, -0.5], glow: true, color: 0xa02838 }, c: { shape: "slash", size: 0.85, at: [-0.3, 0.45, 1.4], rot: [0, 0, 0.25], glow: true, color: 0xc43a3a }, tip: { shape: "blade", size: 0.6, at: [-1.15, 0.32, 1.5], rot: [0, 0, -1.3], color: 0x2a1c2c, metal: 0.2 } },
  beats: [[...["a", "b", "c"].flatMap((p, i) => [at(i * 100, show(p, 100, { grow: 0.25 })), at(i * 100 + 20, sound("rig-swish"))]), at(330, glow([0, 0.65, 1.5], 0.5)), at(330, shake(0.06)), at(330, hold(190))],
    [at(0, show("tip", 90, { grow: 0.4 })), at(110, move("tip", 90, { to: [-0.95, 0.4, 1.5] })), at(230, move("tip", 110, { to: [0.35, 0.58, 1.55], grow: 1.2, ease: "in" })), at(240, hide(["a", "b", "c"], 120)), at(335, shake(0.11)), at(335, burst([0.1, 0.57, 1.5], 12)), at(335, sound("rig-aim")), at(335, hold(230))]],
  lose: [at(0, show("a", 120, { grow: 0.3 })), at(160, hide("a", 170))],
  finish: [at(0, move("tip", 180, { to: [1.9, 0.75, 1.5], ease: "in" })), at(120, hide(null, 180))], finishMs: 320 });
