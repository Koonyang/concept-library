/* KayKit Character Pack: Adventurers 1.0 (CC0, Kay Lousberg) → 게임용으로 줄인 캐릭터 파일
   실행: npm run assets:characters
   - 원본 5개를 tools/assets/.cache/ 에 받는다(있으면 건너뜀, git 무시)
   - anims.glb: Knight 에서 ANIMS 클립만 남기고 메시를 지운 파일(모든 캐릭터가 같은 뼈대 Rig_Medium 이라 그대로 붙는다)
   - <Name>.glb: 애니메이션 전부 제거, 텍스처 256px(적 모델과 같음), prune·dedup
   결과: assets/models/characters/ */
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { prune, dedup, quantize, resample, weld, textureCompress } from "@gltf-transform/functions";
import { mkdirSync, existsSync, writeFileSync, readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { packFiles } from "./pack.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const CACHE = join(ROOT, "tools/assets/.cache"), OUT = join(ROOT, "assets/models/characters");
const SRC = "https://raw.githubusercontent.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0/main/addons/kaykit_character_pack_adventures/Characters/gltf/";
export const CHARS = ["Knight", "Barbarian", "Mage", "Rogue", "Rogue_Hooded"];
export const ANIMS = ["Idle","Running_A","1H_Melee_Attack_Slice_Diagonal","1H_Melee_Attack_Stab","2H_Melee_Attack_Chop","Spellcast_Shoot","Block","Block_Hit","Dodge_Backward","1H_Melee_Attack_Slice_Horizontal","1H_Melee_Attack_Chop","Blocking","Dodge_Left","Dodge_Right","Hit_A","Hit_B","Death_A","Cheer","Sit_Chair_Down","Sit_Chair_Idle","Sit_Chair_StandUp","Sit_Floor_Down","Sit_Floor_Idle","Sit_Floor_StandUp","Walking_A","Interact","PickUp","Use_Item","Spellcast_Long","2H_Melee_Attack_Slice","2H_Melee_Attack_Stab","Dualwield_Melee_Attack_Chop","Dualwield_Melee_Attack_Slice","Dualwield_Melee_Attack_Stab","Unarmed_Melee_Attack_Kick","Unarmed_Melee_Attack_Punch_A","Block_Attack","Throw","Spellcast_Raise","Dodge_Forward"];   /* 끝 11개 = 사서 전투 동작 다양화(2026-12-23) */   /* 2026-12-10: 뒤 11개 = 중앙 홀 일상(앉기·걷기·책장 만지기 등) */
mkdirSync(CACHE, { recursive: true }); mkdirSync(OUT, { recursive: true });

for (const c of CHARS) {
  const f = join(CACHE, c + ".glb");
  if (existsSync(f)) continue;
  const r = await fetch(SRC + c + ".glb");
  if (!r.ok) throw new Error(`${c}: HTTP ${r.status}`);
  writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  console.log("downloaded", c);
}
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
/* 애니메이션을 지울 때 채널·샘플러·키프레임 accessor 까지 함께 지운다(안 그러면 prune 뒤에도 남음) */
function dropAnim(a){ for (const s of a.listSamplers()) s.dispose(); for (const c of a.listChannels()) c.dispose(); a.dispose(); }

/* 애니메이션 파일 */
{
  const doc = await io.read(join(CACHE, "Knight.glb"));
  const root = doc.getRoot();
  for (const a of root.listAnimations()) if (!ANIMS.includes(a.getName())) dropAnim(a);
  for (const n of root.listNodes()) if (n.getMesh()) n.setMesh(null);
  for (const s of root.listSkins()) for (const n of root.listNodes()) if (n.getSkin() === s) n.setSkin(null);
  await doc.transform(resample(), prune(), dedup(), quantize());
  const got = root.listAnimations().map(a => a.getName());
  if (got.length !== ANIMS.length) throw new Error("anims missing: " + ANIMS.filter(x => !got.includes(x)));
  await io.write(join(OUT, "anims.glb"), doc);
}
/* 캐릭터 파일 */
for (const c of CHARS) {
  const doc = await io.read(join(CACHE, c + ".glb"));
  for (const a of doc.getRoot().listAnimations()) dropAnim(a);
  /* 텍스처 1024→256(2026-12-04): 128px 칸마다 세로 그라데이션인 색 견본이라 256 이어도 모양이 같다.
     PNG 파일은 몇 KB 커지지만 GPU 메모리가 장당 약 5.6MB → 0.35MB(사서·사람 적 5종이 시작 때 다 올라간다) */
  await doc.transform(textureCompress({ resize: [256, 256] }), weld(), prune(), dedup(), quantize());
  await io.write(join(OUT, c + ".glb"), doc);
}
await packFiles([...CHARS, "anims"].map(c => join(OUT, c + ".glb")));   /* meshopt 압축(브라우저 decoder 는 vendor 에) */
writeFileSync(join(ROOT, "assets/models/LICENSE-KayKit.txt"),
  "KayKit : Adventurers Character Pack (1.0)\nCreated/distributed by Kay Lousberg (www.kaylousberg.com)\nLicense: Creative Commons Zero, CC0 1.0 Universal — http://creativecommons.org/publicdomain/zero/1.0/\nSource: https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0\nModified for this game: animations stripped/split into anims.glb, textures resized to 256x256.\n");
console.log("done", OUT);
