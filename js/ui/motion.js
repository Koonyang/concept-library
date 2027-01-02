/* 손맛과 화면 전환(2026-12-24 큐 양: "웹페이지 넘기듯 툭툭 넘어간다"). 규칙은 모르고 겉만 움직인다. 진동은 쓰지 않는다(큐 양).
   bindPress(root)                     닿으면 눌리고 떼면 튕김
   change(root, kind, render)          앞 화면을 겹으로 옮겨 물러나게 하고 render() 한 새 화면을 들인다. kind: in | out | next | prev
   stageSwap(stage, kind)              무대를 바꾸기 직전에: 지금 무대 사진이 물러나고 카메라가 다가옴
   pickUp(el) → putDown(f, target)     고른 것이 칸으로 날아가 꽂힘(다시 그리기 앞·뒤로 나눠 부른다)
   burnPick(cards, chosen)             전투 각인: 고른 책장은 가운데로, 나머지는 탐
   openBook(root, stage, o) → {ready}  전투 입장. ready() 는 전투 화면이 섰을 때
   앞 화면은 섀도 DOM 안으로 옮긴다: id·클래스가 새 화면과 섞이지 않고 같은 style.css 를 그대로 쓴다. 겹은 누르기를 받지 않는다(전투 입장만 탭 = 건너뛰기). */
import { sfx } from "./sfx.js";

export const TURN_MS = 380, FLY_MS = 320, PICK_MS = 520, OPEN_MS = 1200, REOPEN_MS = 400;
const OUT = "cubic-bezier(.2,.8,.3,1)", IN_OUT = "cubic-bezier(.6,0,.3,1)";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const div = (cls, parent) => { const d = document.createElement("div"); d.className = cls; if (parent) parent.appendChild(d); return d; };

/* 겹: back = 무대와 화면 사이(지나간 무대), front = 화면 위(지나간 화면·날아가는 것·전투 입장) */
const back = div("mo-back"), front = div("mo-front");
document.body.insertBefore(back, document.getElementById("ui")); document.body.appendChild(front);
const shots = div("mo-shots", front), host = div("mo-host", front), shade = host.attachShadow({ mode: "open" });
shade.innerHTML = `<link rel="stylesheet" href="${new URL("./style.css", import.meta.url).href}"><style>#ui, #ui * { pointer-events: none !important; animation: none !important; transition: none !important; }</style>`;

/* ---------- 누르기 ---------- */
const PRESS = "button, [role=button]";
export function bindPress(root) {
  let cur = null;
  const spring = (el, s) => el.animate([{ scale: s }, { scale: 1 + (1 - s) * 0.55, offset: 0.45 }, { scale: 1 - (1 - s) * 0.15, offset: 0.75 }, { scale: 1 }], { duration: 260, easing: "ease-out" });
  const twin = el => { const at = [...el.attributes].filter(a => a.name === "id" || (a.name.startsWith("data-") && a.name !== "data-peek"));
    if (!at.length) return null; try { return root.querySelector(el.tagName + (el.classList[0] ? "." + CSS.escape(el.classList[0]) : "") + at.map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join("")); } catch (e) { return null; } };
  const release = () => { if (!cur) return; const c = cur; cur = null; c.up = performance.now(); spring(c.el, c.s); c.a.cancel(); last = c; };
  let last = null;
  document.addEventListener("pointerdown", e => {
    release(); last = null; const el = e.target.closest && e.target.closest(PRESS); if (!el || !root.contains(el) || el.disabled || calm()) return;
    const w = el.offsetWidth || 60, s = w > 260 ? 0.975 : w > 130 ? 0.955 : 0.92;
    cur = { el, s, a: el.animate([{ scale: 1 }, { scale: s }], { duration: 60, easing: "ease-out", fill: "forwards" }) };
  }, true);
  ["pointerup", "pointercancel"].forEach(t => document.addEventListener(t, release, true));
  addEventListener("blur", release);
  /* 누른 카드가 다시 그려졌으면 새 카드가 튕김을 이어받는다 */
  addEventListener("click", () => { const c = last; last = null; if (!c || root.contains(c.el) || performance.now() - c.up > 400) return; const n = twin(c.el); if (n) spring(n, c.s); });
}

/* ---------- 화면 바꾸기 ---------- */
const KEEP = new Set(["nav", "settings", "lore", "pause-menu", "burn-skip", "merge-skip"]);
const SCROLLS = "[data-scroll], .gd-scroll, .guest-grid, .floor-row, .book-detail, .shard-list";
function lift(root) {
  const kids = [...root.children].filter(e => !KEEP.has(e.id)); if (!kids.length || calm()) return null;
  for (const g of [...shade.querySelectorAll("#ui")].slice(0, -1)) g.remove();   /* 연달아 눌러도 두 장까지만 */
  const pos = kids.flatMap(k => [k, ...k.querySelectorAll(SCROLLS)]).filter(e => e.scrollTop || e.scrollLeft).map(e => [e, e.scrollTop, e.scrollLeft]);
  const g = document.createElement("div"); g.id = "ui"; g.style.cssText = root.style.cssText; if (root.dataset.screen) g.dataset.screen = root.dataset.screen;
  g.append(...kids); shade.appendChild(g);
  for (const [e, t, l] of pos) { e.scrollTop = t; e.scrollLeft = l; }
  return g;
}
function leave(g, kind) {
  const tab = kind === "next" || kind === "prev", dir = kind === "prev" ? 1 : -1;
  if (tab) g.querySelectorAll(".lobby-head, .lib-tabs").forEach(e => e.remove());   /* 탭 줄은 그 자리에 그대로 */
  else g.querySelectorAll(".lobby-head").forEach(e => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 80, fill: "forwards" }));   /* 제목 둘이 겹쳐 읽히지 않게 먼저 사라짐 */
  const to = tab ? { opacity: 0, translate: `${dir * 26}px 0` } : { opacity: 0, scale: kind === "out" ? 0.95 : 1.06 };
  g.animate([{ opacity: 1, translate: "0 0", scale: 1 }, to], { duration: tab ? 170 : 240, easing: "ease-in", fill: "forwards" }).finished.catch(() => {}).then(() => g.remove());
}
const ITEMS = [".floor-row", ".guest-card", ".veil-card", ".guest-detail", ".book-item", ".book-detail", "#deck-pile", ".deck-bar", ".pool-card", ".lib-card", ".lib-actions", ".key-card", ".gift-side", ".gift-card", ".im-shelf", ".im-item", ".moon-card", ".moon-top", ".shard", ".shard-bar", ".rcard > *"].join(",");
function enter(root, kind) {
  if (calm()) return; let i = 0;
  const from = kind === "next" ? { translate: "30px 6px", rotate: "1.2deg" } : kind === "prev" ? { translate: "-30px 6px", rotate: "-1.2deg" } : kind === "out" ? { translate: "0 -10px", scale: 1.03 } : { translate: "0 20px", scale: 0.95 };
  const base = kind === "next" || kind === "prev" ? 90 : 50;
  const head = base === 50 && root.querySelector(".lobby-head"); if (head) head.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 110, fill: "backwards" });
  for (const el of root.querySelectorAll(ITEMS)) {
    const r = el.getBoundingClientRect(); if (r.top > innerHeight || r.left > innerWidth || r.bottom < 0 || !r.width) continue;
    el.animate([{ opacity: 0, ...from }, { opacity: 1, translate: "0 0", scale: 1, rotate: "0deg" }], { duration: 260, delay: base + Math.min(i, 7) * 18, easing: OUT, fill: "backwards" });
    if (++i >= 20) break;
  }
}
function leaf(dir, ms, parent = front) {
  const box = div("mo-turn", parent), p = div("mo-leaf " + (dir > 0 ? "r" : "l"), box);
  p.animate([{ transform: "rotateY(0deg)", opacity: 0 }, { transform: `rotateY(${dir * -28}deg)`, opacity: 0.96, offset: 0.18 }, { transform: `rotateY(${dir * -120}deg)`, opacity: 0.96, offset: 0.7 }, { transform: `rotateY(${dir * -176}deg)`, opacity: 0 }], { duration: ms, easing: "cubic-bezier(.45,.1,.4,1)", fill: "forwards" })
    .finished.catch(() => {}).then(() => box.remove());
}
let depth = 0;
export function change(root, kind, render) {
  if (depth) return render();   /* 안에서 또 부르면(층 → 손님 목록) 바깥 것 하나만 */
  depth++; let g = null; try { g = lift(root); render(); } finally { depth--; if (g) leave(g, kind); }
  if ((kind === "next" || kind === "prev") && !calm()) leaf(kind === "next" ? 1 : -1, TURN_MS);
  enter(root, kind);
}

/* ---------- 무대 ---------- */
let swapAt = -1e9;
export function stageSwap(stage, kind) {
  if (!stage.snapshot || calm() || performance.now() - swapAt < 60) return; const c = stage.snapshot(); if (!c) return; swapAt = performance.now();
  while (back.children.length > 1) back.firstChild.remove();
  back.appendChild(c); stage.glide(kind);
  c.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: kind === "out" ? 1.02 : 1.14 }], { duration: 400, easing: "ease-in-out", fill: "forwards" }).finished.catch(() => {}).then(() => c.remove());
}

/* ---------- 날아가 꽂히기 ---------- */
function copy(el) {   /* 겉모습을 그대로 굳힌 사본(클래스·id 없음) */
  const n = el.cloneNode(true), A = [el, ...el.querySelectorAll("*")], B = [n, ...n.querySelectorAll("*")];
  A.forEach((a, i) => { const cs = getComputedStyle(a), b = B[i]; let t = ""; for (const k of cs) t += `${k}:${cs.getPropertyValue(k)};`; b.style.cssText = t; b.style.animation = b.style.transition = "none";
    for (const at of [...b.attributes]) if (at.name === "id" || at.name === "class" || at.name.startsWith("data-")) b.removeAttribute(at.name); });
  return n;
}
const box = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
export function pickUp(el) { return el && !calm() ? { at: box(el), node: copy(el) } : null; }
function place(node, r) { Object.assign(node.style, { position: "absolute", left: r.x - r.w / 2 + "px", top: r.y - r.h / 2 + "px", right: "auto", bottom: "auto", width: r.w + "px", height: r.h + "px", margin: "0", transform: "none", scale: "none", translate: "none", rotate: "none", opacity: "1", boxSizing: "border-box" }); front.appendChild(node); }
/* o.own: 사본 대신 도착할 칸의 모습으로 난다(덱: 큰 카드 → 책등) / o.quiet: 되돌아갈 때(꽂는 소리·불티 없음) */
export function putDown(f, target, o = {}) {
  if (!f || !target) return; const to = box(target), port = target.closest("[data-scroll]"); let hidden = false;
  if (port) { const p = port.getBoundingClientRect(); hidden = to.y < p.top || to.y > p.bottom; to.y = Math.max(p.top + 8, Math.min(p.bottom - 8, to.y)); }
  const node = o.own ? copy(target) : f.node, at = o.own ? { x: f.at.x, y: f.at.y, w: to.w, h: to.h } : f.at; place(node, at);
  const dx = to.x - at.x, dy = to.y - at.y, k = o.own ? 1 : Math.min(to.w / at.w, to.h / at.h), tilt = Math.max(-9, Math.min(9, dx / 30));
  target.animate([{ opacity: 0 }, { opacity: 0 }], { duration: FLY_MS - 20 });
  node.animate([{ translate: "0 0", scale: 1, rotate: "0deg", easing: "cubic-bezier(.3,.6,.6,1)" }, { translate: `${dx * 0.45}px ${dy * 0.45 - 34}px`, scale: (1 + k) / 2 * 1.14, rotate: `${tilt}deg`, offset: 0.45, easing: "cubic-bezier(.5,0,.8,.5)" },
    { translate: `${dx}px ${dy}px`, scale: k, rotate: "0deg", opacity: hidden ? 0 : 1 }], { duration: FLY_MS, fill: "forwards" })
    .finished.catch(() => {}).then(() => { node.remove(); if (!hidden && !o.quiet && target.isConnected) land(target); });
}
/* 탁: 눌렸다 튕기고 금빛 부스러기 */
export function land(el, o = {}) {
  sfx.slot(); if (calm()) return;
  el.animate([{ scale: 1.1 }, { scale: 0.94, offset: 0.35 }, { scale: 1.02, offset: 0.7 }, { scale: 1 }], { duration: 240, easing: "ease-out" });
  const r = box(el); sparks(r.x, r.y, { n: o.n || 9, w: r.w * 0.45, h: r.h * 0.4 });
}
function sparks(x, y, { n = 9, w = 20, h = 20, up = 18, ms = 460, cls = "" } = {}) {
  for (let i = 0; i < n; i++) { const s = div("mo-spark" + cls, front), a = i / n * Math.PI * 2 + Math.random(), px = x + Math.cos(a) * w, py = y + Math.sin(a) * h;
    s.style.left = px + "px"; s.style.top = py + "px";
    s.animate([{ opacity: 1, translate: "0 0", scale: 1 }, { opacity: 0, translate: `${Math.cos(a) * 16}px ${Math.sin(a) * 10 - up * Math.random()}px`, scale: 0.2 }], { duration: ms * (0.7 + Math.random() * 0.6), easing: "ease-out", fill: "forwards" }).finished.catch(() => {}).then(() => s.remove()); }
}

/* ---------- 전투 각인 ---------- */
export function burnPick(cards, chosen, held) {   /* held: 고른 카드는 무대의 책이 이어받는다(각인 컷신) */
  if (calm()) return; const c = box(chosen), mid = innerWidth / 2;
  if (held) chosen.animate([{ opacity: 1, filter: "brightness(1)" }, { opacity: 1, filter: "brightness(1.35)", offset: 0.4 }, { opacity: 0, filter: "brightness(1.6)" }], { duration: 240, fill: "forwards" });
  else chosen.animate([{ translate: "0 0", scale: 1, filter: "brightness(1)" }, { translate: `${mid - c.x}px -6px`, scale: 1.09, filter: "brightness(1.1) drop-shadow(0 0 16px rgba(255,206,110,.85))", offset: 0.6 }, { translate: `${mid - c.x}px -6px`, scale: 1.06, filter: "brightness(1.22) drop-shadow(0 0 26px rgba(255,206,110,1))" }], { duration: PICK_MS, easing: OUT, fill: "forwards" });
  chosen.style.zIndex = 2;
  cards.forEach(el => { if (el === chosen) return; el.classList.add("mo-burn"); const r = box(el);
    [0, 110, 220].forEach((t, i) => setTimeout(() => el.isConnected && sparks(r.x, r.y + r.h * (0.42 - i * 0.3), { n: 7, w: r.w * 0.45, h: 8, up: 46, ms: 520, cls: " ember" }), t)); });
}

/* ---------- 전투 입장 ---------- */
let opening = null;
export function coverRect(root) { const e = root.querySelector(".guest-detail .cover, #result .cover"); return e ? { at: box(e) } : null; }
/* o: {cover 표지 주소, from 표지 자리(coverRect), again 재도전} */
export function openBook(root, stage, o = {}) {
  if (opening) opening.kill(); if (calm()) return { ready() {}, opened: Promise.resolve() };
  let open; const opened = new Promise(r => { open = r; });   /* 장막이 걷히고 카메라가 제자리에 선 때(stage.glide 0.72초) */
  const snap = stage.snapshot && stage.snapshot(), g = lift(root), wrap = div("mo-open", front); if (snap) shots.appendChild(snap);
  let ready = false, lit = false, done = false, held = false, gone = false; const timers = [], at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const T = o.again ? { light: 60, full: 150, end: REOPEN_MS } : { light: 700, full: 850, end: OPEN_MS };
  const clear = () => { if (snap) snap.remove(); if (g) g.remove(); wrap.querySelectorAll(":scope > :not(.mo-light)").forEach(e => e.remove()); };
  /* 건너뛴 그 손가락의 click 이 아래 전투를 누르지 않게, 뗄 때까지는 겹을 남긴다 */
  const bye = () => { if (opening === me) opening = null; gone = true; if (!held) setTimeout(() => wrap.remove(), 60); };
  const up = () => { held = false; if (gone) setTimeout(() => wrap.remove(), 60); };
  const reveal = ms => { if (done) return; done = true; timers.forEach(clearTimeout); clear(); if (stage.glide) stage.glide("in"); setTimeout(open, 720); light.animate([{ opacity: lit ? 1 : 0.5 }, { opacity: 0 }], { duration: ms, easing: "ease-out", fill: "forwards" }).finished.catch(() => {}).then(bye); };
  const dark = div("mo-dark", wrap);
  if (!o.again) {
    const H = Math.min(innerHeight * 0.62, 250), W = H * 0.79, cx = innerWidth / 2, cy = innerHeight / 2, f = o.from ? o.from.at : { x: cx, y: innerHeight + H * 0.6, w: W * 0.7, h: H * 0.7 };
    const scene = div("mo-scene", wrap), book = div("mo-book", scene); Object.assign(book.style, { width: W + "px", height: H + "px", left: cx - W / 2 + "px", top: cy - H / 2 + "px" });
    book.innerHTML = `<i class="pg base"></i><i class="pg p3"></i><i class="pg p2"></i><i class="pg p1"></i><i class="cv">${o.cover ? `<img alt="">` : ""}</i>`; if (o.cover) book.querySelector("img").src = o.cover;
    dark.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: "ease-out", fill: "forwards" });
    if (snap) snap.animate([{ scale: 1 }, { scale: 1.12 }], { duration: 800, easing: "ease-in", fill: "forwards" });
    if (g) g.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 1.05 }], { duration: 220, easing: "ease-in", fill: "forwards" });
    /* 손님 정보의 표지 자리에서 떠올라 가운데로 → 펼쳐지며 책등이 가운데 오게 반 폭 옮김 → 안으로 */
    book.animate([{ transform: `translate(${f.x - cx}px, ${f.y - cy}px) scale(${f.h / H}) rotateZ(0deg)`, easing: OUT }, { transform: "translate(0, -6px) scale(1) rotateZ(-2deg)", offset: 0.36, easing: IN_OUT }, { transform: `translate(${W / 2}px, 0) scale(1.06) rotateZ(0deg)`, offset: 0.68, easing: "cubic-bezier(.6,0,.9,.5)" }, { transform: `translate(${W * 0.9}px, 0) scale(5.5) rotateZ(0deg)` }], { duration: 960, fill: "forwards" });
    [["cv", 340, 330], ["p1", 420, 300], ["p2", 490, 290], ["p3", 560, 280]].forEach(([k, delay, duration], i) => book.querySelector("." + k).animate([{ transform: "rotateY(0deg)" }, { transform: `rotateY(${-174 + i * 3}deg)` }], { duration, delay, easing: IN_OUT, fill: "both" }));
    at(330, () => sfx.enter());
  } else { leaf(1, REOPEN_MS, wrap); sfx.reopen(); if (g) g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, fill: "forwards" }); }
  const light = div("mo-light", wrap);
  light.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T.full - T.light, delay: T.light, easing: "ease-in", fill: "both" });
  /* 빛이 화면을 덮은 뒤에야 전투가 드러난다. 전투가 아직 안 섰으면(모델 받는 중) 빛 속에서 기다리되 4초까지만 */
  at(T.full, () => { lit = true; if (ready) reveal(T.end - T.full); }); at(4000, () => { lit = true; reveal(200); });
  wrap.addEventListener("pointerdown", e => { e.preventDefault(); held = true; ["pointerup", "pointercancel"].forEach(t => addEventListener(t, up, { once: true, capture: true })); if (!done) reveal(130); });
  const me = opening = { opened, ready() { ready = true; if (lit) reveal(T.end - T.full); }, kill() { done = true; open(); timers.forEach(clearTimeout); clear(); wrap.remove(); if (opening === me) opening = null; } };
  return me;
}
export const closeBook = () => { if (opening) opening.kill(); };
