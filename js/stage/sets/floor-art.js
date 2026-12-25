/* 전투 층 바닥 그림과 "세트의 얼굴" 그림(2026-12-24 리뉴얼). 외부 그림 없이 캔버스로 그린다.
   바닥은 사분면 하나(1024)를 거울 반복으로 편다(hall-floor.js 와 같은 방식): 캔버스 (0,0) = 단 가운데, 오른쪽 = x, 아래 = z, R 미터까지.
   싸움이 벌어지는 자리라 무늬는 바닥색에서 크게 튀지 않게, 금박 선은 가늘게. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { canvasTex, rng, cheapBump } from "./textures.js";

const R = 7.16, H = Math.PI / 2;
/* 그리기 도구: 단위는 미터 */
function pen(x, S, seed) {
  const m = v => v / R * S, rnd = rng(seed);
  const o = { m, rnd,
    fill(c) { x.fillStyle = c; x.fillRect(0, 0, S, S); },
    ring(r, w, c) { x.strokeStyle = c; x.lineWidth = m(w); x.beginPath(); x.arc(0, 0, m(r), 0, H); x.stroke(); },
    disc(r, c) { x.fillStyle = c; x.beginPath(); x.arc(0, 0, m(r), 0, 7); x.fill(); },
    glow(r, c0, c1) { const g = x.createRadialGradient(0, 0, 0, 0, 0, m(r)); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.beginPath(); x.arc(0, 0, m(r), 0, 7); x.fill(); },
    poly(pts, c, line, w) { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(m(a), m(b)) : x.moveTo(m(a), m(b))); x.closePath(); if (c) { x.fillStyle = c; x.fill(); } if (line) { x.strokeStyle = line; x.lineWidth = m(w); x.stroke(); } },
    path(pts, c, w) { x.strokeStyle = c; x.lineWidth = m(w); x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(m(a), m(b)) : x.moveTo(m(a), m(b))); x.stroke(); },
    rect(a, b, w, h, c) { x.fillStyle = c; x.fillRect(m(a), m(b), m(w), m(h)); },
    dot(a, b, r, c) { x.fillStyle = c; x.beginPath(); x.arc(m(a), m(b), m(r), 0, 7); x.fill(); },
    /* 각도 a, 거리 r 자리에서 f() 를 그린다(그 자리가 원점, 바깥쪽 = +x) */
    at(a, r, f) { x.save(); x.rotate(a); x.translate(m(r), 0); f(); x.restore(); },
    /* 각이 선 별 갈래(반쪽만 밝게) */
    ray(a, L, w, back, hi, lo) { const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [c * u - s * v, s * u + c * v]; o.poly([[0, 0], P(back, w), P(L, 0)], hi); o.poly([[0, 0], P(back, -w), P(L, 0)], lo); },
    star(a, b, r, c, n = 4) { const q = []; for (let k = 0; k < n * 2; k++) { const t = k * Math.PI / n, d = k % 2 ? r * 0.34 : r; q.push([a + Math.cos(t) * d, b + Math.sin(t) * d]); } o.poly(q, c); },
    leaf(a, b, L, w, t, c) { x.save(); x.translate(m(a), m(b)); x.rotate(t); x.fillStyle = c; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(m(L * 0.45), m(w), m(L), 0); x.quadraticCurveTo(m(L * 0.45), m(-w), 0, 0); x.fill(); x.restore(); },
    /* 바닥 칸: 어긋난 돌판(색 하나에 밝기만 흔듦) */
    slabs(sz, rgb, amp, joint, jw, brick = 0.5) { for (let j = -1; j * sz < R + sz; j++) for (let i = -2; i * sz < R + sz * 2; i++) { const k = 1 - amp / 2 + rnd() * amp, a = i * sz + (j & 1 ? sz * brick : 0); o.rect(a, j * sz, sz, sz, `rgb(${rgb.map(v => v * k | 0)})`); } 
      for (let j = 0; j * sz < R; j++) { o.path([[0, j * sz], [R, j * sz]], joint, jw); for (let i = -1; i * sz < R + sz; i++) { const a = i * sz + (j & 1 ? sz * brick : 0); o.path([[a, j * sz], [a, j * sz + sz]], joint, jw); } } },
    /* 마루: 세로(z) 널 */
    boards(w, rgb, amp, gap) { for (let i = 0; i * w < R; i++) { let y = -rnd() * 2; while (y < R) { const L = 1.6 + rnd() * 1.6, k = 1 - amp / 2 + rnd() * amp; o.rect(i * w, y, w, L, `rgb(${rgb.map(v => v * k | 0)})`); o.path([[i * w, y], [i * w + w, y]], gap, 0.012);
      for (let q = 0; q < 3; q++) { const a = i * w + rnd() * w; o.path([[a, y + 0.05], [a + (rnd() - 0.5) * 0.04, y + L - 0.05]], "rgba(20,10,6,.16)", 0.008); } o.dot(i * w + 0.05, y + 0.07, 0.012, gap); o.dot(i * w + w - 0.05, y + 0.07, 0.012, gap); y += L; } o.path([[i * w, 0], [i * w, R]], gap, 0.014); } },
    specks(n, c, r) { for (let i = 0; i < n; i++) o.dot(rnd() * R, rnd() * R, r * (0.4 + rnd()), c); },
    /* 팔각 단 가장자리 띠: 안쪽 변까지 거리 d, 굵기 w */
    oct(d, w, c) { const r = d / Math.cos(Math.PI / 8), q = [-1, 0, 1, 2, 3, 4, 5].map(i => [Math.cos((i - 0.5) * Math.PI / 4) * r, Math.sin((i - 0.5) * Math.PI / 4) * r]); o.path(q, c, w); },
  };
  return o;
}
const BR = "#b98f4e", BR_D = "#6f5230", BR_L = "#dcb878";

const FLOORS = {
  /* 법정: 짙은 마루, 가운데 진홍 융단(금 테·마름모), 액자 테두리 */
  court(x, S) { const p = pen(x, S, 11); p.boards(0.34, [96, 62, 42], 0.34, "rgba(20,10,6,.8)");
    x.strokeStyle = "#2c1a12"; x.lineWidth = p.m(0.36); x.strokeRect(p.m(-1), p.m(-1), p.m(1 + 6.12), p.m(1 + 5.0)); x.strokeStyle = BR; x.lineWidth = p.m(0.035); x.strokeRect(p.m(-1), p.m(-1), p.m(1 + 5.92), p.m(1 + 4.8)); x.strokeRect(p.m(-1), p.m(-1), p.m(1 + 6.32), p.m(1 + 5.2));
    for (let i = 0; i < 9; i++) { p.star(1.6 + i * 0.52, 5.0, 0.1, i % 2 ? BR_D : BR); p.star(6.12, 0.3 + i * 0.52, 0.1, i % 2 ? BR_D : BR); }
    p.rect(0, 0, 1.05, R, "#571722"); p.rect(0.98, 0, 0.07, R, "#2c0c12"); p.rect(0.9, 0, 0.035, R, BR); p.rect(0.72, 0, 0.018, R, BR_D);
    for (let i = 0; i < 20; i++) p.star(0.81, 0.18 + i * 0.36, 0.06, i % 2 ? BR_D : BR);
    for (let i = 3; i < 9; i++) { const c = i * 0.9; p.poly([[0, c - 0.42], [0.5, c], [0, c + 0.42]], "#6d1f2c", BR_D, 0.02); p.star(0, c, 0.14, BR); }
    p.disc(2.02, "#2c1a12"); p.disc(1.86, "#4d141e"); p.ring(1.98, 0.05, BR); p.ring(1.8, 0.02, BR_D); p.ring(1.42, 0.03, BR);
    for (let i = 0; i < 9; i++) p.at((i + 0.5) / 9 * H, 1.6, () => { p.leaf(0, -0.13, 0.26, 0.09, 1.2, i % 2 ? BR_D : BR); }); },
  /* 문서고: 바구니 짜임 쪽매, 팔각 놋쇠 띠, 가운데 등불 햇살 */
  archive(x, S) { const p = pen(x, S, 23), u = 0.72; p.fill("#3a281c");
    for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) for (let k = 0; k < 4; k++) { const b = 0.8 + p.rnd() * 0.36, c = `rgb(${100 * b | 0},${70 * b | 0},${46 * b | 0})`, g = 0.012; (i + j) & 1 ? p.rect(i * u + g, j * u + k * u / 4 + g, u - g * 2, u / 4 - g * 2, c) : p.rect(i * u + k * u / 4 + g, j * u + g, u / 4 - g * 2, u - g * 2, c); }
    p.oct(6.35, 0.62, "#2a1b13"); p.oct(6.08, 0.04, BR); p.oct(6.62, 0.04, BR);
    for (let i = 0; i < 12; i++) { const t = -2.4 + i * 0.436; for (const a of [0, Math.PI / 4, H]) { const c = Math.cos(a), s = Math.sin(a); p.star(c * 6.35 - s * t, s * 6.35 + c * t, 0.12, i % 2 ? BR_D : BR); } }
    p.disc(2.7, "#2d1e15"); p.ring(2.68, 0.06, BR); p.ring(2.5, 0.018, BR_D); p.glow(2.5, "rgba(190,120,50,.4)", "rgba(60,36,20,0)");
    for (let i = 0; i <= 18; i++) p.at(i / 18 * H, 2.12, () => { p.rect(0, -0.014, i % 3 ? 0.14 : 0.3, 0.028, i % 3 ? BR_D : BR); });
    for (let i = 0; i <= 4; i++) p.ray(i * Math.PI / 8, i % 2 ? 1.6 : 2.0, i % 2 ? 0.11 : 0.17, 0.9, BR, BR_D);
    p.disc(1.02, "#241710"); p.ring(1.02, 0.04, BR); },
  /* 시계: 푸른 돌판, 눈금 고리, 새겨 넣은 톱니, 열두 갈래 별 */
  clock(x, S) { const p = pen(x, S, 37), G = "#7f93b6", GD = "#4a5a7c"; p.slabs(0.9, [78, 92, 122], 0.2, "rgba(20,28,46,.8)", 0.02); p.specks(500, "rgba(20,28,46,.18)", 0.02);
    p.ring(6.6, 0.9, "#2b364f"); p.ring(6.16, 0.045, BR); p.ring(7.04, 0.045, BR);
    for (let i = 0; i <= 15; i++) p.at(i / 15 * H, 6.24, () => { const big = i % 5 === 0; p.rect(0, big ? -0.05 : -0.016, big ? 0.62 : 0.24, big ? 0.1 : 0.032, big ? BR_L : G); });
    for (let i = 0; i < 3; i++) p.at((i + 0.5) / 3 * H, 6.68, () => p.star(0, 0, 0.13, BR));
    const gear = (a, r, q, n, c, c2) => { x.save(); x.rotate(a); x.translate(p.m(r), 0); for (let k = 0; k < n; k++) { x.save(); x.rotate(k / n * Math.PI * 2); p.rect(q * 0.94, -q * 0.09, q * 0.2, q * 0.18, c); x.restore(); } x.strokeStyle = c; x.lineWidth = p.m(q * 0.16); x.beginPath(); x.arc(0, 0, p.m(q * 0.88), 0, 7); x.stroke(); x.lineWidth = p.m(q * 0.09); for (let k = 0; k < 3; k++) { x.save(); x.rotate(k * Math.PI / 3); x.beginPath(); x.moveTo(p.m(-q * 0.85), 0); x.lineTo(p.m(q * 0.85), 0); x.stroke(); x.restore(); } p.dot(0, 0, q * 0.24, c); p.dot(0, 0, q * 0.11, c2); x.restore(); };
    p.ring(4.55, 1.7, "#36435f"); p.ring(5.4, 0.03, G); p.ring(3.7, 0.03, G); gear(Math.PI / 4, 4.55, 0.74, 14, "#7e7050", "#36435f"); gear(0, 4.55, 0.52, 10, GD, "#36435f"); gear(H, 4.55, 0.52, 10, GD, "#36435f"); gear(0.42, 4.75, 0.3, 8, "#66604c", "#36435f"); gear(H - 0.42, 4.75, 0.3, 8, "#66604c", "#36435f");
    p.disc(3.1, "#27324a"); p.ring(3.1, 0.06, BR); p.ring(2.9, 0.015, G); p.glow(2.8, "rgba(130,170,230,.35)", "rgba(40,56,90,0)");
    for (let i = 0; i <= 6; i++) p.ray(i * Math.PI / 12, i % 3 ? 2.0 : 2.75, i % 3 ? 0.1 : 0.2, 0.7, i % 3 ? G : BR_L, i % 3 ? GD : BR_D); p.disc(0.5, "#27324a"); p.ring(0.5, 0.05, BR); p.star(0, 0, 0.32, BR_L, 6); },
  /* 천문: 남보라 대리석 별자리판, 어긋난 황도 원, 행성 길, 해 */
  observatory(x, S) { const p = pen(x, S, 53), G = "#b7a4e0", GD = "#6a5a96"; p.slabs(1.2, [66, 58, 100], 0.16, "rgba(18,14,36,.7)", 0.018); for (let i = 0; i < 16; i++) { let a = p.rnd() * R, b = p.rnd() * R; const q = [[a, b]]; for (let k = 0; k < 7; k++) q.push([a += (p.rnd() - 0.3) * 0.5, b += (p.rnd() - 0.4) * 0.5]); p.path(q, "rgba(180,165,225,.13)", 0.016); }
    p.ring(6.62, 0.86, "#241d40"); p.ring(6.2, 0.04, BR); p.ring(7.04, 0.04, BR);
    for (let i = 0; i <= 30; i++) p.at(i / 30 * H, 6.28, () => p.rect(0, -0.012, i % 5 ? 0.12 : 0.26, 0.024, i % 5 ? GD : BR_L));
    for (let i = 0; i < 6; i++) p.at((i + 0.5) / 6 * H, 6.76, () => { p.dot(0, 0, 0.13, G); p.dot(0.03 * (i - 2.5), 0, 0.12, i === 2 || i === 3 ? G : "#241d40"); });
    p.disc(5.3, "#1f1a3e"); p.glow(5.3, "rgba(110,84,190,.5)", "rgba(31,26,62,0)"); p.ring(5.3, 0.05, BR); p.ring(5.12, 0.014, GD);
    for (let i = 0; i < 130; i++) { const a = p.rnd() * H, r = 1.4 + p.rnd() * 3.6; p.dot(Math.cos(a) * r, Math.sin(a) * r, 0.01 + p.rnd() * 0.018, "rgba(230,222,255,.75)"); }
    p.ring(4.3, 0.014, GD); p.ring(3.3, 0.014, GD); p.ring(2.35, 0.014, GD);
    const c = [[4.7, 0.9], [4.0, 1.5], [3.5, 1.1], [3.0, 2.0], [2.2, 2.6], [2.7, 3.3], [1.5, 3.5], [0.8, 4.4]]; p.path([0, 1, 2, 3, 4, 6, 7].map(i => c[i]), "rgba(220,184,120,.65)", 0.018); p.path([c[4], c[5]], "rgba(220,184,120,.65)", 0.018); c.forEach(([a, b], i) => p.star(a, b, i % 3 ? 0.1 : 0.17, BR_L));
    p.dot(Math.cos(0.5) * 2.35, Math.sin(0.5) * 2.35, 0.12, "#8fb8e8"); p.dot(Math.cos(1.1) * 3.3, Math.sin(1.1) * 3.3, 0.16, "#d08a68");
    for (let i = 0; i <= 8; i++) p.ray(i * Math.PI / 16, i % 2 ? 1.15 : 1.55, 0.1, 0.72, BR_L, BR_D); p.disc(0.68, BR); p.disc(0.6, "#e8c584"); p.star(0, 0, 0.42, BR_D, 4); },
  /* 지하: 닳은 판석, 금 간 자리와 이끼, 쇠사슬 고리 봉인 */
  crypt(x, S) { const p = pen(x, S, 71), MO = "rgba(86,128,82,"; p.fill("#24241f"); let y = 0; for (let j = 0; y < R; j++) { const h = 0.8 + p.rnd() * 0.45; let a = -p.rnd() * 0.8; while (a < R) { const w = 0.8 + p.rnd() * 0.9, k = 0.78 + p.rnd() * 0.36, g = 0.025; x.fillStyle = `rgb(${88 * k | 0},${85 * k | 0},${74 * k | 0})`; x.beginPath(); x.roundRect(p.m(a + g), p.m(y + g), p.m(w - g * 2), p.m(h - g * 2), p.m(0.06)); x.fill(); x.strokeStyle = "rgba(190,186,160,.12)"; x.lineWidth = 2; x.stroke();
      if (p.rnd() < 0.3) { let u = a + p.rnd() * w, v = y; const q = [[u, v]]; for (let t = 0; t < 5; t++) q.push([u += (p.rnd() - 0.5) * 0.3, v += h / 5]); p.path(q, "rgba(18,18,14,.7)", 0.018); } a += w; } y += h; }
    for (let i = 0; i < 260; i++) p.dot(p.rnd() * R, p.rnd() * R, 0.03 + p.rnd() * 0.07, MO + (0.06 + p.rnd() * 0.14) + ")"); p.specks(400, "rgba(16,16,12,.3)", 0.02);
    p.oct(6.4, 0.5, "#2b2a25"); p.oct(6.16, 0.03, "#7f7a66"); p.oct(6.64, 0.03, "#7f7a66");
    p.disc(3.2, "#33322b"); p.ring(3.2, 0.07, "#85806c"); p.ring(2.2, 0.05, "#85806c"); p.glow(2.2, "rgba(96,190,130,.32)", "rgba(40,60,46,0)");
    for (let i = 0; i < 9; i++) p.at((i + 0.5) / 9 * H, 2.7, () => { x.strokeStyle = i % 2 ? "#6d6e70" : "#8b8c8c"; x.lineWidth = p.m(0.05); x.beginPath(); x.ellipse(0, 0, p.m(i % 2 ? 0.05 : 0.12), p.m(0.26), 0, 0, 7); x.stroke(); });
    for (let i = 0; i < 7; i++) p.at((i + 0.5) / 7 * H, 1.86, () => { const s = [[-0.14, 0, 0.14, 0], [-0.14, -0.08, 0.02, 0.06], [0.02, -0.08, 0.14, 0.06]].slice(0, 1 + i % 3); for (const [a, b, c, d] of s) p.path([[a, b], [c, d]], "rgba(140,220,165,.6)", 0.028); });
    p.poly([[1.5, 0], [0, 1.5], [-1.5, 0], [0, -1.5]], null, "#85806c", 0.045); p.ring(1.06, 0.03, "#85806c"); p.ring(0.42, 0.1, "#8b8c8c"); p.dot(0, 0, 0.2, "rgba(140,230,170,.75)"); },
  /* 온실: 두 색 마름모 타일, 이끼 줄눈, 잎 화환 모자이크 */
  greenhouse(x, S) { const p = pen(x, S, 83), u = 0.62; p.fill("#33402f"); x.save(); x.rotate(Math.PI / 4); for (let i = -1; i < 18; i++) for (let j = -9; j < 9; j++) { const k = 0.86 + p.rnd() * 0.24, c = (i + j) & 1 ? [132, 126, 100] : [78, 92, 70]; p.rect(i * u + 0.018, j * u + 0.018, u - 0.036, u - 0.036, `rgb(${c.map(v => v * k | 0)})`); } x.restore();
    for (let i = 0; i < 160; i++) p.dot(p.rnd() * R, p.rnd() * R, 0.02 + p.rnd() * 0.06, `rgba(70,120,58,${0.1 + p.rnd() * 0.2})`);
    p.oct(6.35, 0.6, "#28382a"); p.oct(6.06, 0.04, "#a99c6c"); p.oct(6.64, 0.04, "#a99c6c");
    for (const a of [0, Math.PI / 4, H]) for (let i = 0; i < 13; i++) { const t = -2.4 + i * 0.4, c = Math.cos(a), s = Math.sin(a); p.leaf(c * 6.35 - s * t, s * 6.35 + c * t, 0.34, 0.09, a + H + (i % 2 ? 0.6 : -0.6), i % 2 ? "#6a9a54" : "#4c7a46"); }
    p.disc(3.3, "#a89f78"); p.disc(3.18, "#2d4a34"); p.ring(2.36, 0.04, "#d0c49a"); p.disc(2.3, "#9a946f");
    for (let i = 0; i < 40; i++) p.at(p.rnd() * H, p.rnd() * 2.2, () => p.rect(-0.05, -0.05, 0.1, 0.1, "rgba(110,100,66,.18)"));
    p.ring(2.77, 0.03, "#8a6a40"); for (let i = 0; i < 14; i++) { const a = (i + 0.5) / 14 * H; p.leaf(Math.cos(a) * 2.77, Math.sin(a) * 2.77, 0.36, 0.11, a + H + (i % 2 ? 0.75 : -0.75), ["#7fb060", "#5c9250", "#96bf6c"][i % 3]); if (i % 4 === 1) p.dot(Math.cos(a) * 2.95, Math.sin(a) * 2.95, 0.085, "#d88090"); }
    for (let i = 0; i <= 4; i++) { p.leaf(0, 0, i % 2 ? 1.5 : 1.95, i % 2 ? 0.34 : 0.42, i * Math.PI / 8, i % 2 ? "#5c8a52" : "#8a4c5c"); if (!(i % 2)) p.leaf(0, 0, 1.5, 0.22, i * Math.PI / 8, "#ac707a"); } p.disc(0.42, "#d0a552"); p.ring(0.42, 0.05, "#8a6a40"); for (let i = 0; i < 5; i++) p.at((i + 0.5) / 5 * H, 0.24, () => p.dot(0, 0, 0.04, "#8a6a40")); },
  /* 공방: 미끄럼막이 철판, 리벳, 톱니 문장, 그을음 */
  workshop(x, S) { const p = pen(x, S, 97), u = 1.8; p.fill("#57504a"); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = 0.84 + p.rnd() * 0.3; p.rect(i * u, j * u, u, u, `rgb(${92 * k | 0},${84 * k | 0},${78 * k | 0})`); if ((i + j) & 1) for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { x.save(); x.translate(p.m(i * u + 0.22 + a * 0.195), p.m(j * u + 0.22 + b * 0.195)); x.rotate((a + b) & 1 ? 0.785 : -0.785); p.rect(-0.07, -0.016, 0.14, 0.032, "rgba(150,140,130,.55)"); p.rect(-0.07, 0.012, 0.14, 0.012, "rgba(26,22,20,.5)"); x.restore(); } }
    for (let i = 0; i < 5; i++) { p.path([[i * u, 0], [i * u, R]], "#2a2522", 0.03); p.path([[0, i * u], [R, i * u]], "#2a2522", 0.03); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (const [a, b] of [[0.12, 0.12], [u - 0.12, 0.12], [0.12, u - 0.12], [u - 0.12, u - 0.12], [u / 2, 0.12], [0.12, u / 2]]) { p.dot(i * u + a + 0.01, j * u + b + 0.012, 0.05, "#2a2522"); p.dot(i * u + a, j * u + b, 0.042, "#9a8f82"); }
    p.oct(6.4, 0.46, "#2c2724"); p.oct(6.17, 0.045, "#a8683e"); p.oct(6.63, 0.045, "#a8683e"); for (const a of [0, Math.PI / 4, H]) for (let i = 0; i < 9; i++) { const t = -2.3 + i * 0.575, c = Math.cos(a), s = Math.sin(a); p.dot(c * 6.4 - s * t, s * 6.4 + c * t, 0.075, "#b9744a"); p.dot(c * 6.4 - s * t, s * 6.4 + c * t, 0.035, "#5c3622"); }
    p.disc(3.15, "#2e2926"); const C = "#a8683e", CD = "#6e432c"; for (let i = 0; i <= 5; i++) p.at(i / 5 * H, 2.62, () => p.poly([[0, -0.24], [0.4, -0.17], [0.4, 0.17], [0, 0.24]], C)); p.ring(2.5, 0.36, C); p.ring(2.36, 0.05, CD); p.ring(2.62, 0.02, "#d29a6a");
    for (let i = 0; i < 6; i++) p.at((i + 0.5) / 6 * H, 2.5, () => { p.dot(0, 0, 0.07, CD); p.dot(-0.01, -0.01, 0.05, "#d29a6a"); });
    for (const a of [0, Math.PI / 4, H]) { x.save(); x.rotate(a); p.poly([[0.6, -0.2], [2.35, -0.12], [2.35, 0.12], [0.6, 0.2]], CD); p.poly([[0.6, -0.11], [2.35, -0.05], [2.35, 0.05], [0.6, 0.11]], C); x.restore(); }
    p.disc(0.92, C); p.ring(0.8, 0.04, CD); p.disc(0.5, "#2e2926"); p.glow(0.5, "rgba(255,130,50,.9)", "rgba(150,50,16,.2)"); p.ring(0.5, 0.05, "#d29a6a");
    for (let i = 0; i < 14; i++) { const a = p.rnd() * R, b = p.rnd() * R, r = p.m(0.3 + p.rnd() * 0.7), g = x.createRadialGradient(p.m(a), p.m(b), 0, p.m(a), p.m(b), r); g.addColorStop(0, "rgba(14,10,8,.3)"); g.addColorStop(1, "rgba(14,10,8,0)"); x.fillStyle = g; x.fillRect(p.m(a) - r, p.m(b) - r, r * 2, r * 2); } },
  /* 필사실: 무늬 구운 타일, 덩굴 테두리, 가운데 장미창 */
  scriptorium(x, S) { const p = pen(x, S, 113), u = 0.6; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const k = 0.84 + p.rnd() * 0.26, d = (i + j) & 1; p.rect(i * u, j * u, u, u, `rgb(${(d ? [104, 62, 50] : [98, 86, 74]).map(v => v * k | 0)})`); const a = (i + 0.5) * u, b = (j + 0.5) * u, c = d ? "rgba(196,160,112,.55)" : "rgba(54,44,38,.45)";
      if (d) { for (let q = 0; q < 4; q++) p.leaf(a, b, 0.23, 0.07, q * H + Math.PI / 4, c); p.dot(a, b, 0.045, c); } else { p.poly([[a - 0.2, b], [a, b - 0.2], [a + 0.2, b], [a, b + 0.2]], null, c, 0.02); p.dot(a, b, 0.04, c); } }
    for (let i = 0; i < 13; i++) { p.path([[i * u, 0], [i * u, R]], "rgba(30,22,20,.8)", 0.022); p.path([[0, i * u], [R, i * u]], "rgba(30,22,20,.8)", 0.022); }
    const V = [["#8a2f38", "#5c1f2a"], ["#34558c", "#213a63"], ["#b98a3a", "#7a5a26"], ["#3e7048", "#28492f"], ["#66408a", "#432a5c"]];
    x.strokeStyle = "#2a2028"; x.lineWidth = p.m(0.56); x.strokeRect(p.m(-1), p.m(-1), p.m(7.1), p.m(6.0)); x.strokeStyle = BR; x.lineWidth = p.m(0.035); x.strokeRect(p.m(-1), p.m(-1), p.m(6.84), p.m(5.74)); x.strokeRect(p.m(-1), p.m(-1), p.m(7.36), p.m(6.26));
    for (let i = 0; i < 12; i++) { p.leaf(0.2 + i * 0.5, 5.0, 0.36, 0.09, i % 2 ? 0.6 : -0.6, i % 3 ? "#5c8052" : BR); if (i < 10) p.leaf(6.1, 0.2 + i * 0.5, 0.36, 0.09, H + (i % 2 ? 0.6 : -0.6), i % 3 ? "#5c8052" : BR); }
    p.disc(3.3, "#221a22"); p.ring(3.3, 0.07, BR);
    for (let i = 0; i < 6; i++) { const a0 = i / 6 * H, a1 = (i + 1) / 6 * H, seg = (r0, r1, c, g = 0.03) => { x.fillStyle = c; x.beginPath(); x.arc(0, 0, p.m(r1), a0 + g / r1, a1 - g / r1); x.arc(0, 0, p.m(r0), a1 - g / r0, a0 + g / r0, true); x.fill(); }; seg(2.45, 3.18, V[i % 5][1]); seg(1.05, 1.55, V[(i + 2) % 5][1]); p.at((a0 + a1) / 2, 2.82, () => { p.dot(0, 0, 0.25, "#221a22"); p.dot(0, 0, 0.21, V[(i + 1) % 5][0]); p.star(0, 0, 0.13, BR_L); }); }
    for (let i = 0; i <= 6; i++) { const a = i / 6 * H; p.leaf(Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0.95, 0.27, a, BR_D); p.leaf(Math.cos(a) * 1.56, Math.sin(a) * 1.56, 0.82, 0.21, a, V[(i + 3) % 5][0]); } p.ring(2.4, 0.04, BR); p.ring(1.55, 0.05, BR); p.ring(1.02, 0.04, BR);
    for (let i = 0; i <= 4; i++) p.leaf(0, 0, 0.92, 0.26, i * Math.PI / 8, i % 2 ? V[1][0] : V[0][0]); p.disc(0.24, BR_L); p.ring(0.24, 0.04, BR_D); p.disc(3.36, "rgba(34,26,34,.3)"); },   /* 싸우는 자리라 한 톤 눌러 둔다 */
  /* 대합실: 닳은 잿빛 타일, 노란 안전선(점자 돌기), 가운데 나침반 겸 노선도 */
  station(x, S) { const p = pen(x, S, 127), u = 0.6, Y = "#c9a044", YD = "#7e6430"; for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) { const k = 0.86 + p.rnd() * 0.24, c = (i + j) & 1 ? [98, 100, 104] : [80, 84, 92]; p.rect(i * u, j * u, u, u, `rgb(${c.map(v => v * k | 0)})`); }
    for (let i = 0; i < 13; i++) { p.path([[i * u, 0], [i * u, R]], "rgba(24,26,32,.8)", 0.02); p.path([[0, i * u], [R, i * u]], "rgba(24,26,32,.8)", 0.02); } p.specks(600, "rgba(20,22,28,.2)", 0.03);
    p.rect(0, 4.62, R, 0.5, YD); p.rect(0, 4.66, R, 0.42, Y); for (let i = 0; i < 48; i++) for (let j = 0; j < 3; j++) { p.dot(0.08 + i * 0.15, 4.75 + j * 0.125, 0.036, YD); p.dot(0.07 + i * 0.15, 4.74 + j * 0.125, 0.028, "#e2c070"); } p.rect(0, 5.2, R, 0.05, "#d8d8d0"); p.rect(0, 5.3, R, 0.5, "#3c4048");
    p.disc(3.1, "#262c36"); p.ring(3.1, 0.07, BR); p.ring(2.9, 0.02, BR_D); p.glow(2.8, "rgba(255,200,110,.28)", "rgba(40,48,60,0)");
    for (let i = 0; i <= 12; i++) p.at(i / 12 * H, 2.62, () => p.rect(0, -0.016, i % 3 ? 0.14 : 0.24, 0.032, i % 3 ? BR_D : BR_L));
    const LN = [["#b84a44", [[0, 1.0], [0.9, 1.0], [1.5, 1.6], [1.5, 2.05]]], ["#4a90b8", [[1.0, 0], [1.0, 0.7], [1.7, 1.3], [2.2, 1.3]]], ["#c9a044", [[0, 1.8], [0.7, 1.8], [1.9, 0.6], [2.4, 0.6]]]]; for (const [c, q] of LN) { p.path(q, c, 0.09); for (const [a, b] of q) { p.dot(a, b, 0.1, "#f0ead8"); p.dot(a, b, 0.06, "#262c36"); } }
    for (let i = 0; i <= 4; i++) p.ray(i * Math.PI / 8, i % 2 ? 0.55 : 0.85, 0.1, 0.4, BR_L, BR_D); p.disc(0.26, "#262c36"); p.ring(0.26, 0.04, BR); },
  /* 수조 서고: 비늘 물결 타일, 파도 띠, 소용돌이 조개 문장 */
  aquarium(x, S) { const p = pen(x, S, 139), u = 0.5; p.fill("#24464e"); for (let j = 18; j >= -1; j--) for (let i = -1; i < 17; i++) { const a = i * u + (j & 1 ? u / 2 : 0), b = j * u * 0.42, k = 0.8 + p.rnd() * 0.34, c = [[58, 104, 110], [44, 86, 98], [70, 118, 116]][(i * 5 + j * 3 + 99) % 3]; x.fillStyle = `rgb(${c.map(v => v * k | 0)})`; x.beginPath(); x.arc(p.m(a), p.m(b), p.m(u * 0.5), 0, Math.PI); x.fill(); x.strokeStyle = "rgba(14,34,40,.75)"; x.lineWidth = p.m(0.018); x.stroke(); }
    p.ring(6.62, 0.84, "#16323c"); p.ring(6.2, 0.045, BR); p.ring(7.04, 0.045, BR); for (let i = 0; i < 12; i++) p.at((i + 0.5) / 12 * H, 6.62, () => { x.strokeStyle = i % 2 ? "#5cb0b0" : "#8fd8d0"; x.lineWidth = p.m(0.05); x.beginPath(); for (let k = 0; k <= 20; k++) { const t = k / 20 * 8.5, r = 0.02 + t * 0.026; k ? x.lineTo(p.m(Math.cos(t) * r), p.m(Math.sin(t) * r)) : x.moveTo(p.m(r), 0); } x.stroke(); });
    p.disc(3.3, "#12303a"); p.ring(3.3, 0.06, BR); p.glow(3.2, "rgba(80,210,210,.42)", "rgba(18,48,58,0)"); for (let q = 0; q < 4; q++) { const r = 2.95 - q * 0.42; x.strokeStyle = ["#2f7a80", "#3f9a98", "#5cb8b0", "#86d8cc"][q]; x.lineWidth = p.m(0.07); x.beginPath(); for (let k = 0; k <= 80; k++) { const t = k / 80 * H, d = r + 0.09 * Math.sin(t * 24 + q * 1.6); k ? x.lineTo(p.m(Math.cos(t) * d), p.m(Math.sin(t) * d)) : x.moveTo(p.m(d), 0); } x.stroke(); }
    p.ring(1.42, 0.03, BR_D); for (let i = 0; i <= 6; i++) { p.leaf(0, 0, 1.36, 0.24, i / 6 * H, i % 2 ? "#d8b890" : "#e8d4b0"); p.path([[0, 0], [Math.cos(i / 6 * H) * 1.2, Math.sin(i / 6 * H) * 1.2]], "rgba(120,80,60,.5)", 0.02); } p.disc(0.3, BR); p.disc(0.2, "#f4f0e4"); },
};
/* 위아래가 다른 문장(사분면으로 못 그리는 것): 법정 저울, 문서고 등불 */
const EMBLEM = {
  court: [1.36, (x, S) => { const c = S / 2, L = (w, col, f) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = "round"; x.beginPath(); f(); x.stroke(); }; x.fillStyle = "#3c1018"; x.beginPath(); x.arc(c, c, c - 4, 0, 7); x.fill();
    L(14, BR, () => { x.moveTo(c, 120); x.lineTo(c, 392); x.moveTo(c - 78, 400); x.lineTo(c + 78, 400); }); L(13, BR_L, () => { x.moveTo(110, 158); x.quadraticCurveTo(c, 122, S - 110, 158); });
    for (const s of [-1, 1]) { const a = c + s * 146; L(4, BR_D, () => { x.moveTo(a, 156); x.lineTo(a - 52, 270); x.moveTo(a, 156); x.lineTo(a + 52, 270); }); x.fillStyle = BR; x.beginPath(); x.arc(a, 270, 60, 0, Math.PI); x.fill(); x.fillStyle = BR_L; x.fillRect(a - 62, 264, 124, 9); }
    x.fillStyle = BR_L; x.beginPath(); x.arc(c, 112, 22, 0, 7); x.fill(); }],
  archive: [0.98, (x, S) => { const c = S / 2; x.fillStyle = "#241710"; x.beginPath(); x.arc(c, c, c - 4, 0, 7); x.fill(); const g = x.createRadialGradient(c, c + 10, 6, c, c + 10, 190); g.addColorStop(0, "rgba(255,190,96,.95)"); g.addColorStop(1, "rgba(120,60,20,0)"); x.fillStyle = g; x.fillRect(0, 0, S, S);
    x.strokeStyle = BR_L; x.lineWidth = 13; x.lineJoin = "round"; x.strokeRect(c - 78, 176, 156, 186); x.beginPath(); x.moveTo(c - 96, 176); x.lineTo(c, 104); x.lineTo(c + 96, 176); x.closePath(); x.fillStyle = BR; x.fill(); x.stroke(); x.fillStyle = BR; x.fillRect(c - 100, 362, 200, 24); x.beginPath(); x.arc(c, 82, 22, 0, 7); x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(c, 180); x.lineTo(c, 212); x.stroke();
    x.fillStyle = "#fff0c4"; x.beginPath(); x.moveTo(c, 212); x.bezierCurveTo(c + 52, 274, c + 40, 338, c, 340); x.bezierCurveTo(c - 40, 338, c - 52, 274, c, 212); x.fill(); }],
};

/* 단 윗면 그림 판. 단 모양(K.shape)에 맞춘다 */
export function floorArt(g, K, kind) {
  const add = (geo, y, tex, uv, name) => { const P = geo.attributes.position, U = geo.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, ...uv(P.getX(i), P.getY(i)));
    geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(P.count * 3).fill(1), 3));
    const metal = kind === "workshop", m = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.8, vertexColors: true, roughness: metal ? 0.5 : 0.64, metalness: metal ? 0.3 : 0.1 }); cheapBump(m); if (K.env) { m.envMap = K.env; m.envMapIntensity = 0.3; }
    const q = new THREE.Mesh(geo, m); q.rotation.x = -Math.PI / 2; q.position.y = y; q.renderOrder = -10 - y * 100; q.name = name; g.add(q); };
  const tex = canvasTex("floor:" + kind, 1024, 1024, FLOORS[kind], { wrap: THREE.MirroredRepeatWrapping, group: "floor" });
  let geo; if (K.shape === "square") { geo = new THREE.PlaneGeometry(13.4, 12.4); geo.translate(0, -0.8, 0); } else geo = K.shape === "oct" ? new THREE.CircleGeometry(7.19, 8, Math.PI / 8) : new THREE.CircleGeometry(7.16, 64);
  add(geo, 0.004, tex, (x, y) => [x / R, 1 + y / R], "floorArt");
  const E = EMBLEM[kind]; if (E) add(new THREE.CircleGeometry(E[0], 40), 0.01, canvasTex("emblem:" + kind, 512, 512, E[1], { wrap: THREE.ClampToEdgeWrapping }), (x, y) => [0.5 + x / E[0] / 2, 0.5 + y / E[0] / 2], "floorEmblem");
}

/* ---------- 세트의 얼굴(빛나는 그림 판) ---------- */
const FACES = {
  /* 객차 창 여섯: 불 켜진 안쪽(선반 책·앉은 그림자·등) */
  carriage: [1536, 256, (x, W, HH) => { const r = rng(151), w = W / 6; for (let q = 0; q < 6; q++) { const a = q * w, g = x.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, "#ffe2a0"); g.addColorStop(0.6, "#e8a850"); g.addColorStop(1, "#8a4a26"); x.fillStyle = g; x.fillRect(a, 0, w, HH);
      x.fillStyle = "#6a3a22"; x.fillRect(a, 92, w, 9); for (let u = a + 8; u < a + w - 14;) { const bw = 9 + r() * 10, bh = 40 + r() * 34; x.fillStyle = ["#7a2f30", "#2f5a5a", "#4a3a62", "#a07838", "#5a6a3a"][r() * 5 | 0]; x.fillRect(u, 92 - bh, bw, bh); x.fillStyle = "rgba(255,230,170,.55)"; x.fillRect(u + 1, 92 - bh + 9, bw - 2, 3); u += bw + (r() < 0.2 ? 16 : 1); }
      const h = x.createRadialGradient(a + w / 2, 118, 2, a + w / 2, 118, 80); h.addColorStop(0, "rgba(255,250,220,.95)"); h.addColorStop(1, "rgba(255,220,140,0)"); x.fillStyle = h; x.fillRect(a, 40, w, 200);
      const sit = (cx, s, hat) => { x.fillStyle = "rgba(52,26,24,.92)"; x.beginPath(); x.arc(cx, 172, 21 * s, 0, 7); x.fill(); x.beginPath(); x.ellipse(cx, 246, 38 * s, 58 * s, 0, 0, 7); x.fill(); if (hat === 1) { x.fillRect(cx - 32 * s, 154, 64 * s, 7); x.fillRect(cx - 18 * s, 128, 36 * s, 28); } if (hat === 2) { x.beginPath(); x.moveTo(cx - 20 * s, 160); x.lineTo(cx - 25 * s, 128); x.lineTo(cx - 3, 153); x.lineTo(cx + 3, 153); x.lineTo(cx + 25 * s, 128); x.lineTo(cx + 20 * s, 160); x.fill(); } };
      if (q === 0) sit(a + 80, 1, 1); if (q === 1) { sit(a + 70, 0.9, 0); sit(a + 185, 1.05, 2); } if (q === 3) sit(a + 150, 1.1, 0); if (q === 4) sit(a + 92, 0.95, 1); if (q === 5) { sit(a + 175, 0.8, 0); }
      if (q !== 2) { x.fillStyle = "rgba(94,44,36,.95)"; x.fillRect(a, 222, w, 34); } } }],
  /* 수조: 위에서 드는 빛살, 멀리 가라앉은 책장 숲 */
  sea: [1024, 512, (x, W, HH) => { const r = rng(163), g = x.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, "#7fe0e0"); g.addColorStop(0.3, "#2a98a8"); g.addColorStop(0.7, "#12566c"); g.addColorStop(1, "#0a2f40"); x.fillStyle = g; x.fillRect(0, 0, W, HH);
    for (let i = 0; i < 11; i++) { const a = r() * W, w = 24 + r() * 60, k = (r() - 0.5) * 220, q = x.createLinearGradient(0, 0, 0, HH * 0.85); q.addColorStop(0, `rgba(210,255,250,${0.12 + r() * 0.16})`); q.addColorStop(1, "rgba(120,230,230,0)"); x.fillStyle = q; x.beginPath(); x.moveTo(a, 0); x.lineTo(a + w, 0); x.lineTo(a + w * 1.8 + k, HH); x.lineTo(a - w * 0.6 + k, HH); x.fill(); }
    [["rgba(20,96,116,.75)", 200, 0.7], ["rgba(12,68,86,.85)", 150, 1]].forEach(([c, h, s], l) => { for (let i = 0; i < 9; i++) { const a = i * W / 8.4 + (r() - 0.5) * 60, w = (54 + r() * 40) * s, hh = h * (0.6 + r() * 0.8), t = (r() - 0.5) * 0.25; x.save(); x.translate(a, HH); x.rotate(t); x.fillStyle = c; x.fillRect(-w / 2, -hh, w, hh + 30); x.fillStyle = "rgba(70,180,190,.22)"; for (let k = 1; k < 5; k++) x.fillRect(-w / 2 + 4, -hh + k * hh / 5, w - 8, 3); x.restore(); } });
    x.fillStyle = "#0c3442"; x.beginPath(); x.moveTo(0, HH); for (let a = 0; a <= W; a += 32) x.lineTo(a, HH - 26 - 16 * Math.sin(a / 70) - r() * 8); x.lineTo(W, HH); x.fill(); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(220,255,255,${r() * 0.3})`; x.beginPath(); x.arc(r() * W, r() * HH, 0.8 + r() * 2, 0, 7); x.fill(); } }],
  /* 시계판: 로마 숫자는 획으로 그린다(글꼴 없이) */
  clock: [768, 768, (x, S) => { const c = S / 2, ink = "#1c2438"; const g = x.createRadialGradient(c, c, 20, c, c, c); g.addColorStop(0, "#f4f6fb"); g.addColorStop(0.7, "#cfdaee"); g.addColorStop(1, "#93a6c8"); x.fillStyle = g; x.beginPath(); x.arc(c, c, c - 2, 0, 7); x.fill();
    const ring = (r, w, q) => { x.strokeStyle = q; x.lineWidth = w; x.beginPath(); x.arc(c, c, r, 0, 7); x.stroke(); }; ring(372, 10, "#8a6c38"); ring(340, 3, ink); ring(318, 3, ink); ring(222, 4, "#8a6c38");
    for (let i = 0; i < 60; i++) { x.save(); x.translate(c, c); x.rotate(i * Math.PI / 30); x.fillStyle = ink; x.fillRect(-(i % 5 ? 2 : 5), -340, i % 5 ? 4 : 10, 22); x.restore(); }
    const ROM = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"], W = { I: 13, V: 30, X: 32 };
    ROM.forEach((s, i) => { x.save(); x.translate(c, c); x.rotate(i * Math.PI / 6); x.translate(0, -270); const tot = [...s].reduce((a, q) => a + W[q], 0); let u = -tot / 2; x.strokeStyle = ink; for (const q of s) { const w = W[q], a = u + 4, b = u + w - 4, m = u + w / 2, P = (l, x0, y0, x1, y1) => { x.lineWidth = l; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); };
      if (q === "I") P(7, m, -34, m, 34); else if (q === "V") { P(8, a, -34, m, 34); P(4, b, -34, m, 34); } else { P(8, a, -34, b, 34); P(4, b, -34, a, 34); } u += w; } P2(x, -tot / 2, tot); x.restore(); });
    function P2(x, u, w) { x.lineWidth = 4; for (const y of [-35, 35]) { x.beginPath(); x.moveTo(u, y); x.lineTo(u + w, y); x.stroke(); } }
    x.save(); x.translate(c, c); for (let k = 0; k < 16; k++) { x.rotate(Math.PI / 8); x.fillStyle = k % 2 ? "rgba(74,96,140,.55)" : "rgba(150,116,60,.65)"; x.beginPath(); x.moveTo(0, 0); x.lineTo(16, -80); x.lineTo(0, k % 2 ? -150 : -210); x.lineTo(-16, -80); x.fill(); } x.restore(); ring(80, 4, "#8a6c38"); }],
  /* 밤하늘 창: 은하수·별자리·초승달 */
  sky: [768, 768, (x, S) => { const r = rng(29), c = S / 2; const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, "#0e1136"); g.addColorStop(0.6, "#25235c"); g.addColorStop(1, "#4d3a78"); x.fillStyle = g; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 70; i++) { const t = i / 70, a = t * S + (r() - 0.5) * 60, b = S * 0.95 - t * S * 0.85 + (r() - 0.5) * 90, q = 40 + r() * 90, h = x.createRadialGradient(a, b, 0, a, b, q); h.addColorStop(0, ["rgba(150,120,220,.13)", "rgba(110,150,230,.11)", "rgba(220,150,190,.09)"][i % 3]); h.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = h; x.fillRect(a - q, b - q, q * 2, q * 2); }
    for (let i = 0; i < 420; i++) { const t = r(), band = r() < 0.55, a = band ? t * S + (r() - 0.5) * 60 : r() * S, b = band ? S * 0.95 - t * S * 0.85 + (r() + r() - 1) * 120 : r() * S; x.fillStyle = `rgba(${r() < 0.2 ? "255,220,180" : "225,228,255"},${0.35 + r() * 0.65})`; x.beginPath(); x.arc(a, b, 0.8 + r() * r() * 2.6, 0, 7); x.fill(); }
    const p = [[130, 330], [205, 270], [290, 292], [340, 380], [300, 470], [205, 455], [420, 420]]; x.strokeStyle = "rgba(220,205,255,.45)"; x.lineWidth = 2.5; x.beginPath(); [0, 1, 2, 3, 4, 5, 1].forEach((k, i) => i ? x.lineTo(...p[k]) : x.moveTo(...p[k])); x.moveTo(...p[3]); x.lineTo(...p[6]); x.stroke(); x.fillStyle = "#fff"; p.forEach(([a, b]) => { x.beginPath(); for (let k = 0; k < 8; k++) { const t = k * Math.PI / 4, q = k % 2 ? 3 : 11; x.lineTo(a + Math.cos(t) * q, b + Math.sin(t) * q); } x.fill(); });
    const h = x.createRadialGradient(540, 235, 40, 540, 235, 210); h.addColorStop(0, "rgba(255,240,205,.5)"); h.addColorStop(1, "rgba(255,240,205,0)"); x.fillStyle = h; x.fillRect(320, 20, 440, 440); x.fillStyle = "#fbf1d6"; x.beginPath(); x.arc(540, 235, 86, 0.75, 0.75 + Math.PI * 1.02 + 1.2); x.bezierCurveTo(500, 190, 520, 270, 540 + 86 * Math.cos(0.75), 235 + 86 * Math.sin(0.75)); x.fill(); }],
  /* 온실 유리 너머: 아침 하늘·먼 산·나무 그림자 */
  garden: [1024, 512, (x, W, HH) => { const r = rng(43), g = x.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, "#8fc4c8"); g.addColorStop(0.55, "#d6e6c0"); g.addColorStop(1, "#a8cc96"); x.fillStyle = g; x.fillRect(0, 0, W, HH); const s = x.createRadialGradient(560, 150, 10, 560, 150, 330); s.addColorStop(0, "rgba(255,250,214,.95)"); s.addColorStop(1, "rgba(255,244,200,0)"); x.fillStyle = s; x.fillRect(0, 0, W, HH);
    for (let i = 0; i < 9; i++) { x.fillStyle = "rgba(255,255,255,.3)"; const a = r() * W, b = 40 + r() * 120; for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(a + k * 24 - 48, b + (r() - 0.5) * 14, 34, 13, 0, 0, 7); x.fill(); } }
    [["#9dc3a4", 300, 46], ["#7caf84", 345, 40], ["#5a9466", 392, 34]].forEach(([c, y, a], j) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, HH); for (let i = 0; i <= W; i += 16) x.lineTo(i, y + Math.sin(i / (90 - j * 18) + j * 2) * a * 0.5 + Math.sin(i / 37 + j) * a * 0.2); x.lineTo(W, HH); x.fill(); });
    for (let i = 0; i < 46; i++) { const a = r() * W, b = 400 + r() * 60, q = 26 + r() * 44; x.fillStyle = ["#3f7a50", "#4f8a58", "#356a48"][i % 3]; x.fillRect(a - 3, b, 6, 80); for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(a + (r() - 0.5) * q, b - r() * q * 0.7, q * 0.42, 0, 7); x.fill(); } }
    x.fillStyle = "#2f5e40"; for (let i = 0; i < 70; i++) { x.beginPath(); x.arc(r() * W, 490 + r() * 30, 14 + r() * 18, 0, 7); x.fill(); } }],
  /* 색유리 창 셋(왼쪽 책 · 가운데 장미와 해 · 오른쪽 깃펜): 칸 [0~256] [256~768] [768~1024] */
  glass: [1024, 1024, (x, W, HH) => { const r = rng(61), J = { r: ["#b02a38", "#d04a4a", "#8a1e30"], b: ["#2a5aae", "#3f7ad0", "#1e4488"], y: ["#dca030", "#f0c458", "#c0801e"], g: ["#3a8a4e", "#58a85c", "#2a6a40"], v: ["#74409e", "#9058b8", "#58307c"], c: ["#2f98a8", "#4fb8c0", "#227888"], w: ["#f0e6c8", "#fff4dc", "#dccba0"] }, LEAD = "#17131a";
    x.fillStyle = LEAD; x.fillRect(0, 0, W, HH); x.lineJoin = "round";
    const piece = (pts, k) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fillStyle = J[k][Math.floor(r() * 3)]; x.fill(); x.strokeStyle = LEAD; x.lineWidth = 7; x.stroke(); };
    const wedge = (cx, cy, r0, r1, a0, a1, k) => { const q = [], n = 5; for (let i = 0; i <= n; i++) q.push([cx + Math.cos(a0 + (a1 - a0) * i / n) * r1, cy + Math.sin(a0 + (a1 - a0) * i / n) * r1]); for (let i = n; i >= 0; i--) q.push([cx + Math.cos(a0 + (a1 - a0) * i / n) * r0, cy + Math.sin(a0 + (a1 - a0) * i / n) * r0]); piece(q, k); };
    /* 바탕: 마름모 조각 */
    const back = (x0, w, ks, u) => { x.save(); x.beginPath(); x.rect(x0, 0, w, HH); x.clip(); for (let j = -1; j * u < HH + u; j++) for (let i = -1; i * u < w + u; i++) for (const o of [0, 0.5]) { const a = x0 + (i + o) * u, b = (j + o) * u; piece([[a, b - u / 2], [a + u / 2, b], [a, b + u / 2], [a - u / 2, b]], ks[Math.floor(r() * ks.length)]); } for (const s of [x0, x0 + w - 34]) for (let j = 0; j * 64 < HH; j++) piece([[s, j * 64], [s + 34, j * 64], [s + 34, j * 64 + 64], [s, j * 64 + 64]], j % 2 ? "y" : "r"); x.restore(); };
    back(0, 256, ["b", "b", "v", "c"], 74); back(256, 512, ["b", "b", "c", "v"], 92); back(768, 256, ["b", "b", "v", "c"], 74);
    /* 가운데: 큰 장미창 + 해 + 펼친 책 */
    const cx = 512, cy = 400; for (let i = 0; i < 16; i++) wedge(cx, cy, 150, 205, i * Math.PI / 8, (i + 1) * Math.PI / 8, i % 2 ? "r" : "y"); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; wedge(cx, cy, 60, 150, a, a + Math.PI / 4, i % 2 ? "v" : "g"); piece([[cx + Math.cos(a) * 58, cy + Math.sin(a) * 58], [cx + Math.cos(a + 0.2) * 112, cy + Math.sin(a + 0.2) * 112], [cx + Math.cos(a) * 146, cy + Math.sin(a) * 146], [cx + Math.cos(a - 0.2) * 112, cy + Math.sin(a - 0.2) * 112]], "r"); } for (let i = 0; i < 6; i++) wedge(cx, cy, 0, 62, i * Math.PI / 3, (i + 1) * Math.PI / 3, i % 2 ? "y" : "w");
    const book = (a, b, s) => { for (const d of [-1, 1]) { piece([[a, b - 66 * s], [a + d * 62 * s, b - 88 * s], [a + d * 128 * s, b - 70 * s], [a + d * 128 * s, b + 44 * s], [a + d * 62 * s, b + 26 * s], [a, b + 48 * s]], "w"); piece([[a, b + 48 * s], [a + d * 62 * s, b + 26 * s], [a + d * 128 * s, b + 44 * s], [a + d * 128 * s, b + 66 * s], [a, b + 72 * s]], "r"); x.strokeStyle = "rgba(60,40,30,.6)"; x.lineWidth = 5 * s; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(a + d * 18 * s, b + (-44 + i * 22) * s); x.lineTo(a + d * 108 * s, b + (-58 + i * 22) * s); x.stroke(); } } };
    for (let i = 0; i < 9; i++) wedge(cx, 800, 120, 190, Math.PI + i * Math.PI / 9, Math.PI + (i + 1) * Math.PI / 9, i % 2 ? "y" : "w"); book(cx, 800, 1.1);
    for (let i = 0; i < 10; i++) wedge(128, 470, 66, 96, i * Math.PI / 5, (i + 1) * Math.PI / 5, i % 2 ? "y" : "g"); book(128, 480, 0.5); for (let i = 0; i < 10; i++) wedge(896, 470, 66, 96, i * Math.PI / 5, (i + 1) * Math.PI / 5, i % 2 ? "y" : "g"); wedge(896, 470, 0, 66, 0, Math.PI, "r"); wedge(896, 470, 0, 66, Math.PI, Math.PI * 2, "v");
    piece([[868, 530], [880, 470], [904, 420], [936, 402], [932, 446], [908, 486], [882, 516]], "w");
    for (const a of [128, 896]) for (let i = 0; i < 6; i++) piece([[a, 720 + i * 0], [a + Math.cos(i * Math.PI / 3) * 54, 720 + Math.sin(i * Math.PI / 3) * 54], [a + Math.cos((i + 1) * Math.PI / 3) * 54, 720 + Math.sin((i + 1) * Math.PI / 3) * 54]], i % 2 ? "r" : "y"); }],
};
/* 얼굴 그림 재질(빛을 안 받음). k = 밝기 */
export function faceMat(name, k = 1, o = {}) { const [w, h, draw] = FACES[name]; return new THREE.MeshBasicMaterial({ map: canvasTex("face:" + name, w, h, draw, { wrap: THREE.ClampToEdgeWrapping }), color: new THREE.Color(k, k, k), toneMapped: false, fog: false, ...o }); }
/* 그림 판 하나: uv = [u0, v0, u1, v1] (v 는 위가 1) */
export function facePlane(geo, uv) { const P = geo.attributes.position, U = geo.attributes.uv; geo.computeBoundingBox(); const b = geo.boundingBox; for (let i = 0; i < P.count; i++) U.setXY(i, uv[0] + (P.getX(i) - b.min.x) / (b.max.x - b.min.x) * (uv[2] - uv[0]), uv[1] + (P.getY(i) - b.min.y) / (b.max.y - b.min.y) * (uv[3] - uv[1])); return geo; }
/* 그림 판 여러 장을 한 메시로: list = [[지오메트리, uv, x, y, z]] */
export function facePanels(g, name, list, k = 1) { const geos = list.map(([geo, uv, x, y, z]) => { const q = facePlane(geo.index ? geo.toNonIndexed() : geo, uv).translate(x, y, z); if (q !== geo) geo.dispose(); return q; });
  const geo = mergeGeometries(geos); geos.forEach(q => q.dispose()); const m = new THREE.Mesh(geo, faceMat(name, k)); m.name = "face:" + name; g.add(m); return m; }
/* 벽돌 벽: 줄눈을 상자로 쌓지 않고 질감 한 장으로(삼각형 약 1만 절약) */
export function brickWall(g, K, w, h, x, y, z) {
  const tex = canvasTex("brick", 512, 512, (c, S) => { const r = rng(131); c.fillStyle = "#241510"; c.fillRect(0, 0, S, S); for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { const k = 0.72 + r() * 0.5, q = r() < 0.07 ? 0.55 : 1, a = i * 64 + (j & 1) * 32; if (a < 0) continue; for (const o of [0, a + 64 > S ? -S : 0]) { c.fillStyle = `rgb(${122 * k * q | 0},${68 * k * q | 0},${50 * k * q | 0})`; c.beginPath(); c.roundRect(a + o + 3, j * 32 + 3, 58, 26, 4); c.fill(); c.fillStyle = "rgba(255,210,170,.1)"; c.fillRect(a + o + 5, j * 32 + 4, 54, 4); } } for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(20,10,6,${r() * 0.3})`; c.fillRect(r() * S, r() * S, 2 + r() * 3, 2); } });
  const geo = new THREE.PlaneGeometry(w, h), U = geo.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * w / 5.2, U.getY(i) * h / 5.2);
  geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(12).fill(1), 3)); const m = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 1.4, vertexColors: true, roughness: 0.9, metalness: 0 }); cheapBump(m); if (K.env) { m.envMap = K.env; m.envMapIntensity = 0.1; }
  const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.name = "brickWall"; g.add(q); return q;
}
