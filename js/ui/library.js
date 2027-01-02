/* 도서관: 책 · 덱 · 사서 · 기프트 (하위 탭). renderLibrary(root, stage, nav, tab)
   규칙은 Game.books / deck / libs, 무대에는 지금 사서 한 명(stage.showLibrarian, 3D 담당). 장착·덱을 바꿔도 목록 스크롤은 그대로 둔다. */
import { sfx } from "./sfx.js";
import { pickUp, putDown, land } from "./motion.js";
import { coverWrap, storyLabel } from "./lore.js";
import { slotIcon } from "./library-art.js";
import { conceptMark } from "./screens.js";
import { statusIcon } from "./status-icons.js";
import { entryDetail, fxHtml, rarOf, rarTag } from "./pageinfo.js";

const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const G = () => window.Game, SG = () => window.__studyGame;
const TABS = [["books", "책"], ["deck", "덱"], ["libs", "사서"], ["gifts", "기프트"], ["imprint", "각인"], ["concepts", "개념"], ["story", "기록"]];
const tabsNow = () => TABS.filter(t => t[0] === "story" ? G().story.book().length : t[0] === "concepts" ? G().concepts.list().length : true);   /* 본편 기록은 본 장이 있을 때만, 개념은 푼 문제가 있을 때만 */
const TAB_KEY = "concept-library-libtab";
const TYPES = ["참격", "관통", "타격", "방어", "회피"], RARITIES = ["N", "R", "SR", "SSR", "L"];   /* L = 전설(노랑, 보스 책) */
/* 덱 필터: 서랍마다 여러 개 고름(빈 칸 = 전부). 서랍 안은 "또는", 서랍끼리는 "그리고" */
/* 거는 필터·검색어(q)는 목록마다 따로: mainF = 장서 목록, relF = 비밀 서랍. filt = 지금 보이는 목록의 것.
   검색어(2026-12-28 큐 양): 이름·효과·키워드·주사위 종류·층. 띄어 쓰면 전부 들어 있는 책장 */
const FKEYS = ["floor", "type", "cost", "rarity", "kw"], newF = () => ({ ...Object.fromEntries(FKEYS.map(k => [k, new Set()])), q: "" }), clearF = f => { for (const k of FKEYS) f[k].clear(); f.q = ""; };
const mainF = newF(), relF = newF(); let filt = mainF;
/* 비밀 책서랍(2027-01-02 큐 양): 꾹 눌러 고른 책장이 작은 서랍(picks)에 쌓이고, 서랍을 아래로 당기면 그때 고른 것(relSeeds)과 이어진 책장이 나온다. 고르는 동안 목록은 그대로 */
const picks = new Set(); let relOpen = false, relSeeds = [];
function setRel(open) { relOpen = open; filt = open ? relF : mainF; openDrawer = null; if (!open) clearF(relF); }
const DRAWERS = [["floor", "층"], ["type", "종류"], ["cost", "빛"], ["rarity", "등급"], ["kw", "키워드"]];
const SORTS = [["cost", "비용"], ["emotion", "감정"], ["got", "획득"], ["rarity", "등급"], ["name", "이름"]];
let openDrawer = null, sortBy = { key: "cost", dir: 1 };
let trayAnim = false;   /* 필터 칸을 막 열었을 때만 미끄러지는 연출 */
let newShown = new Set();   /* 이번에 덱 탭에 들어올 때 NEW 였던 책장(탭을 떠날 때까지 도장 유지) */
let bookSel = null;
/* 탭 바꾸기(2026-12-05 큐 양): 띡 바뀌지 않고 밑의 알약이 미끄러져 가고, 종이 한 장이 그쪽에서 넘어가며 내용이 놓인다(motion.js). 소리는 서랍 여는 소리 */
let slideFrom = null;

export function renderLibrary(root, stage, nav, tab, pick) {
  if (pick && tab === "concepts") conceptSel = pick; else if (pick) bookSel = pick;
  if (!tab) { try { tab = localStorage.getItem(TAB_KEY); } catch (e) {} }
  if (!tabsNow().some(t => t[0] === tab)) tab = "books";
  try { localStorage.setItem(TAB_KEY, tab); } catch (e) {}
  root.dataset.screen = "library"; root.style.removeProperty("--accent");
  setRel(false); if (tab === "deck") newShown = new Set(G().deck.newIds());
  const hasNew = G().deck.newIds().length > 0;
  root.innerHTML = `<header class="lobby-head"><div><h1>도서관</h1></div></header>
    <div class="lib-tabs" role="tablist"><span class="lib-pill" aria-hidden="true"></span>${tabsNow().map(([k, l]) => `<button type="button" role="tab" class="lib-tab${k === tab ? " on" : ""}${k === "deck" && hasNew ? " has-new" : ""}" data-tab="${k}" aria-selected="${k === tab}">${l}</button>`).join("")}</div>
    <section class="lib-pane" data-tab="${tab}"></section>`;
  root.querySelector(".lib-tabs").addEventListener("click", e => { const b = e.target.closest(".lib-tab"); if (b && b.dataset.tab !== tab) { slideFrom = tab; sfx.drawer(); const ix = k => TABS.findIndex(t => t[0] === k); nav.library(b.dataset.tab, undefined, { quiet: true, way: ix(b.dataset.tab) > ix(tab) ? "next" : "prev" }); } });
  slideTabs(root, tab, slideFrom); slideFrom = null;
  const pane = root.querySelector(".lib-pane");
  const libId = () => G().save.activeLibrarianId || "kyu";
  if (stage.showLibrarian) stage.showLibrarian(libId()).catch(() => {});
  ({ books: paneBooks, deck: paneDeck, libs: paneLibs, gifts: paneGifts, imprint: paneImprint, concepts: paneConcepts, story: paneStory })[tab](pane, { stage, nav, root, libId });
}

/* 알약을 지금 탭 밑으로(from 이 있으면 그 탭 자리에서 미끄러져 옴), 내용은 탭 순서 방향에서 밀려 들어옴 */
function slideTabs(root, tab, from) {
  const bar = root.querySelector(".lib-tabs"), pill = bar && bar.querySelector(".lib-pill"); if (!pill) return;
  const at = k => { const b = bar.querySelector(`.lib-tab[data-tab="${k}"]`); return b ? [b.offsetLeft, b.offsetWidth] : null; };
  const place = ([x, w]) => { pill.style.transform = `translateX(${x}px)`; pill.style.width = w + "px"; };
  const to = at(tab); if (!to) return;
  const f = from && from !== tab ? at(from) : null;
  if (!f) { place(to); return; }
  pill.classList.add("still"); place(f); void pill.offsetWidth; pill.classList.remove("still"); place(to);
  const i = TABS.findIndex(t => t[0] === tab), j = TABS.findIndex(t => t[0] === from), pane = root.querySelector(".lib-pane");
  if (pane) pane.classList.add(i > j ? "slide-from-r" : "slide-from-l");
}

/* 다시 그려도 스크롤이 튀지 않게: 스크롤 상자들의 위치를 기억했다 되돌린다 */
function keepScroll(pane, fn) {
  const pos = [...pane.querySelectorAll("[data-scroll]")].map(e => [e.dataset.scroll, e.scrollTop, e.scrollLeft]);
  fn();
  for (const [k, t, l] of pos) { const e = pane.querySelector(`[data-scroll="${k}"]`); if (e) { e.scrollTop = t; e.scrollLeft = l; } }
}

/* ---------- 기록: 본편 다시 읽기(2026-12-22). 처음엔 마지막에 본 장 ---------- */
let storySel = null;
function paneStory(pane) {
  const L = G().story.book(), c = L.find(x => x.n === storySel) || L[L.length - 1];
  pane.innerHTML = `<div class="books-wrap"><div class="book-list story-list" data-scroll="story">${L.map(x => `<button type="button" class="book-item story-item${x === c ? " sel" : ""}" data-n="${x.n}"><span class="nm">${esc(storyLabel(x))}</span></button>`).join("")}</div>
    <div class="book-detail story-text">${c.paras.map(p => `<p>${esc(p)}</p>`).join("")}</div></div>`;
  pane.querySelector(".book-list").addEventListener("click", e => { const b = e.target.closest(".story-item"); if (!b) return; storySel = +b.dataset.n; sfx.tap(); keepScroll(pane, () => paneStory(pane)); });
}

/* ---------- 개념 지도(2026-12-25): 왼쪽 = 푼 개념(약한 것부터, 그다음 층마다), 오른쪽 = 이어진 개념과 푼 문제. 문제를 누르면 답이 펼쳐진다 ---------- */
let conceptSel = null;
function paneConcepts(pane) {
  const C = G().concepts, D = G().data, L = C.list(), weak = L.filter(c => c.st === "weak"), rest = L.filter(c => c.st !== "weak");
  if (!L.some(c => c.id === conceptSel)) conceptSel = L[0].id;
  const c = C.info(conceptSel), g = D.GUEST_BY[c.gid];
  const row = x => `<button type="button" class="book-item cc-item${x.id === conceptSel ? " sel" : ""}" data-concept="${x.id}">${conceptMark(x.st)}<span class="nm">${esc(x.name)}</span></button>`;
  const link = (h, xs) => xs.length ? `<p class="cc-row"><b>${h}</b>${xs.map(x => `<button type="button" class="cc" data-concept="${x.id}">${conceptMark(x.st)}${esc(x.name)}</button>`).join("")}</p>` : "";
  const group = (h, xs) => xs.length ? `<h3>${esc(h)}<small class="num">${xs.length}</small></h3>${xs.map(row).join("")}` : "";
  pane.innerHTML = `<div class="books-wrap"><div class="book-list story-list cc-list" data-scroll="cc">${group("약한 개념", weak)}${D.FLOORS.map(f => group(f.name, rest.filter(x => x.floorId === f.id))).join("")}</div>
    <div class="book-detail cc-detail"><div class="cc-hd"><h2>${esc(c.name)}</h2><p>${esc(g.concept)} · <span class="num">${c.seen}/${c.all}</span>문제</p></div>
      ${link("먼저", c.needs)}${link("헷갈림", c.twin)}${link("다음", c.next)}
      <ul class="cc-qs">${c.qs.map(q => `<li><button type="button" aria-expanded="false">${conceptMark(q.b === 0 ? "weak" : q.b >= 3 ? "solid" : "mid")}<span>${esc(q.prompt)}</span></button><p hidden><b>${esc(q.answer)}</b>${esc(q.why)}</p></li>`).join("")}</ul></div></div>`;
  pane.querySelector(".books-wrap").addEventListener("click", e => {
    const b = e.target.closest("[data-concept]"), q = !b && e.target.closest(".cc-qs button");
    if (b && b.dataset.concept !== conceptSel) { conceptSel = b.dataset.concept; sfx.tap(); keepScroll(pane, () => paneConcepts(pane)); const s = pane.querySelector(".cc-item.sel"); if (s) s.scrollIntoView({ block: "nearest" }); }
    else if (q) { const p = q.nextElementSibling, on = p.hidden; p.hidden = !on; q.setAttribute("aria-expanded", on); sfx.tap(); } });
}

/* ---------- 책 ---------- */
function paneBooks(pane, ctx) {
  const B = G().books, D = G().data, held = B.held();
  if (!held.length) { pane.innerHTML = `<div class="book-list bare" aria-hidden="true"><i></i><i></i><i></i></div><p class="empty">아직 책이 없어</p>`; return; }
  if (!bookSel || !held.some(g => g.id === bookSel)) bookSel = held[0].id;
  const g = D.GUEST_BY[bookSel], n = B.shown(g.id), pool = B.pool(g.id);
  const nameOf = e => e.k === "page" ? (D.PAGE_BY[e.id] || {}).name : (D.KEY_BY[e.id] || {}).name;
  pane.innerHTML = `<div class="books-wrap">
    <div class="book-list" data-scroll="books">${held.map(x => `<button type="button" class="book-item${x.id === bookSel ? " sel" : ""}" data-guest="${x.id}">
      <span class="stand">${coverWrap(`<img src="${esc(D.bookCoverSrc(x))}" alt="" width="40" height="51">`, G().mastery(x.id))}</span><span class="plate"><span class="nm">${esc(x.concept)}</span><span class="cnt num">${B.shown(x.id)}권</span></span></button>`).join("")}</div>
    <div class="book-detail"><div class="bd-head">${coverWrap(`<img src="${esc(D.bookCoverSrc(g))}" alt="" width="72" height="91">`, G().mastery(g.id))}<div><h2>${esc(g.concept)}</h2><p class="num">${n}권 보유</p></div></div>
      <ul class="pool" data-scroll="pool">${pool.map(e => e.count < 1 ? `<li class="unk"><span class="nm">???</span></li>` : `<li class="${e.count >= e.cap ? "done" : ""}${rarOf(e) === "L" ? " legend" : ""}"><span class="k">${e.k === "page" ? "책장" : "장서복"}</span><span class="nm">${esc(nameOf(e))} ${rarTag(rarOf(e))}</span>
        <span class="num own">${e.count}/${e.cap}</span><span class="num rate">${e.count >= e.cap ? "다 모음" : Math.round(e.rate * 100) + "%"}</span></li>`).join("")}</ul>
      <div class="acts"><button type="button" id="btn-burn1"${n ? "" : " disabled"}>1권 소각</button><button type="button" id="btn-burnall" class="primary"${n > 1 ? "" : " disabled"}>전부 소각 (${n})</button></div></div></div>`;
  pane.querySelector(".book-list").addEventListener("click", e => { const b = e.target.closest(".book-item"); if (!b) return; bookSel = b.dataset.guest; sfx.tap(); keepScroll(pane, () => paneBooks(pane, ctx)); });
  let burning = false;
  const burn = async times => {
    if (burning) return;
    const r = B.burn(g.id, times); if (!r.ok) return;
    burning = true; const hall = ctx.stage.burnBook && ctx.stage.ok !== false && ctx.stage.debug && ctx.stage.debug.furnace; if (hall) sfx.lift(); else sfx.burn();   /* 화로 컷신은 불 속으로 뛰어들 때 불소리 */
    /* 연출: 중앙 홀 화로 정화 컷신(3D 무대, 동안 패널은 물러남). 화면을 누르면 바로 결과로 */
    if (ctx.stage.burnBook) {
      ctx.root.classList.add("burning");
      const skip = document.createElement("div"); skip.id = "burn-skip"; skip.innerHTML = "";
      skip.addEventListener("pointerdown", () => ctx.stage.finishNow && ctx.stage.finishNow());
      ctx.root.appendChild(skip);
      const cover = new URL(D.bookCoverSrc(g), document.baseURI).href;
      try { await ctx.stage.burnBook({ cover, n: r.n, pages: r.cards.flatMap(c => Array(c.n).fill(rarOf(c))), onCue: c => c === "burn" ? sfx.burn() : sfx.correct() }); } catch (e) { console.warn("[library] 소각 연출 오류", e); }
      skip.remove(); ctx.root.classList.remove("burning");
    } else if (ctx.stage.cheer) ctx.stage.cheer();
    burning = false;
    if (!ctx.root.isConnected || ctx.root.dataset.screen !== "library") return;
    const box = document.createElement("div"); box.id = "burn-result";
    box.innerHTML = `<div class="rcard"><p class="eyebrow">「${esc(g.concept)}」 ${r.n}권 정화</p><ul>${r.cards.map(c => `<li class="burn-get${c.isNew ? " new" : ""}${rarOf(c) === "L" ? " legend" : ""}">
      ${c.k === "page" && D.pageTaint(g.id, c.id) ? `<s class="was">${esc(D.pageTaint(g.id, c.id))}</s>` : ""}<div class="hd"><span class="k">${c.k === "page" ? "책장" : "장서복"}</span><b>${esc(c.name)}</b>${rarTag(rarOf(c))}${c.n > 1 ? `<span class="num">×${c.n}</span>` : ""}${c.isNew ? `<em>NEW</em>` : ""}</div>${entryDetail(c)}</li>`).join("")}</ul>
      ${(r.merged || []).map(m => `<p class="merge-note">세 권의 책이 모두 찼어 · ${esc((D.FLOORS.find(f => f.id === (D.GUEST_BY[m.id] || {}).floorId) || {}).name || "층")}에 가면 책들이 합쳐져 「${esc(m.concept)}」 보스가 나타나</p>`).join("")}
      <button type="button" id="burn-ok" class="primary">확인</button></div>`;
    ctx.root.appendChild(box);
    box.querySelector("#burn-ok").addEventListener("click", () => { box.remove(); keepScroll(pane, () => paneBooks(pane, ctx)); });
  };
  pane.querySelector("#btn-burn1").addEventListener("click", () => burn(1));
  pane.querySelector("#btn-burnall").addEventListener("click", () => burn(n));
}

/* 꾹 누르기(420ms, 쪽지와 같음): 움직이면 취소, 뒤따르는 click 은 맨 앞에서 삼킨다(다음에 누를 때까지) */
let holdKill = null;
function bindHold(box, sel, fn) {
  let t = null, at = null, top = 0; const off = () => { clearTimeout(t); t = null; };
  box.addEventListener("pointerdown", e => { off(); const c = e.target.closest(sel); if (!c || e.button) return; at = [e.clientX, e.clientY]; top = box.scrollTop;
    t = setTimeout(() => { t = null; if (!c.isConnected) return; if (holdKill) removeEventListener("click", holdKill, true);
      holdKill = ev => { ev.preventDefault(); ev.stopImmediatePropagation(); }; addEventListener("click", holdKill, true);
      addEventListener("pointerdown", () => { removeEventListener("click", holdKill, true); holdKill = null; }, { capture: true, once: true });
      fn(c); }, 420); });
  box.addEventListener("pointermove", e => { if (t && Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 8) off(); });
  for (const k of ["pointerup", "pointercancel", "pointerleave"]) box.addEventListener(k, off);
  box.addEventListener("scroll", () => { if (Math.abs(box.scrollTop - top) > 2) off(); });   /* 누르기 전 스크롤의 늦은 신호는 취소가 아님 */
  box.addEventListener("contextmenu", e => { if (e.target.closest(sel)) e.preventDefault(); });
}

/* ---------- 덱 ---------- */
function rangesOf(page) {
  const R = SG().engine.playerDieRange;
  return (page.dice || []).map(d => { const f = G().deck.fit(page.id), ok = R(d, true, false, 0, 0).map(x => x + f), no = R(d, false, false, 0, 0).map(x => x + f);
    return `<span class="t-${d.type}">${d.type}</span> <span class="num">정답 ${ok[0]}~${ok[1]} · 오답 ${no[0]}~${no[1]}</span>`; }).join("<br>");
}
function paneDeck(pane, ctx) {
  const D = G().data, deck = G().deck.active(), ids = deck.pageIds, n = ids.length, MIN = D.DECK_MIN, MAX = D.DECK_MAX;
  const owned = G().deck.owned().map(id => D.PAGE_BY[id]).filter(Boolean);
  const inDeck = id => ids.filter(x => x === id).length;
  const costKey = p => String(Math.min(3, p.cost || 0));
  const kws = G().battle.pageKeywords, flat = s => String(s).toLowerCase().replace(/\s+/g, ""), words = q => q.trim().split(/\s+/).filter(Boolean).map(flat);
  const floorName = id => (D.FLOORS.find(f => f.id === id) || { name: "기본" }).name;
  const hay = p => [p.name, p.text || "", ...kws(p), ...(p.dice || []).map(d => d.type), floorName(p.floorId), (D.GUEST_BY[p.sourceGuest] || {}).name || ""].map(flat).join("|");
  const rel = new Map(relSeeds.length ? G().battle.pageRelated(relSeeds, owned).map((x, i) => [x.id, { ...x, i }]) : []);   /* 하나라도 이어지면, 여러 장과 이어질수록 위로. 고른 책장은 맨 뒤 */
  const relAt = p => rel.has(p.id) ? rel.get(p.id).i : 1e6;
  const pass = (p, F) => (!F.floor.size || F.floor.has(p.floorId || "basic")) && (!F.type.size || (p.dice || []).some(d => F.type.has(d.type)))
    && (!F.kw.size || kws(p).some(k => F.kw.has(k))) && words(F.q).every(w => hay(p).includes(w))
    && (!F.cost.size || F.cost.has(costKey(p))) && (!F.rarity.size || F.rarity.has(p.rarity || "N"));
  const rk = p => RARITIES.indexOf(p.rarity || "N"), nm = (a, b) => String(a.name).localeCompare(String(b.name), "ko");
  const by = { cost: (a, b) => (a.cost || 0) - (b.cost || 0), emotion: (a, b) => (a.emotion || 0) - (b.emotion || 0), rarity: (a, b) => rk(a) - rk(b), name: nm,
    got: (a, b) => G().deck.gotAt(a.id) - G().deck.gotAt(b.id) };
  /* NEW 도장 책장은 정렬과 상관없이 맨 위(2026-12-09 큐 양: 찾기 힘듦) */
  const isNew = p => newShown.has(p.id) ? 1 : 0;
  const listNow = inRel => owned.filter(p => (!inRel || rel.has(p.id) || relSeeds.includes(p.id)) && pass(p, inRel ? relF : mainF)).sort((a, b) => (inRel ? relAt(a) - relAt(b) : isNew(b) - isNew(a)) || sortBy.dir * by[sortBy.key](a, b) || (a.cost || 0) - (b.cost || 0) || rk(a) - rk(b) || nm(a, b));
  /* 획득 정렬일 땐 카드에 획득 순번(최근 = 1). 시각 없는 옛 책장은 안 붙임 */
  const gotRank = new Map(); if (sortBy.key === "got") owned.filter(p => G().deck.gotAt(p.id)).sort((a, b) => G().deck.gotAt(b.id) - G().deck.gotAt(a.id)).forEach((p, i) => gotRank.set(p.id, i + 1));
  /* 덱 = 눕혀 쌓은 책 더미. 같은 책장은 한 권에 ×2 */
  const uniq = []; for (const id of ids) { const u = uniq.find(x => x.id === id); if (u) u.n++; else if (D.PAGE_BY[id]) uniq.push({ id, n: 1 }); }
  const W = [100, 94, 97, 91, 99, 95], X = [0, 4, 1, 6, 2, 5];
  const kwId = nm => Object.keys(G().battle.statusInfo).find(id => G().battle.statusInfo[id].name === nm);
  const opts = { floor: [["basic", "기본"], ...D.FLOORS.map(f => [f.id, f.name.replace(/의 층.*$/, "")])], type: TYPES.map(t => [t, t]),
    cost: [["0", "빛 0"], ["1", "빛 1"], ["2", "빛 2"], ["3", "빛 3+"]], rarity: RARITIES.map(r => [r, r === "L" ? "전설" : r]),
    kw: (K => [...Object.values(G().battle.statusInfo).map(s => s.name), ...K].filter((k, i, a) => a.indexOf(k) === i && K.has(k)).map(k => [k, k]))(new Set(owned.flatMap(kws))) };   /* 가진 책장에 있는 키워드만 */
  const chosen = filt => DRAWERS.filter(([k]) => filt[k].size).map(([k]) => opts[k].filter(([v]) => filt[k].has(v)).map(o => o[1]).join("·"));
  const poolHtml = inRel => { const list = listNow(inRel), ch = chosen(inRel ? relF : mainF);
    G().deck.seen(list.filter(p => newShown.has(p.id)).map(p => p.id));   /* 화면에 나온 NEW 는 본 것으로(도장은 탭을 떠날 때까지) */
    return `<div class="run"><span>${inRel ? "이어진 책장" : "장서 목록"}${ch.length ? " · " + esc(ch.join(" · ")) : ""}</span><span class="num">${inRel ? list.filter(p => rel.has(p.id)).length : list.length}장</span></div>
      ${inRel && !rel.size ? `<p class="empty">이어진 책장이 없어</p>` : ""}${list.length ? list.map(p => { const xk = G().deck.exclusiveOf(p.id), lock = !G().deck.usable(p.id), k = inDeck(p.id), lim = lock ? k : k + G().deck.room(p.id), full = k >= lim, el = G().deck.elsewhere(p.id);   /* 같은 책장은 사서 셋이 합쳐 가진 장수까지(2026-12-03) */
      return `<button type="button" class="pool-card r-${p.rarity || "N"}${k ? " in" : ""}${full ? " full" : ""}${lock ? " locked" : ""}${!inRel && picks.has(p.id) ? " picked" : ""}${G().deck.fit(p.id) ? " fit" : ""}" data-page="${p.id}" data-types="${(p.dice || []).map(d => d.type).join(",")}">
        <span class="top"><b>${esc(p.name)}</b>${newShown.has(p.id) ? `<span class="new-stamp">NEW</span>` : ""}<span class="cost num"><i class="lamp on"></i>${p.cost || 0}${p.emotion ? ` · 감정 ${p.emotion}` : ""}</span></span>
        <span class="rng">${rangesOf(p)}</span>${p.boundary ? `<span class="excl">경계 · 한 장</span>` : ""}${xk ? `<span class="excl">전용 · ${esc((D.KEY_BY && D.KEY_BY[xk] || {}).name || xk)}</span>` : ""}${p.fx || p.power || p.counter || p.entrust ? `<span class="fx">${fxHtml(p)}</span>` : ""}${inRel && rel.has(p.id) ? `<span class="rel">${relSeeds.length > 1 ? `<b class="num">${rel.get(p.id).n}장</b>` : ""}${esc(rel.get(p.id).why.slice(0, 2).join(" · "))}</span>` : ""}<span class="own num">${k}/${lim}${gotRank.has(p.id) ? `<em class="got">획득 ${gotRank.get(p.id)}번째</em>` : ""}${k ? "<em>덱에 꽂힘</em>" : ""}${el.length ? `<em class="el">${el.map(e => esc(e.name) + " " + e.n).join(" · ")}</em>` : ""}</span></button>`; }).join("") : `<p class="empty">조건에 맞는 책장이 없어</p>`}`; };
  pane.innerHTML = `<div class="deck-wrap"><div id="deck-pile"><div class="pile-head"><span id="deck-count" class="num${n < MIN ? " warn" : ""}">${n}/${MAX}</span><span class="tx">${n < MIN ? `${MIN}장 이상이어야 접대할 수 있어` : "덱"}</span></div>
    <div id="deck-slots" data-scroll="slots">${uniq.map((u, i) => { const p = D.PAGE_BY[u.id];
      return `<button type="button" class="slot-card r-${p.rarity || "N"}${G().deck.fit(u.id) ? " fit" : ""}" data-page="${u.id}" style="--w:${W[i % 6]}%;--x:${X[i % 6]}px"><span class="c num"><i class="lamp on"></i>${p.cost || 0}</span><span class="nm">${esc(p.name)}</span>${u.n > 1 ? `<span class="x num">×${u.n}</span>` : ""}</button>`; }).join("")}</div></div>
    <div class="deck-bar"><div class="drawers">${DRAWERS.map(([k, l]) => `<button type="button" class="drawer${openDrawer === k ? " open" : ""}" data-drawer="${k}" aria-expanded="${openDrawer === k}"><span class="lb">${l}</span><span class="hd"></span>${filt[k].size ? `<span class="n num">${filt[k].size}</span>` : ""}</button>`).join("")}<label class="find${filt.q ? " on" : ""}"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.8" cy="6.8" r="4.3"/><path d="m10.2 10.200 4 4"/></svg><input type="search" enterkeyhint="search" autocomplete="off" aria-label="책장 검색" value="${esc(filt.q)}"><button type="button" class="find-x" aria-label="검색어 지우기">×</button></label></div>
      <div class="sorts" role="group" aria-label="정렬">${SORTS.map(([k, l]) => `<button type="button" class="sort-tab${sortBy.key === k ? " on" : ""}" data-sort="${k}">${l}${sortBy.key === k ? `<span class="ar">${sortBy.dir > 0 ? "▲" : "▼"}</span>` : ""}</button>`).join("")}</div></div>
    <div class="deck-book"><div class="tray${openDrawer ? " on" : ""}${openDrawer && trayAnim ? " slide-in" : ""}">${openDrawer ? `<div class="tray-in">${opts[openDrawer].map(([v, l]) => `<button type="button" class="chip${filt[openDrawer].has(v) ? " on" : ""}" data-f="${openDrawer}" data-v="${v}">${openDrawer === "kw" ? statusIcon(kwId(v)) : ""}${l}</button>`).join("")}${filt[openDrawer].size ? `<button type="button" class="chip clear" data-f="${openDrawer}" data-v="">비우기</button>` : ""}</div>` : ""}</div>
      <div class="deck-well${picks.size ? " has-rel" : ""}"><div id="deck-pool" data-scroll="pool">${poolHtml(false)}</div>${picks.size ? `<div class="rel-box${relOpen ? " open" : ""}"><div class="rel-in"><div id="rel-pool" data-scroll="rel">${relOpen ? poolHtml(true) : ""}</div></div>
        <div class="rel-front"><div class="rel-chips" data-scroll="chips">${[...picks].map(id => `<button type="button" class="chip" data-rel="${id}">${esc(D.PAGE_BY[id].name)}<i class="x">×</i></button>`).join("")}</div><button type="button" class="rel-clear">비우기</button><button type="button" class="rel-pull" aria-label="관련 책장 서랍" aria-expanded="${relOpen}"><i></i></button></div></div>` : ""}</div></div></div>`;
  const now = () => relOpen ? "#rel-pool" : "#deck-pool";
  const redraw = () => keepScroll(pane, () => paneDeck(pane, ctx));
  pane.querySelector(".deck-well").addEventListener("click", e => { const c = e.target.closest(".pool-card"); if (!c) return; const id = c.dataset.page, slotOf = () => pane.querySelector(`#deck-slots .slot-card[data-page="${id}"]`), n0 = inDeck(id), f = pickUp(c), g = pickUp(slotOf());
    const r = G().deck.toggle(id); if (r.ok) sfx.tap(); redraw(); if (!r.ok) return;
    const n1 = G().deck.active().pageIds.filter(x => x === id).length;   /* 늘었으면 책등이 되어 더미로, 줄었으면 책등이 카드로 되돌아감 */
    if (n1 > n0) { const s = slotOf(); if (s) s.scrollIntoView({ block: "nearest" }); putDown(f, s, { own: true }); } else if (n1 < n0) putDown(g, pane.querySelector(`${now()} .pool-card[data-page="${id}"]`), { quiet: true }); });
  /* 꾹 누르면 작은 서랍에 쌓임, 다시 꾹 누르면 빠짐. 보던 목록은 내용도 자리도 그대로. 짧게 누르기는 덱에 넣고 빼기 */
  const well = pane.querySelector(".deck-well"), box = pane.querySelector(".rel-box");
  const unpick = id => { picks.delete(id); relSeeds = relSeeds.filter(x => x !== id); if (relOpen && !relSeeds.length) setRel(false); };
  const relate = c => { const id = c.dataset.page, f = pickUp(c), first = !picks.size, top = pane.querySelector("#deck-pool").scrollTop; sfx.tap(); if (picks.has(id)) { unpick(id); redraw(); return; }
    picks.add(id); redraw(); if (first) pane.querySelector("#deck-pool").scrollTop = top + pane.querySelector(".rel-front").offsetHeight;   /* 서랍이 처음 생긴 만큼 밀리지 않게 */
    const chip = pane.querySelector(`.rel-chips .chip[data-rel="${id}"]`); chip.scrollIntoView({ block: "nearest", inline: "nearest" }); putDown(f, chip); };
  bindHold(pane.querySelector("#deck-pool"), ".pool-card", relate); if (box) bindHold(box.querySelector("#rel-pool"), ".pool-card", relate);
  bindHold(pane.querySelector("#deck-slots"), ".slot-card", c => { sw = null; c.style.transform = c.style.opacity = ""; relate(c); });
  /* 서랍 당기기: 아래로 = 열림, 위로 = 닫힘. 손잡이·빈 곳을 누르기만 해도 된다 */
  if (box) { const front = box.querySelector(".rel-front"), inn = box.querySelector(".rel-in"); let d = null, dragged = false, busy = false;
    const full = () => well.clientHeight - front.offsetHeight, fill = () => { if (relOpen || inn.dataset.on) return; inn.dataset.on = 1; relSeeds = [...picks]; rel.clear(); G().battle.pageRelated(relSeeds, owned).forEach((x, i) => rel.set(x.id, { ...x, i })); box.querySelector("#rel-pool").innerHTML = poolHtml(true); };
    const size = h => { box.classList.add("move"); inn.style.height = h + "px"; box.style.setProperty("--full", full() + "px"); };
    const settle = open => { busy = true; if (open) fill(); if (open !== relOpen) sfx.drawer(); size(inn.offsetHeight); void inn.offsetHeight; box.classList.add("ease"); inn.style.height = (open ? full() : 0) + "px";
      setTimeout(() => { if (!box.isConnected) return; if (open !== relOpen) setRel(open); redraw(); }, 250); };
    front.addEventListener("pointerdown", e => { dragged = false; if (!busy && !e.button) d = { y: e.clientY, x: e.clientX, h: relOpen ? full() : 0, pid: e.pointerId, on: false, t: e.timeStamp, v: 0, ly: e.clientY };  if (d && !e.target.closest(".chip, .rel-clear")) try { front.setPointerCapture(e.pointerId); } catch (_) {} });
    front.addEventListener("pointermove", e => { if (!d || e.pointerId !== d.pid) return; const dy = e.clientY - d.y, dx = e.clientX - d.x;
      if (!d.on) { if (Math.hypot(dx, dy) < 7) return; if (Math.abs(dx) > Math.abs(dy)) { d = null; return; } d.on = dragged = true; fill(); try { front.setPointerCapture(e.pointerId); } catch (_) {} }
      d.v = (e.clientY - d.ly) / Math.max(1, e.timeStamp - d.t); d.ly = e.clientY; d.t = e.timeStamp; size(Math.max(0, Math.min(full(), d.h + dy))); });
    const end = e => { if (!d || e.pointerId !== d.pid) return; const x = d; d = null; if (!x.on) return; const k = inn.offsetHeight / full(); settle(Math.abs(x.v) > .35 ? x.v > 0 : relOpen ? k > .75 : k > .25); };
    front.addEventListener("pointerup", end); front.addEventListener("pointercancel", end);
    front.addEventListener("click", e => { if (dragged) { dragged = false; return; } if (busy) return; const c = e.target.closest(".chip");
      if (c) { sfx.tap(); unpick(c.dataset.rel); redraw(); } else if (e.target.closest(".rel-clear")) { sfx.tap(); picks.clear(); relSeeds = []; if (relOpen) setRel(false); redraw(); } else settle(!relOpen); }); }
  /* 덱 더미(2026-12-12 큐 양): 짧게 누르면 장서 목록의 그 책장으로 이동, 오른쪽으로 짧게 밀면 덱에서 빼기 */
  const slots = pane.querySelector("#deck-slots"); let sw = null;
  const jumpTo = id => { if (relOpen) { setRel(false); redraw(); } let c = pane.querySelector(`#deck-pool .pool-card[data-page="${id}"]`);
    if (!c) { clearF(filt); openDrawer = null; redraw(); c = pane.querySelector(`#deck-pool .pool-card[data-page="${id}"]`); }
    if (!c) return; const pool = pane.querySelector("#deck-pool");
    pool.scrollTo({ top: pool.scrollTop + c.getBoundingClientRect().top - pool.getBoundingClientRect().top - 8, behavior: "smooth" });   /* offsetTop 은 위치 잡힌 조상에 따라 어긋나서 화면 좌표로 */
    c.classList.remove("flash"); void c.offsetWidth; c.classList.add("flash"); };
  slots.addEventListener("pointerdown", e => { const c = e.target.closest(".slot-card"); if (!c) return; sw = { c, id: c.dataset.page, x: e.clientX, y: e.clientY, dx: 0, pid: e.pointerId, h: null }; });
  slots.addEventListener("pointermove", e => { if (!sw || e.pointerId !== sw.pid) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
    if (!sw.h && Math.hypot(dx, dy) > 8) { sw.h = Math.abs(dx) > Math.abs(dy) ? "x" : "y"; if (sw.h === "x") { try { slots.setPointerCapture(e.pointerId); } catch (_) {} } }
    if (sw.h === "x") { sw.dx = Math.max(0, dx); sw.c.style.transform = `translateX(${sw.dx}px)`; sw.c.style.opacity = String(Math.max(.35, 1 - sw.dx / 140)); } });
  const swEnd = (e, cancel) => { if (!sw || e.pointerId !== sw.pid) return; const s0 = sw; sw = null;
    if (s0.h === "x" && !cancel && s0.dx > 44) { G().deck.toggle(s0.id, { slot: true }); sfx.tap(); redraw(); return; }
    s0.c.style.transform = ""; s0.c.style.opacity = "";
    if (!s0.h && !cancel) { sfx.tap(); jumpTo(s0.id); } };
  slots.addEventListener("pointerup", e => swEnd(e, false)); slots.addEventListener("pointercancel", e => swEnd(e, true));
  trayAnim = false;
  /* 검색: 치는 동안 목록만 바꾼다(칸을 다시 그리면 한글 조합이 끊긴다) */
  const find = pane.querySelector(".find"), fi = find.querySelector("input"), search = () => { if (filt.q === fi.value) return; filt.q = fi.value; find.classList.toggle("on", !!filt.q); const pool = pane.querySelector(now()); pool.innerHTML = poolHtml(relOpen); pool.scrollTop = 0; };
  fi.addEventListener("input", search); fi.addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) fi.blur(); });
  find.querySelector(".find-x").addEventListener("click", e => { e.preventDefault(); fi.value = ""; search(); sfx.tap(); });
  /* 필터 탭: 처음 열 때는 아래 칸이 미끄러져 내려오고, 다른 탭으로 바꾸면 내용만 바뀌고, 같은 탭을 다시 누르면 미끄러져 닫힌다 */
  pane.querySelector(".drawers").addEventListener("click", e => { const b = e.target.closest(".drawer"); if (!b) return; sfx.tap();
    if (openDrawer === b.dataset.drawer) { openDrawer = null; const t = pane.querySelector(".tray"); b.classList.remove("open"); b.setAttribute("aria-expanded", "false");
      t.style.maxHeight = t.scrollHeight + "px"; void t.offsetHeight; t.classList.remove("on", "slide-in"); t.style.maxHeight = "0px";
      setTimeout(() => { if (!openDrawer && t.isConnected) redraw(); }, 210); return; }
    trayAnim = !openDrawer; openDrawer = b.dataset.drawer; redraw(); });
  pane.querySelector(".sorts").addEventListener("click", e => { const b = e.target.closest(".sort-tab"); if (!b) return; const k = b.dataset.sort;
    sortBy = sortBy.key === k ? { key: k, dir: -sortBy.dir } : { key: k, dir: k === "got" ? -1 : 1 }; sfx.tap(); keepScroll(pane, () => paneDeck(pane, ctx)); pane.querySelector(now()).scrollTop = 0; });
  pane.querySelector(".tray").addEventListener("click", e => { const c = e.target.closest(".chip"); if (!c) return; const f = filt[c.dataset.f];
    if (!c.dataset.v) f.clear(); else if (f.has(c.dataset.v)) f.delete(c.dataset.v); else f.add(c.dataset.v); sfx.tap(); redraw(); });
}

/* ---------- 사서 ---------- */
function paneLibs(pane, ctx) {
  const D = G().data, L = G().libs, s = G().save, list = L.list(), cur = ctx.libId(), key = L.keyOf(cur);
  /* 장서복 능력치(2026-12-09): 체력·흐트러짐·속도·속도 주사위 — 숫자만 */
  const keyStatLine = id => { const K = L.keyStats && L.keyStats(id); return K ? `<i class="kstat num peek">체력 ${K.hp} · 흐트러짐 ${K.st} · 속도 ${K.speed[0]}~${K.speed[1]}${K.dice !== 2 ? ` ×${K.dice}` : ""}</i>` : ""; };
  const next = L.nextAt(), have = (s.unlockedKeyIds || []).length, party = s.party || [];
  pane.innerHTML = `<div class="libs-wrap">
    <div class="lib-row">${list.map(l => `<button type="button" class="lib-card${l.id === cur ? " sel" : ""}" data-lib="${l.id}"><b>${esc(l.name)}</b><span${party.includes(l.id) ? ` class="in"` : ""}>${party.includes(l.id) ? "접대 명단" : "쉬는 중"}</span></button>`).join("")}
      ${next != null ? `<div class="lib-card locked"><b>다음 사서</b><span class="num">장서복 ${have}/${next}</span></div>` : ""}</div>
    <div class="lib-actions"><label class="lib-name"><span>이름</span><input id="lib-name" type="text" maxlength="12" enterkeyhint="done" autocomplete="off" value="${esc((list.find(l => l.id === cur) || {}).name || "")}"></label><button type="button" id="btn-party" aria-pressed="${party.includes(cur)}">${party.includes(cur) ? "접대 명단에서 빼기" : "접대에 데려가기"}</button><span class="note" id="party-note"></span></div>
    <div class="key-list" data-scroll="keys">${D.KEY_PAGES.map(k => { const own = (s.unlockedKeyIds || []).includes(k.id), on = key && key.id === k.id;
      return `<button type="button" class="key-card has-peek r-${k.rarity || "N"}${on ? " on" : ""}${own ? "" : " locked"}" data-key="${k.id}"${own ? "" : " disabled"}>${on ? `<em class="badge">착용</em>` : ""}<b>${esc(own ? k.name : "???")}</b><span>${esc(own ? k.text : "미획득")}</span>${own ? keyStatLine(k.id) : ""}</button>`; }).join("")}</div></div>`;
  const redraw = () => keepScroll(pane, () => paneLibs(pane, ctx));
  pane.querySelector(".lib-row").addEventListener("click", e => { const c = e.target.closest(".lib-card[data-lib]"); if (!c) return; if (L.pick(c.dataset.lib)) { sfx.tap(); if (ctx.stage.showLibrarian) ctx.stage.showLibrarian(c.dataset.lib).catch(() => {}); } redraw(); });
  const nameIn = pane.querySelector("#lib-name");   /* 이름은 그 자리에서 바로 바꿈(엔터·다른 곳 누르면 저장, 팝업 없음) */
  nameIn.addEventListener("keydown", e => { if (e.key === "Enter") nameIn.blur(); });
  nameIn.addEventListener("change", () => { const r = L.rename(cur, nameIn.value); if (r && r.ok) { sfx.tap(); redraw(); } });
  pane.querySelector("#btn-party").addEventListener("click", () => { const r = L.toggleParty(); if (r && r.ok === false) { pane.querySelector("#party-note").textContent = "사서가 한 명은 나가야 해"; return; } sfx.tap(); redraw(); });
  pane.querySelector(".key-list").addEventListener("click", e => { const c = e.target.closest(".key-card"); if (!c || c.disabled) return;
    const kid = c.dataset.key, put = L.equipKey(kid); if (put) { sfx.tap(); if (ctx.stage.changeOutfit) ctx.stage.changeOutfit(cur).catch(() => {}); } redraw(); const k1 = put && pane.querySelector(`.key-card[data-key="${kid}"]`); if (k1) land(k1); });
}

/* ---------- 각인(2026-12-24): 접대에 가져갈 책 6권. 위 = 꽂은 책, 아래 = 정화한 손님의 책. 탭하면 꽂고 빼기 ---------- */
function paneImprint(pane, ctx) {
  const D = G().data, I = G().imprint, L = I.list(), by = Object.fromEntries(L.map(c => [c.id, c])), on = I.slots();
  const cover = (c, w, h) => coverWrap(`<img src="${esc(D.bookCoverSrc(D.GUEST_BY[c.id]))}" alt="" width="${w}" height="${h}">`, { stars: c.good.star });
  const tx = (c, cls) => `<span class="${cls}">${c.text.map(t => `<span>${esc(t)}</span>`).join("")}${c.bad.map(t => `<span class="bad">${esc(t)}</span>`).join("")}</span>`;
  pane.innerHTML = `<div class="im-wrap"><div class="im-shelf">${Array.from({ length: I.max }, (_, i) => { const c = by[on[i]]; return c ? `<button type="button" class="im-slot on" data-im="${c.id}" aria-label="${esc(c.good.name)} 빼기">${cover(c, 40, 51)}<b>${esc(c.good.name)}</b></button>` : `<span class="im-slot"></span>`; }).join("")}</div>
    <div class="im-list" data-scroll="im">${[...L].sort((a, b) => b.open - a.open).map(c => c.open ? `<button type="button" class="im-item${c.on ? " on" : ""}" data-im="${c.id}">${cover(c, 40, 51)}<span class="hd"><b>${esc(c.good.name)}</b><small>${esc(c.good.concept)}</small></span>${tx(c.good, "g")}${tx(c.stain, "s")}</button>` : `<div class="im-item unk">???</div>`).join("")}</div></div>`;
  pane.querySelector(".im-wrap").addEventListener("click", e => { const b = e.target.closest("[data-im]"); if (!b) return; const id = b.dataset.im, pic = sel => pane.querySelector(`${sel}[data-im="${id}"] .cover-w`), f = [pickUp(pic(".im-slot")), pickUp(pic(".im-item"))], r = I.toggle(id);
    if (!r.ok) { const s = pane.querySelector(".im-shelf"); s.classList.remove("full"); void s.offsetWidth; s.classList.add("full"); return; }
    sfx.tap(); keepScroll(pane, () => paneImprint(pane, ctx));
    if (f[0]) putDown(f[0], pic(".im-item"), { quiet: true }); else putDown(f[1], pic(".im-slot")); });
}

/* ---------- 기프트 ---------- */
function giftLine(g, libId) { const GF = SG().gifts; return g.eff ? GF.giftEffText(g, GF.giftVivid(G().save, g.guestId, libId)) : perkText(g); }
/* 왼쪽 합계: 수치 합 + 착용한 조건부 효과 줄(2026-12-12). 둘 다 없으면 예전 "아직 …" */
function giftTotalText(id, worn) { const t = G().libs.giftTotals(id), num = Object.entries(t).some(([k, v]) => k !== "sets" && v) ? G().libs.bonusLabel(t) : "";
  const eff = worn.filter(g => g.eff).map(g => giftLine(g, id)); return [num, ...eff].filter(Boolean).join(" · ") || G().libs.bonusLabel(t); }
function perkText(g) { const u = (SG().gifts.EGO_GIFT_RULES.unit) || {}, t = {}; for (const [k, n] of Object.entries(g.perk || {})) t[k] = (u[k] || 1) * n; return G().libs.bonusLabel(t); }
function paneGifts(pane, ctx) {
  const D = G().data, id = ctx.libId(), GF = SG().gifts, owned = GF.egoOwned(G().save, id), eq = GF.egoEquip(G().save, id);
  const slots = GF.EGO_GIFT_RULES.slots, byId = Object.fromEntries(D.EGO_GIFTS.map(g => [g.id, g]));
  const eqIds = Object.values(eq).filter(Boolean), guestsOn = [...new Set(eqIds.map(x => byId[x] && byId[x].guestId))].filter(Boolean);
  const sets = guestsOn.map(gid => { const all = D.EGO_GIFTS.filter(g => g.guestId === gid), k = all.filter(g => eqIds.includes(g.id)).length;
    return `<li class="${k === all.length ? "on" : ""}"><b>「${esc(D.GUEST_BY[gid].concept)}」 세트</b> <span class="num">${k}/${all.length}</span></li>`; }).join("");
  const lib = G().libs.list().find(l => l.id === id) || { name: "" };
  pane.innerHTML = `<div class="gifts-wrap">
    <div class="gift-side"><p class="who">${esc(lib.name)}의 기프트</p><div class="slots">${slots.map(sl => { const g = byId[eq[sl]];
      return `<div class="slot${g ? " on" : ""}" data-slot="${sl}">${slotIcon(sl)}<span class="sl">${sl}</span><b>${g ? esc(g.name) : "비어 있음"}</b></div>`; }).join("")}</div>
      <p class="total">${esc(giftTotalText(id, eqIds.map(x => byId[x]).filter(Boolean)))}</p>${sets ? `<ul class="sets">${sets}</ul>` : ""}</div>
    <div class="gift-list" data-scroll="gifts">${owned.length ? owned.map(gid => { const g = byId[gid]; if (!g) return ""; const on = eq[g.slot] === g.id;
      const vivid = !!g.eff && GF.giftVivid(G().save, g.guestId, id);
      return `<button type="button" class="gift-card has-peek${on ? " on" : ""}${vivid ? " vivid" : ""}" data-gift="${g.id}">${on ? `<em class="badge">착용</em>` : ""}${slotIcon(g.slot)}<span class="sl">${g.slot}</span><b>${esc(g.name)}</b><span class="perk">${esc(giftLine(g, id))}</span><span class="tx peek">${esc(g.text || "")}</span></button>`; }).join("")
      : `<p class="empty">아직 기프트가 없어. 접대에서 이기면 가끔 떨어져.</p>`}</div></div>`;
  pane.querySelector(".gift-list").addEventListener("click", e => { const c = e.target.closest(".gift-card"); if (!c) return;
    const gid = c.dataset.gift, sl = (byId[gid] || {}).slot, was = eq[sl] === gid, slot = () => pane.querySelector(`.gift-side .slot[data-slot="${sl}"] .sl-ic`), card = () => pane.querySelector(`.gift-card[data-gift="${gid}"] .sl-ic`), f = pickUp(was ? slot() : card());
    const r = G().libs.equipGift(c.dataset.gift); if (r.ok) { sfx.tap(); if (ctx.stage.cheer) ctx.stage.cheer(); } keepScroll(pane, () => paneGifts(pane, ctx));
    if (r.ok) putDown(f, was ? card() : slot(), { quiet: was }); });
}
