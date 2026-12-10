#!/usr/bin/env node
/* 기믹 생각 엔진 질의 도구 — 큰 기믹 문서를 통째로 읽지 않고 필요한 조각만 꺼낸다 (토큰 아끼기, 2026-12-10).
   원본은 그대로 md 두 개다: docs/design-space.md(ds:) · docs/gimmicks.md(gm:). 쓸 때는 md 에 쓰고, 읽을 때는 이 도구로.
   실행할 때마다 md 를 제목·패턴 단위 "카드"로 잘라 찾는다(따로 저장하는 데이터 없음 → 원본과 어긋날 일 없음).

   node tools/gimmick/ask.mjs brief              요약(규칙·취향·패턴·연산자·생각하는 수·아키타입·최근 손님) — 새 손님·회의 시작에 이것부터
   node tools/gimmick/ask.mjs list [접두]         카드 한 줄 목록 (예: list ds:x  연습 / list ds:p 패턴 / list gm:4 적 카탈로그)
   node tools/gimmick/ask.mjs find <낱말...>      낱말이 모두 든 줄 + 카드 id (표의 한 줄 = 기믹 하나라 잘 걸림)
   node tools/gimmick/ask.mjs card <id|제목 일부...> [--all]   카드 통째로 (--all: 아래 카드까지)
   node tools/gimmick/ask.mjs seed [N] [--seed s] 패턴·연산자·생각하는 수·층·언제/조건을 무작위로 엮은 발상 재료 N줄(기본 12)
   node tools/gimmick/ask.mjs check              고장 점검(5-4) + 좋은 기믹 점검(gm 6절)
   node tools/gimmick/ask.mjs where              새 패턴·연습·반응·생각하는 수·손님 카드를 적을 자리(파일:줄)
   node tools/gimmick/ask.mjs selftest           잘 잘리는지 검사(패턴·연산자·수가 기대 수 이상인지)
   (= npm run gimmick -- <명령>) */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DOCS = { ds: "docs/design-space.md", gm: "docs/gimmicks.md" };
const cut = (s, n = 100) => (s.length > n ? s.slice(0, n) + "…" : s);

/* ①..⑳ ㉑..㉟ → 숫자 */
function circ(ch) {
  const c = ch.codePointAt(0);
  if (c >= 0x2460 && c <= 0x2473) return c - 0x2460 + 1;
  if (c >= 0x3251 && c <= 0x325f) return c - 0x3251 + 21;
  return 0;
}
const CIRC = "[\\u2460-\\u2473\\u3251-\\u325f]";

/* md → 카드 목록. 카드 = {id, doc, title, depth, start, end(제외), parent} */
function parse(doc) {
  const file = DOCS[doc], lines = readFileSync(join(ROOT, file), "utf8").split("\n"), cards = [];
  let fence = false;
  const stack = []; // 제목 카드 스택
  const used = new Set();
  const uniq = (id) => { let u = id, k = 2; while (used.has(u)) u = `${id}~${k++}`; used.add(u); return u; };
  lines.forEach((l, i) => {
    if (/^```/.test(l)) { fence = !fence; return; }
    if (fence) return;
    let m = l.match(/^(#{2,4}) (.+)$/);
    if (m) {
      const depth = m[1].length, title = m[2].trim();
      while (stack.length && stack[stack.length - 1].depth >= depth) stack.pop();
      const parent = stack[stack.length - 1] || null;
      let id, n;
      if ((n = title.match(/^(\d+(?:-[0-9A-Z]+)?)\.?\s/))) id = `${doc}:${n[1]}`;
      else if ((n = title.match(new RegExp(`^(${CIRC})`, "u"))) && parent && /^ds:6$/.test(parent.id)) id = `${doc}:x${circ(n[1])}`;
      else if (doc === "gm" && depth === 4 && (n = title.match(/^([a-z][\w-]*)\s·/))) id = `gm:${n[1]}`;
      else id = `${parent ? parent.id : doc}.${cards.filter((c) => c.parent === (parent && parent.id)).length + 1}`;
      const c = { id: uniq(id), doc, title, depth, start: i, parent: parent && parent.id };
      cards.push(c); stack.push(c);
      return;
    }
    /* 2-1 패턴: **⑬ 이름** 줄 */
    m = l.match(new RegExp(`^\\*\\*(${CIRC})\\s*(.+?)\\*\\*`, "u"));
    if (m && doc === "ds" && stack.some((s) => s.id === "ds:2-1")) {
      while (stack.length && stack[stack.length - 1].depth >= 5) stack.pop();
      const c = { id: uniq(`ds:p${circ(m[1])}`), doc, title: `${m[1]} ${m[2]}`, depth: 5, start: i, parent: "ds:2-1" };
      cards.push(c); stack.push(c);
    }
  });
  cards.forEach((c, k) => {
    const next = cards.slice(k + 1).find(() => true);
    c.end = next ? next.start : lines.length; // 제 몫(아래 카드 앞까지)
    const after = cards.slice(k + 1).find((o) => o.depth <= c.depth);
    c.endAll = after ? after.start : lines.length; // 아래 카드 포함
  });
  return { file, lines, cards };
}

const D = { ds: parse("ds"), gm: parse("gm") };
const ALL = [...D.ds.cards, ...D.gm.cards];
const textOf = (c, all) => D[c.doc].lines.slice(c.start, all ? c.endAll : c.end).join("\n").replace(/\n+$/, "");
const byId = (id) => ALL.find((c) => c.id === id);

/* 표 한 칸에서 첫 굵은 글씨 또는 칸 글자 */
const cells = (l) => l.split("|").slice(1, -1).map((s) => s.trim());
const isRow = (l) => /^\|/.test(l) && !/^\|\s*-/.test(l);

function patterns() {
  return D.ds.cards.filter((c) => c.id.startsWith("ds:p")).map((c) => c.title.replace(/\s*\(.*$/, ""));
}
function operators() {
  const c = byId("ds:3-3"); if (!c) return [];
  return textOf(c).split("\n").filter(isRow).map(cells).filter((r) => r[1] && r[1].includes("**")).map((r) => `${r[0]} ${r[1].replace(/\*/g, "")}`);
}
function moves() {
  const c = byId("ds:5-3"); if (!c) return [];
  return textOf(c).split("\n").filter((l) => /^- \*\*/.test(l)).map((l) => l.match(/^- \*\*(.+?)\*\*/)[1]);
}
function layers() {
  const c = byId("ds:1-2"); if (!c) return [];
  return textOf(c).split("\n").filter((l) => /^\d+\. /.test(l)).map((l) => l.replace(/^(\d+)\. /, "층$1 "));
}
function combineDims() {
  const c = byId("gm:6"); if (!c) return {};
  const o = {};
  for (const l of textOf(c).split("\n")) {
    const m = l.match(/^- (언제|조건|무엇을|누구에게): (.+)$/);
    if (m) o[m[1]] = m[2].split(" · ").map((s) => s.trim()).filter(Boolean);
  }
  return o;
}
function table(id) {
  const c = byId(id); return c ? textOf(c).split("\n").filter((l) => /^\|/.test(l)) : [];
}
function block(id, from, to) {
  const c = byId(id); if (!c) return [];
  const ls = textOf(c).split("\n"); const a = ls.findIndex((l) => from.test(l)); if (a < 0) return [];
  const b = to ? ls.findIndex((l, k) => k > a && to.test(l)) : -1;
  return ls.slice(a, b < 0 ? undefined : b);
}

/* 간단한 PRNG (재현용) */
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

const [cmd = "help", ...rest] = process.argv.slice(2);
const flags = rest.filter((a) => a.startsWith("--")), args = rest.filter((a) => !a.startsWith("--"));
const flagVal = (name) => { const k = rest.indexOf(name); return k >= 0 ? rest[k + 1] : undefined; };
const out = [];
const p = (...s) => out.push(s.join(" "));

if (cmd === "brief") {
  const b = D.ds.lines.join("\n").match(/<!-- brief -->\n([\s\S]*?)<!-- \/brief -->/);
  p("# 기믹 엔진 요약 (node tools/gimmick/ask.mjs brief)");
  if (b) p(b[1].trim());
  p("\n## 큐 양 취향·반응 (ds:1-4)"); table("ds:1-4").slice(2).forEach((r) => { const c = cells(r); p(`- ${c[0].replace(/\*/g, "")}: ${cut(c[1], 160)}`); });
  p("\n## 패턴 (card ds:p<번호>)"); p(patterns().join(" / "));
  p("\n## 발명 연산자 (card ds:3-3)"); p(operators().join(" / "));
  p("\n## 생각하는 수 (card ds:5-3)"); p(moves().join(" / "));
  p("\n## 아키타입 장부 (card ds:2-2)"); (() => { const ls = textOf(byId("ds:2-2")).split("\n"), a = ls.findIndex((l) => /아키타입 장부/.test(l)); const t = []; for (let k = a + 1; k < ls.length; k++) { if (/^\|/.test(ls[k])) t.push(ls[k]); else if (t.length) break; } return t.slice(2); })().forEach((r) => { const c = cells(r); p(`- ${c[0]}: ${cut(c[2], 90)} → 꺾는 손님 ${c[3]}`); });
  p("\n## 최근 손님 기믹 (gm:8, 최근 3명과 겹치지 않게)");
  D.gm.cards.filter((c) => c.parent === "gm:8").slice(0, 3).forEach((c) => p(`- ${c.title}`));
  p("\n## 연습 후보 (list ds:x / ds:6-2 표는 find 로)");
  D.ds.cards.filter((c) => /^ds:x\d+$/.test(c.id)).forEach((c) => p(`- ${c.id} ${cut(c.title, 70)}`));
  p("\n더 보기: list [접두] · find <낱말> · card <id> · seed · check · where");
} else if (cmd === "list") {
  const pre = args[0] || "";
  ALL.filter((c) => c.id.startsWith(pre)).forEach((c) => p(`${c.id.padEnd(22)} ${"  ".repeat(Math.max(0, c.depth - 2))}${cut(c.title, 80)}  (${c.end - c.start}줄)`));
} else if (cmd === "find") {
  if (!args.length) { p("usage: find <낱말...>"); }
  else {
    const ws = args.map((w) => w.toLowerCase()); let n = 0, more = 0;
    for (const d of ["ds", "gm"]) {
      D[d].lines.forEach((l, i) => {
        const low = l.toLowerCase(); if (!ws.every((w) => low.includes(w))) return;
        const c = [...D[d].cards].reverse().find((o) => o.start <= i);
        if (n >= 40) { more++; return; }
        n++; p(`${(c ? c.id : d).padEnd(20)} ${d}:${i + 1}  ${cut(l.trim(), 150)}`);
      });
    }
    if (!n) p("(없음)"); if (more) p(`… ${more}줄 더. 낱말을 늘려 좁힌다.`);
  }
} else if (cmd === "card") {
  if (!args.length) p("usage: card <id|제목 일부...> [--all]");
  for (const q of args) {
    let c = byId(q) || ALL.find((o) => o.title.includes(q));
    if (!c) { const hits = ALL.filter((o) => o.id.includes(q)); p(hits.length ? `"${q}" 후보: ${hits.map((h) => h.id).join(", ")}` : `"${q}" 없음 → find ${q}`); continue; }
    p(`=== ${c.id}  (${DOCS[c.doc]}:${c.start + 1})`); p(textOf(c, flags.includes("--all")));
    const kids = ALL.filter((o) => o.parent === c.id); if (kids.length && !flags.includes("--all")) p(`(아래 카드: ${kids.map((k) => k.id).join(", ")} — --all 로 통째로)`);
  }
} else if (cmd === "seed") {
  const N = +(args[0] || 12), r = rng(+(flagVal("--seed") || Date.now() % 1e9));
  const pick = (a) => a[Math.floor(r() * a.length)];
  const dims = combineDims();
  const pools = [["패턴", patterns()], ["연산자", operators()], ["수", moves()], ["층", layers()], ...Object.entries(dims)].filter(([, a]) => a.length);
  p(`# 발상 재료 ${N}줄 — 줄마다 셋을 엮어 기믹 하나를 지어 본다(억지면 버림). 재현: --seed`);
  for (let k = 0; k < N; k++) {
    const ps = [...pools].sort(() => r() - 0.5).slice(0, 3);
    p(`${String(k + 1).padStart(2)}. ${ps.map(([n, a]) => `[${n}] ${cut(pick(a), 40)}`).join("  ×  ")}`);
  }
} else if (cmd === "check") {
  p("# 고장 점검 (ds:5-4 4단계)"); block("ds:5-4", /^4\. /, /^5\. /).forEach((l) => p(l));
  p("\n# 좋은 기믹 점검 (gm:6)"); block("gm:6", /좋은 기믹 점검/).forEach((l) => p(l));
} else if (cmd === "where") {
  const at = (d, re, label) => { const i = D[d].lines.findIndex((l) => re.test(l)); p(`${label.padEnd(16)} ${DOCS[d]}:${i + 1}  ${i < 0 ? "(못 찾음)" : "이 줄 바로 앞/아래"}`); };
  at("ds", /^### 2-2\. /, "새 패턴");
  at("ds", /^## 6-2\. /, "새 연습(⑰…)");
  at("ds", /^싫다고 한 것은 없다/, "큐 양 반응(표 끝)");
  at("ds", /^- \*\*단점 흩뿌리고/, "생각하는 수");
  at("ds", /^## 7\. 출처/, "6-2 끝(새 바퀴)");
  at("gm", /새 기믹 카드는 이 줄 아래/, "손님 기믹 카드");
  p("어휘 지도 줄은 card ds:2-0, 아키타입 장부는 card ds:2-2. 쓴 뒤 selftest.");
} else if (cmd === "selftest") {
  const want = { 패턴: [patterns().length, 19], 연산자: [operators().length, 10], 수: [moves().length, 10], 층: [layers().length, 10], 연습: [D.ds.cards.filter((c) => /^ds:x\d+$/.test(c.id)).length, 16], 손님카드: [D.gm.cards.filter((c) => c.parent === "gm:8").length, 3] };
  let bad = 0;
  for (const [k, [got, min]] of Object.entries(want)) { const ok = got >= min; if (!ok) bad++; p(`${ok ? "✓" : "✗"} ${k} ${got} (≥${min})`); }
  const brief = D.ds.lines.join("\n").includes("<!-- brief -->"); if (!brief) bad++; p(`${brief ? "✓" : "✗"} brief 블록`);
  const dup = ALL.filter((c) => c.id.includes("~")); p(`${dup.length ? "!" : "✓"} 같은 id ${dup.length ? dup.map((c) => c.id).join(",") : "없음"}`);
  if (bad) { console.log(out.join("\n")); process.exit(1); }
} else {
  p("usage: node tools/gimmick/ask.mjs brief|list [접두]|find <낱말>|card <id>|seed [N]|check|where|selftest");
}
console.log(out.join("\n"));
