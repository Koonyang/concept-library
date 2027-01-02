/* 전투 화면 — 개막: 교환을 차례로 보여 주고 막을 끝냄(battle.js 가 부름) */
import { sfx } from "./sfx.js";
import { HEAVY_HIT, HOLD_MS, TYPE_KO, typeIcon } from "./battle-common.js";
import { statusIcon } from "./status-icons.js";

export function installOpen(hub) {
  Object.assign(hub, { floatNum });
  /* ---------- 개막 ---------- */
  hub.fast = false; hub.skipAll = false; let holdT = 0;
  hub.el.skip.addEventListener("pointerdown", () => { clearTimeout(holdT); holdT = setTimeout(() => { holdT = 0; hub.skipAll = true; hub.stage.finishNow(); }, HOLD_MS); });
  hub.el.skip.addEventListener("pointerup", () => { if (holdT) { clearTimeout(holdT); holdT = 0; hub.fast = true; } });
  hub.el.skip.addEventListener("pointercancel", () => { clearTimeout(holdT); holdT = 0; });

  function floatNum(uid, text, cls, icon, up = 26, min = 104) {
    const p = hub.pointOf(uid); if (!p) return; const n = document.createElement("div"); n.className = "float-num " + cls; n.textContent = text; if (icon) n.insertAdjacentHTML("afterbegin", statusIcon(icon));
    n.style.left = p.x + "px"; n.style.top = Math.max(p.y - up, min) + "px"; hub.root.appendChild(n); setTimeout(() => n.remove(), 950);
  }
  /* 동료에게 건넨 것(battle.js 합동 연타·맡겨 두기·빌려주기) */
  /* 상태를 다루는 효과·회복의 짧은 글(effects.js 2026-12-25). 그림(아이콘)이 있는 것은 숫자만 */
  const stWord = f => f.kind === "heal" ? `+${f.n}` : f.kind === "calm" ? `흐트러짐 +${f.n}` : f.kind === "cleanse" ? "정화" : f.kind === "detonate" ? `-${f.hp}` : f.kind === "burn" ? `-${f.hp}` : f.kind === "cover" ? `막음 ${f.n}` : f.kind === "marked" ? `표식 +${f.n}` : f.kind === "focused" ? "집중!" : "", stBad = f => ["detonate", "burn", "marked"].includes(f.kind); hub.stWord = stWord;
  const partyWord = f => f.kind === "relay" ? `이어받음 ${f.type} ${f.n}` : f.kind === "entrust" ? `맡김 ${f.type} ${f.n}` : f.kind === "claim" ? `찾아감 +${f.n}` : f.kind === "lend" ? "덮인 사본" : f.kind === "open" ? "사본 펼침" : f.kind === "gone" ? "사본 사라짐" : ""; hub.partyWord = partyWord;
  /* 동료를 돕는 책장의 연출(stage/party-act.js). busy = 그 순간 교환에 끼는 유닛 */
  const partyAct = async (f, busy) => { if (hub.skipAll || !hub.stage.partyAct) return; try { await hub.stage.partyAct(f, { fast: hub.fast, busy, onCue: n => sfx[n] && sfx[n]() }); } catch (e) { console.warn(e); } }; hub.partyAct = partyAct;
  /* 시전 컷신(stage/cutscene.js cutIn): 적의 큰 일격과 전설·최상급 책장은 한 접대에서 그 책장을 처음 쓸 때 한 번, 휘두르기 직전에 책장이 화면의 주인공으로 뜬다. 누르면 빨리, 길게 누르면 건너뜀 */
  const ctl = { quick: () => hub.fast, skip: () => hub.skipAll || !hub.alive, onCue: n => sfx[n] && sfx[n]() }, seenCut = new Set(); if (window.__noCut) seenCut.has = () => true;
  const cutKind = x => !x || !x.unit || !x.card ? null : x.unit[0] === "e" ? (hub.isBig(x.card, x.unit) ? "big" : null) : ["L", "SSR"].includes((hub.G.data.PAGE_BY[x.card] || {}).rarity) ? "legend" : null;
  const willCut = x => !hub.fast && !hub.skipAll && !!cutKind(x) && !seenCut.has(x.unit[0] + x.card);
  const faceOf = x => { const c = hub.G.battle.cardInfo(x.card, x.unit) || hub.G.data.PAGE_BY[x.card] || {}; return { key: x.card, name: c.name || "", foe: x.unit[0] === "e", dice: (c.dice || []).map(d => { const ko = d.ko || TYPE_KO[d.type] || d.type; return { ko, min: d.min, max: d.max, icon: typeIcon(ko) }; }) }; };
  /* 한 교환에 둘 다 있으면 사서 책장 먼저(적의 것은 다음에 쓸 때) */
  function castOf(ev) { const x = [ev.b, ev.a].filter(willCut).sort((p, q) => (cutKind(q) === "legend") - (cutKind(p) === "legend"))[0]; if (!x) return null; seenCut.add(x.unit[0] + x.card); return { unit: x.unit, kind: cutKind(x), ctl, info: { face: faceOf(x) } }; }
  async function runOpen() {
    if (hub.busy || hub.B().phase !== "assign") return;
    if (!hub.G.battle.ready()) { hub.setMsg("대상을 정하지 않은 주사위가 있어", "bad", 2400); return; }
    const plan = hub.G.battle.plan(); if (hub.stage.castPrep) for (const r of plan) for (const x of [r.a, r.b]) if (willCut(x)) hub.stage.castPrep(faceOf(x));   /* 이번 막에 뜰 책장을 미리 그려 둔다 */
    const R = hub.G.battle.stepBegin(); if (!R) return;
    hub.busy = true; hub.fast = false; hub.skipAll = false; hub.sel = null; hub.selCard = null; hub.el.learn.classList.remove("on"); hub.hideInfo();
    const before = hub.chipRects(); hub.barSnap = hub.snapUnits(); hub.render();
    hub.renderStack(plan); hub.el.dice.hidden = true; hub.placeStack(); hub.flip(before);   /* 개막: 남은 주사위가 모두 바닥 더미로 */
    for (;;) {
      const before = hub.snapUnits();
      const ev = hub.G.battle.stepNext(R); if (!ev) break;
      if (ev.kind === "skip") continue;
      if (hub.skipAll) { hub.barSnap = null; continue; }
      if (ev.kind === "entrust") {   /* 맡겨 두기: 치지 않고 값만 남긴다 → 상자에 담아 닫는 연출 + 머리 위 값 */
        for (const f of ev.fx.filter(partyWord)) { floatNum(f.unit, partyWord(f), "fx"); }
        hub.barSnap = null; hub.renderBars(); const en = ev.fx.find(f => f.kind === "entrust"); if (en) { hub.hideClash(); await partyAct(en); if (!hub.alive) return; } continue; }
      hub.barSnap = before; hub.renderBars(hub.barSnap);
      /* 바닥 더미에서 지금 교환의 줄을 치운다(남은 줄이 다음 순서) */
      const at = plan.findIndex(r => (r.a.unit === ev.a.unit && r.a.die === ev.a.die) || (r.b && ev.b && r.b.unit === ev.a.unit && r.b.die === ev.a.die));
      if (at >= 0) plan.splice(0, at + 1); hub.renderStack(plan); hub.placeStack();
      /* 흐트러진 적 상대 방어·회피만 남은 교환(ev.idle): 합 패널·무대 연출 없이 넘긴다. 책장 효과 표시(아래 fx)는 그대로 */
      for (const x of [ev.a, ev.b]) if (x && x.unit && x.unit[0] === "e" && hub.isBig(x.card, x.unit) && hub.stage.setCharging && !willCut(x)) hub.stage.setCharging(x.unit, false);   /* 일격이 나간다 */
      let fell = false;
      for (const f of ev.fx || []) if (f.kind === "claim") partyAct(f, [ev.a.unit, ev.b && ev.b.unit, ev.target]);   /* 맡긴 힘은 달려가는 동안 손에 닿는다(기다리지 않음) */
      const cast = ev.idle || hub.fast || hub.skipAll ? null : castOf(ev);
      if (!ev.idle) { sfx.clash(); hub.showClash(ev, hub.fast); }
      if (!ev.idle) try { await hub.stage.play(ev, { fast: hub.fast || hub.skipAll, final: hub.G.battle.outcome === "win", lost: hub.G.battle.outcome === "lose", cine: ctl, cast, onStep: i => { hub.revealClash(i); hub.snapStep(ev, i); }, onRoll: (i, k, ph, n) => { hub.rollClash(i, k, ph, n); if (ph === "add" && !hub.skipAll) { ev.boomSeen = true; floatNum(ev[k].unit, n ? `폭주 ×${n + 1}` : "폭주!", "fx boom", null, 66, 94); } }, onCue: n => { if (n === "fall") fell = true; if (sfx[n]) sfx[n](); }, onHit: i => {
        const s = ev.steps[i]; if (!s || !s.dmg) return; const side = (hub.B().units.find(u => u.id === s.dmg.unit) || {}).side;
        const hu = hub.B().units.find(u => u.id === s.dmg.unit), hd = s[(s.winner === "b" ? "b" : "a") + "Die"], hr = hu && hu.maxHp ? (s.dmg.hp || 0) / hu.maxHp : 0;
        sfx.hit(hd && hd.type, Math.min(1, hr / HEAVY_HIT), hr >= HEAVY_HIT); if (s.dmg.hp) floatNum(s.dmg.unit, "-" + s.dmg.hp, "hp" + (side === "ally" ? " ally" : "")); if (s.dmg.stagger) floatNum(s.dmg.unit, "-" + s.dmg.stagger, "st"); } });
      } catch (e) { console.warn("[battle] 연출 오류 — 건너뛰고 계속", e); }
      if (!ev.idle) hub.revealClash(); hub.barSnap = null; hub.renderBars(); if (hub.stage.syncStatus) hub.stage.syncStatus(hub.B().units); hub.syncPets();
      if (!hub.skipAll) hub.glintGifts(ev.giftPings);
      if (window.__verdictHold && !ev.idle && (window.__verdictHold === "relay" ? ev.steps.some(s => (s.aDie && s.aDie.relay) || (s.bDie && s.bDie.relay)) : window.__verdictHold === "pet" ? ev.steps.some(s => s.aDie && s.aDie.pet) : window.__verdictHold === "held" ? ev.reused : window.__verdictHold === "reroll" ? ev.steps.some(s => s.aDie && s.aDie.rolls) : ev.b)) await new Promise(() => {});   /* 화면 확인용: 합 하나 뒤에서 멈춤(tools/shot.mjs verdict) */
      if (!hub.skipAll) { hub.dropEmo(hub.fast); hub.gmWatch(); }   /* 이 교환에서 생긴 감정 코인 → 빛 / 도주 같은 기믹이 켜졌으면 표시 */
      if (!hub.skipAll) for (const w of ev.wait || []) floatNum(w.unit, `${w.types.join("·")} 대기`, "fx");   /* 안 쓰고 남은 수비 주사위 */
      /* 기믹 발동: 출혈로 잃은 체력, 걸린 상태, 얻은 빛을 머리 위에 잠깐 */
      (ev.fx || []).filter(f => f.kind !== "boom" || !ev.boomSeen).forEach((f, n) => { const side = (hub.B().units.find(u => u.id === f.unit) || {}).side, txt = f.kind === "bleed" ? `출혈 -${f.hp}` : f.kind === "light" ? `빛 +${f.n}` : f.kind === "nextLight" ? `다음 막 빛 ${f.n > 0 ? "+" : "−"}${Math.abs(f.n)}` : f.kind === "draw" ? `책장 +${f.n}` : f.kind === "place" ? (hub.PLACE_NAME[f.place] || f.place) : f.im && hub.imWord(f) ? hub.imWord(f) : partyWord(f) ? partyWord(f) : stWord(f) ? stWord(f) : f.kind === "pet" ? `곁눈 ${f.n}막` : f.kind === "boom" ? (f.n > 1 ? `폭주 ×${f.n}` : "폭주!") : `${(hub.ST()[f.status] || {}).name || f.status} ${f.n}`;
        const cls = f.kind === "bleed" || f.kind === "detonate" ? "hp" + (side === "ally" ? " ally" : "") : "fx" + (stWord(f) ? (stBad(f) ? " bad" : "") : (hub.ST()[f.status] || {}).bad || f.kind === "hurt" || f.kind === "jolt" ? " bad" : ""); if (f.im && !hub.skipAll) hub.imFlash(f.im);
        const ic = f.kind === "bleed" ? "bleed" : f.status;
        const show = () => { floatNum(f.unit, txt, cls, ic); if (!hub.skipAll && hub.stage.statusAct) hub.stage.statusAct(f, { fast: hub.fast }); };
        if (hub.fast || hub.skipAll) show(); else setTimeout(() => hub.alive && show(), 140 * n); });
      if (!hub.G.battle.outcome) { const pass = (ev.fx || []).filter(f => f.kind === "lend" || f.kind === "relay"); if (pass.length && !hub.skipAll) { await Promise.all(pass.map(f => partyAct(f))); if (!hub.alive) return; } }   /* 빌려줌·이어받음: 건네는 순간을 보여 주고 다음 합으로 */
      { const op = (ev.fx || []).find(f => f.kind === "place"); if (op && hub.stage.setPlace) { try { await hub.stage.setPlace(op.place, { fast: hub.fast, skip: hub.skipAll, from: op.unit }); } catch (e) { console.warn(e); } if (!hub.alive) return; hub.renderStatus(); } }
      if ((ev.result && ev.result.staggered || []).length) sfx.stagger();
      if ((ev.result && ev.result.dead || []).some(id => id[0] === "e") && !fell) sfx.fall();   /* 보통은 무대가 몸이 풀리는 순간 알린다. 건너뛰었을 때만 여기서 */
      if (!hub.alive) return;
    }
    const was = hub.B().scene;   /* stepEnd 는 다음 막까지 연다 → 통행세는 방금 끝난 막 번호로 찾는다 */
    hub.G.battle.stepEnd(R); hub.barSnap = null; hub.hideClash(); hub.renderStack([]);
    await placeEnd(was); if (!hub.alive) return;
    if (hub.stage.chargingIds) for (const id of hub.stage.chargingIds()) hub.stage.setCharging(id, false);
    /* 막 끝: 합 치러 나갔던 캐릭터·카메라를 한 번에 제자리로 */
    hub.dropEmo(hub.fast || hub.skipAll);
    if (window.__emoHold) await new Promise(() => {});   /* 화면 확인용: 빛이 바닥에 깔린 채 멈춤(tools/shot.mjs emo) */
    /* 제자리로 걸어가는 동안 바닥의 감정 빛이 각자 발밑 고리로 빨려 든다(고리는 그때 차오름) */
    if (hub.stage.sceneEnd) { try { await Promise.all([hub.stage.sceneEnd({ fast: hub.fast || hub.skipAll }), hub.stage.emoAbsorb ? hub.stage.emoAbsorb({ fast: hub.fast, skip: hub.skipAll }) : null]); } catch (e) { console.warn(e); } if (!hub.alive) return; }
    await gimmickEnd(); if (!hub.alive) return;
    if (hub.stage.syncUnits) hub.stage.syncUnits(hub.B().units);   /* 건너뛴 교환에서 쓰러진 적·흐트러짐까지 무대에 맞춤 */
    if (hub.G.battle.outcome) {
      const result = hub.G.battle.settle();
      hub.busy = true; hub.render(); if (hub.G.battle.outcome === "win" && hub.stage.victory) hub.stage.victory();   /* 이긴 사서들의 몸짓(건너뛰었어도 한 번) */
      await new Promise(r => setTimeout(r, hub.skipAll ? 150 : hub.fast ? 500 : 1100));
      if (hub.alive && hub.onEnd) hub.onEnd(result);
      return;
    }
    hub.busy = false; hub.render(); hub.imShow();
  }
  /* 막 끝 기믹(gimmick.js 규칙): 회복·상태·빛은 머리 위에, 분신·소환은 부모에게서 갈라져 나온다 */
  async function gimmickEnd() {
    const L = hub.G.battle.gmEvents ? hub.G.battle.gmEvents() : []; if (!L.length) return;
    const born = L.filter(f => f.kind === "spawn").map(f => hub.B().units.find(u => u.id === f.unit)).filter(Boolean);
    if (!hub.skipAll) for (const f of L) { const side = (hub.B().units.find(u => u.id === f.unit) || {}).side, good = side === "ally"; if (hub.stage.statusAct) hub.stage.statusAct(f, { fast: hub.fast });
      if (f.kind === "heal") floatNum(f.unit, "+" + f.n, "fx" + (good ? "" : " bad")); else if (f.kind === "burn") floatNum(f.unit, `-${f.hp}`, "hp" + (good ? " ally" : ""), "burn"); else if (f.kind === "draw") floatNum(f.unit, `다음 막 책장 ${f.n > 0 ? "+" : "−"}${Math.abs(f.n)}`, "fx bad"); else if (stWord(f)) floatNum(f.unit, stWord(f), "fx" + (good ? "" : " bad"), f.status); else if (f.kind === "nextLight") floatNum(f.unit, `다음 막 빛 ${f.n > 0 ? "+" : "−"}${Math.abs(f.n)}`, "fx bad"); else if (f.kind === "give") { const st = hub.ST()[f.status] || {}; floatNum(f.unit, `${st.name || f.status} ${f.n}`, "fx" + (!!st.bad === good ? " bad" : ""), f.status); } }
    if (born.length && hub.stage.addUnits) { if (!hub.skipAll) sfx.clash(); try { await hub.stage.addUnits(born, { fast: hub.fast, skip: hub.skipAll }); } catch (e) { console.warn(e); } }
  }
  /* 아공간 막 끝(핏빛 정원 통행세): 바친 수·면제·못 바침을 머리 위에, 닫히면 꽃이 터지고 원래 무대로 */
  async function placeEnd(was) {
    const pl = hub.G.battle.place ? hub.G.battle.place() : null, t = pl && pl.last;
    const sync = async () => { if (!hub.stage.place || !hub.stage.setPlace) return; const want = pl && pl.open ? pl.kind : null; if (hub.stage.place() !== want) await hub.stage.setPlace(want, { skip: true }); };
    if (!t || t.scene !== was || t.grace) { await sync(); return; }
    const quick = hub.fast || hub.skipAll; if (!hub.alive) return;
    if (t.closed && (t.burst || []).length) { hub.barSnap = hub.snapUnits(); for (const b of t.burst) { const s = hub.barSnap[b.unit]; if (s) s.hp += b.hp; } hub.renderBars(hub.barSnap); }   /* 체력 막대는 꽃이 터질 때 줄어든다 */
    if (!hub.skipAll) { for (const p of t.pay || []) floatNum(p.unit, p.exempt ? "면제" : `출혈 ${p.n} 바침`, "fx bad"); for (const id of t.fail || []) floatNum(id, "못 바침", "fx"); }
    try {
      if (hub.stage.placeToll) await hub.stage.placeToll({ pay: (t.pay || []).map(p => p.unit), fail: t.closed ? [] : t.fail }, { fast: quick, skip: hub.skipAll });
      if (t.closed && hub.stage.placeClose) { hub.fast = false;   /* 접대에 한 번뿐인 순간: 앞에서 빨리 감았어도 제 박자로 시작(누르면 다시 빨라짐) */
        await hub.stage.placeClose({ fail: t.fail, burst: t.burst }, { quick: () => hub.fast, skip: () => hub.skipAll || !hub.alive, onCue: n => sfx[n] && sfx[n](),
          onBurst: () => { if (!hub.alive) return; hub.barSnap = null; hub.renderBars(); if (!hub.skipAll) for (const b of t.burst || []) floatNum(b.unit, "-" + b.hp, "hp"); } }); }
    } catch (e) { console.warn(e); }
    hub.barSnap = null; await sync(); hub.renderBars(); hub.renderStatus();
  }
  hub.el.open.addEventListener("click", () => { sfx.tap(); runOpen(); });
}
