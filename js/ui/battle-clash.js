/* 전투 화면 — 합 표시: 양쪽 책장 판과 숫자 공개(battle.js 가 부름) */
import { esc } from "./battle-common.js";

export function installClash(hub) {
  Object.assign(hub, { showClash, revealClash, rollClash, hideClash, topFloor, placeClash });
  /* ---------- 합 표시: 양쪽 책장 판이 각 캐릭터 옆(세로는 머리 위)을 따라다님. 내 쪽은 늘 왼쪽 ----------
     단계마다(stage onStep) 숫자 공개 + 튀어 오름, 이긴 판 .hit · 피해 받은 판 .hurt 번쩍임 */
  const RES = { win: "승", lose: "패", draw: "무승부", block: "막음", evade: "회피", none: "" };
  let clashEv = null, clashFast = false, clashL = "a", clashR = "b", clashShown = -1, clashDirty = true;
  const flashT = new Set(); hub.flashT = flashT;
  function showClash(ev, isFast) {
    const st = hub.B(), uA = st.units.find(u => u.id === ev.a.unit), allyFirst = uA && uA.side === "ally";
    const L = clashL = allyFirst ? "a" : "b", Rk = clashR = allyFirst ? "b" : "a";
    clashEv = ev; clashFast = !!isFast; clashShown = -1;
    const tgt = st.units.find(u => u.id === ev.target);
    const die = (d, r, i) => `<div class="cp-die${ev.steps[i].retry ? " again" : ""}" data-i="${i}">${d ? `<span class="ty t-${d.type}">${d.type}${d.reused ? `<small class="reuse${i ? " late" : ""}">${d.type === "방어" ? "남은 방어" : "재사용"}</small>` : ""}${d.retry ? `<small class="reuse">다시</small>` : ""}${d.relay ? `<small class="reuse">이어받음</small>` : ""}${d.pet ? `<small class="reuse">곁눈</small>` : ""}</span><span class="rng num">${d.relay ? "" : `${d.min}~${d.max}`}</span><b class="val num">?</b><i class="res${r ? " r-" + r : ""}" hidden>${RES[r] || ""}</i>` : `<span class="muted">—</span>`}</div>`;
    const panel = (k, cls) => {
      const x = ev[k];
      if (!x) return `<div class="cp-side ${cls} none" data-unit="${tgt ? tgt.id : ""}"><span class="who">${esc(tgt ? tgt.name : "")}</span><b class="cp-card">대응 없음</b><p class="cp-out" hidden></p></div>`;
      const u = st.units.find(q => q.id === x.unit), c = hub.G.battle.cardInfo(x.card, x.unit) || {};
      const rows = (ev.steps || []).map((s, i) => die(s[k + "Die"], s[k + "Result"], i)).join("");
      return `<div class="cp-side ${cls}" data-unit="${x.unit}"><div class="cp-head"><div class="cp-name"><span class="who">${esc(u ? u.name : "")}${c.big ? `<em>큰 일격</em>` : ""}</span><b class="cp-card">${esc(c.name || "?")}</b></div><b class="cp-big num">?</b></div><div class="cp-dice">${rows}</div><p class="cp-out" hidden></p></div>`;
    };
    hub.el.clash.innerHTML = panel(L, "l") + panel(Rk, "r");
    markCur(0);
    hub.el.clash.classList.add("on"); hub.el.dice.hidden = true;
    clashDirty = true; placeClash();
  }
  /* 단계 i 까지 공개. i 없으면 남은 줄을 조용히 모두 공개 */
  function revealClash(i) {
    if (!clashEv) return;
    const steps = clashEv.steps || [], last = i == null ? steps.length - 1 : Math.min(i, steps.length - 1), loud = i != null && !clashFast && !hub.fast && !hub.skipAll;
    for (let k = clashShown + 1; k <= last; k++) revealStep(k, loud && k === last);
    if (i != null && !hub.skipAll && last > clashShown) verdict(steps[last], loud);
    clashDirty = true;
    clashShown = Math.max(clashShown, last);
  }
  /* 지금 합 중인 줄(양쪽 k번 주사위)을 밝게 칠한다 */
  function markCur(k) { for (const r of hub.el.clash.querySelectorAll(".cp-die")) r.classList.toggle("cur", +r.dataset.i === k); }
  function revealStep(k, loud) {
    const s = clashEv.steps[k], st = hub.B();
    markCur(k);
    const sideOf = key => hub.el.clash.querySelector(`.cp-side.${key === clashL ? "l" : "r"}`);
    for (const key of [clashL, clashR]) {
      const p = sideOf(key); if (!p) continue; const row = p.querySelector(`.cp-die[data-i="${k}"]`), d = s[key + "Die"], r = s[key + "Result"];
      if (!row) continue; row.classList.add("shown"); if (d) { row.querySelector(".val").textContent = d.value; if (d.rolls) rollTrace(row, d, d.rolls.length, 2); }
      const rs = row.querySelector(".res"); if (rs) rs.hidden = !r || !RES[r];
      if (r === "win") row.classList.add("win"); else if (r === "lose") row.classList.add("lose");
      /* 책장 이름 옆 큰 숫자 = 지금 합 중인 주사위 값 (튀어 오름은 줄과 같은 한 번의 reflow 로) */
      const big = p.querySelector(".cp-big");
      if (big) { big.textContent = d ? d.value : "—"; big.className = "cp-big num" + (r === "win" ? " win" : r === "lose" ? " lose" : ""); }
      if (loud) { row.classList.remove("pop"); void row.offsetWidth; row.classList.add("pop"); if (big) big.classList.add("pop"); }
    }
    /* 피해 문구는 피해 받은 쪽 판에(없으면 이긴 쪽 판에) */
    const parts = []; let hurtUnit = null;
    if (s.dmg) { hurtUnit = s.dmg.unit; parts.push(`체력 -${s.dmg.hp}${s.dmg.stagger ? ` · 흐트러짐 -${s.dmg.stagger}` : ""}`); }
    if (s.blocked) parts.push(`${s.blocked} 막음`); if (s.recovered) parts.push(`흐트러짐 +${s.recovered} 회복`);
    if (!parts.length) parts.push(s[clashL + "Result"] === "draw" ? "무승부 · 피해 없음" : "피해 없음");
    const panels = [...hub.el.clash.querySelectorAll(".cp-side")];
    const hurtP = hurtUnit && panels.find(p => p.dataset.unit === hurtUnit);
    const winKey = s[clashL + "Result"] === "win" ? clashL : s[clashR + "Result"] === "win" ? clashR : null;
    const winP = winKey ? sideOf(winKey) : (hurtP ? panels.find(p => p !== hurtP) : null);
    const outP = hurtP || winP || panels[0];
    panels.forEach(p => { const o = p.querySelector(".cp-out"); if (o) { o.hidden = p !== outP; if (p === outP) o.textContent = parts.join(" · "); } });
    if (loud) { flash(winP && winP !== hurtP ? winP : null, "hit"); flash(hurtP, "hurt"); }
  }
  /* 다시 굴린 주사위의 눈: 범위 자리에 굴린 눈을 적는다. 골라 굴리기 = 안 고른 눈은 지워짐, 폭주 = 첫 눈 + 더한 눈.
     n = 지금까지 선 눈 수, st 0 굴리는 중 · 1 골랐음 · 2 더했음(끝). nb = 지금까지 더한 폭주 눈 수 */
  function rollTrace(row, d, n, st, nb = 9) {
    const el = row.querySelector(".rng"); if (!el || (d.rolls.length < 2 && !d.booms)) return; const best = d.rolls.indexOf(Math.max(...d.rolls));
    el.classList.add("rolls"); el.innerHTML = d.rolls.slice(0, n).map((v, i) => `<i class="${st && d.rolls.length > 1 ? (i === best ? "on" : "off") : ""}">${v}</i>`).join("") + (d.booms || []).slice(0, st > 1 ? nb : 0).map(v => `<i class="plus">+${v}</i>`).join("");
  }
  /* 무대의 주사위(die-roll.js)와 같은 순간에: 큰 숫자에 지금 선 눈을 띄운다. 승패는 아직 안 보인다 */
  function rollClash(k, key, ph, i) {
    if (!clashEv || hub.skipAll) return; const d = clashEv.steps[k][key + "Die"], p = hub.el.clash.querySelector(`.cp-side.${key === clashL ? "l" : "r"}`), row = p && p.querySelector(`.cp-die[data-i="${k}"]`); if (!d || !row) return;
    markCur(k); row.classList.add("rolling"); const big = p.querySelector(".cp-big"), top = Math.max(...d.rolls), show = (v, cls = "") => { if (big) { big.textContent = v; big.className = "cp-big num" + cls; void big.offsetWidth; big.classList.add("pop"); } };
    if (ph === "land") { rollTrace(row, d, i + 1, 0); show(d.rolls[i]); }
    else if (ph === "pick") { rollTrace(row, d, d.rolls.length, 1); show(top); }
    else if (ph === "boom") { show(i ? `+${d.booms[i - 1]}` : top, " hot"); }
    else if (ph === "add") { rollTrace(row, d, d.rolls.length, 2, i + 1); show(`+${d.booms[i]}`, " hot"); }
    else if (ph === "sum") show(d.value, " hot");
  }
  function flash(p, cls) {
    if (!p) return; p.classList.remove(cls); void p.offsetWidth; p.classList.add(cls);
    const t = setTimeout(() => { p.classList.remove(cls); flashT.delete(t); }, 180); flashT.add(t);
  }
  /* 합 판정(2026-12-12): 이긴 쪽 화면 가장자리가 그 편 색으로 잠깐 물듦(빨리 감기에서도). 합(양쪽 주사위)일 때만.
     두 숫자가 몸통 사이에서 맞부딪히던 연출은 뺐다(2026-12-16 큐 양) */
  const WIN_R = { win: 1, block: 1, evade: 1 };
  function verdict(s, loud) {
    const st = hub.B(), da = s && s.aDie, db = s && s.bDie;
    if (!da || !db || !clashEv || !clashEv.b) return;
    const uOf = k => st.units.find(u => u.id === clashEv[k].unit) || {};
    const wk = WIN_R[s.aResult] ? "a" : WIN_R[s.bResult] ? "b" : null;
    if (wk) {   /* B: 이긴 판이 화면 어느 쪽인지(내 쪽은 늘 왼쪽) + 그 편 색 */
      const n = hub.el.edge.querySelector(wk === clashL ? ".l" : ".r");
      n.className = (wk === clashL ? "l" : "r") + " " + (uOf(wk).side === "ally" ? "ally" : "enemy");
      void n.offsetWidth; n.classList.add("on", ...(loud ? [] : ["quick"]));
    }
  }
  function hideClash() { flashT.forEach(clearTimeout); flashT.clear(); clashEv = null; hub.el.clash.classList.remove("on"); hub.el.clash.innerHTML = ""; hub.el.dice.hidden = false; }
  /* 판이 내려와야 하는 위쪽 경계: 막대·상태판(barsFloor) + 연출 중 안내 글자 */
  function topFloor(x, w) {
    let f = hub.barsFloor(x, x + w) + 6; const hint = hub.el.skip.querySelector(".hint"), hr = hint && hint.getBoundingClientRect();
    if (hr && hr.width && hr.top < innerHeight * 0.5 && x < hr.right && x + w > hr.left) f = Math.max(f, hr.bottom + 6);
    return f;
  }
  /* 판 자리: 가로 = 내 판은 캐릭터 왼쪽, 상대 판은 오른쪽 / 세로 = 머리 위, 왼쪽 반·오른쪽 반 안에서 */
  function placeClash() {
    if (!clashEv) return;
    const W = innerWidth, H = innerHeight, land = W >= H, want = [];
    const sr0 = hub.el.stack.classList.contains("on") && hub.el.stack.querySelector(".st-row") ? hub.el.stack.getBoundingClientRect() : null, sr = sr0 && sr0.width ? sr0 : null;
    for (const p of hub.el.clash.querySelectorAll(".cp-side")) {
      const left = p.classList.contains("l"), id = p.dataset.unit, pt = id && hub.B().units.some(u => u.id === id) ? hub.pointOf(id, land ? "body" : "head") : { x: left ? W * 0.3 : W * 0.7, y: H * 0.45 };
      /* 크기는 내용·화면 방향이 바뀔 때만 잰다(매 프레임 레이아웃을 강제하지 않게) */
      const key = land ? "L" : "P" + W;
      if (p.dataset.k !== key || clashDirty) { p.style.width = land ? "" : Math.floor(W / 2 - 12) + "px"; p.dataset.k = key; p.dataset.w = p.offsetWidth; p.dataset.h = p.offsetHeight; }
      const w = +p.dataset.w, h = +p.dataset.h; let x, y;
      if (land) { x = left ? pt.x - 30 - w : pt.x + 30; y = pt.y - h / 2; }   /* 가로: 몸통 바깥쪽에 붙임(2026-12-12) */
      else { const lo = left ? 8 : W / 2 + 4, hi = left ? W / 2 - 4 - w : W - 8 - w; x = Math.min(Math.max(pt.x - w / 2, lo), Math.max(lo, hi)); y = pt.y - 8 - h; }
      x = Math.min(Math.max(x, 6), W - w - 6);
      let floor = topFloor(x, w); if (y < floor) y = floor; if (y + h > H - 6) y = Math.max(floor, H - 6 - h);
      /* 바닥 주사위 더미와 겹치면: 옆으로 비켜서고(내 판은 왼쪽, 상대 판은 오른쪽), 자리가 없으면 더미 위로 */
      if (sr && x < sr.right + 4 && x + w > sr.left - 4 && y < sr.bottom + 4 && y + h > sr.top - 4) {
        const nx = left ? sr.left - 6 - w : sr.right + 6;
        if (nx >= 6 && nx + w <= W - 6) { x = nx; floor = topFloor(x, w); if (y < floor) y = floor; }
        else if (sr.top - 6 - h >= floor) y = sr.top - 6 - h;
      }
      want.push({ p, x, y, w, h });
    }
    clashDirty = false;
    if (want.length === 2) { const [a, b] = want; if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) { const lo = a.y <= b.y ? b : a, hi = lo === a ? b : a; lo.y = hi.y + hi.h + 6; } }
    /* 따라가기: 지난 시간 기준(약 60ms 반감) — 프레임이 느린 기기에서도 뒤처지지 않게 */
    const now = performance.now(), k = 1 - Math.pow(0.5, Math.min(200, now - (placeClash.t || now)) / 60); placeClash.t = now;
    for (const r of want) {
      const ox = r.p.dataset.x == null ? r.x : +r.p.dataset.x, oy = r.p.dataset.y == null ? r.y : +r.p.dataset.y;
      let nx = ox + (r.x - ox) * k, ny = oy + (r.y - oy) * k; if (Math.abs(r.x - nx) < 1) nx = r.x; if (Math.abs(r.y - ny) < 1) ny = r.y;
      ny = Math.max(ny, topFloor(nx, r.w));   /* 옮겨 가는 중간에도 막대·안내 글자 아래로 */
      r.p.dataset.x = nx; r.p.dataset.y = ny; r.p.style.transform = `translate(${Math.round(nx)}px, ${Math.round(ny)}px)`;
    }
  }
}
