/* 전투 컷신의 화면 쪽(2026-12-31): 전투 UI 는 물러나고 위아래 띠와 이름이 들어온다. 무대(stage/cutscene.js)가 onCut(정보|null) 으로 알린다.
   개막 중엔 #skip-layer 가 누름을 맡고, 등장 컷신(info.tap)만 이 판이 직접 받는다: 누르면 빨리, 길게 누르면 건너뜀 */
import { HOLD_MS, esc } from "./battle-common.js";

export function mountCut(root, stage) {
  const el = document.createElement("div"); el.id = "cut"; el.setAttribute("aria-hidden", "true"); el.innerHTML = `<i class="top"></i><i class="bot"></i><div class="who"></div>`; root.appendChild(el);
  const who = el.querySelector(".who"); let hold = 0;
  stage.onCut = c => {
    if (!c) { el.classList.remove("on", "tap"); delete root.dataset.cut; return; }
    root.dataset.cut = c.kind; el.className = "on " + c.kind + (c.tap ? " tap" : "") + (c.side < 0 ? " left" : " right");
    who.innerHTML = c.title ? `${c.sub ? `<span>${esc(c.sub)}</span>` : ""}<b>${esc(c.title)}</b>` : "";
  };
  el.addEventListener("pointerdown", e => { e.stopPropagation(); clearTimeout(hold); hold = setTimeout(() => stage.cutStop(true), HOLD_MS); stage.cutHurry(); });
  for (const n of ["pointerup", "pointercancel"]) el.addEventListener(n, () => clearTimeout(hold));
  return () => { stage.onCut = null; delete root.dataset.cut; el.remove(); };
}
