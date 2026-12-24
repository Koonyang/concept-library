/* 전투 화면(DOM, 무대 위). 규칙은 Game.battle, 그림은 stage.
   mountBattle(root, stage, guestId, {onEnd}) → {unmount()}
   막 진행: 문제 → 답 → 배정(내 주사위 → 책장 → 그 주사위를 상대 주사위·몸으로 끌어다 놓기) → [개막] → 교환마다 stage.play → 다음 막 | 끝(settle → onEnd(result))
   합이 맞물린 주사위 짝은 머리에서 떨어져 가운데 바닥 더미로(아군 왼쪽·적 오른쪽, 먼저 발동하는 짝이 아래). 일방 공격은 머리 위에 남아 화살표로.
   [전황] 수정구슬(배치 중에만)을 누르고 있으면 일방 공격까지 모두 더미로 떨어져 진행 순서를 미리 본다. 개막하면 전부 더미로, 교환마다 한 줄씩 빠짐.
   대상이 있는 내 주사위 탭 = 대상만 해제, 대상 없이 책장만 끼운 주사위 탭 = 책장 해제. 책장을 끼우고 대상이 없는 주사위가 있으면 [개막] 안 됨. 책장 없는 주사위는 개막하면 사라짐
   연출 중: 화면 탭 = 남은 교환 빨리 감기, 450ms 이상 누르기 = 막 끝까지 건너뛰기 */
import { sfx } from "./sfx.js";
const HEAVY_HIT = 0.25;   /* 한 방이 최대 체력의 이만큼이면 묵직한 소리를 겹친다(js/stage/stage.js HEAVY_HIT 와 같게) */
import { RAR } from "./pageinfo.js";
import { statusIcon } from "./status-icons.js";
import { playLore, loreOn, LORE_LABEL, coverWrap } from "./lore.js";
import { burnPick, pickUp, putDown, PICK_MS } from "./motion.js";

const HOLD_MS = 450;
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const TYPE_KO = { slash: "참격", pierce: "관통", blunt: "타격", guard: "방어", evade: "회피" };
/* 손패 주사위 종류 픽토그램(2026-12-12 큐 양: 글자 대신 숫자 옆 그림) — 색은 .t-종류 의 currentColor */
const TYPE_ICON = {
  참격: '<path d="M13.5 2.5 6 10M4.2 8.2l3.6 3.6M5.6 10.4 2.5 13.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  관통: '<path d="M2.5 13.5 13 3M7.5 2.5H13.5V8.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
  타격: '<path d="M2.8 13.2 8.6 7.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M7.2 2.6l6.2 6.2-2.6 2.6-6.2-6.2z" fill="currentColor"/>',
  방어: '<path d="M8 1.8 13.4 3.8V8c0 3.2-2.6 5.3-5.4 6.3C5.2 13.3 2.6 11.2 2.6 8V3.8z" fill="currentColor"/>',
  회피: '<path d="M2 4.5h7.5M4 8h9.5M2 11.5h6.5M11 5.5 13.5 8 11 10.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
};
const typeIcon = ko => `<svg class="ti" viewBox="0 0 16 16" role="img" aria-label="${ko}"><title>${ko}</title>${TYPE_ICON[ko] || ""}</svg>`;

export async function mountBattle(root, stage, guestId, { onEnd, onReady } = {}) {
  const G = window.Game, B = () => G.battle.state;
  const res = G.battle.begin(guestId);
  if (!res.ok) { root.innerHTML = `<div id="status"><span class="msg bad">${esc(res.why)}</span></div>`; return { unmount() { root.innerHTML = ""; }, error: res.why }; }
  const guest = G.data.GUEST_BY[guestId], floor = G.data.floorStage(guest.floorId);
  root.dataset.screen = "battle"; root.style.setProperty("--accent", floor.accent);
  root.innerHTML = `
    <div id="hud-scrim" aria-hidden="true"></div>
    <div id="hud-bars"><div class="side ally"></div><div class="side enemy"></div></div>
    <svg id="target-arrows" aria-hidden="true"></svg>
    <div id="dice-layer"></div>
    <div id="dice-stack" aria-label="이번 막 합 순서"></div>
    <div id="status"><span class="scene num"></span><span class="sub"><span class="ims"></span><span class="place"></span><span class="combo num" hidden></span><span class="msg"></span></span></div>
    <div id="learn" role="note"></div>
    <div id="enemy-info" role="note" aria-live="polite"></div>
    <div id="card-detail" role="note" aria-live="polite"></div>
    <div id="clash-panel" aria-live="polite"></div>
    <div id="clash-edge" aria-hidden="true"><i class="l"></i><i class="r"></i></div>
    <div id="question" aria-live="polite"></div>
    <div id="imprint" role="group" aria-label="각인 고르기"></div>
    <div id="hand" hidden><div class="info"></div><div class="cards"></div></div>
    <button id="btn-open" type="button" hidden>개막</button>
    <button id="btn-orb" type="button" hidden aria-label="전황 보기(누르고 있기)" title="누르고 있으면 이번 막 진행 순서"><i></i><span>전황</span></button>
    <div id="skip-layer"></div>`;
  const $ = s => root.querySelector(s);
  const el = { bars: $("#hud-bars"), arrows: $("#target-arrows"), dice: $("#dice-layer"), stack: $("#dice-stack"), orb: $("#btn-orb"), status: $("#status"), learn: $("#learn"), info: $("#enemy-info"), clash: $("#clash-panel"), edge: $("#clash-edge"), q: $("#question"), im: $("#imprint"), hand: $("#hand"), open: $("#btn-open"), skip: $("#skip-layer") };
  const rootAC = new AbortController();   /* root 는 화면끼리 같이 쓰므로 떠날 때 이 전투의 root 리스너를 뗀다 */
  let sel = null, selCard = null, busy = false, alive = true, raf = 0, barSnap = null, msgT = 0;

  await stage.setUnits(B().units, guest);
  if (onReady) onReady();   /* 무대가 섰다: 입장 연출이 걷혀도 됨(app.js) */
  /* 손님 이야기: 이 회차의 발현을 처음 만날 때 한 번(1차는 탈출·도서관 상황부터) */
  const intro = loreOn() && G.lore ? G.lore.intro(guestId) : null;
  if (intro && intro.paras.length) await playLore(root, intro.paras, { eyebrow: intro.act === 1 ? guest.concept : LORE_LABEL.rise(intro.act), cover: G.data.bookCoverSrc(guest) });

  /* ---------- 그리기 ---------- */
  const units = side => B().units.filter(u => !side || u.side === side);
  /* 기믹(2026-11-23): 책장 효과를 카드 한 줄로("적중 [핏방울]3", "반격", "감정2 +3", HTML). 상태는 이름 대신 아이콘(status-icons.js). 자세한 글은 책장을 놓을 때 안내줄에 */
  const ST = () => (G.battle.statusInfo || {});
  const kw = id => { const n = (ST()[id] || {}).name || id; return statusIcon(id, n) || esc(n); };
  function fxTag(P) {
    if (!P) return ""; const t = [];
    if (P.boundary) t.push("경계");
    if ((P.dice || []).some(d => d.boom)) t.push("폭주");
    if (P.counter) t.push("반격"); if (P.copyOf) t.push("사본"); if (P.entrust) t.push("맡김 ½");
    if (P.power) { const w = P.power; t.push(w.when === "emotion" ? `감정${w.n} +${w.add}` : w.when === "lastFoe" ? `혼자면 +${w.add}` : w.when === "foeBleed" ? `출혈이면 +${w.add}` : `+${w.add}`); }
    for (const f of P.fx || []) { const on = { use: "", hit: "적중 ", win: "합승 ", lose: "합패 " }[f.on] || "";
      if (f.give) t.push(`${on}${kw(f.give)}${f.n || 1}${f.to === "self" ? "(나)" : ""}`); if (f.light) t.push(`${on}빛+${f.light}`); if (f.nextLight) t.push(`${on}다음 막 빛${f.nextLight > 0 ? "+" : "−"}${Math.abs(f.nextLight)}`); if (f.draw) t.push(`${on}책장+${f.draw}`); if (f.relay) t.push(`${on}합동 연타`); if (f.lend) t.push("사본 빌려줌"); }
    return t.join(" · ");
  }
  const PLACE_NAME = { garden: "핏빛 정원", chance: "확률의 방" };
  /* 상태 칩: 이름 대신 아이콘 + 수(2026-12-24), 누르면 이름·효과 쪽지. 켜진 것은 진하게, 다음 막에 켜질 것(pending)은 흐리게 */
  /* 적 기믹 칩(2026-12-16 큐 양: 기믹이 있는지도 모르겠다): 금박 테 칩, 상태마다 모양이 다름(on 진하게 +N · wait 숨 쉬듯 · off 줄 그음 · idle 흐리게). 누르면 쪽지: 조건·효과·정답이면·지금(2026-12-24) */
  const gmOf = uid => (G.battle.gimmicks ? G.battle.gimmicks(uid) : []);
  const gmAdd = uid => gmOf(uid).reduce((t, x) => t + (x.state === "on" ? x.add || 0 : 0), 0);
  const GM_ST = { on: "발동 중", wait: "답 기다림", off: "풀림", idle: "조건 안 맞음" };
  const gmNote = x => `<template class="peek-rich"><div class="gm-note"><p class="hd"><b>${esc(x.name)}</b><span class="s-${x.state}">${GM_ST[x.state] || ""}</span></p><dl>${(x.rows || []).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></div></template>`;
  const gmChips = uid => gmOf(uid).map(x => `<i class="gm gm-${x.state}" data-gm="${x.id}" data-peek="${esc(x.name + " · " + x.text)}" data-peek-tap>${gmNote(x)}${esc(x.name)}${x.state === "on" && x.add ? `<b class="num">+${x.add}</b>` : ""}</i>`).join("");
  const statusChips = uid => { const L = [...(G.battle.marks ? G.battle.marks(uid) : []), ...(G.battle.status ? G.battle.status(uid) : [])], gm = gmChips(uid); if (!L.length && !gm) return "";
    return `<span class="sts">${gm}${L.map(x => `<i class="st-${x.id}${x.bad ? " bad" : ""}${x.pending ? " next" : ""}" data-peek="${esc(`${x.pending ? "다음 막 · " : ""}${x.name} ${x.stacks}\n${x.text || ""}${/[+−]$/.test(x.text || "") ? x.stacks : ""}`)}" data-peek-tap>${statusIcon(x.id, esc(x.name)) || esc(x.name)}<b class="num">${x.stacks}</b></i>`).join("")}</span>`; };
  /* 분신·소환된 적은 부모 줄 안에 작게(부모가 쓰러져도 남는 적은 제 줄로) */
  const kidsOf = u => units("enemy").filter(x => x.parentId === u.id && x.hp > 0);
  const isKid = u => !!u.parentId && (B().units.find(x => x.id === u.parentId) || {}).hp > 0;
  const standOrder = side => units(side).filter(u => !u.parentId || (!isKid(u) && u.hp > 0)).sort((a, b) => (b.leader ? 1 : 0) - (a.leader ? 1 : 0));
  /* 위쪽 체력 띠는 무대에 선 순서대로 왼쪽 → 오른쪽(2026-12-23): 칸 바로 아래쪽에 그 캐릭터가 서 있다. 번호는 그대로 */
  const homeX = u => { const f = stage.figures && stage.figures.get(u.id); return f && f.home ? f.home.x : 0; };
  const noOf = u => { const P = isKid(u) ? units().find(x => x.id === u.parentId) : u; return standOrder(u.side).findIndex(x => x.id === P.id) + 1; };
  const liveAllies = () => units("ally").filter(u => u.hp > 0);
  function setMsg(text, cls, ms) { const m = el.status.querySelector(".msg"); m.textContent = text || ""; m.className = "msg " + (cls || ""); clearTimeout(msgT); if (ms) msgT = setTimeout(() => setMsg(""), ms); }
  function renderStatus() { const pl = G.battle.place ? G.battle.place() : null; el.status.querySelector(".scene").textContent = `${B().scene}막`; el.status.querySelector(".place").textContent = [B().night ? "밤" : "", pl && pl.open ? PLACE_NAME[pl.kind] || pl.kind : ""].filter(Boolean).join(" · ");
    /* 연속 정답 콤보: 2부터 보이고, 주사위가 커지는 3부터 강조 */
    const c = G.battle.combo ? G.battle.combo() : 0, ce = el.status.querySelector(".combo"); ce.hidden = c < 2; ce.classList.toggle("hot", c >= 3); ce.textContent = c >= 3 ? `연속 ${c} · 주사위 +1` : `연속 ${c}`; }

  /* ---------- 각인(2026-12-24, js/core/imprint.js): 감정이 차면 문제 자리에 책이 펼쳐진다. 한 권을 탭하면 바로 문제로. 고른 책은 막 아래 작은 표지로 남고 누르면 효과 쪽지 ---------- */
  const imTx = c => `${c.text.map(t => `<p>${esc(t)}</p>`).join("")}${c.bad.map(t => `<p class="bad">${esc(t)}</p>`).join("")}`;
  const imCover = c => esc(new URL("../../" + G.data.bookCoverSrc(G.data.GUEST_BY[c.id]), import.meta.url).href);
  let imKey = "", imT = 0;
  function renderImprint() {
    const I = G.battle.imprint ? G.battle.imprint() : { offer: null, taken: [] }, ims = el.status.querySelector(".ims"), key = I.taken.map(c => c.id).join();
    if (ims.dataset.k !== key) { ims.dataset.k = key; ims.innerHTML = I.taken.map(c => `<i class="${c.side}" data-im="${c.id}" data-peek="${esc(c.name)}" data-peek-tap><template class="peek-rich"><div class="im-note ${c.side}"><b>${esc(c.name)}</b>${imTx(c)}</div></template><img src="${imCover(c)}" alt="${esc(c.concept)}"></i>`).join(""); }
    const on = B().phase === "imprint" && !busy && !!I.offer, k = on ? B().scene + I.offer.map(c => c.id).join() : ""; if (k === imKey) return; imKey = k;
    el.im.classList.toggle("on", on); if (!on) { el.im.innerHTML = ""; return; }
    el.im.innerHTML = I.offer.map((c, i) => `<button type="button" class="im-card ${c.side}" data-i="${i}" style="--d:${i * 60}ms">${coverWrap(`<img src="${imCover(c)}" alt="" width="44" height="56">`, { stars: c.star })}<span class="hd"><b>${esc(c.name)}</b><small>${esc(c.concept)}</small></span><span class="tx">${imTx(c)}</span></button>`).join("");
    sfx.book();
  }
  /* 각인이 켜지면: 머리 위 글자 + 막 아래 그 표지가 반짝 */
  const imWord = f => ({ heal: `+${f.n}`, calm: `흐트러짐 +${f.n}`, hurt: `-${f.n}`, jolt: `흐트러짐 -${f.n}`, light: `빛 +${f.n}`, draw: `책장 +${f.n}` })[f.kind];
  const imFlash = id => { const n = el.status.querySelector(`.ims [data-im="${id}"]`); if (!n) return; n.classList.remove("fire"); void n.offsetWidth; n.classList.add("fire"); };
  function imShow() {
    const L = G.battle.imEvents ? G.battle.imEvents() : []; for (const id of new Set(L.map(f => f.im))) imFlash(id);
    const at = {}; for (const f of L) { const n = at[f.unit] = (at[f.unit] || 0) + 1, bad = f.kind === "hurt" || f.kind === "jolt" || (ST()[f.status] || {}).bad;
      setTimeout(() => alive && floatNum(f.unit, imWord(f) || `${(ST()[f.status] || {}).name || ""} ${f.n}`, "fx" + (bad ? " bad" : ""), f.status), 160 * (n - 1)); }
  }
  el.im.addEventListener("click", e => {
    const b = e.target.closest(".im-card"); if (!b || imT) return; if (!G.battle.pickImprint(+b.dataset.i)) return;
    sfx.book(); sfx.burn(0.4); b.classList.add("sel"); glintGifts(liveAllies().map(u => u.id)); burnPick([...el.im.querySelectorAll(".im-card")], b);
    /* 고른 책장은 가운데서 빛나고 나머지는 타서 흩어진 뒤, 빛이 막 아래 각인 표시로 빨려 든다(2026-12-24) */
    imT = setTimeout(() => { imT = 0; if (!alive) return; const f = pickUp(b); render(); putDown(f, el.status.querySelector(".ims [data-im]:last-child")); imShow(); }, PICK_MS);
  });

  function renderBars(snap) {
    for (const side of ["ally", "enemy"]) {
      const box = el.bars.querySelector(".side." + side);
      /* 무대에 선 순서(우두머리 먼저, stage.setUnits 와 같은 정렬). 번호는 발밑 고리 앞 바닥의 숫자와 같다 */
      box.innerHTML = standOrder(side).map((u, i) => ({ u, i })).sort((a, b) => homeX(a.u) - homeX(b.u)).map(({ u, i }) => { const s = snap && snap[u.id] || u, hp = Math.max(0, s.hp), st = Math.max(0, s.stagger);
        const hot = sel && sel.unit === u.id ? " hot" : "";
        return `<div class="unit-bar ${side}${hp <= 0 ? " dead" : ""}${s.staggered ? " stag" : ""}${hot}" data-unit="${u.id}" role="button" aria-label="${esc(u.name)} 위치 보기">
          <span class="nm${u.name.length > 9 ? " lg" : ""}" title="${esc(u.name)}"><b class="no num${u.leader ? " ld" : ""}">${i + 1}</b><span>${esc(u.name)}</span></span>
          <span class="bars"><span class="hp"><i style="transform:scaleX(${(hp / u.maxHp).toFixed(3)})"></i><b class="v num">${hp}<small>/${u.maxHp}</small></b></span><span class="st"><i style="transform:scaleX(${(st / u.maxStagger).toFixed(3)})"></i></span></span>${hp > 0 ? statusChips(u.id) : ""}${side === "enemy" ? kidsOf(u).map(x => { const q = snap && snap[x.id] || x, h = Math.max(0, q.hp); return `<span class="kid${q.staggered ? " stag" : ""}" data-unit="${x.id}" aria-label="${esc(x.name)} 위치 보기"><b>${esc(x.name)}</b><span class="hp"><i style="transform:scaleX(${(h / x.maxHp).toFixed(3)})"></i></span><em class="num">${h}/${x.maxHp}</em></span>`; }).join("") : ""}</div>`; }).join("");
    }
  }
  /* 세로 화면: 상태판·학습 패널을 체력바 묶음 바로 아래에(상태 칩으로 막대가 길어져도 겹치지 않게). 가로는 CSS 그대로 */
  const tallMq = matchMedia("(max-aspect-ratio: 1/1)");
  function layoutTop() {
    root.classList.toggle("has-sub", el.status.querySelector(".sub").offsetWidth > 0);   /* 막 아래 글자(연속·장소·안내)가 있으면 적 정보창이 한 줄 내려온다 */
    if (!tallMq.matches) { if (el.status.style.top) { el.status.style.top = ""; el.learn.style.top = ""; } return; }
    let b = 0; for (const sd of el.bars.querySelectorAll(".side")) b = Math.max(b, sd.getBoundingClientRect().bottom);
    const t = Math.round(b + 6) + "px"; if (el.status.style.top !== t) { el.status.style.top = t; el.learn.style.top = Math.round(b + 6 + (el.status.offsetHeight || 26) + 6) + "px"; }
  }
  const snapUnits = () => Object.fromEntries(B().units.map(u => [u.id, { hp: u.hp, stagger: u.stagger, staggered: u.staggered }]));

  const HEX = `<svg class="hx" viewBox="0 0 30 26" aria-hidden="true"><path d="M8.6 2H21.4L28 13L21.4 24H8.6L2 13Z"/></svg>`;   /* 속도 주사위 = 육각. 색은 CSS(책장을 끼우면 속이 찬다) */
  const dieKey = (uid, i) => uid + ":" + i;
  const chipHtml = (u, d, i, extra) => {
    const cls = ["speed-die"]; if (u.side === "ally" && d.card) cls.push("set"); if (u.side === "ally" && d.card && G.battle.isCounter && G.battle.isCounter(u.id, i)) cls.push("counter"); else if (u.side === "ally" && d.card && G.battle.noTarget && G.battle.noTarget(u.id, i)) cls.push("counter", "entrust"); if (sel && sel.unit === u.id && sel.die === i) cls.push("sel"); if (extra) cls.push(extra);
    if (u.side === "enemy" && selHasCard()) cls.push("can-target");
    if (u.side === "enemy" && isBig(d.card, u.id)) cls.push("big");
    const ga = u.side === "enemy" ? gmAdd(u.id) : 0; if (ga) cls.push("gm-on");   /* 기믹으로 주사위가 커진 적 */
    return `<button type="button" class="${cls.join(" ")}" data-unit="${u.id}" data-die="${i}" data-side="${u.side}" data-k="${dieKey(u.id, i)}" aria-label="${esc(u.name)} 속도 ${d.speed}">${HEX}<span>${d.speed}</span>${ga ? `<b class="gm-add num">+${ga}</b>` : ""}</button>`; };
  const isBig = (cid, uid) => !!(cid && (G.battle.cardInfo(cid, uid) || {}).big);
  /* 큰 일격을 준비하는 적: 무대에 경고 연출(stage.setCharging). 배치 중엔 주사위에 맞추고, 개막 중엔 그 일격이 나갈 때 끔 */
  function syncCharge() {
    if (!stage.setCharging) return;
    const want = new Set(B().phase === "assign" ? units().filter(u => u.side === "enemy" && u.hp > 0 && u.dice.some(d => isBig(d.card, u.id))).map(u => u.id) : []);
    for (const id of stage.chargingIds()) if (!want.has(id)) stage.setCharging(id, false);
    for (const id of want) stage.setCharging(id, true);
  }
  const selHasCard = () => { if (!sel) return false; const u = B().units.find(x => x.id === sel.unit), d = u && u.dice[sel.die]; return !!(d && d.card); };
  const noTag = u => `<b class="no num ${u.side}" title="${esc(u.name)}">${noOf(u)}</b>`;   /* 더미에는 잘린 이름 대신 체력 띠의 번호 */
  function renderDice() {
    const st = B(), phase = st.phase, before = chipRects(), rows = stackRows(), onFloor = new Set();
    rows.forEach(r => { onFloor.add(dieKey(r.a.unit, r.a.die)); if (r.b) onFloor.add(dieKey(r.b.unit, r.b.die)); });
    /* 머리 위: 바닥 더미에 내려가지 않은 주사위. 적은 몸을 누르는 투명 자리도(일방 공격 대상) */
    el.dice.innerHTML = units().filter(u => u.hp > 0).map(u => {
      const chips = u.dice.map((d, i) => onFloor.has(dieKey(u.id, i)) ? "" : chipHtml(u, d, i)).join("");
      const tgt = u.side === "enemy" && phase === "assign" ? `<button type="button" class="enemy-target${selHasCard() ? " can-target" : ""}" data-unit="${u.id}" aria-label="${esc(u.name)} 노리기"></button>` : "";
      return `${chips ? `<div class="die-row" data-unit="${u.id}">${chips}</div>` : ""}${tgt}`; }).join("");
    renderStack(rows); if (!busy) syncCharge();
    placeDice(); placeStack(); flip(before);
  }
  /* 가운데 바닥 더미: 먼저 발동하는 짝이 맨 아래(쌓이는 순서). 아군 왼쪽 · 적 오른쪽 */
  /* 더미에 보일 줄: 개막 중엔 넘겨받은 남은 순서, 배치 중엔 합 짝만(전황을 누르고 있으면 전부) */
  let peek = false;
  const stackRows = () => B().phase === "assign" && !busy ? G.battle.plan().filter(r => peek || r.b) : [];
  function renderStack(rows) {
    const st = B(); rows = rows || stackRows(); const full = peek || busy;
    /* 개막 중에는 다음 4줄만(합 판·안내와 안 겹치게), 나머지는 "+N" */
    const more = busy && rows.length > 4 ? rows.length - 4 : 0; if (more) rows = rows.slice(0, 4);
    const U = id => st.units.find(u => u.id === id);
    el.stack.innerHTML = rows.map((r, n) => {
      const ua = U(r.a.unit), ub = r.b && U(r.b.unit), A = { u: ua, d: ua && ua.dice[r.a.die], i: r.a.die }, Bd = ub ? { u: ub, d: ub.dice[r.b.die], i: r.b.die } : null;
      const ally = A.u && A.u.side === "ally" ? A : Bd, enemy = A.u && A.u.side === "enemy" ? A : Bd, tgt = U(r.target);
      const cell = (x, side) => x && x.d ? `${noTag(x.u)}${chipHtml(x.u, x.d, x.i, "stacked")}`
        : `<span class="to">${side === "ally" ? (tgt && tgt.side === "ally" ? "→" + noTag(tgt) : "") : (tgt && tgt.side === "enemy" ? "→" + noTag(tgt) : "")}</span>`;
      return `<div class="st-row${Bd ? " clash" : ""}" data-k="${dieKey(r.a.unit, r.a.die)}"><span class="st-l">${cell(ally, "ally")}</span><b class="st-n num">${full ? (Bd ? `${n + 1}<small>합</small>` : n + 1) : "합"}</b><span class="st-r">${cell(enemy, "enemy")}</span></div>`;
    }).join("") + (more ? `<span class="st-more num">+${more}</span>` : "");
    el.stack.classList.toggle("on", rows.length > 0);
  }
  /* 머리 → 더미(또는 반대)로 옮겨 간 주사위는 원래 자리에서 날아가듯 움직인다 */
  function chipRects() { const m = new Map(); root.querySelectorAll(".speed-die[data-k]").forEach(n => { const r = n.getBoundingClientRect(); if (r.width) m.set(n.dataset.k, { x: r.left, y: r.top, stacked: n.classList.contains("stacked") }); }); return m; }
  function flip(before) {
    if (!before.size || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.querySelectorAll(".speed-die[data-k]").forEach(n => { const o = before.get(n.dataset.k); if (!o || o.stacked === n.classList.contains("stacked")) return;
      const r = n.getBoundingClientRect(); const dx = o.x - r.left, dy = o.y - r.top; if (Math.abs(dx) + Math.abs(dy) < 2) return;
      n.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }], { duration: 300, easing: "cubic-bezier(.3,.7,.3,1)" }); });
  }
  /* 머리 위 좌표(무대) — 무대가 없으면 화면 왼쪽/오른쪽 가운데에 세운다. part "body" = 몸통(머리 위보다 아래) */
  function pointOf(id, part = "head") {
    const p = stage.unitPoint && stage.unitPoint(id, part); if (p) return p;
    const u = B().units.find(x => x.id === id), list = units(u.side), i = list.indexOf(u), r = root.getBoundingClientRect();
    return { x: r.width * (u.side === "ally" ? 0.22 : 0.78) + (i - 1) * 60, y: r.height * 0.42 + (i % 2) * 30 + (part === "body" ? 70 : 0) };
  }
  /* 정수 px 로만, 1px 넘게 움직였을 때만 옮긴다(카메라가 천천히 흔들려도 주사위가 떨지 않게) */
  function setPos(n, x, y) { x = Math.round(x); y = Math.round(y); const ox = +n.dataset.x, oy = +n.dataset.y;
    if (n.dataset.x != null && Math.abs(ox - x) <= 1 && Math.abs(oy - y) <= 1) return; n.dataset.x = x; n.dataset.y = y; n.style.left = x + "px"; n.style.top = y + "px"; }
  /* 막대 묶음 아래쪽 경계(주사위·화살표가 막대와 겹치지 않게) */
  function barsFloor(xL, xR) {
    let y = 0; const tops = [...el.bars.querySelectorAll(".side"), el.status, el.status.querySelector(".sub"), el.learn.classList.contains("on") ? el.learn : null, el.info.classList.contains("on") ? el.info : null];
    for (const s of tops) { if (!s) continue; const r = s.getBoundingClientRect();
      if (r.width && r.top < innerHeight * 0.5 && xR > r.left && xL < r.right) y = Math.max(y, r.bottom); }
    return y;
  }
  /* 머리 위에 두되: 화면 안으로, 위쪽 막대·상태판 아래로, 다른 유닛의 주사위 줄과 안 겹치게 */
  function placeDice() {
    const rows = [...el.dice.querySelectorAll(".die-row")], W = innerWidth, placed = [];
    const want = rows.map(row => { const p = pointOf(row.dataset.unit), w = row.offsetWidth || 30, h = row.offsetHeight || 24;
      let x = Math.min(Math.max(p.x, w / 2 + 6), W - w / 2 - 6), y = p.y;               /* (x, y) = 줄의 가운데 아래 */
      return { row, x, y, w, h }; }).sort((a, b) => a.y - b.y);
    for (const r of want) {
      const floor = barsFloor(r.x - r.w / 2, r.x + r.w / 2) + 4; if (r.y - r.h < floor) r.y = floor + r.h;
      for (let k = 0; k < 6; k++) { const hit = placed.find(o => Math.abs(o.x - r.x) < (o.w + r.w) / 2 + 3 && Math.abs(o.y - r.y) < (o.h + r.h) / 2 + 3);
        if (!hit) break; r.y = hit.y + hit.h + 4; }
      placed.push(r); setPos(r.row, r.x, r.y);
    }
    for (const t of el.dice.querySelectorAll(".enemy-target")) { const p = pointOf(t.dataset.unit, "body"); setPos(t, p.x, p.y); }   /* 몸통 가운데 */
  }
  /* 더미 자리: 가운데, 손패(없으면 개막 버튼·화면 아래) 바로 위에서 위로 쌓임. 높이가 모자라면 줄여서 */
  function placeStack() {
    if (!el.stack.classList.contains("on")) return;
    const W = innerWidth, H = innerHeight, hr = !el.hand.hidden ? el.hand.getBoundingClientRect() : null, qr = el.q.classList.contains("on") ? el.q.getBoundingClientRect() : null;
    const bottom = Math.min(hr && hr.height ? hr.top : H, qr && qr.height ? qr.top : H) - 8, top = topFloor(W / 2 - 110, 220) + 2;
    const h = el.stack.offsetHeight || 1, k = Math.min(1, Math.max(0.55, (bottom - top) / h));
    const key = `${Math.round(W / 2)}|${Math.round(bottom)}|${k.toFixed(2)}`; if (el.stack.dataset.p === key) return; el.stack.dataset.p = key;
    el.stack.style.left = Math.round(W / 2) + "px"; el.stack.style.top = Math.round(bottom) + "px"; el.stack.style.setProperty("--k", k.toFixed(3));
  }
  function centerOf(unit, die) {
    const n = die == null ? el.dice.querySelector(`.die-row[data-unit="${unit}"]`) : el.dice.querySelector(`.speed-die[data-unit="${unit}"][data-die="${die}"]`);
    if (!n) { const p = pointOf(unit); return p; }
    const r = n.getBoundingClientRect(); if (!r.width) { const p = pointOf(unit); return p; } return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  /* 화살표: 머리 위에 남은 일방 공격(내 것·적 것), 그리고 끌어다 놓는 중인 선. 바닥 더미에 내려간 합 짝은 안 그림.
     내 → 적: 대상의 몸통(2026-11-23 큐 양) — 노린 적 주사위가 다른 합으로 바닥에 내려가도 허공을 가리키지 않는다.
     적 → 나: 노린 내 주사위(어느 주사위로 맞받으면 합인지 보이게). 그 주사위가 바닥에 내려갔으면 몸통 */
  /* 화살표 모양(style.css 의 #target-arrows path 와 같게). 3D 무대가 있으면 무대가 캐릭터 뒤에 그리고(stage.setArrows),
     SVG 는 숨긴 채 자리만 남는다(테스트·겹침 검사가 path 를 잰다). 무대가 없으면 SVG 가 그대로 보인다 */
  const viaStage = !!(stage.ok && stage.setArrows); if (viaStage) el.arrows.classList.add("via-stage");
  const cssVar = k => getComputedStyle(root).getPropertyValue(k).trim() || "#ffffff";
  const ARROW = { ally: { color: cssVar("--ally"), width: 2 }, enemy: { color: cssVar("--enemy"), width: 2, dash: [4, 5], alpha: 0.55 },
    "enemy focus": { color: cssVar("--enemy"), width: 2.5 }, clash: { color: cssVar("--accent"), width: 2.5 } };
  function drawArrows() {
    const st = B(); if (!st || busy || st.phase !== "assign" || peek) { if (el.arrows.firstChild) { el.arrows.innerHTML = ""; el.arrows.dataset.h = ""; } if (viaStage) stage.setArrows([]); return; }
    const paths = [], specs = [], curve = (a, b, cls) => { const lift = Math.max(30, Math.abs(b.x - a.x) * 0.22), lim = barsFloor(Math.min(a.x, b.x), Math.max(a.x, b.x)) + 8;
      let cy = Math.min(a.y, b.y) - lift; cy = Math.max(cy, 2 * lim - (a.y + b.y) / 2);
      const c = { x: (a.x + b.x) / 2, y: cy }; specs.push({ a, c, b, ...(ARROW[cls] || ARROW.ally) });
      paths.push(`<path class="${cls}" d="M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${c.x.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}"/>`); };
    /* 정보창을 연 적 주사위의 선은 실선으로(누가 노리는지 글 대신 선으로 보여 줌) */
    const fk = el.info.classList.contains("on") ? dieKey(el.info.dataset.unit, +el.info.dataset.die) : null;
    for (const u of st.units) { if (u.hp <= 0) continue; u.dice.forEach((d, i) => { if (!d.target || G.battle.isClash(u.id, i)) return; if (drag && drag.on && drag.uid === u.id && drag.i === i) return;
      const k = dieKey(u.id, i), n = el.dice.querySelector(`.speed-die[data-k="${k}"]`); if (!n) return;
      const r = n.getBoundingClientRect(), a = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      /* 적 → 내 주사위: 노린 내 주사위가 머리 위에 있으면 그 주사위를(그 주사위로 맞받으면 느려도 합). 그 주사위가 다른 합으로
         바닥에 내려갔거나 주사위가 아닌 몸을 노리면 몸통(실제로 몸에 일방 공격). 내 → 적은 언제나 몸통 */
      const tn = u.side === "enemy" && d.target.die != null && el.dice.querySelector(`.speed-die[data-k="${dieKey(d.target.unit, d.target.die)}"]`), tr = tn && tn.getBoundingClientRect();
      curve(a, tr && tr.width ? { x: tr.left + tr.width / 2, y: tr.top + tr.height / 2 } : pointOf(d.target.unit, "body"), u.side + (k === fk ? " focus" : "")); }); }
    if (drag && drag.on) curve(drag.from, drag.at, drag.over ? "clash" : "ally");
    const html = paths.join(""); if (el.arrows.dataset.h !== html) { el.arrows.innerHTML = html; el.arrows.dataset.h = html; }
    if (viaStage) stage.setArrows(specs);
  }

  function renderHand() {
    const st = B(); const show = st.phase === "assign" && !busy;
    el.hand.hidden = !show; el.open.hidden = !show; el.open.disabled = busy;
    el.open.classList.toggle("wait", show && !G.battle.ready());
    el.orb.hidden = !show; if (!show && peek) setPeek(false);
    if (!show) return;
    const uid = (sel && sel.unit) || (liveAllies()[0] || {}).id; if (!uid) return;
    const u = st.units.find(x => x.id === uid), L = G.battle.lightOf ? G.battle.lightOf(uid) : { light: u.light, maxLight: u.maxLight, emotion: u.emotion };
    el.hand.querySelector(".info").innerHTML = `<span class="who">${esc(u.name)}</span><span class="lt num" title="빛"><i class="light-orb"></i>${L.light}<small>/${L.maxLight}</small></span><span class="pips" aria-hidden="true">${Array.from({ length: L.maxLight }, (_, k) => `<i class="light-orb${k < L.light ? "" : " off"}"></i>`).join("")}</span><span class="em">감정 <b class="num">${L.emotion || 0}</b></span>`;
    const selDie = sel && sel.unit === uid ? sel.die : null;   /* 고른 주사위에 이미 책장이 있으면 그 빛을 돌려받는 셈으로 */
    const cards = G.battle.hand(uid), box = el.hand.querySelector(".cards");
    /* 부채꼴: 가운데에서 멀수록 살짝 기울고 내려간다. 장수가 많으면 겹치되 이름·비용·주사위는 보이게(--n 으로 간격 계산) */
    box.style.setProperty("--n", cards.length);
    box.innerHTML = cards.map((cid, k) => { const c = G.battle.cardInfo(cid, uid, selDie) || {}, P = G.data.PAGE_BY[cid] || {};
      const dice = (c.dice || []).map(d => { const ko = d.ko || TYPE_KO[d.type] || d.type; return `<span class="d t-${ko}">${typeIcon(ko)}<b>${d.min}–${d.max}</b>${d.plus ? `<i class="plus num">+${d.plus}</i>` : ""}</span>`; }).join("");
      const dis = c.usable === false ? " disabled" : "", s = selCard === cid ? " sel" : "";
      const tag = fxTag(P);
      const many = (c.dice || []).length >= 3;   /* 주사위 3개 이상: 글자를 줄임. 기믹은 가운데 빈자리에(2026-12-12), 주사위는 맨 아래 */
      return `<button type="button" class="card r-${P.rarity || "N"}${dis}${s}${tag ? " gimmick" : ""}${P.copyOf ? " copy" : ""}${many ? " many" : (c.dice || []).length === 1 ? " one" : ""}" data-card="${esc(cid)}" data-k="${k}" style="--o:${k - (cards.length - 1) / 2}" title="${esc(c.text)}"><span class="hd"><span class="cost">${c.cost}</span><span class="nm">${esc(c.name)}</span></span><span class="rule">${c.emotionReq ? `<span class="emo">감정 ${c.emotionReq}+</span>` : ""}</span><span class="mid">${tag ? `<em class="fx">${tag}</em>` : (c.dice || []).length === 1 ? (ko => `<span class="t-${ko}">${typeIcon(ko)}</span>`)(c.dice[0].ko || TYPE_KO[c.dice[0].type] || c.dice[0].type) : ""}</span><span class="dice">${dice}</span></button>`; }).join("");
  }

  function renderQuestion() {
    const st = B();
    if (st.phase !== "question" || busy || imT) { el.q.classList.remove("on"); el.q.innerHTML = ""; return; }
    const info = G.battle.questionInfo ? G.battle.questionInfo() : null, q = (info && info.q) || G.battle.question(); if (!q) return;
    const from = st.units.find(u => u.id === ((info && info.fromUnit) || (st.question && st.question.fromUnit)));
    const isKey = info ? info.isKey : /-k\d+$/.test(q.id || "");
    let body;
    if (q.type === "short") body = `<form><input id="q-short" autocomplete="off" enterkeyhint="done" placeholder="답을 적어 줘"><button id="q-submit" type="submit">확인</button></form>`;
    else body = `<div class="opts${q.type === "ox" ? " ox" : ""}">${(q.options || []).map((o, i) => `<button type="button" class="q-opt" data-i="${i}">${esc(o)}</button>`).join("")}</div>`;
    el.q.innerHTML = `<div class="who">${from ? `<b>${esc(from.name)}</b>의 질문` : ""}${isKey ? `<span class="key">핵심 문제</span>` : ""}<span class="topic">${esc(guest.concept)}</span></div><div class="prompt">${esc(q.prompt)}</div>${body}`;
    el.q.classList.add("on");
  }

  function render() {
    if (!alive) return;
    renderStatus(); renderBars(barSnap); if (!imT) renderImprint(); renderQuestion(); renderHand(); renderDice(); drawArrows();
    dropEmo(busy && (fast || skipAll)); gmWatch();
    if (stage.syncEmotion) stage.syncEmotion(B().units);   /* 발밑 감정 고리(2026-12-12). 바닥에 빛이 남은 캐릭터는 무대가 막 끝 흡수 때까지 미룬다 */
    el.skip.classList.toggle("on", busy);
  }

  /* 감정 빛(2026-12-16 큐 양): 감정 코인이 생긴 만큼 그 캐릭터 발치에 빛이 떨어져 머물고(긍정 금빛·부정 푸른빛),
     막이 끝나면 각자 발밑 고리로 빨려 든다(stage.emoDrop / emoAbsorb). 코인 누계(emoPos·emoNeg)의 늘어난 만큼만 떨어뜨린다 */
  const emoSeen = new Map(B().units.map(u => [u.id, [u.emoPos || 0, u.emoNeg || 0]]));
  function dropEmo(quick) {
    for (const u of B().units) { const o = emoSeen.get(u.id) || [0, 0], p = u.emoPos || 0, n = u.emoNeg || 0; emoSeen.set(u.id, [p, n]);
      if ((p > o[0] || n > o[1]) && u.hp > 0 && stage.emoDrop) stage.emoDrop(u.id, Math.max(0, p - o[0]), Math.max(0, n - o[1]), { fast: !!quick }); }
  }
  /* 기믹 상태가 바뀌면 그 적 머리 위에 잠깐: 켜짐 "합동 +1"(막마다 한 번) · 정답으로 풀림 "합동 풀림" */
  const gmPrev = new Map(), gmFloated = new Set();
  function gmWatch() {
    for (const u of units("enemy")) for (const x of gmOf(u.id)) {
      const k = u.id + ":" + x.id, was = gmPrev.get(k); gmPrev.set(k, x.state);
      if (was === undefined || was === x.state) continue;
      if (x.state === "on" && x.add) { const f = B().scene + ":" + k; if (!gmFloated.has(f)) { gmFloated.add(f); floatNum(u.id, `${x.name} +${x.add}`, "fx bad"); } }
      else if (x.state === "off" && (was === "wait" || was === "on")) floatNum(u.id, `${x.name} 풀림`, "fx");
    }
  }
  /* 기프트 발동: 사서 몸에 희미한 빛 한 번(숫자·글자 없음, 2026-12-12) */
  const glintGifts = ids => { for (const id of ids || []) if (stage.giftGlint) stage.giftGlint(id); };
  /* ---------- 문제 ---------- */
  function submit(correct, shown, typed) {
    if (busy || B().phase !== "question") return;
    const q = G.battle.question();
    G.battle.answer(correct);
    glintGifts(G.battle.giftPings());
    el.learn.classList.remove("on");
    if (correct) { sfx.correct(); setMsg("정답", "good", 2000); }
    else {
      sfx.wrong(); setMsg("오답", "bad", 2000);
      if (stage.wrongBonk) stage.wrongBonk().catch(() => {});   /* 사서 머리에 책이 떨어지고 화면이 짧게 흔들림(옛 결정) */
      const ans = q.type === "short" ? q.answer : (q.options || [])[q.correctIndex];
      el.learn.innerHTML = `${typed ? `<span class="mine">내 답 · ${esc(typed)}</span>` : ""}<b>정답 · ${esc(ans)}</b><p>${esc(G.battle.explain())}</p>`;
      el.learn.classList.add("on");
    }
    const heal = B().question && B().question.heal; if (heal) setTimeout(() => alive && floatNum(heal.unit, "+" + heal.hp, "fx"), 300);   /* 헷갈림 쌍: 짝 적이 회복 */
    for (const f of G.battle.partyFx ? G.battle.partyFx() : []) setTimeout(() => alive && floatNum(f.unit, partyWord(f), "fx" + (f.kind === "gone" ? " bad" : "")), 300);
    sel = firstEmptyDie(); selCard = null; render(); imShow();
  }
  el.q.addEventListener("click", e => {
    const b = e.target.closest(".q-opt"); if (!b) return;
    const q = G.battle.question(), i = +b.dataset.i, ok = i === q.correctIndex;
    b.classList.add(ok ? "ok" : "no"); submit(ok, true, q.type === "mc" ? q.options[i] : "");
  });
  el.q.addEventListener("submit", e => {
    e.preventDefault(); const q = G.battle.question(), v = $("#q-short").value.trim(); if (!v) return;
    const check = G.checkShort || window.checkShort; submit(!!check(v, q), true, v);
  });
  el.learn.addEventListener("click", () => el.learn.classList.remove("on"));   /* 다 읽었으면 탭해서 치운다 */

  /* ---------- 합 표시: 양쪽 책장 판이 각 캐릭터 옆(세로는 머리 위)을 따라다님. 내 쪽은 늘 왼쪽 ----------
     단계마다(stage onStep) 숫자 공개 + 튀어 오름, 이긴 판 .hit · 피해 받은 판 .hurt 번쩍임 */
  const RES = { win: "승", lose: "패", draw: "무승부", block: "막음", evade: "회피", none: "" };
  let clashEv = null, clashFast = false, clashL = "a", clashR = "b", clashShown = -1, clashDirty = true;
  const flashT = new Set();
  function showClash(ev, isFast) {
    const st = B(), uA = st.units.find(u => u.id === ev.a.unit), allyFirst = uA && uA.side === "ally";
    const L = clashL = allyFirst ? "a" : "b", Rk = clashR = allyFirst ? "b" : "a";
    clashEv = ev; clashFast = !!isFast; clashShown = -1;
    const tgt = st.units.find(u => u.id === ev.target);
    const die = (d, r, i) => `<div class="cp-die" data-i="${i}">${d ? `<span class="ty t-${d.type}">${d.type}${d.reused ? `<small class="reuse">재사용</small>` : ""}${d.retry ? `<small class="reuse">다시</small>` : ""}${d.relay ? `<small class="reuse">이어받음</small>` : ""}</span><span class="rng num">${d.relay ? "" : `${d.min}~${d.max}`}</span><b class="val num">?</b><i class="res${r ? " r-" + r : ""}" hidden>${RES[r] || ""}</i>` : `<span class="muted">—</span>`}</div>`;
    const panel = (k, cls) => {
      const x = ev[k];
      if (!x) return `<div class="cp-side ${cls} none" data-unit="${tgt ? tgt.id : ""}"><span class="who">${esc(tgt ? tgt.name : "")}</span><b class="cp-card">대응 없음</b><p class="cp-out" hidden></p></div>`;
      const u = st.units.find(q => q.id === x.unit), c = G.battle.cardInfo(x.card, x.unit) || {};
      const rows = (ev.steps || []).map((s, i) => die(s[k + "Die"], s[k + "Result"], i)).join("");
      return `<div class="cp-side ${cls}" data-unit="${x.unit}"><div class="cp-head"><div class="cp-name"><span class="who">${esc(u ? u.name : "")}${c.big ? `<em>큰 일격</em>` : ""}</span><b class="cp-card">${esc(c.name || "?")}</b></div><b class="cp-big num">?</b></div><div class="cp-dice">${rows}</div><p class="cp-out" hidden></p></div>`;
    };
    el.clash.innerHTML = panel(L, "l") + panel(Rk, "r");
    markCur(0);
    el.clash.classList.add("on"); el.dice.hidden = true;
    clashDirty = true; placeClash();
  }
  /* 단계 i 까지 공개. i 없으면 남은 줄을 조용히 모두 공개 */
  function revealClash(i) {
    if (!clashEv) return;
    const steps = clashEv.steps || [], last = i == null ? steps.length - 1 : Math.min(i, steps.length - 1), loud = i != null && !clashFast && !fast && !skipAll;
    for (let k = clashShown + 1; k <= last; k++) revealStep(k, loud && k === last);
    if (i != null && !skipAll && last > clashShown) verdict(steps[last], loud);
    clashDirty = true;
    clashShown = Math.max(clashShown, last);
  }
  /* 지금 합 중인 줄(양쪽 k번 주사위)을 밝게 칠한다 */
  function markCur(k) { for (const r of el.clash.querySelectorAll(".cp-die")) r.classList.toggle("cur", +r.dataset.i === k); }
  function revealStep(k, loud) {
    const s = clashEv.steps[k], st = B();
    markCur(k);
    const sideOf = key => el.clash.querySelector(`.cp-side.${key === clashL ? "l" : "r"}`);
    for (const key of [clashL, clashR]) {
      const p = sideOf(key); if (!p) continue; const row = p.querySelector(`.cp-die[data-i="${k}"]`), d = s[key + "Die"], r = s[key + "Result"];
      if (!row) continue; row.classList.add("shown"); if (d) row.querySelector(".val").textContent = d.value;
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
    const panels = [...el.clash.querySelectorAll(".cp-side")];
    const hurtP = hurtUnit && panels.find(p => p.dataset.unit === hurtUnit);
    const winKey = s[clashL + "Result"] === "win" ? clashL : s[clashR + "Result"] === "win" ? clashR : null;
    const winP = winKey ? sideOf(winKey) : (hurtP ? panels.find(p => p !== hurtP) : null);
    const outP = hurtP || winP || panels[0];
    panels.forEach(p => { const o = p.querySelector(".cp-out"); if (o) { o.hidden = p !== outP; if (p === outP) o.textContent = parts.join(" · "); } });
    if (loud) { flash(winP && winP !== hurtP ? winP : null, "hit"); flash(hurtP, "hurt"); }
  }
  function flash(p, cls) {
    if (!p) return; p.classList.remove(cls); void p.offsetWidth; p.classList.add(cls);
    const t = setTimeout(() => { p.classList.remove(cls); flashT.delete(t); }, 180); flashT.add(t);
  }
  /* 합 판정(2026-12-12): 이긴 쪽 화면 가장자리가 그 편 색으로 잠깐 물듦(빨리 감기에서도). 합(양쪽 주사위)일 때만.
     두 숫자가 몸통 사이에서 맞부딪히던 연출은 뺐다(2026-12-16 큐 양) */
  const WIN_R = { win: 1, block: 1, evade: 1 };
  function verdict(s, loud) {
    const st = B(), da = s && s.aDie, db = s && s.bDie;
    if (!da || !db || !clashEv || !clashEv.b) return;
    const uOf = k => st.units.find(u => u.id === clashEv[k].unit) || {};
    const wk = WIN_R[s.aResult] ? "a" : WIN_R[s.bResult] ? "b" : null;
    if (wk) {   /* B: 이긴 판이 화면 어느 쪽인지(내 쪽은 늘 왼쪽) + 그 편 색 */
      const n = el.edge.querySelector(wk === clashL ? ".l" : ".r");
      n.className = (wk === clashL ? "l" : "r") + " " + (uOf(wk).side === "ally" ? "ally" : "enemy");
      void n.offsetWidth; n.classList.add("on", ...(loud ? [] : ["quick"]));
    }
  }
  function hideClash() { flashT.forEach(clearTimeout); flashT.clear(); clashEv = null; el.clash.classList.remove("on"); el.clash.innerHTML = ""; el.dice.hidden = false; }
  /* 판이 내려와야 하는 위쪽 경계: 막대·상태판(barsFloor) + 연출 중 안내 글자 */
  function topFloor(x, w) {
    let f = barsFloor(x, x + w) + 6; const hint = el.skip.querySelector(".hint"), hr = hint && hint.getBoundingClientRect();
    if (hr && hr.width && hr.top < innerHeight * 0.5 && x < hr.right && x + w > hr.left) f = Math.max(f, hr.bottom + 6);
    return f;
  }
  /* 판 자리: 가로 = 내 판은 캐릭터 왼쪽, 상대 판은 오른쪽 / 세로 = 머리 위, 왼쪽 반·오른쪽 반 안에서 */
  function placeClash() {
    if (!clashEv) return;
    const W = innerWidth, H = innerHeight, land = W >= H, want = [];
    const sr0 = el.stack.classList.contains("on") && el.stack.querySelector(".st-row") ? el.stack.getBoundingClientRect() : null, sr = sr0 && sr0.width ? sr0 : null;
    for (const p of el.clash.querySelectorAll(".cp-side")) {
      const left = p.classList.contains("l"), id = p.dataset.unit, pt = id && B().units.some(u => u.id === id) ? pointOf(id, land ? "body" : "head") : { x: left ? W * 0.3 : W * 0.7, y: H * 0.45 };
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

  /* ---------- 적 주사위 정보(책장을 안 고른 상태에서 누르면): 이번 막에 쓸 책장·주사위·속도. 대상은 그 선을 실선으로 ---------- */
  function showEnemyInfo(uid, die) {
    const st = B(), u = st.units.find(x => x.id === uid), d = u && u.dice[die]; if (!d) return;
    const c = G.battle.cardInfo(d.card, uid) || {};
    const dice = (c.dice || []).map(x => { const ko = x.ko || TYPE_KO[x.type] || x.type; return `<span class="t-${ko}">${ko} <b class="num">${x.min}~${x.max}</b></span>`; }).join(" · ");
    el.learn.classList.remove("on");
    el.info.innerHTML = `<div class="ei-head"><b>${esc(u.name)}</b><span class="num">속도 ${d.speed}</span>${c.big ? `<em>큰 일격</em>` : ""}</div>
      <p class="ei-card">${esc(c.name || "?")}</p><p class="ei-dice">${dice}</p>${c.text && !c.big ? `<p class="ei-fx">${esc(c.text)}</p>` : c.big && c.text && c.text !== "이 손님의 큰 일격" ? `<p class="ei-fx">${esc(c.text)}</p>` : ""}`;   /* 노리는 대상은 글 대신 실선 화살표로(drawArrows 의 focus). 합이면 바닥 더미에 짝이 보임 */
    el.info.dataset.unit = uid; el.info.dataset.die = die; el.info.classList.add("on"); sfx.tap();
  }
  const hideInfo = () => el.info.classList.remove("on");
  root.addEventListener("pointerdown", e => { if (el.info.classList.contains("on") && !e.target.closest(".speed-die[data-side=\"enemy\"], #enemy-info")) hideInfo(); }, { capture: true, signal: rootAC.signal });

  /* ---------- 배정 ---------- */
  function firstEmptyDie() { for (const u of liveAllies()) { const i = u.dice.findIndex(d => !d.card); if (i >= 0) return { unit: u.id, die: i }; } return null; }
  const dieOf = (uid, i) => { const u = B().units.find(x => x.id === uid); return u && u.dice[i]; };
  const failMsg = r => setMsg(r.reason === "light" ? "빛이 모자라" : r.reason === "emotion" ? "감정 단계가 모자라" : r.reason === "place" ? "정원은 한 번만" : "놓을 수 없어", "bad", 1800);
  /* 책장 끼운 내 주사위(uid,i)의 대상을 정한다: 적 주사위면 그 주사위, 몸이면 일방 공격 */
  function aim(uid, i, target) {
    const r = G.battle.target(uid, i, target); if (!r.ok) { failMsg(r); return false; }
    sfx.tap(); selCard = null; sel = firstEmptyDie(); render(); return true;
  }
  let drag = null, eatClick = false;
  el.dice.addEventListener("click", onDieClick); el.stack.addEventListener("click", onDieClick);
  /* 체력바를 누르면 그 캐릭터 발밑 고리가 잠깐 반짝(누가 누군지, 2026-11-23) */
  el.bars.addEventListener("click", e => { const b = e.target.closest(".kid, .unit-bar"); if (!b || b.classList.contains("dead")) return;
    if (stage.flashUnit && stage.flashUnit(b.dataset.unit)) { sfx.tap(); b.classList.remove("ping"); void b.offsetWidth; b.classList.add("ping"); } });
  function onDieClick(e) {
    if (eatClick) { eatClick = false; return; }
    if (busy || B().phase !== "assign") return;
    const chip = e.target.closest(".speed-die, .enemy-target"); if (!chip) return;
    const uid = chip.dataset.unit, die = chip.dataset.die == null ? null : +chip.dataset.die, u = B().units.find(x => x.id === uid);
    if (u.side === "ally") {
      const d = u.dice[die];
      if (d.target) { G.battle.target(uid, die, null); setMsg("합을 풀었어", "", 1600); }   /* 더미의 내 주사위: 대상만 해제(책장은 그대로) */
      else if (d.card) G.battle.unassign(uid, die);                                                          /* 머리 위 책장 끼운 주사위: 책장 해제 */
      sel = { unit: uid, die }; selCard = null; sfx.tap(); render(); return;
    }
    /* 적: 고른 내 주사위에 책장이 있으면 탭으로도 대상 지정(끌기 대신) */
    if (selHasCard()) { aim(sel.unit, sel.die, { unit: uid, die }); return; }
    if (die != null) showEnemyInfo(uid, die); else setMsg("내 주사위에 책장을 먼저 끼워 줘", "", 1800);
  }
  /* 끌기: 책장 끼운 내 주사위를 상대 주사위나 몸 위에 놓는다 */
  function dropAt(x, y) {
    const hit = document.elementsFromPoint(x, y).find(n => n.matches && n.matches('.speed-die[data-side="enemy"], .enemy-target'));
    return hit ? { unit: hit.dataset.unit, die: hit.dataset.die == null ? null : +hit.dataset.die, el: hit } : null;
  }
  root.addEventListener("pointerdown", e => {
    if (busy || B().phase !== "assign") return;
    const chip = e.target.closest('.speed-die[data-side="ally"]'); if (!chip) return;
    const uid = chip.dataset.unit, i = +chip.dataset.die, d = dieOf(uid, i); if (!d || !d.card) return;
    if (G.battle.noTarget && G.battle.noTarget(uid, i)) return;   /* 반격·맡겨 두기 책장은 대상을 정하지 않는다(끌지 않음) */
    const r = chip.getBoundingClientRect();
    drag = { uid, i, chip, id: e.pointerId, sx: e.clientX, sy: e.clientY, on: false, from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, at: { x: e.clientX, y: e.clientY }, over: null };
  }, { signal: rootAC.signal });
  root.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.at = { x: e.clientX, y: e.clientY };
    if (!drag.on && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) { drag.on = true; drag.chip.classList.add("dragging"); root.classList.add("aiming"); sel = { unit: drag.uid, die: drag.i }; }
    if (!drag.on) return;
    const t = dropAt(e.clientX, e.clientY); if (drag.over && (!t || t.el !== drag.over)) drag.over.classList.remove("drop"); drag.over = t ? t.el : null; if (drag.over) drag.over.classList.add("drop");
    drawArrows(); e.preventDefault();
  }, { passive: false, signal: rootAC.signal });
  const endDrag = (e, cancel) => {
    if (!drag || e.pointerId !== drag.id) return; const D = drag; drag = null;
    D.chip.classList.remove("dragging"); root.classList.remove("aiming"); if (D.over) D.over.classList.remove("drop");
    if (!D.on) return; eatClick = true; setTimeout(() => { eatClick = false; }, 0);
    const t = !cancel && dropAt(e.clientX, e.clientY);
    if (t) aim(D.uid, D.i, { unit: t.unit, die: t.die }); else render();
  };
  root.addEventListener("pointerup", e => endDrag(e, false), { signal: rootAC.signal }); root.addEventListener("pointercancel", e => endDrag(e, true), { signal: rootAC.signal });

  /* 책장 꾹 누르기(2026-12-02 큐 양): 누르고 있는 동안 이름·희귀도·주사위·부가효과 전문과 플레이버 텍스트를 보여 준다. 떼면 닫힘(고르지 않음) */
  const detail = $("#card-detail");
  let cardHold = 0, cardEat = false, cardStart = null;
  function showCardDetail(cid) {
    const uid = (sel && sel.unit) || (liveAllies()[0] || {}).id, c = G.battle.cardInfo(cid, uid) || {}, P = G.data.PAGE_BY[cid] || {};
    const dice = (c.dice || []).map(d => { const ko = d.ko || TYPE_KO[d.type] || d.type; return `<span class="t-${ko}">${ko} <b class="num">${d.min}~${d.max}</b></span>`; }).join(" · ");
    const effect = P.text || c.text || "";
    detail.className = "on r-" + (P.rarity || "N");
    detail.innerHTML = `<div class="ei-head"><b>${esc(c.name || P.name || "?")}</b><span class="num">빛 ${c.cost != null ? c.cost : P.cost || 0}${(c.emotionReq || P.emotionReq) ? ` · 감정 ${c.emotionReq || P.emotionReq}` : ""}</span><em>${RAR[P.rarity || "N"]}</em></div>
      <p class="ei-dice">${dice}</p>${effect ? `<p class="ei-fx">${esc(effect)}</p>` : ""}${P.flavor ? `<p class="cd-flavor">${esc(P.flavor)}</p>` : ""}`;
    hideInfo(); sfx.tap();
  }
  const hideCardDetail = () => { clearTimeout(cardHold); cardHold = 0; cardStart = null; detail.classList.remove("on"); };
  el.hand.addEventListener("pointerdown", e => { const c = e.target.closest(".card"); if (!c || busy) return; cardStart = { x: e.clientX, y: e.clientY };
    clearTimeout(cardHold); cardHold = setTimeout(() => { cardHold = 0; cardEat = true; showCardDetail(c.dataset.card); }, 420); });
  el.hand.addEventListener("pointermove", e => { if (cardStart && cardHold && Math.hypot(e.clientX - cardStart.x, e.clientY - cardStart.y) > 10) hideCardDetail(); });
  for (const ev of ["pointerup", "pointercancel", "pointerleave"]) el.hand.addEventListener(ev, () => { const was = detail.classList.contains("on"); hideCardDetail(); if (was) setTimeout(() => { cardEat = false; }, 0); else cardEat = false; });
  el.hand.addEventListener("contextmenu", e => e.preventDefault());
  el.hand.addEventListener("click", e => {
    const c = e.target.closest(".card"); if (!c || busy) return;
    if (cardEat) { cardEat = false; return; }
    if (c.classList.contains("disabled")) { setMsg("지금은 못 쓰는 책장이야", "", 1500); return; }
    if (!sel) sel = firstEmptyDie(); if (!sel) return;
    const cid = c.dataset.card, d = dieOf(sel.unit, sel.die); if (!d) return;
    /* 노릴 적이 하나뿐이면 바로 대상까지, 아니면 이미 정한 대상은 그대로 두고 책장만 바꿔 끼운다 */
    const targets = units("enemy").filter(u => u.hp > 0);
    const auto = targets.length === 1 && targets[0].dice.length <= 1 ? { unit: targets[0].id, die: targets[0].dice.length ? 0 : null } : null;
    const r = G.battle.assign(sel.unit, sel.die, cid, d.target ? { ...d.target } : auto);
    if (!r.ok) { failMsg(r); return; }
    sfx.tap(); selCard = null;
    const P = G.data.PAGE_BY[cid] || {};
    if (P.counter || P.entrust) { sel = firstEmptyDie() || sel; setMsg(`${P.name} · ${P.text || ""}`, "", 2600); }   /* 반격·맡겨 두기 책장은 대상이 없다 */
    else if (dieOf(sel.unit, sel.die).target) { sel = firstEmptyDie() || sel; if (P.fx || P.power) setMsg(`${P.name} · ${P.text || ""}`, "", 2600); }
    else if (P.fx || P.power) setMsg(`${P.name} · ${P.text || ""}`, "", 2600);
    render();
  }, { signal: rootAC.signal });

  /* ---------- 전황(수정구슬): 누르고 있는 동안 일방 공격까지 바닥 더미로 ---------- */
  function setPeek(on) { if (peek === on) return; peek = on; el.orb.classList.toggle("on", on); root.classList.toggle("peek", on); if (on) hideInfo(); renderDice(); drawArrows(); }
  el.orb.addEventListener("pointerdown", e => { if (busy || B().phase !== "assign") return; e.preventDefault(); try { el.orb.setPointerCapture(e.pointerId); } catch (x) {} setPeek(true); sfx.tap(); });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) el.orb.addEventListener(ev, () => setPeek(false));
  el.orb.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); setPeek(true); } });
  el.orb.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") setPeek(false); });
  el.orb.addEventListener("contextmenu", e => e.preventDefault());

  /* ---------- 개막 ---------- */
  let fast = false, skipAll = false, holdT = 0;
  el.skip.addEventListener("pointerdown", () => { clearTimeout(holdT); holdT = setTimeout(() => { holdT = 0; skipAll = true; stage.finishNow(); }, HOLD_MS); });
  el.skip.addEventListener("pointerup", () => { if (holdT) { clearTimeout(holdT); holdT = 0; fast = true; } });
  el.skip.addEventListener("pointercancel", () => { clearTimeout(holdT); holdT = 0; });

  function floatNum(uid, text, cls, icon) {
    const p = pointOf(uid); if (!p) return; const n = document.createElement("div"); n.className = "float-num " + cls; n.textContent = text; if (icon) n.insertAdjacentHTML("afterbegin", statusIcon(icon));
    n.style.left = p.x + "px"; n.style.top = Math.max(p.y - 26, 104) + "px"; root.appendChild(n); setTimeout(() => n.remove(), 950);
  }
  /* 동료에게 건넨 것(battle.js 합동 연타·맡겨 두기·빌려주기) */
  const partyWord = f => f.kind === "relay" ? `이어받음 ${f.type} ${f.n}` : f.kind === "entrust" ? `맡김 ${f.type} ${f.n}` : f.kind === "claim" ? `찾아감 +${f.n}` : f.kind === "lend" ? "덮인 사본" : f.kind === "open" ? "사본 펼침" : f.kind === "gone" ? "사본 사라짐" : "";
  async function runOpen() {
    if (busy || B().phase !== "assign") return;
    if (!G.battle.ready()) { setMsg("대상을 정하지 않은 주사위가 있어", "bad", 2400); return; }
    const plan = G.battle.plan();
    const R = G.battle.stepBegin(); if (!R) return;
    busy = true; fast = false; skipAll = false; sel = null; selCard = null; el.learn.classList.remove("on"); hideInfo();
    const before = chipRects(); barSnap = snapUnits(); render();
    renderStack(plan); el.dice.hidden = true; placeStack(); flip(before);   /* 개막: 남은 주사위가 모두 바닥 더미로 */
    for (;;) {
      const before = snapUnits();
      const ev = G.battle.stepNext(R); if (!ev) break;
      if (ev.kind === "skip") continue;
      if (skipAll) { barSnap = null; continue; }
      if (ev.kind === "entrust") {   /* 맡겨 두기: 치지 않고 값만 남긴다 → 발밑 고리 반짝 + 머리 위 값 */
        for (const f of ev.fx.filter(partyWord)) { sfx.tap(); if (stage.flashUnit) stage.flashUnit(f.unit); floatNum(f.unit, partyWord(f), "fx"); }
        barSnap = null; renderBars(); if (ev.fx.length) { await new Promise(r => setTimeout(r, fast ? 120 : 420)); if (!alive) return; } continue; }
      barSnap = before; renderBars(barSnap);
      /* 바닥 더미에서 지금 교환의 줄을 치운다(남은 줄이 다음 순서) */
      const at = plan.findIndex(r => (r.a.unit === ev.a.unit && r.a.die === ev.a.die) || (r.b && ev.b && r.b.unit === ev.a.unit && r.b.die === ev.a.die));
      if (at >= 0) plan.splice(0, at + 1); renderStack(plan); placeStack();
      /* 흐트러진 적 상대 방어·회피만 남은 교환(ev.idle): 합 패널·무대 연출 없이 넘긴다. 책장 효과 표시(아래 fx)는 그대로 */
      for (const x of [ev.a, ev.b]) if (x && x.unit && x.unit[0] === "e" && isBig(x.card, x.unit) && stage.setCharging) stage.setCharging(x.unit, false);   /* 일격이 나간다 */
      if (!ev.idle) { sfx.clash(); showClash(ev, fast); }
      if (!ev.idle) try { await stage.play(ev, { fast: fast || skipAll, final: G.battle.outcome === "win", onStep: i => revealClash(i), onCue: n => sfx[n] && sfx[n](), onHit: i => {
        const s = ev.steps[i]; if (!s || !s.dmg) return; const side = (B().units.find(u => u.id === s.dmg.unit) || {}).side;
        const hu = B().units.find(u => u.id === s.dmg.unit), hd = s[(s.winner === "b" ? "b" : "a") + "Die"], hr = hu && hu.maxHp ? (s.dmg.hp || 0) / hu.maxHp : 0;
        sfx.hit(hd && hd.type, Math.min(1, hr / HEAVY_HIT), hr >= HEAVY_HIT); if (s.dmg.hp) floatNum(s.dmg.unit, "-" + s.dmg.hp, "hp" + (side === "ally" ? " ally" : "")); if (s.dmg.stagger) floatNum(s.dmg.unit, "-" + s.dmg.stagger, "st");
        barSnap = null; renderBars(); } });
      } catch (e) { console.warn("[battle] 연출 오류 — 건너뛰고 계속", e); }
      if (!ev.idle) revealClash(); barSnap = null; renderBars();
      if (!skipAll) glintGifts(ev.giftPings);
      if (window.__verdictHold && !ev.idle && (window.__verdictHold === "relay" ? ev.steps.some(s => (s.aDie && s.aDie.relay) || (s.bDie && s.bDie.relay)) : ev.b)) await new Promise(() => {});   /* 화면 확인용: 합 하나 뒤에서 멈춤(tools/shot.mjs verdict) */
      if (!skipAll) { dropEmo(fast); gmWatch(); }   /* 이 교환에서 생긴 감정 코인 → 빛 / 도주 같은 기믹이 켜졌으면 표시 */
      /* 기믹 발동: 출혈로 잃은 체력, 걸린 상태, 얻은 빛을 머리 위에 잠깐 */
      (ev.fx || []).forEach((f, n) => { const side = (B().units.find(u => u.id === f.unit) || {}).side, txt = f.kind === "bleed" ? `출혈 -${f.hp}` : f.kind === "light" ? `빛 +${f.n}` : f.kind === "nextLight" ? `다음 막 빛 ${f.n > 0 ? "+" : "−"}${Math.abs(f.n)}` : f.kind === "draw" ? `책장 +${f.n}` : f.kind === "place" ? (PLACE_NAME[f.place] || f.place) : f.im && imWord(f) ? imWord(f) : partyWord(f) ? partyWord(f) : f.kind === "boom" ? (f.n > 1 ? `폭주 ×${f.n}` : "폭주!") : `${(ST()[f.status] || {}).name || f.status} ${f.n}`;
        const cls = f.kind === "bleed" ? "hp" + (side === "ally" ? " ally" : "") : "fx" + ((ST()[f.status] || {}).bad || f.kind === "hurt" || f.kind === "jolt" ? " bad" : ""); if (f.im && !skipAll) imFlash(f.im);
        const ic = f.kind === "bleed" ? "bleed" : f.status;
        if (fast || skipAll) floatNum(f.unit, txt, cls, ic); else setTimeout(() => alive && floatNum(f.unit, txt, cls, ic), 140 * n); });
      { const op = (ev.fx || []).find(f => f.kind === "place"); if (op && stage.setPlace) { try { await stage.setPlace(op.place, { fast, skip: skipAll, from: op.unit }); } catch (e) { console.warn(e); } if (!alive) return; renderStatus(); } }
      if ((ev.result && ev.result.staggered || []).length) sfx.stagger();
      if ((ev.result && ev.result.dead || []).some(id => id[0] === "e")) sfx.book();
      if (!alive) return;
    }
    G.battle.stepEnd(R); barSnap = null; hideClash(); renderStack([]);
    await placeEnd(); if (!alive) return;
    if (stage.chargingIds) for (const id of stage.chargingIds()) stage.setCharging(id, false);
    /* 막 끝: 합 치러 나갔던 캐릭터·카메라를 한 번에 제자리로 */
    dropEmo(fast || skipAll);
    if (window.__emoHold) await new Promise(() => {});   /* 화면 확인용: 빛이 바닥에 깔린 채 멈춤(tools/shot.mjs emo) */
    /* 제자리로 걸어가는 동안 바닥의 감정 빛이 각자 발밑 고리로 빨려 든다(고리는 그때 차오름) */
    if (stage.sceneEnd) { try { await Promise.all([stage.sceneEnd({ fast: fast || skipAll }), stage.emoAbsorb ? stage.emoAbsorb({ fast, skip: skipAll }) : null]); } catch (e) { console.warn(e); } if (!alive) return; }
    await gimmickEnd(); if (!alive) return;
    if (stage.syncUnits) stage.syncUnits(B().units);   /* 건너뛴 교환에서 쓰러진 적·흐트러짐까지 무대에 맞춤 */
    if (G.battle.outcome) {
      const result = G.battle.settle();
      busy = true; render();
      await new Promise(r => setTimeout(r, skipAll ? 150 : 700));
      if (alive && onEnd) onEnd(result);
      return;
    }
    busy = false; render(); imShow();
  }
  /* 막 끝 기믹(gimmick.js 규칙): 회복·상태·빛은 머리 위에, 분신·소환은 부모에게서 갈라져 나온다 */
  async function gimmickEnd() {
    const L = G.battle.gmEvents ? G.battle.gmEvents() : []; if (!L.length) return;
    const born = L.filter(f => f.kind === "spawn").map(f => B().units.find(u => u.id === f.unit)).filter(Boolean);
    if (!skipAll) for (const f of L) { const side = (B().units.find(u => u.id === f.unit) || {}).side, good = side === "ally";
      if (f.kind === "heal") floatNum(f.unit, "+" + f.n, "fx" + (good ? "" : " bad")); else if (f.kind === "nextLight") floatNum(f.unit, `다음 막 빛 ${f.n > 0 ? "+" : "−"}${Math.abs(f.n)}`, "fx bad"); else if (f.kind === "give") { const st = ST()[f.status] || {}; floatNum(f.unit, `${st.name || f.status} ${f.n}`, "fx" + (!!st.bad === good ? " bad" : ""), f.status); } }
    if (born.length && stage.addUnits) { if (!skipAll) sfx.clash(); try { await stage.addUnits(born, { fast, skip: skipAll }); } catch (e) { console.warn(e); } }
  }
  /* 아공간 막 끝(핏빛 정원 통행세): 바친 수·면제·못 바침을 머리 위에, 닫히면 꽃이 터지고 원래 무대로 */
  async function placeEnd() {
    const pl = G.battle.place ? G.battle.place() : null, t = pl && pl.last;
    const sync = async () => { if (!stage.place || !stage.setPlace) return; const want = pl && pl.open ? pl.kind : null; if (stage.place() !== want) await stage.setPlace(want, { skip: true }); };
    if (!t || t.scene !== B().scene || t.grace) { await sync(); return; }
    const quick = fast || skipAll;
    if (!skipAll) { for (const p of t.pay || []) floatNum(p.unit, p.exempt ? "면제" : `출혈 ${p.n} 바침`, "fx bad"); for (const id of t.fail || []) floatNum(id, "못 바침", "fx"); }
    try {
      if (stage.placeToll) await stage.placeToll({ pay: (t.pay || []).filter(p => !p.exempt).map(p => p.unit), fail: t.fail, burst: t.burst }, { fast: quick, skip: skipAll });
      if (!skipAll) for (const b of t.burst || []) floatNum(b.unit, "-" + b.hp, "hp");
      if (t.closed && stage.setPlace) await stage.setPlace(null, { fast: quick, skip: skipAll });
    } catch (e) { console.warn(e); }
    await sync(); renderBars(); renderStatus();
  }
  el.open.addEventListener("click", () => { sfx.tap(); runOpen(); });

  /* ---------- 매 프레임: 주사위·화살표를 무대 위치에 붙인다 ---------- */
  /* 연결 표시(2026-12-02 큐 양): 내 주사위를 고르면 그 주사위를 노리는 적 주사위가, 적 주사위를 고르면(정보창) 그 주사위가 노리는 내 주사위가 다른 색(.linked)으로 */
  function markLinks() {
    const st = B(), want = new Set();
    if (st && !busy && st.phase === "assign" && !peek) {
      if (sel) { const su = st.units.find(u => u.id === sel.unit);
        if (su && su.side === "ally") for (const u of st.units) { if (u.side !== "enemy" || u.hp <= 0) continue; u.dice.forEach((d, i) => { if (d.target && d.target.unit === sel.unit && d.target.die === sel.die) want.add(dieKey(u.id, i)); }); } }
      if (el.info.classList.contains("on")) { const eu = st.units.find(u => u.id === el.info.dataset.unit), ed = eu && eu.dice[+el.info.dataset.die];
        if (ed && ed.target && ed.target.die != null) want.add(dieKey(ed.target.unit, ed.target.die)); }
    }
    for (const n of root.querySelectorAll(".speed-die[data-k]")) n.classList.toggle("linked", want.has(n.dataset.k));
  }
  const loop = () => { if (!alive) return; layoutTop(); placeDice(); placeStack(); placeClash(); drawArrows(); markLinks(); raf = requestAnimationFrame(loop); };
  render(); raf = requestAnimationFrame(loop);
  return { render: () => { if (alive) render(); },   /* 화면 밖(API·도구)에서 상태를 바꾼 뒤 다시 그리기 */
    unmount() { alive = false; if (stage.setPlace && stage.place && stage.place()) stage.setPlace(null, { skip: true }); rootAC.abort(); cancelAnimationFrame(raf); if (stage.setArrows) stage.setArrows([]); clearTimeout(msgT); flashT.forEach(clearTimeout); root.innerHTML = ""; delete root.dataset.screen; } };
}
