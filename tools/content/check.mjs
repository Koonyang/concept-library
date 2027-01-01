// 학습 데이터 빠른 검사: npm run check:content [손님id...]
// 브라우저 없이 js/core/*.js 를 읽어 손님·문제·적·책장·장서복·기프트 규칙을 확인한다(몇 초).
// 손님 id 를 주면 그 손님만 자세히, 없으면 전부. 틀린 곳만 한 줄씩 출력하고, 있으면 종료 코드 1.
// OWN=<AI 답 파일> 이면 내 공부로 하기(js/core/own/)로 조립한 손님들을 같은 기준으로 검사한다.
// 사서 책장 세기 검수(tools/content/page-power.mjs)도 함께 한다. --pages(npm run check:pages)면 세기 표만 출력.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT as root, loadCore, guestFileGaps } from "../lib/core.mjs";
import { auditPages, report as pageReport } from "./page-power.mjs";

const OWN = process.env.OWN ? loadCore({ __t: readFileSync(process.env.OWN, "utf8") }).run("ownParse(__t)") : null;
const { run } = loadCore({ OWN_R: OWN }, [], OWN ? { "js/core/data.js": `var OWN_FLOORS=[ownFloor(OWN_R.subject,"own-f")]; GUEST_FILES.length=0; OWN_R.guests.forEach((g,i)=>GUEST_FILES.push(ownBuild({id:"own-"+i,subject:OWN_R.subject,floorId:"own-f",g})));` } : {});
/* 적 겉모습 model 목록(순수 데이터 ES 모듈). package.json 에 type 이 없어 경고가 나므로 data URL 로 읽는다 */
const { isMonster, MONSTERS } = await import("data:text/javascript;charset=utf-8," + encodeURIComponent(readFileSync(join(root, "js/stage/monsters.js"), "utf8")));
const D = run(`({FLOORS,FLOOR_KINDS,WEAK_POINTS,KEY_QUESTIONS,COMBAT_PAGES,KEY_PAGES,BOOK_POOLS,EGO_GIFTS,EGO_GIFT_RULES,GUEST_COMBAT,ENEMY_BODY,MB,acqAudit,checkShort,keyQsOf,pageFxErrors,mbEnemyDice,gmRuleErrors,imErrors,conceptErrors})`);

/* 허용 값 (js/stage/looks.js, js/stage/props.js 와 맞춘다) */
const ARCH = ["knight", "scholar", "beast", "puppet", "fixer", "mage"];
const PALETTE = ["amber", "steel", "violet", "rust", "verdant", "bone", "crimson", "teal"];
const ACCESSORY = ["lantern", "chain", "hourglass", "quill", "mirror", "watch", "banner", "gear", "cage", "orb"];
const PROP_KIT = ["scales", "candles", "hourglass", "globe", "clock", "bookpile", "scroll", "lantern", "chain", "quill", "mirror", "watch", "banner", "gear", "cage", "orb"];
const DIE = ["참격", "관통", "타격", "방어", "회피"];
const PERK = ["none", "light", "emotion", "recover", "hp10", "stagger10", "legend"];   /* legend = 전설 장서복(보스 책) */
const BONES = ["head", "back", "hand.l", "hand.r"];
const BODIES = ["human", "machine", "puppet"];
/* 전용 책장 뽑기(2026-12-20 큐 양): 장서복이 나오는 새 손님은 무작위로 전용 책장을 들고 나온다(20%).
   손님 id 로 정해지는 뽑기라 다시 돌려도 같고, 빠뜨리면 검사가 잡는다. 이 날 전에 있던 장서복은 뽑지 않는다 */
const EXCL_BEFORE = new Set(["reading-room","midnight","archivist","classical-robe","panopticon-coat","truth-robe","social-norm-coat","dwelling-coat","protection-coat","bid-coat","deception-coat","dispute-coat","possession-coat","nightfall-coat","sunset-coat","robbery-coat","custody-coat","learner-coat"]);
const MOVES_SRC = readFileSync(join(root, "js/stage/moves.js"), "utf8");
const exclRoll = id => { let h = 2166136261; for (const c of id) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h % 5 === 0; };   /* 20% */

/* 문제마다 짧은 해설 why(2026-12-24). 화면에서 한눈에 읽히는 길이까지만 */
const WHY_MAX = 85;
/* 단답은 부르는 이름이 하나로 굳은 것만(2026-12-24). 무엇의 이름인지 term 에 적는다. 적을 수 없으면 객관식·O/X 로 낸다 */
const TERM = ["인명", "고유명사", "법률명", "죄명", "용어", "숫자"];
/* 적 구성 검사(2026-12-28 큐 양: 앞으로는 적 3명·주사위 4개로 굳지 않게). 그 전 손님은 그대로 둔다 */
const FOE_BEFORE = new Set("beccaria three-conditions bentham legality deterrence limits pomodoro active-recall spaced-repetition metacognition defamation-truth insult business-value credit-bid business-means business-dispute residence-intrusion business-boss property-theft theft-intent aggravated-theft robbery theft-boss quasi-robbery robbery-boss what-is-ai ml-vs-dl data-learning learning-types neural-network loss-gradient overfitting cnn rnn-sequence".split(" "));
/* 이야기 흐름 검사(2027-01-01 큐 양: 두 줄에 마침표가 너무 많아 흐름이 끊긴다). 대사(「」)를 뺀 서술에서 15자 이하 토막 문장을 센다.
   LORE_BEFORE = 아직 옛 문장 그대로인 손님(다시 쓰면 여기서 뺀다). 이 목록에 새 손님을 넣지 않는다 */
const LORE = new Function(readFileSync(join(root, "assets/data/lore.js"), "utf8") + ";return GUEST_LORE")();
const CHOP = { len: 15, share: 40, runs: 2 }, LORE_BEFORE = new Set("beccaria three-conditions legality pomodoro spaced-repetition business-means theft-intent theft-boss learning-types neural-network loss-gradient overfitting cnn rnn-sequence transformer network-boss llm prompt".split(" "));
function loreChop(L) {
  const paras = [], walk = x => { if (typeof x === "string") paras.push(x); else if (x && typeof x === "object") Object.values(x).forEach(walk); }; walk(L);
  let n = 0, short = 0; const runs = [];
  for (const p of paras) { let r = 0, hit = false;
    for (const s of p.replace(/「[^」]*」/g, "").split(/[.?!…\n]+/).map(s => s.trim()).filter(Boolean)) { n++; if (s.length <= CHOP.len) { short++; if (++r >= 3) hit = true; } else r = 0; }
    if (hit) runs.push(p); }
  return { share: n ? Math.round(short / n * 100) : 0, runs };
}
const foeDice = g => (g.enemies || []).map((e, i) => D.mbEnemyDice(g, e, !!e.leader || (i === 0 && !g.enemies.some(x => x.leader))));
const errs = [], warns = [];
const bad = (where, msg) => errs.push(`✗ ${where}: ${msg}`);
const warn = (where, msg) => warns.push(`△ ${where}: ${msg}`);
const flags = process.argv.slice(2).filter(a => a.startsWith("--")), only = process.argv.slice(2).filter(a => !a.startsWith("--"));
if (flags.includes("--pages")) { console.log(pageReport(D.COMBAT_PAGES)); process.exit(0); }
if (flags.includes("--roll")) { only.forEach(id => console.log(`${id}: 전용 책장 ${exclRoll(id) ? "뽑힘 — 장서복 짝 전용 책장 1장 + 특수 모션을 만든다" : "안 뽑힘"}`)); process.exit(0); }
const guests = only.length ? D.WEAK_POINTS.filter(g => only.includes(g.id)) : D.WEAK_POINTS;
only.filter(id => !D.WEAK_POINTS.some(g => g.id === id)).forEach(id => bad(id, "WEAK_POINTS에 없는 손님"));

/* 손님 파일(js/core/guests/)이 index.html 에 빠짐없이 실렸는지 */
guestFileGaps().notLoaded.forEach(f => bad(f, "index.html 에 <script> 가 없다(_define.js 뒤, 넣을 순서에)"));

/* 전체: id 중복, 층 */
const dup = (list, label) => { const seen = new Set(); list.forEach(x => { if (seen.has(x)) bad(label, `id 중복 "${x}"`); seen.add(x); }); };
dup(D.FLOORS.map(f => f.id), "FLOORS"); dup(D.WEAK_POINTS.map(g => g.id), "WEAK_POINTS");
dup(D.COMBAT_PAGES.map(p => p.id), "COMBAT_PAGES"); dup(D.KEY_PAGES.map(k => k.id), "KEY_PAGES"); dup(D.EGO_GIFTS.map(x => x.id), "EGO_GIFTS");
dup(D.WEAK_POINTS.flatMap(g => (g.enemies || []).map(e => e.key)), "적 key");
for (const f of D.FLOORS) {
  if (!f.name || !f.subject || !f.motto) bad(`층 ${f.id}`, "name·subject·motto 중 빠진 것");
  if (f.stage) {
    if (f.stage.kind != null && !D.FLOOR_KINDS.includes(f.stage.kind)) bad(`층 ${f.id}`, `stage.kind "${f.stage.kind}" (${D.FLOOR_KINDS.join("|")})`);
    if (f.stage.kind == null) warn(`층 ${f.id}`, f.stage.mood ? `stage.mood 는 옛 값 → stage.kind 로 바꾸세요` : "stage.kind 없음 → 등불 문서고");
    (f.stage.props || []).forEach(p => PROP_KIT.includes(p) || bad(`층 ${f.id}`, `stage.props 모르는 소품 "${p}"`));
  } else warn(`층 ${f.id}`, "stage 없음 → 기본 무대");
}

/* 개념 지도(concepts.js) */
D.conceptErrors().filter(([g]) => !only.length || only.includes(g)).forEach(([g, m]) => bad(`손님 ${g}`, m));

/* 책장 효과(effects.js): 공용·손님 책장 */
for (const p of D.COMBAT_PAGES) D.pageFxErrors(p, true).forEach(m => bad(`책장 ${p.id}`, m));

/* 손님별 */
for (const g of guests) {
  const W = `손님 ${g.id}`;
  D.imErrors(g).forEach(m => bad(W, m));   /* 각인 카드(imprint.js) */
  D.gmRuleErrors(g).forEach(m => bad(W, m));   /* 기믹 부품(gimmick.js) */
  for (const k of ["floorId", "concept", "subject", "weakness", "archetype", "palette", "accessory", "explanation"]) if (g[k] == null || g[k] === "") bad(W, `${k} 없음`);
  if (!D.FLOORS.some(f => f.id === g.floorId)) bad(W, `floorId "${g.floorId}" 층 없음`);
  if (![1, 2, 3].includes(g.weakness)) bad(W, `weakness ${g.weakness} (1|2|3)`);
  if (!ARCH.includes(g.archetype)) bad(W, `archetype "${g.archetype}"`);
  if (!PALETTE.includes(g.palette)) bad(W, `palette "${g.palette}"`);
  if (!ACCESSORY.includes(g.accessory)) bad(W, `accessory "${g.accessory}"`);
  if (!(Number.isInteger(g.book) && g.book >= 1 && g.book <= 71)) warn(W, `book ${g.book} → 표지를 id 해시로 고름(1~71 권장)`);

  if (!OWN && LORE[g.id] && !LORE_BEFORE.has(g.id)) {
    const c = loreChop(LORE[g.id]);
    if (c.share > CHOP.share) bad(W, `이야기 토막 문장 ${c.share}% > ${CHOP.share}% (${CHOP.len}자 이하) → 이어질 말은 한 문장으로 잇는다(docs/writing-craft.md 0절)`);
    if (c.runs.length > CHOP.runs) bad(W, `토막 문장 셋이 이어진 장 ${c.runs.length}개 > ${CHOP.runs}: ${c.runs.map(p => `「${p.slice(0, 18)}…」`).join(" ")}`);
  }

  /* 문제 */
  const qs = g.questions || [], ks = D.KEY_QUESTIONS[g.id] || g.keyQuestions || [];
  if (!qs.length) bad(W, "questions 없음");
  if (!ks.length) warn(W, "핵심 문항(KEY_QUESTIONS) 없음 → 마지막 mc를 핵심으로 씀");
  qs.forEach((q, i) => { if (q.id !== `${g.id}-q${i}`) bad(W, `일반 문항 ${i}번 id "${q.id}" (기대 "${g.id}-q${i}")`); });
  ks.forEach((q, i) => { if (q.id !== `${g.id}-k${i}`) bad(W, `핵심 문항 ${i}번 id "${q.id}" (기대 "${g.id}-k${i}")`); if (!q.hard) bad(W, `${q.id} hard:true 없음`); if (q.type !== "mc") bad(W, `${q.id} 핵심 문제는 사례형 mc (2026-12-24). 용어를 묻는 단답은 일반 문제로`); });
  for (const q of [...qs, ...ks]) {
    const Q = `${W} ${q.id}`;
    if (!q.prompt) bad(Q, "prompt 없음");
    if (!q.why) bad(Q, "why 없음 (이 문제 하나의 해설. 손님 전체 해설로 대신하지 않는다)"); else if (q.why.length > WHY_MAX) bad(Q, `why ${q.why.length}자 > ${WHY_MAX}`);
    if (q.why && g.explanation.includes(q.why)) warn(Q, "why 가 손님 해설 글을 그대로 옮긴 것");
    for (const v of [q, ...(Array.isArray(q.alt) ? q.alt.map(a => ({ ...q, ...a })) : [])]) if (v.type === "short" && !TERM.includes(v.term)) bad(Q, `단답인데 term 없음(${TERM.join("|")}). 다른 말로도 맞는 답이면 객관식으로`);
    if (q.type === "mc") { if (!Array.isArray(q.options) || q.options.length !== 4) bad(Q, "mc 보기는 4개"); if (!(q.correctIndex >= 0 && q.correctIndex < (q.options || []).length)) bad(Q, `correctIndex ${q.correctIndex}`); if (new Set(q.options).size !== (q.options || []).length) bad(Q, "보기 중복"); }
    else if (q.type === "ox") { if (JSON.stringify(q.options) !== '["O","X"]') bad(Q, 'ox options는 ["O","X"]'); if (![0, 1].includes(q.correctIndex)) bad(Q, "ox correctIndex 0(O)|1(X)"); }
    else if (q.type === "short") { if (!q.answer) bad(Q, "short answer 없음"); else { if (!D.checkShort(q.answer, q)) bad(Q, "answer가 checkShort를 통과 못 함"); (q.accept || []).forEach(a => D.checkShort(a, q) || bad(Q, `accept "${a}" 통과 못 함`)); } }
    else bad(Q, `type "${q.type}" (mc|ox|short)`);
    /* 바꿔 쓴 판(2026-12-02): 접대마다 원래 판과 함께 하나를 고른다 */
    if (q.alt != null) {
      if (!Array.isArray(q.alt)) bad(Q, "alt 는 배열");
      else q.alt.forEach((a, k) => {
        const A = `${Q} alt[${k}]`, t = a.type || q.type, v = { ...q, ...a, type: t };
        if (!a.prompt && !a.options) bad(A, "prompt 나 options 중 하나는 바꿔야 함");
        if (a.prompt && a.prompt === q.prompt && !a.options) warn(A, "prompt 가 원래 판과 같음");
        if (t === "mc") { if (!Array.isArray(v.options) || v.options.length !== 4) bad(A, "mc 보기는 4개"); if (!(v.correctIndex >= 0 && v.correctIndex < (v.options || []).length)) bad(A, `correctIndex ${v.correctIndex}`); if (a.options && a.correctIndex == null) warn(A, "options 를 바꿨는데 correctIndex 를 안 적음(원래 값 사용)"); }
        else if (t === "ox") { if (![0, 1].includes(v.correctIndex)) bad(A, "ox correctIndex 0(O)|1(X)"); if (a.correctIndex == null) warn(A, "ox 바꾼 판에 correctIndex 를 적어 둘 것"); }
        else if (t === "short") { const sv = a.answer != null && !a.accept ? { ...v, accept: [] } : v; if (!sv.answer) bad(A, "short answer 없음"); else if (!D.checkShort(sv.answer, sv)) bad(A, "answer가 checkShort를 통과 못 함"); }
        else bad(A, `type "${t}"`);
      });
    }
  }
  if (qs.length) { const ox = qs.filter(q => q.type === "ox"), o = ox.filter(q => q.correctIndex === 0).length; if (ox.length >= 4 && (o === 0 || o === ox.length)) warn(W, `O/X 정답이 한쪽으로만 몰림 (O ${o} / X ${ox.length - o})`); }

  /* 적 */
  const en = g.enemies || [], cap = g.enemyMax ? Math.min(D.MB.maxEnemies, g.enemyMax) : g.manyEnemies === true ? D.MB.maxEnemies : D.MB.ENEMY_MAX;
  if (!en.length) bad(W, "enemies 없음");
  if (en.length > cap) bad(W, `적 ${en.length}명 > 상한 ${cap} (기믹은 큐 양이 고른 뒤에만)`);
  const leaders = en.filter(e => e.leader);
  if (leaders.length !== 1) bad(W, `우두머리(leader:true) ${leaders.length}명 (정확히 1명)`); else if (!en[0].leader) bad(W, "우두머리는 enemies 첫 칸");
  for (const e of en) if (e.dice != null && !(Number.isInteger(e.dice) && e.dice >= 1 && e.dice <= D.MB.DICE.soloMax)) bad(W, `적 ${e.key} dice ${e.dice} (1~${D.MB.DICE.soloMax} 정수)`);
  if (!OWN && en.length && !FOE_BEFORE.has(g.id)) {
    const at = D.WEAK_POINTS.indexOf(g), prev = D.WEAK_POINTS.slice(Math.max(0, at - 2), at), dice = foeDice(g), sum = dice.reduce((a, b) => a + b, 0), key = L => [L[0], ...L.slice(1).sort()].join("+");
    const same = prev.find(p => key(foeDice(p)) === key(dice));
    if (same) bad(W, `적 구성(주사위 ${key(dice)})이 바로 앞 손님 ${same.id}와 같음 → 적 수나 enemies[].dice·solo 를 바꿀 것`);
    if (prev.length === 2 && prev.every(p => p.enemies.length === en.length)) bad(W, `적 ${en.length}명이 세 손님 연속 → 적 수를 바꿀 것`);
    if (sum < 3 || sum > 6) warn(W, `적 주사위 합 ${sum} (보통 3~6)`);
  }
  const all = [...qs, ...ks].map(q => q.id), owner = {};
  for (const e of en) {
    const E = `${W} 적 ${e.key}`;
    if (!e.key || !e.name || !e.topic) bad(E, "key·name·topic 중 빠진 것");
    if (!BODIES.includes(e.body) && !BODIES.includes(D.ENEMY_BODY[e.key])) bad(E, "손님 파일의 bodies에 몸 등록 안 됨");
    if (!(e.q || []).length) bad(E, "맡은 문항(q) 없음");
    if (e.model != null && !isMonster(e.model)) bad(E, `없는 적 모델 "${e.model}" (js/stage/monsters.js, 그림 docs/monsters/)`);
    for (const id of e.q || []) { if (!all.includes(id)) bad(E, `없는 문항 "${id}"`); if (owner[id]) bad(E, `문항 "${id}"가 ${owner[id]}에도 있음`); owner[id] = e.key; }
  }
  all.filter(id => !owner[id]).forEach(id => bad(W, `문항 "${id}"를 맡은 적이 없음`));
  { const n = {}; en.forEach(e => { if (e.model) n[e.model] = (n[e.model] || 0) + 1; }); Object.entries(n).filter(([, c]) => c > 2).forEach(([m, c]) => warn(W, `적 모델 "${m}"를 ${c}명이 씀(한 무리에서 겹치지 않게)`)); }

  /* 적 책장 */
  const gc = g.combat || D.GUEST_COMBAT[g.id];
  if (!gc) bad(W, "손님 파일의 combat 없음");
  else { [...(gc.pages || []), ...(gc.big && typeof gc.big === "object" ? [gc.big] : [])].forEach(p => D.pageFxErrors(p, false).forEach(m => bad(`${W} 적 책장 ${p.name || ""}`, m)));
    if (!Array.isArray(gc.names) || gc.names.length < 3) bad(W, "GUEST_COMBAT.names 3개 필요"); if (!gc.bigName) bad(W, "GUEST_COMBAT.bigName 없음"); [gc.atk, gc.alt].forEach(t => t && !DIE.includes(t) && bad(W, `GUEST_COMBAT 주사위 "${t}"`)); }
  /* 오류판 ↔ 정화판(2026-12-31 큐 양): 적 책장의 of = 이 손님 책에서 나오는 사서 책장. 이름은 다르고 주사위 순서·상태 계열은 이어진다 */
  if (gc && !OWN) {
    const poolIds = (D.BOOK_POOLS[g.id] || []).filter(e => e.k === "page").map(e => e.id), list = [...(gc.pages || []), ...(gc.big && gc.big.of !== undefined ? [gc.big] : [])];
    const FLIP = { str: "feeble", feeble: "str", prot: "frag", frag: "prot", haste: "bind", bind: "haste" }, norm = (gc.pages || []).filter(p => p.of);
    if (!(gc.big && gc.big.of)) bad(W, "큰 일격(combat.big)에 of 없음 — 이 손님 책의 책장 중 하나의 오류판이어야 함");
    if (norm.length < 2) bad(W, `of 가 있는 적 책장 ${norm.length}장 (2장 이상)`);
    const own = D.COMBAT_PAGES.filter(p => p.sourceGuest === g.id && poolIds.includes(p.id)).length, kinds = new Set([...norm, gc.big || {}].map(p => p.of).filter(Boolean)).size;
    if (kinds < Math.min(3, own)) bad(W, `적 책장이 가리키는 사서 책장 ${kinds}종 (${Math.min(3, own)}종 이상)`);
    for (const p of list.filter(p => p.of)) {
      const P = `${W} 적 책장 ${p.name}`, t = D.COMBAT_PAGES.find(x => x.id === p.of);
      if (!t || !poolIds.includes(p.of)) { bad(P, `of "${p.of}" 가 이 손님 책에서 안 나옴`); continue; }
      if (t.name === p.name) bad(P, "정화판과 이름이 같음 → 적 쪽은 오해·잘못 쓰인 모습으로");
      let i = 0; for (const d of p.dice) if (i < t.dice.length && d.type === t.dice[i].type) i++;
      if (i < t.dice.length) bad(P, `주사위에 「${t.name}」의 ${t.dice.map(d => d.type).join("+")} 순서가 없음`);
      const want = (t.fx || []).filter(f => f.give).map(f => f.give), has = (p.fx || []).filter(f => f.give).map(f => f.give);
      if (want.length && !want.some(w => has.includes(w) || has.includes(FLIP[w]))) bad(P, `「${t.name}」의 상태(${want.join(",")})나 그 반대 상태가 없음`);
    }
  }

  /* 책 풀·책장·장서복·기프트 */
  const pool = D.BOOK_POOLS[g.id];
  if (!pool || !pool.length) bad(W, "BOOK_POOLS 없음");
  else {
    pool.forEach(e => { if (!["page", "key"].includes(e.k)) bad(W, `풀 항목 k "${e.k}"`); if (!(e.w > 0)) bad(W, `풀 ${e.id} 가중치 w`); });
    if (!g.boss && !pool.some(e => e.k === "key")) bad(W, "풀에 장서복(k:\"key\")이 없음");
    if (g.boss) { const L = pool.filter(e => e.k === "page" && (D.COMBAT_PAGES.find(p => p.id === e.id) || {}).rarity === "L").length; if (L !== 1) bad(W, `보스 풀의 전설(L) 책장은 정확히 1장 (지금 ${L})`); if (pool.some(e => e.k === "key")) warn(W, "보스 풀에 장서복 — 전설은 장서복 또는 책장 둘 중 하나만"); }
  }
  for (const p of D.COMBAT_PAGES.filter(p => p.sourceGuest === g.id)) {
    const P = `${W} 책장 ${p.id}`;
    if (!pool || !pool.some(e => e.k === "page" && e.id === p.id)) bad(P, "이 손님 BOOK_POOLS에 없음");
    if (p.floorId !== g.floorId) bad(P, `floorId "${p.floorId}" ≠ 손님 층`);
    if (!(p.cost >= 0) || !Array.isArray(p.dice) || !p.dice.length) bad(P, "cost·dice 확인");
    (p.dice || []).forEach(d => { if (!DIE.includes(d.type)) bad(P, `주사위 type "${d.type}"`); if (!(d.min >= 1 && d.max >= d.min)) bad(P, `주사위 ${d.min}~${d.max}`); });
    if (!["N", "R", "SR", "SSR", "L"].includes(p.rarity)) warn(P, `rarity "${p.rarity}"`);
    if (p.rarity === "L" && !g.boss) warn(P, "전설(L) 책장은 보스 책에서만");
    if (p.exclusiveKey) {   /* 전용 책장(2026-12-03): 짝 장서복이 서로를 가리키고, 같은 손님 책에서 장서복도 나와야 */
      const k = D.KEY_PAGES.find(k => k.id === p.exclusiveKey);
      if (!k) bad(P, `exclusiveKey "${p.exclusiveKey}" 없는 장서복`);
      else if (k.exclusivePage !== p.id) bad(P, `장서복 ${k.id}.exclusivePage 가 이 책장을 가리키지 않음`);
      if (!pool || !pool.some(e => e.k === "key" && e.id === p.exclusiveKey)) bad(P, "짝 장서복이 이 손님 책에서 안 나옴");
      if (g.boss && p.rarity === "L" && k && k.rarity === "L") bad(P, "보스 전설은 하나만: 짝 장서복과 둘 다 L");
    }
  }
  if (g === D.WEAK_POINTS[0]) for (const k of D.KEY_PAGES.filter(k => k.exclusivePage)) {   // 한 번만
    const pg = D.COMBAT_PAGES.find(p => p.id === k.exclusivePage);
    if (!pg || pg.exclusiveKey !== k.id) bad(`장서복 ${k.id}`, `exclusivePage "${k.exclusivePage}" 와 짝이 안 맞음`);
  }
  for (const e of (pool || []).filter(e => e.k === "key")) {
    const k = D.KEY_PAGES.find(k => k.id === e.id); if (!k) continue;
    const K = `${W} 장서복 ${k.id}`;
    if (k.exclusivePage && !MOVES_SRC.includes(`"${k.exclusivePage}"`)) warn(K, `전용 책장 ${k.exclusivePage} 특수 모션이 SPECIAL_MOVES(js/stage/moves.js)에 없음`);
    if (!EXCL_BEFORE.has(k.id) && !OWN && exclRoll(g.id) && !k.exclusivePage) bad(K, "전용 책장 뽑힘(--roll) — exclusivePage 짝 책장 + 특수 모션(js/stage/moves.js SPECIAL_MOVES)이 없음");
    if (!PERK.includes(k.perk)) bad(K, `perk "${k.perk}"`);
    if (!k.look) warn(K, "look 없음 → 사서 기본 모습");
    else {
      if (k.look.model) bad(K, `look.model 은 더 쓰지 않음(사서 얼굴이 바뀜) — top 을 쓰세요`);
      if (k.look.top && !["Knight", "Barbarian", "Mage", "Rogue"].includes(k.look.top)) bad(K, `look.top "${k.look.top}" (Knight|Barbarian|Mage|Rogue)`);
      (k.look.props || []).forEach(p => { if (!PROP_KIT.includes(p.name)) bad(K, `look 소품 "${p.name}"`); if (!BONES.includes(p.bone)) bad(K, `look 뼈 "${p.bone}"`); });
    }
  }
  const gifts = D.EGO_GIFTS.filter(x => x.guestId === g.id);
  /* 보스는 전용 모델(2026-12-28 큐 양). 그 전에 만든 둘은 예외. 전용 모델은 한 손님만 쓴다 */
  if (g.boss && !["business-boss", "theft-boss"].includes(g.id)) { const e = g.enemies.find(e => e.leader) || g.enemies[0]; if ((MONSTERS[e.model] || {}).kind !== "boss") bad(W, `보스 우두머리는 전용 모델(kind "boss")이어야 함 — 지금 "${e.model}" (docs/ui.md 보스 전용 모델)`); }
  for (const e of g.enemies) if ((MONSTERS[e.model] || {}).kind === "boss" && D.WEAK_POINTS.some(x => x !== g && x.enemies.some(y => y.model === e.model))) bad(W, `보스 전용 모델 "${e.model}"를 다른 손님도 씀`);
  if (g.boss) {   /* 보스: 하위 손님들의 책이 합쳐져 열린다. 기프트는 하위 손님 것이 나온다(자기 기프트 없음) */
    const parts = g.boss.parts || []; if (parts.length < 2) bad(W, "boss.parts 는 하위 손님 2명 이상");
    parts.forEach(id => { const pg = D.WEAK_POINTS.find(x => x.id === id); if (!pg) bad(W, `boss.parts "${id}" 손님 없음`); else if (pg.floorId !== g.floorId) warn(W, `boss.parts "${id}" 다른 층`); });
    if (gifts.length) warn(W, "보스는 자기 기프트 없이 하위 손님 기프트를 쓴다");
  } else if (gifts.length !== 3) warn(W, `에고 기프트 ${gifts.length}개 (보통 3개)`);
  gifts.forEach(x => { if (!D.EGO_GIFT_RULES.slots.includes(x.slot)) bad(`${W} 기프트 ${x.id}`, `slot "${x.slot}"`); });
  /* 2026-12-12: 새 손님 기프트는 조건부 효과(eff) 하나. 수치(perk)는 초반 손님만 */
  const ON = ["correct","key","wrong","combo","win","lose","hit","hurt","break","kill","low"], DO = ["heal","calm","light","draw","emo","str","prot","haste","feeble","frag","bind","bleed","para"];
  gifts.forEach(x => { const e = x.eff, at = `${W} 기프트 ${x.id}`; if (!e) { if (!x.perk) bad(at, "eff 없음"); return; }
    if (x.perk) bad(at, "eff 와 perk 를 같이 둠");
    if (!ON.includes(e.on)) bad(at, `eff.on "${e.on}"`); if (!DO.includes(e.do)) bad(at, `eff.do "${e.do}"`);
    if (!(e.k >= 1 && e.k <= 2)) bad(at, `eff.k ${e.k} (1~2)`); if (e.on === "combo" && !(e.n >= 2)) bad(at, "combo 는 n≥2");
    if (e.to === "foe" && !["win","lose","hit","break"].includes(e.on)) bad(at, "상대에게 주는 효과는 교환 때(win·lose·hit·break)만"); if (e.to === "foe" && ["heal","calm","light","draw","emo"].includes(e.do)) bad(at, `${e.do} 는 상대에게 줄 수 없음`); });
  dup(gifts.map(x => x.slot), `${W} 기프트 부위`);
}

/* 고아 책장·장서복 (save.js acqAudit) */
const a = D.acqAudit(); if (OWN) { a.orphans = a.orphans.filter(o => o.includes("own-")); OWN.issues.forEach(i => bad(`답 ${i.guest || ""}`, i.msg)); }
a.orphans.forEach(o => bad("acqAudit", `어느 손님 풀에도 없는 ${o}`)); a.bad.forEach(o => bad("acqAudit", `풀의 잘못된 항목 ${o}`));

/* 책장 세기·인플레 (page-power.mjs) */
{ const pa = auditPages(D.COMBAT_PAGES, only); pa.errs.forEach(([w, m]) => bad(w, m)); pa.warns.forEach(([w, m]) => warn(w, m)); }

warns.forEach(w => console.log(w)); errs.forEach(e => console.log(e));
console.log(`\n손님 ${guests.length}명 검사 · 오류 ${errs.length} · 주의 ${warns.length}`);
process.exitCode = errs.length ? 1 : 0;
