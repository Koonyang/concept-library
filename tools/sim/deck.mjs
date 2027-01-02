/* 묶음(아키타입) 덱 시험: npm run sim:deck -- 씨앗책장id[,씨앗...]
   씨앗과 이어진 책장으로 사서 셋의 덱(8장씩)을 짜고, 비용이 같고 세기가 비슷하지만 안 이어진 견줄 덱 둘과 승률을 견준다(덱 짜기는 deck-build.mjs, 싸움은 balance.mjs).
   환경변수: N(손님·정답률마다 판 수, 기본 30) ACC(기본 0.7) GUESTS(기본 전부) OUTFITS(사서 장서복, 예: nightfall-coat,protection-coat,bid-coat) · DRY=1 이면 덱만 보여 줌 */
import { spawn } from "child_process"; import { readFileSync, rmSync, mkdtempSync } from "fs"; import { tmpdir } from "os"; import { join } from "path";
import { loadCore, ROOT } from "../lib/core.mjs"; import { buildDecks, matchDecks, meanValue } from "./deck-build.mjs";
const seeds = (process.argv[2] || "").split(",").filter(Boolean); if (!seeds.length) { console.error("쓰기: npm run sim:deck -- red-underline,lifted-moment"); process.exit(2); }
const { run } = loadCore(), by = JSON.parse(run("JSON.stringify(PAGE_BY)")), A = buildDecks(run, seeds), SETS = [["묶음 덱", A], ["견줄 덱 1", matchDecks(run, A, seeds)], ["견줄 덱 2", matchDecks(run, A, seeds, 1)]];
const rel = new Set(JSON.parse(run(`JSON.stringify(pageRelated(${JSON.stringify(seeds)}).map(x=>x.id))`)).concat(seeds));
for (const [n, D] of SETS) console.log(`\n${n} · 평균 세기 ${meanValue(run, D).toFixed(2)} · 씨앗과 이어진 책장 ${D.flat().filter(id => rel.has(id)).length}/${D.flat().length}\n` + D.map((d, i) => `  사서 ${i + 1}: ${d.map(id => by[id].name).join(", ")}`).join("\n"));
if (process.env.DRY) process.exit(0);
const dir = mkdtempSync(join(tmpdir(), "sim-deck-"));
const go = ([n, D], i) => new Promise((res, rej) => { const OUT = join(dir, i + ".json"), c = spawn("node", [join(ROOT, "tools/sim/balance.mjs")], { stdio: ["ignore", "ignore", "inherit"],
  env: { ...process.env, N: process.env.N || "30", ACC: process.env.ACC || "0.7", CFG: "[[0,3]]", DECKS: D.map(d => d.join(",")).join("|"), DECK: "", OUT, CSV: "", AI: "smart", JOBS: "2" } });
  c.on("exit", k => k ? rej(new Error(n + " 시뮬 실패 " + k)) : res(JSON.parse(readFileSync(OUT, "utf8")))); });
const out = await Promise.all(SETS.map(go)); rmSync(dir, { recursive: true });
const pc = R => R.filter(r => r[0] === 1).length / R.length * 100, mean = (R, k) => R.reduce((t, r) => t + r[k], 0) / R.length;
console.log("\n| 덱 | 정답률 | 승률 | ± | 평균 막 | 남은 체력 | 판 |\n|---|---|---|---|---|---|---|");
for (const acc of [...new Set(out[0].map(x => x.acc))]) SETS.forEach(([n], i) => { const R = out[i].filter(x => x.acc === acc).flatMap(x => x.R), w = pc(R); console.log(`| ${n} | ${acc} | ${w.toFixed(1)}% | ${(196 * Math.sqrt(w / 100 * (1 - w / 100) / R.length)).toFixed(1)} | ${mean(R, 1).toFixed(1)} | ${mean(R, 3).toFixed(0)}% | ${R.length} |`); });
