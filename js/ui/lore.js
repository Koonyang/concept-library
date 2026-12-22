/* 손님 이야기 재생(2026-12-09): 80% 넘는 검은 전체 화면에 문단을 하나씩.
   탭 = 다음 문단(나타나는 중이면 바로 다 보이게), 길게 누르기 = 전부 건너뛰기. 안내 글 없음.
   자동 테스트(navigator.webdriver)에서는 틀지 않는다(?lore=1 이면 튼다). */
const HOLD_MS = 450;
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function loreOn() {
  const q = new URLSearchParams(location.search).get("lore");
  if (q === "0") return false;
  return q === "1" || !navigator.webdriver;
}

/* 본편: ?story=<장 번호> 그 장만 보기(저장 안 함), ?story=on 자동 테스트에서도 규칙대로 (0 = 서장) */
const storyQ = () => new URLSearchParams(location.search).get("story");
export const storyLabel = c => `${c.n === 0 ? "서장" : c.n >= 7 ? "종장" : c.n + "장"} · ${c.title}`;
let storyBusy = false, storyPeeked = false;
export async function playStory(root) {
  const S = window.Game.story, q = storyQ(), peek = q != null && /^\d+$/.test(q);
  if (!S || storyBusy || (peek && storyPeeked) || (navigator.webdriver && !peek && q !== "on")) return;
  const c = peek ? S.chapter(+q) : S.next(); if (!c) return;
  storyBusy = true; storyPeeked = peek;
  try { await playLore(root, c.paras, { eyebrow: storyLabel(c) }); if (!peek) S.seen(c.n); } finally { storyBusy = false; }
}

export const LORE_LABEL = { escape: "탈출", rise: n => `${n}차 발현`, seal: n => (n >= 3 ? "3차 각인 · 정착" : `${n}차 각인`), memory: "갇히기 전의 기억" };

export function playLore(root, paras, { eyebrow = "", cover = "" } = {}) {
  paras = (paras || []).filter(Boolean);
  if (!paras.length || !root) return Promise.resolve();
  return new Promise(resolve => {
    const box = document.createElement("div");
    box.id = "lore";
    box.innerHTML = `<div class="lore-card">${cover ? `<img class="lore-cover" src="${esc(cover)}" alt="" width="40" height="51">` : ""}
      ${eyebrow ? `<p class="lore-eyebrow">${esc(eyebrow)}</p>` : ""}<p class="lore-text"></p>
      <div class="lore-dots" aria-hidden="true">${paras.map(() => "<i></i>").join("")}</div></div>`;
    root.appendChild(box);
    const text = box.querySelector(".lore-text"), dots = [...box.querySelectorAll(".lore-dots i")];
    let i = -1, shownAt = 0, holdT = 0, done = false, down = false;
    /* 끝나도 판은 바로 떼지 않는다: 손가락을 뗄 때까지(+ 그 탭의 click) 투명한 판이 터치를 받아 아래 문제 보기가 눌리지 않게(2026-12-12) */
    const drop = () => setTimeout(() => box.remove(), 120);
    /* 화면이 판째 다시 그려져도(결과 화면) 그 손가락의 pointerup·click 은 삼킨다 */
    const swallow = () => {
      const eat = e => { e.stopPropagation(); e.preventDefault(); if (e.type === "click") off(); else if (e.type === "pointerup" || e.type === "pointercancel") setTimeout(off, 350); };
      const off = () => { ["pointerup", "pointercancel", "click"].forEach(t => removeEventListener(t, eat, true)); down = false; box.remove(); };
      ["pointerup", "pointercancel", "click"].forEach(t => addEventListener(t, eat, true)); setTimeout(off, 5000);
    };
    const finish = () => { if (done) return; done = true; clearTimeout(holdT); removeEventListener("keydown", onKey); box.classList.add("out"); if (down) swallow(); else drop(); resolve(); };
    const show = k => {
      i = k; if (i >= paras.length) return finish();
      text.textContent = paras[i]; text.classList.remove("in"); void text.offsetWidth; text.classList.add("in");
      dots.forEach((d, n) => d.classList.toggle("on", n <= i)); shownAt = performance.now();
    };
    const next = () => { if (text.classList.contains("in") && performance.now() - shownAt < 380) { text.classList.remove("in"); text.classList.add("full"); shownAt = 0; return; } text.classList.remove("full"); show(i + 1); };
    box.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); });
    box.addEventListener("pointerdown", e => { e.preventDefault(); down = true; if (done) return; clearTimeout(holdT); holdT = setTimeout(() => { holdT = 0; finish(); }, HOLD_MS); });
    box.addEventListener("pointerup", () => { down = false; if (done) return drop(); if (holdT) { clearTimeout(holdT); holdT = 0; next(); } });
    box.addEventListener("pointercancel", () => { down = false; if (done) return drop(); clearTimeout(holdT); holdT = 0; });
    box.addEventListener("contextmenu", e => e.preventDefault());
    const onKey = e => { if (e.key === "Escape") finish(); else if (e.key === " " || e.key === "Enter") { e.preventDefault(); next(); } };
    addEventListener("keydown", onKey);
    show(0);
  });
}

/* 표지 각인 표시: 별 수만큼 빛나는 눈금, ★3 정착, 다시 찾아옴(각인이 옅어짐) */
export function coverWrap(imgHtml, m) {
  const n = (m && m.stars) | 0, cls = `cover-w${n >= 3 ? " settled" : ""}${m && m.dueNow ? " faded" : ""}`;
  return `<span class="${cls}">${imgHtml}${n ? `<span class="seal" aria-label="각인 ${n}">${[0, 1, 2].map(k => `<i${k < n ? ' class="on"' : ""}></i>`).join("")}</span>` : ""}</span>`;
}
