/* 전투 화면 — 각인 고르기(battle.js 가 부름) */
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
    hub.el.im.classList.toggle("on", on); if (!on) { hub.el.im.innerHTML = ""; return; }
    hub.el.im.innerHTML = I.offer.map((c, i) => `<button type="button" class="im-card ${c.side}" data-i="${i}" style="--d:${i * 60}ms">${coverWrap(`<img src="${imCover(c)}" alt="" width="44" height="56">`, { stars: c.star })}<span class="hd"><b>${esc(c.name)}</b><small>${esc(c.concept)}</small></span><span class="tx">${imTx(c)}</span></button>`).join("");
    sfx.offer(I.offer.length);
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
    sfx.seal(); sfx.burn(0.4); b.classList.add("sel"); hub.glintGifts(hub.liveAllies().map(u => u.id)); burnPick([...hub.el.im.querySelectorAll(".im-card")], b);
    /* 고른 책장은 가운데서 빛나고 나머지는 타서 흩어진 뒤, 빛이 막 아래 각인 표시로 빨려 든다(2026-12-24) */
    hub.imT = setTimeout(() => { hub.imT = 0; if (!hub.alive) return; const f = pickUp(b); hub.render(); putDown(f, hub.el.status.querySelector(".ims [data-im]:last-child")); imShow(); }, PICK_MS);
  });
}
