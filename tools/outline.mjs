#!/usr/bin/env node
/* 큰 파일 목차: 통째로 읽기 전에 "어디에 무엇이 몇 번째 줄에" 있는지 본다 (토큰 아끼기).
   node tools/outline.mjs <파일...> [--ids]   (= npm run outline -- <파일>)
   .js : 맨 위 선언(const/let/function/class)·구역 주석(/* --- , /* ===)·화면 함수 정의와 줄 범위
   .md : 제목(#)과 줄 범위
   --ids : .js 의 데이터 항목(id:"…")도 한 줄씩 (data.js 의 손님·책장 찾기) */
import { readFileSync } from "node:fs";

const args = process.argv.slice(2), ids = args.includes("--ids");
const files = args.filter((a) => !a.startsWith("--"));
if (!files.length) { console.log("usage: node tools/outline.mjs <file...> [--ids]"); process.exit(1); }

const cut = (s, n = 90) => (s.length > n ? s.slice(0, n) + "…" : s);

for (const f of files) {
  const lines = readFileSync(f, "utf8").split("\n"), items = [];
  if (f.endsWith(".md")) {
    let fence = false;
    lines.forEach((l, i) => {
      if (/^```/.test(l)) fence = !fence;
      else if (!fence && /^#{1,4} /.test(l)) items.push({ i, depth: l.match(/^#+/)[0].length - 1, text: l.replace(/^#+ /, "") });
    });
  } else {
    lines.forEach((l, i) => {
      if (/^(export )?(async )?(function\*?|class) |^(export )?(const|let|var) /.test(l)) items.push({ i, depth: 0, text: l.trim() });
      else if (/^\s*\/\*\s*[-=─]{3,}/.test(l)) items.push({ i, depth: 0, text: "§ " + l.trim().replace(/^\/\*\s*[-=─]+\s*/, "").replace(/\s*[-=─]+\s*(\*\/)?$/, "") });
      else if (/^ {2}(async )?function\*? \w+|^ {2}(const|let) \w+ = (async )?(\([^)]*\)|\w+) =>/.test(l)) items.push({ i, depth: 1, text: l.trim() });
      else if (ids) {
        const m = l.match(/^\s{0,4}\{?\s*id:\s*"([^"]+)"/);
        if (m) {
          const name = (l.match(/(?:name|concept):\s*"([^"]+)"/) || [])[1] || "";
          items.push({ i, depth: 1, text: `id:${m[1]}${name ? "  " + name : ""}` });
        }
      }
    });
  }
  console.log(`== ${f}  (${lines.length}줄)`);
  items.forEach((it, k) => {
    const next = items.slice(k + 1).find((o) => o.depth <= it.depth), end = (next ? next.i : lines.length);
    const span = end - it.i > 1 ? `${it.i + 1}-${end}` : `${it.i + 1}`;
    console.log(`${"  ".repeat(it.depth)}${span.padEnd(10)} ${cut(it.text)}`);
  });
}
