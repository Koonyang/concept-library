/* 플레이 기록 요약 (2026-12-02)
   큐 양이 게임 [설정 → 플레이 기록 → 기록 복사하기]로 복사해 준 글을 파일로 저장한 뒤:
     npm run playlog -- <파일>            (파일 없이 실행하면 표준 입력에서 읽음)
     GUEST=<손님id> npm run playlog -- <파일>   한 손님만 자세히
     CSV=<경로> npm run playlog -- <파일>     한 문제 = 한 행 CSV 도 저장(CSV=1 이면 tools/playlog/out/answers.csv). Axiom Engine 분석용
   보여 주는 것: 손님별 판 수·승률·막 수·정답률·남은 체력, 많이 틀린 문제, 책장 사용(덱에 있었는데 안 쓴 책장),
   그리고 실제 정답률로 시뮬과 견주는 명령(ACC=… GUESTS=… npm run sim).
   기록 형식은 js/core/save.js 의 PLAYLOG 주석. */
import vm from "node:vm";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ctx = { console, Math, Date, JSON, localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  document: { addEventListener() {}, querySelector() { return null; } } };
ctx.window = ctx; ctx.self = ctx; vm.createContext(ctx);
for (const f of ["assets/data/moon-words.sample.js", "js/core/data.js", "js/core/engine.js", "js/core/save.js", "js/core/battle.js", "js/core/moon.js", "js/core/api.js"])
  vm.runInContext(readFileSync(join(root, f), "utf8"), ctx, { filename: f });
const D = vm.runInContext("({WEAK_POINTS,PAGE_BY,keyQsOf})", ctx);

const file = process.argv[2];
const raw = file ? readFileSync(file, "utf8") : readFileSync(0, "utf8");
const m = raw.match(/\{[\s\S]*\}/); if (!m) { console.error("기록(JSON)을 찾지 못했다"); process.exit(1); }
const data = JSON.parse(m[0]), log = Array.isArray(data) ? data : data.log || [];
if (!log.length) { console.log("기록이 비어 있다."); process.exit(0); }

const G = Object.fromEntries(D.WEAK_POINTS.map(g => [g.id, g]));
const Q = {}; for (const g of D.WEAK_POINTS) for (const q of [...(g.questions || []), ...D.keyQsOf(g)]) Q[q.id] = { q, g: g.id };
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
const med = a => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y), k = s.length >> 1; return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2; };
const day = t => new Date(t).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" });
const cut = (t, n = 34) => (t = String(t || "").replace(/\s+/g, " ")).length > n ? t.slice(0, n) + "…" : t;

const only = process.env.GUEST || null;
const L = only ? log.filter(r => r.g === only) : log;
const W = L.filter(r => r.r === "win").length, Lo = L.filter(r => r.r === "lose").length, Qu = L.filter(r => r.r === "quit").length;
const ans = L.flatMap(r => r.a || []);

/* 원자료 CSV (Axiom Engine 분석용, docs/tools.md): 한 문제 = 한 행. CSV=<경로>, CSV=1 이면 기본 경로.
   열: date(서울 날짜) at(판 시작 ISO) play(판 번호, 1부터) gid result(win|lose|quit) win(승=1) re(재방문) scenes(막 수) party(사서 수)
       hp(사서 남은 체력%) ehp(적 남은 체력%) seq(그 판에서 낸 순서) qid ok(맞음=1) key(핵심=1) var(바꾼판 번호) */
if (process.env.CSV) {
  const out = process.env.CSV === "1" ? join(root, "tools/playlog/out/answers.csv") : process.env.CSV;
  const ymd = t => new Date(t).toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  const rows = ["date,at,play,gid,result,win,re,scenes,party,hp,ehp,seq,qid,ok,key,var"];
  L.forEach((r, i) => (r.a || []).forEach(([id, ok, key, vr], k) => rows.push([ymd(r.at), new Date(r.at).toISOString(), i + 1, r.g, r.r,
    r.r === "win" ? 1 : 0, r.re ? 1 : 0, r.sc ?? "", r.n ?? "", r.hp ?? "", r.ehp ?? "", k + 1, id, ok ? 1 : 0, key ? 1 : 0, vr || 0].join(","))));
  mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, rows.join("\n") + "\n"); console.error(`CSV ${rows.length - 1}행 → ${out}`);
}
console.log(`# 플레이 기록 요약${only ? ` — ${only}` : ""}`);
console.log(`${L.length}판 (${day(L[0].at)} ~ ${day(L[L.length - 1].at)}) · 승 ${W} · 패 ${Lo} · 도중에 나감 ${Qu} · 정답률 ${pct(ans.filter(a => a[1]).length, ans.length)}% (${ans.length}문제)\n`);

/* 손님별 */
const by = {}; for (const r of L) (by[r.g] = by[r.g] || []).push(r);
console.log("## 손님별 (끝난 판 기준: 승·패. 막 수·남은 체력은 중앙값)");
console.log("| 손님 | 난도 | 판 | 승률 | 나감 | 막 | 문제 수 | 정답률 | 사서 남은 체력 | 진 판 적 남은 체력 |");
console.log("|---|---|---|---|---|---|---|---|---|---|");
const accOf = {};
for (const [gid, rs] of Object.entries(by).sort((a, b) => b[1].length - a[1].length)) {
  const done = rs.filter(r => r.r !== "quit"), a = rs.flatMap(r => r.a || []), acc = pct(a.filter(x => x[1]).length, a.length);
  accOf[gid] = a.length ? a.filter(x => x[1]).length / a.length : null;
  const g = G[gid], nq = g ? (g.questions || []).length + D.keyQsOf(g).length : "?";
  console.log(`| ${g ? g.concept : gid} | ${g ? g.weakness : "?"} | ${rs.length} | ${done.length ? pct(done.filter(r => r.r === "win").length, done.length) + "%" : "-"} | ${rs.length - done.length} | ${med(done.map(r => r.sc))} | ${nq} | ${acc}% | ${med(done.filter(r => r.r === "win").map(r => r.hp))}% | ${med(done.filter(r => r.r === "lose").map(r => r.ehp)) || "-"}${done.some(r => r.r === "lose") ? "%" : ""} |`);
}

/* 문제별 */
const qs = {}; for (const r of L) for (const [id, ok, key, vr] of (r.a || [])) { const o = qs[id] = qs[id] || { n: 0, ok: 0, key, vars: {} }; o.n++; o.ok += ok; o.vars[vr || 0] = (o.vars[vr || 0] || 0) + 1; }
const hard = Object.entries(qs).filter(([, o]) => o.n >= 2).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n || b[1].n - a[1].n).slice(0, only ? 30 : 12);
console.log("\n## 많이 틀린 문제 (2번 이상 나온 것, 정답률 낮은 순)");
console.log("| 문제 | 손님 | 핵심 | 나온 수 | 정답률 | 문제 앞부분 |");
console.log("|---|---|---|---|---|---|");
for (const [id, o] of hard) { const x = Q[id]; console.log(`| ${id} | ${x ? G[x.g].concept : "?"} | ${o.key ? "핵심" : ""} | ${o.n} | ${pct(o.ok, o.n)}% | ${x ? cut(x.q.prompt) : "(지금 데이터에 없음)"} |`); }

/* 책장 */
const use = {}, inDeck = {};
for (const r of L) { for (const [id, n] of Object.entries(r.p || {})) use[id] = (use[id] || 0) + n; for (const d of (r.deck || [])) for (const id of new Set(d)) inDeck[id] = (inDeck[id] || 0) + 1; }
const pname = id => (D.PAGE_BY[id] && D.PAGE_BY[id].name) || id;
console.log("\n## 책장 사용 (판당 사용 = 쓴 횟수 ÷ 덱에 있었던 판 수)");
const rows = Object.keys({ ...use, ...inDeck }).map(id => ({ id, n: use[id] || 0, d: inDeck[id] || 0 })).filter(x => x.d).sort((a, b) => b.n / b.d - a.n / a.d);
console.log("| 책장 | 등급 | 비용 | 덱에 있던 판 | 쓴 횟수 | 판당 |"); console.log("|---|---|---|---|---|---|");
for (const x of rows) { const P = D.PAGE_BY[x.id] || {}; console.log(`| ${pname(x.id)} | ${P.rarity || ""} | ${P.cost ?? ""} | ${x.d} | ${x.n} | ${(x.n / x.d).toFixed(1)} |`); }
const unused = rows.filter(x => x.d >= 3 && x.n / x.d < 0.5);
if (unused.length) console.log(`\n덱에 넣고도 거의 안 쓰는 책장: ${unused.map(x => pname(x.id)).join(", ")} → 약하거나 쓰기 불편한 후보`);

/* 시뮬과 견주기 */
const cmp = Object.entries(by).filter(([gid, rs]) => rs.filter(r => r.r !== "quit").length >= 3 && accOf[gid] != null);
if (cmp.length) {
  console.log("\n## 시뮬과 견주기 (실제 정답률로 시뮬을 돌려 승률·막 수를 비교)");
  for (const [gid] of cmp) { const n = Math.round(med(by[gid].map(r => r.n || 1))); console.log(`ACC=${accOf[gid].toFixed(2)} GUESTS=${gid} CFG='[[0,${n}]]' N=100 npm run sim`); }
}
