/* 무대 세트 소품: KayKit 소품 팩 5개(CC0, Kay Lousberg)에서 쓰는 것만 골라 팩마다 GLB 하나로 묶는다(2026-12-04).
   실행: node tools/assets/build-props.mjs   (npm run assets:props)
   - 원본은 tools/assets/.cache/props/<팩>/ 에 받는다(있으면 건너뜀, git 무시). gltf 면 .bin·텍스처 png 도 같이.
   - 결과 assets/models/props/<팩>.glb: 소품마다 이름 붙은 맨 위 노드 하나(이름 = 원본 파일 이름). 팩 하나 = 텍스처(색 견본 아틀라스) 하나라
     무대에서 팩마다 지오메트리를 합쳐 그리기 호출 1번으로 그린다(js/stage/sets/kaykit.js).
   - 텍스처 1024→256(캐릭터와 같은 이유: 칸마다 단색에 가까운 색 견본), weld·prune·dedup·quantize, 마지막에 meshopt.
   소품을 더 쓰려면 아래 PACKS 의 names 에 이름을 넣고 다시 실행. */
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { prune, dedup, weld, quantize, textureCompress, mergeDocuments, unpartition } from "@gltf-transform/functions";
import { mkdirSync, existsSync, writeFileSync, readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { packFiles } from "./pack.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const CACHE = join(ROOT, "tools/assets/.cache/props"), OUT = join(ROOT, "assets/models/props");
const RAW = repo => `https://raw.githubusercontent.com/KayKit-Game-Assets/${repo}/main/`;
export const PACKS = {
  dungeon: { repo: "KayKit-Dungeon-Remastered-1.0", dir: "addons/kaykit_dungeon_remastered/Assets/gltf/", ext: ".gltf.glb", extOf: { chest: ".glb", chest_gold: ".glb" },
    names: ["banner_patternA_red", "candle_triple", "chest_gold", "pillar", "box_stacked", "crates_stacked", "trunk_large_A", "barrel_small_stack",
      "table_medium_decorated_A", "stool", "keyring_hanging", "torch_mounted", "shelf_small_candles", "rubble_large", "chest", "sword_shield_broken",
      "barrel_large", "keg_decorated", "table_long_decorated_C", "sword_shield", "candle_thin_lit", "candle_lit", "bottle_A_labeled_brown", "table_small_decorated_A"] },
  furniture: { repo: "KayKit-Furniture-Bits-1.0", dir: "addons/kaykit_furniture_bits/Assets/gltf/", ext: ".gltf",
    names: ["cabinet_medium_decorated", "rug_rectangle_stripes_A", "pictureframe_large_A", "chair_A_wood", "lamp_table", "cabinet_small_decorated", "lamp_standing",
      "armchair_pillows", "table_low", "rug_oval_A", "shelf_B_large_decorated", "pictureframe_standing_A", "cactus_medium_A", "cactus_small_A",
      "chair_B_wood", "table_medium", "book_set", "book_single", "cabinet_medium"] },
  halloween: { repo: "KayKit-Halloween-Bits-1.0", dir: "addons/kaykit_halloween_bits/Assets/gltf/", ext: ".gltf",
    names: ["coffin_decorated", "gravestone", "skull_candle", "candle_melted", "shrine_candles", "plaque_candles", "ribcage", "post_lantern", "lantern_hanging", "lantern_standing"] },
  restaurant: { repo: "KayKit-Restaurant-Bits-1.0", dir: "addons/kaykit_restaurant_bits/Assets/gltf/", ext: ".gltf",
    names: ["jar_A_large", "jar_C_medium", "crate_lettuce", "pot_large", "kitchentable_A"] },
  medieval: { repo: "KayKit-Medieval-Hexagon-Pack-1.0", dir: "addons/kaykit_medieval_hexagon_pack/Assets/gltf/decoration/", ext: ".gltf",
    sub: { tree_single_A: "nature/", trees_A_small: "nature/", waterplant_A: "nature/" }, defSub: "props/",
    names: ["bucket_water", "tree_single_A", "trees_A_small", "waterplant_A", "sack", "crate_A_big", "bucket_empty", "weaponrack", "wheelbarrow", "ladder"] },
};

async function get(url, file) {
  if (existsSync(file)) return;
  const r = await fetch(url); if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  writeFileSync(file, Buffer.from(await r.arrayBuffer())); console.log("downloaded", file.split("/").slice(-2).join("/"));
}
const extOf = (P, n) => (P.extOf && P.extOf[n]) || P.ext;
async function fetchPack(id, P) {
  const dir = join(CACHE, id); mkdirSync(dir, { recursive: true });
  for (const n of P.names) {
    const ext = extOf(P, n), rel = P.dir + (P.sub ? (P.sub[n] || P.defSub) : ""), f = join(dir, n + ext);
    await get(RAW(P.repo) + rel + n + ext, f);
    if (ext === ".gltf") { const j = JSON.parse(readFileSync(f, "utf8"));
      for (const u of [...(j.buffers || []), ...(j.images || [])].map(b => b.uri).filter(u => u && !u.startsWith("data:"))) await get(RAW(P.repo) + rel + u, join(dir, u)); }
  }
}

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
mkdirSync(OUT, { recursive: true });
const outs = [];
for (const [id, P] of Object.entries(PACKS)) {
  await fetchPack(id, P);
  const doc = new (await import("@gltf-transform/core")).Document(), scene = doc.createScene("props");
  for (const n of P.names) {
    const src = await io.read(join(CACHE, id, n + extOf(P, n)));
    for (const a of src.getRoot().listAnimations()) a.dispose();
    const map = mergeDocuments(doc, src), holder = doc.createNode(n);
    for (const s of src.getRoot().listScenes()) { const ts = map.get(s); for (const c of ts.listChildren()) holder.addChild(c); ts.dispose(); }
    scene.addChild(holder);
  }
  doc.getRoot().setDefaultScene(scene);
  await doc.transform(unpartition(), textureCompress({ resize: [256, 256] }), weld(), dedup(), prune({ keepLeaves: true }), quantize());
  const got = scene.listChildren().map(c => c.getName());
  const miss = P.names.filter(n => !got.includes(n)); if (miss.length) throw new Error(id + " missing " + miss);
  const f = join(OUT, id + ".glb"); await io.write(f, doc); outs.push(f);
  console.log(id, P.names.length, "props,", doc.getRoot().listTextures().length, "texture(s)");
}
await packFiles(outs);
writeFileSync(join(OUT, "LICENSE-KayKit.txt"),
  "KayKit : Dungeon Remastered, Furniture Bits, Halloween Bits, Restaurant Bits, Medieval Hexagon Pack (1.0)\nCreated/distributed by Kay Lousberg (www.kaylousberg.com)\n" +
  "License: Creative Commons Zero, CC0 1.0 Universal — http://creativecommons.org/publicdomain/zero/1.0/\n" +
  "Sources: " + Object.values(PACKS).map(P => "https://github.com/KayKit-Game-Assets/" + P.repo).join(" ") + "\n" +
  "Modified for this game: selected props merged into one file per pack, textures resized to 256x256, meshopt-compressed.\n");
console.log("done", OUT);
