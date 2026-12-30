/* index.html 의 modulepreload 목록(2026-12-30): node tools/deploy/preload.mjs [--write]
   js/ui/app.js 가 부르는 모듈은 5단계로 이어져 있어, 그냥 두면 한 단계를 다 받아 읽어야 다음 단계를 부른다(왕복 5번). 목록을 미리 적어 한꺼번에 받게 한다
   (지연 120ms·10Mbps 에서 첫 화면까지 3.2초 → 2.8초). 모듈을 더하거나 빼면 --write 로 고친다. 배포의 next-build.mjs --write 가 함께 하고, tests/save.test.mjs 가 어긋남을 잡는다. */
import { readFileSync, writeFileSync, existsSync } from "fs"; import { join, dirname, normalize } from "path"; import { fileURLToPath } from "url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", ".."), HTML = join(ROOT, "index.html"), RE = /<!-- preload -->[\s\S]*?<!-- \/preload -->\n/;
export function modules() {
  const map = JSON.parse(readFileSync(HTML, "utf8").match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports, seen = [], q = ["js/ui/app.js"];
  const find = (from, s) => { if (s.startsWith(".")) return normalize(join(dirname(from), s)); if (map[s]) return normalize(map[s]); const k = Object.keys(map).find(k => k.endsWith("/") && s.startsWith(k)); return k ? normalize(map[k] + s.slice(k.length)) : null; };
  while (q.length) { const f = q.shift(); if (seen.includes(f)) continue; seen.push(f);
    for (const m of readFileSync(join(ROOT, f), "utf8").matchAll(/(?:from\s*|import\s*)["']([^"']+)["']/g)) { const n = find(f, m[1]); if (n && existsSync(join(ROOT, n))) q.push(n); } }
  return seen; }
export const block = () => `<!-- preload -->\n${modules().map(f => `<link rel="modulepreload" href="${f}">`).join("\n")}\n<!-- /preload -->\n`;
export const current = () => (readFileSync(HTML, "utf8").match(RE) || [""])[0];
export function writePreload() { const t = readFileSync(HTML, "utf8"), b = block(); writeFileSync(HTML, RE.test(t) ? t.replace(RE, b) : t.replace("</head>", b + "</head>")); return modules().length; }
if (process.argv[1] === fileURLToPath(import.meta.url)) { if (process.argv.includes("--write")) console.log(`모듈 ${writePreload()}개를 적음`); else { const same = current() === block(); console.log(same ? "맞음" : "어긋남 → --write"); process.exitCode = same ? 0 : 1; } }
