/* 전투 화면 — 판 위: 체력 막대·주사위 칩·진행 순서 더미·화살표(battle.js 가 부름) */
import { esc } from "./battle-common.js";

export function installBoard(hub) {
  Object.assign(hub, { renderBars, layoutTop, renderDice, renderStack, chipRects, flip, pointOf, barsFloor, placeDice, placeStack, drawArrows });
  function renderBars(snap) {
    for (const side of ["ally", "enemy"]) {
      const box = hub.el.bars.querySelector(".side." + side);
      /* 무대에 선 순서(우두머리 먼저, stage.setUnits 와 같은 정렬). 번호는 발밑 고리 앞 바닥의 숫자와 같다 */
      box.innerHTML = hub.standOrder(side).map((u, i) => ({ u, i })).sort((a, b) => hub.homeX(a.u) - hub.homeX(b.u)).map(({ u, i }) => { const s = snap && snap[u.id] || u, hp = Math.max(0, s.hp), st = Math.max(0, s.stagger);
        const hot = hub.sel && hub.sel.unit === u.id ? " hot" : "";
        return `<div class="unit-bar ${side}${hp <= 0 ? " dead" : ""}${s.staggered ? " stag" : ""}${hot}" data-unit="${u.id}" role="button" aria-label="${esc(u.name)} 위치 보기">
          <span class="nm${u.name.length > 9 ? " lg" : ""}" title="${esc(u.name)}"><b class="no num${u.leader ? " ld" : ""}">${i + 1}</b><span>${esc(u.name)}</span></span>
          <span class="bars"><span class="hp"><i style="transform:scaleX(${(hp / u.maxHp).toFixed(3)})"></i><b class="v num">${hp}<small>/${u.maxHp}</small></b></span><span class="st"><i style="transform:scaleX(${(st / u.maxStagger).toFixed(3)})"></i></span></span>${hp > 0 ? (s.chips != null ? s.chips : hub.statusChips(u.id)) : ""}${side === "enemy" ? hub.kidsOf(u).map(x => { const q = snap && snap[x.id] || x, h = Math.max(0, q.hp); return `<span class="kid${q.staggered ? " stag" : ""}" data-unit="${x.id}" aria-label="${esc(x.name)} 위치 보기"><b>${esc(x.name)}</b><span class="hp"><i style="transform:scaleX(${(h / x.maxHp).toFixed(3)})"></i></span><em class="num">${h}/${x.maxHp}</em></span>`; }).join("") : ""}</div>`; }).join("");
    }
  }
  /* 세로 화면: 상태판·학습 패널을 체력바 묶음 바로 아래에(상태 칩으로 막대가 길어져도 겹치지 않게). 가로는 CSS 그대로 */
  const tallMq = matchMedia("(max-aspect-ratio: 1/1)");
  function layoutTop() {
    hub.root.classList.toggle("has-sub", hub.el.status.querySelector(".sub").offsetWidth > 0);   /* 막 아래 글자(연속·장소·안내)가 있으면 적 정보창이 한 줄 내려온다 */
    if (!tallMq.matches) { if (hub.el.status.style.top) { hub.el.status.style.top = ""; hub.el.learn.style.top = ""; } return; }
    let b = 0; for (const sd of hub.el.bars.querySelectorAll(".side")) b = Math.max(b, sd.getBoundingClientRect().bottom);
    const t = Math.round(b + 6) + "px"; if (hub.el.status.style.top !== t) { hub.el.status.style.top = t; hub.el.learn.style.top = Math.round(b + 6 + (hub.el.status.offsetHeight || 26) + 6) + "px"; }
  }
  /* 교환 전 모습(체력·흐트러짐·상태 칩). 엔진은 교환 하나를 한꺼번에 풀므로, 연출 중에는 이것으로 그려 결과를 미리 보이지 않는다(2027-01-02) */
  const snapUnits = () => Object.fromEntries(hub.B().units.map(u => [u.id, { hp: u.hp, stagger: u.stagger, staggered: u.staggered, chips: hub.statusChips(u.id) }])); hub.snapUnits = snapUnits;
  /* 단계 i 까지 친 모습으로: 체력·흐트러짐만(step.snap, P 사서·G 적). 상태 칩은 교환이 끝날 때. 마지막 단계에서 쓰러지는 이는 0(출혈 등으로 쓰러져도) */
  hub.snapStep = (ev, i) => {
    const L = ev.steps || [], t = L[i] && L[i].snap, S = hub.barSnap; if (!t || !S) return;
    for (const [id, k] of [[ev.ally, "p"], [ev.enemy, "g"]]) if (S[id]) Object.assign(S[id], { hp: t[k + "Hp"], stagger: t[k + "St"], staggered: t[k + "Stag"] > 0 });
    if (i === L.length - 1) for (const id of (ev.result && ev.result.dead) || []) if (S[id]) S[id].hp = 0;
    renderBars(S);
  };

  const HEX = `<svg class="hx" viewBox="0 0 30 26" aria-hidden="true"><path d="M8.6 2H21.4L28 13L21.4 24H8.6L2 13Z"/></svg>`;   /* 속도 주사위 = 육각. 색은 CSS(책장을 끼우면 속이 찬다) */
  const dieKey = (uid, i) => uid + ":" + i; hub.dieKey = dieKey;
  const chipHtml = (u, d, i, extra) => {
    const cls = ["speed-die"]; if (u.side === "ally" && d.card) cls.push("set"); if (u.side === "ally" && d.card && hub.G.battle.isCounter && hub.G.battle.isCounter(u.id, i)) cls.push("counter"); else if (u.side === "ally" && d.card && hub.G.battle.noTarget && hub.G.battle.noTarget(u.id, i)) cls.push("counter", "entrust"); if (hub.sel && hub.sel.unit === u.id && hub.sel.die === i) cls.push("sel"); if (extra) cls.push(extra);
    if (u.side === "enemy" && selHasCard()) cls.push("can-target");
    if (u.side === "enemy" && isBig(d.card, u.id)) cls.push("big");
    const ga = u.side === "enemy" ? hub.gmAdd(u.id) : 0; if (ga) cls.push("gm-on");   /* 기믹으로 주사위가 커진 적 */
    return `<button type="button" class="${cls.join(" ")}" data-unit="${u.id}" data-die="${i}" data-side="${u.side}" data-k="${dieKey(u.id, i)}" aria-label="${esc(u.name)} 속도 ${d.speed}">${HEX}<span>${d.speed}</span>${ga ? `<b class="gm-add num">+${ga}</b>` : ""}</button>`; };
  const isBig = (cid, uid) => !!(cid && (hub.G.battle.cardInfo(cid, uid) || {}).big); hub.isBig = isBig;
  /* 큰 일격을 준비하는 적: 무대에 경고 연출(stage.setCharging). 배치 중엔 주사위에 맞추고, 개막 중엔 그 일격이 나갈 때 끔 */
  function syncCharge() {
    if (!hub.stage.setCharging) return;
    const want = new Set(hub.B().phase === "assign" ? hub.units().filter(u => u.side === "enemy" && u.hp > 0 && u.dice.some(d => isBig(d.card, u.id))).map(u => u.id) : []);
    for (const id of hub.stage.chargingIds()) if (!want.has(id)) hub.stage.setCharging(id, false);
    for (const id of want) hub.stage.setCharging(id, true);
  }
  const selHasCard = () => { if (!hub.sel) return false; const u = hub.B().units.find(x => x.id === hub.sel.unit), d = u && u.dice[hub.sel.die]; return !!(d && d.card); }; hub.selHasCard = selHasCard;
  const noTag = u => `<b class="no num ${u.side}" title="${esc(u.name)}">${hub.noOf(u)}</b>`;   /* 더미에는 잘린 이름 대신 체력 띠의 번호 */
  function renderDice() {
    const st = hub.B(), phase = st.phase, before = chipRects(), rows = stackRows(), onFloor = new Set();
    rows.forEach(r => { onFloor.add(dieKey(r.a.unit, r.a.die)); if (r.b) onFloor.add(dieKey(r.b.unit, r.b.die)); });
    /* 머리 위: 바닥 더미에 내려가지 않은 주사위. 적은 몸을 누르는 투명 자리도(일방 공격 대상) */
    hub.el.dice.innerHTML = hub.units().filter(u => u.hp > 0).map(u => {
      const chips = u.dice.map((d, i) => onFloor.has(dieKey(u.id, i)) ? "" : chipHtml(u, d, i)).join("");
      const tgt = u.side === "enemy" && phase === "assign" ? `<button type="button" class="enemy-target${selHasCard() ? " can-target" : ""}" data-unit="${u.id}" aria-label="${esc(u.name)} 노리기"></button>` : "";
      return `${chips ? `<div class="die-row" data-unit="${u.id}">${chips}</div>` : ""}${tgt}`; }).join("");
    renderStack(rows); if (!hub.busy) syncCharge();
    placeDice(); placeStack(); flip(before);
  }
  /* 가운데 바닥 더미: 먼저 발동하는 짝이 맨 아래(쌓이는 순서). 아군 왼쪽 · 적 오른쪽 */
  /* 더미에 보일 줄: 개막 중엔 넘겨받은 남은 순서, 배치 중엔 합 짝만(전황을 누르고 있으면 전부) */
  hub.peek = false;
  const stackRows = () => hub.B().phase === "assign" && !hub.busy ? hub.G.battle.plan().filter(r => hub.peek || r.b) : [];
  function renderStack(rows) {
    const st = hub.B(); rows = rows || stackRows(); const full = hub.peek || hub.busy;
    /* 개막 중에는 다음 4줄만(합 판·안내와 안 겹치게), 나머지는 "+N" */
    const more = hub.busy && rows.length > 4 ? rows.length - 4 : 0; if (more) rows = rows.slice(0, 4);
    const U = id => st.units.find(u => u.id === id);
    hub.el.stack.innerHTML = rows.map((r, n) => {
      const ua = U(r.a.unit), ub = r.b && U(r.b.unit), A = { u: ua, d: ua && ua.dice[r.a.die], i: r.a.die }, Bd = ub ? { u: ub, d: ub.dice[r.b.die], i: r.b.die } : null;
      const ally = A.u && A.u.side === "ally" ? A : Bd, enemy = A.u && A.u.side === "enemy" ? A : Bd, tgt = U(r.target);
      const cell = (x, side) => x && x.d ? `${noTag(x.u)}${chipHtml(x.u, x.d, x.i, "stacked")}`
        : `<span class="to">${side === "ally" ? (tgt && tgt.side === "ally" ? "→" + noTag(tgt) : "") : (tgt && tgt.side === "enemy" ? "→" + noTag(tgt) : "")}</span>`;
      return `<div class="st-row${Bd ? " clash" : ""}" data-k="${dieKey(r.a.unit, r.a.die)}"><span class="st-l">${cell(ally, "ally")}</span><b class="st-n num">${full ? (Bd ? `${n + 1}<small>합</small>` : n + 1) : "합"}</b><span class="st-r">${cell(enemy, "enemy")}</span></div>`;
    }).join("") + (more ? `<span class="st-more num">+${more}</span>` : "");
    hub.el.stack.classList.toggle("on", rows.length > 0);
  }
  /* 머리 → 더미(또는 반대)로 옮겨 간 주사위는 원래 자리에서 날아가듯 움직인다 */
  function chipRects() { const m = new Map(); hub.root.querySelectorAll(".speed-die[data-k]").forEach(n => { const r = n.getBoundingClientRect(); if (r.width) m.set(n.dataset.k, { x: r.left, y: r.top, stacked: n.classList.contains("stacked") }); }); return m; }
  function flip(before) {
    if (!before.size || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    hub.root.querySelectorAll(".speed-die[data-k]").forEach(n => { const o = before.get(n.dataset.k); if (!o || o.stacked === n.classList.contains("stacked")) return;
      const r = n.getBoundingClientRect(); const dx = o.x - r.left, dy = o.y - r.top; if (Math.abs(dx) + Math.abs(dy) < 2) return;
      n.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }], { duration: 300, easing: "cubic-bezier(.3,.7,.3,1)" }); });
  }
  /* 머리 위 좌표(무대) — 무대가 없으면 화면 왼쪽/오른쪽 가운데에 세운다. part "body" = 몸통(머리 위보다 아래) */
  function pointOf(id, part = "head") {
    const p = hub.stage.unitPoint && hub.stage.unitPoint(id, part); if (p) return p;
    const u = hub.B().units.find(x => x.id === id), list = hub.units(u.side), i = list.indexOf(u), r = hub.root.getBoundingClientRect();
    return { x: r.width * (u.side === "ally" ? 0.22 : 0.78) + (i - 1) * 60, y: r.height * 0.42 + (i % 2) * 30 + (part === "body" ? 70 : 0) };
  }
  /* 정수 px 로만, 1px 넘게 움직였을 때만 옮긴다(카메라가 천천히 흔들려도 주사위가 떨지 않게) */
  function setPos(n, x, y) { x = Math.round(x); y = Math.round(y); const ox = +n.dataset.x, oy = +n.dataset.y;
    if (n.dataset.x != null && Math.abs(ox - x) <= 1 && Math.abs(oy - y) <= 1) return; n.dataset.x = x; n.dataset.y = y; n.style.left = x + "px"; n.style.top = y + "px"; }
  /* 막대 묶음 아래쪽 경계(주사위·화살표가 막대와 겹치지 않게) */
  function barsFloor(xL, xR) {
    let y = 0; const tops = [...hub.el.bars.querySelectorAll(".side"), hub.el.status, hub.el.status.querySelector(".sub"), hub.el.learn.classList.contains("on") ? hub.el.learn : null, hub.el.info.classList.contains("on") ? hub.el.info : null];
    for (const s of tops) { if (!s) continue; const r = s.getBoundingClientRect();
      if (r.width && r.top < innerHeight * 0.5 && xR > r.left && xL < r.right) y = Math.max(y, r.bottom); }
    return y;
  }
  /* 머리 위에 두되: 화면 안으로, 위쪽 막대·상태판 아래로, 다른 유닛의 주사위 줄과 안 겹치게 */
  function placeDice() {
    const rows = [...hub.el.dice.querySelectorAll(".die-row")], W = innerWidth, placed = [];
    const want = rows.map(row => { const p = pointOf(row.dataset.unit), w = row.offsetWidth || 30, h = row.offsetHeight || 24;
      let x = Math.min(Math.max(p.x, w / 2 + 6), W - w / 2 - 6), y = p.y;               /* (x, y) = 줄의 가운데 아래 */
      return { row, x, y, w, h }; }).sort((a, b) => a.y - b.y);
    for (const r of want) {
      const floor = barsFloor(r.x - r.w / 2, r.x + r.w / 2) + 4; if (r.y - r.h < floor) r.y = floor + r.h;
      for (let k = 0; k < 6; k++) { const hit = placed.find(o => Math.abs(o.x - r.x) < (o.w + r.w) / 2 + 3 && Math.abs(o.y - r.y) < (o.h + r.h) / 2 + 3);
        if (!hit) break; r.y = hit.y + hit.h + 4; }
      placed.push(r); setPos(r.row, r.x, r.y);
    }
    for (const t of hub.el.dice.querySelectorAll(".enemy-target")) { const p = pointOf(t.dataset.unit, "body"); setPos(t, p.x, p.y); }   /* 몸통 가운데 */
  }
  /* 더미 자리: 가운데, 손패(없으면 개막 버튼·화면 아래) 바로 위에서 위로 쌓임. 높이가 모자라면 줄여서 */
  function placeStack() {
    if (!hub.el.stack.classList.contains("on")) return;
    const W = innerWidth, H = innerHeight, hr = !hub.el.hand.hidden ? hub.el.hand.getBoundingClientRect() : null, qr = hub.el.q.classList.contains("on") ? hub.el.q.getBoundingClientRect() : null;
    const bottom = Math.min(hr && hr.height ? hr.top : H, qr && qr.height ? qr.top : H) - 8, top = hub.topFloor(W / 2 - 110, 220) + 2;
    const h = hub.el.stack.offsetHeight || 1, k = Math.min(1, Math.max(0.55, (bottom - top) / h));
    const key = `${Math.round(W / 2)}|${Math.round(bottom)}|${k.toFixed(2)}`; if (hub.el.stack.dataset.p === key) return; hub.el.stack.dataset.p = key;
    hub.el.stack.style.left = Math.round(W / 2) + "px"; hub.el.stack.style.top = Math.round(bottom) + "px"; hub.el.stack.style.setProperty("--k", k.toFixed(3));
  }
  /* 화살표: 머리 위에 남은 일방 공격(내 것·적 것), 그리고 끌어다 놓는 중인 선. 바닥 더미에 내려간 합 짝은 안 그림.
     내 → 적: 대상의 몸통(2026-11-23 큐 양) — 노린 적 주사위가 다른 합으로 바닥에 내려가도 허공을 가리키지 않는다.
     적 → 나: 노린 내 주사위(어느 주사위로 맞받으면 합인지 보이게). 그 주사위가 바닥에 내려갔으면 몸통 */
  /* 화살표 모양(style.css 의 #target-arrows path 와 같게). 3D 무대가 있으면 무대가 캐릭터 뒤에 그리고(stage.setArrows),
     SVG 는 숨긴 채 자리만 남는다(테스트·겹침 검사가 path 를 잰다). 무대가 없으면 SVG 가 그대로 보인다 */
  const viaStage = !!(hub.stage.ok && hub.stage.setArrows); if (viaStage) hub.el.arrows.classList.add("via-stage");
  const cssVar = k => getComputedStyle(hub.root).getPropertyValue(k).trim() || "#ffffff";
  const ARROW = { ally: { color: cssVar("--ally"), width: 2 }, enemy: { color: cssVar("--enemy"), width: 2, dash: [4, 5], alpha: 0.55 },
    "enemy focus": { color: cssVar("--enemy"), width: 2.5 }, clash: { color: cssVar("--accent"), width: 2.5 } };
  function drawArrows() {
    const st = hub.B(); if (!st || hub.busy || st.phase !== "assign" || hub.peek) { if (hub.el.arrows.firstChild) { hub.el.arrows.innerHTML = ""; hub.el.arrows.dataset.h = ""; } if (viaStage) hub.stage.setArrows([]); return; }
    const sub = hub.el.status.querySelector(".sub").getBoundingClientRect(), paths = [], specs = [], curve = (a, b, cls) => { const lift = Math.max(30, Math.abs(b.x - a.x) * 0.22), lim = barsFloor(Math.min(a.x, b.x), Math.max(a.x, b.x)) + 8;
      let cy = Math.min(a.y, b.y) - lift; cy = Math.max(cy, 2 * lim - (a.y + b.y) / 2);
      /* 막 아래 줄(각인·장소·꽃·연속)이 길면 비스듬한 선의 옆구리가 글자를 스친다: 그 폭 안에서는 줄 아래로 */
      if (sub.width) for (let t = 0.15; t < 0.86; t += 0.05) { const x = a.x + (b.x - a.x) * t; if (x > sub.left - 4 && x < sub.right + 4) cy = Math.max(cy, (sub.bottom + 4 - (1 - t) ** 2 * a.y - t * t * b.y) / (2 * t * (1 - t))); }
      const c = { x: (a.x + b.x) / 2, y: cy }; specs.push({ a, c, b, ...(ARROW[cls] || ARROW.ally) });
      paths.push(`<path class="${cls}" d="M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${c.x.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}"/>`); };
    /* 정보창을 연 적 주사위의 선은 실선으로(누가 노리는지 글 대신 선으로 보여 줌) */
    const fk = hub.el.info.classList.contains("on") ? dieKey(hub.el.info.dataset.unit, +hub.el.info.dataset.die) : null;
    for (const u of st.units) { if (u.hp <= 0) continue; u.dice.forEach((d, i) => { if (!d.target || hub.G.battle.isClash(u.id, i)) return; if (hub.drag && hub.drag.on && hub.drag.uid === u.id && hub.drag.i === i) return;
      const k = dieKey(u.id, i), n = hub.el.dice.querySelector(`.speed-die[data-k="${k}"]`); if (!n) return;
      const r = n.getBoundingClientRect(), a = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      /* 적 → 내 주사위: 노린 내 주사위가 머리 위에 있으면 그 주사위를(그 주사위로 맞받으면 느려도 합). 그 주사위가 다른 합으로
         바닥에 내려갔거나 주사위가 아닌 몸을 노리면 몸통(실제로 몸에 일방 공격). 내 → 적은 언제나 몸통 */
      const tn = u.side === "enemy" && d.target.die != null && hub.el.dice.querySelector(`.speed-die[data-k="${dieKey(d.target.unit, d.target.die)}"]`), tr = tn && tn.getBoundingClientRect();
      curve(a, tr && tr.width ? { x: tr.left + tr.width / 2, y: tr.top + tr.height / 2 } : pointOf(d.target.unit, "body"), u.side + (k === fk ? " focus" : "")); }); }
    if (hub.drag && hub.drag.on) curve(hub.drag.from, hub.drag.at, hub.drag.over ? "clash" : "ally");
    const html = paths.join(""); if (hub.el.arrows.dataset.h !== html) { hub.el.arrows.innerHTML = html; hub.el.arrows.dataset.h = html; }
    if (viaStage) hub.stage.setArrows(specs);
  }
}
