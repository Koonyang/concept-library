/* 무대 — 책 소각·보스 책 합치기·오답 책·유닛 반짝임(stage.js 가 부름) */
import * as THREE from "three";
import { burnBook as burnBookFx, bonkBook, BONK_HIT_AT, giftMotes, mergeBooks as mergeBooksFx, MERGE_MS } from "./fx.js";
import { furnaceCut, BEAT as BURN_BEAT } from "./burncut.js";
import { BURN_MS, BURN_FAST_MS, BURN_HALL_MS, BURN_HALL_FAST_MS, BURN_LEGEND_MS, BONK_MS } from "./stage-common.js";

export function installBooks(hub) {
  Object.assign(hub, { burnBook, mergeBooks, wrongBonk, unitPoint, flashUnit, giftGlint, ringInfo });
  /* ---------- 도서관 책 소각 ---------- */
  /* 사서 앞 공중, 상반신 높이. 가로는 사서(x=-2.6) 조금 오른쪽 앞, 세로는 가운데 */
  function burnPoint() {
    const w = hub.canvas.clientWidth || hub.canvas.width, h = hub.canvas.clientHeight || hub.canvas.height, wide = w / h >= 1;
    const f = hub.debug.librarian && hub.figures.get("lib:" + hub.debug.librarian);
    const p = f ? f.F.obj.position : new THREE.Vector3(wide ? hub.LIB_POSE.wideX : hub.LIB_POSE.tallX, 0, hub.LIB_POSE.z);
    const ht = f ? f.F.height * f.F.obj.scale.y : 1.9;
    return new THREE.Vector3(p.x + (wide ? 0.85 : 0.55), p.y + ht * 0.62, p.z + 0.9);
  }
  hub.burnTok = null;
  /* 소각: 중앙 홀(화로가 있는 세트)이면 화로 정화 컷신, 아니면 사서 앞 허공에서 흩날림 */
  async function burnBook(o = {}) {
    if (hub.burnTok) hub.finishNow();
    if (hub.furnace) return burnFurnace(o);
    const tok = hub.burnTok = { abort: false, fast: !!o.fast, waits: new Set() };
    const B = burnBookFx(hub.fx, burnPoint(), o.cover || null, new THREE.Color(hub.debug.spark || 0xffb46a).getHex(), o.n || 1);
    B.info.mode = "air"; hub.debug.burn = B.info; hub.debug.burns = (hub.debug.burns || 0) + 1;
    try { await hub.tween(tok, tok.fast ? BURN_FAST_MS : BURN_MS, k => B.set(k)); }
    finally { B.end(); if (hub.burnTok === tok) hub.burnTok = null; B.info.papers = 0; }
    hub.cheer();
  }
  /* 화로 소각 컷신(2026-12-25 큐 양 C안 "불 속으로", burncut.js): 책이 떠오르고 카메라가 점점 빨리 화로로 → 불 속 → 탐 → 고요 → 정화된 책장 → 홀.
     불 장막이 화면을 다 덮은 사이에 카메라를 제자리로 돌려 둔다. o.pages 얻은 것 등급들, o.onCue("burn"|"pages") 소리 자리, o.seek() 화면 확인용(진행도를 밖에서 정함) */
  async function burnFurnace(o) {
    const tok = hub.burnTok = { abort: false, fast: !!o.fast, waits: new Set() }, F = hub.furnace;
    const mouth = new THREE.Vector3(...F.mouth);
    const pull = { dz: Math.max(3.4, hub.camBase.pos.z - mouth.z - 2.6), dy: mouth.y + 0.5 - hub.camBase.pos.y, ly: mouth.y + 0.7 - hub.camBase.look.y };
    const B = furnaceCut(hub.fx, hub.cam, o);
    hub.debug.burn = B.info; hub.debug.burns = (hub.debug.burns || 0) + 1;
    Object.assign(hub.focus, { x: mouth.x, z: mouth.z }, pull); hub.focus.target = 0; hub.focus.hold = true;
    const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), cues = [["burn", BURN_BEAT.rise], ["pages", BURN_BEAT.hush]];
    const hold = !tok.fast && B.info.best === "L" ? BURN_LEGEND_MS : 0, ms = tok.fast ? BURN_HALL_FAST_MS : BURN_HALL_MS + hold, h0 = BURN_BEAT.hush * BURN_HALL_MS;
    const step = k => {
      B.set(k); F.surge(sm(k / BURN_BEAT.dive) * (1 - sm((k - BURN_BEAT.open) / 0.09)));
      hub.focus.k = k < BURN_BEAT.burn ? Math.pow(Math.min(1, k / 0.25), 2.4) : 0;   /* 천천히 출발해 점점 빨리 뛰어든다 */
      while (cues.length && k >= cues[0][1]) { const [n] = cues.shift(); if (o.onCue && !tok.fast) try { o.onCue(n); } catch (e) { console.warn(e); } }
    };
    try { await hub.tween(tok, o.seek ? 1e9 : ms, k => {
      if (o.seek) return step(o.seek());
      const t = k * ms; step(tok.abort || !hold || t < h0 ? Math.min(1, t / (ms - hold)) : t < h0 + hold ? BURN_BEAT.hush : (t - hold) / (ms - hold)); }); }
    finally { B.end(); F.surge(0); hub.focus.target = 0; hub.focus.hold = false; hub.focus.k = 0; hub.debug.focusK = 0; Object.assign(hub.focus, hub.FOCUS0);
      if (hub.burnTok === tok) hub.burnTok = null; }
    hub.cheer();
  }
  /* ---------- 보스 책 합쳐짐 (접대 화면) ---------- */
  hub.mergeTok = null;
  function mergePoint() {
    const w = hub.canvas.clientWidth || hub.canvas.width, h = hub.canvas.clientHeight || hub.canvas.height, wide = w / h >= 1;
    return new THREE.Vector3(wide ? -1.35 : 0, wide ? 1.35 : 2.0, 1.4);   /* 가로: 오른쪽 목록 때문에 왼쪽으로 */
  }
  async function mergeBooks(o = {}) {
    if (hub.mergeTok) hub.finishNow();
    const tok = hub.mergeTok = { abort: false, fast: !!o.fast, waits: new Set() };
    const B = mergeBooksFx(hub.fx, mergePoint(), o.covers || [], o.boss || null);
    hub.debug.merge = B.info; hub.debug.merges = (hub.debug.merges || 0) + 1;
    try { await hub.tween(tok, tok.fast ? 1100 : MERGE_MS, k => B.set(k)); }
    finally { B.end(); if (hub.mergeTok === tok) hub.mergeTok = null; B.info.papers = 0; }
  }
  /* ---------- 오답 연출 ---------- */
  /* 머리 위에서 책이 떨어져 콩(맞는 순간 Hit_A·흔들림) → 옆으로 튕겨 사라짐. 입력은 막지 않는다(UI 가 기다리지 않아도 됨).
     겹쳐 부르면 앞의 것은 바로 치우고 새로. finishNow() 로 바로 끝 */
  hub.bonkTok = null; hub.debug.bonk = { books: 0, count: 0, hits: 0 };
  async function wrongBonk(ids) {
    if (hub.bonkTok) { hub.bonkTok.abort = true; for (const w of [...hub.bonkTok.waits]) w(); }
    const tok = hub.bonkTok = { abort: false, waits: new Set() };
    const want = Array.isArray(ids) ? new Set(ids) : null;
    const list = [...hub.figures.entries()].filter(([id, f]) => f.side === "ally" && !f.dead && f.F.obj.visible && (!want || want.has(id))).map(([, f]) => f);
    const books = list.map((f, i) => { const o = f.F.obj; return bonkBook(hub.fx, new THREE.Vector3(o.position.x, o.position.y + f.F.height * o.scale.y, o.position.z), i); });
    hub.debug.bonk.books = books.length; hub.debug.bonk.count++;
    let hit = false;
    const doHit = () => { if (hit) return; hit = true; hub.camShake.amp = Math.max(hub.camShake.amp, 0.09);
      hub.debug.bonk.hits++;
      const capped = pr => Promise.race([pr, new Promise(r => setTimeout(r, 1500))]);
      list.forEach(f => { if (hub.figures.get(f.unit.id) !== f || f.dead) return;
        capped(f.F.act("Hit_A", { once: true, speed: 1.7, fadeMs: 40 })).then(() => { if (hub.figures.get(f.unit.id) === f && !f.dead && f.F.current === "Hit_A") f.F.act("Idle", { fadeMs: 150 }); }); }); };
    /* 맞는 순간은 프레임이 아니라 시계로(느린 기기에서 프레임이 늦어도 움찔·흔들림이 제때) */
    hub.sleep(tok, BONK_MS * BONK_HIT_AT).then(() => { if (!tok.abort) doHit(); });
    try { await hub.tween(tok, BONK_MS, k => books.forEach(B => B.set(k))); }
    finally {
      if (!tok.abort) doHit();     /* 프레임·타이머가 아주 늦은 기기에서도 움찔·흔들림은 빠지지 않게 */
      books.forEach(B => B.end());
      if (hub.bonkTok === tok) { hub.bonkTok = null; hub.debug.bonk.books = 0; }
    }
  }
  const v3 = new THREE.Vector3();
  /* 화면 좌표: part "head"(기본) = 머리 위(주사위 줄 자리), "body" = 몸통 가운데(일방 공격·흐트러진 대상을 노리는 자리) */
  function unitPoint(id, part = "head") {
    const f = hub.figures.get(id); if (!f) return null;
    const at = f.entering ? f.home : f.F.obj.position, S = f.entering || f.F.obj.scale.y, y = part === "body" ? f.F.height * 0.4 : f.F.height + 0.25 / S;   /* entering: 등장 중엔 다 선 자리·크기 기준(주사위가 출렁이지 않게, entrance.js) */
    v3.set(at.x, at.y + y * S, at.z).project(hub.cam);
    const r = hub.canvas.getBoundingClientRect();
    return { x: r.left + (v3.x + 1) / 2 * r.width, y: r.top + (1 - v3.y) / 2 * r.height };
  }

  /* 그 유닛의 발밑 고리를 잠깐 반짝(체력바를 누르면, 2026-11-23): 0.9초 동안 밝아졌다 커졌다 돌아온다 */
  const flashes = new Map(); hub.flashes = flashes;
  /* 시간은 장면 dt(0.05초로 자름)로 센다: 느린 기기에서 한 장면이 0.9초를 넘어도 반짝임이 한 번은 보이게 */
  function flashUnit(id) { const f = hub.figures.get(id); if (!f || !f.ring || f.dead) return false; flashes.set(id, 0); hub.debug.flash = id; return true; }
  hub.tickers.add(dt => { for (const [id, el] of flashes) { const f = hub.figures.get(id), k = (el + dt * 1000) / 900; flashes.set(id, el + dt * 1000);
    if (!f || !f.ring || k >= 1) { if (f && f.ring) { f.ring.material.opacity = f.ringOp; f.ring.scale.setScalar(1); } flashes.delete(id); continue; }
    const p = Math.sin(Math.PI * k) * (0.6 + 0.4 * Math.cos(k * Math.PI * 6) ** 2);   /* 한 번 크게 + 잔물결 */
    f.ring.material.opacity = f.ringOp + (1 - f.ringOp) * p; f.ring.scale.setScalar(1 + 0.35 * p); } });

  /* 기프트 발동: 그 사서 몸에 은은한 빛 알갱이 한 번(겹쳐 불러도 하나만) */
  const glinting = new Set();
  function giftGlint(id) { const f = hub.figures.get(id); if (!f || f.dead || glinting.has(id)) return false; glinting.add(id); hub.debug.giftGlints = (hub.debug.giftGlints || 0) + 1;
    const o = f.F.obj; giftMotes(hub.fx, () => o.position, f.F.height * o.scale.y); setTimeout(() => glinting.delete(id), 1100); return true; }
  hub.debug.glinting = () => glinting.size;
  /* 편 고리 상태(테스트·UI용): {color:"#rrggbb", radius(월드), opacity, visible} */
  function ringInfo(id) {
    const f = hub.figures.get(id); if (!f) return null;
    return { color: "#" + f.ring.material.color.getHexString(), radius: f.ringR * f.F.obj.scale.x, opacity: f.ring.material.opacity, visible: f.ring.visible && f.F.obj.visible };
  }
}
