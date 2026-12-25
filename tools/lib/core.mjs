/* 브라우저 없이 js/core 규칙·데이터를 읽는다. 읽을 파일 목록은 index.html 의 <script src> 순서 그대로(목록을 두 군데 적지 않는다). */
import { readFileSync, readdirSync } from "fs"; import { join, dirname } from "path"; import { fileURLToPath } from "url"; import vm from "vm";
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const coreScripts = () => [...readFileSync(join(ROOT, "index.html"), "utf8").matchAll(/<script src="([^"]+)"/g)].map(m => m[1])
  .filter(f => f.startsWith("js/core/") || f.endsWith("moon-words.sample.js"));
/* 손님 파일은 있는데 index.html 에 안 실린 것·실렸는데 없는 것 */
export function guestFileGaps() {
  const have = readdirSync(join(ROOT, "js/core/guests")).map(f => "js/core/guests/" + f), on = coreScripts().filter(f => f.startsWith("js/core/guests/"));
  return { notLoaded: have.filter(f => !on.includes(f)), missing: on.filter(f => !have.includes(f)) };
}
/* before: {"js/core/data.js": "코드"} 그 파일을 싣기 직전에 돌릴 코드(시험용 손님 끼우기) */
export function loadCore(extra = {}, more = [], before = {}) {
  const store = {};
  const ctx = { console, Math, Date, JSON,
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    document: { addEventListener() {}, querySelector() { return null; } }, ...extra };
  ctx.window = ctx; ctx.self = ctx; vm.createContext(ctx);
  for (const f of [...more, ...coreScripts()]) { if (before[f]) vm.runInContext(before[f], ctx); vm.runInContext(readFileSync(join(ROOT, f), "utf8"), ctx, { filename: f }); }
  return { ctx, run: code => vm.runInContext(code, ctx) };
}
