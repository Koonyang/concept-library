// 꼬마 사서(자작, 치수는 chibi/dims.py) 다시 만들기: Blender 파이썬 모듈(pip install bpy, Blender 5.x)로
//   (필요: Blender 파이썬에 numpy·scikit-image — 머리카락 거리장)
//   1) chibi/build.py  몸·얼굴   2) chibi/rig-kaykit.py  KayKit 뼈대(Rig_Medium)에 리깅
//   3) chibi/hair.py  머리카락(HAIRS=이름,… 기본 사서 셋이 고른 것)   4) chibi/outfits.py  옷·모자·망토 → assets/models/characters/Chibi.glb
// KayKit 원본(tools/assets/.cache/Mage.glb)이 없으면 먼저 npm run assets:characters.  파이썬은 BPY_PYTHON(기본 python3).
import { execFileSync, execFile } from "child_process";
import { promisify } from "util";
import { existsSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { packFiles } from "./pack.mjs";
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, "..", "..");
const PY = process.env.BPY_PYTHON || "python3", C = join(HERE, "chibi"), TMP = join(HERE, ".cache");
if (!existsSync(join(TMP, "Mage.glb"))) { console.error("tools/assets/.cache/Mage.glb 없음 — npm run assets:characters 먼저"); process.exit(1); }
mkdirSync(TMP, { recursive: true });
const raw = join(TMP, "chibi-raw.glb"), rig = join(TMP, "chibi-rig.glb"), hair = join(TMP, "chibi-hair.glb"), out = join(ROOT, "assets", "models", "characters", "Chibi.glb");
const HAIRS = process.env.HAIRS ?? "kyu,lib2,lib3,pony,twin,bun,hime,wave,curly,wolf,slick,braid";   /* 사서별 머리 모양(hair.py STYLES, 사서 id 와 같은 이름) */
const run = (...a) => execFileSync(PY, a, { stdio: "inherit" });
run(join(C, "build.py"), "--", raw);
run(join(C, "rig-kaykit.py"), "--", raw, rig, join(C, "land.txt"));
/* 머리카락은 모양마다 몇 초씩 걸려 셋으로 나눠 나란히 굽고 옷 단계에서 한 뼈대로 모은다 */
const L = HAIRS.split(",").filter(Boolean), parts = [0, 1, 2].map(i => L.filter((_, k) => k % 3 === i)).filter(a => a.length), files = parts.map((_, i) => hair.replace(/\.glb$/, "-" + i + ".glb"));
await Promise.all(parts.map((a, i) => promisify(execFile)(PY, [join(C, "hair.py"), "--", rig, files[i], a.join(",")], { maxBuffer: 1 << 26 }).then(r => console.log(r.stdout.split("\n").filter(x => /^hair /.test(x)).join("\n")))));
run(join(C, "outfits.py"), "--", files.join(","), out);
await packFiles([out]);   /* meshopt 압축 */
console.log("→", out);
