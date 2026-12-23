/* 연출 조립 세트(js/stage/compose.js) 본보기: 시험과 화면 찍기(tools/shot.mjs compose)만 쓴다. 게임 책장에는 걸려 있지 않다.
   흐름 = 못이 박히고 → 양옆에서 책장이 덮쳐 덮고 → 띠가 조여 → 책으로 닫힘. 진 주사위는 못이 부서짐 */
export const SAMPLE = {
  color: 0x9fd3ff, edge: 0xeaf6ff,
  parts: {
    nail: { shape: "nail", size: 0.5, at: [0, 1.0, 0.9], color: 0xb9c7d8, metal: 0.8 },
    left: { shape: "page", size: 0.62, at: [-0.95, 0.5, 0.55], rot: [0, 0.5, 0.06], color: 0xf1e6c8 },
    right: { shape: "page", size: 0.62, at: [0.95, 0.5, 0.55], rot: [0, -0.5, -0.06], color: 0xf1e6c8 },
    band: { shape: "band", size: 0.75, at: [0, 0.42, 0], color: 0x3f6fa8, spin: 0.25, metal: 0.6 },
    book: { shape: "book", size: 0.5, at: [0, 0.55, 1.5], color: 0x2c4f86 }
  },
  start: [[0, "cam", { k: 0.9 }], [0, "wave", { size: 2.2 }]],
  beats: [
    [[0, "show", { part: "nail", from: [0, 1.75, 0.9], ms: 200 }], [0, "ghost", { who: "user", n: 2 }], [260, "move", { part: "nail", to: [0, 0.86, 0.9], ms: 90, ease: "in" }], [340, "shake", { amp: 0.06 }], [340, "burst", { at: [0, 0.9, 1], n: 8, spread: 0.7 }], [340, "hold", { ms: 200 }]],
    [[0, "show", { part: "left", from: [-2.4, 0.7, 0.55], ms: 260 }], [0, "show", { part: "right", from: [2.4, 0.7, 0.55], ms: 260 }], [280, "move", { part: "left", to: [-0.42, 0.5, 0.95], rot: [0, 0.12, 0], ms: 140, ease: "in" }], [280, "move", { part: "right", to: [0.42, 0.5, 0.95], rot: [0, -0.12, 0], ms: 140, ease: "in" }], [410, "sound", { name: "drawer" }], [410, "glow", { at: [0, 0.5, 1.1], size: 0.6 }], [410, "hold", { ms: 220 }]],
    [[0, "show", { part: "band", grow: 1.7, ms: 380, ease: "in" }], [380, "shake", { amp: 0.08 }], [380, "flash", { at: [0, 0.45, 1.1], size: 0.6 }], [380, "light", {}], [380, "hold", { ms: 260 }]]
  ],
  lose: [[0, "show", { part: "nail", from: [0, 1.75, 0.9], ms: 180 }], [220, "shatter", { part: "nail", color: 0xff8a4a }]],
  finish: [[0, "hide", { part: ["nail", "band"], ms: 200 }], [80, "show", { part: "book", grow: 1.5, from: [0, 0.8, 1.9], ms: 260 }], [340, "move", { part: "book", grow: 0.9, ms: 110, ease: "in" }], [440, "hide", { part: ["left", "right"], ms: 160 }], [440, "ghost", { who: "foe", ms: 500, drift: 0.2 }], [440, "sound", { name: "book" }], [440, "shake", { amp: 0.12 }], [440, "wave", {}], [440, "hold", { ms: 420 }]],
  finishMs: 900
};
