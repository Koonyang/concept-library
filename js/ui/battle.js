/* 전투 화면(DOM, 무대 위). 규칙은 Game.battle, 그림은 stage.
   mountBattle(root, stage, guestId, {onEnd}) → {unmount()}
   막 진행: 문제 → 답 → 배정(내 주사위 → 책장 → 그 주사위를 상대 주사위·몸으로 끌어다 놓기) → [개막] → 교환마다 stage.play → 다음 막 | 끝(settle → onEnd(result))
   합이 맞물린 주사위 짝은 머리에서 떨어져 가운데 바닥 더미로(아군 왼쪽·적 오른쪽, 먼저 발동하는 짝이 아래). 일방 공격은 머리 위에 남아 화살표로.
   [전황] 수정구슬(배치 중에만)을 누르고 있으면 일방 공격까지 모두 더미로 떨어져 진행 순서를 미리 본다. 개막하면 전부 더미로, 교환마다 한 줄씩 빠짐.
   대상이 있는 내 주사위 탭 = 대상만 해제, 대상 없이 책장만 끼운 주사위 탭 = 책장 해제. 책장을 끼우고 대상이 없는 주사위가 있으면 [개막] 안 됨. 책장 없는 주사위는 개막하면 사라짐
   연출 중: 화면 탭 = 남은 교환 빨리 감기, 450ms 이상 누르기 = 막 끝까지 건너뛰기 */
import { sfx } from "./sfx.js";
import { statusIcon } from "./status-icons.js";
import { playLore, loreOn, LORE_LABEL } from "./lore.js";
import { esc, TYPE_KO, typeIcon } from "./battle-common.js";
import { installImprint } from "./battle-imprint.js";
import { installBoard } from "./battle-board.js";
import { installClash } from "./battle-clash.js";
import { installAssign } from "./battle-assign.js";
import { installOpen } from "./battle-open.js";
import { mountCut } from "./cut.js";

const ENTER_REST_MS = 450;   /* 입장이 끝나고 각인 컷신까지 */
export async function mountBattle(root, stage, guestId, { onEnd, onReady, resume } = {}) {
  const hub = {};   /* 나눈 파일들이 함께 쓰는 것 */
  Object.assign(hub, { root, stage, onEnd, setMsg, renderStatus, render, dropEmo, gmWatch });
  const G = window.Game, B = () => G.battle.state; Object.assign(hub, { G, B });
  const res = resume ? G.battle.resume() : G.battle.begin(guestId, { keep: true });   /* keep: 앱이 꺼져도 이어하기(core/resume.js) */
  if (!res.ok) { root.innerHTML = `<div id="status"><span class="msg bad">${esc(res.why)}</span></div>`; return { unmount() { root.innerHTML = ""; }, error: res.why }; }
  const guest = G.data.GUEST_BY[guestId], floor = G.data.floorStage(guest.floorId);
  root.dataset.screen = "battle"; root.style.setProperty("--accent", floor.accent);
  root.innerHTML = `
    <div id="hud-scrim" aria-hidden="true"></div>
    <div id="hud-bars"><div class="side ally"></div><div class="side enemy"></div></div>
    <svg id="target-arrows" aria-hidden="true"></svg>
    <div id="dice-layer"></div>
    <div id="dice-stack" aria-label="이번 막 합 순서"></div>
    <div id="status"><span class="scene num"></span><span class="sub"><span class="ims"></span><span class="place"></span><span class="flowers" data-peek-tap hidden></span><span class="combo num" hidden></span><span class="msg"></span></span></div>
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
  const $ = s => root.querySelector(s); hub.$ = $;
  const el = { bars: $("#hud-bars"), arrows: $("#target-arrows"), dice: $("#dice-layer"), stack: $("#dice-stack"), orb: $("#btn-orb"), status: $("#status"), learn: $("#learn"), info: $("#enemy-info"), clash: $("#clash-panel"), edge: $("#clash-edge"), q: $("#question"), im: $("#imprint"), hand: $("#hand"), open: $("#btn-open"), skip: $("#skip-layer") }; hub.el = el;
  const rootAC = new AbortController(); hub.rootAC = rootAC;   /* root 는 화면끼리 같이 쓰므로 떠날 때 이 전투의 root 리스너를 뗀다 */
  hub.sel = null; hub.selCard = null; hub.busy = false; hub.alive = true; let raf = 0; hub.barSnap = null; let msgT = 0;

  if (!resume) await stage.setUnits(B().units, guest);
  else {   /* 이어하기: 처음 무리를 세운 뒤 도중에 나타난 적·아공간을 연출 없이 */
    await stage.setUnits(B().units.filter(u => !u.parentId), guest); const born = B().units.filter(u => u.parentId);
    try { if (born.length && stage.addUnits) await stage.addUnits(born, { skip: true }); if (stage.syncUnits) stage.syncUnits(B().units); const pl = G.battle.place(); if (pl && pl.open && stage.setPlace) await stage.setPlace(pl.kind, { skip: true }); } catch (e) { console.warn(e); }
  }
  const uncut = mountCut(root, stage), intro = loreOn() && G.lore ? G.lore.intro(guestId) : null, reads = !!(intro && intro.paras.length);
  const entered = onReady ? onReady(reads) : null; hub.entering = !!(entered && entered.then);   /* 무대가 섰다: 입장 연출이 걷혀도 됨(app.js) */
  /* 손님 이야기: 이 회차의 발현을 처음 만날 때 한 번(1차는 탈출·도서관 상황부터) */
  if (reads) await playLore(root, intro.paras, { eyebrow: intro.act === 1 ? guest.concept : LORE_LABEL.rise(intro.act), cover: G.data.bookCoverSrc(guest) });
  if (reads && stage.enterGo) stage.enterGo(true);   /* 이야기를 다 읽은 다음 등장 */

  /* ---------- 그리기 ---------- */
  const units = side => B().units.filter(u => !side || u.side === side); hub.units = units;
  /* 기믹(2026-11-23): 책장 효과를 카드 한 줄로("적중 [핏방울]3", "반격", "감정2 +3", HTML). 상태는 이름 대신 아이콘(status-icons.js). 자세한 글은 책장을 놓을 때 안내줄에 */
  const ST = () => (G.battle.statusInfo || {}); hub.ST = ST;
  const kw = id => { const n = (ST()[id] || {}).name || id; return statusIcon(id, n) || esc(n); };
  const fxTag = P => G.battle.pageTags(P, kw).join(" · ");
  const PLACE_NAME = { garden: "핏빛 정원", chance: "확률의 방" }; hub.PLACE_NAME = PLACE_NAME;
  /* 곁눈(전설 책장): 누구 곁에 몇 막 남았나. 오답 막엔 토라져 있다. 덱에 그 책장이 있으면 모델을 미리 받는다 */
  let petLoad = false;
  function syncPets() { if (!stage.syncPets || !G.battle.pets) return; const P = G.battle.pets(); if (P.soon && !petLoad) { petLoad = true; stage.preloadPet(); } const q = B().question || {};
    stage.syncPets(P.list.map(x => ({ ...x, sulk: !!q.answered && !q.correct && !x.fresh })), { quick: hub.skipAll }); }
  hub.syncPets = syncPets;
  /* 상태 칩: 이름 대신 아이콘 + 수(2026-12-24), 누르면 이름·효과 쪽지. 켜진 것은 진하게, 다음 막에 켜질 것(pending)은 흐리게 */
  /* 적 기믹 칩(2026-12-16 큐 양: 기믹이 있는지도 모르겠다): 금박 테 칩, 상태마다 모양이 다름(on 진하게 +N · wait 숨 쉬듯 · off 줄 그음 · idle 흐리게). 누르면 쪽지: 조건·효과·정답이면·지금(2026-12-24) */
  const gmOf = uid => (G.battle.gimmicks ? G.battle.gimmicks(uid) : []);
  const gmAdd = uid => gmOf(uid).reduce((t, x) => t + (x.state === "on" ? x.add || 0 : 0), 0); hub.gmAdd = gmAdd;
  const GM_ST = { on: "발동 중", wait: "답 기다림", off: "풀림", idle: "조건 안 맞음" };
  const gmNote = x => `<template class="peek-rich"><div class="gm-note"><p class="hd"><b>${esc(x.name)}</b><span class="s-${x.state}">${GM_ST[x.state] || ""}</span></p><dl>${(x.rows || []).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></div></template>`;
  const gmChips = uid => gmOf(uid).map(x => `<i class="gm gm-${x.state}" data-gm="${x.id}" data-peek="${esc(x.name + " · " + x.text)}" data-peek-tap>${gmNote(x)}${esc(x.name)}${x.state === "on" && x.add ? `<b class="num">+${x.add}</b>` : ""}</i>`).join("");
  const statusChips = uid => { const L = [...(G.battle.marks ? G.battle.marks(uid) : []), ...(G.battle.status ? G.battle.status(uid) : [])], gm = gmChips(uid); if (!L.length && !gm) return "";
    return `<span class="sts">${gm}${L.map(x => `<i class="st-${x.id}${x.bad ? " bad" : ""}${x.pending ? " next" : ""}" data-peek="${esc(`${x.pending ? "다음 막 · " : ""}${x.name} ${x.stacks}\n${x.text || ""}${/[+−]$/.test(x.text || "") ? x.stacks : ""}`)}" data-peek-tap>${statusIcon(x.id, esc(x.name)) || esc(x.name)}<b class="num">${x.stacks}</b></i>`).join("")}</span>`; }; hub.statusChips = statusChips;
  /* 분신·소환된 적은 부모 줄 안에 작게(부모가 쓰러져도 남는 적은 제 줄로) */
  const seenHp = u => { const s = hub.barSnap && hub.barSnap[u.id]; return s ? s.hp : u.hp; };   /* 화면에 보이는 체력: 연출 중엔 아직 안 맞은 모습(막대에서 미리 사라지지 않게) */
  const kidsOf = u => units("enemy").filter(x => x.parentId === u.id && seenHp(x) > 0); hub.kidsOf = kidsOf;
  const isKid = u => !!u.parentId && seenHp(B().units.find(x => x.id === u.parentId) || { hp: 0 }) > 0;
  const standOrder = side => units(side).filter(u => !u.parentId || (!isKid(u) && seenHp(u) > 0)).sort((a, b) => (b.leader ? 1 : 0) - (a.leader ? 1 : 0)); hub.standOrder = standOrder;
  /* 위쪽 체력 띠는 무대에 선 순서대로 왼쪽 → 오른쪽(2026-12-23): 칸 바로 아래쪽에 그 캐릭터가 서 있다. 번호는 그대로 */
  const homeX = u => { const f = stage.figures && stage.figures.get(u.id); return f && f.home ? f.home.x : 0; }; hub.homeX = homeX;
  const noOf = u => { const P = isKid(u) ? units().find(x => x.id === u.parentId) : u; return standOrder(u.side).findIndex(x => x.id === P.id) + 1; }; hub.noOf = noOf;
  const liveAllies = () => units("ally").filter(u => u.hp > 0); hub.liveAllies = liveAllies;
  function setMsg(text, cls, ms) { const m = el.status.querySelector(".msg"); m.textContent = text || ""; m.className = "msg " + (cls || ""); clearTimeout(msgT); if (ms) msgT = setTimeout(() => setMsg(""), ms); }
  /* 열린 아공간 이름: 누르면 그 공간의 효과(2027-01-01 큐 양) */
  const placeChip = kind => { const P = G.data.COMBAT_PAGES.find(p => p.boundary && (p.fx || []).some(f => f.place === kind)), b = P && G.battle.pageBound(P), nm = esc(PLACE_NAME[kind] || kind); if (!b) return nm;
    const terms = G.battle.pageTerms({ ...P, text: b.realm }).map(x => x.k).filter((k, i, a) => k && a.findIndex(o => o && o.id === k.id) === i);
    return `<i class="pl-name" data-peek="${nm}" data-peek-tap><template class="peek-rich"><div class="gm-note"><p class="hd"><b>${nm}</b><span>경계</span></p><dl><dt>효과</dt><dd>${esc(b.realm)}</dd>${terms.map(k => `<dt>${esc(k.name)}</dt><dd>${esc(k.text)}</dd>`).join("")}</dl></div></template>${nm}</i>`; };
  function renderStatus() { const pl = G.battle.place ? G.battle.place() : null; el.status.querySelector(".scene").textContent = `${B().scene}막`; el.status.querySelector(".place").innerHTML = [B().night ? "밤" : "", pl && pl.open ? placeChip(pl.kind) : ""].filter(Boolean).join(" · ");
    /* 거둔 꽃: 무대의 장미는 손패 뒤로 갈 수 있어 수는 늘 여기(2026-12-28) */
    const fl = el.status.querySelector(".flowers"), garden = !!(pl && pl.open && pl.kind === "garden"); fl.hidden = !garden;
    if (garden) { fl.innerHTML = `${statusIcon("flower", "꽃")}<b class="num">${pl.flowers}</b>`; fl.dataset.peek = `꽃 ${pl.flowers}\n닫히면 적마다 피해 ${pl.each}`; }
    /* 연속 정답 콤보: 2부터 보이고, 주사위가 커지는 3부터 강조 */
    const c = G.battle.combo ? G.battle.combo() : 0, ce = el.status.querySelector(".combo"); ce.hidden = c < 2; ce.classList.toggle("hot", c >= 3); ce.textContent = c >= 3 ? `연속 ${c} · 주사위 +1` : `연속 ${c}`; }

  installImprint(hub);   /* 각인: battle-imprint.js */
  installBoard(hub);   /* 막대·주사위·더미·화살표: battle-board.js */
  function renderHand() {
    const st = B(); const show = st.phase === "assign" && !hub.busy;
    el.hand.hidden = !show; el.open.hidden = !show; el.open.disabled = hub.busy;
    el.open.classList.toggle("wait", show && !G.battle.ready());
    el.orb.hidden = !show; if (!show && hub.peek) hub.setPeek(false);
    if (!show) return;
    const uid = (hub.sel && hub.sel.unit) || (liveAllies()[0] || {}).id; if (!uid) return;
    const u = st.units.find(x => x.id === uid), L = G.battle.lightOf ? G.battle.lightOf(uid) : { light: u.light, maxLight: u.maxLight, emotion: u.emotion };
    el.hand.querySelector(".info").innerHTML = `<span class="who">${esc(u.name)}</span><span class="lamps" role="img" aria-label="빛 ${L.light}/${L.maxLight}" title="빛 ${L.light}/${L.maxLight}">${Array.from({ length: L.maxLight }, (_, k) => `<i class="lamp${k < L.light ? " on" : k < L.light + (L.spent || 0) ? " use" : ""}"></i>`).join("")}</span><span class="em">감정 <b class="num">${L.emotion || 0}</b></span>`;
    const selDie = hub.sel && hub.sel.unit === uid ? hub.sel.die : null;   /* 고른 주사위에 이미 책장이 있으면 그 빛을 돌려받는 셈으로 */
    const cards = G.battle.hand(uid), box = el.hand.querySelector(".cards");
    /* 부채꼴: 가운데에서 멀수록 살짝 기울고 내려간다. 장수가 많으면 겹치되 이름·비용·주사위는 보이게(--n 으로 간격 계산) */
    box.style.setProperty("--n", cards.length);
    box.innerHTML = cards.map((cid, k) => { const c = G.battle.cardInfo(cid, uid, selDie) || {}, P = G.data.PAGE_BY[cid] || {};
      const dice = (c.dice || []).map(d => { const ko = d.ko || TYPE_KO[d.type] || d.type; return `<span class="d t-${ko}">${typeIcon(ko)}<b>${d.min}–${d.max}</b>${d.plus ? `<i class="plus num">+${d.plus}</i>` : ""}</span>`; }).join("");
      const dis = c.usable === false ? " disabled" : "", s = hub.selCard === cid ? " sel" : "";
      const tag = fxTag(P);
      const many = (c.dice || []).length >= 3;   /* 주사위 3개 이상: 글자를 줄임. 기믹은 가운데 빈자리에(2026-12-12), 주사위는 맨 아래 */
      return `<button type="button" class="card r-${P.rarity || "N"}${dis}${s}${tag ? " gimmick" : ""}${P.copyOf ? " copy" : ""}${c.fit ? " fit" : ""}${many ? " many" : (c.dice || []).length === 1 ? " one" : ""}" data-card="${esc(cid)}" data-k="${k}" style="--o:${k - (cards.length - 1) / 2}" title="${esc(c.text)}"><span class="cost${c.cost < c.baseCost ? " down" : c.cost > c.baseCost ? " up" : ""}"><i class="lamp on"></i><b>${c.cost}</b>${c.emotionReq ? `<span class="emo">감정 ${c.emotionReq}+</span>` : ""}</span><span class="hd"><span class="nm">${esc(c.name)}</span></span><span class="rule"></span><span class="mid">${tag ? `<em class="fx">${tag}</em>` : (c.dice || []).length === 1 ? (ko => `<span class="t-${ko}">${typeIcon(ko)}</span>`)(c.dice[0].ko || TYPE_KO[c.dice[0].type] || c.dice[0].type) : ""}</span><span class="dice">${dice}</span></button>`; }).join("");
  }

  function renderQuestion() {
    const st = B();
    if (st.phase !== "question" || hub.busy || hub.imT) { el.q.classList.remove("on"); el.q.innerHTML = ""; return; }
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
    if (!hub.alive) return;
    renderStatus(); hub.renderBars(hub.barSnap); if (!hub.imT) hub.renderImprint(); renderQuestion(); renderHand(); hub.renderDice(); hub.drawArrows();
    dropEmo(hub.busy && (hub.fast || hub.skipAll)); gmWatch();
    if (stage.syncEmotion) stage.syncEmotion(B().units); if (stage.syncStatus) stage.syncStatus(B().units); syncPets();   /* 발밑 감정 고리(2026-12-12). 바닥에 빛이 남은 캐릭터는 무대가 막 끝 흡수 때까지 미룬다 */
    el.skip.classList.toggle("on", hub.busy);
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
      if (x.state === "on" && x.add) { const f = B().scene + ":" + k; if (!gmFloated.has(f)) { gmFloated.add(f); hub.floatNum(u.id, `${x.name} +${x.add}`, "fx bad"); } }
      else if (x.state === "off" && (was === "wait" || was === "on")) hub.floatNum(u.id, `${x.name} 풀림`, "fx");
    }
  }
  /* 기프트 발동: 사서 몸에 희미한 빛 한 번(숫자·글자 없음, 2026-12-12) */
  const glintGifts = ids => { for (const id of ids || []) if (stage.giftGlint) stage.giftGlint(id); }; hub.glintGifts = glintGifts;
  /* ---------- 문제 ---------- */
  function submit(correct, shown, typed) {
    if (hub.busy || B().phase !== "question") return;
    const q = G.battle.question();
    G.battle.answer(correct); if (stage.react) stage.react(correct, correct ? 0 : 800);   /* 사서·우두머리의 반응(gestures.js), 막지 않음 */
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
    const heal = B().question && B().question.heal; if (heal) setTimeout(() => hub.alive && hub.floatNum(heal.unit, "+" + heal.hp, "fx"), 300);   /* 헷갈림 쌍: 짝 적이 회복 */
    for (const f of G.battle.partyFx ? G.battle.partyFx() : []) setTimeout(() => { if (!hub.alive) return; hub.floatNum(f.unit, hub.partyWord(f), "fx" + (f.kind === "gone" ? " bad" : "")); hub.partyAct(f, hub.busy || !correct ? [f.unit] : []); }, 300);   /* 덮인 사본이 펼쳐지거나 흩어진다. 오답이면 몸은 책 맞는 동작(wrongBonk) 그대로 */
    hub.sel = hub.firstEmptyDie(); hub.selCard = null; render(); hub.imShow();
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

  installClash(hub);   /* 합 표시: battle-clash.js */
  installAssign(hub);   /* 배정: battle-assign.js */
  installOpen(hub);   /* 개막: battle-open.js */
  /* ---------- 매 프레임: 주사위·화살표를 무대 위치에 붙인다 ---------- */
  /* 연결 표시(2026-12-02 큐 양): 내 주사위를 고르면 그 주사위를 노리는 적 주사위가, 적 주사위를 고르면(정보창) 그 주사위가 노리는 내 주사위가 다른 색(.linked)으로 */
  function markLinks() {
    const st = B(), want = new Set();
    if (st && !hub.busy && st.phase === "assign" && !hub.peek) {
      if (hub.sel) { const su = st.units.find(u => u.id === hub.sel.unit);
        if (su && su.side === "ally") for (const u of st.units) { if (u.side !== "enemy" || u.hp <= 0) continue; u.dice.forEach((d, i) => { if (d.target && d.target.unit === hub.sel.unit && d.target.die === hub.sel.die) want.add(hub.dieKey(u.id, i)); }); } }
      if (el.info.classList.contains("on")) { const eu = st.units.find(u => u.id === el.info.dataset.unit), ed = eu && eu.dice[+el.info.dataset.die];
        if (ed && ed.target && ed.target.die != null) want.add(hub.dieKey(ed.target.unit, ed.target.die)); }
    }
    for (const n of root.querySelectorAll(".speed-die[data-k]")) n.classList.toggle("linked", want.has(n.dataset.k));
  }
  const loop = () => { if (!hub.alive) return; hub.layoutTop(); hub.placeDice(); hub.placeStack(); hub.placeClash(); hub.drawArrows(); markLinks(); raf = requestAnimationFrame(loop); };
  if (resume && B().phase === "assign") hub.sel = hub.firstEmptyDie();
  /* 첫 막부터 각인을 고르는 접대(감정 1단계로 시작하는 장서복): 입장이 끝나고 한숨 돌린 뒤에 카메라가 각인으로 간다(2027-01-01). 그리기가 멈춰도 12초면 고를 수 있게 */
  if (hub.entering) { let t = 0; const go = () => { clearTimeout(t); if (!hub.entering) return; hub.entering = false; if (hub.alive && !hub.imT) hub.renderImprint(); }; t = setTimeout(go, 12000); entered.then(() => setTimeout(go, ENTER_REST_MS)); }
  render(); if (resume) hub.imShow(); raf = requestAnimationFrame(loop);
  return { render: () => { if (hub.alive) render(); },   /* 화면 밖(API·도구)에서 상태를 바꾼 뒤 다시 그리기 */
    unmount() { hub.alive = false; hub.imCutStop(); uncut(); if (stage.setPlace && stage.place && stage.place()) stage.setPlace(null, { skip: true }); rootAC.abort(); cancelAnimationFrame(raf); if (stage.setArrows) stage.setArrows([]); clearTimeout(msgT); hub.flashT.forEach(clearTimeout); root.innerHTML = ""; delete root.dataset.screen; } };
}
