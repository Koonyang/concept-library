/* 전투 화면 — 각인 고르기(battle.js 가 부름). 컷신 그림은 js/stage/choose.js */
import { sfx } from "./sfx.js";
import { coverWrap } from "./lore.js";
import { burnPick, pickUp, putDown, PICK_MS } from "./motion.js";
import { esc } from "./battle-common.js";

export function installImprint(hub) {
  Object.assign(hub, { renderImprint, imShow });
  /* ---------- 각인(2026-12-24, js/core/imprint.js): 감정이 차면 문제 자리에 책이 펼쳐진다. 한 권을 탭하면 바로 문제로. 고른 책은 막 아래 작은 표지로 남고 누르면 효과 쪽지 ---------- */
  const imTx = c => `${c.text.map(t => `<p>${esc(t)}</p>`).join("")}${c.bad.map(t => `<p class="bad">${esc(t)}</p>`).join("")}`;
  const imCover = c => esc(new URL("../../" + hub.G.data.bookCoverSrc(hub.G.data.GUEST_BY[c.id]), import.meta.url).href);
  let imKey = ""; hub.imT = 0;
  function renderImprint() {
    const I = hub.G.battle.imprint ? hub.G.battle.imprint() : { offer: null, taken: [] }, ims = hub.el.status.querySelector(".ims"), key = I.taken.map(c => c.id).join();
    if (ims.dataset.k !== key) { ims.dataset.k = key; ims.innerHTML = I.taken.map(c => `<i class="${c.side}" data-im="${c.id}" data-peek="${esc(c.name)}" data-peek-tap><template class="peek-rich"><div class="im-note ${c.side}"><b>${esc(c.name)}</b>${imTx(c)}</div></template><img src="${imCover(c)}" alt="${esc(c.concept)}"></i>`).join(""); }
    const on = hub.B().phase === "imprint" && !hub.busy && !!I.offer, k = on ? hub.B().scene + I.offer.map(c => c.id).join() : ""; if (k === imKey) return; imKey = k;
    if (cut) { cut.stop(); cut = null; } hub.el.im.classList.toggle("on", on); hub.el.im.classList.remove("fan", "show"); if (!on) { hub.el.im.innerHTML = ""; return; }
    hub.el.im.innerHTML = I.offer.map((c, i) => `<button type="button" class="im-card ${c.side}" data-i="${i}" style="--d:${i * 60}ms">${coverWrap(`<img src="${imCover(c)}" alt="" width="44" height="56">`, { stars: c.star })}<span class="hd"><b>${esc(c.name)}</b><small>${esc(c.concept)}</small></span><span class="tx">${imTx(c)}</span></button>`).join("");
    if (!openCut(I.offer)) sfx.offer(I.offer.length);
  }
  /* 컷신(2026-12-31 큐 양, stage/choose.js): 카메라가 사서를 휘감아 들어오고 책이 허공에 부채꼴로 펼쳐지면 그 위에 글 카드가 얹힌다. 무대가 없거나 움직임을 줄인 기기면 예전처럼 아래에 */
  const FAN = { 1: [[0, 12, 0]], 2: [[-1, 26, -5], [1, 26, 5]], 3: [[-1, 40, -5], [0, 12, 0], [1, 40, 5]] };   /* 가로 칸 · 위에서 · 기울기 */
  let cut = null; const byHand = () => !!(hub.stage.debug && hub.stage.debug.cut && hub.stage.debug.cut.byHand);   /* 화면 확인용: 무대 시계를 손으로 넘김 */
  hub.imCutStop = () => { if (cut) cut.stop(); cut = null; };
  function openCut(L) {
    const F = FAN[L.length], who = hub.liveAllies().slice().sort((a, b) => (b.emotion || 0) - (a.emotion || 0))[0]; if (!F || !who || !hub.stage.cutChoose) return false;   /* 감정이 가장 찬 사서가 고른다 */
    const im = hub.el.im, cards = [...im.querySelectorAll(".im-card")]; im.classList.add("fan"); cards.forEach((c, i) => { c.style.setProperty("--x", F[i][0]); c.style.setProperty("--a", F[i][2] + "deg"); c.style.top = F[i][1] + "px"; });
    const show = () => { clearTimeout(late); if (hub.alive && im.classList.contains("fan")) im.classList.add("show"); }, late = byHand() ? 0 : setTimeout(show, 5000);   /* 그리기가 멈춰도 고를 수는 있게 */
    cut = hub.stage.cutChoose(who.id, { covers: L.map(c => new URL("../../" + hub.G.data.bookCoverSrc(hub.G.data.GUEST_BY[c.id]), import.meta.url).href), onCue: n => n === "imBooks" ? sfx.offer(L.length) : sfx[n] && sfx[n](), onReady: show,
      spots: () => cards.map((c, i) => ({ x: c.offsetLeft, y: c.offsetTop + c.offsetHeight / 2, w: c.offsetWidth, h: c.offsetHeight, a: F[i][2] * Math.PI / 180 })),   /* offsetLeft = 가운데(CSS 가 반 폭 왼쪽으로 옮김) */
      place: (i, m) => { const c = cards[i]; c.style.setProperty("--dy", m.y.toFixed(1) + "px"); c.style.setProperty("--lit", Math.min(1, m.lit).toFixed(3)); } });
    if (!cut) { clearTimeout(late); im.classList.remove("fan"); cards.forEach(c => { c.style.cssText = c.style.cssText.replace(/top:[^;]*;?/, ""); }); return false; }
    if (hub.skipAll) cut.leap(); return true;
  }
  /* 각인이 켜지면: 머리 위 글자 + 막 아래 그 표지가 반짝 */
  const imWord = f => ({ heal: `+${f.n}`, calm: `흐트러짐 +${f.n}`, hurt: `-${f.n}`, jolt: `흐트러짐 -${f.n}`, light: `빛 +${f.n}`, draw: `책장 +${f.n}` })[f.kind]; hub.imWord = imWord;
  const imFlash = id => { const n = hub.el.status.querySelector(`.ims [data-im="${id}"]`); if (!n) return; n.classList.remove("fire"); void n.offsetWidth; n.classList.add("fire"); }; hub.imFlash = imFlash;
  function imShow() {
    const L = hub.G.battle.imEvents ? hub.G.battle.imEvents() : []; for (const id of new Set(L.map(f => f.im))) imFlash(id);
    const at = {}; for (const f of L) { const n = at[f.unit] = (at[f.unit] || 0) + 1, bad = f.kind === "hurt" || f.kind === "jolt" || (hub.ST()[f.status] || {}).bad;
      setTimeout(() => hub.alive && hub.floatNum(f.unit, imWord(f) || `${(hub.ST()[f.status] || {}).name || ""} ${f.n}`, "fx" + (bad ? " bad" : ""), f.status), 160 * (n - 1)); }
  }
  hub.el.im.addEventListener("click", e => {
    const b = e.target.closest(".im-card"); if (!b || hub.imT) return; if (!hub.G.battle.pickImprint(+b.dataset.i)) return;
    if (cut) { const c = cut; hub.imT = 1; b.classList.add("sel"); sfx.burn(0.4); burnPick([...hub.el.im.querySelectorAll(".im-card")], b, true);
      const done = () => { clearTimeout(late); if (hub.imT !== 1) return; hub.imT = 0; c.stop(); cut = null; if (!hub.alive) return; hub.render(); hub.glintGifts(hub.liveAllies().map(u => u.id)); imShow(); const p = hub.el.status.querySelector(".ims [data-im]:last-child"); if (p) imFlash(p.dataset.im); }, late = byHand() ? 0 : setTimeout(done, 6000);
      c.pick(+b.dataset.i).then(done); return; }
    sfx.seal(); sfx.burn(0.4); b.classList.add("sel"); hub.glintGifts(hub.liveAllies().map(u => u.id)); burnPick([...hub.el.im.querySelectorAll(".im-card")], b);
    /* 고른 책장은 가운데서 빛나고 나머지는 타서 흩어진 뒤, 빛이 막 아래 각인 표시로 빨려 든다(2026-12-24) */
    hub.imT = setTimeout(() => { hub.imT = 0; if (!hub.alive) return; const f = pickUp(b); hub.render(); putDown(f, hub.el.status.querySelector(".ims [data-im]:last-child")); imShow(); }, PICK_MS);
  });
}
