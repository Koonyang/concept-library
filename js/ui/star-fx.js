/* 결과 화면 — 별이 차오르는 연출(2027-01-02 큐 양: "마스크가 슥 올라가는 느낌이라 심심"). screens.js playStars 가 부른다
   맞힌 답 = 책에서 떨어져 나온 빛 조각: 날아와 별 거푸집에 녹아들고, 쇳물이 출렁이며 한 칸 차오른다
   틀린 답 = 잿빛 조각: 거푸집에 튕겨 바스라진다 (답한 순서 그대로)
   받음 = 하얗게 달아올라 떠올랐다 내려찍힘 / 모자람 = 한 번 솟으려다 못 넘고 위에서부터 식음
   그림은 전부 시각 t(초)의 함수라 아무 순간이나 그릴 수 있다: draw(t). 끝 모습은 CSS 별과 같다 */
const PTS = [[50, 2], [61.8, 35.8], [97.6, 36.5], [69, 58.2], [79.4, 92.5], [50, 72], [20.6, 92.5], [31, 58.2], [2.4, 36.5], [38.2, 35.8]].map(p => p.map(v => v / 100 - .5));   /* style.css --star 와 같은 꼭짓점 */
const START = .35, FLY = .44, BIG = 1.55, TAU = Math.PI * 2;
const cl = x => x < 0 ? 0 : x > 1 ? 1 : x, ease = x => 1 - (1 - cl(x)) ** 3, io = x => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const at = (el, box) => { let x = 0, y = 0, e = el; while (e && e !== box) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };   /* 화면이 들어오는 중(transform)에도 제자리 */
/* 답한 기록이 없으면 틀린 것을 고르게 섞는다 */
export const marksOf = r => r.marks && r.marks.length ? r.marks : Array.from({ length: r.total || 1 }, (_, i) => { const w = (r.total || 1) - (r.correct || 0); return Math.floor((i + 1) * w / r.total) > Math.floor(i * w / r.total) ? 0 : 1; });

export function starFx(box, { marks, gain, f }) {
  const st = box.querySelector(".st.new, .st.part"), cover = box.querySelector(".cover.big"); if (!st || !cover) return null;
  const cv = document.createElement("canvas"); cv.className = "star-fx"; const W = box.clientWidth, H = box.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr; box.appendChild(cv); const c = cv.getContext("2d");
  const s0 = at(st, box), cx = s0.x + s0.w / 2, cy = s0.y + s0.h / 2, S = s0.w, B = at(cover, box);
  const n = marks.length, gap = n > 1 ? Math.min(.13, 1.25 / (n - 1)) : 0, right = marks.filter(Boolean).length || 1; let got = 0;
  const drops = marks.map((ok, i) => { const t0 = START + i * gap; if (ok) got++; return { ok: !!ok, i, t0, hit: t0 + FLY, step: ok ? f / right : 0, nth: got, x: B.x + B.w * (.22 + .56 * rnd(i + 1)), y: B.y + B.h * (.2 + .5 * rnd(i + 31)), up: 46 + 46 * rnd(i + 61), spin: (rnd(i + 91) - .5) * 9 }; });
  const last = drops[n - 1].hit, land = last + (gain ? .46 : .5), done = land + (gain ? .75 : .8);   /* land = 찍힘 / 식기 시작 */

  const level = t => drops.reduce((a, d) => a + d.step * ease((t - d.hit) / .2), 0) + (gain ? 0 : .09 * Math.sin(Math.PI * cl((t - last - .1) / .42)));
  const kick = t => drops.reduce((a, d) => { const k = t - d.hit; return k > 0 && k < 1 ? a + (d.ok ? 1 : .55) * Math.exp(-7 * k) : a; }, 0);
  const slosh = t => drops.reduce((a, d) => { const k = t - d.hit; return k > 0 && k < 1.4 ? a + (d.ok ? 1 : .4) * (rnd(d.i + 7) > .5 ? 1 : -1) * Math.exp(-3.4 * k) * Math.sin(15 * k) : a; }, 0);
  function pose(t) {   /* 거푸집의 크기·높이 */
    if (t < START) return { s: mix(1, BIG, ease((t - .08) / (START - .08))), y: 0 };
    if (!gain) { const k = io((t - land - .25) / .5); return { s: mix(BIG, 1, k), y: 0 }; }
    if (t < land - .1) { const k = io((t - last - .05) / .3); return { s: mix(BIG, 2, k), y: -9 * k }; }
    if (t < land) { const k = cl((t - land + .1) / .1) ** 2; return { s: mix(2, .84, k), y: -9 * (1 - k) }; }
    return { s: 1 - .16 * Math.exp(-9 * (t - land)) * Math.cos(20 * (t - land)), y: 0 }; }
  const path = (k = 1) => { c.beginPath(); PTS.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x * S * k, y * S * k)); c.closePath(); };
  const facets = (a, b) => PTS.forEach((p, i) => { const q = PTS[(i + 1) % 10]; c.beginPath(); c.moveTo(0, .03 * S); c.lineTo(p[0] * S, p[1] * S); c.lineTo(q[0] * S, q[1] * S); c.closePath(); c.fillStyle = c.strokeStyle = i % 2 ? b : a; c.lineWidth = .4; c.fill(); c.stroke(); });
  const glow = (x, y, r, rgb, a) => { if (a <= .004 || r <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.4, `rgba(${rgb},${a * .35})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const scrap = (x, y, r, rot, col, a) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, .55 + .45 * Math.cos(rot * 1.7)); c.globalAlpha = cl(a); c.fillStyle = col; c.beginPath(); c.moveTo(-r, -r * .7); c.lineTo(r * .8, -r); c.lineTo(r, r * .6); c.lineTo(-r * .7, r); c.closePath(); c.fill(); c.restore(); };
  const fly = (d, k) => { const e = k * k * (1.6 - .6 * k), tx = cx, ty = cy - S * BIG * (d.ok ? .3 : .42), mx = mix(d.x, tx, .55), my = Math.min(d.y, ty) - d.up, q = 1 - e; return [q * q * d.x + 2 * q * e * mx + e * e * tx, q * q * d.y + 2 * q * e * my + e * e * ty]; };

  function draw(t) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    const P = pose(t), lv = cl(level(t)), K = Math.min(1.5, kick(t)), sl = Math.max(-1.6, Math.min(1.6, slosh(t))), heat = gain ? io((t - last) / .36) : 0, cool = gain ? 0 : cl((t - land) / .65), set = gain && t >= land, aft = Math.max(0, t - land);
    /* 둘레의 빛: 찰수록, 부딪힐 때마다 */
    c.globalCompositeOperation = "lighter"; const fade = gain ? 1 : 1 - cool;
    glow(cx, cy + P.y, S * P.s * (1 + .25 * heat), "255,150,50", (.16 + .34 * lv + .14 * K + .3 * heat) * (set ? Math.exp(-3.2 * aft) : fade));
    /* 달아오를 때 안으로 빨려 드는 빛줄기 */
    if (heat > 0 && !set) for (let i = 0; i < 14; i++) { const k = (cl((t - last) / .4) * 1.5 + rnd(i + 3)) % 1, a = rnd(i + 17) * TAU, r = mix(74, 22, k * k), l = 11 * k; c.strokeStyle = `rgba(255,214,140,${.75 * k * (1 - k) * 2.4})`; c.lineWidth = 1.4; c.beginPath(); c.moveTo(cx + Math.cos(a) * r, cy + P.y + Math.sin(a) * r); c.lineTo(cx + Math.cos(a) * (r + l), cy + P.y + Math.sin(a) * (r + l)); c.stroke(); }
    c.globalCompositeOperation = "source-over";
    /* 거푸집 */
    c.save(); c.translate(cx + (gain && heat > .3 && !set ? Math.sin(t * 90) * .9 * heat : 0), cy + P.y); c.rotate(sl * .035); c.scale(P.s * (1 + .05 * K), P.s * (1 - .06 * K));
    path(); c.fillStyle = `rgb(${mix(120, 255, cl(lv * .5 + K * .4 + heat))},${mix(96, 214, cl(lv * .5 + K * .4 + heat))},${mix(62, 140, heat)})`; c.fill();
    c.save(); path(.93); c.clip(); c.fillStyle = "#1a1216"; c.fillRect(-S, -S, S * 2, S * 2);
    const sy = S * (.5 - lv), wave = x => sy + sl * 3.2 * (x / S * 2) + Math.sin(x * .32 + t * 11) * (.5 + 1.5 * Math.min(1, K)) + Math.sin(x * .19 - t * 7) * .6;
    const surf = () => { c.beginPath(); c.moveTo(-S, S); for (let x = -S / 2; x <= S / 2 + 1; x += 2) c.lineTo(x, wave(x)); c.lineTo(S, S); c.closePath(); };
    if (lv > .004 && !set && cool < 1) {
      surf(); const g = c.createLinearGradient(0, sy, 0, S * .5); g.addColorStop(0, "#ffdf8c"); g.addColorStop(.28, "#ffae3d"); g.addColorStop(1, "#b9500f"); c.fillStyle = g; c.fill();
      c.save(); c.clip(); c.globalCompositeOperation = "lighter";
      /* 속에서 도는 밝은 결과 떠오르는 기포 */
      for (let i = 0; i < 4; i++) glow(Math.sin(t * (1.9 + i * .5) + i * 2) * S * .26, sy + S * lv * (.25 + .2 * i) + Math.cos(t * 2.3 + i) * 3, S * .24, "255,196,90", .34);
      for (let i = 0; i < 9; i++) { const k = (t * (.7 + rnd(i) * .7) + rnd(i + 5)) % 1, x = (rnd(i + 9) - .5) * S * .7 + Math.sin(t * 6 + i) * 1.2; c.fillStyle = `rgba(255,240,190,${.75 * Math.sin(Math.PI * k)})`; c.beginPath(); c.arc(x, mix(S * .5, sy, k), .5 + .7 * rnd(i + 2), 0, TAU); c.fill(); }
      c.restore();
      c.beginPath(); for (let x = -S / 2; x <= S / 2 + 1; x += 2) c[x === -S / 2 ? "moveTo" : "lineTo"](x, wave(x)); c.strokeStyle = "rgba(255,250,220,.95)"; c.lineWidth = 1.5; c.stroke();
      if (heat) { c.fillStyle = `rgba(255,248,225,${.85 * heat})`; c.fillRect(-S, -S, S * 2, S * 2); } }
    if (set) { facets("#ffe9b0", "#cf9440"); const w = Math.exp(-7 * aft); c.fillStyle = `rgba(255,250,232,${w})`; c.fillRect(-S, -S, S * 2, S * 2);
      const k = cl((aft - .16) / .4); if (k > 0 && k < 1) { const x = mix(-S, S, k); c.fillStyle = "rgba(255,255,240,.55)"; c.beginPath(); c.moveTo(x - 5, S); c.lineTo(x + 3, S); c.lineTo(x + 17, -S); c.lineTo(x + 9, -S); c.fill(); } }
    if (cool > 0) {   /* 위에서부터 굳음: 굳은 데는 재, 경계는 벌겋게 */
      const y = mix(sy, S * .5, io(cool)); c.save(); c.beginPath(); c.rect(-S, sy, S * 2, y - sy); c.clip(); facets("#8b8078", "#5d544f"); c.restore();
      if (cool < 1) { const g = c.createLinearGradient(0, y - 7, 0, y + 2); g.addColorStop(0, "rgba(190,50,15,0)"); g.addColorStop(1, "rgba(235,85,25,.9)"); c.fillStyle = g; c.fillRect(-S, y - 7, S * 2, 9); } }
    c.restore(); c.restore();
    /* 책에서 떨어져 나온 조각들 */
    for (const d of drops) { const k = (t - d.t0) / FLY;
      if (k > -.25 && k < .3) { c.globalCompositeOperation = "lighter"; glow(d.x, d.y, 17, d.ok ? "255,190,90" : "150,140,135", .55 * Math.sin(Math.PI * cl((k + .25) / .55))); }
      if (k > 0 && k < 1) { const [x, y] = fly(d, k), r = 3.9 * ease(k * 5);
        if (d.ok) { c.globalCompositeOperation = "lighter"; for (let j = 22; j > 0; j--) { const kk = k - j * .013; if (kk > 0) { const [a, b] = fly(d, kk); c.fillStyle = `rgba(255,${170 + 2 * (22 - j)},80,${.014 * (23 - j)})`; c.beginPath(); c.arc(a, b, r * (.95 - j * .036), 0, TAU); c.fill(); } } glow(x, y, 14, "255,186,84", .7); c.globalCompositeOperation = "source-over"; scrap(x, y, r, d.spin * k, "#fff3cf", 1); }
        else { c.globalCompositeOperation = "source-over"; scrap(x, y, r, d.spin * k, "#857b76", .95); } }
      const q = t - d.hit; if (q <= 0) continue; const tx = cx, ty = cy - S * BIG * (d.ok ? .3 : .42);
      if (d.ok && q < .5) { c.globalCompositeOperation = "lighter"; glow(tx, ty + S * .1, 20, "255,224,150", .8 * Math.exp(-11 * q));   /* 녹아드는 번쩍임과 튀는 쇳물 */
        for (let j = 0; j < 6; j++) { const vx = (rnd(d.i * 9 + j) - .5) * 150, vy = -60 - 85 * rnd(d.i * 9 + j + 40), a = 1 - q / .5; c.fillStyle = `rgba(255,${mix(120, 225, a)},${mix(40, 140, a)},${a})`; c.beginPath(); c.arc(tx + vx * q, ty + 4 + vy * q + 330 * q * q, 1.7 * a + .3, 0, TAU); c.fill(); } }
      if (!d.ok && q < .75) { c.globalCompositeOperation = "source-over"; const dir = rnd(d.i + 77) > .35 ? 1 : -1, a = 1 - q / .75;   /* 튕겨 나가며 바스라짐 */
        for (let j = 0; j < 5; j++) { const sp = cl(q / .25) * (j - 2) * 3; scrap(tx + dir * (62 + j * 5) * q + sp, ty - 78 * q + 300 * q * q + (j % 2) * 3 * cl(q * 4), 2.7 - j * .25, d.spin * q * 3 + j, j % 2 ? "#6d6461" : "#8f8580", a); } } }
    /* 찍힘: 쇳물이 터져 나가고 고리가 퍼진다 */
    if (set && aft < .75) { c.globalCompositeOperation = "lighter"; const a = 1 - aft / .75; c.strokeStyle = `rgba(255,214,140,${a * a * .9})`; c.lineWidth = 2.6 * a; c.beginPath(); c.arc(cx, cy, S * (.45 + 1.15 * ease(aft / .6)), 0, TAU); c.stroke();
      for (let j = 0; j < 26; j++) { const an = (j + rnd(j + 200)) / 26 * TAU, v = 70 + 110 * rnd(j + 230), r = S * .35 + v * (1 - Math.exp(-4 * aft)) / 2.2, x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r + 90 * aft * aft, l = 9 * a * a; c.strokeStyle = `rgba(255,${mix(130, 230, a)},${mix(50, 160, a)},${a})`; c.lineWidth = .8 + 1.5 * a; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(an) * l, y - Math.sin(an) * l); c.stroke(); } }
    /* 식음: 재와 김이 오른다 */
    if (cool > 0 && t < done) { c.globalCompositeOperation = "source-over"; for (let j = 0; j < 12; j++) { const k = (aft - j * .035) / .55; if (k <= 0 || k >= 1) continue; const x = cx + (rnd(j + 300) - .5) * S * 1.1 + Math.sin(k * 5 + j) * 4, y = cy + S * (.5 - lv) - 30 * k; c.fillStyle = `rgba(165,154,147,${.5 * Math.sin(Math.PI * k)})`; c.beginPath(); c.arc(x, y, 1 + 2.2 * k * rnd(j), 0, TAU); c.fill(); } }
  }
  let raf = 0; const t0 = performance.now(), loop = () => { const t = (performance.now() - t0) / 1000; draw(t); raf = t < done ? requestAnimationFrame(loop) : 0; };
  draw(0); raf = requestAnimationFrame(loop);
  return { land, done, hits: drops.filter(d => d.ok).map(d => ({ t: d.hit, k: d.nth / right })), draw: t => { cancelAnimationFrame(raf); draw(t); }, end() { cancelAnimationFrame(raf); cv.remove(); } };
}
