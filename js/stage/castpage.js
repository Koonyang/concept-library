/* 개념의 서고 — 시전 컷신의 주인공, 책장 한 장(2026-12-31 큐 양: "책장이 주인공이 되어야 하는데"). 규칙과 무관한 그림.
     앞면  종이 테 안 짙은 판에 금선 판화 + 이름 + 주사위(종류·범위). 전설·최상급 책장은 저마다 제 그림(ART), 그 밖엔 첫 주사위 종류의 그림
     풀림  화면을 덮은 책장이 첫 주사위 종류대로 갈라진다: 참격 = 비스듬히 두 동강 · 관통 = 꿰뚫려 꽃잎처럼 벌어짐 · 타격 = 산산이 깨짐 · 방어 = 덧문처럼 젖혀짐 · 회피 = 결대로 미끄러짐
   makePage(hub, face) → { g, set(자세), stamp(i, k), tear(배율), kill() }. face = { key, name, foe, dice:[{ko, min, max, icon}] }
   카메라에 붙여 그린다(흔들리지 않고 무엇에도 가리지 않게). 그림은 한 장(TW×TH)에 모두: 주사위 없는 앞면 | 다 찬 앞면 | 뒷면 */
import * as THREE from "three";

const PW = 640, PH = 896, TW = PW * 3, ASP = PW / PH, FX = 320, FY = 300, TAU = Math.PI * 2, DIST = 2, FONT = '"Pretendard Variable", Pretendard, system-ui, sans-serif', NUM = '"Space Grotesk", "Pretendard Variable", Pretendard, sans-serif';
const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x, sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, out = x => 1 - Math.pow(1 - cl(x), 3);
const LOOK = { page: { rim: "#eadfc2", rim2: "#cdbb92", bg: ["#33231a", "#120c0b"], ink: "#efc56a", hot: "#fff0c4", text: "#fff4dc" }, foe: { rim: "#4a211d", rim2: "#2a100f", bg: ["#3d1110", "#110506"], ink: "#e2664a", hot: "#ffd2b8", text: "#ffe9dd" } };
const DIE = { 참격: "#ff9d7d", 관통: "#86cdf5", 타격: "#f3c65c", 방어: "#8fdca6", 회피: "#c9a7f7" };
/* 자리마다 같은 난수(그릴 때마다 같은 그림) */
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* ---------- 판화 ---------- 가운데가 0, 반지름 230 안. L(굵기, 진하기, 그리기) */
function pen(c, col, hot) {
  const L = (w, a, f, h) => { c.save(); c.globalAlpha = a; c.strokeStyle = h ? hot : col; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); f(c); c.stroke(); c.restore(); };
  const F = (a, f, k) => { c.save(); c.globalAlpha = a; c.fillStyle = k || col; c.beginPath(); f(c); c.fill(); c.restore(); };
  const ring = (r, w = 2, a = 0.6) => L(w, a, () => c.arc(0, 0, r, 0, TAU)), ray = (n, r0, r1, w = 1.5, a = 0.5, off = 0) => L(w, a, () => { for (let i = 0; i < n; i++) { const t = off + i / n * TAU, r = typeof r1 === "function" ? r1(i) : r1; c.moveTo(Math.cos(t) * r0, Math.sin(t) * r0); c.lineTo(Math.cos(t) * r, Math.sin(t) * r); } });
  const turn = (n, f) => { for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU); f(i); c.restore(); } };
  const blade = (r, w, a0, a1) => { c.arc(0, 0, r, a0, a1); const m = (a0 + a1) / 2; c.quadraticCurveTo(Math.cos(m) * (r - w) * 1.02, Math.sin(m) * (r - w) * 1.02, Math.cos(a0) * r, Math.sin(a0) * r); };
  return { c, L, F, ring, ray, turn, blade, hot };
}
const TYPE_ART = {
  참격: P => { P.ray(90, 50, i => 160 + 66 * ((i * 7) % 5) / 5, 1.2, 0.3); for (const [y, l, w, a] of [[-74, 178, 24, 0.8], [0, 232, 40, 1], [76, 166, 22, 0.8]]) { P.c.save(); P.c.rotate(-0.72); P.c.translate(y * 0.25, y); P.F(a, c => { c.moveTo(-l, 26); c.quadraticCurveTo(0, -w * 1.5, l, 10); c.quadraticCurveTo(0, w * 0.7, -l, 26); }); P.L(2, a, c => { c.moveTo(-l * 0.8, 6); c.quadraticCurveTo(0, -w * 1.5 - 10, l * 0.9, -4); }, 1); P.c.restore(); } },
  관통: P => { for (let i = 1; i < 7; i++) P.L(i % 2 ? 1.2 : 3, 0.65 - i * 0.05, c => c.ellipse(0, 0, 34 * i, 34 * i, 0, 0.35, TAU - 1.1)); P.ray(48, 205, 228, 2, 0.6); P.c.save(); P.c.rotate(-0.785); P.F(1, c => { c.moveTo(225, 0); c.lineTo(110, -34); c.lineTo(132, -8); c.lineTo(-225, -5); c.lineTo(-225, 5); c.lineTo(132, 8); c.lineTo(110, 34); }); P.L(2.5, 0.9, c => { c.moveTo(215, 0); c.lineTo(122, 0); }, 1); P.c.restore(); },
  타격: P => { const R = seeded(7); P.L(3, 0.85, c => { for (let i = 0; i < 15; i++) { let a = i / 15 * TAU, x = Math.cos(a) * 40, y = Math.sin(a) * 40; c.moveTo(x, y); for (let k = 1; k < 5; k++) { a += (R() - 0.5) * 0.7; x += Math.cos(a) * 44; y += Math.sin(a) * 44; c.lineTo(x, y); } } }); P.ray(60, 70, i => 120 + 100 * ((i * 11) % 7) / 7, 1.2, 0.35); P.ring(150, 1.5, 0.4); P.c.save(); P.c.rotate(-0.6); P.F(1, c => { c.rect(-14, -10, 28, 200); c.rect(-92, -92, 184, 84); }); P.L(3, 0.9, c => { c.rect(-80, -80, 160, 60); }, 1); P.c.restore(); },
  방어: P => { const sh = r => c => { c.moveTo(0, -r); c.bezierCurveTo(r * 0.4, -r * 0.8, r * 0.7, -r * 0.75, r * 0.85, -r * 0.7); c.bezierCurveTo(r * 0.9, r * 0.2, r * 0.5, r * 0.75, 0, r); c.bezierCurveTo(-r * 0.5, r * 0.75, -r * 0.9, r * 0.2, -r * 0.85, -r * 0.7); c.bezierCurveTo(-r * 0.7, -r * 0.75, -r * 0.4, -r * 0.8, 0, -r); }; P.ray(72, 90, 225, 1.2, 0.28); for (let i = 0; i < 6; i++) P.L(i ? 2 : 6, 1 - i * 0.13, sh(212 - i * 26)); P.F(0.95, sh(70)); },
  회피: P => { P.turn(7, i => { for (let k = 0; k < 5; k++) P.L(k ? 1.6 : 5, 1 - k * 0.17, c => { for (let t = 0; t <= 1.001; t += 0.05) { const r = 14 + 205 * t, a = t * 2.1 + k * 0.09; c[t ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } }); }); P.ring(226, 1.5, 0.5); }
};
const ART = {
  /* 세 갈래의 봉인: 세 방향에서 온 띠가 가운데 자물쇠에서 묶임 */
  "three-seals": P => { P.ray(120, 76, i => i % 3 ? 210 : 226, 1, 0.35); P.ring(228, 2, 0.7); P.ring(218, 1, 0.5); P.turn(3, () => { const c = P.c; P.F(0.18, () => c.rect(-34, -228, 68, 160)); P.L(3, 0.95, () => { c.moveTo(-34, -226); c.lineTo(-34, -64); c.moveTo(34, -226); c.lineTo(34, -64); }); P.L(2, 0.75, () => { for (let y = -214; y < -80; y += 22) { c.moveTo(-26, y); c.lineTo(0, y + 14); c.lineTo(26, y); } }); }); P.F(1, c => c.arc(0, 0, 74, 0, TAU), "#1a100c"); P.ring(74, 6, 1); P.ring(60, 1.5, 0.8); P.F(1, c => { c.arc(0, -10, 17, 0, TAU); c.moveTo(-9, 0); c.lineTo(9, 0); c.lineTo(17, 36); c.lineTo(-17, 36); }, P.hot); },
  /* 꼬리에서 떨어진 눈: 공작 깃 하나, 그 끝의 눈 */
  "fallen-eye": P => { const c = P.c; c.save(); c.rotate(0.32); c.translate(0, -36); P.L(1.6, 0.75, () => { for (let i = 0; i < 46; i++) { const y = 250 - i * 6.4, w = 40 + 115 * Math.sin(Math.min(1, i / 40) * 2.2); for (const s of [-1, 1]) { c.moveTo(0, y); c.quadraticCurveTo(s * w * 0.6, y - 20, s * w, y - 74 - i * 0.7); } } }); P.L(5, 1, () => { c.moveTo(0, 262); c.quadraticCurveTo(14, 120, 0, 40); }); for (const [r, a, k] of [[104, 1, "#1a100c"], [92, 0.55, null], [74, 1, "#123a40"], [52, 0.95, "#2fb3a6"], [31, 1, "#0b1420"]]) P.F(a, () => c.ellipse(0, -8 + (104 - r) * 0.28, r * 0.84, r, 0, 0, TAU), k); P.L(4, 1, () => c.ellipse(0, -8, 87, 104, 0, 0, TAU)); P.F(1, () => c.arc(9, -2, 9, 0, TAU), P.hot); c.restore(); },
  /* 핏빛 정원: 겹겹이 벌어진 장미와 가시 */
  "blood-garden": P => { const c = P.c; P.turn(9, i => P.L(2.4, 0.7, () => { c.moveTo(150, 0); c.bezierCurveTo(180, 40, 200, -30, 228, 14); for (const t of [168, 190, 210]) { c.moveTo(t, 4); c.lineTo(t + 8, i % 2 ? 22 : -18); } })); for (let k = 0; k < 6; k++) { const n = 9 - k, r = 168 - k * 27; c.save(); c.rotate(k * 0.5); P.turn(n, () => { P.F(1, () => { c.moveTo(0, 0); c.bezierCurveTo(r * 0.35, -r * 0.62, r * 1.02, -r * 0.45, r, 0); c.bezierCurveTo(r * 1.02, r * 0.3, r * 0.4, r * 0.35, 0, 0); }, ["#4a0c14", "#64101a", "#7d1520", "#9a1c27", "#b52a30", "#d2443c"][k]); P.L(2.2, 0.9, () => { c.moveTo(r * 0.3, -r * 0.42); c.bezierCurveTo(r * 0.7, -r * 0.55, r * 1.02, -r * 0.4, r, 0); c.bezierCurveTo(r * 1.0, r * 0.15, r * 0.8, r * 0.25, r * 0.6, r * 0.25); }); }); c.restore(); } P.F(1, () => c.arc(0, 0, 11, 0, TAU), P.hot); },
  /* 밤에 들어 올린 것: 초승달 아래 실에 매달려 올라가는 보석 */
  "lifted-at-night": P => { const c = P.c, R = seeded(31); P.L(1.2, 0.4, () => { for (let r = 128; r < 250; r += 9) { c.moveTo(r, -40); c.arc(0, -40, r, 0, TAU); } }); P.F(1, () => c.arc(0, -40, 122, 0, TAU), "#0f1322"); P.F(1, () => { c.arc(0, -40, 118, 0.5, TAU - 1.1); c.quadraticCurveTo(-66, -52, Math.cos(0.5) * 118, -40 + Math.sin(0.5) * 118); }); P.F(0.95, () => { for (let i = 0; i < 26; i++) { const a = R() * TAU, r = 140 + R() * 80, x = Math.cos(a) * r, y = -40 + Math.sin(a) * r * 0.8, s = 2 + R() * 4; c.moveTo(x, y - s * 2); c.lineTo(x + s * 0.5, y); c.lineTo(x, y + s * 2); c.lineTo(x - s * 0.5, y); } }, P.hot); P.L(2, 0.9, () => { c.moveTo(34, -250); c.lineTo(34, 34); }, 1); const g = [[34, 34], [92, 76], [34, 168], [-24, 76]]; P.F(1, () => g.forEach((q, i) => c[i ? "lineTo" : "moveTo"](...q)), "#7a2ec0"); P.F(0.75, () => { c.moveTo(34, 34); c.lineTo(54, 76); c.lineTo(34, 168); c.lineTo(12, 76); }, "#c998ff"); P.L(4, 1, () => { g.forEach((q, i) => c[i ? "lineTo" : "moveTo"](...q)); c.closePath(); c.moveTo(-24, 76); c.lineTo(92, 76); }, 1); P.L(1.6, 0.7, () => { for (let i = 0; i < 9; i++) { const a = 0.35 + i * 0.3; c.moveTo(34 + Math.cos(a) * 100, 90 + Math.sin(a) * 100); c.lineTo(34 + Math.cos(a) * 140, 90 + Math.sin(a) * 140); } }); },
  /* 형법 제10조: 기둥 넷이 받친 조문 석판 */
  "article-ten": P => { const c = P.c; P.ray(80, 60, 228, 1.1, 0.3); P.F(1, () => c.rect(-200, -112, 400, 330), "rgba(16,10,8,.72)"); P.F(1, () => { c.moveTo(-190, -112); c.lineTo(0, -214); c.lineTo(190, -112); }); P.F(1, () => { c.moveTo(-140, -122); c.lineTo(0, -196); c.lineTo(140, -122); }, "#1a100c"); P.L(4, 1, () => c.rect(-184, -100, 368, 22)); for (const x of [-150, -62, 62, 150]) { P.L(3, 0.95, () => { for (let k = -2; k <= 2; k++) { c.moveTo(x + k * 9, -66); c.lineTo(x + k * 10, 148); } }); P.F(1, () => { c.rect(x - 28, -76, 56, 9); c.rect(x - 28, 150, 56, 10); }); } P.F(1, () => { c.rect(-196, 166, 392, 14); c.rect(-212, 186, 424, 14); }); P.F(1, () => c.rect(-56, 6, 112, 84), "#1a100c"); P.L(3, 1, () => c.rect(-56, 6, 112, 84)); c.save(); c.fillStyle = P.hot; c.font = `800 74px ${NUM}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("10", 0, 52); c.restore(); },
  /* 개념의 정점: 펜촉이 한 줄을 긋고 마침표에 닿음 */
  apex: P => { const c = P.c; P.L(1.1, 0.4, () => { for (let i = 0; i < 40; i++) { const t = -2.7 + i * 0.058; c.moveTo(0, 150); c.lineTo(Math.cos(t) * 420, 150 + Math.sin(t) * 420); } }); P.F(1, () => { c.moveTo(0, 150); c.bezierCurveTo(-26, 60, -84, 6, -64, -70); c.lineTo(-44, -216); c.lineTo(44, -216); c.lineTo(64, -70); c.bezierCurveTo(84, 6, 26, 60, 0, 150); }); P.F(1, () => c.arc(0, -40, 17, 0, TAU), "#1a100c"); P.L(4, 1, () => { c.moveTo(0, -30); c.lineTo(0, 146); }); P.L(3, 0.9, () => { c.moveTo(0, -24); c.lineTo(0, 146); }, 1); P.L(6, 1, () => { c.moveTo(-226, 176); c.quadraticCurveTo(-110, 150, 0, 176); }); P.F(1, () => c.arc(24, 176, 11, 0, TAU), P.hot); }
};

/* ---------- 한 장 그리기 ---------- */
function outline(c, x0, seed, flip) { const R = seeded(seed), pts = [], n = 22, m = 7, e = () => 4 + R() * m; for (let i = 0; i <= n; i++) pts.push([i / n * PW, e()]); for (let i = 1; i <= n; i++) pts.push([PW - e(), i / n * PH]); for (let i = 1; i <= n; i++) pts.push([PW - i / n * PW, PH - e()]); for (let i = 1; i < n; i++) pts.push([e(), PH - i / n * PH]); c.beginPath(); pts.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x0 + (flip ? PW - x : x), y)); c.closePath(); }
function lines(c, name, max) { const w = s => c.measureText(s).width; if (w(name) <= max || !name.includes(" ")) return [name]; const p = name.split(" "); let best = null; for (let i = 1; i < p.length; i++) { const L = [p.slice(0, i).join(" "), p.slice(i).join(" ")], m = Math.max(...L.map(w)); if (!best || m < best.m) best = { m, L }; } return best.L; }
const cells = n => Array.from({ length: n }, (_, i) => { const w = n === 1 ? 420 : 500 / n; return { x: PW / 2 + (i - (n - 1) / 2) * w - w / 2, y: 756, w, h: 92 }; });
function draw(cv, face, icons) {
  const c = cv.getContext("2d"), K = LOOK[face.foe ? "foe" : "page"], dice = face.dice; c.clearRect(0, 0, TW, PH);
  for (const k of [0, 1, 2]) { const x = k * PW; c.save(); outline(c, x, 77, k === 2); const g = c.createLinearGradient(x, 0, x + PW, PH); g.addColorStop(0, K.rim); g.addColorStop(1, K.rim2); c.fillStyle = g; c.fill(); c.clip();
    const b = c.createRadialGradient(x + FX, k === 2 ? PH / 2 : FY, 20, x + FX, k === 2 ? PH / 2 : FY + 60, 560); b.addColorStop(0, K.bg[0]); b.addColorStop(1, K.bg[1]); c.fillStyle = b; c.fillRect(x + 32, 32, PW - 64, PH - 64);
    c.strokeStyle = K.ink; c.lineWidth = 3; c.strokeRect(x + 42, 42, PW - 84, PH - 84); c.lineWidth = 1; c.strokeRect(x + 50, 50, PW - 100, PH - 100);
    const P = pen(c, K.ink, K.hot);
    if (k === 2) { c.translate(x + FX, PH / 2); P.ray(96, 90, i => i % 2 ? 200 : 235, 1.4, 0.5); P.ring(90, 3, 0.9); P.ring(240, 2, 0.7); P.turn(8, () => P.L(2, 0.8, c => { c.moveTo(0, 0); c.quadraticCurveTo(40, -44, 86, 0); c.quadraticCurveTo(40, 44, 0, 0); })); c.restore(); continue; }
    c.save(); c.beginPath(); c.rect(x + 52, 52, PW - 104, 510); c.clip(); c.translate(x + FX, FY); c.scale(1.04, 1.04); (ART[face.key] || TYPE_ART[(dice[0] || {}).ko] || TYPE_ART.참격)(P); c.restore();
    /* 이름 */
    { const s = c.createLinearGradient(0, 500, 0, 610); s.addColorStop(0, "rgba(0,0,0,0)"); s.addColorStop(1, K.bg[1]); c.fillStyle = s; c.fillRect(x + 52, 500, PW - 104, PH - 552); }
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = K.text; let px = 80; const fit = () => { c.font = `800 ${px}px ${FONT}`; return lines(c, face.name, 520); }; let L = fit(); while (px > 40 && (Math.max(...L.map(s => c.measureText(s).width)) > 520 || (L.length > 1 && px > 66))) { px -= 2; L = fit(); }
    try { c.letterSpacing = "-2px"; } catch (e) { /* 옛 브라우저 */ } L.forEach((s, i) => c.fillText(s, x + FX, (dice.length ? 648 : 700) + (i - (L.length - 1) / 2) * px * 1.12)); try { c.letterSpacing = "0px"; } catch (e) { /* 무시 */ }
    if (dice.length) { c.strokeStyle = K.ink; c.globalAlpha = 0.6; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 110, 738); c.lineTo(x + PW - 110, 738); c.stroke(); c.globalAlpha = 1; }
    if (k === 1) cells(dice.length).forEach((q, i) => { const d = dice[i], one = dice.length === 1, f = one ? 92 : dice.length > 3 ? 40 : dice.length > 2 ? 50 : 68, s = f * 0.78; c.font = `700 ${f}px ${NUM}`; const t = `${d.min}–${d.max}`, w = c.measureText(t).width, gp = f * 0.16, x1 = x + q.x + (q.w - (s + gp + w)) / 2; if (icons[d.ko]) c.drawImage(icons[d.ko], x1, q.y + q.h / 2 - s / 2, s, s); c.textAlign = "left"; c.fillStyle = K.text; c.fillText(t, x1 + s + gp, q.y + q.h / 2 + 4); c.textAlign = "center"; });
    c.restore(); }
  c.fillStyle = "#fff"; c.fillRect(TW - 10, PH - 10, 10, 10);   /* 빛줄기용 흰 점 */
}
const iconImg = (svg, col) => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = "data:image/svg+xml," + encodeURIComponent(svg.replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" color="${col}" `)); });
const cache = new Map();
/* 미리 그려 둔다(개막할 때). 글꼴 조각과 아이콘을 받은 뒤 한 번에 */
export function prepPage(hub, face) {
  const key = JSON.stringify([face.key, face.name, face.foe, face.dice.map(d => [d.ko, d.min, d.max])]); let P = cache.get(key); if (P) return P;
  const cv = document.createElement("canvas"); cv.width = TW; cv.height = PH; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; P = { tex, face, done: false }; cache.set(key, P);
  if (cache.size > 6) { const [k0, old] = cache.entries().next().value; cache.delete(k0); old.tex.dispose(); }
  const go = icons => { draw(cv, face, icons); tex.needsUpdate = true; try { hub.renderer.initTexture(tex); } catch (e) { /* 그릴 때 올라간다 */ } }, text = face.name + "0123456789–"; go({});
  P.ready = Promise.all([Promise.all([...new Map(face.dice.filter(d => d.icon).map(d => [d.ko, d.icon]))].map(async ([ko, svg]) => [ko, await iconImg(svg, DIE[ko] || "#fff")])), ...(document.fonts ? [`800 80px ${FONT}`, `700 60px ${NUM}`].map(f => document.fonts.load(f, text).catch(() => 0)) : [])]).then(([I]) => { go(Object.fromEntries(I)); P.done = true; }); return P;
}

/* ---------- 갈라지는 조각 ---------- 책장 좌표: 가로 ±ASP/2, 세로 ±0.5 */
const FOCUS = [0, 0.5 - FY / PH], RECT = [[-ASP / 2, -0.5], [ASP / 2, -0.5], [ASP / 2, 0.5], [-ASP / 2, 0.5]];
/* 다각형에서 n·p <= d 인 쪽만 */
function clip(poly, nx, ny, d) { const o = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], a = p[0] * nx + p[1] * ny - d, b = q[0] * nx + q[1] * ny - d; if (a <= 0) o.push(p); if (a < 0 !== b < 0 && a !== b) { const t = a / (a - b); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return o; }
const VIEW = 0.32;   /* 화면을 덮었을 때 보이는 반폭(책장 좌표) */
const CUTS = {
  참격(R) { const a = 0.42, nx = -Math.sin(a), ny = Math.cos(a), d = FOCUS[0] * nx + FOCUS[1] * ny; return [1, -1].map(s => ({ poly: clip(RECT, -s * nx, -s * ny, -s * d), v: [s * (nx * 0.52 + ny * 0.16), s * (ny * 0.52 - nx * 0.16), 0.02], r: [0, 0, s * 0.16], at: 60 })); },
  관통(R) { const n = 14, off = 0.2, L = []; for (let i = 0; i < n; i++) { const a0 = off + i / n * TAU, a1 = off + (i + 1) / n * TAU, m = (a0 + a1) / 2, f = (a, s, p) => { const nx = -Math.sin(a) * s, ny = Math.cos(a) * s; return clip(p, nx, ny, FOCUS[0] * nx + FOCUS[1] * ny); }; const p = f(a1, 1, f(a0, -1, RECT)); L.push({ poly: p, v: [Math.cos(m) * 0.5, Math.sin(m) * 0.5, 0.12], r: [-Math.sin(m) * -1.5, Math.cos(m) * -1.5, 0], at: 40 * R(), hinge: [FOCUS[0] + Math.cos(m) * 0.34, FOCUS[1] + Math.sin(m) * 0.34] }); } return L; },
  타격(R) { const S = [[FOCUS[0] + 0.01, FOCUS[1]]]; for (let k = 1; k < 4; k++) for (let i = 0; i < 4 + k * 3; i++) { const a = i / (4 + k * 3) * TAU + k * 0.7 + R() * 0.3, r = [0, 0.09, 0.2, 0.36][k] * (0.85 + 0.3 * R()); S.push([FOCUS[0] + Math.cos(a) * r, FOCUS[1] + Math.sin(a) * r * 0.8]); }
    return S.map((s, i) => { let p = RECT; S.forEach((q, j) => { if (i === j || !p.length) return; const nx = q[0] - s[0], ny = q[1] - s[1]; p = clip(p, nx, ny, (q[0] * q[0] + q[1] * q[1] - s[0] * s[0] - s[1] * s[1]) / 2); }); const dx = s[0] - FOCUS[0], dy = s[1] - FOCUS[1], l = Math.hypot(dx, dy) || 1; return { poly: p, v: [dx / l * (0.32 + 0.3 * R()), dy / l * (0.3 + 0.25 * R()) - 0.05, 0.05 + 0.2 * R()], r: [(R() - 0.5) * 4, (R() - 0.5) * 4, (R() - 0.5) * 2.5], at: l * 220, small: 0.6 }; }); },
  방어() { const n = 6, w = ASP / n, L = []; for (let i = 0; i < n; i++) { const x0 = -ASP / 2 + i * w, s = i < n / 2 ? -1 : 1, k = s < 0 ? n / 2 - 1 - i : i - n / 2; L.push({ poly: clip(clip(RECT, -1, 0, -x0), 1, 0, x0 + w), v: [s * 0.3, 0, 0.02], r: [0, s * 1.5, 0], at: k * 50, hinge: [s < 0 ? x0 : x0 + w, FOCUS[1]] }); } return L; },
  회피(R) { const n = 11, h = 1 / n, L = []; for (let i = 0; i < n; i++) { const y0 = -0.5 + i * h, s = i % 2 ? 1 : -1, t = 0.16; const nx = -t, ny = 1, cut = (p, y, k) => clip(p, nx * k, ny * k, y * k); L.push({ poly: cut(cut(RECT, y0 - 0.06, -1), y0 + h + (i === n - 1 ? 0.2 : 0) - 0.06, 1), v: [s * 1.15, s * 1.15 * t, 0.01 * (i % 3)], r: [0.5 * s, 0, 0], at: 18 * (i % 4) }); } return L; }
};
function pieceGeo(poly, cx, cy, k, uv) { const g = new THREE.BufferGeometry(), v = [], t = [], ix = []; poly.forEach(([x, y]) => { v.push((x - cx) * k, (y - cy) * k, 0); t.push(...uv(x, y)); }); for (let i = 1; i < poly.length - 1; i++) ix.push(0, i, i + 1); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(t, 2)); g.setIndex(ix); return g; }
const region = k => (x, y) => [(k + x / ASP + 0.5) / 3, y + 0.5], WHITE = () => [1 - 5 / TW, 5 / PH];
const mat = (tex, o) => new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false, ...o });
const quad = (x0, y0, x1, y1, uv, cx = 0, cy = 0) => pieceGeo([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], cx, cy, 1, uv);

let soft = null; function softTex() { if (soft) return soft; const w = 96, h = 124, c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), I = x.createImageData(w, h), W = ASP / 2, X = W + 0.2;   /* 책장 모양에서 부드럽게 사그라드는 빛 */
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = Math.max(0, Math.abs((i + 0.5) / w * 2 - 1) * X - W + 0.02), dy = Math.max(0, Math.abs((j + 0.5) / h * 2 - 1) * 0.7 - 0.48), v = Math.pow(cl(1 - Math.hypot(dx, dy) / 0.21), 2.4), k = (j * w + i) * 4; I.data[k] = I.data[k + 1] = I.data[k + 2] = 255; I.data[k + 3] = 255 * v; }
  x.putImageData(I, 0, 0); soft = new THREE.CanvasTexture(c); soft.colorSpace = THREE.SRGBColorSpace; return soft; }

export function makePage(hub, face) {
  const { tex } = prepPage(hub, face), cam = hub.cam, g = new THREE.Group(), page = new THREE.Group(), geos = [], mats = [], M = o => { const m = mat(tex, o); mats.push(m); return m; }, G = q => { geos.push(q); return q; }; if (!cam.parent) hub.scene.add(cam); cam.add(g); g.add(page);
  const put = (geo, m, order, to = page) => { const x = new THREE.Mesh(G(geo), m); x.renderOrder = 900 + order; x.frustumCulled = false; to.add(x); return x; };
  const front = M({ side: THREE.FrontSide }), backM = M({ side: THREE.FrontSide }), glow = M({ map: softTex(), blending: THREE.AdditiveBlending, color: face.foe ? 0xff6a3c : 0xffd27a, opacity: 0, side: THREE.DoubleSide });
  const f = put(quad(-ASP / 2, -0.5, ASP / 2, 0.5, region(0)), front, 2), b = put(quad(-ASP / 2, -0.5, ASP / 2, 0.5, region(2)), backM, 2); b.rotation.y = Math.PI;
  /* 뒤에 번지는 빛 */ const halo = put(quad(-ASP / 2 - 0.2, -0.7, ASP / 2 + 0.2, 0.7, (x, y) => [x / (ASP + 0.4) + 0.5, y / 1.4 + 0.5]), glow, 1); halo.position.z = -0.01;
  const dice = cells(face.dice.length).map(q => { const x0 = q.x / PW * ASP - ASP / 2, x1 = (q.x + q.w) / PW * ASP - ASP / 2, y1 = 0.5 - q.y / PH, y0 = 0.5 - (q.y + q.h) / PH, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, m = M({ opacity: 0, side: THREE.FrontSide }), d = put(quad(x0, y0, x1, y1, region(1), cx, cy), m, 3); d.position.set(cx, cy, 0.004); return { d, m }; });
  const vh = () => 2 * DIST * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); let dead = false, tick = null;
  const me = { g, page, focus: FOCUS, get aspect() { return cam.aspect; },
    /* x·y 화면 높이 비율(가운데 0), h 화면 높이 대비 책장 높이, fx·fy 화면 가운데 둘 책장 속 자리 */
    set({ x = 0, y = 0, h = 0.86, rx = 0, ry = 0, rz = 0, o = 1, halo: a = 0, lit = 1 }) { const H = vh(), s = Math.max(1e-3, h * H); g.position.set(x * H, y * H, -DIST); page.rotation.set(rx, ry, rz); page.scale.setScalar(s); front.opacity = backM.opacity = o; front.color.setScalar(lit); glow.opacity = a * 0.6 * o; halo.visible = a > 0.01 && Math.cos(ry) > 0; },
    stamp(i, k) { const q = dice[i]; if (!q) return; q.m.opacity = cl(k * 2.2); q.d.scale.setScalar(1 + 0.7 * Math.pow(1 - cl(k), 3)); },
    kill() { if (dead) return; dead = true; if (tick) hub.tickers.delete(tick); if (hub.castLive === me) hub.castLive = null; cam.remove(g); geos.forEach(q => q.dispose()); mats.forEach(q => q.dispose()); },
    /* 화면을 덮은 자리(h = 배율)에서 종류대로 갈라져 흩어지고 스스로 치워진다 */
    tear(h, kind = (face.dice[0] || {}).ko) { const cut = CUTS[kind] || CUTS.참격, H = vh() * h, R = seeded(913), wide = (cam.aspect / (h * VIEW * 2)) || 1, MS = 520; page.visible = false; hub.castLive = me; g.position.set(0, 0, -DIST); const root = new THREE.Group(); root.scale.setScalar(H); root.position.set(-FOCUS[0] * H, -FOCUS[1] * H, 0); g.add(root);
      const m = M({ side: THREE.DoubleSide }), em = M({ side: THREE.DoubleSide, color: face.foe ? 0xff9a6a : 0xffe2a0 }), L = cut(R).filter(q => q.poly.length > 2).map(q => { const n = q.poly.length, c = q.hinge || q.poly.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]), o = new THREE.Group(); put(pieceGeo(q.poly, c[0], c[1], q.hinge ? 1.008 : 1.02, WHITE), em, 4, o).position.z = -0.002; put(pieceGeo(q.poly, c[0], c[1], 1, region(1)), m, 5, o); o.position.set(c[0], c[1], 0); root.add(o); return { ...q, o, c }; });
      const line = kind === "참격" ? put(quad(-0.6, -0.5, 0.6, 0.5, WHITE), M({ color: 0xffffff }), 7, root) : null; if (line) { line.position.set(FOCUS[0], FOCUS[1], 0.01); line.rotation.z = 0.42; }
      let t = 0; const step = dt => { t += dt * 1000; if (t >= MS) return me.kill(); for (const q of L) { const k = cl((t - q.at) / (MS - 140)), e = k * k * (1.9 - 0.9 * k), s = 1 - (q.small || 0) * k; q.o.position.set(q.c[0] + q.v[0] * e * wide, q.c[1] + q.v[1] * e * wide, q.v[2] * e); q.o.rotation.set(q.r[0] * e, q.r[1] * e, q.r[2] * e); q.o.scale.setScalar(s); } m.opacity = em.opacity = 1 - sm((t - 300) / (MS - 320));
        if (line) { const a = out(t / 70); line.scale.set(a, 0.012 * (1 - sm((t - 60) / 170)), 1); line.visible = t < 230; } }; step(0); tick = step; hub.tickers.add(step); }
  };
  me.set({}); return me;
}
/* 처음 쓸 때 멈칫하지 않게 셰이더를 데운다(stage-play.js warmSet) */
export function warmPage(fx) { const cv = document.createElement("canvas"); cv.width = cv.height = 4; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; for (const o of [{ side: THREE.FrontSide }, { side: THREE.DoubleSide }, { side: THREE.DoubleSide, blending: THREE.AdditiveBlending }]) fx.add(new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), mat(tex, o))); }
