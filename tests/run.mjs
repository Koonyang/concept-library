/* 테스트 전부: node tests/run.mjs [이름 일부 ...]
   바뀐 파일에 맞는 것만: node tests/run.mjs --changed [기준, 기본 origin/main] (커밋 안 한 변경 포함), --dry 면 고르기만 하고 안 돌림
   몇 개 빼고: node tests/run.mjs --not stage,overlap (GitHub 자동 검사가 여러 기계에 나눌 때)
   tests/*.test.mjs 와 tests/overlap-check.mjs(겹침 검사, 10화면)를 병렬로 돌리고 요약. 지난번 오래 걸린 것부터 시작(shots/test-logs/times.json).
   환경변수: LIB_ROOT(기본 저장소 맨 위), CHROME_PATH, JOBS(동시 실행 수, 기본 3), TEST_TIMEOUT(초, 기본 900),
            NO_OVERLAP=1(겹침 검사 빼기). 로그는 shots/test-logs/<이름>.log, 스크린샷은 shots/ (git 에 안 올림) */
import { readdirSync, mkdirSync, createWriteStream, existsSync, readFileSync, writeFileSync } from "fs";
import { spawn, execSync } from "child_process";
import { join } from "path";
import { LIB_ROOT } from "./lib/browser.mjs";

const TESTS = join(LIB_ROOT, "tests");
const LOGS = join(LIB_ROOT, "shots", "test-logs");
mkdirSync(join(LIB_ROOT, "shots", "overlap"), { recursive: true });
mkdirSync(LOGS, { recursive: true });

/* 바뀐 파일 → 돌릴 테스트(이름 일부). 표에 없는 파일이면 전부. 문서·그림만 바뀌면 없음 */
const AFFECTS = [
  [/^(docs\/|legacy\/|shots\/|\.claude\/|[^/]+\.md$|tools\/(sfx|content|deploy|gimmick|playlog|lib)\/|tools\/shot\.mjs$)/, []],
  [/^js\/core\/moon\.js$|^js\/ui\/moon\.js$|^assets\/data\//, ["moon", "core", "app", "mbdata", "resume"]],
  [/^js\/core\/own\/|^js\/ui\/own\.js$/, ["own", "core"]],
  [/^js\/core\/guests\//, ["core", "imprint", "mbdata", "library", "libs", "decks", "gifts"]],
  [/^js\/core\//, ["*"]],
  [/^js\/stage\//, ["cutscene", "moments", "gestures", "alive", "entrance", "workshop", "stage", "ui", "app", "library", "assets", "overlap", "save"]],
  [/^js\/ui\/library\.js$/, ["library", "app", "overlap", "save"]],
  [/^js\/ui\/(battle[\w-]*\.js|style\.css)$/, ["ui", "app", "library", "moon", "overlap", "save", "resume"]],
  [/^js\/ui\//, ["app", "landscape", "library", "moon", "save", "resume"]],
  [/^(assets\/(models|audio|fonts)|vendor)\//, ["assets", "app", "workshop"]],
  [/^tools\/sim\//, ["sim"]],
  [/^tools\/assets\//, ["assets", "stage", "workshop"]],
  [/^index\.html$|^manifest\.json$/, ["app", "landscape", "core", "sw", "save"]],
  [/^sw\.js$/, ["sw"]],
  [/^tests\/lib\/|^tests\/run\.mjs$/, ["*"]],
  [/^tests\/perf\.mjs$/, []],
  [/^tests\/(battle\.html|stage\.html|core\.html|core-scripts\.js)$/, ["ui", "stage", "overlap"]],
];
function changedFilters(base) {
  const sh = c => { try { return execSync(c, { cwd: LIB_ROOT, encoding: "utf8" }); } catch (e) { return ""; } };
  const list = [...new Set((sh(`git diff --name-only ${base}...HEAD`) + sh("git diff --name-only HEAD") + sh("git ls-files --others --exclude-standard")).split("\n").filter(Boolean))];
  const want = new Set();
  for (const f of list) {
    const hit = AFFECTS.find(([re]) => re.test(f));
    const t = !hit && f.match(/^tests\/([a-z-]+)(\.test)?\.mjs$/); if (t) { want.add(t[1]); continue; } (hit ? hit[1] : ["*"]).forEach(x => want.add(x));
  }
  console.log(`[changed] ${base} 이후 바뀐 파일 ${list.length}개 → ${want.has("*") ? "전부" : [...want].join(" ") || "돌릴 테스트 없음"}`);
  return want.has("*") ? [] : want.size ? [...want] : null;
}
let filters = process.argv.slice(2).filter(a => a !== "--dry");
const ni = filters.indexOf("--not"), SKIP = ni >= 0 ? filters.splice(ni, 2)[1].split(",") : [];   /* --not stage,overlap: 그 이름이 든 것 빼고 */
const ci = filters.indexOf("--changed");
if (ci >= 0) { const base = filters[ci + 1] && !filters[ci + 1].startsWith("-") ? filters[ci + 1] : "origin/main"; filters = changedFilters(base); if (!filters) process.exit(0); }
let files = readdirSync(TESTS).filter((f) => f.endsWith(".test.mjs")).sort();
if (!process.env.NO_OVERLAP && existsSync(join(TESTS, "overlap-check.mjs"))) files.unshift("overlap-check.mjs");
if (filters.length) files = files.filter((f) => filters.some((x) => f.includes(x)));
if (SKIP.length) files = files.filter((f) => !SKIP.some((x) => f.includes(x)));
/* 오래 걸리는 것부터 시작(지난번 걸린 시간 기준, 처음 보는 테스트는 맨 앞) — 느린 것이 끝에 혼자 남지 않게 */
const TIMES = join(LOGS, "times.json");
let times = {}; try { times = JSON.parse(readFileSync(TIMES, "utf8")); } catch (e) {}
files.sort((a, b) => (times[b] ?? 1e9) - (times[a] ?? 1e9));
const JOBS = Math.max(1, +(process.env.JOBS || 3));   /* 3D(swiftshader) 테스트는 무거워 너무 많이 돌리면 타이밍 검사가 흔들린다. 4코어에서 3 = 약 5분 15초(2026-12-25, 무대 검사는 stage·stage-fx 둘로 나눔), 흔들리면 JOBS=2 */
const TIMEOUT = 1000 * +(process.env.TEST_TIMEOUT || 900);

function run(f) {
  return new Promise((done) => {
    const t0 = Date.now(), log = createWriteStream(join(LOGS, f.replace(/\.mjs$/, "") + ".log"));
    const ch = spawn(process.execPath, [join(TESTS, f)], { cwd: LIB_ROOT, env: { ...process.env, LIB_ROOT } });
    let out = "";
    const keep = (d) => { log.write(d); out += d; if (out.length > 200000) out = out.slice(-100000); };
    ch.stdout.on("data", keep); ch.stderr.on("data", keep);
    const timer = setTimeout(() => { keep(`\n[run] timeout ${TIMEOUT / 1000}s\n`); ch.kill("SIGKILL"); }, TIMEOUT);
    ch.on("close", (code) => {
      clearTimeout(timer); log.end();
      const fails = out.split("\n").filter((l) => /^FAIL\b|^ISSUE\b|Error:/.test(l)).slice(0, 8);
      done({ f, ok: code === 0, code, s: Math.round((Date.now() - t0) / 1000), fails });
    });
  });
}

const CUT = process.env.CI ? 3000 : 300;   /* GitHub 에선 로그 파일을 따로 받기 어려우니 실패한 값을 화면에 다 남긴다 */
const RETRY = +(process.env.RETRY || 0);   /* 1 이면 실패한 테스트를 한 번 더(느린 GitHub 기계에서 시간 재는 검사가 흔들릴 때). 두 번 다 실패해야 실패 */
const queue = files.slice(), results = [];
async function lane() { while (queue.length) { const f = queue.shift(); let r = await run(f); if (!r.ok && RETRY) { console.log(`다시 ${f} (${r.s}s)`); r.fails.forEach((l) => console.log("     " + l.slice(0, CUT))); r = await run(f); } results.push(r);
  console.log(`${r.ok ? "PASS" : "FAIL"} ${f} (${r.s}s)`); if (!r.ok) r.fails.forEach((l) => console.log("     " + l.slice(0, CUT))); } }
console.log(`LIB_ROOT=${LIB_ROOT}  ${files.length} files, ${JOBS} at a time`);
if (process.argv.includes("--dry")) { console.log(files.join(" ")); process.exit(0); }   /* 돌리지 않고 고른 것만 보기 */
await Promise.all(Array.from({ length: Math.min(JOBS, files.length) }, lane));
for (const r of results) if (r.ok) times[r.f] = r.s;
try { writeFileSync(TIMES, JSON.stringify(times)); } catch (e) {}
const bad = results.filter((r) => !r.ok);
console.log(`\n${results.length - bad.length}/${results.length} passed${bad.length ? " — failed: " + bad.map((r) => r.f).join(", ") : ""}`);
console.log(`logs: ${LOGS}`);
process.exit(bad.length ? 1 : 0);
