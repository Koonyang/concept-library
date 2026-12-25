/* 성장 전체 시뮬: 첫 손님부터 끝까지 가는 가상 플레이(책 소각·덱 바꾸기·장서복·기프트·각인·재방문까지 진짜 규칙으로).
     npm run sim:career                        정답률 50·70·85% × 가상 플레이어 4명 (약 1분)
     GUESTS=50 npm run sim:career              지금 손님을 본뜬 시험용 손님으로 50명까지 채움(게임엔 없음)
   balance.mjs 는 "이 손님이 이 조건에서 얼마나 센가", 이것은 "자란 상태로 만나면 어떤가".
   환경변수: ACC(처음 보는 문제 정답률, 기본 0.5,0.7,0.85) SEEDS(기본 4) LEARN(문제를 한 번 볼 때마다 모를 확률에 곱함, 기본 0.6)
            JOBS(기본 3) GUESTS(손님 수, 기본 지금) IM=0(각인 안 씀) OUT(원자료 JSON 경로) CAP(한 손님 최대 도전, 기본 12)
   가상 플레이어: 하루에 다시 찾아온 손님 최대 3명 → 새 손님은 하루 2명까지, 접대는 하루 8판까지. 지면 책이 남은 손님을 한 번 더 이기고 다시 온다. CAP 번 져도 안 되면 "막힘"으로 세고 도움으로 넘어간다. 책은 얻는 대로 다 태운다.
     덱은 가진 것 중 세기(page-power)·비용·취향(사람마다 다른 무작위)으로 사서마다 8장. 답은 문제마다 정답률이 오른다(LEARN).
   표: ① 손님 순서대로 첫 도전 승률·이기기까지 도전 수·이긴 판 막 수·남은 체력 ② 자란 만큼의 힘: 같은 기준 손님 4명을 그때 저장으로 다시 싸운 승률·막 수(정답률은 처음 값 고정)
       ③ 책장: 덱에 든 비율·손패에 있을 때 낸 비율 */
import { fork } from "child_process"; import { readFileSync, writeFileSync, mkdirSync } from "fs"; import { join, dirname } from "path"; import { fileURLToPath } from "url"; import vm from "vm";
import { ROOT, loadCore } from "../lib/core.mjs";
const SELF = fileURLToPath(import.meta.url), env = process.env, LEARN = +(env.LEARN || .6), CAP = +(env.CAP || 12), WANT = +(env.GUESTS || 0);
const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* 시험용 손님: 최근 보통 손님을 차례로 본뜨고 id 만 새로(책장·장서복·기프트도 새것으로 셈) */
const CLONE = n => `{ const src=GUEST_FILES.filter(f=>!f.guest.boss).slice(-12); let k=0; while(GUEST_FILES.length<${n}){ const f=src[k%src.length], tag="~"+(++k); let t=JSON.stringify(f);
  const ids=[f.guest.id,...(f.pages||[]).map(x=>x.id),...(f.keyPages||[]).map(x=>x.id),...(f.gifts||[]).map(x=>x.id),...f.guest.enemies.map(e=>e.key),...f.guest.questions.map(q=>q.id),...(f.keyQuestions||[]).map(q=>q.id)];
  for(const id of new Set(ids)) t=t.split('"'+id+'"').join('"'+id+tag+'"'); const c=JSON.parse(t); c.concepts=[]; for(const p of c.pages||[]) p.name+=tag; GUEST_FILES.push(c); } }`;

async function career(acc, seed) {
  const { pageValue } = await import("../content/page-power.mjs");
  const rnd = mul(seed * 7717 + Math.round(acc * 1000)), M = Object.create(Math); for (const k of Object.getOwnPropertyNames(Math)) if (k !== "random") Object.defineProperty(M, k, { value: Math[k] }); M.random = () => rnd();
  const { ctx, run } = loadCore({ Math: M }, [], WANT ? { "js/core/data.js": CLONE(WANT) } : {}); vm.runInContext(readFileSync(join(ROOT, "tools/sim/ai.js"), "utf8"), ctx);
  run("persist=function(){ syncLibs(save); }");   /* 저장 글자로 바꾸기는 건너뜀 */
  const $ = (code, ...a) => { ctx.__a = a; return run(code); }, save = run("save"), P = run("PAGE_BY"), K = run("KEY_BY"), G = run("GUEST_BY"), list = run("WEAK_POINTS").map(g => g.id);
  let day = 0; ctx.__now = () => 1798000000000 + day * 864e5; run("setNow(()=>__now())");
  const taste = {}, like = id => taste[id] ??= (rnd() - .5) * 1.6, seen = {}, out = { acc, seed, guests: {}, power: [], pages: {}, days: 0, battles: 0, stuck: [] };
  const stat = id => out.pages[id] ??= { own: 0, deck: 0, hand: 0, use: 0 };
  const worth = {}; const score = id => { const p = P[id]; worth[id] ??= pageValue(p) / Math.max(1, .55 + (p.cost || 0) * .45); return (worth[id] - (p.emotion || 0) * .35) * (1 + like(id) * .35); };
  function dress() {
    const L = save.librarians, un = run("libUnlockedIds(save)"), party = un.slice(0, 3);
    const keys = save.unlockedKeyIds.filter(k => K[k]).map(k => { const S = $("keyStats(KEY_BY[__a[0]])", k); return [S.hp / 10 + S.st / 5 + S.speed[1] / 2 + (S.dice - 2) * 4 + (K[k].passive ? 1.5 : 0) + like("key:" + k), k]; }).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    for (const id of Object.keys(L)) L[id].keyPage = null; party.forEach((id, i) => { L[id].keyPage = keys[i] || null; }); save.equippedKeyId = L[save.activeLibrarianId].keyPage; run("syncLibs(save)");
    $("libsSetParty(save,__a[0])", party.filter(id => L[id].keyPage));
    /* 덱: 셋이 번갈아 한 장씩. 비용 1 이하 3장은 꼭, 빛 3 이상은 2장까지 */
    const own = {}; for (const id of run("ownedPageIds(save)")) own[id] = $("ownedCount(save,__a[0])", id); const rank = Object.keys(own).sort((a, b) => score(b) - score(a)), decks = party.map(() => []);
    for (let k = 0; k < 8; k++) party.forEach((lib, i) => { const D = decks[i], cheap = D.filter(x => (P[x].cost || 0) <= 1).length, big = D.filter(x => (P[x].cost || 0) >= 3).length;
      const c = rank.find(id => own[id] > 0 && D.filter(x => x === id).length < 2 && (!P[id].exclusiveKey || L[lib].keyPage === P[id].exclusiveKey) && !(k >= 5 && cheap < 3 && (P[id].cost || 0) > 1) && !(big >= 2 && (P[id].cost || 0) >= 3)); if (c) { D.push(c); own[c]--; } });
    party.forEach((lib, i) => { const d = $("deckOfLib(save,__a[0])", lib); if (d) d.pageIds = decks[i]; }); run("syncLibs(save)");
    for (const id of rank) if (!P[id].starter) { stat(id).own++; if (decks.some(D => D.includes(id))) stat(id).deck++; }
    save.imprints = env.IM === "0" ? [] : save.conqueredIds.filter(id => run("IMPRINTS")[id]).slice(-6);
  }
  function fight(gid, fixed) {   /* fixed: 기준 재기(정답률 고정, 보상 없음) */
    const r = $("beginBattle(__a[0])", gid); if (!r.ok) throw new Error(gid + " " + r.why); let n = 0;
    while (!run("mb.outcome") && n++ < 60) {
      if (run('mb.battle.phase==="imprint"')) { const o = run("mb.im.offer"); $("imPick(__a[0])", Math.max(0, o.findIndex(c => c.side === "good"))); }
      const q = gid + "/" + run("mb.battle.question.id"), p = fixed ? acc : 1 - (1 - acc) * LEARN ** (seen[q] || 0); if (!fixed) seen[q] = (seen[q] || 0) + 1;
      $("mbAnswer(__a[0])", rnd() < p); const held = run('mbLive("ally").map(u=>[u.id,mb.x[u.id].handIds.filter(c=>mbUsable(u,PAGE_BY[c]).usable)])'); run("SimAI.act()");
      if (!fixed) { const used = new Set(run('mbLive("ally").flatMap(u=>u.dice.map(d=>d.card).filter(Boolean).map(c=>u.id+c))')); for (const [u, H] of held) for (const c of new Set(H)) if (P[c] && !P[c].starter && !P[c].copyOf) { stat(c).hand++; if (used.has(u + c)) stat(c).use++; } }
      run("mbResolve()"); if (!run("mb.outcome")) run("mbStartScene()");
    }
    const win = run('mb.outcome==="win"'), sc = run("mb.battle.scene"), hp = run('(()=>{ const a=mbSide("ally"); return a.reduce((t,u)=>t+Math.max(0,u.hp),0)/a.reduce((t,u)=>t+u.maxHp,0); })()');
    if (!fixed) { if (run("mb.outcome")) run("battleSettle()"); out.battles++; }
    run("battleLeave()"); return { win, sc, hp };
  }
  const burn = () => { for (const g of list) { const n = $("shownBookCount(save,__a[0])", g); if (n > 0) $("burnBooks(__a[0],__a[1])", g, n); } dress(); };
  const BENCH = ["defamation-truth", "robbery", "aggravated-theft", "loss-gradient"];
  function measure(at) { const keep = JSON.stringify(save); let w = 0, sc = 0, n = 0; for (const g of BENCH) for (let k = 0; k < 3; k++) { save.imprints = save.imprints.filter(x => x !== g); const r = fight(g, true); w += r.win; sc += r.sc; n++; for (const k in save) delete save[k]; Object.assign(save, JSON.parse(keep)); } out.power.push([at, w / n, sc / n]); }
  dress(); measure(0);
  const todo = list.slice(); let done = 0, idle = 0;
  while (todo.length && day < 400) {
    let left = 8, fresh = 2;
    for (const g of save.conqueredIds.filter(id => $("masteryOf(__a[0]).dueNow", id)).slice(0, 3)) { fight(g); left--; burn(); }
    while (left > 0 && fresh > 0) {
      const g = todo.find(id => $("bossOpen(save,__a[0])", id)), S = g && (out.guests[g] ??= { first: null, tries: 0, sc: null, hp: null, at: done, pre: null });
      const farm = () => { const F = save.conqueredIds.filter(id => !$("bookMaxed(save,__a[0])", id)); if (!F.length) return false; fight(F[Math.floor(rnd() * F.length)]); left--; burn(); return true; };
      if (!g) { if (!farm()) break; continue; }   /* 남은 것이 아직 안 열린 보스뿐 */
      const r = fight(g); left--; S.tries++; S.first ??= r.win ? 1 : 0;
      if (r.win) { S.sc = r.sc; S.hp = r.hp; todo.splice(todo.indexOf(g), 1); done++; fresh--; burn(); if (done % 5 === 0 || !todo.length) measure(done); }
      else if (S.tries >= CAP) {   /* 막힘: 도움으로 이긴 셈 치고 넘어간다(뒤쪽도 재려고) */
        out.stuck.push(g); $("beginBattle(__a[0])", g); run('mb.outcome="win"; mbFinish(); battleSettle(); battleLeave()'); todo.splice(todo.indexOf(g), 1); done++; fresh--; burn(); if (done % 5 === 0 || !todo.length) measure(done); }
      else if (left > 0) farm();
    }
    day++; idle = todo.length && !todo.some(id => $("bossOpen(save,__a[0])", id)) ? idle + 1 : 0; if (idle > 60) { out.stuck.push(...todo); break; }
  }
  out.days = day; out.owned = Object.fromEntries(Object.keys(out.pages).map(id => [id, $("ownedCount(save,__a[0])", id)])); return out;
}

if (process.argv[2] === "worker") { process.on("message", async ([a, s]) => { try { process.send({ ok: await career(a, s) }); } catch (e) { process.send({ err: e.stack }); } }); }
else {
  const ACC = (env.ACC || "0.5,0.7,0.85").split(",").map(Number), N = +(env.SEEDS || 4), jobs = ACC.flatMap(a => Array.from({ length: N }, (_, s) => [a, s + 1])), res = [], t0 = Date.now(); let err = 0;
  await Promise.all(Array.from({ length: Math.min(+(env.JOBS || 3), jobs.length) }, () => new Promise(done => { const c = fork(SELF, ["worker"]); const next = () => { const j = jobs.shift(); if (j) c.send(j); else { c.disconnect(); done(); } }; c.on("message", m => { if (m.err) { err++; console.log(m.err); } else res.push(m.ok); next(); }); next(); })));
  const avg = L => { const x = L.filter(v => v != null); return x.length ? x.reduce((a, b) => a + b, 0) / x.length : null; }, pc = x => x == null ? "–" : Math.round(x * 100), f1 = x => x == null ? "–" : x.toFixed(1), at = a => res.filter(r => r.acc === a);
  const ids = [...new Set(res.flatMap(r => Object.keys(r.guests)))].sort((a, b) => avg(res.map(r => r.guests[a]?.at)) - avg(res.map(r => r.guests[b]?.at)));
  console.log(`가상 플레이 ${res.length}번 · ${((Date.now() - t0) / 1000).toFixed(0)}초\n\n| 정답률 | 다 이기기까지 접대 | 날 | 한 사람당 막힌 손님 수(많은 순) |\n|---|---|---|---|`);
  for (const a of ACC) console.log(`| ${pc(a)}% | ${Math.round(avg(at(a).map(r => r.battles)))} | ${Math.round(avg(at(a).map(r => r.days)))} | ${(L => `${f1(L.length / at(a).length)} ${[...new Set(L)].sort((x, y) => L.filter(g => g === y).length - L.filter(g => g === x).length).slice(0, 8).join(" ")}`)(at(a).flatMap(r => r.stuck))} |`);
  console.log(`\n① 만나는 순서대로 (정답률 ${ACC.map(a => pc(a)).join(" / ")}%)\n| 손님 | 첫 도전 승률% | 도전 수 | 이긴 판 막 | 남은 체력% |\n|---|---|---|---|---|`);
  for (const g of ids) { const c = f => ACC.map(a => f(at(a).map(r => r.guests[g]).filter(Boolean))).join(" / "); console.log(`| ${g} | ${c(L => pc(avg(L.map(x => x.first))))} | ${c(L => f1(avg(L.map(x => x.tries))))} | ${c(L => f1(avg(L.map(x => x.sc))))} | ${c(L => pc(avg(L.map(x => x.hp))))} |`); }
  console.log(`\n② 자란 힘 (같은 기준 손님 4명)\n| 이긴 손님 수 | 승률% | 막 수 |\n|---|---|---|`);
  for (const n of [...new Set(res.flatMap(r => r.power.map(p => p[0])))].sort((a, b) => a - b)) { const c = (k, f) => ACC.map(a => f(avg(at(a).flatMap(r => r.power.filter(p => p[0] === n).map(p => p[k]))))).join(" / "); console.log(`| ${n} | ${c(1, pc)} | ${c(2, f1)} |`); }
  const T = {}; for (const r of res) for (const id in r.pages) { const p = r.pages[id], t = T[id] ??= { own: 0, deck: 0, hand: 0, use: 0, got: 0 }; for (const k in p) t[k] += p[k]; t.got++; }
  const L = Object.entries(T).map(([id, t]) => ({ id, d: t.deck / Math.max(1, t.own), u: t.hand ? t.use / t.hand : null, n: t.hand })), show = X => X.map(x => `${x.id} ${pc(x.d)}/${pc(x.u)}`).join(" · ") || "없음";
  console.log(`\n③ 책장 (덱에 든 비율/쓸 수 있을 때 낸 비율 %) — 얻은 책장 ${L.length}\n거의 안 넣음(<5%): ${show(L.filter(x => x.d < .05))}\n넣어도 잘 안 냄(<15%): ${show(L.filter(x => x.n >= 60 && x.u < .15).sort((a, b) => a.u - b.u))}\n늘 넣음(>85%): ${show(L.filter(x => x.d > .85).sort((a, b) => b.d - a.d))}`);
  if (env.OUT) { mkdirSync(dirname(env.OUT), { recursive: true }); writeFileSync(env.OUT, JSON.stringify(res)); } process.exitCode = err ? 1 : 0;
}
