/* 무대 — 교환 연출: 한 합의 움직임·타격·쓰러짐·흐트러짐·기 모으기·막 끝(stage.js 가 부름). 이펙트를 고칠 땐 스킬 stage-fx */
import * as THREE from "three";
import { warmItems } from "./hall-acts.js";
import { warmEntrance } from "./entrance.js";
import { warmCuts } from "./cutscene.js";
import { shatter, tear, kickup } from "./moments.js";
import { mark, HANDS } from "./marks.js";
import { MONSTERS } from "./monsters.js";
import { MAGIC_MODELS, HAND_ATTACK } from "./looks.js";
import { SPECIAL_MOVES, libMove, pickMove, pickCombo } from "./moves.js";
import { unravel, warmUnravel } from "./unravel.js";
import { CUSTOM_FX, tierRank, burst, flash, ring, fragments, dropBook, bonkBook, typeFx, HIT_LEAD, warmHitFx, giftMotes, legendFx, LEGEND_GOLD } from "./fx.js";
import { furnaceCut } from "./burncut.js";
import { LEGEND_RIGS, SEAL_BEAT_MS, sealRig, nightRig } from "./legend.js";
import { PAGE_RIGS, afterimage } from "./compose.js";
import "./page-rigs.js";
import { warmAuras } from "./status-aura.js";
import { camPlan } from "./camwork.js";
import { rollKind, warmDice } from "./die-roll.js";
import { CLASH_MS, STEP_MS, MAX_MS, FAST_MS, HIT_AT, SLOW_MS, SLOW_SCALE, HITLAG_MS, HITLAG_HEAVY_MS, HITLAG_FAST_MS, HEAVY_HIT, HEAVY_SHAKE, KICK_MIN, KICK_MAX, HIT_POSE_S, ATTACK_ANIM } from "./stage-common.js";

export function installPlay(hub) {
  Object.assign(hub, { warmFx, warmLater, warmRest, setStaggered, setCharging, play, sceneEnd, finishNow });
  /* ---------- 교환 연출 ---------- */
  let current = null;                                   /* 진행 중인 play 의 토큰 */
  hub.guestNow = null;
  const sleep = (tok, ms) => new Promise(res => { if (tok.abort || ms <= 0) return res(); const t = setTimeout(done, ms); tok.waits.add(done); function done() { clearTimeout(t); tok.waits.delete(done); res(); } }); hub.sleep = sleep;
  /* 프레임마다 fn(k), 끝은 프레임이 아니라 시계로 정한다 — 느린 기기에서도 연출(특히 빨리 감기)이 제시간에 끝난다 */
  const tween = (tok, ms, fn) => new Promise(res => { if (tok.abort || ms <= 0) { fn(1); return res(); } const t0 = performance.now(); let done = false;
    const end = () => { if (done) return; done = true; clearTimeout(timer); off(); tok.waits.delete(end); fn(1); res(); };
    const off = hub.S.onFrame(() => { const k = Math.min(1, (performance.now() - t0) / ms); if (k >= 1 || tok.abort) return end(); fn(k); });
    const timer = setTimeout(end, ms); tok.waits.add(end); }); hub.tween = tween;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const cardTier = card => { if (!card) return "N"; const P = (window.Game && Game.data.PAGE_BY[card]); if (P) return P.rarity || "N";
    const ci = window.Game && Game.battle.cardInfo(card); return ci && ci.big ? "SR" : "N"; };
  const tierOf = ev => [ev.a && ev.a.card, ev.b && ev.b.card].map(cardTier).reduce((m, t) => tierRank(t) > tierRank(m) ? t : m, "N");
  const dieType = (st, which) => { const d = st && st[which + "Die"]; return d && d.type; };
  function attackClip(f, type) { if (type === "방어") return "Block"; if (type === "회피") return "Dodge_Backward";
    return (f.look && (f.look.magic || MAGIC_MODELS.has(f.look.model))) ? "Spellcast_Shoot" : (ATTACK_ANIM[type] || "1H_Melee_Attack_Slice_Diagonal"); }
  const coverUrl = () => { try { const src = window.Game && hub.guestNow && Game.data.bookCoverSrc(hub.guestNow); return src ? new URL("../../" + src, import.meta.url).href : null; } catch (e) { return null; } }; hub.coverUrl = coverUrl;

  /* 전용 책장 모션(moves.js): 건너뛰기(tok.abort)면 tween 이 바로 끝 상태로 → 몸은 원래 방향 */
  function specialMove(tok, f, card, fast) {
    const sp = hub.debug.special; sp.n++; sp.live = true; sp.ry0 = f.F.obj.rotation.y; sp.card = card;
    const ctx = { speed: fast ? 2.2 : 1, tween: (ms, fn) => tween(tok, ms, fn),
      flash: p => { sp.flash++; flash(hub.fx, p, 0xffffff, 2.2); burst(hub.fx, p, 0xdff6ff, 16, 1.4); hub.camShake.amp = Math.max(hub.camShake.amp, fast ? 0.05 : 0.12); } };
    const pr = SPECIAL_MOVES[card](f.F, ctx).catch(e => console.warn(e)).finally(() => { sp.live = false; });
    tok.moves = (tok.moves || []).concat(pr); return pr;
  }
  /* 사서 전투 몸동작(moves.js libMove): 그 단계 주사위 종류의 동작 여러 개 중 하나(pickMove). 사서가 아니거나 주사위가 없으면 false(손님은 attackClip 그대로)
     lead = 그 단계 맞는 순간까지 남은 ms. o = {big: 마무리 한 방, slow: 앞 단계 슬로우 초, next: 다음 단계}. 공격이 이어지면 두 동작이 한 벌(pickCombo, 지거나 비기면 끊김). 전용 책장 모션(막기)이 나올 단계는 건드리지 않는다 */
  /* 곁눈의 주사위(pet.js): 주인은 휘두르지 않고 곁눈이 달려든다 */
  const petDie = (st, which) => !!(st && st[which + "Die"] && st[which + "Die"].pet), petWon = st => !!(st && st.dmg && petDie(st, st.winner === "b" ? "b" : "a"));
  function libStep(tok, f, which, st, lead, card, fast, o = {}) {
    if (!f || f.dead || !f.F.body || !st) return false; if (petDie(st, which)) return true;
    const kind = dieType(st, which); if (!LIB_KIND.test(kind || "")) return false;
    const res = st[which + "Result"]; if (res === "block" && SPECIAL_MOVES[card]) return true;
    const side = Math.sign(Math.sin(f.F.obj.rotation.y)) || 1, look = f.look || {};
    const hand = HAND_ATTACK[look.hand] || "slash", ok = res !== "lose" && res !== "draw", nk = o.next && dieType(o.next, which);
    const link = f.combo; f.combo = null;   /* 앞 단계에서 정해 둔 이어지는 동작 */
    const pair = ok && OFFENSE.test(kind) && OFFENSE.test(nk || "") ? pickCombo(f.F, kind, nk, { hand, mid: !!link }) : null; if (pair) f.combo = pair.next;
    const move = link || (pair ? pair.first : pickMove(f.F, kind, { hand, libId: look.libId, big: !!o.big && ok })); f.libMove = move; if (link) f.F._libBag.last = link;
    (hub.debug.libMoves = hub.debug.libMoves || []).push(kind); (hub.debug.libMoveIds = hub.debug.libMoveIds || []).push(move.id);
    const pr = libMove(f.F, kind, { tween: (ms, fn) => tween(tok, ms, fn), lead, speed: fast ? 2.2 : 1, move, result: res, side, slow: o.slow }).catch(e => console.warn(e));
    tok.moves = (tok.moves || []).concat(pr); return true;
  }
  /* 마무리 한 방: 주사위 둘 이상인 교환의 마지막 단계에서 이김, 또는 그 단계로 상대가 쓰러짐 → 큰 동작 */
  function bigStep(ev, i, which) {
    const L = (ev.steps || []).filter(s => !petDie(s, which)), st = (ev.steps || [])[i]; if (!st || st !== L[L.length - 1] || !st.dmg || st[which + "Result"] === "lose") return false;
    return st.dmg.unit !== (ev[which] && ev[which].unit) && (L.length > 1 || ((ev.result && ev.result.dead) || []).includes(st.dmg.unit));
  }
  /* 건너뛰기로 끊긴 교환 정리: 자리는 그대로 둔다(막이 끝날 때 sceneEnd 가 되돌림) */
  function settle(tok) {
    for (const [id, f] of hub.figures) { if (f.dead) continue; f.F.act("Idle", { fadeMs: 80 }); }
    hub.camwork.cut(); hub.dim.target = 0; hub.time.scale = 1;
  }
  const away = f => f.F.obj.position.distanceTo(f.home) > 0.05;
  const faceTo = (f, p) => { const o = f.F.obj.position; f.F.obj.rotation.y = Math.atan2(p.x - o.x, p.z - o.z); };
  /* 합 치러 나간 유닛이 설 자리: 상대 옆(자기 편 쪽으로 1.25). 다른 유닛이 이미 서 있으면 앞뒤로 비켜 선다 */
  function meetSpot(anchor, mover) {
    const ap = anchor.F.obj.position, dir = mover.side === "ally" ? -1 : 1;    /* 사서는 상대 왼쪽, 적은 오른쪽에 선다(편이 섞이지 않게) */
    const base = new THREE.Vector3(ap.x + dir * 1.25, 0, ap.z);
    for (const dz of [0, -1.05, 1.05, -1.9, 1.9]) { const c = base.clone().setZ(THREE.MathUtils.clamp(ap.z + dz, -2.0, 2.0));
      if (![...hub.figures.values()].some(o => o !== mover && o !== anchor && !o.dead && o.F.obj.position.distanceTo(c) < 1.05)) return c; }
    return base;
  }

  /* cine = {ctl}: 마지막 적이면 컷신(cutscene.js finale) */
  async function killUnit(tok, id, isFinal, onCue, cine) {
    const f = hub.figures.get(id); if (!f || f.dead) return; f.dead = true;
    const fast = tok.fast; f.ring.visible = false;
    f.F.act("Death_A", { once: true, speed: fast ? 2.4 : 1.4 });
    const cut = cine && isFinal && !fast && !tok.abort && f.side === "enemy"; if (cut) hub.camwork.home(500); else await sleep(tok, fast ? 220 : 520);
    const pos = f.F.obj.position.clone();
    const pal = f.look ? [f.look.palette.accent, f.look.palette.cloth, f.look.palette.light] : [0x6e2c38];
    const hex = pal.map(c => new THREE.Color(c).getHex()), enemy = f.side === "enemy", bookMs = isFinal ? 1760 : 1100, lead = enemy && !isFinal && !fast ? 260 : 0;   /* 몸이 낱장으로 바스라져 떨어지는 책에 모인다(사서는 흩날림). lead = 바스라지는 게 보이고 나서 책이 떨어진다 */
    const turn = () => {
      unravel(hub.fx, { body: f.F.obj, pos, h: f.F.height * f.F.obj.scale.y, colors: hex, book: enemy ? bookMs : 0, lead, ms: fast ? 700 : 1500 }); hub.debug.unravels = (hub.debug.unravels || 0) + 1;
      if (enemy && onCue && !tok.abort) try { onCue("fall"); } catch (e) { console.warn(e); }
      return enemy && !lead ? drop() : null; };
    const drop = () => { hub.debug.bookDrops++; return dropBook(hub.fx, pos, coverUrl(), new THREE.Color(hub.debug.spark || 0xffd28a).getHex(), bookMs); };
    if (cut) { await hub.cutWeave(f, bookMs, 520, cine.ctl, turn); return; }
    turn(); if (cine && cine.lost && isFinal && !fast && !tok.abort && !enemy) { hub.camwork.home(400); await hub.cutFall(f, cine.ctl); return; }
    if (lead) { await sleep(tok, lead); drop(); }
    await sleep(tok, fast ? 150 : (isFinal ? 1100 : 520));
  }

  /* 종류별 로우폴리 타격 이펙트(fx.js typeFx): 맞은 쪽 몸에 이긴 주사위 종류(참격·관통·타격), 막거나 흘린 쪽엔 방어·회피. 비김엔 없음 */
  hub.debug.typeFx = []; hub.debug.typeFxLive = 0;
  /* 첫 타격·첫 쓰러짐·최후의 일격 때 셰이더를 만드느라 멈칫하지 않게, 쓰일 재질을 보이지 않는 곳에 한 번 붙여 미리 컴파일한다.
     셰이더는 안개·빛 구성(층마다 등불·소품 빛 수가 다름)에 따라 달라지므로 setFloor 끝에 부른다 */
  let dummyCover = null, warmKeep = null;
  /* 데울 것 한 벌(보이지 않게) */
  function warmSet() {
    /* compile() 만으로는 실제 그릴 때와 셰이더 키가 어긋나는 재질이 있어(투명 여부 등), 카메라 앞에 두고 색을 쓰지 않게(colorWrite=false) 한 프레임 실제로 그린다 */
    const warm = new THREE.Group(), fake = { add: obj => warm.add(obj) }, far = new THREE.Vector3(0, 0, 0); hub.fxRoot.add(warm);
    warm.position.copy(hub.cam.position).add(hub.cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(3));
    for (const k of ["참격", "관통", "타격", "방어", "회피"]) typeFx(fake, k, far);
    warmHitFx(fake);   /* Blender 타격 이펙트 셰이더(fxSweep): 모델을 받기 전이어도 미리 */
    if (!dummyCover) { const c = document.createElement("canvas"); c.width = c.height = 1; dummyCover = c.toDataURL(); }
    sealRig(fake, { obj: new THREE.Object3D(), height: 1.6 }).group.traverse(n => { n.visible = true; });   /* 전설 봉인 디졸브 재질 */
    nightRig(fake, { obj: new THREE.Object3D(), height: 1.6 }).group.traverse(n => { n.visible = true; });   /* 「밤에 들어 올린 것」 달·손·보석·밤 웅덩이 */
    burst(fake, far, 0xffffff, 2); flash(fake, far, 0xffffff); ring(fake, far, 0xffffff); fragments(fake, far, [0xffffff], 2); dropBook(fake, far, dummyCover, 0xffffff); bonkBook(fake, far); giftMotes(fake, null); warmAuras(warm); warmDice(warm); warmUnravel(fake, far); warmItems(warm); warmEntrance(fake); warmCuts(fake); hub.emo.warm(warm);   /* 감정 빛 방울·물결 */
    if (hub.furnace) { const B = furnaceCut(fake, hub.cam, { cover: dummyCover, n: 1 }); B.set(0.45); B.group.traverse(n => { n.visible = true; }); }   /* 화로 소각 컷신 */
    warm.add(new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), new THREE.MeshBasicMaterial({ map: chargeTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })));   /* 큰 일격 경고 기운 */
    warm.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), new THREE.MeshBasicMaterial({ color: 0xffe08a })));   /* 흐트러짐 별 고리 */
    warm.traverse(n => { if (n.material) [].concat(n.material).forEach(m => { m.colorWrite = false; m.depthWrite = false; }); if (n.isMesh || n.isPoints || n.isLine || n.isSprite) n.frustumCulled = false; });
    return warm;
  }
  function warmWave() {
    hub.waveMat.uniforms.tDiffuse.value = hub.waveTex(); hub.waveMat.colorWrite = false; const ac = hub.renderer.autoClear; hub.renderer.autoClear = false; hub.renderer.render(hub.waveScene, hub.waveCam); hub.renderer.autoClear = ac; hub.waveMat.colorWrite = true;
  }
  /* 재질을 지우면 three 가 그 셰이더도 버려 실제로 쓸 때 다시 만든다 → 마지막 데움 묶음 하나는 지우지 않고 쥐고 있는다(이전 묶음만 지움) */
  function keepWarm(warm) {
    hub.fxRoot.remove(warm); if (warmKeep) warmKeep.traverse(n => { if (n.material) [].concat(n.material).forEach(m => m.dispose()); if (n.geometry && !n.geometry.userData.keep) n.geometry.dispose(); }); warmKeep = warm;
  }
  const warmFail = e => { hub.debug.warmErr = String(e && e.stack || e); /* WebGL 없음 등 — 그냥 넘어감 */ };
  function warmFx() {
    dropLazy();   /* 조금씩 데우던 중이면 그만두고 새 층에 맞춰 한 번에 */
    try { const warm = warmSet(); hub.renderer.compile(hub.scene, hub.cam); hub.renderer.render(hub.scene, hub.cam); warmWave(); keepWarm(warm); } catch (e) { warmFail(e); }
  }
  /* 앱을 켤 때(2026-12-27): 첫 화면·사서부터 보이고, 데우기는 warmRest() 뒤 한 프레임에 한 조각씩 — 평소 그리는 화면에 한 조각만 얹어 그린다.
     debug.warm: "wait" → "run" → "done". 끝나기 전에 다른 층으로 가면 setFloor 가 한 번에 데운다 */
  let lazy = null;
  function dropLazy() { if (lazy) { hub.tickers.delete(lazy.tick); if (lazy.warm) keepWarm(lazy.warm); lazy = null; } hub.debug.warm = "done"; }
  function warmLater() { dropLazy(); lazy = {}; hub.debug.warm = "wait"; }
  function warmRest() {
    if (!lazy || lazy.tick) return; let parts = null, i = -1; const me = lazy; hub.debug.warm = "run";   /* 층(layers)으로 가린다: visible 은 자식까지 가려서 */
    me.tick = () => { try {
      if (!parts) { me.warm = warmSet(); parts = []; me.warm.traverse(n => { if (n.material) { parts.push(n); n.layers.set(31); } }); return; }
      const n = parts.length; i++;
      if (i < n) { hub.renderer.compile(parts[i], hub.cam, hub.scene); return; }   /* 먼저 전부 주문만(그래픽 칩이 뒤에서 만든다) → 그다음 하나씩 그려 확정 */
      if (i > n) parts[i - n - 1].layers.set(31);
      if (i < n * 2) { parts[i - n].layers.set(0); return; }
      warmWave(); dropLazy();
    } catch (e) { warmFail(e); dropLazy(); } };
    hub.tickers.add(me.tick);
  }
  const bodyPos = f => { const o = f.F.obj; return o.position.clone().add(new THREE.Vector3(0, f.F.height * o.scale.y * 0.55, 0.3)); };
  /* 이 단계에서 피해를 준 공격 종류(없으면 null). part "strike" = 공격 이펙트(맞는 순간보다 HIT_LEAD 먼저), "guard" = 방어·회피(맞는 순간) */
  const strikeType = st => { const t = st && st.dmg ? dieType(st, st.winner === "b" ? "b" : "a") : null; return /^(참격|관통|타격)$/.test(t || "") ? t : null; };
  function typeFxStep(st, A, B, T, part) {
    const side = w => w === "a" ? A : w === "b" ? B : null, other = f => f === A ? (B || T) : A;
    const shot = (kind, f, from) => { if (!f || f.dead) return; const dir = from ? Math.sign(f.F.obj.position.x - from.F.obj.position.x) || 1 : 1;
      if (typeFx(hub.fx, kind, bodyPos(f), dir, () => hub.debug.typeFxLive--)) { hub.debug.typeFx.push(kind); hub.debug.typeFxLive++; } };
    /* 공격 이펙트는 공격자 기준(2026-12-18 큐 양): 공격자 몸에서 시작해 맞는 쪽 몸으로 */
    const strike = (kind, hitF, atk) => { if (!hitF) return; if (!atk || atk === hitF) return shot(kind, hitF, null);
      const to = bodyPos(hitF), dir = Math.sign(to.x - atk.F.obj.position.x) || 1;
      if (typeFx(hub.fx, kind, bodyPos(atk), dir, () => hub.debug.typeFxLive--, to)) { hub.debug.typeFx.push(kind); hub.debug.typeFxLive++; hub.debug.typeFxFrom = atk.unit ? atk.unit.id : null; } };
    if (part === "strike") { const t = strikeType(st); if (t) { const w = st.winner === "b" ? "b" : "a"; strike(t, hub.figures.get(st.dmg.unit), side(w)); } return; }
    for (const [w, r] of [["a", st.aResult], ["b", st.bResult]]) { if (r === "block") shot("방어", side(w), other(side(w))); else if (r === "evade") shot("회피", side(w), other(side(w))); }
  }
  /* 합에서 다가가는 쪽: 공격 주사위 쪽, 같은 갈래(공격끼리·수비끼리)면 무작위 */
  const OFFENSE = /^(참격|관통|타격)$/, LIB_KIND = /^(참격|관통|타격|방어|회피)$/;
  function clashMover(ev, A, D, st) {
    if (ev.kind !== "clash" || D !== hub.figures.get(ev.b && ev.b.unit)) return A;
    const oa = OFFENSE.test(dieType(st, "a") || ""), ob = OFFENSE.test(dieType(st, "b") || "");
    const who = oa === ob ? (Math.random() < 0.5 ? A : D) : oa ? A : D; hub.debug.clashMover = who === A ? "a" : "b"; return who;
  }
  async function playDefault(tok, ev, o) {
    hub.endJolts();
    const A = hub.figures.get(ev.a.unit), B = ev.b ? hub.figures.get(ev.b.unit) : null, T = hub.figures.get(ev.target) || B;
    if (!A || !T) return;
    for (const f of [A, B, T]) if (f) f.combo = null;
    const steps = ev.steps || [], tier = tok.tier, rank = tierRank(tier), fast = tok.fast;
    /* 한 교환 = 달려가기(~0.3) → 맞기(0.4, 단계가 여럿이면 0.8까지) → 밀려남 0.12 → 돌아오기 0.2 (×dur).
       빨리 감기는 그 합이 FAST_MS 가 되게 dur 를 줄인다 */
    /* 전설(L) 책장: 쓴 쪽 책장 id(그 책장 전용 연출을 고른다). 장치(LEGEND_RIGS)가 있는 책장은 단계 사이를 봉인 박자(SEAL_BEAT_MS)로 늘린다 */
    const legendCard = rank >= 4 ? [ev.a && ev.a.card, ev.b && ev.b.card].find(c => cardTier(c) === "L") : null;
    const rigCard = legendCard && LEGEND_RIGS[legendCard] ? legendCard : [ev.a && ev.a.card, ev.b && ev.b.card].find(c => c && PAGE_RIGS[c]);   /* 조립 연출(compose.js)은 등급과 상관없이 */
    const rigMaker = rigCard && (LEGEND_RIGS[rigCard] || PAGE_RIGS[rigCard]);
    const span = (steps.length > 1 ? 0.8 : HIT_AT) + 0.32;
    const dur = fast ? FAST_MS / span : Math.min(MAX_MS, CLASH_MS + STEP_MS * Math.max(0, steps.length - 1));
    const runMs = dur * 0.3, hitMs = dur * HIT_AT;
    /* 기다림은 교환 시작 시각 기준으로 잰다: 프레임이 늦어 한 구간이 밀려도 다음 구간이 줄어 전체 길이는 그대로 */
    let T0 = performance.now(); const left = at => Math.max(0, T0 + at - performance.now());
    /* 한쪽은 제자리, 다가가는 쪽만 상대 옆으로 걸어간다(2026-12-10 큐 양: 맞는 쪽이 맞으러 달려가지 않게).
       일방 공격 = 공격하는 쪽(A)이 간다. 합 = 공격 주사위(참격·관통·타격) 쪽이 수비 주사위(방어·회피) 쪽으로, 둘이 같은 갈래면 무작위.
       자리는 막이 끝날 때까지 그대로(sceneEnd 가 되돌림) */
    const D = (ev.kind === "clash" && B) ? B : T;
    const [anchor, mover] = D === A ? [D, A] : clashMover(ev, A, D, steps[0]) === D ? [A, D] : [D, A];
    const from = mover.F.obj.position.clone(), to = meetSpot(anchor, mover);
    const movers = from.distanceTo(to) > 0.05 ? [[mover, from, to]] : [];
    /* 앞 합에 나와 있던 유닛 중 이번 합에 안 끼는 쪽은 새로 나오는 유닛과 동시에 제자리로(나와 있는 건 늘 2명 안팎) */
    for (const f of hub.figures.values()) if (!f.dead && f !== A && f !== B && f !== T && away(f)) { movers.push([f, f.F.obj.position.clone(), f.home.clone(), true]); }
    const mid = anchor.F.obj.position.clone().lerp(to, 0.5);
    movers.forEach(([f, , dst]) => { f.F.act("Running_A", { fadeMs: 80 }); faceTo(f, dst); });
    if (movers.some(m => m[0] === mover)) faceTo(anchor, to);   /* 기다리는 쪽은 다가오는 상대를 본다 */
    /* 사서는 달려가는 끝자락부터 첫 동작을 시작한다(2026-12-23): 준비 → 휘두름이 맞는 순간 전에 보이게. 교환 길이는 그대로 */
    const st0 = steps[0] || {}, cardA = ev.a && ev.a.card, cardB = ev.b && ev.b.card, begun = new Set(), pre = Math.min(hitMs, fast ? 130 : 250);
    const open1 = (f, w, card) => { if (f && !tok.abort && !begun.has(f) && libStep(tok, f, w, st0, left(hitMs), card, fast, { big: bigStep(ev, 0, w), next: steps[1] })) begun.add(f); };
    /* 시전 컷신(o.cast = {unit, kind, info, ctl}, cutscene.js cutIn): 다 달려간 뒤 휘두르기 직전에 책장이 뜬다. 그만큼 시계를 미루고, 갈라지는 책장 너머로 첫 동작이 시작된다 */
    const cast = !fast && o.cast && !(o.cast.ctl.quick && o.cast.ctl.quick()) ? o.cast : null;
    /* 다시 굴리는 주사위(폭주·골라 굴리기, die-roll.js): 치기 직전에 굴리는 과정을 보여 주고 그만큼 시계를 미룬다. 빨리 감기는 합 패널에 눈만 남긴다 */
    const rollSide = st => fast || !st ? null : rollKind(st.aDie) ? "a" : rollKind(st.bDie) ? "b" : null;
    const rollDice = async (i, move) => { const w = rollSide(steps[i]); if (!w || tok.abort) return; const f = w === "a" ? A : B, foe = w === "a" ? (ev.kind === "clash" && B ? B : T) : A;
      await hub.dieRoll(tok, f, steps[i][w + "Die"], { foe, move, quick: o.cine && o.cine.quick, onCue: o.onCue, onPhase: (n, k) => { if (o.onRoll) try { o.onRoll(i, w, n, k); } catch (e) { console.warn(e); } } }); };
    const roll0 = rollSide(steps[0]);
    if (!cast && !roll0) sleep(tok, left(hitMs - pre)).then(() => { open1(A, "a", cardA); if (ev.kind === "clash") open1(B, "b", cardB); });
    /* 카메라는 이번 합 자리로 옮겨 간다(센 책장일수록 더 가까이). 막 안에서는 다음 합 자리로 이어서 옮긴다 */
    hub.focus.x = mid.x; hub.focus.z = mid.z; hub.focus.target = rank >= 2 && !fast ? 0.75 : 0.3;
    /* 카메라 연출(camwork.js): 희귀·전설 책장만. 빨리 감기는 정면 그대로 */
    const cw = hub.camwork, useCard = rigCard || [ev.a && ev.a.card, ev.b && ev.b.card].find(c => tierRank(cardTier(c)) === rank), useA = !!(ev.a && ev.a.card === useCard), camP = fast ? null : camPlan(useCard, rank, !!rigMaker);
    const camS = Math.sign(useA ? A.home.x - T.home.x : (B || T).home.x - A.home.x) || -1, camOpp = useA ? (ev.kind === "clash" && B ? B : T) : A;
    if (camP) { const p = camOpp === anchor ? anchor.F.obj.position : to; cw.aimAt(p); camP.open(cw, camS); } else cw.home(fast ? 120 : 320);
    if (rank >= 2 && !fast) hub.dim.target = rank >= 4 ? 0.8 : rank >= 3 ? 0.7 : 0.4; else if (rank >= 3) hub.dim.target = 0.5;
    await tween(tok, left(runMs), k => { const e = ease(k); movers.forEach(([f, from, to]) => f.F.obj.position.lerpVectors(from, to, e)); });
    movers.forEach(([f, , , home]) => { if (!begun.has(f)) f.F.act("Idle", { fadeMs: 60 }); if (home) f.F.obj.rotation.y = f.homeRy; });
    faceTo(A, (A === anchor ? mover : anchor).F.obj.position); if (D !== A) faceTo(D, A.F.obj.position);
    if (cast && !tok.abort) { for (const [f] of movers) if (!f.dead) f.F.act("Idle", { fadeMs: 60 }); await hub.cutIn(cast.unit, cast.kind, cast.ctl, cast.info); T0 = performance.now() - (hitMs - pre); }
    if (roll0 && !tok.abort) { await rollDice(0, true); T0 = performance.now() - (hitMs - pre); }
    /* 공격 동작 */
    open1(A, "a", cardA); if (ev.kind === "clash") open1(B, "b", cardB);
    if (!begun.has(A)) A.F.act(attackClip(A, dieType(st0, "a")), { once: true, speed: fast ? 2.2 : 1.3, fadeMs: 60 });
    if (ev.kind === "clash" && B && !begun.has(B)) B.F.act(attackClip(B, dieType(st0, "b")), { once: true, speed: fast ? 2.2 : 1.3, fadeMs: 60 });
    /* 공격 이펙트를 먼저 띄우고(HIT_LEAD) 몸에 닿는 순간까지 기다린다. 달려가는 중엔 띄우지 않는다 */
    const approach = async (i, at, from) => { const st = steps[i] || {}, t = petWon(st) ? null : strikeType(st);
      if (t) { await sleep(tok, left(Math.max(from, at - HIT_LEAD[t]))); if (tok.abort) return; if (hub.debug.hitClock.length > 40) hub.debug.hitClock.shift(); hub.debug.hitClock.push({ kind: t, fx: performance.now() }); typeFxStep(st, A, B, T, "strike"); }
      await sleep(tok, left(at)); };
    await approach(0, hitMs, runMs);
    let knocked = null;
    /* 맞는 순간들: 40%~80% 사이에 단계마다 */
    const hitSpan = steps.length > 1 ? (rigMaker && !fast ? SEAL_BEAT_MS : (dur * 0.4) / (steps.length - 1)) : 0, hp = mid.clone().setY(1.35), deadNow = (ev.result && ev.result.dead) || [];
    const spark = new THREE.Color(rank >= 4 ? LEGEND_GOLD : (hub.debug.spark || 0xffd28a)).getHex();
    /* 전설 장치: 책장 쓴 쪽의 상대에게 건다(legend.js). 단계마다 rig.seal, 끝에 rig.lock */
    let rig = null, holder = null, opp = null;
    if (rigMaker) { const w = ev.a && ev.a.card === rigCard ? "a" : "b"; holder = w === "a" ? A : B; opp = w === "a" ? (ev.kind === "clash" && B ? B : T) : A;
      if (opp && !opp.dead) { const o3 = opp.F.obj;
        rig = rigMaker(hub.fx, { obj: o3, height: opp.F.height * o3.scale.y }, { clock: () => performance.now(), light: hub.borrowLight, speed: fast ? 2.5 : 1,
          flash: (p, c, sz) => flash(hub.fx, p, c, sz), burst: (p, c, n, sp) => burst(hub.fx, p, c, n, sp), shake: a => { hub.camShake.amp = Math.max(hub.camShake.amp, fast ? a * 0.5 : a); },
          sound: n => { if (o.onCue) try { o.onCue(n); } catch (e) { console.warn(e); } }, cam: k => { if (!fast) hub.focus.target = THREE.MathUtils.clamp(k, 0, 1); },
          ghost: (who, g) => { const f = who === "foe" ? opp : holder; if (f && !f.dead) { const d = f.F.obj.position.clone().sub((f === opp ? holder : opp).F.obj.position).setY(0); afterimage(hub.fx, f.F.obj, { ...g, back: d.lengthSq() > 1e-4 ? d.normalize() : new THREE.Vector3(-1, 0, 0) }); hub.debug.ghosts = (hub.debug.ghosts || 0) + 1; } },
          freeze: ms => { opp.frozenUntil = Math.max(opp.frozenUntil || 0, performance.now() + ms); } });
        hub.debug.legendRig = rig.info; } }
    /* 최후의 일격: 때린 쪽 어깨 너머로 휘돌며 쓰러질 적에게 다가가고 슬로우 동안 계속 흐른다. 전용 장치가 맺는 중이면 그 카메라를 따른다 */
    const finCam = (f, last) => { if (fast || (rig && last)) return; const s = Math.sign((f === A ? (B || T) : A).home.x - f.home.x) || -1; cw.aimAt(f.F.obj.position); hub.focus.target = Math.max(hub.focus.target, 0.8); cw.to({ yaw: 0.26 * s, pitch: 0, push: 0.13, aim: 0.6, roll: -0.03 * s }, 620, { ease: "out", creep: { yaw: 0.06 * s } }); };
    for (let i = 0; i < Math.max(1, steps.length); i++) {
      if (tok.abort) break;
      const st = steps[i] || {};
      /* 맞는 순간은 종류별 이펙트(typeFx)와 전용 장치가 말한다. 그 위에 겹치던 옛 노란 도형·삼각 조각은 뺐다(2026-12-28 큐 양). 비김처럼 아무 이펙트도 없는 단계만 작은 빛 하나 */
      if (!rig && !strikeType(st) && !petWon(st) && ![st.aResult, st.bResult].some(r => r === "block" || r === "evade")) {
        if (st.aResult === "draw" && B) { hub.debug.tears = (hub.debug.tears || 0) + 1; tear(hub.fx, { pos: A.F.obj.position.clone().lerp(B.F.obj.position, 0.5).setY(1.0), dir: Math.sign(B.F.obj.position.x - A.F.obj.position.x) || 1, colors: [A.look.palette.accent, B.look.palette.accent], fast }); } else flash(hub.fx, hp, spark, 0.7); }
      if (rank >= 3 && !rig && !petWon(st)) ring(hub.fx, hp, spark, 4);
      if (petWon(st)) { /* 콕 쪼는 것은 pet.js 가 그린다 */ } else if (rig) { rig.seal(i, !(st.dmg && holder && st.dmg.unit === holder.unit.id)); hub.debug.legend = (hub.debug.legend || 0) + 1; }
      else if (legendCard) { legendFx(hub.fx, legendCard, hp); hub.debug.legend = (hub.debug.legend || 0) + 1; }
      /* 히트렉 + 큰 피해(최대 체력의 HEAVY_HIT 이상)면 화면 흔들림 */
      const hitF = st.dmg && hub.figures.get(st.dmg.unit), heavy = !!(hitF && hitF.unit && hitF.unit.maxHp && st.dmg.hp >= hitF.unit.maxHp * HEAVY_HIT);
      if (heavy) hub.debug.heavyHits++;
      const lastHit = o.final && st.dmg && deadNow.includes(st.dmg.unit) && !steps.slice(i + 1).some(x => x && x.dmg && x.dmg.unit === st.dmg.unit);
      if (camP) camP.beat(cw, camS, i, !(st.dmg && st.dmg.unit === (useA ? A : B || T).unit.id));
      else if (heavy && !lastHit) cw.jab(fast ? 0.05 : 0.13, fast ? 220 : 460);   /* 큰 한 방: 확 다가갔다 풀림 */
      hub.camShake.amp = Math.max(hub.camShake.amp, heavy ? (fast ? HEAVY_SHAKE * 0.5 : HEAVY_SHAKE) : fast ? 0.02 : (rank >= 2 ? 0.05 : 0.03));
      if (hitF && !tok.abort) {
        /* 맞은 자세로 먼저 꺾고 → 그 자세로 멈춤 → 풀리며 밀려남. 세기는 최대 체력 대비 피해 */
        const pow = hitF.unit && hitF.unit.maxHp ? Math.min(1, (st.dmg.hp || 0) / (hitF.unit.maxHp * HEAVY_HIT)) : 0, atk = hitF === A ? (B || T) : A;
        hitF.F.act(i % 2 ? "Hit_B" : "Hit_A", { once: true, speed: fast ? 2 : 1.2, fadeMs: 50 }); hitF.F.update(HIT_POSE_S);
        const lag = fast ? HITLAG_FAST_MS : HITLAG_MS + (HITLAG_HEAVY_MS - HITLAG_MS) * pow, kn = hub.knockOf(hitF, atk && atk !== hitF ? atk.F.obj.position : mid, pow, fast);
        hub.hitlag(hitF, lag, kn.dx, kn); knocked = hitF;
        if (pow > 0.8 && !lastHit) hub.watch(hitF, [A, B, T].filter(Boolean).map(x => x.unit.id));   /* 옆 사람들이 움찔·폴짝 */
        if (atk && atk !== hitF && atk.look && strikeType(st) && !rig && !petWon(st)) { const M = MONSTERS[atk.look.monster], kd = atk.side === "ally" ? (HANDS[atk.look.hand] ? atk.look.hand : "book") : M && M.kind, h = Math.min(1.9, hitF.F.height * hitF.F.obj.scale.y), d = hitF.F.obj.position.x - atk.F.obj.position.x;   /* 적 종류·사서가 든 물건마다 다른 타격 흔적(marks.js). 전용 장치가 도는 책장은 그 장치가 말한다 */
          if (kd && mark(hub.fx, kd, { pos: hitF.F.obj.position.clone().setY(h * 0.5), dir: Math.sign(d) || -1, h, pow, palette: atk.look.palette, fast })) (hub.debug.marks = hub.debug.marks || []).push(kd); }
        if (pow > 0.8) { hub.debug.kicks = (hub.debug.kicks || 0) + 1; kickup(hub.fx, { pos: hitF.F.obj.position, pow, colors: [hitF.look.palette.accent], fast }); }
        { const w = st.winner === "b" ? "b" : "a", atkF = w === "b" ? B : A; if (atkF && atkF !== hitF && !atkF.dead && !rig && !petDie(st, w) && steps.length > 1 && bigStep(ev, i, w)) for (const d of fast ? [0] : [0, 70]) setTimeout(() => { if (!tok.abort && !atkF.dead && atkF.F.obj.visible) { const v = atkF.F.obj.position.clone().sub(hitF.F.obj.position).setY(0); afterimage(hub.fx, atkF.F.obj, { color: new THREE.Color(atkF.look.palette.accent).getHex(), n: d ? 1 : 2, ms: 380, drift: 0.28, back: v.lengthSq() > 1e-4 ? v.normalize() : v.set(-1, 0, 0) }); hub.debug.trails = (hub.debug.trails || 0) + 1; } }, d); }   /* 연타의 마무리: 때리는 몸 뒤로 잔상 */
        if (hub.alive && pow > 0.8) hub.alive.startle(pow);   /* 묵직한 한 방에 무대 식구들이 놀란다 */
        hub.kickCam(kn.dx, kn.dz, (KICK_MIN + (KICK_MAX - KICK_MIN) * pow) * (fast ? 0.5 : 1), lag);
        const hc = hub.debug.hitClock[hub.debug.hitClock.length - 1]; if (hc && !hc.hit) hc.hit = performance.now();
      }
      if (!fast && !rig) {   /* 찰나의 슬로우(전설 장치는 빼고 — 상대만 멈추고 사서 동작은 제 속도): 실제 SLOW_MS 동안 SLOW_SCALE 배, 그다음 SSR 은 0.4배 300ms 더 */
        hub.time.scale = SLOW_SCALE; hub.debug.slow.n++; hub.debug.slow.minScale = Math.min(hub.debug.slow.minScale, SLOW_SCALE);
        setTimeout(() => { if (performance.now() < hub.slowHoldUntil) return; hub.time.scale = rank >= 4 ? 0.25 : rank >= 3 ? 0.4 : 1; setTimeout(() => { if (performance.now() >= hub.slowHoldUntil) hub.time.scale = 1; }, 300); }, SLOW_MS);
      }
      if (o.onStep) { try { o.onStep(i); } catch (e) { console.warn(e); } }
      /* 반응 */
      if (st.aResult === "block" || st.bResult === "block") { const d = st.aResult === "block" ? A : B, card = d === A ? ev.a && ev.a.card : ev.b && ev.b.card;
        if (d && SPECIAL_MOVES[card] && !d.dead) specialMove(tok, d, card, fast); else if (d && !(d.F.body && d.libMove && d.libMove.keep)) d.F.act("Block_Hit", { once: true, fadeMs: 50 }); }
      if (st.aResult === "evade" || st.bResult === "evade") { const d = st.aResult === "evade" ? A : B; if (d && !d.F.body) d.F.act("Dodge_Backward", { once: true, fadeMs: 50 }); }   /* 사서는 libStep 이 옆으로 피함 */
      typeFxStep(st, A, B, T, "guard");
      /* 최후의 일격: 전투를 끝내는 교환(o.final)에서 쓰러질 적에게 들어가는 마지막 한 방 */
      if (lastHit && hub.figures.get(st.dmg.unit)) {
        const f = hub.figures.get(st.dmg.unit), q = f.F.obj; finCam(f, i === steps.length - 1); hub.finisher(q.position.clone().add(new THREE.Vector3(0, f.F.height * q.scale.y * 0.55, 0)), fast); }
      if (st.dmg && o.onHit) { try { o.onHit(i); } catch (e) { console.warn(e); } }
      if (i < steps.length - 1) {   /* 다음 단계: 사서는 그 주사위 종류 동작을 미리 시작(맞는 순간에 맞춰) */
        if (rollSide(steps[i + 1]) && !tok.abort) { await sleep(tok, 120); const t1 = performance.now(); await rollDice(i + 1, false); T0 = Math.max(T0 + performance.now() - t1, performance.now() + 200 - hitMs - hitSpan * (i + 1)); }
        const nx = steps[i + 1] || {}, lead = left(hitMs + hitSpan * (i + 1));
        if (!tok.abort) { const so = w => ({ big: bigStep(ev, i + 1, w), next: steps[i + 2], slow: fast || rig ? 0 : 0.11 }); libStep(tok, A, "a", nx, lead, cardA, fast, so("a")); if (ev.kind === "clash") libStep(tok, B, "b", nx, lead, cardB, fast, so("b")); }
        if (!tok.abort && hub.petStrike) for (const [w, f, x] of [["a", A, B || T], ["b", B, A]]) if (petDie(nx, w) && f && x && !x.dead) hub.petStrike(tok, f, x, lead, fast);
        await approach(i + 1, hitMs + hitSpan * (i + 1), 0);
      }
    }
    /* 전설 장치: 마지막 단계 뒤 잠금. 책장 쓴 쪽은 손을 들어 잠그는 동작, 잠김이 보일 때까지 기다린다(빨리 감기는 안 기다림) */
    let late = 0;
    if (rig && !tok.abort) { const t1 = performance.now(), lockMs = rig.lock();
      if (camP && rig.info.ok) { camP.lock(cw, camS, Math.max(160, (rig.info.lockIn || 0) + camP.clickMs)); if (camP.click) sleep(tok, (rig.info.lockIn || 0) + camP.clickMs).then(() => { if (!tok.abort) camP.click(cw, camS); }); }
      if (!fast) { if (holder && !holder.dead) sleep(tok, Math.max(0, rig.info.lockIn - 150)).then(() => { if (!tok.abort && !holder.dead) holder.F.act("Spellcast_Long", { once: true, speed: 1.5, fadeMs: 80 }); });
        await sleep(tok, lockMs); }
      late = performance.now() - t1; }
    if (rig && tok.abort) { rig.end(); if (opp) opp.frozenUntil = 0; }
    if (tok.abort) hub.endJolts();
    /* 진 쪽 밀려남: 맞아서 이미 밀려난 쪽은 시간만 채운다 */
    const loser = ev.win === "ally" ? (A.side === "enemy" ? A : B) : ev.win === "enemy" ? (A.side === "ally" ? A : B) : (ev.kind !== "clash" ? T : null);
    const pushAt = hitMs + hitSpan * Math.max(0, steps.length - 1) + dur * 0.12 + late;
    if (loser && !loser.dead && loser === knocked) await sleep(tok, left(pushAt));
    else if (loser && !loser.dead) { const from = loser.F.obj.position.clone(), to = from.clone().add(new THREE.Vector3(Math.sign(loser.home.x) * 0.3, 0, 0));
      await tween(tok, left(pushAt), k => loser.F.obj.position.lerpVectors(from, to, 1 - Math.pow(1 - k, 3))); }
    hub.dim.target = 0; if (camP && !o.final && !tok.abort) cw.home(520);
    /* 쓰러짐 → 조각 → 책 */
    const dead = (ev.result && ev.result.dead) || [];
    const lost = !!(o.lost && o.cine), cine = lost ? { lost, ctl: { ...o.cine, onCue: o.onCue } } : o.final && o.cine ? { ctl: { ...o.cine, onCue: o.onCue } } : null;
    for (const id of dead) await killUnit(tok, id, (o.final || lost) && id === dead[dead.length - 1], o.onCue, cine);
    /* 흐트러짐 표시 */
    for (const id of (ev.result && ev.result.staggered) || []) { const f = hub.figures.get(id); if (f && !f.dead && !f.stars && !tok.abort) { hub.debug.shatters = (hub.debug.shatters || 0) + 1; shatter(hub.fx, { pos: f.F.obj.position, h: Math.min(2.2, f.F.height * f.F.obj.scale.y), w: (f.F.halfW || 0.35) * 2, colors: [f.look.palette.accent, f.look.palette.cloth || f.look.palette.accent], fast });
      if (!fast) { hub.camwork.aimAt(f.F.obj.position); hub.camwork.jab(0.12, 620); await sleep(tok, 260); f.F.act("Hit_A", { once: true, speed: 0.8, fadeMs: 60 }); hub.camShake.amp = Math.max(hub.camShake.amp, 0.09); await sleep(tok, 220); } } setStaggered(id, true); }
    /* 제자리로 돌아가지 않는다: 남은 시간만 채우고 다음 합으로(막이 끝나면 sceneEnd) */
    const endAt = hitMs + hitSpan * Math.max(0, steps.length - 1) + dur * 0.32 + late;
    if (!dead.length) await sleep(tok, left(endAt));
    if (tok.moves) await Promise.all(tok.moves);   /* 전용 모션이 정면으로 돌아올 때까지 */
    for (const f of [A, B, T]) if (f && !f.dead && f.F.current !== "Idle" && !/Death/.test(f.F.current || "")) f.F.act("Idle", { fadeMs: 120 });
    if (o.final && !tok.abort) hub.victory();
  }

  /* 흐트러진 유닛 머리 위 별 고리 */
  function setStaggered(id, on) {
    const f = hub.figures.get(id); if (!f) return;
    if (on && !f.stars) { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xffe08a });
      for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), m); const a = i / 5 * Math.PI * 2; s.position.set(Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3); g.add(s); }
      g.position.y = f.F.height + 0.15; f.F.obj.add(g); f.stars = g; f.starsOff = hub.S.onFrame(dt => { g.rotation.y += dt * 3; }); g.traverse(n => { if (n.isMesh) n.userData.own = true; }); }
    if (!on && f.stars) { f.F.obj.remove(f.stars); f.starsOff(); f.starsOff = null; f.stars.traverse(n => { if (n.isMesh) { n.geometry.dispose(); n.material.dispose(); } }); f.stars = null; }
  }

  /* 큰 일격을 준비하는 적(2026-12-05 큐 양): 발밑에서 퍼져 나가는 붉은 경고 고리 + 몸으로 빨려 드는 불씨. 빛은 새로 안 씀(셰이더 그대로) */
  const CHARGE_COLOR = 0xff5236;
  let chargeTexC = null;   /* 세로 그라데이션(아래 진함 → 위 투명) + 옅은 세로 줄, 여러 적이 같이 씀 → 지우지 않게 복제해서 씀 */
  function chargeTex() {
    if (!chargeTexC) { const c = document.createElement("canvas"); c.width = 64; c.height = 64; const x = c.getContext("2d");
      const gr = x.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); x.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(0,0,0,${0.25 + (i % 3) * 0.15})`; x.fillRect(i * 8 + 3, 0, 3, 64); }
      chargeTexC = new THREE.CanvasTexture(c); chargeTexC.userData.keep = true; }
    const t = chargeTexC.clone(); t.needsUpdate = true; return t;
  }
  function setCharging(id, on) {
    const f = hub.figures.get(id); if (!f) return;
    if (on && !f.charge && !f.dead) {
      const g = new THREE.Group(), h = f.F.height || 1.8, add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide };
      const base = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.6, 40), new THREE.MeshBasicMaterial({ color: CHARGE_COLOR, opacity: 0.5, ...add }));
      base.rotation.x = -Math.PI / 2; base.position.y = 0.03; g.add(base);
      const waves = [0, 1].map(() => { const w = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.63, 40), new THREE.MeshBasicMaterial({ color: CHARGE_COLOR, opacity: 0, ...add })); w.rotation.x = -Math.PI / 2; w.position.y = 0.035; g.add(w); return w; });
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.6, h * 0.95, 24, 1, true), new THREE.MeshBasicMaterial({ color: CHARGE_COLOR, map: chargeTex(), opacity: 0.4, ...add }));
      col.position.y = h * 0.475; g.add(col);   /* 아래가 진하고 위로 사라지는 붉은 기운 */
      const emMat = new THREE.MeshBasicMaterial({ color: 0xff8a4a, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
      const emGeo = new THREE.TetrahedronGeometry(0.05, 0), embers = [];
      for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(emGeo, emMat); g.add(m); embers.push({ m, a: i / 12 * Math.PI * 2, ph: (i * 0.37) % 1 }); }
      g.traverse(n => { if (n.isMesh) n.userData.own = true; });
      f.F.obj.add(g); f.charge = g;
      let t = 0;
      const tick = dt => { t += dt; const beat = 0.5 + 0.5 * Math.sin(t * 5);
        base.material.opacity = 0.35 + beat * 0.3; col.material.opacity = 0.22 + beat * 0.2; col.material.map.offset.y = -(t * 0.35 % 1) * 0.15;
        waves.forEach((w, i) => { const k = (t / 1.1 + i * 0.5) % 1; w.scale.setScalar(1 + k * 0.9); w.material.opacity = 0.55 * (1 - k); });
        for (const e of embers) { const k = (e.ph + t * 0.7) % 1, r = 0.75 * (1 - k) + 0.12, a = e.a + k * 2.2;   /* 바깥 아래 → 가슴 높이 안쪽으로 */
          e.m.position.set(Math.cos(a) * r, 0.08 + k * h * 0.55, Math.sin(a) * r); e.m.scale.setScalar(0.6 + (1 - k) * 0.8); e.m.rotation.set(t * 4, t * 3, 0); }
        emMat.opacity = 0.55 + beat * 0.35; g.visible = F_vis(); };
      const F_vis = () => f.F.obj.visible && !f.dead;
      hub.tickers.add(tick); f.chargeOff = () => hub.tickers.delete(tick);
      hub.debug.charging = (hub.debug.charging || 0) + 1;
    }
    if (!on && f.charge) { f.chargeOff(); f.chargeOff = null; f.F.obj.remove(f.charge);
      f.charge.traverse(n => { if (n.isMesh) { n.geometry.dispose(); if (n.material.map) n.material.map.dispose(); n.material.dispose(); } }); f.charge = null; hub.debug.charging = Math.max(0, (hub.debug.charging || 0) - 1); }
  }
  const chargingIds = () => [...hub.figures.entries()].filter(([, f]) => f.charge).map(([id]) => id); hub.chargingIds = chargingIds;

  async function play(ev, o = {}) {
    if (!ev || ev.kind === "skip" || !ev.a) return;
    if (current) finishNow();
    hub.gestStop(); hub.enterFinish();
    const tok = current = { abort: false, fast: !!o.fast, waits: new Set(), tier: tierOf(ev) };
    hub.debug.lastTier = tok.tier; const t0 = performance.now();
    try {
      const custom = CUSTOM_FX.get(ev.a.card) || (ev.b && CUSTOM_FX.get(ev.b.card));
      if (custom) {
        const hitDone = sleep(tok, (tok.fast ? FAST_MS : CLASH_MS) * HIT_AT);
        await custom({ stage: hub.S, ev, a: (hub.figures.get(ev.a.unit) || {}).F, b: ev.b ? (hub.figures.get(ev.b.unit) || {}).F : null, target: (hub.figures.get(ev.target) || {}).F,
          fast: tok.fast, wait: ms => sleep(tok, ms), burst: (p, c, n) => burst(hub.fx, p, c, n), flash: (p, c) => flash(hub.fx, p, c), shake: a => { hub.camShake.amp = a; }, hitAt: hitDone });
        (ev.steps || []).forEach((st, i) => { if (o.onStep) o.onStep(i); if (st.dmg && o.onHit) o.onHit(i); });
        for (const id of (ev.result && ev.result.dead) || []) await killUnit(tok, id, o.final, o.onCue);
      } else await playDefault(tok, ev, o);
    } finally {
      if (tok.abort) { /* 건너뛰기: 남은 반응을 바로 정리 */
        for (const id of (ev.result && ev.result.dead) || []) { const f = hub.figures.get(id); if (f && !f.dead) { f.dead = true; f.F.obj.visible = false; f.ring.visible = false; if (f.side === "enemy") hub.debug.bookDrops++; } }
        if (o.onHit && !tok.hitsSent) {}
        settle(tok);
      }
      if (current === tok) current = null;
      hub.debug.lastPlayMs = performance.now() - t0;
    }
  }
  /* 막 끝: 나간 유닛을 제자리로(걸어서 0.35초, fast 는 바로), 방향·카메라도 원래대로 */
  let sceneTok = null;
  hub.busyPlay = () => !!(current || sceneTok);
  async function sceneEnd(o = {}) {
    if (sceneTok) { sceneTok.abort = true; for (const w of [...sceneTok.waits]) w(); }
    const tok = sceneTok = { abort: false, waits: new Set() };
    hub.focus.target = 0; if (o.fast) hub.camwork.cut(); else hub.camwork.home(420); hub.dim.target = 0; hub.time.scale = 1; hub.endJolts();
    const won = hub.debug.gest.now.length && [...hub.figures.values()].every(f => f.side === "ally" || f.dead);   /* 이겼으면 그 자리에서 승리 몸짓을 잇는다 */
    if (!won) hub.gestStop();
    const back = won ? [] : [...hub.figures.values()].filter(f => !f.dead && (away(f) || Math.abs(f.F.obj.rotation.y - f.homeRy) > 0.01));
    const froms = back.map(f => f.F.obj.position.clone());
    back.forEach(f => { if (away(f)) { f.F.act("Running_A", { fadeMs: 80 }); faceTo(f, f.home); } });
    try { await tween(tok, o.fast ? 0 : 350, k => back.forEach((f, i) => f.F.obj.position.lerpVectors(froms[i], f.home, ease(k)))); }
    finally { back.forEach(f => { f.F.obj.position.copy(f.home); f.F.obj.rotation.y = f.homeRy; if (!f.dead && f.F.current !== "Cheer") f.F.act("Idle", { fadeMs: 120 }); });
      if (sceneTok === tok) sceneTok = null; }
  }
  function finishNow() { hub.cutStop(); for (const tok of [current, hub.burnTok, hub.mergeTok, hub.bonkTok, ...(hub.partyToks || [])]) { if (!tok) continue; tok.abort = true; for (const w of [...tok.waits]) w(); hub.endJolts(); }
    if (hub.emo.busy()) hub.emo.finish(); }   /* 감정 빛은 흡수 중일 때만 바로 넣는다(막 중간의 바닥 빛은 그대로) */
}
