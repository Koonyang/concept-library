/* 전투 화면 — 배정: 적 정보·끌어다 놓기·책장 상세·전황 구슬(battle.js 가 부름) */
import { sfx } from "./sfx.js";
import { RAR, kwList } from "./pageinfo.js";
import { esc, TYPE_KO } from "./battle-common.js";

export function installAssign(hub) {
  Object.assign(hub, { firstEmptyDie, setPeek });
  /* ---------- 적 주사위 정보(책장을 안 고른 상태에서 누르면): 이번 막에 쓸 책장·주사위·속도. 대상은 그 선을 실선으로 ---------- */
  function showEnemyInfo(uid, die) {
    const st = hub.B(), u = st.units.find(x => x.id === uid), d = u && u.dice[die]; if (!d) return;
    const c = hub.G.battle.cardInfo(d.card, uid) || {};
    const dice = (c.dice || []).map(x => { const ko = x.ko || TYPE_KO[x.type] || x.type; return `<span class="t-${ko}">${ko} <b class="num">${x.min}~${x.max}</b></span>`; }).join(" · ");
    hub.el.learn.classList.remove("on");
    hub.el.info.innerHTML = `<div class="ei-head"><b>${esc(u.name)}</b><span class="num">속도 ${d.speed}</span>${c.big ? `<em>큰 일격</em>` : ""}</div>
      <p class="ei-card">${esc(c.name || "?")}</p><p class="ei-dice">${dice}</p>${c.text && !c.big ? `<p class="ei-fx">${esc(c.text)}</p>` : c.big && c.text && c.text !== "이 손님의 큰 일격" ? `<p class="ei-fx">${esc(c.text)}</p>` : ""}`;   /* 노리는 대상은 글 대신 실선 화살표로(drawArrows 의 focus). 합이면 바닥 더미에 짝이 보임 */
    hub.el.info.dataset.unit = uid; hub.el.info.dataset.die = die; hub.el.info.classList.add("on"); sfx.tap();
  }
  const hideInfo = () => hub.el.info.classList.remove("on"); hub.hideInfo = hideInfo;
  hub.root.addEventListener("pointerdown", e => { if (hub.el.info.classList.contains("on") && !e.target.closest(".speed-die[data-side=\"enemy\"], #enemy-info")) hideInfo(); }, { capture: true, signal: hub.rootAC.signal });

  /* ---------- 배정 ---------- */
  function firstEmptyDie() { for (const u of hub.liveAllies()) { const i = u.dice.findIndex(d => !d.card); if (i >= 0) return { unit: u.id, die: i }; } return null; }
  const dieOf = (uid, i) => { const u = hub.B().units.find(x => x.id === uid); return u && u.dice[i]; };
  const failMsg = r => hub.setMsg(r.reason === "light" ? "빛이 모자라" : r.reason === "emotion" ? "감정 단계가 모자라" : r.reason === "place" ? "정원은 한 번만" : "놓을 수 없어", "bad", 1800);
  /* 책장 끼운 내 주사위(uid,i)의 대상을 정한다: 적 주사위면 그 주사위, 몸이면 일방 공격 */
  function aim(uid, i, target) {
    const r = hub.G.battle.target(uid, i, target); if (!r.ok) { failMsg(r); return false; }
    sfx.tap(); hub.selCard = null; hub.sel = firstEmptyDie(); hub.render(); return true;
  }
  hub.drag = null; let eatClick = false;
  hub.el.dice.addEventListener("click", onDieClick); hub.el.stack.addEventListener("click", onDieClick);
  /* 체력바를 누르면 그 캐릭터 발밑 고리가 잠깐 반짝(누가 누군지, 2026-11-23) */
  hub.el.bars.addEventListener("click", e => { const b = e.target.closest(".kid, .unit-bar"); if (!b || b.classList.contains("dead")) return;
    if (hub.stage.flashUnit && hub.stage.flashUnit(b.dataset.unit)) { sfx.tap(); b.classList.remove("ping"); void b.offsetWidth; b.classList.add("ping"); } });
  function onDieClick(e) {
    if (eatClick) { eatClick = false; return; }
    if (hub.busy || hub.B().phase !== "assign") return;
    const chip = e.target.closest(".speed-die, .enemy-target"); if (!chip) return;
    const uid = chip.dataset.unit, die = chip.dataset.die == null ? null : +chip.dataset.die, u = hub.B().units.find(x => x.id === uid);
    if (u.side === "ally") {
      const d = u.dice[die];
      if (d.target) { hub.G.battle.target(uid, die, null); hub.setMsg("합을 풀었어", "", 1600); }   /* 더미의 내 주사위: 대상만 해제(책장은 그대로) */
      else if (d.card) hub.G.battle.unassign(uid, die);                                                          /* 머리 위 책장 끼운 주사위: 책장 해제 */
      hub.sel = { unit: uid, die }; hub.selCard = null; sfx.tap(); hub.render(); return;
    }
    /* 적: 고른 내 주사위에 책장이 있으면 탭으로도 대상 지정(끌기 대신) */
    if (hub.selHasCard()) { aim(hub.sel.unit, hub.sel.die, { unit: uid, die }); return; }
    if (die != null) showEnemyInfo(uid, die); else hub.setMsg("내 주사위에 책장을 먼저 끼워 줘", "", 1800);
  }
  /* 끌기: 책장 끼운 내 주사위를 상대 주사위나 몸 위에 놓는다 */
  function dropAt(x, y) {
    const hit = document.elementsFromPoint(x, y).find(n => n.matches && n.matches('.speed-die[data-side="enemy"], .enemy-target'));
    return hit ? { unit: hit.dataset.unit, die: hit.dataset.die == null ? null : +hit.dataset.die, el: hit } : null;
  }
  hub.root.addEventListener("pointerdown", e => {
    if (hub.busy || hub.B().phase !== "assign") return;
    const chip = e.target.closest('.speed-die[data-side="ally"]'); if (!chip) return;
    const uid = chip.dataset.unit, i = +chip.dataset.die, d = dieOf(uid, i); if (!d || !d.card) return;
    if (hub.G.battle.noTarget && hub.G.battle.noTarget(uid, i)) return;   /* 반격·맡겨 두기 책장은 대상을 정하지 않는다(끌지 않음) */
    const r = chip.getBoundingClientRect();
    hub.drag = { uid, i, chip, id: e.pointerId, sx: e.clientX, sy: e.clientY, on: false, from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, at: { x: e.clientX, y: e.clientY }, over: null };
  }, { signal: hub.rootAC.signal });
  hub.root.addEventListener("pointermove", e => {
    if (!hub.drag || e.pointerId !== hub.drag.id) return;
    hub.drag.at = { x: e.clientX, y: e.clientY };
    if (!hub.drag.on && Math.hypot(e.clientX - hub.drag.sx, e.clientY - hub.drag.sy) > 8) { hub.drag.on = true; hub.drag.chip.classList.add("dragging"); hub.root.classList.add("aiming"); hub.sel = { unit: hub.drag.uid, die: hub.drag.i }; }
    if (!hub.drag.on) return;
    const t = dropAt(e.clientX, e.clientY); if (hub.drag.over && (!t || t.el !== hub.drag.over)) hub.drag.over.classList.remove("drop"); hub.drag.over = t ? t.el : null; if (hub.drag.over) hub.drag.over.classList.add("drop");
    hub.drawArrows(); e.preventDefault();
  }, { passive: false, signal: hub.rootAC.signal });
  const endDrag = (e, cancel) => {
    if (!hub.drag || e.pointerId !== hub.drag.id) return; const D = hub.drag; hub.drag = null;
    D.chip.classList.remove("dragging"); hub.root.classList.remove("aiming"); if (D.over) D.over.classList.remove("drop");
    if (!D.on) return; eatClick = true; setTimeout(() => { eatClick = false; }, 0);
    const t = !cancel && dropAt(e.clientX, e.clientY);
    if (t) aim(D.uid, D.i, { unit: t.unit, die: t.die }); else hub.render();
  };
  hub.root.addEventListener("pointerup", e => endDrag(e, false), { signal: hub.rootAC.signal }); hub.root.addEventListener("pointercancel", e => endDrag(e, true), { signal: hub.rootAC.signal });

  /* 책장 꾹 누르기(2026-12-02 큐 양): 누르고 있는 동안 이름·희귀도·주사위·부가효과 전문과 플레이버 텍스트를 보여 준다. 떼면 닫힘(고르지 않음) */
  const detail = hub.$("#card-detail");
  let cardHold = 0, cardEat = false, cardStart = null;
  function showCardDetail(cid) {
    const uid = (hub.sel && hub.sel.unit) || (hub.liveAllies()[0] || {}).id, c = hub.G.battle.cardInfo(cid, uid) || {}, P = hub.G.data.PAGE_BY[cid] || {};
    const dice = (c.dice || []).map(d => { const ko = d.ko || TYPE_KO[d.type] || d.type; return `<span class="t-${ko}">${ko} <b class="num">${d.min}~${d.max}</b></span>`; }).join(" · ");
    const bound = hub.G.battle.pageBound(P), effect = bound ? `경계 : ${bound.name}` : P.text || c.text || "";   /* 경계 책장: 손패로 오는 조건만. 열린 공간의 효과는 막 아래 이름을 눌러서(battle.js) */
    detail.className = "on r-" + (P.rarity || "N");
    detail.innerHTML = `<div class="ei-head"><b>${esc(c.name || P.name || "?")}</b><span class="num">빛 ${c.baseCost != null && c.cost !== c.baseCost ? `${c.baseCost} → ` : ""}${c.cost != null ? c.cost : P.cost || 0}${(c.emotionReq || P.emotionReq) ? ` · 감정 ${c.emotionReq || P.emotionReq}` : ""}</span><em>${RAR[P.rarity || "N"]}</em></div>
      <p class="ei-dice">${dice}</p>${effect ? `<p class="ei-fx">${esc(effect)}</p>` : ""}${bound ? `<div class="cd-kw"><p><b>경계</b> ${esc(bound.deal)}</p></div>` : kwList(P)}${P.flavor ? `<p class="cd-flavor">${esc(P.flavor)}</p>` : ""}`;
    hideInfo(); sfx.tap();
  }
  const pageMsg = P => hub.G.battle.pageBound(P) ? `경계 : ${P.name}` : `${P.name} · ${P.text || ""}`;
  const hideCardDetail = () => { clearTimeout(cardHold); cardHold = 0; cardStart = null; detail.classList.remove("on"); };
  hub.el.hand.addEventListener("pointerdown", e => { const c = e.target.closest(".card"); if (!c || hub.busy) return; cardStart = { x: e.clientX, y: e.clientY };
    clearTimeout(cardHold); cardHold = setTimeout(() => { cardHold = 0; cardEat = true; showCardDetail(c.dataset.card); }, 420); });
  hub.el.hand.addEventListener("pointermove", e => { if (cardStart && cardHold && Math.hypot(e.clientX - cardStart.x, e.clientY - cardStart.y) > 10) hideCardDetail(); });
  for (const ev of ["pointerup", "pointercancel", "pointerleave"]) hub.el.hand.addEventListener(ev, () => { const was = detail.classList.contains("on"); hideCardDetail(); if (was) setTimeout(() => { cardEat = false; }, 0); else cardEat = false; });
  hub.el.hand.addEventListener("contextmenu", e => e.preventDefault());
  hub.el.hand.addEventListener("click", e => {
    const c = e.target.closest(".card"); if (!c || hub.busy) return;
    if (cardEat) { cardEat = false; return; }
    if (c.classList.contains("disabled")) { hub.setMsg("지금은 못 쓰는 책장이야", "", 1500); return; }
    if (!hub.sel) hub.sel = firstEmptyDie(); if (!hub.sel) return;
    const cid = c.dataset.card, d = dieOf(hub.sel.unit, hub.sel.die); if (!d) return;
    /* 노릴 적이 하나뿐이면 바로 대상까지, 아니면 이미 정한 대상은 그대로 두고 책장만 바꿔 끼운다 */
    const targets = hub.units("enemy").filter(u => u.hp > 0);
    const auto = targets.length === 1 && targets[0].dice.length <= 1 ? { unit: targets[0].id, die: targets[0].dice.length ? 0 : null } : null;
    const r = hub.G.battle.assign(hub.sel.unit, hub.sel.die, cid, d.target ? { ...d.target } : auto);
    if (!r.ok) { failMsg(r); return; }
    sfx.tap(); hub.selCard = null;
    const P = hub.G.data.PAGE_BY[cid] || {};
    if (P.counter || P.entrust) { hub.sel = firstEmptyDie() || hub.sel; hub.setMsg(pageMsg(P), "", 2600); }   /* 반격·맡겨 두기 책장은 대상이 없다 */
    else if (dieOf(hub.sel.unit, hub.sel.die).target) { hub.sel = firstEmptyDie() || hub.sel; if (P.fx || P.power) hub.setMsg(pageMsg(P), "", 2600); }
    else if (P.fx || P.power) hub.setMsg(pageMsg(P), "", 2600);
    hub.render();
  }, { signal: hub.rootAC.signal });

  /* ---------- 전황(수정구슬): 누르고 있는 동안 일방 공격까지 바닥 더미로 ---------- */
  function setPeek(on) { if (hub.peek === on) return; hub.peek = on; hub.el.orb.classList.toggle("on", on); hub.root.classList.toggle("peek", on); if (on) hideInfo(); hub.renderDice(); hub.drawArrows(); }
  hub.el.orb.addEventListener("pointerdown", e => { if (hub.busy || hub.B().phase !== "assign") return; e.preventDefault(); try { hub.el.orb.setPointerCapture(e.pointerId); } catch (x) {} setPeek(true); sfx.tap(); });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) hub.el.orb.addEventListener(ev, () => setPeek(false));
  hub.el.orb.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); setPeek(true); } });
  hub.el.orb.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") setPeek(false); });
  hub.el.orb.addEventListener("contextmenu", e => e.preventDefault());
}
