// 자작 물건 적 모델 다시 만들기: tools/assets/blender/monster-<이름>.py → assets/models/monsters/<id>.glb → meshopt 압축
// 실행: npm run assets:made [id ...]   (없으면 전부). Blender 파이썬 모듈(pip install bpy, Blender 5.x). 파이썬은 BPY_PYTHON(기본 python3).
// 새 자작 적 = blender/monster-<이름>.py 하나 + 아래 표 한 줄 + js/stage/monsters.js 표 한 줄.
import { execFile } from "child_process";
import { promisify } from "util";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { packFiles } from "./pack.mjs";
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, "..", "..");
const PY = process.env.BPY_PYTHON || "python3";
/* id → [스크립트 이름, 덧붙일 인자] */
export const MADE = {
  phone: ["phone"], server: ["server"], gate: ["gate"], gate_boss: ["gate", "boss"],
  banner: ["banner"], kinlock: ["kinlock"], checkpoint: ["checkpoint"], workshop: ["workshop"],
  /* 2026-12-25 작업장 */
  scales: ["scales"], dictionary: ["dictionary"], watcher: ["watcher"], hourglass: ["hourglass"],
  candelabra: ["candelabra"], gramophone: ["gramophone"], inkpot: ["inkpot"], jackbox: ["jackbox"],
  safe: ["safe"], gavel: ["gavel"], chessking: ["chessking"], umbrella: ["umbrella"],
  owl: ["owl"], bookmoth: ["bookmoth"], crane: ["crane"], neuron: ["neuron"],
  glassknight: ["glassknight"], lantern: ["lantern"], signpost: ["signpost"], angler: ["angler"], dicebeast: ["dicebeast"], loco: ["loco"],
  /* 보스 전용(2026-12-28, bosskit.py) */
  redhand: ["redhand"], peacock: ["peacock"], sidelong: ["sidelong"], painter: ["painter"],
  vending: ["vending"], mirror: ["mirror"], grandclock: ["grandclock"], typewriter: ["typewriter"],
};
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(MADE);
for (const id of want) if (!MADE[id]) { console.error("모르는 id:", id); process.exit(1); }
const outs = [], queue = [...want], run = promisify(execFile);
/* 셋씩 나란히(모델 하나 ≈ 5~10초) */
await Promise.all([0, 1, 2].map(async () => { while (queue.length) { const id = queue.shift(), m = MADE[id], out = join(ROOT, "assets", "models", "monsters", id + ".glb");
  try { await run(PY, [join(HERE, "blender", "monster-" + m[0] + ".py"), "--", out, ...m.slice(1)], { maxBuffer: 1 << 26 }); console.log("→", id); outs.push(out); } catch (e) { console.error("✗", id, String(e.stderr || e).slice(-1500)); process.exitCode = 1; } } }));
await packFiles(outs);
