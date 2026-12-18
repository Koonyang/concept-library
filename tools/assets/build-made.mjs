// 자작 물건 적 모델 다시 만들기: tools/assets/blender/monster-<이름>.py → assets/models/monsters/<id>.glb → meshopt 압축
// 실행: npm run assets:made [id ...]   (없으면 전부). Blender 파이썬 모듈(pip install bpy, Blender 5.x). 파이썬은 BPY_PYTHON(기본 python3).
// 새 자작 적 = blender/monster-<이름>.py 하나 + 아래 표 한 줄 + js/stage/monsters.js 표 한 줄.
import { execFileSync } from "child_process";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { packFiles } from "./pack.mjs";
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, "..", "..");
const PY = process.env.BPY_PYTHON || "python3";
/* id → [스크립트 이름, 덧붙일 인자] */
export const MADE = {
  phone: ["phone"], server: ["server"], gate: ["gate"], gate_boss: ["gate", "boss"],
  banner: ["banner"], kinlock: ["kinlock"], checkpoint: ["checkpoint"], workshop: ["workshop"],
};
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(MADE);
const outs = [];
for (const id of want) {
  const m = MADE[id]; if (!m) { console.error("모르는 id:", id); process.exit(1); }
  const out = join(ROOT, "assets", "models", "monsters", id + ".glb");
  execFileSync(PY, [join(HERE, "blender", "monster-" + m[0] + ".py"), "--", out, ...m.slice(1)], { stdio: ["ignore", "ignore", "inherit"] });
  console.log("→", id); outs.push(out);
}
await packFiles(outs);
