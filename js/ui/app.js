/* 앱 진입점: 무대를 만들고 화면을 오간다. 층 → 손님 → 전투 → 결과.
   window.__app = {stage, go} (테스트·디버그용) */
import { createStage } from "../stage/stage.js";
import { mountBattle } from "./battle.js";
import { renderHome, renderFloors, renderGuests, renderResult } from "./screens.js";
import { sfx } from "./sfx.js";
import { bgm } from "./bgm.js";
import { mountNav } from "./nav.js";
import { renderLibrary } from "./library.js";
import { renderMoon } from "./moon.js";
import { bindPeek } from "./peek.js";
import { playStory } from "./lore.js";
import { renderOwn, reloadTo } from "./own.js";
import { bindPress, change, stageSwap, openBook, closeBook, coverRect } from "./motion.js";

const G = window.Game, root = document.getElementById("ui");
bindPress(root);   /* 닿으면 눌리고 떼면 튕김 */
bindPeek(root);   /* 길게 눌러 쪽지(덜 중요한 글) */
const stage = await createStage(document.getElementById("stage"));
let booting = true;   /* 켜고 첫 화면: 메뉴부터 보이고 무대는 그다음 */
let battle = null, floorId = null, shownFloor = null, sub = null;   /* sub: 계시처럼 타이머가 있는 화면의 {unmount} */

/* ---------- 소리 ---------- */
const BGM = { lobby: "assets/audio/bgm.mp3", battle: ["assets/audio/bgm-reception.mp3", "assets/audio/bgm-reception-1.mp3", "assets/audio/bgm-reception-2.mp3"], boss: "assets/audio/bgm-boss.mp3", garden: "assets/audio/bgm-garden.mp3", chance: "assets/audio/bgm-chance.mp3",
  gambit: "assets/audio/bgm-gambit.mp3" };   /* boss: 보스전(손님 boss 칸, 2026-12-05 큐 양) · gambit: 확률로 겨루는 보스(손님 boss.bgm:"gambit", 2027-01-02 큐 양이 미리 뽑아 둠) */
/* 일반 접대는 세 곡 중 하나를 접대 들어갈 때마다 무작위로(2026-12-16 큐 양) */
let battlePick = BGM.battle[0];
const bgmSrc = k => (Array.isArray(BGM[k]) ? battlePick : BGM[k]);
let bgmWant = "lobby";
const bgmOf = g => (g && g.boss ? (BGM[g.boss.bgm] ? g.boss.bgm : "boss") : "battle");
const bgmOn = () => G.save.bgmMuted === false;            /* 기본 꺼짐 */
/* 곡을 바꿀 때 페이드 아웃 → 페이드 인(bgm.js) */
function playBgm(kind, o) { bgmWant = kind || bgmWant; if (!bgmOn()) { bgm.stop(); return; } bgm.play(bgmSrc(bgmWant), o); }
/* 아공간 전용 곡(핏빛 정원 2026-12-28, 확률의 방 2027-01-02 큐 양): 무대가 번지는 동안 접대 곡과 겹치며 넘어가고, 닫히면 멈췄던 자리부터 돌아온다. 접대를 떠나는 중이면(이미 다른 곡) 그대로 */
const PLACE_BGM = { garden: "blood-garden", chance: "chance-room" };   /* 아공간 → 여는 책장(가진 것만 미리 받아 둔다) */
let bgmBack = "battle";
stage.onPlace = (kind, { fast, skip } = {}) => {
  if (PLACE_BGM[kind]) { if (!PLACE_BGM[bgmWant]) bgmBack = bgmWant; playBgm(kind, { cross: skip ? 0.5 : fast ? 0.9 : 1.8 }); }
  else if (PLACE_BGM[bgmWant]) playBgm(bgmBack, { cross: skip ? 0.6 : 1.4, resume: true });
};
sfx.setMuted(!!G.save.sfxMuted);

/* ---------- 가로 고정 (큐 양 결정: 기본 켜짐) ----------
   브라우저는 전체 화면일 때만 방향을 고정할 수 있어서, 휴대폰(터치)에서 첫 탭에 전체 화면 + 가로 고정을 요청한다.
   홈 화면에 설치한 앱은 manifest 의 orientation: landscape 로 이미 가로. 설정에서 끌 수 있다(이 기기에만 저장). */
const LAND_KEY = "concept-library-landscape";
function landOn() { try { return localStorage.getItem(LAND_KEY) !== "off"; } catch (e) { return true; } }
function setLand(on) { try { localStorage.setItem(LAND_KEY, on ? "on" : "off"); } catch (e) {} }
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}   /* 브라우저가 저장을 마음대로 지우지 않게 요청(조용히) */
const touchDevice = () => matchMedia("(pointer: coarse)").matches;
const standalone = () => matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches;
async function lockLandscape() {
  if (!landOn() || !touchDevice() || standalone()) return;
  try { const el = document.documentElement; if (!document.fullscreenElement && el.requestFullscreen) await el.requestFullscreen({ navigationUI: "hide" }); } catch (e) {}
  try { if (screen.orientation && screen.orientation.lock) await screen.orientation.lock("landscape"); } catch (e) {}
}
document.addEventListener("pointerup", function first() { document.removeEventListener("pointerup", first, true); lockLandscape(); }, true);

/* ---------- 설정 (기본 화면에서만, 화면 안에서 펼침) ---------- */
const setBtn = document.createElement("div"); setBtn.id = "settings";
/* 저장 옮기기(2026-12-01): 홈 화면 앱·다른 브라우저는 저장 공간이 따로라 코드로 내보내고 가져온다. 팝업 없이 설정 칸 안에서 */
let setMode = "main", txOut = "", txMsg = "", txIn = "", txReady = null;
const escH = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function paintSettings(open) {
  if (!open) setMode = "main";
  const main = `<button type="button" data-k="bgm" aria-pressed="${bgmOn()}">배경음 ${bgmOn() ? "켜짐" : "꺼짐"}</button>
    <button type="button" data-k="sfx" aria-pressed="${!G.save.sfxMuted}">효과음 ${G.save.sfxMuted ? "꺼짐" : "켜짐"}</button>
    <button type="button" data-k="land" aria-pressed="${landOn()}">가로 고정 ${landOn() ? "켜짐" : "꺼짐"}</button>
    ${G.own.on ? "" : `<button type="button" data-k="tx">저장 옮기기</button>`}
    <button type="button" data-k="log">플레이 기록</button>`;
  const tx = `<button type="button" data-k="tx-copy">① 이 저장 복사하기</button>
    ${txOut ? `<p class="tx-note">내 저장 코드</p><textarea id="tx-out" readonly rows="2" spellcheck="false">${escH(txOut)}</textarea>` : ""}
    <textarea id="tx-in" rows="2" spellcheck="false" placeholder="② 옮겨 올 저장 코드를 여기에 붙여넣기">${escH(txIn)}</textarea>
    <button type="button" data-k="tx-import">${txReady ? `정복 ${txReady.conquered}명 저장으로 덮어써. 한 번 더 누르면 적용` : "가져오기"}</button>
    ${txMsg ? `<p class="tx-msg">${escH(txMsg)}</p>` : ""}
    <button type="button" data-k="tx-back">← 설정</button>`;
  /* 플레이 기록(2026-12-02): 접대 기록을 복사해 Claude 에게 붙여넣으면 밸런스를 실제 플레이로 본다 */
  const nLog = (G.playLog ? G.playLog() : []).length;
  const lg = `<p class="tx-note">기록 ${nLog}판</p>
    <button type="button" data-k="log-copy">기록 복사하기</button>
    ${txOut && setMode === "log" ? `<textarea id="tx-out" readonly rows="2" spellcheck="false">${escH(txOut)}</textarea>` : ""}
    ${txMsg ? `<p class="tx-msg">${escH(txMsg)}</p>` : ""}
    <button type="button" data-k="tx-back">← 설정</button>`;
  setBtn.innerHTML = `<button id="btn-set" type="button" aria-expanded="${!!open}" aria-label="설정"><span>설정</span></button>${open ? `<div class="set-panel${setMode !== "main" ? " tx" : ""}">${setMode === "tx" ? tx : setMode === "log" ? lg : main}</div>` : ""}`;
}
setBtn.addEventListener("input", e => { if (e.target.id !== "tx-in") return; txIn = e.target.value; txReady = null;
  const b = setBtn.querySelector('[data-k="tx-import"]'); if (b) b.textContent = "가져오기"; });
setBtn.addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.id === "btn-set") { paintSettings(b.getAttribute("aria-expanded") !== "true"); return; }
  const k = b.dataset.k;
  if (k === "tx") { setMode = "tx"; txMsg = ""; txOut = ""; txReady = null; sfx.tap(); paintSettings(true); return; }
  if (k === "log") { setMode = "log"; txMsg = ""; txOut = ""; sfx.tap(); paintSettings(true); return; }
  if (k === "log-copy") { sfx.tap(); txOut = G.exportPlayLog();
    try { await navigator.clipboard.writeText(txOut); txMsg = "복사했어"; } catch (er) { txMsg = "자동 복사가 안 돼. 아래 칸을 길게 눌러 전체 선택 → 복사해 줘"; }
    paintSettings(true); return; }
  if (k === "tx-back") { txOut = ""; setMode = "main"; sfx.tap(); paintSettings(true); return; }
  if (k === "tx-copy") { sfx.tap(); txOut = await G.exportSave();
    try { await navigator.clipboard.writeText(txOut); txMsg = "복사했어"; } catch (er) { txMsg = "자동 복사가 안 돼. 아래 칸을 길게 눌러 전체 선택 → 복사해 줘"; }
    paintSettings(true); return; }
  if (k === "tx-import") { sfx.tap();
    if (!txReady) { const r = await G.importSave(txIn, false); if (r.ok) { txReady = r.info; txMsg = ""; } else { txReady = null; txMsg = r.why; } paintSettings(true); return; }
    const r = await G.importSave(txIn, true); if (!r.ok) { txReady = null; txMsg = r.why; paintSettings(true); return; }
    txMsg = "가져왔어. 다시 여는 중…"; paintSettings(true); setTimeout(() => location.reload(), 300); return; }
  if (k === "bgm") { G.setAudio({ bgm: !bgmOn() }); playBgm(); }
  if (k === "sfx") { G.setAudio({ sfx: !!G.save.sfxMuted }); sfx.setMuted(!!G.save.sfxMuted); }
  if (k === "land") { setLand(!landOn()); if (!landOn()) { try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (er) {} } }
  sfx.tap(); paintSettings(true);
});
function withSettings() { paintSettings(false); root.appendChild(setBtn); }
/* 기본 화면 공통: 서랍 + 설정 */
function chrome(current) { mountNav(root, { current, go: k => nav[k]() }); withSettings(); }
function leaveSub() { if (sub) { sub.unmount(); sub = null; } }

/* ---------- 이동 ---------- */
/* 화면 깊이: 깊은 쪽으로 가면 다가가고(in) 얕은 쪽으로 가면 물러난다(out) */
const DEPTH = { home: 0, own: 1, floors: 1, library: 1, moon: 1, guests: 2, result: 3, battle: 4 };
const wayTo = k => (DEPTH[k] < (DEPTH[root.dataset.screen] || 0) ? "out" : "in");
let way = "in";
function turn(to, fn, kind) { way = kind || wayTo(to); if (to !== "battle") closeBook(); change(root, way, fn); }
function showFloor(id, plain) { if (shownFloor === id) return; if (!plain) stageSwap(stage, way); shownFloor = id; stage.setFloor(G.data.floorStage(id)); }
/* 도서관 중앙 홀(2026-12-09): 첫 화면·도서관 화면 무대. 화로가 있어 소각이 화로 정화 컷신이 된다 */
function showHall(tab, lazyWarm) { if (!tab) stageSwap(stage, way); if (shownFloor === "@hall") return; shownFloor = "@hall"; stage.setFloor({ kind: "hall", accent: "#b9a6ff", props: [], lazyWarm }); }
/* 지금 화면이 한 번 그려진 뒤(창이 가려져 있어 안 그려지면 0.3초 뒤) */
function afterPaint(fn) { let done = false; const go = () => { if (!done) { done = true; fn(); } }; requestAnimationFrame(() => setTimeout(go)); setTimeout(go, 300); }
function leaveBattle() { stage.orbit(false); leaveSub(); closePause(); battleGid = null; if (battle) { battle.unmount(); battle = null; } G.battle.leave(); }
/* 접대 중 뒤로가기(2026-12-12 큐 양): 화면을 떠나지 않고 계속하기·재도전·나가기를 고른다.
   접대에 들어갈 때 기록 한 칸을 쌓아 두고, 뒤로가기(popstate)가 오면 그 칸을 다시 쌓으며 고르기 칸을 연다. 고르기 칸에서 또 뒤로가기 = 계속하기 */
let lastGid = null, battleSeq = 0;
let battleGid = null, pauseEl = null;
function armBack() { try { if (!(history.state && history.state.cl === "battle")) history.pushState({ cl: "battle" }, ""); } catch (e) {} }
const pauseOn = () => !!(pauseEl && pauseEl.isConnected);
function closePause() { if (pauseEl) { pauseEl.remove(); pauseEl = null; } }
function openPause() {
  if (pauseOn() || !battleGid || !battle) return; closePause();   /* 첫 이야기 도중(아직 전투 화면 전)엔 열지 않음 */
  sfx.tap();
  pauseEl = document.createElement("div"); pauseEl.id = "pause-menu";
  pauseEl.innerHTML = `<div class="pm-in" role="group" aria-label="접대 멈춤"><button type="button" data-k="go" class="pm-main">계속하기</button><button type="button" data-k="retry">재도전</button><button type="button" data-k="exit">나가기</button></div>`;
  pauseEl.addEventListener("click", e => { const b = e.target.closest("button"); const k = b ? b.dataset.k : e.target === pauseEl ? "go" : null; if (!k) return;
    const gid = battleGid;
    if (k === "go") { sfx.tap(); closePause(); return; }
    if (k === "retry") { nav.battle(gid); return; }
    if (k === "exit") { change(root, "out", () => { closeBook(); leaveBattle(); stageSwap(stage, "out"); stage.setUnits([], null); nav.floor(floorId); }); playBgm("lobby"); } });
  root.appendChild(pauseEl);
}
addEventListener("popstate", () => { if (!battleGid) return; if (pauseOn()) closePause(); else openPause(); armBack(); });
document.addEventListener("keydown", e => { if (e.key !== "Escape" || !battleGid) return; if (pauseOn()) closePause(); else openPause(); });
/* 내 서고(js/core/own/)에 손님이 하나도 없으면 어디로 가든 만들기 화면 */
const ownEmpty = () => G.own.on && !G.data.WEAK_POINTS.length;
const FLOOR_KEY = G.own.on ? "concept-library-floor-own" : "concept-library-floor";
const nav = {
  /* 내 공부로 하기: 큐 양 서고에서 부르면 내 서고로 바꿔 다시 연다 */
  own() { sfx.own(); if (!G.own.on) { if (G.own.enter()) reloadTo("own"); else { location.search = "?own=1"; } return; } turn("own", () => { leaveBattle(); showHall(); stage.setUnits([], null); renderOwn(root, nav); playBgm("lobby"); }); },
  /* 첫 화면: 무대에 지금 사서 한 명만, 층 카드 없음(메뉴 → 접대) */
  home() { if (ownEmpty()) return nav.own(); turn("home", () => { leaveBattle(); renderHome(root, nav); chrome("home"); playBgm("lobby");
    const hall = first => { showHall(false, first); stage.orbit(true);   /* 밀어서 홀을 돌려 보기(2026-12-22) */
    /* 첫 화면: 가진 사서 전원이 중앙 홀에서 지낸다(2026-12-10). 지금 고른 사서가 맨 앞 */
    const act = G.save.activeLibrarianId || "kyu", ids = [act, ...G.libs.list().map(x => x.id).filter(id => id !== act)];
    const up = stage.showLife ? stage.showLife(ids) : stage.showLibrarian ? stage.showLibrarian(act) : Promise.resolve();
    up.catch(() => {}).then(() => { if (first) stage.warmRest(); }); };
    /* 켤 때(2026-12-27): 메뉴를 먼저 그린 다음 홀을 짓는다. 그새 다른 화면으로 갔으면 그 화면이 무대를 맡는다 */
    if (!booting) hall(); else { booting = false; afterPaint(() => { if (root.dataset.screen === "home" && shownFloor === null) hall(true); }); }
    }); playStory(root); },   /* 본편: 열린 장이 있으면 한 장 */
  floors(by) { if (ownEmpty()) return nav.own(); if (by === "back") sfx.back(); else sfx.floors(); turn("floors", () => { leaveBattle(); if (floorId === shownFloor) stageSwap(stage, way); stage.showParty(G.save.party).catch(() => {}); renderFloors(root, nav); chrome("floors"); playBgm("lobby"); if (floorId) showFloor(floorId); }); },
  preview(id) { showFloor(id); },
  floor(id) { floorId = id; try { localStorage.setItem(FLOOR_KEY, id); } catch (e) {} sfx.floor(); turn("guests", () => { stage.setUnits([], null); showFloor(id); renderGuests(root, id, nav, undefined, stage); chrome("floors"); }); },
  library(tab, pick, o) { if (ownEmpty()) return nav.own(); if (!(o && o.quiet)) sfx.library(); turn("library", () => { leaveBattle(); showHall(o && o.way); renderLibrary(root, stage, nav, tab, pick); chrome("library"); playBgm("lobby"); }, o && o.way); },   /* pick: 책 탭에서 미리 고를 손님 id */
  moon() { sfx.moon(); turn("moon", () => { leaveBattle(); stageSwap(stage, way); stage.setUnits([], null); shownFloor = null; stage.setFloor({ kind: "observatory", accent: "#a99be0", props: ["orb", "bookpile"] });
    sub = renderMoon(root, stage, nav, { chrome: on => { const n = root.querySelector("#nav"); if (on && !n) chrome("moon"); if (!on) { n && n.remove(); setBtn.remove(); } } }); playBgm("lobby"); }); },
  /* 접대 도중 앱이 꺼졌으면 첫 화면에서 이어서(2026-12-31) */
  resume() { const R = G.battle.resumable(); if (!R) return nav.home(); return nav.battle(R.guestId, true); },
  async battle(gid, resume) {
    const g = resume ? (G.battle.resumable() || {}).guest : gid === G.review.id ? G.review.guest() : G.data.GUEST_BY[gid]; if (!g) return nav.floors();
    /* 입장(2026-12-24 큐 양): 손님 책이 날아와 펼쳐지고 그 속으로. 같은 손님을 바로 다시 하면 짧게 */
    const again = lastGid === gid && /^(battle|result)$/.test(root.dataset.screen || ""), my = ++battleSeq; lastGid = gid;
    const book = openBook(root, stage, { cover: g.review ? "" : new URL(G.data.bookCoverSrc(g), document.baseURI).href, from: coverRect(root), again });
    leaveBattle(); sfx.tap(); battleGid = gid; armBack();
    await new Promise(r => { requestAnimationFrame(() => requestAnimationFrame(r)); setTimeout(r, 90); });   /* 무거운 무대 짓기 전에 연출이 먼저 움직이기 시작하게 */
    if (my !== battleSeq || battleGid !== gid) return;
    if (!g.review) floorId = g.floorId; showFloor(g.floorId, true); battlePick = BGM.battle[Math.floor(Math.random() * BGM.battle.length)]; playBgm(bgmOf(g)); if (bgmOn()) { const own = G.deck.owned(); for (const k in PLACE_BGM) if (own.includes(PLACE_BGM[k])) bgm.load(BGM[k]); }
    root.innerHTML = "";
    battle = await mountBattle(root, stage, gid, { resume, onReady: reads => { let entered = book.opened; if (!resume && stage.enterUnits) { const L = G.battle.state.units.find(u => u.side === "enemy" && u.leader); entered = stage.enterUnits({ hold: reads, boss: again || !L || window.__noCut ? null : { title: L.name, sub: g.concept && g.concept !== L.name ? g.concept : "", tap: true, onCue: n => sfx[n] && sfx[n]() } }); } book.ready(); return entered; }, onEnd: r => { change(root, "in", () => { closePause(); battleGid = null; battle && battle.unmount(); battle = null; renderResult(root, r, nav); }); playBgm("lobby"); } });
    book.ready();
  },
};

let saved = null; try { saved = localStorage.getItem(FLOOR_KEY); } catch (e) {}
floorId = G.data.FLOORS.some(f => f.id === saved) ? saved : (G.data.FLOORS[0] || {}).id || null;
/* #own·#floors: 내 서고를 고친 뒤 다시 열 때 갈 곳. 한 번 쓰고 지운다 */
{ const to = location.hash.slice(1); if (to === "own" || to === "floors") history.replaceState(null, "", location.pathname + location.search); if (to === "own" && G.own.on) nav.own(); else if (to === "floors") nav.floors(); else nav.home(); }
/* 앱을 켜 둔 채 며칠 지나도: 첫 화면으로 돌아왔을 때 새로 열린 장을 본다 */
document.addEventListener("visibilitychange", () => { if (!document.hidden && root.dataset.screen === "home") playStory(root); });
/* 다른 창(홈 화면 앱·크롬 탭)에서 더 진행했으면 이 창의 옛 진행으로 덮어쓰지 않고 다시 연다(2026-12-30) */
const freshen = () => { if (!document.hidden && G.saveStale()) location.reload(); };
document.addEventListener("visibilitychange", freshen); addEventListener("pageshow", freshen); addEventListener("focus", freshen);
document.addEventListener("pointerdown", () => playBgm(), { once: true });
window.__app = { stage, nav, bgmOf: gid => BGM[bgmOf(G.data.GUEST_BY[gid])] };

/* ---------- 화면 진단(?diag, 2026-11-27): 크롬 가로 화면 왼쪽 흰 띠(카메라 구멍) 원인 찾기용. 평소엔 아무것도 안 함 ---------- */
if (new URLSearchParams(location.search).has("diag")) {
  const box = document.createElement("div"); box.id = "diag";
  box.style.cssText = "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:99;pointer-events:none;font:12px/1.45 monospace;color:#fff;background:rgba(0,0,0,.78);padding:8px 10px;border-radius:8px;white-space:pre;border:1px solid #f0c060";
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)";
  document.body.append(box, probe);
  const draw = () => { const cs = getComputedStyle(probe), vv = window.visualViewport, mm = q => matchMedia(q).matches;
    box.textContent = [
      `inner  ${innerWidth}×${innerHeight}  dpr ${devicePixelRatio}`,
      `visual ${vv ? Math.round(vv.width) + "×" + Math.round(vv.height) + " @" + Math.round(vv.offsetLeft) + "," + Math.round(vv.offsetTop) : "-"}`,
      `screen ${screen.width}×${screen.height}  avail ${screen.availWidth}×${screen.availHeight}`,
      `safe   L${cs.paddingLeft} R${cs.paddingRight} T${cs.paddingTop} B${cs.paddingBottom}`,
      `full   ${!!document.fullscreenElement}  mode ${mm("(display-mode: fullscreen)") ? "fullscreen" : mm("(display-mode: standalone)") ? "standalone" : "browser"}`,
      `orient ${(screen.orientation && screen.orientation.type) || "-"}`,
      `ua     ${(navigator.userAgent.match(/(Chrome|SamsungBrowser)\/[\d.]+/) || ["?"])[0]}`,
    ].join("\n"); };
  draw(); addEventListener("resize", draw); document.addEventListener("fullscreenchange", () => setTimeout(draw, 300)); if (window.visualViewport) visualViewport.addEventListener("resize", draw); setInterval(draw, 1000);
}
