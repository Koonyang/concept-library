/* 3D 에셋: vendor three.js·KayKit 캐릭터 5종(애니메이션 없음, 256 텍스처)·anims.glb(정해진 클립만) 크기와 로드 */
import { chromium } from "playwright-core";
import { LIB_ROOT, launchBrowser } from "./lib/browser.mjs";
import { createServer } from "http";
import { readFileSync, existsSync } from "fs";
import { extname, join, normalize } from "path";
const ROOT=LIB_ROOT;
const MIME={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".woff2":"font/woff2",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".webp":"image/webp",".mp3":"audio/mpeg"};
const server=createServer((q,r)=>{const u=decodeURIComponent((q.url||"/").split("?")[0]);const a=normalize(join(ROOT,u==="/"?"/index.html":u));if(!a.startsWith(ROOT)||!existsSync(a)){r.writeHead(404);return r.end();}r.writeHead(200,{"content-type":MIME[extname(a)]||"application/octet-stream"});r.end(readFileSync(a));});
await new Promise(r=>server.listen(0,"127.0.0.1",r)); const BASE="http://127.0.0.1:"+server.address().port+"/";
const b=await launchBrowser(chromium,{args:["--no-sandbox"]});
let fails=0; const ok=(c,n,o)=>{if(!c)fails++;console.log(c?"PASS":"FAIL",n,o===undefined?"":JSON.stringify(o).slice(0,700));};
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage(); const errs=[]; p.on("pageerror",e=>errs.push(e.message)); p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
import { statSync, readdirSync } from "fs";
const DIR=join(ROOT,"assets/models/characters"), CHARS=["Knight","Barbarian","Mage","Rogue","Rogue_Hooded"];
const ANIMS=["Idle","Running_A","1H_Melee_Attack_Slice_Diagonal","1H_Melee_Attack_Stab","2H_Melee_Attack_Chop","Spellcast_Shoot","Block","Block_Hit","Dodge_Backward","1H_Melee_Attack_Slice_Horizontal","1H_Melee_Attack_Chop","Blocking","Dodge_Left","Dodge_Right","Hit_A","Hit_B","Death_A","Cheer","Sit_Chair_Down","Sit_Chair_Idle","Sit_Chair_StandUp","Sit_Floor_Down","Sit_Floor_Idle","Sit_Floor_StandUp","Walking_A","Interact","PickUp","Use_Item","Spellcast_Long","2H_Melee_Attack_Slice","2H_Melee_Attack_Stab","Dualwield_Melee_Attack_Chop","Dualwield_Melee_Attack_Slice","Dualwield_Melee_Attack_Stab","Unarmed_Melee_Attack_Kick","Unarmed_Melee_Attack_Punch_A","Block_Attack","Throw","Spellcast_Raise","Dodge_Forward"];   /* 끝 11개 = 사서 전투 동작 다양화(2026-12-23) */   /* 뒤 11개 = 중앙 홀 일상(2026-12-10) */
const files=[...CHARS.map(c=>c+".glb"),"anims.glb"].map(f=>join(DIR,f));
const exist=files.map(f=>existsSync(f));
ok(exist.every(Boolean),"파일 6개 있음",exist);
if(exist.every(Boolean)){
  const glbJson=f=>{ const b=readFileSync(f); const l=b.readUInt32LE(12); return JSON.parse(b.subarray(20,20+l).toString()); };
  const sizes=Object.fromEntries(files.map(f=>[f.split("/").pop(),statSync(f).size]));
  ok(CHARS.every(c=>sizes[c+".glb"]<=450*1024),"캐릭터 파일 각 ≤ 450KB",sizes);
  ok(Object.values(sizes).reduce((a,b)=>a+b,0)<=3*1024*1024,"합계 ≤ 3MB",sizes);
  const ca=CHARS.map(c=>(glbJson(join(DIR,c+".glb")).animations||[]).length);
  ok(ca.every(n=>n===0),"캐릭터 파일에 애니메이션 없음",ca);
  const an=(glbJson(join(DIR,"anims.glb")).animations||[]).map(a=>a.name).sort();
  ok(JSON.stringify(an)===JSON.stringify(ANIMS.slice().sort()),"anims.glb 클립 = ANIMS",an);
}

/* 몬스터(적 모델 다양화): Quaternius 59 + KayKit 해골 4, 동작은 표준 이름으로 */
{
  const MD=join(ROOT,"assets/models/monsters"), Q=("slime_drop slime_green slime_horned slime_pink slime_spiky blob_alien blob_bird blob_ninja blob_orc blob_wizard blob_yeti jelly_flyer alien_big demon demon_blue imp goblin orc_brute ninja_brute yeti ghost ghost_skull skull_hopper mushroom_imp mushroom_king monarch fluffy_flyer pebble_flyer bat bee armored_bee crab frog dragon dragon_whelp wyvern skeleton skeleton_crew skeleton_grunt zombie zombie_grunt mech mech_heavy robot_flyer robot_large robot_walker robot_gunner cat deer fox husky pug shiba stag wolf raptor trex triceratops dino").split(" ");
  const MADE=[...readFileSync(join(ROOT,"tools/assets/build-made.mjs"),"utf8").match(/MADE = \{([\s\S]*?)\n\};/)[1].matchAll(/(\w+): \[/g)].map(m=>m[1]); /* 자작(tools/assets/blender/monster-*.py) */
  /* Cheer: 2026-12-18 적 환호는 안 만들지만, 그 전에 만든 파일엔 남아 있어 허용(다시 쓰면 meshopt 가 더 커져 그대로 둠) */
  const SK=["Skeleton_Minion","Skeleton_Warrior","Skeleton_Mage","Skeleton_Rogue"], STD=["Idle","Run","Attack","Attack2","Hit","Death","Block","Dodge","Cheer"], NEED=["Idle"];
  const have=existsSync(MD)?readdirSync(MD).filter(f=>f.endsWith(".glb")).map(f=>f.slice(0,-4)).sort():[];
  ok(Q.length===59&&JSON.stringify(have)===JSON.stringify([...Q,...SK,...MADE].sort()),"monsters/ = 받아 온 것 + 해골 + 자작 표(build-made.mjs MADE), wolf_cartoon 없음",{n:have.length,missing:[...Q,...SK,...MADE].filter(x=>!have.includes(x))});
  if(have.length){
    const J=f=>{ const b=readFileSync(f); const l=b.readUInt32LE(12); return {j:JSON.parse(b.subarray(20,20+l).toString()),b}; };
    const bad=[], big=[], tex=[], mo=[];
    for(const n of have){ const f=join(MD,n+".glb"), {j,b:buf}=J(f), an=(j.animations||[]).map(a=>a.name);
      if(statSync(f).size>300*1024) big.push([n,statSync(f).size]);
      if(!(j.extensionsRequired||[]).some(e=>/meshopt/i.test(e))) mo.push(n);
      if(SK.includes(n)){ if(an.length) bad.push([n,an]); }
      else if(!NEED.every(x=>an.includes(x))||an.some(x=>!STD.includes(x))) bad.push([n,an]);
      const binStart=20+buf.readUInt32LE(12)+8;
      for(const im of j.images||[]){ if(im.bufferView==null) continue; const bv=j.bufferViews[im.bufferView], o=binStart+(bv.byteOffset||0);
        if(buf.readUInt32BE(o)===0x89504e47){ const w=buf.readUInt32BE(o+16),h=buf.readUInt32BE(o+20); if(w>256||h>256) tex.push([n,w,h]); } }
    }
    ok(!bad.length,"몬스터 동작: 필수 Idle, 표준 이름만(해골은 동작 없음)",bad);
    ok(!big.length,"몬스터 파일 각 ≤ 300KB",big);
    ok(!tex.length,"몬스터 텍스처 ≤ 256px",tex);
    ok(!mo.length,"몬스터 전부 meshopt 압축(tools/assets/pack.mjs)",mo);
  }
}
await p.goto(BASE);
await p.setContent(`<script type="importmap">{"imports":{"three":"./vendor/three/three.module.min.js","three/addons/":"./vendor/three/addons/"}}</script>
<script type="module">
import * as THREE from "three"; import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"; import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js"; import * as SU from "three/addons/utils/SkeletonUtils.js";
const L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), names=${JSON.stringify([...CHARS,"anims"])};
try{
  const g=await Promise.all(names.map(n=>L.loadAsync("assets/models/characters/"+n+".glb")));
  const knight=SU.clone(g[0].scene), clips=g[5].animations, mixer=new THREE.AnimationMixer(knight);
  let bone=null; knight.traverse(o=>{ if(!bone&&o.isBone&&/arm|upper/i.test(o.name)) bone=o; }); if(!bone) knight.traverse(o=>{ if(!bone&&o.isBone) bone=o; });
  const q0=bone.quaternion.clone(); mixer.clipAction(THREE.AnimationClip.findByName(clips,"Idle")).play(); mixer.update(0.5);
  window.__r={loaded:g.length, moved:!bone.quaternion.equals(q0), bone:bone.name};
}catch(e){ window.__r={err:String(e)}; }
</script>`);
const r=await p.waitForFunction(()=>window.__r,null,{timeout:20000}).then(h=>h.jsonValue()).catch(e=>({err:String(e)}));
ok(r.loaded===6,"브라우저에서 6개 로드",r);
ok(r.moved===true,"Knight 에 anims.glb Idle 이 붙어 뼈가 움직임",r);
ok(errs.length===0,"오류 없음",errs);
/* 효과음(2026-12-25): sfx.js 가 부르는 파일 = 폴더의 파일 = 프롬프트, 희귀 책장 두 장의 소리도 sfx 에 있음 */
{ const src=readFileSync(join(ROOT,"js/ui/sfx.js"),"utf8"), rigs=JSON.parse(src.match(/const RIGS = (.*);/)[1]).map(r=>"rig-"+r[0]), used=[...new Set([...src.match(/const FILES = \{[\s\S]*?\};/)[0].matchAll(/"([\w-]+)"/g)].map(m=>m[1])),...rigs].sort();
  const have=readdirSync(join(ROOT,"assets/audio/sfx")).map(f=>f.replace(".mp3","")).sort(), made=Object.keys(JSON.parse(readFileSync(join(ROOT,"tools/sfx/prompts.json"),"utf8"))).filter(k=>k[0]!=="_").sort();
  ok(used.join()===have.join()&&have.join()===made.join(),"효과음: 쓰는 이름 = 파일 = 프롬프트",{used:used.length,have:have.length,made:made.length});
  { const pc=[...readFileSync(join(ROOT,"js/stage/party-act.js"),"utf8").matchAll(/\[\d+, "(party-[\w-]+)"\]/g)].map(m=>m[1]).sort(), pf=have.filter(n=>n.startsWith("party-")); ok(pc.length===10&&pc.join()===pf.join(),"효과음: 동료를 돕는 책장의 순간마다 전용 소리 하나",{pc,pf}); }
  { const dc=[...new Set([...readFileSync(join(ROOT,"js/stage/die-roll.js"),"utf8").matchAll(/"(die-(?:roll|drop|boom|sum))"/g)].map(m=>m[1]))].sort(), df=have.filter(n=>n.startsWith("die-")); ok(dc.filter(n=>df.includes(n)).length===4&&df.length===4,"효과음: 다시 굴리는 주사위의 순간마다 전용 소리 하나",{dc,df}); }
  { const gc=[...readFileSync(join(ROOT,"js/stage/stage-place.js"),"utf8").matchAll(/cue\("(garden-[\w-]+)"\)/g)].map(m=>m[1]).sort(), gf=have.filter(n=>n.startsWith("garden-")); ok(gc.length===2&&gc.join()===gf.join(),"효과음: 정원이 닫히는 순간마다 전용 소리 하나",{gc,gf}); }
  const cue=[...readFileSync(join(ROOT,"js/stage/page-rigs.js"),"utf8").matchAll(/sound\("([\w-]+)"/g)].map(m=>m[1]);
  ok(cue.length>30&&cue.every(n=>rigs.includes(n)||n==="slab"||n==="gather")&&rigs.every(n=>cue.includes(n)),"효과음: 희귀 책장 연출의 소리는 모두 파일이 있고 전용",cue.filter(n=>!rigs.includes(n)));
  ok(/\n  slab\(/.test(src)&&/\n  gather\(/.test(src)&&/\n  fall\(/.test(src)&&!/sfx\.book\(/.test(["screens","motion","library","battle-open","battle-imprint","app"].map(f=>readFileSync(join(ROOT,"js/ui",f+".js"),"utf8")).join("")),"효과음: 책 펼치는 소리 돌려쓰기 없음"); }
console.log("fails",fails); await b.close(); server.close(); process.exit(fails?1:0);
