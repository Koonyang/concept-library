/* 내 공부로 하기(2026-12-25): 왼쪽 = 지시문 복사 → AI 답 붙여넣기 → 만들기, 오른쪽 = 내 손님. 규칙은 Game.own(js/core/own/).
   이 화면만 안내 글을 둔다(처음 온 사람이 쓴다, docs/decisions.md 2026-12-25). 더하고 지운 손님은 새로고침해야 게임에 들어오므로 나갈 때 reloadTo 로 다시 연다. */
import { sfx } from "./sfx.js";
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const O = () => window.Game.own;
let dirty = false;
/* 주소의 ?own=1 은 떼고(돌아가기가 되게), 다시 연 뒤 갈 곳은 # 으로 */
export function reloadTo(to) { const u = new URL(location.href); u.searchParams.delete("own"); u.hash = ""; history.replaceState(null, "", u.pathname + u.search + (to ? "#" + to : "")); location.reload(); }
export const ownDirty = () => dirty;

export function renderOwn(root, nav) {
  root.dataset.screen = "own"; root.style.removeProperty("--accent");
  let text = "", res = null, msg = "", sure = null, manual = "";
  const go = to => { sfx.tap(); if (dirty) reloadTo(to); else if (to === "floors") nav.floors(); else nav.home(); };
  const nQ = r => r.guests.reduce((n, g) => n + g.topics.reduce((m, t) => m + t.questions.length, 0) + g.cases.length, 0);
  const copy = async (t, done) => { sfx.tap(); manual = ""; try { await navigator.clipboard.writeText(t); msg = done; } catch (e) { manual = t; msg = "자동 복사가 안 돼. 아래 칸을 길게 눌러 전체 선택 → 복사해 줘"; } side(); };
  const L0 = O().list();
  root.innerHTML = `<header class="lobby-head">${L0.length ? `<button id="btn-back" type="button" aria-label="처음으로">←</button>` : ""}<div><h1>내 공부로 하기</h1></div></header>
    <button type="button" class="own-sub own-leave" data-k="leave">개념의 서고로 돌아가기</button>
    <section class="own-make" aria-label="손님 만들기">
      <button type="button" class="own-step" data-k="prompt"><b class="num">1</b><span>지시문 복사하기</span></button>
      <p class="own-step"><b class="num">2</b><span>쓰는 AI에 지시문을 붙이고, 그 아래에 내 노트를 붙여서 보내기</span></p>
      <label class="own-step" for="own-in"><b class="num">3</b><span>AI의 답을 통째로 여기에 붙여넣기</span></label>
      <textarea id="own-in" spellcheck="false" autocomplete="off" aria-label="AI의 답"></textarea>
      <div class="own-res" aria-live="polite"></div>
      <button type="button" class="own-main" data-k="add" disabled>손님 만들기</button>
    </section>
    <section class="own-list" aria-label="내 손님"></section>`;
  const $ = s => root.querySelector(s), ta = $("#own-in");
  function side() {
    const L = O().list(), box = $(".own-res"), n = res ? res.guests.length : 0;
    box.innerHTML = (msg ? `<p class="own-msg">${esc(msg)}</p>` : "") + (manual ? `<textarea class="own-out" readonly rows="2" spellcheck="false">${esc(manual)}</textarea>` : "")
      + (res ? `<p class="own-sum">${n ? `손님 ${n}명 · 문제 ${nQ(res)}개` : "만들 수 있는 손님이 없어"}</p>${res.issues.length ? `<ul>${res.issues.slice(0, 12).map(i => `<li>${i.guest ? `<b>${esc(i.guest)}</b> ` : ""}${esc(i.msg)}</li>`).join("")}${res.issues.length > 12 ? `<li>그 밖에 ${res.issues.length - 12}개</li>` : ""}</ul><button type="button" class="own-sub" data-k="fix">AI에게 줄 수정 요청 복사하기</button>` : ""}` : "");
    $('[data-k="add"]').disabled = !n;
    $(".own-list").innerHTML = (L.length ? `<h2>내 손님 <small class="num">${L.length}</small></h2><div class="own-rows">${L.map(g => `<div class="own-row" data-id="${esc(g.id)}"><span class="nm">${esc(g.concept)}</span><span class="sub">${esc(g.subject)} · ${g.questions}문제${g.won ? " · 책이 됨" : ""}</span><button type="button" class="own-sub" data-k="del">${sure === g.id ? "기록까지 지움 · 한 번 더" : "지우기"}</button></div>`).join("")}</div>
      <p class="own-note">AI가 쓴 문제라 틀린 것이 있을 수 있어. 이 브라우저에만 저장돼.</p><button type="button" class="own-main" data-k="play">접대하러 가기</button>` : `<h2>내 손님</h2><p class="own-note">아직 없어. 만든 손님은 이 브라우저에만 저장돼.</p>`)
      + `<div class="own-foot">${L.length ? `<button type="button" class="own-sub" data-k="save">파일로 내보내기</button>` : ""}<button type="button" class="own-sub" data-k="open">파일 가져오기</button>${L.length ? `<button type="button" class="own-sub" data-k="clear">${sure === "@all" ? "한 번 더 누르면 손님·기록 모두 지움" : "모두 지우기"}</button>` : ""}</div>`;
  }
  const read = t => { text = t; msg = ""; manual = ""; res = t.trim() ? O().preview(t) : null; side(); };
  ta.addEventListener("input", () => read(ta.value));
  const file = document.createElement("input"); file.type = "file"; file.accept = ".json,.txt,application/json,text/plain";
  file.addEventListener("change", async () => { const f = file.files[0]; file.value = ""; if (!f) return; if (f.size > 3e6) { res = null; msg = "파일이 너무 커"; side(); return; } const t = await f.text(); if (!root.contains(ta)) return; ta.value = t; read(t); });
  root.addEventListener("click", onClick);
  function onClick(e) {
    if (!root.contains(ta)) { root.removeEventListener("click", onClick); return; }   /* 화면이 바뀜 */
    const b = e.target.closest("button"); if (!b) return; if (b.id === "btn-back") return go("");
    const k = b.dataset.k, was = sure; sure = null;
    if (k === "prompt") return void copy(OWN_PROMPT, "지시문을 복사했어");
    if (k === "fix") return void copy(O().fixText(res), "수정 요청을 복사했어. 같은 대화에 붙여 줘");
    if (k === "play") return go("floors");
    sfx.tap();
    if (k === "add") { const r = O().add(res); if (r.ok) { dirty = true; ta.value = ""; res = null; msg = [r.added && `손님 ${r.added}명이 서고에 들어왔어`, r.updated && `${r.updated}명은 새 내용으로 바꿨어`].filter(Boolean).join(". "); } else msg = r.why; side(); }
    else if (k === "del") { const id = b.closest(".own-row").dataset.id; if (was !== id) sure = id; else { const r = O().remove(id); if (r.ok) dirty = true; else msg = r.why; } side(); }
    else if (k === "clear") { if (was !== "@all") { sure = "@all"; side(); return; } const r = O().clear(); if (r.ok) reloadTo("own"); else { msg = r.why; side(); } }
    else if (k === "save") { const a = document.createElement("a"), u = URL.createObjectURL(new Blob([O().exportText()], { type: "application/json" })); a.href = u; a.download = "내 손님.json"; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); side(); }
    else if (k === "open") file.click();
    else if (k === "leave") { O().leave(); reloadTo(""); }
  }
  side();
}
