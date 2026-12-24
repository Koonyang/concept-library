/* 각인 카드끼리 견주기: node tools/sim/imprint.mjs [손님id …]
   카드 하나를 3막부터 켠 채로 싸웠을 때 승률이 얼마나 오르나(%p). 각인 면·얼룩 면 따로. 값이 고르게 나오는 게 목표(중앙값의 0.5~1.5배).
   승률이 천장에 붙지 않게 정답률 50%, 사서 3명. 환경변수 N(판 수, 기본 40), IMSTAR(별, 기본 2), FOES(싸울 손님), HPO */
import { spawn } from "child_process"; import { join } from "path"; import { mkdtempSync, readFileSync } from "fs"; import { tmpdir } from "os"; import { ROOT, loadCore } from "../lib/core.mjs";
const { run } = loadCore(), only = process.argv.slice(2), ids = JSON.parse(run("JSON.stringify(Object.keys(IMPRINTS))")).filter(x => !only.length || only.includes(x)), dir = mkdtempSync(join(tmpdir(), "im-"));
const FOES = process.env.FOES || "beccaria,spaced-repetition,insult,credit-bid,property-theft,robbery,quasi-robbery,what-is-ai,learning-types,metacognition";
const sim = IM => new Promise(done => { const out = join(dir, (IM || "none").replace(":", "-") + ".json"); const c = spawn(process.execPath, [join(ROOT, "tools/sim/balance.mjs")], { env: { ...process.env, IM, OUT: out, N: process.env.N || "40", ACC: "0.5", CFG: "[[4,3]]", GUESTS: FOES, JOBS: "1" }, stdio: "ignore" });
  c.on("close", () => { const R = JSON.parse(readFileSync(out)).flatMap(x => x.R); done(100 * R.filter(r => r[0] === 1).length / R.length); }); });
const q = ["", ...ids.flatMap(i => [i + ":good", i + ":stain"])], res = {};
await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const k = q.shift(); res[k] = await sim(k); } }));
const d = k => +(res[k] - res[""]).toFixed(1), all = ids.flatMap(i => [d(i + ":good"), d(i + ":stain")]).sort((a, b) => a - b);
console.log(`바탕 승률 ${res[""].toFixed(1)}% · 오른 폭 중앙 ${all[all.length >> 1]}%p`);
for (const i of ids.sort((a, b) => d(b + ":good") - d(a + ":good"))) console.log(`${i.padEnd(22)} 각인 ${String(d(i + ":good")).padStart(5)}  얼룩 ${String(d(i + ":stain")).padStart(5)}`);
