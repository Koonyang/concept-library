/* 평면 화면 3개(층 고르기·손님 고르기·결과). 각 함수는 root 를 채우고 이벤트를 붙인다. 규칙은 Game, 이동은 nav 콜백. */
import { starFx, marksOf } from "./star-fx.js";
import { sfx } from "./sfx.js";
import { change } from "./motion.js";
import { entryOf, rarOf, rarTag } from "./pageinfo.js";
import { playLore, loreOn, LORE_LABEL, coverWrap } from "./lore.js";
/* 제목 로고(2026-12-17): 앱 아이콘과 같은 표식(둥근 서고 + 빛) + 금박 글자, "의"는 작게 */
const LOGO = `<h1 class="logo" aria-label="개념의 서고"><img class="logo-mark" src="assets/icons/mark.svg" alt="" width="26" height="26"><span class="logo-word" aria-hidden="true">개념<span class="logo-p">의</span>서고</span></h1>`;
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const G = () => window.Game;
const coverUrl = g => G().data.bookCoverSrc(g);

function guestsOf(floorId) { return G().data.WEAK_POINTS.filter(g => g.floorId === floorId); }
/* 숙달 별(★1~3) 글자. 0이면 빈 글자 */
/* 이 손님 책을 태워 얻을 수 있는 책장·장서복마다 ●(가짐)/○(아직) (2026-11-28 큐 양: 난이도 표기 대신) */
const gotDots = id => { let pool = []; try { pool = G().books.pool(id) || []; } catch (e) {}
  if (!pool.length) return ""; const n = pool.filter(e => e.count > 0).length;
  return `<span class="got" aria-label="책장 ${n}/${pool.length} 얻음">${pool.map(e => e.count > 0 ? "●" : "○").join("")}</span> · `; };
const starsTxt = n => n > 0 ? "★".repeat(n) + "☆".repeat(3 - n) : "";
const masteryOf = id => { try { return G().mastery(id); } catch (e) { return { stars: 0, dueNow: false }; } };
const done = g => G().save.conqueredIds.includes(g.id);

/* 보스 카드(2026-12-02): 하위 손님 책을 모두 모으기 전엔 잠김(각 책 완성 여부 ●/○), 열리면 금빛 */
function bossCard(g, ready, fresh) {
  const isDone = done(g), m = g._m || { stars: 0 }, b = G().books.shown(g.id);
  return `<button type="button" class="guest-card has-peek boss${isDone ? " done" : ""}${fresh ? " fresh" : ""}" data-guest="${g.id}">
    ${coverWrap(`<img class="cover" src="${coverUrl(g)}" alt="" width="44" height="56" loading="lazy">`, m)}
    <span class="boss-tag">보스</span>
    <span class="txt"><span class="nm">${esc(g.concept)}${m.stars ? ` <span class="stars" aria-label="숙달 ${m.stars}">${starsTxt(m.stars)}</span>` : ""}</span><span class="sub">${gotDots(g.id).replace(/ · $/, "")}<span class="peek">${isDone ? "책이 됨 · 회상" : "합쳐진 책 · 보스"}</span></span></span>
    ${b ? `<span class="books num">${b}<small>권</small></span>` : ""}</button>`;
}

/* ---------- 첫 화면(2026-12-05 큐 양): 들어오자마자 층 카드가 늘어져 있지 않게, 무대와 제목만.
   층 카드는 책갈피 메뉴의 [접대]를 눌러야 나온다 ---------- */
export function renderHome(root, nav) {
  root.dataset.screen = "home"; root.style.removeProperty("--accent");
  const R = G().battle.resumable();   /* 도중에 꺼진 접대(core/resume.js) */
  root.innerHTML = `<header class="lobby-head">${LOGO}</header><button type="button" id="btn-own">${G().own.on ? "손님 만들기" : "내 공부로 하기"}</button>${R ? `<button type="button" id="btn-resume"><b>이어하기</b><span>${esc(R.concept)}</span><span class="num">${R.scene}막</span></button>` : ""}`;
  if (R) root.querySelector("#btn-resume").addEventListener("click", () => nav.resume());
  root.querySelector("#btn-own").addEventListener("click", () => nav.own());
}

/* 복습 접대(2026-12-23): 층 안내판의 맨 아랫줄. 책이 된 손님의 문제가 모자라면 안 보인다 */
function reviewRow(ready) {
  const R = G().review && G().review.info(); if (!R || !R.open) return "";
  return `<button type="button" class="review-card"${ready ? "" : " disabled"}>
    <span class="nm">복습</span>${R.reward ? `<span class="gain num">책 +1</span>` : ""}<span class="prog num">${R.due}<small>문제</small></span></button>`;
}

/* ---------- 층 고르기(2026-12-25): 왼쪽 안내판 하나에 층마다 한 줄, 오른쪽 무대엔 접대에 나갈 사서들 ---------- */
export function renderFloors(root, nav) {
  const D = G().data;
  root.dataset.screen = "floors"; root.style.removeProperty("--accent");
  const ready = G().deck.ready();
  root.innerHTML = `
    <header class="lobby-head">${LOGO}</header>
    ${ready ? "" : `<p class="notice">책장이 ${D.DECK_MIN}장 이상 있어야 접대할 수 있어</p>`}
    <div class="floor-row">${D.FLOORS.map(f => { const gs = guestsOf(f.id), n = gs.filter(done).length, st = D.floorStage(f.id);
      return `<button type="button" class="floor-card has-peek" data-floor="${f.id}" style="--fa:${st.accent}">
        <span class="mood peek">${D.FLOOR_KIND_NAME[st.kind] || ""}</span>
        <span class="nm">${esc(f.name.replace(/ · 예시$/, ""))}</span><span class="sub peek">${esc(f.subject)}</span>
        <span class="motto peek">${esc(f.motto || "")}</span>
        <span class="prog num">${n}<small> / ${gs.length}</small></span></button>`; }).join("")}${reviewRow(ready)}</div>`;
  root.querySelector(".floor-row").addEventListener("click", e => { const c = e.target.closest(".floor-card, .review-card"); if (!c) return; if (c.dataset.floor) nav.floor(c.dataset.floor); else nav.battle(G().review.id); });
  root.querySelector(".floor-row").addEventListener("pointerover", e => { const c = e.target.closest(".floor-card"); if (c && nav.preview) nav.preview(c.dataset.floor); });
}

/* ---------- 손님 고르기 ---------- */
/* 손님을 누르면 바로 시작하지 않고 손님 정보 탭(적 무리·문항·내성·보상)을 먼저 연다(2026-12-02 큐 양). 거기서 [접대 시작].
   보스의 하위 손님은 목록에서 빠지고, 보스 정보 탭 아래 "서랍"에 모여 거기서 고르면 그 손님 정보 탭이 열린다. */
const TIER_X = t => (G().data.TIER || {})[t];
const rchip = (type, tier) => `<span class="rchip" data-t="${tier}">${type} <b>×${TIER_X(tier)}</b><i>${tier}</i></span>`;
const guestById = id => G().data.GUEST_BY[id];
function loreSection(gid) {
  const L = (G().lore && G().lore.book(gid)) || []; if (!L.length) return "";
  const lab = e => e.k === "rise" ? LORE_LABEL.rise(e.act) : e.k === "seal" ? LORE_LABEL.seal(e.act) : LORE_LABEL[e.k];
  return `<section class="lore-book"><h3>기록</h3>${L.map(e => `<div class="lore-part ${e.k}"><h4>${esc(lab(e))}</h4>${e.paras.map(p => `<p>${esc(p)}</p>`).join("")}</div>`).join("")}</section>`;
}
/* 개념 지도: 이 손님이 묻는 개념과 익힌 정도(흐린 점 안 풂 · 빈 원 약함 · 반원 익히는 중 · 찬 원 익힘). 푼 개념은 누르면 도서관 [개념] 으로 */
export const conceptMark = st => `<i class="cm ${st || "none"}" aria-label="${{ weak: "약함", mid: "익히는 중", solid: "익힘" }[st] || "안 풂"}"></i>`;
const conceptSection = gid => { const L = G().concepts.of(gid); return L.length ? `<section><h3>개념</h3><p class="cc-row">${L.map(c => `<button type="button" class="cc" data-concept="${c.id}"${c.st ? "" : " disabled"}>${conceptMark(c.st)}${esc(c.name)}</button>`).join("")}</p></section>` : ""; };
export function renderGuests(root, floorId, nav, openId, stage) {
  const D = G().data, f = D.FLOORS.find(x => x.id === floorId), st = D.floorStage(floorId), ready = G().deck.ready();
  root.dataset.screen = "guests"; root.style.setProperty("--accent", st.accent);
  /* 다시 찾아온 손님을 앞으로(그 안에서는 원래 순서). 보스의 하위 손님은 목록에서 뺀다 */
  /* 보스가 잠겨 있는 동안(또는 합쳐짐 연출 전)엔 하위 손님 셋이 그대로 목록에 나오고 보스는 안 보인다. 연출 뒤엔 보스만 나오고 하위 손님은 서랍으로 */
  const shown = g => G().boss.shown(g.id);
  const gs = guestsOf(floorId).filter(g => g.boss ? shown(g) : !(G().boss.of(g.id) && shown(G().boss.of(g.id)))).map((g, i) => ({ g, i, m: masteryOf(g.id) })).sort((a, b) => (b.m.dueNow - a.m.dueNow) || a.i - b.i).map(x => Object.assign(x.g, { _m: x.m }));
  let view = openId && guestById(openId) ? { id: openId, from: null } : null;
  const head = back => `<header class="lobby-head"><button id="btn-back" type="button" aria-label="${back}">←</button><div><h1>${esc(f.name)}</h1><p>${esc(f.subject)}</p></div></header>`;

  /* 보스의 낌새: 같은 보스로 묶인 책은 같은 색 실로 매여 있다(완성한 책만 빛남). 색은 층 안 보스 차례 */
  const bosses = guestsOf(floorId).filter(g => g.boss), hintOf = b => { const h = b && G().boss.hint(b.id); return h && { ...h, c: bosses.indexOf(b) % 4 }; };
  const thread = g => { const h = hintOf(G().boss.of(g.id)); return h ? `<i class="thread t${h.c}${h.done.includes(g.id) ? " lit" : ""}"></i>` : ""; };
  const veilCard = h => `<div class="veil-card t${h.c}" role="img" aria-label="가려진 책, ${h.total}권 중 ${h.done.length}권 완성"><span class="veil-book">${Array.from({ length: h.total }, (_, i) => `<i${i < h.done.length ? ' class="lit"' : ""}></i>`).join("")}</span><span class="nm">???</span></div>`;
  function drawList(fresh) {
    root.innerHTML = `${head("층으로")}${fresh ? `<p class="merge-banner">책 세 권이 합쳐져 「${esc(fresh.concept)}」 보스가 나타났어</p>` : ""}
      ${ready ? "" : `<p class="notice">책장이 ${D.DECK_MIN}장 이상 있어야 접대할 수 있어</p>`}
      <div class="guest-grid">${gs.map(g => g.boss ? bossCard(g, ready, fresh && fresh.id === g.id) : guestCard(g, ready)).join("")}${bosses.map(hintOf).filter(h => h && h.near).map(veilCard).join("")}</div>`;
    root.querySelector("#btn-back").addEventListener("click", () => nav.floors("back"));
    root.querySelector(".guest-grid").addEventListener("click", e => { const c = e.target.closest(".guest-card"); if (c) { view = { id: c.dataset.guest, from: null }; sfx.guest(); change(root, "in", draw); } });
  }
  function guestCard(g, ready) {
    const b = G().books.shown(g.id), isDone = done(g);
    return `<button type="button" class="guest-card has-peek${isDone ? " done" : ""}${g._m.stars ? " starred" : ""}" data-guest="${g.id}">
      ${coverWrap(`<img class="cover" src="${coverUrl(g)}" alt="" width="44" height="56" loading="lazy">`, g._m)}${thread(g)}
      ${g._m.dueNow ? `<span class="revisit">다시 찾아옴</span>` : ""}
      <span class="txt"><span class="nm">${esc(g.concept)}${g._m.stars ? ` <span class="stars" aria-label="숙달 ${g._m.stars}">${starsTxt(g._m.stars)}</span>` : ""}</span><span class="sub">${gotDots(g.id).replace(/ · $/, "")}<span class="peek">${isDone ? "책이 됨 · 회상" : "새 손님"}</span></span></span>
      ${b ? `<span class="books num">${b}<small>권</small></span>` : ""}</button>`;
  }
  /* 정보 탭 */
  function drawDetail() {
    const g = guestById(view.id), I = G().guestInfo(view.id), m = masteryOf(g.id), isDone = done(g), isBoss = !!g.boss;
    if (stage && stage.preloadGuest) stage.preloadGuest(g);   /* 적 모델을 미리: 전투가 열릴 때 이미 와 있게 */
    const open = !isBoss || G().boss.open(g.id), pool = (() => { try { return G().books.pool(g.id) || []; } catch (e) { return []; } })();
    const poolTx = pool.map(e => { if (e.count < 1) return `<span class="pl unk">○ ???</span>`;   /* 아직 못 얻은 것은 이름·등급을 가린다(2026-12-24 큐 양) */
      const own = e.count >= e.cap, P = entryOf(e), leg = rarOf(e) === "L";
      return `<span class="pl${own ? " own" : " half"}${leg ? " legend" : ""}">${own ? "●" : "◐"} ${esc(P ? P.name : e.id)} ${rarTag(rarOf(e))}</span>`; }).join("");
    const parts = isBoss ? G().boss.parts(g.id) : [];
    root.innerHTML = `${head(view.from ? "보스로" : "손님 목록으로")}
      <div class="guest-detail${isBoss ? " boss" : ""}">
        <div class="gd-top">${coverWrap(`<img class="cover" src="${coverUrl(g)}" alt="" width="54" height="69">`, m)}
          <div class="gd-title"><h2>${esc(g.concept)}${m.stars ? ` <span class="stars" aria-label="숙달 ${m.stars}">${starsTxt(m.stars)}</span>` : ""}</h2>
            <p class="sub">${esc(g.subject)}${I.sourceNote ? " · " + esc(I.sourceNote) : ""}</p>
            <p class="chips"><span>문항 <b class="num">${I.questions}</b></span><span>핵심 <b class="num">${I.keyQuestions}</b></span><span>적 <b class="num">${I.enemies.length}</b>명</span>${isBoss ? `<span class="bossflag">보스</span>` : ""}${isDone ? `<span>책이 됨</span>` : ""}</p></div></div>
        <div class="gd-scroll">
          <section><h3>내성</h3><div class="rrow">${Object.entries(I.resist.hp).map(([t, k]) => rchip(t, k)).join("")}</div></section>
          <section><h3>적 무리</h3><ul class="foes">${I.enemies.map(e => `<li${e.leader ? ' class="lead"' : ""}><b>${esc(e.name)}</b>${e.leader ? `<em>우두머리</em>` : ""}<span>${esc(e.topic || "")} · ${e.questions}문항</span></li>`).join("")}</ul>${I.big ? `<p class="mini">큰 공격 ★ 「${esc(I.big)}」</p>` : ""}</section>
          ${isBoss ? `<section class="drawer"><h3>합쳐진 책</h3>
            ${parts.map(p => { const pg = guestById(p.id), pm = masteryOf(p.id);
              return `<button type="button" class="drawer-row${p.maxed ? " maxed" : ""}" data-part="${p.id}"><img src="${coverUrl(pg)}" alt="" width="22" height="28"><span class="nm">${esc(pg.concept)}${pm.stars ? ` <span class="stars">${starsTxt(pm.stars)}</span>` : ""}</span><span class="st">${p.maxed ? "책 완성" : gotDots(p.id).replace(/ · $/, "")}</span></button>`; }).join("")}</section>` : ""}
          ${conceptSection(g.id)}
          <section><h3>보상</h3><p class="pool-tx">${poolTx || "—"}</p>${I.gifts ? `<p class="mini">에고 기프트 ${I.gifts}종이 나올 수 있어</p>` : isBoss ? `<p class="mini">하위 손님들의 에고 기프트</p>` : ""}</section>
          <p class="expl">${esc(I.explanation)}</p>
          ${loreSection(g.id)}
        </div>
        <div class="gd-acts"><button type="button" id="btn-deck">덱 편성</button>
          <button type="button" id="btn-go" class="primary"${ready && open ? "" : " disabled"}>${!open ? "하위 손님 책을 모두 모으면 열려" : isDone ? "회상 시작" : "접대 시작"}</button></div>
      </div>`;
    root.querySelector("#btn-back").addEventListener("click", () => { view = view.from ? { id: view.from, from: null } : null; sfx.back(); change(root, "out", draw); });
    root.querySelector("#btn-go").addEventListener("click", () => nav.battle(view.id));
    root.querySelector("#btn-deck").addEventListener("click", () => nav.library("deck"));
    root.querySelectorAll(".cc").forEach(b => b.addEventListener("click", () => nav.library("concepts", b.dataset.concept)));
    root.querySelectorAll(".drawer-row").forEach(r => r.addEventListener("click", () => { view = { id: r.dataset.part, from: view.id }; sfx.guest(); change(root, "in", draw); }));
  }
  function draw() { view ? drawDetail() : drawList(); }
  /* 조건이 갖춰졌는데 아직 못 본 보스: 책 셋이 펼쳐져 낱장이 합쳐지고 한 권의 보스 책이 되는 연출 → 보스가 목록에 나타난다(한 번만) */
  const pend = guestsOf(floorId).find(g => g.boss && G().boss.pending(g.id));
  if (pend && !view) mergeScene(pend); else draw();
  async function mergeScene(boss) {
    const abs = g => new URL(coverUrl(g), document.baseURI).href;
    root.innerHTML = `${head("층으로")}<div id="merge-skip"></div>`;
    root.querySelector("#btn-back").addEventListener("click", () => nav.floors("back"));
    root.querySelector("#merge-skip").addEventListener("pointerdown", () => stage && stage.finishNow && stage.finishNow());
    if (stage && stage.mergeBooks) { const hush = sfx.merge(), skip = root.querySelector("#merge-skip"); skip.addEventListener("pointerdown", hush); try { await stage.mergeBooks({ covers: G().boss.parts(boss.id).map(p => abs(guestById(p.id))), boss: abs(boss) }); } catch (e) { console.warn("[guests] 합쳐짐 연출 오류", e); } }
    if (!root.isConnected || root.dataset.screen !== "guests") return;
    G().boss.markMerged(boss.id);
    const gsNow = guestsOf(floorId).filter(g => g.boss ? shown(g) : !(G().boss.of(g.id) && shown(G().boss.of(g.id)))).map((g, i) => ({ g, i, m: masteryOf(g.id) })).map(x => Object.assign(x.g, { _m: x.m }));
    gs.length = 0; gs.push(...gsNow); drawList(boss);
  }
}

/* ---------- 결과의 별(2027-01-02 큐 양: 받았는지 못 받았는지 쉽게) ----------
   별은 거푸집: 정답률만큼 금빛이 차오르고, 기준에 닿으면 박힌다. 모자라면 찬 만큼 식어 잿빛으로 남는다. 받은 별로 달라진 각인은 오른쪽 책장에 바뀐 숫자만 짚어 보인다 */
const ORD = ["첫 번째", "두 번째", "세 번째"], pct = x => Math.floor(x * 100 + 1e-6);
function starState(r) {
  const m = r.won && r.mastery; if (!m) return null;
  if (m.after > m.before) return { kind: "gain", i: m.after - 1, f: 1, say: `${ORD[m.after - 1]} 별`, sub: m.before && m.acc != null ? `정답률 ${pct(m.acc)}%` : "" };
  if (m.after >= 3) return { kind: "max", i: -1, f: 0, say: "별을 모두 받은 책", sub: "" };
  if (m.from) { const d = new Date(m.from + 36e5 - 1); return { kind: "wait", i: -1, f: 0, say: "아직 별을 받을 수 없어", sub: `${d.getMonth() + 1}월 ${d.getDate()}일 ${d.getHours()}시부터` }; }
  return m.need ? { kind: "short", i: m.after, f: Math.min(.94, (m.acc || 0) / m.need), say: "별을 받지 못했어", sub: `정답률 ${pct(m.acc || 0)}% · ${pct(m.need)}%부터` } : null;
}
function starRow(r, s) {
  if (!s) return ""; const n = r.mastery.after;
  return `<div class="star-row ${s.kind}" aria-label="숙달 ${n}">${[0, 1, 2].map(k => `<span class="st${k === s.i ? (s.kind === "gain" ? " on new" : " part") : k < n ? " on" : ""}"${k === s.i ? ` style="--f:${s.f.toFixed(3)}"` : ""}><i class="cup"><i class="fl"></i></i></span>`).join("")}<span class="say"><b>${s.say}</b>${s.sub ? `<small class="num">${s.sub}</small>` : ""}</span></div>`;
}
/* 전·뒤 글이 숫자만 다르면 그 숫자만 2 → 3, 아니면 뒤 글 통째로 */
function numDiff(was, now) {
  const re = /([+−]?\d+)/, a = was.split(re), b = now.split(re); if (a.length !== b.length || a.some((x, i) => i % 2 === 0 && x !== b[i])) return `<em>${esc(now)}</em>`;
  return b.map((x, i) => x === a[i] ? esc(x) : `<span class="ch"><s>${esc(a[i])}</s><i>→</i><em>${esc(x)}</em></span>`).join("");
}
function imprintGain(r, g) {
  const m = r.mastery, C = G().imprint && G().imprint.change(r.guestId, m.before, m.after); if (!C) return ""; let n = 0;
  const line = x => `<p class="${x.bad ? "bad" : ""}${x.now ? "" : " gone"}" style="--d:${n++}">${x.now == null ? `<s>${esc(x.was)}</s>` : x.was == null ? (m.before ? `<em>${esc(x.now)}</em>` : esc(x.now)) : numDiff(x.was, x.now)}</p>`;
  const part = (side, name) => { const L = C.rows.filter(x => x.side === side); return L.length ? `<div class="${side}"><small>${name}</small>${L.map(line).join("")}</div>` : ""; };
  return `<div class="im-gain"><header><small>${m.before ? "각인" : "새 각인"}</small><b>${esc(C.name)}</b></header>${C.rows.length ? part("good", "각인 면") + part("stain", "얼룩 면") : `<p class="same">이번 별로는 달라지지 않았어</p>`}</div>`;
}
/* 연출: 별은 star-fx.js 캔버스, 글·각인 책장은 CSS(.play, 별이 맺히는 때 --L 기준). 벗기면 끝 모습. 아무 데나 누르면 바로 끝 */
function playStars(root, r, s) {
  const box = root.querySelector("#result"); if (!/gain|short/.test(s.kind) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const fx = starFx(box, { marks: marksOf(r), gain: s.kind === "gain", f: s.f }); if (!fx) return;
  const T = [], end = () => { T.forEach(clearTimeout); fx.end(); box.classList.remove("play"); box.removeEventListener("pointerdown", end, true); }, at = (t, f) => T.push(setTimeout(() => box.isConnected && f(), t * 1000));
  box.style.setProperty("--L", fx.land + "s"); box.classList.add("play"); box._stars = { end, draw: fx.draw };
  fx.hits.forEach(h => at(h.t, () => sfx.starDrop(h.k))); at(fx.land, () => s.kind === "gain" ? sfx.starSet() : sfx.starFade()); at(fx.land + 2.4, end); box.addEventListener("pointerdown", end, true);
}

/* ---------- 결과 (80% 이상 불투명한 검은 화면) ---------- */
export function renderResult(root, r, nav) {
  const D = G().data, g = D.GUEST_BY[r.guestId];
  root.dataset.screen = "result";
  /* 별이 올랐으면 그 회차의 잠재움·각인 이야기를 먼저(탭으로 넘기고 길게 눌러 건너뜀) */
  const seal = r.won && r.mastery && r.mastery.after > r.mastery.before && loreOn() && G().lore ? G().lore.seal(r.guestId, r.mastery.after) : null;
  if (seal && seal.paras.length && !r._lored) {
    root.innerHTML = "";
    playLore(root, seal.paras, { eyebrow: LORE_LABEL.seal(seal.act), cover: coverUrl(g) }).then(() => { if (root.dataset.screen === "result") renderResult(root, { ...r, _lored: true }, nav); });
    return;
  }
  if (r.review) return renderReviewResult(root, r, nav);
  const gifts = (r.gifts || []).map(x => `<li><b>${esc(x.libName)}</b> · 에고 기프트 <span>${esc(x.item.name)}</span> <small>${esc(x.item.slot)}</small></li>`).join("");
  const st = starState(r), im = st && st.kind === "gain" ? imprintGain(r, g) : "";
  const body = r.won
    ? `${coverWrap(`<img class="cover big" src="${coverUrl(g)}" alt="${esc(g.concept)} 책 표지" width="120" height="152">`, r.won ? { stars: r.mastery ? r.mastery.after : 0 } : null)}
       <div class="txt"><p class="eyebrow">${r.isRecall ? "회상 완료" : "접대 완료"}</p><h1>${esc(g.concept)}</h1>
       <p>${r.isRecall ? "다시 한 번 손님을 책으로 돌려보냈어." : "손님이 서고의 책이 됐어."}</p>
       ${starRow(r, st)}
       <ul class="gains"><li><b>책</b> · ${esc(g.concept)} ×${r.bookGain} <small>보유 ${r.books}권</small></li>${gifts || `<li class="muted">이번엔 기프트가 떨어지지 않았어</li>`}</ul>
       <p class="score num">정답 ${r.correct}/${r.total}</p></div>${im}`
    : `<div class="txt"><p class="eyebrow bad">접대 실패</p><h1>접대가 꺾였어</h1>
       <p class="expl">${esc(r.explanation)}</p><p class="score num">정답 ${r.correct}/${r.total}</p></div>`;
  const next = G().battle.nextGuest(r.guestId);
  root.innerHTML = `<div id="result" class="${r.won ? "won" : "lost"}${st ? " s-" + st.kind : ""}${im ? " has-im" : ""}"><div class="rcard">${body}
    <div class="acts">${r.won && r.books > 0 ? `<button id="btn-burn" type="button">도서관에서 소각</button>` : ""}<button id="btn-retry" type="button">다시 접대</button>${r.won && next ? `<button id="btn-next" type="button">다음 손님</button>` : ""}<button id="btn-floors" type="button" class="primary">층으로</button></div></div></div>`;
  if (st) playStars(root, r, st);
  root.querySelector("#btn-retry").addEventListener("click", () => nav.battle(r.guestId));
  const bb = root.querySelector("#btn-burn"); if (bb) bb.addEventListener("click", () => nav.library("books", r.guestId));
  root.querySelector("#btn-floors").addEventListener("click", () => nav.floors());
  const nb = root.querySelector("#btn-next"); if (nb) nb.addEventListener("click", () => nav.battle(next.id));
}
/* 복습 결과: 맞힌 수, 또 틀린 개념, 받은 책 */
function renderReviewResult(root, r, nav) {
  const of = r.bookOf && G().data.GUEST_BY[r.bookOf];
  root.innerHTML = `<div id="result" class="${r.won ? "won" : "lost"} review"><div class="rcard">
    ${of ? coverWrap(`<img class="cover big" src="${coverUrl(of)}" alt="" width="120" height="152">`, null) : ""}
    <div class="txt"><p class="eyebrow${r.won ? "" : " bad"}">${r.won ? "복습 완료" : "복습 중단"}</p><h1 class="num">${r.correct} / ${r.total}</h1>
      <ul class="gains">${of ? `<li><b>책</b> · ${esc(of.concept)} ×${r.bookGain} <small>보유 ${r.books}권</small></li>` : ""}
      ${r.wrong.length ? `<li><b>틀린 개념</b> · ${r.wrong.map(esc).join(" · ")}</li>` : ""}<li><b>남은 복습</b> · <span class="num">${r.due}</span>문제</li></ul></div>
    <div class="acts">${of && r.books > 0 ? `<button id="btn-burn" type="button">도서관에서 소각</button>` : ""}<button id="btn-retry" type="button">이어서 복습</button><button id="btn-floors" type="button" class="primary">층으로</button></div></div></div>`;
  root.querySelector("#btn-retry").addEventListener("click", () => nav.battle(r.guestId));
  const bb = root.querySelector("#btn-burn"); if (bb) bb.addEventListener("click", () => nav.library("books", r.bookOf));
  root.querySelector("#btn-floors").addEventListener("click", () => nav.floors());
}
