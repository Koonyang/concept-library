// 둥근 꼬마 사서(자작) 다시 만들기: Blender 파이썬 모듈(pip install bpy, Blender 5.x)로
//   1) chibi/build.py  몸·얼굴 → 임시 GLB   2) chibi/rig-kaykit.py  KayKit 뼈대(Rig_Medium)에 리깅 → assets/models/characters/Chibi.glb
// KayKit 원본(tools/assets/.cache/Mage.glb)이 없으면 먼저 npm run assets:characters.  파이썬은 BPY_PYTHON(기본 python3).
import { execFileSync } from "child_process";
import { existsSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, "..", "..");
const PY = process.env.BPY_PYTHON || "python3", C = join(HERE, "chibi"), TMP = join(HERE, ".cache");
if (!existsSync(join(TMP, "Mage.glb"))) { console.error("tools/assets/.cache/Mage.glb 없음 — npm run assets:characters 먼저"); process.exit(1); }
mkdirSync(TMP, { recursive: true });
const raw = join(TMP, "chibi-raw.glb"), out = join(ROOT, "assets", "models", "characters", "Chibi.glb");
const run = (...a) => execFileSync(PY, a, { stdio: "inherit" });
run(join(C, "build.py"), "--", raw);
run(join(C, "rig-kaykit.py"), "--", raw, out, join(C, "land.txt"));
console.log("→", out);
