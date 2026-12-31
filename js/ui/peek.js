/* 길게 눌러 쪽지(2026-12-12 큐 양): 덜 중요한 글은 화면에서 숨기고, 누르면 그 자리 위에 작은 쪽지로 보인다.
   - 누르는 기능이 이미 있는 칸(층·손님·기프트·장서복 카드)은 길게 눌러야(420ms) 뜨고, 그때 뒤따르는 click 은 삼킨다.
   - 누르는 기능이 없는 칸(data-peek-tap)은 그냥 눌러도 뜬다.
   - 막는 팝업 아님: 손을 떼면 잠시 뒤(1.6초) 사라지고, 다른 곳을 누르면 바로 사라진다.
   - 카드 글 속 키워드(data-kw)는 짧게 누르면 뜨고 카드의 click(덱에 꽂기)은 삼킨다. 밀어서 목록을 넘길 땐 안 뜬다.
   칸 안에 <template class="peek-rich"> 가 있으면 그 HTML 을 그대로 보인다(적 기믹 표).
   내용: data-peek="글" 또는 칸 안의 .peek 요소들(화면에선 숨김)의 글. bindPeek(#ui) 는 한 번만 부른다. */
const HOLD_MS = 420, LINGER_MS = 1600, RICH_MS = 9000, KW_MS = 5000;   /* 표 쪽지(적 기믹)는 읽을 게 많아 오래 둔다. 다른 곳을 누르면 바로 닫힘 */

export function bindPeek(root) {
  let timer = null, note = null, start = null, swallow = false, hideT = null;
  const textOf = el => el.dataset.peek || [...el.querySelectorAll(".peek")].map(e => e.textContent.trim()).filter(Boolean).join("\n");
  const hide = () => { clearTimeout(hideT); if (!note) return; const n = note; note = null; n.classList.remove("on"); setTimeout(() => n.remove(), 180); };
  const show = el => {
    const tx = textOf(el); if (!tx) return false;
    hide(); note = document.createElement("div"); note.className = "peek-note"; note.setAttribute("role", "status"); const rich = el.querySelector("template.peek-rich"), lines = tx.split("\n");
    if (rich) { note.classList.add("rich"); note.appendChild(rich.content.cloneNode(true)); }
    else lines.forEach((t, i) => { const p = document.createElement(i === 0 && lines.length > 1 ? "b" : "span"); p.textContent = t; note.appendChild(p); });
    root.appendChild(note);
    const r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight, nw = note.offsetWidth, nh = note.offsetHeight, m = 8;
    let x = r.left + r.width / 2 - nw / 2, y = r.top - nh - 8;
    if (y < m) y = Math.min(H - nh - m, r.bottom + 8);   /* 위에 자리가 없으면 아래 */
    x = Math.max(m, Math.min(W - nw - m, x));
    note.style.left = x + "px"; note.style.top = y + "px";
    requestAnimationFrame(() => note && note.classList.add("on"));
    return true;
  };
  const clear = () => { if (timer) { clearTimeout(timer); timer = null; } };
  root.addEventListener("pointerdown", e => {
    hide(); swallow = false; clear();
    const el = e.target.closest("[data-peek], .has-peek"); if (!el || !root.contains(el)) return;
    start = [e.clientX, e.clientY];
    if (el.dataset.kw) return;   /* 키워드는 click 에서 */
    if (el.hasAttribute("data-peek-tap")) { show(el); return; }
    timer = setTimeout(() => { timer = null; if (show(el)) { swallow = true; try { navigator.vibrate && navigator.vibrate(8); } catch (er) {} } }, HOLD_MS);
  });
  root.addEventListener("pointermove", e => { if (timer && start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 8) clear(); });
  const up = () => { clear(); if (note) { clearTimeout(hideT); hideT = setTimeout(hide, note.classList.contains("rich") ? RICH_MS : LINGER_MS); } };
  root.addEventListener("pointerup", up); root.addEventListener("pointercancel", up);
  root.addEventListener("click", e => { if (swallow) { swallow = false; e.preventDefault(); e.stopPropagation(); return; }
    const k = e.target.closest("[data-kw]"); if (k && show(k)) { e.preventDefault(); e.stopPropagation(); hideT = setTimeout(hide, KW_MS); } }, true);
  root.addEventListener("contextmenu", e => { if (e.target.closest("[data-peek], .has-peek")) e.preventDefault(); });
  addEventListener("scroll", hide, true);
  document.addEventListener("pointerdown", e => { if (!root.contains(e.target)) hide(); }, true);   /* 무대(캔버스)는 #ui 밖이라 따로 */
}
