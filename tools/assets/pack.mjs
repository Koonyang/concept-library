/* 모델 GLB 를 meshopt 로 압축한다(EXT_meshopt_compression, 2026-12-04). 같은 모델이 약 절반 크기.
   브라우저는 vendor/three/addons/libs/meshopt_decoder.module.js 로 푼다(js/stage/characters.js 가 GLTFLoader 에 붙임).
   build-characters·build-monsters·build-chibi 가 마지막에 packFiles 를 부른다. 이미 압축된 파일은 건너뛴다.
   혼자 실행: node tools/assets/pack.mjs [파일…]   (인자가 없으면 assets/models 아래 GLB 전부) */
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { meshopt } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptDecoder } from "meshoptimizer";
import { readdirSync, statSync } from "fs";
import { join, dirname, resolve } from "path";
import { fileURLToPath } from "url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

export async function packFiles(files, { quiet = false } = {}) {
  await MeshoptEncoder.ready; await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });
  let before = 0, after = 0;
  for (const f of files) {
    const doc = await io.read(f);
    if (doc.getRoot().listExtensionsUsed().some(e => /meshopt/i.test(e.extensionName))) continue;
    const a = statSync(f).size;
    await doc.transform(meshopt({ encoder: MeshoptEncoder, level: "high" }));
    await io.write(f, doc);
    const b = statSync(f).size; before += a; after += b;
    if (!quiet) console.log("meshopt", f.split("/").slice(-2).join("/").padEnd(32), (a / 1024).toFixed(0) + "KB →", (b / 1024).toFixed(0) + "KB");
  }
  if (before) console.log("meshopt 합계", (before / 1048576).toFixed(2) + "MB →", (after / 1048576).toFixed(2) + "MB");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith(".glb") ? [join(d, e.name)] : []);
  await packFiles(args.length ? args.map(a => resolve(a)) : walk(join(ROOT, "assets", "models")));
}
