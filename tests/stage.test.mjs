/* 3D 무대(js/stage): 분위기·소품 setFloor, 그려짐, 모르는 소품, WebGL 없음, 책 소각, 오답 연출 */
import { chromium } from "playwright-core";
import { LIB_ROOT, launchBrowser } from "./lib/browser.mjs";
import { createServer } from "http";
import { readFileSync, existsSync } from "fs";
import { extname, join, normalize } from "path";
const ROOT=LIB_ROOT;
const MIME={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".woff2":"font/woff2",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".webp":"image/webp",".mp3":"audio/mpeg"};
const server=createServer((q,r)=>{const u=decodeURIComponent((q.url||"/").split("?")[0]);const a=normalize(join(ROOT,u==="/"?"/index.html":u));if(!a.startsWith(ROOT)||!existsSync(a)){r.writeHead(404);return r.end();}r.writeHead(200,{"content-type":MIME[extname(a)]||"application/octet-stream"});r.end(readFileSync(a));});
await new Promise(r=>server.listen(0,"127.0.0.1",r)); const BASE="http://127.0.0.1:"+server.address().port+"/";
const b=await launchBrowser(chromium,{args:["--no-sandbox","--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"]});
let fails=0; const ok=(c,n,o)=>{if(!c)fails++;console.log(c?"PASS":"FAIL",n,o===undefined?"":JSON.stringify(o).slice(0,700));};
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage(); const errs=[]; p.on("pageerror",e=>errs.push(e.message)); p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
const goStage=async(q="")=>{ await p.goto(BASE+"tests/stage.html"+q); await p.waitForFunction(()=>window.__stageMod,null,{timeout:15000}); };
/* ---------- Task 3: 무대·분위기·소품 ---------- */
await goStage();
/* 시간 재는 검사(연출이 몇 초 안에 끝나는가)는 그래픽 카드 없이 CPU 로 그리는 렌더러(SwiftShader 등)에서 기준을 2.5배로(2026-12-04 큐 양 A안):
   무대 세트에 질감·반사를 넣어 이 렌더러에선 장면 하나가 0.3초쯤 걸려, 연출 논리와 상관없이 시간만 늘어난다. 실제 폰(GPU)은 이 기준 그대로 */
const SW=await p.evaluate(()=>{ const g=document.createElement("canvas").getContext("webgl2")||document.createElement("canvas").getContext("webgl"); if(!g) return true; const e=g.getExtension("WEBGL_debug_renderer_info"); return /swiftshader|llvmpipe|software/i.test(e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)); });
const SLOW=SW?2.5:1; console.log("렌더러:",SW?"소프트웨어 — 시간 기준 ×2.5":"GPU");
const t3=await p.evaluate(async()=>{ const S=await __stageMod.createStage(document.getElementById("stage")); window.__S=S;
  S.setFloor(Game.data.floorStage("crime")); const a={ok:S.ok,kind:S.debug.kind,props:S.debug.props.slice()};
  { const t0=performance.now(); while(!S.debug.frames&&performance.now()-t0<4000) await new Promise(r=>setTimeout(r,50)); }   /* 느린 소프트웨어 GL 에선 층 셰이더 준비(warmFx)가 오래 걸려 첫 프레임이 늦다 */
  S.renderer.render(S.scene,S.camera); /* 그린 직후 같은 작업 안에서 읽어야 버퍼가 비어 있지 않다 */
  const c=document.getElementById("stage"), g=document.createElement("canvas"); g.width=c.width; g.height=c.height; const x=g.getContext("2d"); x.drawImage(c,0,0);
  const d=x.getImageData(0,0,g.width,g.height).data; let distinct=new Set(); for(let i=0;i<d.length;i+=4*97) distinct.add(d[i]<<16|d[i+1]<<8|d[i+2]);
  a.colors=distinct.size; a.frames=S.debug.frames;
  S.setFloor({mood:"moon",accent:"#7fc8e8",props:["없는소품","globe"]}); a.kind2=S.debug.kind; a.props2=S.debug.props.slice();
  return a; });
ok(t3.ok&&t3.kind==="archive"&&JSON.stringify(t3.props)==='["scales","candles"]',"crime 층: 등불 문서고·저울·촛대",t3);
ok(t3.colors>20&&t3.frames>0,"캔버스에 무언가 그려짐",t3);
ok(t3.kind2==="clock"&&JSON.stringify(t3.props2)==='["globe"]',"모르는 소품은 건너뜀, 옛 mood:moon → 시계 기록실",t3);
await goStage("?nogl");
const ng=await p.evaluate(async()=>{ const S=await __stageMod.createStage(document.getElementById("stage")); const t=performance.now(); await S.play({}); S.setFloor(Game.data.floorStage("crime")); return {ok:S.ok,ms:performance.now()-t}; });
ok(ng.ok===false&&ng.ms<50,"WebGL 없으면 ok=false, play 즉시 끝",ng);
/* ---------- Task 4: 캐릭터 배치·동작 ---------- */
const setup3v3=`(async()=>{ const G=__studyGame, s=G.save;
  s.pageCounts=Object.assign(s.pageCounts||{},Object.fromEntries(__studyGame.data.COMBAT_PAGES.filter(x=>!x.starter&&!x.exclusiveKey&&x.rarity==="R").slice(0,4).map(x=>[x.id,2])));   /* 장서복 10벌 = 책장도 더 가짐(사서 셋 덱 6장 이상) */ s.unlockedKeyIds=["novice","reading-room","midnight","archivist","classical-robe","panopticon-coat","truth-robe","pad8","pad9","pad10"]; G.libs.sync(s);
  G.libs.equipKey(s,"lib2","archivist"); G.libs.equipKey(s,"lib3","classical-robe"); window.__party=G.libs.setParty(s,["kyu","lib2","lib3"]); Game.battle.leave(); Game.battle.begin("beccaria");
  const S=await __stageMod.createStage(document.getElementById("stage")); window.__S=S; S.setFloor(Game.data.floorStage("crime"));
  await S.setUnits(Game.battle.state.units, Game.data.GUEST_BY.beccaria); await new Promise(r=>setTimeout(r,300));
  const U=Game.battle.state.units, c=document.getElementById("stage").getBoundingClientRect();
  return { n:U.length, allies:U.filter(u=>u.side==="ally").map(u=>S.figure(u.id).obj.position.x), enemies:U.filter(u=>u.side==="enemy").map(u=>({x:S.figure(u.id).obj.position.x,s:S.figure(u.id).obj.scale.x,leader:u.leader})),
    pts:U.map(u=>S.unitPoint(u.id)), w:c.width, h:c.height, cur:U.map(u=>S.figure(u.id).current), placeholder:U.map(u=>S.figure(u.id).placeholder) }; })()`;
for(const [w,h] of [[844,390],[390,844]]){
  await p.setViewportSize({width:w,height:h}); await goStage();
  const r=await p.evaluate(setup3v3);
  ok(r.n===6&&r.allies.every(x=>x<0)&&r.enemies.every(e=>e.x>0),`${w}×${h}: 3:3, 사서 왼쪽 적 오른쪽`,r);
  const ld=r.enemies.filter(e=>e.leader), fo=r.enemies.filter(e=>!e.leader);
  ok(ld.length&&fo.length&&Math.min(...ld.map(e=>e.s))>Math.max(...fo.map(e=>e.s)),`${w}×${h}: 우두머리가 더 큼`,r.enemies);
  ok(r.pts.every(q=>q&&q.x>=0&&q.x<=r.w&&q.y>=0&&q.y<=r.h),`${w}×${h}: 모든 유닛 머리 위 좌표가 화면 안`,r.pts);
  ok(r.cur.every(c=>c==="Idle")&&r.placeholder.every(x=>x===false),`${w}×${h}: 모두 Idle, 진짜 모델`,{cur:r.cur,ph:r.placeholder});
  /* 편 고리: 사서 청록(#8fd3c8 계열), 적 붉은색(#e88a7e 계열), 우두머리 고리는 더 크고 진함 */
  const rg=await p.evaluate(()=>Game.battle.state.units.map(u=>({side:u.side,leader:!!u.leader,...((__S.ring&&__S.ring(u.id))||{})})));
  const hue=c=>{const n=parseInt(c.slice(1),16),R=n>>16,G=n>>8&255,B=n&255;return {R,G,B};};
  ok(rg.every(q=>q.color&&q.visible)&&rg.filter(q=>q.side==="ally").every(q=>{const c=hue(q.color);return c.G>c.R+40&&c.B>c.R+40;})
    &&rg.filter(q=>q.side==="enemy").every(q=>{const c=hue(q.color);return c.R>c.G+60&&c.R>c.B+60;}),`${w}×${h}: 유닛마다 편 색 고리`,rg);
  const rl=rg.filter(q=>q.side==="enemy"&&q.leader), rf=rg.filter(q=>q.side==="enemy"&&!q.leader);
  ok(rl.length&&rf.length&&Math.min(...rl.map(q=>q.radius))>Math.max(...rf.map(q=>q.radius))&&Math.min(...rl.map(q=>q.opacity))>Math.max(...rf.map(q=>q.opacity)),`${w}×${h}: 우두머리 고리가 더 크고 진함`,rg);
  if(h>w){ const xs=r.pts.map(q=>q.x), ys=r.pts.map(q=>q.y);
    /* 머리 위 좌표 기준: 폭 75% 이상(몸까지 치면 80% 이상), 머리는 위쪽 20%~50%(발은 60% 위) — 아래 40%는 문제·손패 자리 */
    ok((Math.max(...xs)-Math.min(...xs))>=0.75*r.w&&ys.every(y=>y>=0.2*r.h&&y<=0.5*r.h),`${w}×${h}: 세로 화면 — 유닛이 폭 75% 이상, 머리가 위쪽 20%~50%`,{xspan:(Math.max(...xs)-Math.min(...xs))/r.w,ys:ys.map(y=>+(y/r.h).toFixed(3))}); }
  await p.screenshot({path:join(ROOT,`shots/stage-units-${w}.png`)});
}
await p.setViewportSize({width:844,height:390});
await p.route(/\.glb$/, r=>r.fulfill({status:404,body:""}));
const before=errs.length; await goStage();
const nf=await p.evaluate(setup3v3);
ok(nf.n===6&&nf.placeholder.every(x=>x===true)&&nf.cur.every(c=>c==="Idle"),"모델 로드 실패 → 자리표시 캐릭터로 계속",nf);
errs.splice(before); await p.unroute(/\.glb$/);
/* ---------- Task 5: 교환 연출 ---------- */
await goStage();
const t5=await p.evaluate(async()=>{
  const mk=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  Math.random=mk(9); const o={};
  Game.battle.leave(); Game.battle.begin("pomodoro",{rng:mk(21)});
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("memory"));
  await S.setUnits(Game.battle.state.units, Game.data.GUEST_BY.pomodoro);
  const scene=()=>{ Game.battle.answer(true); const B=Game.battle.state, en=B.units.filter(u=>u.side==="enemy"&&u.hp>0);
    for(const u of B.units.filter(u=>u.side==="ally")) u.dice.forEach((d,i)=>{ const c=Game.battle.hand(u.id).find(c=>Game.battle.usable(u.id,c).usable); if(c) Game.battle.assign(u.id,i,c,{unit:en[0].id,die:0}); });
    const R=Game.battle.stepBegin(), evs=[]; let ev; while((ev=Game.battle.stepNext(R))) evs.push(ev); Game.battle.stepEnd(R); return evs; };
  const evs=scene().filter(e=>e.kind!=="skip");
  const e0=evs[0]; let hits=0, t=performance.now(); const order=[];
  S.debug.slow={n:0,minScale:1};
  await S.play(e0,{onHit:i=>{hits++;order.push("h"+i);},onStep:i=>order.push("s"+i)}); o.ms=performance.now()-t; o.hits=hits; o.dmgSteps=e0.steps.filter(s=>s.dmg).length;
  o.nSteps=e0.steps.length; o.steps=order.filter(x=>x[0]==="s").map(x=>+x.slice(1)); o.order=order; o.slow={...S.debug.slow};
  S.debug.slow={n:0,minScale:1};
  t=performance.now(); await S.play(evs[1]||e0,{fast:true}); o.fastMs=performance.now()-t; o.fastSlow=S.debug.slow.n;
  t=performance.now(); const pr=S.play(e0); setTimeout(()=>S.finishNow(),100); await pr; o.skipMs=performance.now()-t;
  /* 적 하나를 체력 1로 → 쓰러짐·책 낙하, 이어지는 skip 교환엔 책이 더 안 떨어짐 */
  const X=__studyGame.battleApi.internals(), en=Game.battle.state.units.filter(u=>u.side==="enemy"&&u.hp>0);
  for(const e of en){ X[e.id].cu.hp=1; e.hp=1; }
  const evs2=scene(); o.kinds=evs2.map(e=>e.kind); o.dead=evs2.flatMap(e=>(e.result&&e.result.dead)||[]);
  const b0=S.debug.bookDrops; for(const e of evs2) await S.play(e,{fast:true,final:Game.battle.outcome==="win"&&e===evs2.filter(x=>x.kind!=="skip").at(-1)});
  o.books=S.debug.bookDrops-b0; o.deadEnemies=o.dead.filter(id=>id[0]==="e").length;
  o.deadRings=o.dead.map(id=>S.ring&&S.ring(id)&&S.ring(id).visible);
  /* 등급 연출 + 전용 연출 */
  const ssr={...e0,a:{...e0.a,card:"apex"}}; await S.play(ssr,{fast:true}); o.tier=S.debug.lastTier;
  let called=0; __stageMod.registerFx("apex",async ctx=>{ called++; await ctx.wait(50); }); await S.play(ssr); o.called=called;
  await S.play({kind:"skip"}); o.ok=true; return o; });
ok(t5.ms<=1600*1.2*SLOW&&t5.hits===t5.dmgSteps,"일반 교환: 1.6초 안, 맞는 단계마다 onHit",t5);
ok(t5.steps.length===t5.nSteps&&t5.steps.every((v,i)=>v===i)&&t5.order.every((x,k)=>x[0]!=="h"||t5.order.indexOf("s"+x.slice(1))<k),"일반 교환: 단계마다 onStep(onHit보다 먼저)",t5.order);
ok(t5.slow.n===t5.nSteps&&t5.slow.minScale===0.25,"맞는 순간 슬로우 0.25",t5.slow);
ok(t5.fastSlow===0,"빨리 감기면 슬로우 없음",t5.fastSlow);
ok(t5.fastMs<=700*SLOW,"빨리 감기: 0.7초 안(목표 0.35초, 동시 실행 부하 여유)",t5);
ok(t5.skipMs<=450*SLOW,"finishNow: 100ms 뒤 부르면 곧 끝남(0.45초 안)",t5);
ok(t5.deadEnemies>=1&&t5.books===t5.deadEnemies,"쓰러진 적마다 책 한 권(skip 교환에선 더 안 떨어짐)",t5);
ok(t5.deadRings.length>0&&t5.deadRings.every(v=>v===false),"쓰러진 유닛은 발밑 고리도 사라짐",t5.deadRings);
ok(t5.tier==="SSR","SSR 책장 → SSR 연출",t5);
ok(t5.called===1,"registerFx 로 등록한 전용 연출이 한 번 불림",t5);
/* ---------- 최종 검토 수정: 상태 맞추기·반복 누수 ---------- */
await goStage();
const fix=await p.evaluate(async()=>{ const o={};
  Game.battle.leave(); Game.battle.begin("beccaria");
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime"));
  const g=Game.data.GUEST_BY.beccaria; await S.setUnits(Game.battle.state.units,g);
  /* 연출 없이 죽은 적을 무대에 맞춤 */
  const e=Game.battle.state.units.find(u=>u.side==="enemy"); const b0=S.debug.bookDrops; e.hp=0;
  S.syncUnits(Game.battle.state.units); await new Promise(r=>setTimeout(r,50));
  o.hidden=S.figure(e.id).obj.visible===false; o.books=S.debug.bookDrops-b0; S.syncUnits(Game.battle.state.units); o.books2=S.debug.bookDrops-b0;
  /* setUnits 반복: 자원·ticker 가 늘지 않음 */
  const count=()=>({g:S.renderer.info.memory.geometries,t:S.renderer.info.memory.textures,k:S.tickers.size});
  const run=async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); await S.setUnits(Game.battle.state.units,g); for(const u of Game.battle.state.units) S.setStaggered(u.id,true); await new Promise(r=>setTimeout(r,120)); };
  await run(); await run(); o.a=count(); for(let i=0;i<4;i++) await run(); o.b=count();
  Game.battle.leave(); return o; });
ok(fix.hidden&&fix.books===1&&fix.books2===1,"syncUnits: 연출 없이 죽은 적도 숨기고 책은 한 번만",fix);
ok(fix.b.k<=fix.a.k&&fix.b.g<=fix.a.g+2&&fix.b.t<=fix.a.t+2,"setUnits 반복해도 ticker·지오메트리·텍스처가 늘지 않음",fix);
/* ---------- 휴대폰이 3D 메모리를 회수했다가 돌려줌(컨텍스트 손실·복구) ---------- */
await goStage();
const cl=await p.evaluate(async()=>{ const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime"));
  Game.battle.leave(); Game.battle.begin("pomodoro"); await S.setUnits(Game.battle.state.units,Game.data.GUEST_BY.pomodoro);
  const gl=S.renderer.getContext(), ext=gl.getExtension("WEBGL_lose_context"); if(!ext) return {skip:true};
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  ext.loseContext(); await wait(300); const f1=S.debug.frames; await wait(300); const lostFrames=S.debug.frames-f1, lostFlag=S.debug.contextLost;
  ext.restoreContext(); await wait(600); const f2=S.debug.frames; await wait(300);
  S.renderer.render(S.scene,S.camera); const c=document.getElementById("stage"), g=document.createElement("canvas"); g.width=c.width; g.height=c.height; const x=g.getContext("2d"); x.drawImage(c,0,0);
  const d=x.getImageData(0,0,g.width,g.height).data; const set=new Set(); for(let i=0;i<d.length;i+=4*97) set.add(d[i]<<16|d[i+1]<<8|d[i+2]);
  return {lostFlag,lostFrames,resumed:S.debug.frames-f2,colors:set.size,after:S.debug.contextLost}; });
ok(cl.skip||(cl.lostFlag===true&&cl.lostFrames===0),"컨텍스트 손실 중엔 그리기 멈춤",cl);
ok(cl.skip||(cl.after===false&&cl.resumed>0&&cl.colors>20),"복구되면 다시 그려짐(검은 화면 아님)",cl);
/* ---------- 복장(장서복 look) → 자작 꼬마 사서(2026-12-03): 옷(top)·모자·망토(show)·손 물건(hand)·색·소품 ---------- */
const LOOK_RED=`{cloth:"#ff0000",top:"Mage",hand:"wand",show:["Mage_Hat"],props:[{name:"orb",bone:"hand.l"}]}`;
const kyuFig=`(S=>{ const u=Game.battle.state.units.find(u=>u.side==="ally"&&u.libId==="kyu"); return u&&S.figure(u.id); })`;
const probe=`(F=>{ if(!F) return null; const o=F.obj, n=k=>o.getObjectByName(k), rig=n("Rig"), hl=n("handslot.l")||n("handslotl");
  const props=[]; o.traverse(x=>{ if(/^prop:/.test(x.name)) props.push(x.name+"@"+(x.parent&&x.parent.name)); });
  const vis=rig?rig.children.filter(c=>!c.isBone&&c.visible&&!/:outline$/.test(c.name)).map(c=>c.name).sort():[];
  let toon=false, outline=0, cloth=null; o.traverse(x=>{ if(x.isMesh&&x.visible&&[].concat(x.material).some(m=>m&&m.isMeshToonMaterial)) toon=true; if(/:outline$/.test(x.name)) outline++; });
  const out=vis.find(v=>/^Outfit_/.test(v)); if(out){ const g=n(out); g.traverse(x=>{ if(!cloth&&x.isMesh) cloth=[].concat(x.material).map(m=>"#"+m.color.getHexString()); }); }
  return { chibi:!!F.chibi, vis, hand:F.parts&&F.parts.hand?(F.parts.hand.name||F.parts.hand.type):null, orbInLeft:!!(hl&&hl.getObjectByName("prop:orb")), props, toon, outline, cloth, placeholder:F.placeholder, current:F.current }; })`;
await goStage();
const lk=await p.evaluate(async([LOOK,KF,PR])=>{ const o={}, KF_=eval(KF), PR_=eval(PR), K=Game.data.KEY_PAGES;
  o.kyuKey=(Game.libs.keyOf("kyu")||{}).id; o.isFirst=Game.libs.keyOf("kyu")===K[0]; o.hadLook="look" in K[0];
  const S=await __stageMod.createStage(document.getElementById("stage")); window.__S=S; S.setFloor(Game.data.floorStage("crime"));
  Game.battle.leave(); Game.battle.begin("beccaria"); const g=Game.data.GUEST_BY.beccaria;
  await S.setUnits(Game.battle.state.units,g); o.plain=PR_(KF_(S));
  o.others=Game.battle.state.units.filter(u=>u.side==="ally"&&u.libId!=="kyu").map(u=>({lib:u.libId,vis:PR_(S.figure(u.id)).vis}));
  K[0].look=eval("("+LOOK+")");
  await S.setUnits(Game.battle.state.units,g); o.red=PR_(KF_(S));
  K[0].look={top:"Knight",hand:"sword",show:["Knight_Helmet","Knight_Cape"],props:[{name:"lantern",bone:"back",scale:0.5},{name:"candles",bone:"head"},{name:"없는소품",bone:"hand.l"}]};
  await S.setUnits(Game.battle.state.units,g); { const F=KF_(S), n=k=>F.obj.getObjectByName(k), ch=n("chest");
    o.knight={...PR_(F), lanternOnChest:!!(ch&&ch.getObjectByName("prop:lantern")), candlesOnHead:!!(n("head")&&n("head").getObjectByName("prop:candles"))};
    F.obj.updateMatrixWorld(true); const L=F.obj.getObjectByName("prop:lantern"); if(L){ const b=new S.three.Box3().setFromObject(L); o.knight.lanternH=+(b.max.y-b.min.y).toFixed(3); } }
  /* 도서관: 사서 한 명만 가운데 */
  K[0].look=eval("("+LOOK+")");
  await S.showLibrarian("kyu"); { const ids=[...S.figures.keys()], F=S.figure(ids[0]); const up=S.unitPoint(ids[0]), r=document.getElementById("stage").getBoundingClientRect();
    o.lib={n:ids.length, x:+F.obj.position.x.toFixed(2), ry:+F.obj.rotation.y.toFixed(2), px:+(up.x/r.width).toFixed(3), py:+(up.y/r.height).toFixed(3), ...PR_(F)}; }
  delete K[0].look; await S.showLibrarian("kyu"); { const F=S.figure([...S.figures.keys()][0]); o.lib2=PR_(F); }
  K[0].look=eval("("+LOOK+")"); await S.showLibrarian("kyu");
  const cp=S.cheer(); { const F=S.figure([...S.figures.keys()][0]); o.cheerNow=F.current; } await cp; o.cheerAfter=S.figure([...S.figures.keys()][0]).current;
  const count=()=>({g:S.renderer.info.memory.geometries,t:S.renderer.info.memory.textures,k:S.tickers.size});
  const run=async()=>{ await S.showLibrarian("kyu"); await new Promise(r=>setTimeout(r,60)); await S.setUnits(Game.battle.state.units,g); await new Promise(r=>setTimeout(r,60)); };
  await run(); await run(); o.a=count(); for(let i=0;i<4;i++) await run(); o.b=count();
  S.showLibrarian("kyu"); await S.showLibrarian("kyu"); o.twice=S.figures.size;
  delete K[0].look; await S.setUnits(Game.battle.state.units,g); o.restored=PR_(KF_(S)); o.lookGone=!("look" in K[0]);
  Game.battle.leave(); return o; },[LOOK_RED,kyuFig,probe]);
ok(lk.kyuKey==="novice"&&lk.isFirst&&!lk.hadLook,"kyu 기본 장서복 = novice = KEY_PAGES[0], 원래 look 없음",lk);
ok(lk.plain&&lk.plain.chibi&&JSON.stringify(lk.plain.vis)==='["Chibi","Hair_kyu","Outfit_Novice"]'&&lk.plain.hand==="Spellbook_open"&&lk.plain.props.length===0,"look 없으면 꼬마 기본(몸·kyu 머리·기본 옷, 손에 책, 소품 없음)",lk.plain);
ok(lk.plain.toon&&lk.plain.outline>=3,"꼬마: 툰 재질 + 외곽선",lk.plain);
ok(lk.others.length>=1&&lk.others.every(x=>x.vis.includes("Hair_"+x.lib)&&x.vis.filter(v=>/^Hair_/.test(v)).length===1),"사서마다 자기 머리카락 하나만",lk.others);
ok(lk.red&&lk.red.vis.includes("Outfit_Robe")&&lk.red.vis.includes("Hat_Wizard")&&lk.red.hand==="1H_Wand"&&lk.red.orbInLeft,"look: top Mage→로브, show Mage_Hat→마법사 모자, hand wand, 왼손 뼈에 prop:orb",lk.red);
{ const c=lk.red&&lk.red.cloth&&lk.red.cloth[0], n=c?parseInt(c.slice(1),16):0, R=n>>16, G=n>>8&255, B=n&255; ok(R>180&&G<90&&B<90,"look.cloth → 옷 색 빨강 계열",{cloth:lk.red&&lk.red.cloth}); }
ok(lk.knight.vis.includes("Outfit_Armor")&&lk.knight.vis.includes("Hat_Helmet")&&lk.knight.vis.includes("Cape")&&lk.knight.hand==="1H_Sword"&&lk.knight.lanternOnChest&&lk.knight.candlesOnHead,"장서복: 갑옷·투구·망토·검, 뼈(back→chest, head), 모르는 소품은 건너뜀",lk.knight);
ok(lk.knight.lanternH>=0.1&&lk.knight.lanternH<=0.7,"등 소품 크기가 자연스러움(꼬마 키 1.4의 7~50%)",lk.knight);
ok(lk.lib.n===1&&lk.lib.px>=0.15&&lk.lib.px<=0.30&&lk.lib.vis.includes("Hat_Wizard")&&lk.lib.orbInLeft&&lk.lib.current==="Idle"&&Math.abs(lk.lib.ry)>0.05&&Math.abs(lk.lib.ry)<0.8,"showLibrarian(844×390): 사서 한 명, 머리가 폭 15~30%(왼쪽 1/3), 정면 약간 비스듬히, Idle, 복장 반영",lk.lib);
ok(!lk.lib2.vis.includes("Hat_Wizard")&&!lk.lib2.orbInLeft,"장서복(look) 바뀐 뒤 다시 부르면 반영",lk.lib2);
ok(lk.cheerNow==="Cheer"&&lk.cheerAfter==="Idle","cheer: Cheer 한 번 하고 Idle 로",lk);
ok(lk.b.k<=lk.a.k&&lk.b.g<=lk.a.g+2&&lk.b.t<=lk.a.t+2,"showLibrarian·setUnits 반복해도 ticker·지오메트리·텍스처가 늘지 않음",lk);
ok(lk.twice===1,"showLibrarian 을 겹쳐 불러도 사서는 한 명",lk);
ok(JSON.stringify(lk.restored.vis)==='["Chibi","Hair_kyu","Outfit_Novice"]'&&lk.restored.props.length===0&&lk.lookGone,"임시 look 되돌림 → 원래 모습",lk.restored);
await p.route(/\.glb$/, r=>r.fulfill({status:404,body:""}));
{ const before=errs.length; await goStage();
  const ph=await p.evaluate(async([LOOK,KF,PR])=>{ const K=Game.data.KEY_PAGES; K[0].look=eval("("+LOOK+")"); K[0].look.props.push({name:"lantern",bone:"back"},{name:"quill",bone:"head"},{name:"bookpile",bone:"hand.l"});
    const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime"));
    Game.battle.leave(); Game.battle.begin("beccaria"); await S.setUnits(Game.battle.state.units,Game.data.GUEST_BY.beccaria); const a=eval(PR)(eval(KF)(S));
    await S.showLibrarian("kyu"); const F=S.figure([...S.figures.keys()][0]), b=eval(PR)(F); await S.cheer(); delete K[0].look; Game.battle.leave(); return {a,b,n:S.figures.size}; },[LOOK_RED,kyuFig,probe]);
  ok(ph.a.placeholder&&ph.b.placeholder&&ph.n===1&&ph.b.props.length>=1,"glb 404: 자리표시에서도 복장·showLibrarian·cheer 오류 없음",ph);
  { const e=errs.slice(before).filter(m=>!/Failed to load resource|404/.test(m)); ok(e.length===0,"glb 404 복장: 오류 없음(404 로드 실패 로그 빼고)",e); } errs.splice(before); }
await p.unroute(/\.glb$/);
/* 손 뼈(F.hand)·손 물건: 장서복 hand 가 정함(사서 고유 무기 없음). 없으면 책 */
await goStage();
const hd=await p.evaluate(async()=>{ const G=__studyGame, s=G.save;
  s.pageCounts=Object.assign(s.pageCounts||{},Object.fromEntries(__studyGame.data.COMBAT_PAGES.filter(x=>!x.starter&&!x.exclusiveKey&&x.rarity==="R").slice(0,4).map(x=>[x.id,2])));   /* 장서복 10벌 = 책장도 더 가짐(사서 셋 덱 6장 이상) */ s.unlockedKeyIds=["novice","reading-room","midnight","archivist","classical-robe","panopticon-coat","truth-robe","pad8","pad9","pad10"]; G.libs.sync(s);
  G.libs.equipKey(s,"lib2","archivist"); G.libs.equipKey(s,"lib3","classical-robe"); G.libs.setParty(s,["kyu","lib2","lib3"]); Game.battle.leave(); Game.battle.begin("beccaria");
  const S=await __stageMod.createStage(document.getElementById("stage")); await S.setUnits(Game.battle.state.units,Game.data.GUEST_BY.beccaria);
  const r=Game.battle.state.units.filter(u=>u.side==="ally").map(u=>{ const F=S.figure(u.id); return {lib:u.libId, l:!!F.hand("l"), r:!!F.hand("r"), item:F.parts&&F.parts.hand&&F.parts.hand.name}; });
  Game.battle.leave(); return r; });
ok(hd.length===3&&hd.every(h=>h.l&&h.r),"F.hand(l/r) 가 손 뼈를 돌려줌",hd);
ok(JSON.stringify(hd.map(h=>h.lib+":"+h.item))==='["kyu:Spellbook_open","lib2:1H_Sword","lib3:2H_Staff"]',"손 물건 = 장서복 hand(기본 책, 소장관 검, 재판관 지팡이)",hd);
/* 세로 화면 도서관: 가로 가운데, 머리가 위쪽 25~45% */
await p.setViewportSize({width:390,height:844}); await goStage();
const lt=await p.evaluate(async()=>{ const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime"));
  await S.showLibrarian("kyu"); const id=[...S.figures.keys()][0], up=S.unitPoint(id), r=document.getElementById("stage").getBoundingClientRect(), F=S.figure(id);
  const o=F.obj.position, v=o.clone().project(S.camera);
  return {px:+(up.x/r.width).toFixed(3), py:+(up.y/r.height).toFixed(3), feetY:+((1-v.y)/2).toFixed(3)}; });
ok(lt.px>=0.4&&lt.px<=0.6&&lt.py>=0.25&&lt.py<=0.45&&lt.feetY<=0.46,"showLibrarian(390×844): 가로 가운데, 머리가 위쪽 25~45%, 발이 아래 패널(54%) 위",lt);
await p.screenshot({path:join(ROOT,"shots/stage-library-390.png")});
await p.setViewportSize({width:844,height:390});
/* ---------- 실제 복장 데이터: 모든 장서복 look 이 경고 없이 입혀지고 소품 수가 맞음 ---------- */
await goStage();
const warns=[]; p.on("console",m=>{ if(m.type()==="warning"&&/\[stage\]/.test(m.text())) warns.push(m.text()); });
const outfits=await p.evaluate(async()=>{ const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime"));
  const s=__studyGame.save, all=Game.data.KEY_PAGES.map(k=>k.id); s.pageCounts=Object.assign(s.pageCounts||{},Object.fromEntries(__studyGame.data.COMBAT_PAGES.filter(x=>!x.starter&&!x.exclusiveKey&&x.rarity==="R").slice(0,4).map(x=>[x.id,2])));   /* 장서복 10벌 = 책장도 더 가짐(사서 셋 덱 6장 이상) */ s.unlockedKeyIds=all.slice(); __studyGame.libs.sync(s);
  const out=[];
  for(const k of Game.data.KEY_PAGES){ for(const lib of ["kyu"]){ Game.libs.equipKey(k.id); await S.showLibrarian("kyu");
    const F=S.figure("kyu")||[...S.figures.values()][0].F; let props=0; F.obj.traverse(n=>{ if(/^prop:/.test(n.name)&&n.parent&&!/^prop:/.test(n.parent.name)) props++; });
    out.push({id:k.id,has:!!k.look,want:(k.look&&k.look.props||[]).length,props}); } }
  return out; });
const withLook=outfits.filter(o=>o.has);
ok(withLook.length>=6,"장서복 6벌 이상에 복장(look)",outfits.map(o=>o.id+":"+o.has));
ok(withLook.every(o=>o.props>=o.want),"복장 소품이 다 붙음",outfits);
ok(warns.length===0,"복장 데이터에 모르는 소품·부품·뼈 없음",warns);
/* ---------- 도서관 책 소각(burnBook): 사서 앞에서 낱장이 흩날리며 사라짐 ---------- */
for(const [w,h] of [[844,390],[390,844]]){
  await p.setViewportSize({width:w,height:h}); await goStage();
  const bn=await p.evaluate(async([shotW])=>{ const o={}, S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime"));
    const cover="../"+Game.data.bookCoverSrc(Game.data.GUEST_BY.beccaria); await S.showLibrarian("kyu"); await new Promise(r=>setTimeout(r,200));
    let t=performance.now(), peak=0; const pr=S.burnBook({cover,n:3}); const iv=setInterval(()=>{ peak=Math.max(peak,(S.debug.burn&&S.debug.burn.papers)||0); },40);
    await new Promise(r=>setTimeout(r,750)); o.midPapers=S.debug.burn.papers; { const v=S.debug.burn.group.position.clone().project(S.camera); o.pos={x:+((v.x+1)/2).toFixed(3),y:+((1-v.y)/2).toFixed(3)}; }
    await pr; clearInterval(iv); o.ms=performance.now()-t; o.peak=peak; o.after=S.debug.burn.papers;
    if(shotW) return o;
    t=performance.now(); await S.burnBook({cover,n:1,fast:true}); o.fastMs=performance.now()-t;
    t=performance.now(); const p2=S.burnBook({cover,n:40}); o.maxTotal=S.debug.burn.total; let tf=0; setTimeout(()=>{ tf=performance.now(); S.finishNow(); },100); await p2; o.skipMs=performance.now()-tf; o.skipTotal=performance.now()-t;
    const count=()=>({g:S.renderer.info.memory.geometries,t:S.renderer.info.memory.textures,k:S.tickers.size,fx:S.fx&&S.scene.children.reduce((a,c)=>a+c.children.length,0)});
    await new Promise(r=>setTimeout(r,100)); o.a=count();
    for(let i=0;i<5;i++){ await S.burnBook({cover,n:i+1,fast:i%2===1}); await new Promise(r=>setTimeout(r,60)); } o.b=count();
    o.lib=S.figure([...S.figures.keys()][0]).current; return o; },[w<h]);
  ok(bn.ms>=1000&&bn.ms<=2200,`${w}×${h} burnBook: 1.0~2.2초에 끝남`,bn);
  ok(bn.peak>8&&bn.after===0,`${w}×${h} burnBook: 진행 중 종이 조각 8장 넘게, 끝나면 0`,bn);
  ok(bn.pos&&bn.pos.x>=0&&bn.pos.x<=(w>h?0.45:1)&&bn.pos.y>=0.05&&bn.pos.y<=0.7,`${w}×${h} burnBook: 사서 앞(가로는 왼쪽 패널 밖)에 보임`,bn.pos);
  if(w>h){
    ok(bn.fastMs<=900*SLOW,"burnBook fast: 0.9초 안(목표 0.4초, 동시 실행 부하 여유)",bn);
    ok(bn.skipMs<=300&&bn.maxTotal<=36,"burnBook: finishNow(100ms 뒤) 부르면 0.3초 안에 끝남, 종이 수 상한",bn);
    ok(bn.b.k<=bn.a.k&&bn.b.g<=bn.a.g&&bn.b.t<=bn.a.t&&bn.b.fx<=bn.a.fx,"burnBook 5번 반복해도 지오메트리·텍스처·ticker 안 늘어남",bn);
    ok(bn.lib==="Cheer"||bn.lib==="Idle","burnBook 뒤 사서 cheer",bn.lib);
  }
}
await p.setViewportSize({width:844,height:390});
await goStage("?nogl");
const bng=await p.evaluate(async()=>{ const S=await __stageMod.createStage(document.getElementById("stage")); const t=performance.now(); await S.burnBook({cover:null,n:2}); return {ok:S.ok,ms:performance.now()-t}; });
ok(bng.ok===false&&bng.ms<50,"WebGL 없으면 burnBook 즉시 끝",bng);
/* ---------- 중앙 홀 화로 소각 컷신(2026-12-25 불 속으로): 홀에선 화로 속으로, 층 무대에선 허공 그대로 ---------- */
await p.setViewportSize({width:844,height:390}); await goStage();
const hb=await p.evaluate(async()=>{ const o={}, S=await __stageMod.createStage(document.getElementById("stage"));
  const {SET_KINDS,SETS,HUB_KIND}=await import("/js/stage/sets/index.js"); o.kinds=SET_KINDS.length; o.hub=HUB_KIND; o.hasHub=!!SETS.hall&&!SET_KINDS.includes("hall");
  S.setFloor({kind:"archive",props:[]}); S.renderer.render(S.scene,S.camera); let pl0=0; S.scene.traverse(x=>{ if(x.isPointLight) pl0++; });
  S.setFloor({kind:"hall",accent:"#b9a6ff",props:[]}); await S.debug.kkReady; S.renderer.info.autoReset=true; S.renderer.render(S.scene,S.camera);
  let pl=0; S.scene.traverse(x=>{ if(x.isPointLight) pl++; });
  o.set={kind:S.debug.kind,furnace:S.debug.furnace,calls:S.renderer.info.render.calls,tris:S.renderer.info.render.triangles,lights:pl,lights0:pl0,fire:!!S.scene.getObjectByName("furnaceFire")};
  /* 리뉴얼(2026-12-24): 모델이 붙었는지 + 사서가 서는 자리에 바닥에서 솟은 모델이 없는지 */
  { const set=S.scene.getObjectByName("set:hall"), {SETS:Q}=await import("/js/stage/sets/index.js"), names=[]; o.models=["hallW","hallS","hallM","hallP","hallG"].filter(n=>set.getObjectByName(n)).length; o.hit=[];
    const kit=await import("/js/stage/sets/kit.js"), T3=await import("three"), g=new T3.Group(), spots=Q.hall.build(g,kit.makeKit(Q.hall.T,new T3.Color(1,1,1))).spots; o.spots=spots.length;
    for(const m of set.children) if(/^hall[WSMP]$/.test(m.name)){ const P=m.geometry.attributes.position; for(let i=0;i<P.count;i++){ const y=P.getY(i); if(y<0.12||y>1.4) continue; for(const s of spots) if(Math.hypot(P.getX(i)-s.x,P.getZ(i)-s.z)<0.4&&!names.includes(s.id)) names.push(s.id); } } o.hit=names; }
  const cover="../"+Game.data.bookCoverSrc(Game.data.GUEST_BY.beccaria); await S.showLibrarian("kyu"); await new Promise(r=>setTimeout(r,200));
  let t=performance.now(), peak={papers:0,smudge:0,focus:0,inside:0}; o.cues=[]; o.warmErr=S.debug.warmErr||null; const prog0=S.renderer.info.programs.length;
  const pr=S.burnBook({cover,n:2,pages:["N","SSR"],onCue:c=>o.cues.push(c)}); o.total=S.debug.burn.total; o.best=S.debug.burn.best; o.mode=S.debug.burn.mode;
  const iv=setInterval(()=>{ const b=S.debug.burn; peak.papers=Math.max(peak.papers,b.papers||0); peak.smudge=Math.max(peak.smudge,b.smudge||0); peak.focus=Math.max(peak.focus,S.debug.focusK||0); peak.inside=Math.max(peak.inside,b.inside||0); },40);
  await pr; clearInterval(iv); o.ms=performance.now()-t; o.newProg=S.renderer.info.programs.length-prog0; o.peak=peak; o.after={papers:S.debug.burn.papers,smudge:S.debug.burn.smudge};
  await new Promise(r=>setTimeout(r,500)); o.focusAfter=S.debug.focusK;
  t=performance.now(); await S.burnBook({cover,n:1,fast:true}); o.fastMs=performance.now()-t;
  t=performance.now(); const p2=S.burnBook({cover,n:9,pages:Array(9).fill("R")}); o.cap=S.debug.burn.total; let tf=0; setTimeout(()=>{ tf=performance.now(); S.finishNow(); },200); await p2; o.skipMs=performance.now()-tf; o.focusSkip=S.debug.focusK;
  const count=()=>({g:S.renderer.info.memory.geometries,t:S.renderer.info.memory.textures,k:S.tickers.size});
  await new Promise(r=>setTimeout(r,100)); o.a=count();
  for(let i=0;i<4;i++){ await S.burnBook({cover,n:i+1,fast:true}); await new Promise(r=>setTimeout(r,60)); } o.b=count();
  S.setFloor(Game.data.floorStage("crime")); const p3=S.burnBook({cover,n:1,fast:true}); o.floorMode=S.debug.burn.mode; await p3; o.floorFurnace=S.debug.furnace;
  return o; });
ok(hb.kinds===8&&hb.hasHub&&hb.hub==="hall","중앙 홀은 층 세트 목록 밖(SET_KINDS 8종 그대로), SETS.hall 있음",hb);
ok(hb.set.kind==="hall"&&Array.isArray(hb.set.furnace)&&hb.set.furnace.length===3&&hb.set.fire,"중앙 홀: 화로·불꽃, debug.furnace = 입구 좌표",hb.set);
ok(hb.set.calls<=45&&hb.set.tris<=50000,"중앙 홀: 그리기 호출 ≤45, 삼각형 ≤5만(2026-12-24 리뉴얼, 전투가 없는 화면이라 층 세트보다 넉넉히)",hb.set);
ok(hb.models===5&&hb.spots===11&&hb.hit.length===0,"중앙 홀: 모델 5묶음이 붙고 사서 자리 11곳이 비어 있음",{m:hb.models,s:hb.spots,hit:hb.hit});
ok(hb.set.lights===hb.set.lights0,"중앙 홀: 빛 수가 층 세트와 같음(셰이더 다시 안 만듦)",hb.set);
ok(hb.mode==="furnace"&&hb.ms>=4300&&hb.ms<=5600*SLOW,"홀 소각 = 화로 컷신, 약 4.8초",hb);
ok(hb.peak.focus>0.5&&hb.peak.smudge>0&&hb.peak.papers===2&&hb.peak.inside>0.9,"컷신 중 카메라가 화로로 다가가 불 속에 들어가고(장막이 다 덮음) 불티·얻은 책장 수만큼 책장이 보임",hb.peak);
ok(hb.total===2&&hb.best==="SSR"&&hb.cap===5&&hb.cues.join()==="burn,pages","화로 컷신: 책장은 얻은 만큼(최대 5장), 소리 자리 두 번(불 속·책장)",hb);
ok(!hb.warmErr&&hb.newProg===0,"화로 컷신 셰이더는 미리 데워 둠(도중에 새로 안 만듦)",{e:hb.warmErr,n:hb.newProg});
ok(hb.after.papers===0&&hb.after.smudge===0&&hb.focusAfter<0.05,"끝나면 낱장·오염 0, 카메라 제자리",hb);
ok(hb.fastMs<=900*SLOW,"화로 컷신 fast: 0.9초 안",hb);
ok(hb.skipMs<=300&&hb.focusSkip===0,"화로 컷신 finishNow: 0.3초 안에 끝나고 카메라 바로 제자리",hb);
ok(hb.b.g<=hb.a.g&&hb.b.t<=hb.a.t&&hb.b.k<=hb.a.k,"화로 컷신 반복해도 지오메트리·텍스처·ticker 안 늘어남",hb);
ok(hb.floorMode==="air"&&hb.floorFurnace===null,"층 무대에선 예전처럼 허공 소각",hb);
/* ---------- 중앙 홀 일상(2026-12-10): 사서 전원이 홀 자리에서 지내고 오감 ---------- */
await goStage();
const lf=await p.evaluate(async()=>{ const o={}, S=await __stageMod.createStage(document.getElementById("stage"));
  S.setFloor({kind:"hall",props:[]}); const ids=__studyGame.libs.ORDER.slice(0,8);
  await S.showLife(ids,{first:[0.1,0.4]}); o.n=S.debug.lifeN; o.figs=S.figures.size;
  const hairs=new Set(), seen=new Set(); for(const [id,f] of S.figures){ hairs.add(f.look.hair+"|"+f.look.hairColor+"|"+JSON.stringify(f.look.palette)); }
  o.distinct=hairs.size;
  const pos0=[...S.figures.values()].map(f=>f.F.obj.position.clone());
  let peakW=0; for(let i=0;i<60;i++){ await new Promise(r=>setTimeout(r,250)); peakW=Math.max(peakW,S.debug.life.walking); } o.peakW=peakW; o.info=JSON.parse(JSON.stringify(S.debug.life));
  o.moved=[...S.figures.values()].filter((f,i)=>f.F.obj.position.distanceTo(pos0[i])>0.3).length;
  o.clips=[...S.figures.values()].map(f=>f.F.current);
  /* 화로 안으로 들어간 사람 없음 */
  o.inFire=[...S.figures.values()].filter(f=>Math.hypot(f.F.obj.position.x-0,f.F.obj.position.z+5.8)<1.6).length;
  const g0=S.renderer.info.memory.geometries; await S.setUnits([],null); o.afterReset={life:S.debug.life,figs:S.figures.size};
  S.setFloor(Game.data.floorStage("crime")); await S.showLife(ids); o.floorFigs=S.figures.size;
  return o; });
ok(lf.n===8&&lf.figs===8,"일상: 사서 8명이 홀에 나옴(자리 11곳 − 1까지)",lf);
ok(lf.distinct===8,"일상: 4번째부터도 머리 모양·머리색·옷 색 조합이 서로 다름",lf.distinct);
ok(lf.peakW>=1&&lf.peakW<=2&&lf.moved>=1,"일상: 누군가 일어나 걸어감(한 번에 2명까지)",lf);
ok(lf.inFire===0,"일상: 화로 안을 지나가지 않음",lf);
ok(lf.afterReset.life===null&&lf.afterReset.figs===0,"일상: 다른 화면으로 가면 정리됨",lf.afterReset);
ok(lf.floorFigs===1,"일상: 자리가 없는 무대(층)에선 사서 한 명만",lf);
/* ---------- 오답 연출(wrongBonk): 사서 머리에 책이 "콩", 움찔, 짧은 화면 흔들림 ---------- */
await goStage();
await p.evaluate(setup3v3);
const wb=await p.evaluate(async()=>{ const S=__S, o={}, allies=Game.battle.state.units.filter(u=>u.side==="ally"&&u.hp>0).map(u=>u.id); o.allies=allies.length;
  const count=()=>({g:S.renderer.info.memory.geometries,t:S.renderer.info.memory.textures,k:S.tickers.size,fx:S.scene.children.reduce((a,c)=>a+c.children.length,0)});
  if(typeof S.wrongBonk!=="function") return {missing:true};
  o.a=count();
  let t=performance.now(), peakBooks=0, peakShake=0, hit=new Set(); const pr=S.wrongBonk();
  const iv=setInterval(()=>{ peakBooks=Math.max(peakBooks,(S.debug.bonk&&S.debug.bonk.books)||0); peakShake=Math.max(peakShake,S.camShake.amp);
    for(const id of allies){ const c=S.figure(id).current; if(/^Hit_/.test(c)) hit.add(id); } },20);
  await pr; o.ms=performance.now()-t; clearInterval(iv); peakShake=Math.max(peakShake,S.camShake.amp); for(const id of allies){ if(/^Hit_/.test(S.figure(id).current)) hit.add(id); }
  o.peakBooks=peakBooks; o.peakShake=peakShake; o.hit=hit.size; o.after=S.debug.bonk.books;
  /* 한 명만 */
  let pk1=0; const p1=S.wrongBonk([allies[0]]); const iv1=setInterval(()=>{ pk1=Math.max(pk1,S.debug.bonk.books); },20); await p1; clearInterval(iv1); o.one=pk1;
  /* finishNow 로 바로 끝 */
  const p2=S.wrongBonk(); let tf=0; setTimeout(()=>{ tf=performance.now(); S.finishNow(); },100); await p2; o.skipMs=performance.now()-tf; o.skipAfter=S.debug.bonk.books;
  await new Promise(r=>setTimeout(r,400)); o.a2=count();
  for(let i=0;i<5;i++){ await S.wrongBonk(); await new Promise(r=>setTimeout(r,40)); }
  /* 겹쳐 불러도 */
  S.wrongBonk(); await S.wrongBonk();
  await new Promise(r=>setTimeout(r,1000)); o.b=count(); o.cur=allies.map(id=>S.figure(id).current); return o; });
ok(!wb.missing&&wb.ms>=400&&wb.ms<=1200,"wrongBonk: 0.4~1.2초 안에 끝남",wb);
ok(wb.peakBooks===wb.allies&&wb.allies===3&&wb.after===0,"wrongBonk: 진행 중 책 수 = 살아 있는 사서 수, 끝나면 0",wb);
ok(wb.peakShake>0,"wrongBonk: 카메라 흔들림",wb);
ok(wb.hit===wb.allies,"wrongBonk: 사서가 움찔(Hit_)",wb);
ok(wb.one===1,"wrongBonk([id]): 그 사서에게만 책 1권",wb);
ok(wb.skipMs<=300&&wb.skipAfter===0,"wrongBonk: finishNow 부르면 0.3초 안에 끝남",wb);
ok(wb.b&&wb.b.k<=wb.a.k&&wb.b.g<=wb.a2.g&&wb.b.t<=wb.a.t&&wb.b.fx<=wb.a.fx,"wrongBonk 반복해도 지오메트리·텍스처·ticker·이펙트 안 늘어남",wb);
ok(wb.cur&&wb.cur.every(c=>c==="Idle"),"wrongBonk 뒤 사서는 Idle 로",wb&&wb.cur);
await goStage("?nogl");
const wbn=await p.evaluate(async()=>{ const S=await __stageMod.createStage(document.getElementById("stage")); const t=performance.now(); await S.wrongBonk(); await S.wrongBonk(["x"]); return {ok:S.ok,ms:performance.now()-t}; });
ok(wbn.ok===false&&wbn.ms<50,"WebGL 없으면 wrongBonk 즉시 끝",wbn);
/* ---------- 몬스터 figure (적 모델 다양화) ---------- */
await goStage();
const mf=await p.evaluate(async()=>{ const o={};
  try{
  const M=await import("/js/stage/monsters.js"), C=await import("/js/stage/characters.js"), L=await import("/js/stage/looks.js"), THREE=await import("three");
  o.n=Object.values(M.MONSTERS).filter(m=>m.kind!=="puppet").length; o.np=Object.values(M.MONSTERS).filter(m=>m.kind==="puppet").length; o.badH=Object.entries(M.MONSTERS).filter(([,m])=>!(m.h>0&&m.h<=1.9)).map(([k])=>k); o.badKind=Object.entries(M.MONSTERS).filter(([,m])=>!M.MONSTER_KINDS.includes(m.kind)).map(([k])=>k);
  await C.loadCharacters(); await C.loadMonsters(["slime_pink","dragon","skeleton_warrior","pug","slime_horned","triceratops","demon"]);
  o.ready=["slime_pink","dragon","skeleton_warrior","pug"].map(C.monsterReady);
  const box=F=>{ F.obj.updateMatrixWorld(true); const b=new THREE.Box3(); F.obj.traverse(n=>{ if(n.isMesh&&n.userData.fromModel) b.expandByObject(n); }); return b; };
  o.fig={}; o.maxW=Object.fromEntries(Object.entries(M.MONSTERS).filter(([,m])=>m.maxW).map(([k,m])=>[k,m.maxW]));
  for(const id of ["slime_pink","dragon","skeleton_warrior"]){ const F=C.makeFigure({monster:id,model:"Rogue",palette:L.PALETTES.crimson,accessory:null,scale:1}); F.act("Idle"); F.update(0.1);
    const b=box(F), sz=b.getSize(new THREE.Vector3()); o.fig[id]={ph:F.placeholder, mon:F.monster, h:+sz.y.toFixed(2), w:+Math.max(sz.x,sz.z).toFixed(2), H:+F.height.toFixed(2), want:M.MONSTERS[id].h}; }
  /* 짝 없는 동작도 제때 끝남 */
  const P=C.makeFigure({monster:"pug",model:"Rogue",palette:L.PALETTES.crimson,scale:1}); P.act("Idle");
  const tick=setInterval(()=>P.update(0.05),50), t=async n=>{ const t0=performance.now(); await Promise.race([P.act(n,{once:true}),new Promise(r=>setTimeout(r,3000))]); return [n,Math.round(performance.now()-t0),P.current]; };
  o.missing=[]; for(const n of ["Block_Hit","Dodge_Backward","Hit_A","Death_A","1H_Melee_Attack_Stab"]) o.missing.push(await t(n)); clearInterval(tick);
  /* 공격은 Attack/Attack2 */
  const D=C.makeFigure({monster:"dragon",model:"Rogue",palette:L.PALETTES.crimson,scale:1}); D.act("1H_Melee_Attack_Stab",{once:true}); D.update(0.05); o.atkClip=D.debugClip&&D.debugClip();
  D.act("2H_Melee_Attack_Chop",{once:true}); D.update(0.05); o.atkClip2=D.debugClip&&D.debugClip();
  /* 슬라임 색 바꾸기 */
  const col=F=>{ let c=null; F.obj.traverse(n=>{ if(n.isMesh&&n.userData.fromModel) [].concat(n.material).forEach(m=>{ if(!c&&/Main/.test(m.name)) c=m.color.getHexString(); }); }); return c; };
  o.c1=col(C.makeFigure({monster:"slime_pink",model:"Rogue",palette:L.PALETTES.crimson,scale:1})); o.c2=col(C.makeFigure({monster:"slime_pink",model:"Rogue",palette:L.PALETTES.teal,scale:1}));
  { const byName={}; C.makeFigure({monster:"slime_horned",model:"Rogue",palette:L.PALETTES.crimson,scale:1}).obj.traverse(n=>{ if(n.isMesh&&n.userData.fromModel) [].concat(n.material).forEach(m=>{ byName[m.name]=m.color.getHexString(); }); }); o.slimeNames=byName; }
  { const T=C.makeFigure({monster:"triceratops",model:"Rogue",palette:L.PALETTES.crimson,scale:1}); T.act("Idle"); T.update(0); o.floor=+box(T).min.y.toFixed(3); }
  { const Dm=C.makeFigure({monster:"demon",model:"Rogue",palette:L.PALETTES.crimson,scale:1}); Dm.act("Idle"); Dm.act("Block",{once:true}); Dm.update(0.05); o.blockClip=Dm.debugClip();
    const Pg=C.makeFigure({monster:"pug",model:"Rogue",palette:L.PALETTES.crimson,scale:1}); Pg.act("Idle"); const t0=performance.now(); let rz=0; const tk=setInterval(()=>{ Pg.update(0.05); rz=Math.max(rz,Math.abs(Pg.obj.children[0].rotation.z)); },50); await Promise.race([Pg.act("Block",{once:true}),new Promise(r=>setTimeout(r,3000))]); clearInterval(tk); o.blockFake={ms:performance.now()-t0,rz}; }
  /* 해골은 입 메우기 안 함 */
  let mouth=false; C.makeFigure({monster:"skeleton_warrior",model:"Rogue",palette:L.PALETTES.steel,scale:1}).obj.traverse(n=>{ if(n.isMesh&&n.geometry.userData.mouthless) mouth=true; }); o.mouth=mouth;
  /* 장신구가 몸에 안 묻힘 */
  const A=C.makeFigure({monster:"dragon",model:"Rogue",palette:L.PALETTES.crimson,accessory:"quill",scale:1}); const ab=box(A), acc=A.obj.children.find(c=>c.userData.accessory);
  o.acc=acc?{x:+acc.position.x.toFixed(2),half:+((ab.max.x-ab.min.x)/2).toFixed(2)}:null;
  }catch(e){ o.err=String(e&&e.stack||e); }
  return o; });
ok(!mf.err,"몬스터 모듈 로드",mf.err);
ok(mf.n===71&&mf.np===6&&!(mf.badH||[]).length&&!(mf.badKind||[]).length,"MONSTERS 71종(자작 물건 8 포함), 키 ≤ 1.9, 분류 정상",mf);
ok(mf.ready&&mf.ready.every(Boolean),"loadMonsters 뒤 monsterReady",mf.ready);
const M_maxW=mf.maxW||{};
ok(mf.fig&&Object.values(mf.fig).every(f=>!f.ph&&f.mon&&Math.abs(f.h-f.H)<0.06&&f.H<=f.want+0.01&&f.w<=(M_maxW[f.mon]||1.9)+0.01),"몬스터 figure: 실제 키 = F.height ≤ 표 키, 폭 ≤ 상한",mf.fig);
ok(mf.fig&&Math.abs(mf.fig.slime_pink.h-mf.fig.slime_pink.want)<0.06,"폭이 안 넘치면 표 키 그대로",mf.fig&&mf.fig.slime_pink);
ok(mf.missing&&mf.missing.every(([n,ms,cur])=>ms<=800&&cur===n),"짝 없는 동작도 0.8초 안에 끝나고 current = 요청 이름",mf.missing);
ok(/^Attack2?$/.test(mf.atkClip||"")&&/^Attack2?$/.test(mf.atkClip2||"")&&mf.atkClip!==mf.atkClip2,"공격은 Attack/Attack2 번갈아",[mf.atkClip,mf.atkClip2]);
ok(mf.c1&&mf.c2&&mf.c1!==mf.c2,"슬라임은 손님 팔레트로 색이 바뀜",[mf.c1,mf.c2]);
ok(mf.slimeNames&&mf.slimeNames.Main&&mf.slimeNames.Eyes&&mf.slimeNames.Main!==mf.slimeNames.Eyes&&mf.slimeNames.Horns!==mf.slimeNames.Main,"슬라임: 몸(Main)만 손님 색, 눈·뿔은 원래 색",mf.slimeNames);
ok(Math.abs(mf.floor)<0.03,"몬스터 발이 바닥(y≈0)에 닿음(Idle 첫 순간)",mf.floor);
ok(mf.blockClip==="Block","방어 주사위(Block): Block 클립 있는 몬스터는 그 클립",mf.blockClip);
ok(mf.blockFake&&mf.blockFake.ms<800&&mf.blockFake.rz>0.02,"Block 클립 없으면 흔들기로 대신",mf.blockFake);
ok(mf.mouth===false,"해골 머리엔 입 메우기 안 함",mf.mouth);
ok(mf.acc&&mf.acc.x>=mf.acc.half,"몬스터 장신구는 몸 밖 옆자리",mf.acc);
/* ---------- 적 데이터 model → 무대 ---------- */
await goStage();
const ml=await p.evaluate(async()=>{ const o={}; const L=await import("/js/stage/looks.js"); const warns=[]; const cw=console.warn; console.warn=(...a)=>{warns.push(a.join(" ")); };
  const base={side:"enemy",leader:true,body:"human"}, g={archetype:"knight",palette:"steel",accessory:"watch"};
  o.plain=JSON.stringify(L.lookOf(base,g)); o.plainWithNull=JSON.stringify(L.lookOf({...base,model:null},g));
  const d=L.lookOf({...base,model:"dragon"},g); o.d={monster:d.monster,model:d.model,scale:d.scale,acc:d.accessory};
  const u=L.lookOf({...base,model:"없는것"},g); L.lookOf({...base,model:"없는것"},g); o.u={monster:u.monster,same:JSON.stringify(u)===o.plain}; o.warns=warns.filter(w=>/없는것/.test(w)).length; console.warn=cw;
  /* setUnits: model 넣은 적이 몬스터로 */
  Game.battle.leave(); Game.battle.begin("beccaria"); const es=Game.battle.state.units.filter(u=>u.side==="enemy"); es[0].model="dragon"; es[1].model="puppet_없는"; 
  const S=await __stageMod.createStage(document.getElementById("stage")); window.__S=S; S.setFloor(Game.data.floorStage("crime"));
  await S.setUnits(Game.battle.state.units, Game.data.GUEST_BY.beccaria);
  o.f0={mon:S.figure(es[0].id).monster,ph:S.figure(es[0].id).placeholder}; o.f1={mon:S.figure(es[1].id).monster||null,ph:S.figure(es[1].id).placeholder};
  /* 연달아 부르면 나중 것이 이김 */
  const U=Game.battle.state.units; const A=U.map(x=>({...x})); A.filter(x=>x.side==="enemy").forEach(x=>x.model="mech");
  const pA=S.setUnits(A, Game.data.GUEST_BY.beccaria), pB=S.setUnits(U, Game.data.GUEST_BY.beccaria); await Promise.all([pA,pB]);
  o.race=U.filter(x=>x.side==="enemy").map(x=>S.figure(x.id).monster||null);
  Game.battle.leave(); return o; });
ok(ml.plain===ml.plainWithNull,"model 없거나 null 이면 lookOf 결과 그대로",ml);
ok(ml.d.monster==="dragon"&&ml.d.model==="Knight"&&ml.d.scale===1.1&&ml.d.acc==="watch","model 있으면 monster + 대신할 사람 모델·크기·장신구 유지",ml.d);
ok(!ml.u.monster&&ml.u.same&&ml.warns===1,"모르는 model 은 경고 1번, 지금 방식 그대로",ml);
ok(ml.f0.mon==="dragon"&&!ml.f0.ph&&!ml.f1.mon&&!ml.f1.ph,"setUnits: model 적은 몬스터, 모르는 건 사람",ml);
ok(ml.race.every(x=>x===null||x==="dragon"),"setUnits 연달아: 나중 호출(B) 유닛만",ml.race);
/* 몬스터 파일이 응답하지 않아도(멈춘 요청) setUnits 는 제한 시간 안에 끝나고 사람 모델로 선다 */
{ const ctx=await b.newContext({viewport:{width:844,height:390}}), q=await ctx.newPage();
  await q.route("**/assets/models/monsters/**",()=>{ /* 응답 안 함 */ });
  await q.goto(BASE+"tests/stage.html"); await q.waitForFunction(()=>window.__stageMod,null,{timeout:15000});
  const r=await q.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const es=Game.battle.state.units.filter(u=>u.side==="enemy"); es.forEach(e=>e.model="yeti");
    const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await (await import("/js/stage/characters.js")).loadCharacters();   /* 사람 모델은 미리(로비에서 받아 둠) — 몬스터 기다림만 잰다 */
    const t=performance.now(); await Promise.race([S.setUnits(Game.battle.state.units, Game.data.GUEST_BY.beccaria),new Promise(r=>setTimeout(r,8000))]);
    return {ms:performance.now()-t, figs:es.map(e=>{ const F=S.figure(e.id); return F?{mon:F.monster||null,ph:F.placeholder}:null; })}; });
  ok(r.ms<3500*SLOW&&r.figs.every(f=>f&&!f.mon&&!f.ph),"몬스터 받기가 멈춰도 3.5초 안에 사람 모델로 섬",r); await ctx.close(); }
/* 몬스터 파일을 못 받으면 사람 모델로, 전투 연출도 끝까지 */
{ const ctx=await b.newContext({viewport:{width:844,height:390}}), q=await ctx.newPage(); const qe=[]; q.on("pageerror",e=>qe.push(e.message));
  await q.route("**/assets/models/monsters/**",r=>r.fulfill({status:404,body:""}));
  await q.goto(BASE+"tests/stage.html"); await q.waitForFunction(()=>window.__stageMod,null,{timeout:15000});
  const r=await q.evaluate(async(SLOW)=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const es=Game.battle.state.units.filter(u=>u.side==="enemy"); es.forEach(e=>e.model="slime_pink");
    const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(Game.battle.state.units, Game.data.GUEST_BY.beccaria);
    const out={figs:es.map(e=>({mon:S.figure(e.id).monster||null,ph:S.figure(e.id).placeholder}))};
    const t=performance.now(); await Promise.race([S.play({kind:"one",a:{unit:es[0].id},target:Game.battle.state.units[0].id,steps:[{aVal:3,winner:"a",dmg:{unit:Game.battle.state.units[0].id,hp:1,stagger:1}}]},{fast:true}),new Promise(r=>setTimeout(r,5000*SLOW))]); out.ms=performance.now()-t; return out; },SLOW);
  ok(r.figs.every(f=>!f.mon&&!f.ph)&&r.ms<4000*SLOW,"몬스터 파일 404: 사람 모델로 서고 연출이 끝남",r); await ctx.close(); }
/* ---------- 꼭두각시 (코드로 만든 적) ---------- */
await goStage();
const pp=await p.evaluate(async()=>{ const o={}; try{
  const M=await import("/js/stage/monsters.js"), C=await import("/js/stage/characters.js"), L=await import("/js/stage/looks.js"), THREE=await import("three");
  o.ids=Object.keys(M.MONSTERS).filter(k=>M.MONSTERS[k].kind==="puppet").sort();
  await C.loadMonsters(o.ids); o.ready=o.ids.every(C.monsterReady);
  const F=C.makeFigure({monster:"puppet_knight",model:"Rogue",palette:L.PALETTES.crimson,scale:1}); F.act("Idle"); F.update(0.1); F.obj.updateMatrixWorld(true);
  const wood=[], cloth=[], strings=[], beads=[]; let bar=null;
  F.obj.traverse(n=>{ if(n.userData.puppetBar) bar=n; if(n.userData.puppetString) strings.push(n); if(n.userData.puppetBead) beads.push(n);
    if(n.isMesh&&n.userData.fromModel&&n.visible){ const c=n.material.color; (/Cape|Hat|Helmet|Hood/.test(n.name)?cloth:wood).push([c.r,c.g,c.b]); } });
  const lum=([r,g,b])=>0.2126*r+0.7152*g+0.0722*b;
  o.woodOk=wood.length>0&&wood.every(c=>c[0]>c[1]&&c[1]>c[2]&&lum(c)>0.35&&lum(c)<0.85); o.wood=wood.slice(0,3);
  if(bar){ const bb=new THREE.Box3().setFromObject(bar); o.barTop=+bb.max.y.toFixed(2); } o.H=+F.height.toFixed(2);
  o.nStr=strings.length; o.nBead=beads.length;
  const ends=()=>strings.map(sx=>{ const a=sx.geometry.attributes.position; return [a.getX(1),a.getY(1),a.getZ(1)].map(v=>+v.toFixed(3)).join(","); }).join("|");
  const e0=ends(); F.act("1H_Melee_Attack_Slice_Diagonal",{once:true}); for(let i=0;i<6;i++) F.update(0.08); o.moved=ends()!==e0;
  const t0=performance.now(); const tk=setInterval(()=>F.update(0.05),50); await Promise.race([F.act("Hit_A",{once:true}),new Promise(r=>setTimeout(r,3000))]); clearInterval(tk); o.hitMs=performance.now()-t0;
  o.skel=!C.makeFigure({monster:"puppet_skeleton",model:"Rogue",palette:L.PALETTES.bone,scale:1}).placeholder;
  }catch(e){ o.err=String(e&&e.stack||e); } return o; });
ok(!pp.err&&pp.ids.length===6&&pp.ready,"꼭두각시 6종 로드",pp);
ok(pp.woodOk,"꼭두각시 몸은 나무색",pp.wood);
ok(pp.barTop!=null&&pp.barTop<=pp.H+0.5&&pp.barTop>pp.H,"조종 막대: 머리 위, 키+0.5 이하",pp);
ok(pp.nStr>=3&&pp.nStr<=5&&pp.moved,"실 3~5줄, 몸을 따라 끝점이 움직임",pp);
ok(pp.nBead>=6,"관절 구슬 6개 이상",pp.nBead);
ok(pp.hitMs<2500&&pp.skel,"꼭두각시 동작·해골 꼭두각시",pp);
/* ---------- 종류별 타격 이펙트(2026-11-25): 참격=베기, 관통=찌르기, 타격=치기, 방어=막기, 회피=흘리기 ---------- */
await goStage();
const tf=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  const hit=(t,w)=>({aDie:{type:t},winner:"a",dmg:{unit:e,hp:1,stagger:1}});
  await S.play({kind:"one",a:{unit:a},target:e,steps:[hit("참격"),hit("관통"),hit("타격")]},{fast:true});
  const one=S.debug.typeFx.slice(), from=S.debug.typeFxFrom;
  const FX=await import("/js/stage/fx.js"); await FX.loadHitFx();   /* Blender 모델(hit-fx.glb)로 다시: 공격은 사서에서 시작 */
  S.debug.typeFxFrom=null; await S.play({kind:"one",a:{unit:a},target:e,steps:[hit("관통")]},{fast:true}); const from2=S.debug.typeFxFrom, model=FX.hitFxReady(), n1=S.debug.typeFx.length;
  await S.play({kind:"clash",a:{unit:a},b:{unit:e},target:e,steps:[{aDie:{type:"참격"},bDie:{type:"방어"},winner:"b",bResult:"block"},{aDie:{type:"타격"},bDie:{type:"회피"},winner:"b",bResult:"evade"},{aDie:{type:"관통"},bDie:{type:"관통"},winner:"tie",aResult:"draw",bResult:"draw"}]},{fast:true});
  const two=S.debug.typeFx.slice(n1);
  const t0=performance.now(); while(S.debug.typeFxLive>0&&performance.now()-t0<6000) await new Promise(r=>setTimeout(r,50));   /* 느린 swiftshader 는 프레임이 띄엄띄엄 → 시간 상한만 */
  return {one,two,live:S.debug.typeFxLive,from,from2,a,model}; });
ok(JSON.stringify(tf.one)==='["참격","관통","타격"]',"맞을 때 공격 종류별 이펙트",tf);
ok(JSON.stringify(tf.two)==='["방어","회피"]',"막기·흘리기 이펙트, 비김엔 없음",tf);
ok(tf.live===0,"이펙트가 끝나면 남지 않음",tf.live);
ok(tf.from===tf.a&&tf.from2===tf.a&&tf.model,"공격 이펙트는 공격자(사서) 기준으로 시작(2026-12-18)",tf);
/* ---------- 타격감(2026-12-23): 이펙트가 먼저 출발해 닿는 순간 맞음, 피해만큼 밀려남, 사이가 벌어져도 화면 안, 건너뛰면 끝자리로 ---------- */
await goStage();
const im=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy"), o={};
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria); await new Promise(r=>setTimeout(r,500));
  const E=S.figure(e.id), x=()=>E.obj.position.x, ev=(...L)=>({kind:"one",a:{unit:a},target:e.id,win:"ally",steps:L.map(k=>({aDie:{type:"참격"},winner:"a",dmg:{unit:e.id,hp:Math.ceil(e.maxHp*k),stagger:1}}))});
  const settle=()=>new Promise(r=>setTimeout(r,900)); let x0=x();
  await S.play(ev(0.02)); await settle(); o.light=x()-x0; 
  x0=x(); await S.play(ev(0.3)); await settle(); o.heavy=x()-x0; o.kick=S.debug.kick;
  for(let i=0;i<4;i++) await S.play(ev(0.3,0.3,0.3),{fast:true}); await settle(); o.far=x();
  await S.sceneEnd({fast:true}); o.back=x();
  const pr=S.play(ev(0.3)); let hit=false; for(let i=0;i<800&&!hit;i++){ await new Promise(r=>setTimeout(r,10)); hit=S.debug.hitClock.at(-1).hit&&S.debug.knock.n>=15; } S.finishNow(); await pr; const x1=x(); await settle(); o.skip=Math.abs(x()-x1); o.n=S.debug.knock.n; o.order=S.debug.hitClock.every(c=>c.fx<=c.hit); o.lead=(await import("/js/stage/fx.js")).HIT_LEAD; return o; });
ok(im.order&&im.lead.참격>=60&&im.lead.관통>=60&&im.lead.타격>0,"공격 이펙트가 맞는 순간보다 먼저 출발(정확한 간격은 shot.mjs hit: 의 가짜 시계로 봄)",im);
ok(im.light>0.05&&im.heavy>im.light*2,"피해가 클수록 멀리 밀려남",im);
ok(im.kick>0.1,"맞은 방향으로 화면 반동",im.kick);
ok(im.far<=im.back+0.65,"계속 맞아도 제자리에서 너무 멀어지지 않음",im);
ok(im.skip<0.001,"건너뛰면 밀려남도 바로 끝",im);
/* ---------- 사서 기본 전투 몸동작(2026-12-04): 참격·관통·타격·막기·회피가 각각 다름 ---------- */
await goStage();
const lm=await p.evaluate(async()=>{ const o={}; try{
  const M=await import("/js/stage/moves.js"), C=await import("/js/stage/characters.js"), L=await import("/js/stage/looks.js"); await C.loadCharacters();
  const look=L.lookOf({side:"ally",libId:"kyu"},null,null), F=C.makeFigure(look); o.body=!!F.body;
  /* 가짜 tween: 각 구간을 k=0..1 열 번에 나눠 바로 부름 → 구간마다 최대 몸 변화 */
  const sig=async(kind,result)=>{ const pk={z:0,y:0,x:0,ry:0}; const tw=async(ms,fn)=>{ for(let i=0;i<=10;i++){ fn(i/10); const b=F.body; pk.z=Math.abs(b.position.z)>Math.abs(pk.z)?b.position.z:pk.z; pk.y=Math.max(pk.y,b.position.y); pk.x=Math.max(pk.x,Math.abs(b.position.x)); pk.ry=Math.max(pk.ry,Math.abs(b.rotation.y)); } };
    await M.libMove(F,kind,{tween:tw,lead:300,speed:1,clip:M.LIB_CLIP[kind],result,side:1}); const b=F.body;
    pk.rest=b.position.length()+Math.abs(b.rotation.x)+Math.abs(b.rotation.y)+Math.abs(b.rotation.z)+Math.abs(b.scale.y-1); for(const k in pk) pk[k]=+pk[k].toFixed(2); return pk; };
  o.s={참격:await sig("참격"),관통:await sig("관통"),타격:await sig("타격"),방어:await sig("방어","block"),회피:await sig("회피","evade"),회피miss:await sig("회피","lose")};
  o.clips=Object.values(M.LIB_CLIP).filter(n=>!C.clipNames||C.clipNames().includes(n));
  }catch(e){ o.err=String(e&&e.stack||e); } return o; });
{ const s=lm.s||{};
  ok(!lm.err&&lm.body,"사서 꼬마에 몸동작용 body",lm);
  ok(s.참격&&s.참격.ry>=0.9&&s.관통.z>=0.4&&s.타격.y>=0.3&&s.방어.z<=-0.15&&s.회피.x>=0.4,"종류마다 다른 몸동작(참격 비틀기·관통 돌진·타격 뛰어 찍기·막기 밀림·회피 옆걸음)",s);
  ok(s.참격.ry>s.관통.ry&&s.관통.z>s.참격.z&&s.타격.y>s.관통.y&&s.회피.x>s.방어.x,"동작끼리 서로 안 겹침",s);
  ok(s.회피miss&&s.회피miss.x<0.1,"못 피하면 옆걸음 없음",s.회피miss);
  ok(Object.values(s).every(v=>v.rest===0),"끝나면 몸이 제자리",s); }
/* 실제 교환: 사서 주사위 종류마다 libMove, 끝나면 몸 제자리 */
const lm2=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  await S.play({kind:"clash",a:{unit:a},b:{unit:e},target:e,steps:[{aDie:{type:"참격"},bDie:{type:"참격"},winner:"a",dmg:{unit:e,hp:1,stagger:1}},{aDie:{type:"관통"},bDie:{type:"관통"},winner:"a",dmg:{unit:e,hp:1,stagger:1}},{aDie:{type:"타격"},bDie:{type:"방어"},winner:"b",bResult:"block"},{aDie:{type:"방어"},bDie:{type:"참격"},winner:"a",aResult:"block"},{aDie:{type:"회피"},bDie:{type:"참격"},winner:"a",aResult:"evade"}]},{fast:true});
  const b=S.figure(a).body; return {kinds:S.debug.libMoves||[],rest:+(b.position.length()+Math.abs(b.rotation.y)).toFixed(3),enemyBody:!!S.figure(e).body}; });
ok(JSON.stringify(lm2.kinds)==='["참격","관통","타격","방어","회피"]'&&!lm2.enemyBody,"교환에서 사서만 단계마다 종류별 동작",lm2);
ok(lm2.rest===0,"교환이 끝나면 사서 몸 제자리",lm2);
/* ---------- 사서 전투 동작 다양화(2026-12-23): 종류마다 여러 동작, 이어서 같은 동작 없음, 닿는 순간 맞춤, 마무리는 큰 동작, 지면 튕김 ---------- */
await goStage();
const mvs=await p.evaluate(async()=>{ const o={bad:[]}; try{
  const M=await import("/js/stage/moves.js"), C=await import("/js/stage/characters.js"), L=await import("/js/stage/looks.js"); await C.loadCharacters();
  const F=C.makeFigure(L.lookOf({side:"ally",libId:"kyu"},null,null)), b=F.body, rest=()=>b.position.length()+Math.abs(b.rotation.x)+Math.abs(b.rotation.y)+Math.abs(b.rotation.z)+Math.abs(b.scale.y-1);
  o.n=Object.fromEntries(Object.entries(M.LIB_MOVES).map(([k,l])=>[k,l.length])); o.sync=[]; const act0=F.act;
  for(const [key,list] of Object.entries(M.LIB_MOVES)){ const kind=key.replace("_magic",""), result=kind==="방어"?"block":kind==="회피"?"evade":"win", sigs=new Set();
    for(const m of list){ const names=m.clip?[m.clip]:[m.clipL,m.clipR]; if(!names.every(n=>F.clipLen(n)>m.at)) o.bad.push(["clip",m.id]);
      for(const [lead,speed] of [[250,1],[480,1],[130,2.2]]) for(const res of [result,"lose","draw"]){ let T=0, begin=null, peak=[0,0,0]; F.act=(n,x)=>{ begin={t:T,...x}; };
        await M.libMove(F,kind,{move:m,lead,speed,result:res,side:1,tween:async(ms,fn)=>{ const t0=T; for(let i=1;i<=20;i++){ T=t0+ms*i/20; fn(i/20); const c=b.position.clone().set(0,0.62,0).applyEuler(b.rotation).add(b.position); [c.x,c.y-0.62,c.z].forEach((v,j)=>   /* 몸 가운데 기준(공중제비는 발이 위로 감) */
          { if(Math.abs(v)>Math.abs(peak[j])) peak[j]=v; }); } }});
        if(rest()>1e-6) o.bad.push(["rest",m.id,res]); if(peak.some(v=>Math.abs(v)>0.9)) o.bad.push(["far",m.id,peak]);
        if(res===result){ if(speed===1&&lead===480) sigs.add([m.clip||m.clipL,...m.wind,...m.hit].join()); const hitAt=begin?(begin.at||0)+(lead-begin.t)/1000*begin.speed:null; if(!begin||Math.abs(hitAt-m.at)>0.06) o.sync.push([m.id,lead,hitAt,m.at]); }
        else if(res==="lose"&&/참격|관통|타격/.test(kind)&&peak[2]>0.45) o.bad.push(["recoil",m.id,peak]); } }
    if(sigs.size!==list.length) o.bad.push(["same",key]); }
  F.act=act0;
  /* 고르기 */
  let seed=7; const rng=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const seq=(kind,q,n=60)=>{ const G={}; return Array.from({length:n},()=>M.pickMove(G,kind,{rng,...q}).id); };
  o.repeat=[]; o.cover={}; for(const [k,hand] of [["참격","slash"],["관통","pierce"],["관통","magic"],["타격","blunt"],["방어","slash"],["회피","slash"]]){ const q=seq(k,{hand,libId:"kyu"}); q.forEach((x,i)=>{ if(i&&x===q[i-1]) o.repeat.push([k,x]); }); o.cover[k+hand]=new Set(q).size; }
  o.big=seq("타격",{hand:"slash",big:true},8).every(id=>M.LIB_MOVES.타격.find(m=>m.id===id).big); o.noBig=seq("타격",{hand:"slash"}).every(id=>!M.LIB_MOVES.타격.find(m=>m.id===id).big);
  o.magic=seq("관통",{hand:"magic"}).every(id=>id.startsWith("cast")); o.hands=!seq("참격",{hand:"magic"}).includes("slash-wide");
  o.fav=new Set(["kyu","lib2","lib3","lib4","lib5"].map(id=>["참격","타격","관통","방어","회피"].map(k=>seq(k,{hand:"slash",libId:id},1)[0]).join())).size;
  }catch(e){ o.err=String(e&&e.stack||e); } return o; });
ok(!mvs.err&&mvs.n&&mvs.n.참격>=7&&mvs.n.관통>=6&&mvs.n.관통_magic>=6&&mvs.n.타격>=7&&mvs.n.방어>=4&&mvs.n.회피>=5,"종류마다 동작 여러 개",mvs.err||mvs.n);
ok(mvs.bad&&!mvs.bad.length,"모든 동작: 클립 있음·서로 다름·끝나면 제자리·너무 멀리 안 감·지면 덜 나아감",mvs.bad);
ok(mvs.sync&&!mvs.sync.length,"클립의 닿는 순간이 맞는 순간과 같음(±0.06초)",mvs.sync);
ok(mvs.repeat&&!mvs.repeat.length,"같은 동작이 이어지지 않음",mvs.repeat);
ok(mvs.cover&&mvs.cover.참격slash===5&&mvs.cover.관통pierce===4&&mvs.cover.관통magic===4&&mvs.cover.타격blunt===5&&mvs.cover.방어slash===4&&mvs.cover.회피slash===5,"보통 동작이 골고루 다 나옴",mvs.cover);
ok(mvs.big&&mvs.noBig&&mvs.magic&&mvs.hands,"마무리는 큰 동작만·보통은 큰 동작 없음·마법 손은 쏘기·무기 갈래 지킴",mvs);
ok(mvs.fav>=4,"사서마다 먼저 꺼내는 동작이 다름",mvs.fav);
/* 연타(2026-12-24): 공격이 이어진 책장은 두 동작이 한 벌 */
const cb=await p.evaluate(async()=>{ const o={bad:[],sync:[]}; try{
  const M=await import("/js/stage/moves.js"), C=await import("/js/stage/characters.js"), L=await import("/js/stage/looks.js"); await C.loadCharacters();
  const F=C.makeFigure(L.lookOf({side:"ally",libId:"kyu"},null,null)), b=F.body, act0=F.act, K=["참격","관통","타격"], ids=Object.values(M.COMBOS).flat().map(c=>c.id);
  o.missing=[]; for(const x of K) for(const y of K) for(const hand of ["slash","magic"]){ const m=k=>k==="관통"&&hand==="magic"?"관통_magic":k; if((M.COMBOS[m(x)+">"+m(y)]||[]).length<2) o.missing.push(m(x)+">"+m(y)); }
  if(new Set(ids).size!==ids.length||Object.values(M.LIB_MOVES).flat().some(m=>ids.includes(m.id))) o.bad.push(["id"]);
  for(const [key,list] of Object.entries(M.COMBOS)){ const [k1,k2]=key.split(">"), kind=k2.replace("_magic","");
    for(const c of list){ const first=M.LIB_MOVES[k1].find(m=>m.id===c.first); if(!first||first.big||first.hands||first.clip===c.clip||!(F.clipLen(c.clip)>c.at)){ o.bad.push(["first",c.id]); continue; }
      for(const [lead,speed] of [[480,1],[280,1],[125,2.2]]) for(const res of ["win","lose"]){ let T=0, begin=null, far=0, jump=0, prev=null; F.act=(n,x)=>{ begin={t:T,n,...x}; }; F._libPose=first.hit;
        await M.libMove(F,kind,{move:c,lead,speed,result:res,side:1,tween:async(ms,fn)=>{ const t0=T; for(let i=1;i<=40;i++){ T=t0+ms*i/40; fn(i/40); if(!prev) jump=b.position.distanceTo({x:first.hit[2],y:first.hit[1],z:first.hit[0]}); prev=1; const v=b.position.clone().set(0,0.62,0).applyEuler(b.rotation).add(b.position); far=Math.max(far,Math.abs(v.x),Math.abs(v.y-0.62),Math.abs(v.z)); } }});
        if(b.position.length()+Math.abs(b.rotation.x)+Math.abs(b.rotation.y)+Math.abs(b.rotation.z)+Math.abs(b.scale.y-1)>1e-6) o.bad.push(["rest",c.id,res]); if(far>0.9) o.bad.push(["far",c.id,far]); if(jump>0.12) o.bad.push(["jump",c.id,jump]);
        const at=begin&&(begin.at||0)+(lead-begin.t)/1000*begin.speed; if(!begin||begin.n!==c.clip||Math.abs(at-c.at)>0.06) o.sync.push([c.id,lead,at,c.at]); } } }
  F.act=act0; const G={}, q=Array.from({length:12},()=>M.pickCombo(G,"참격","타격",{hand:"slash"}).next.id); o.kinds=new Set(q).size; o.repeat=q.some((x,i)=>i&&x===q[i-1]); o.guard=M.pickCombo(G,"참격","방어",{hand:"slash"});
  Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id, S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U,Game.data.GUEST_BY.beccaria);
  const win=t=>({aDie:{type:t},bDie:{type:"참격"},winner:"a",aResult:"win",bResult:"lose",dmg:{unit:e,hp:1,stagger:1}}), lost=t=>({...win(t),winner:"b",aResult:"lose",bResult:"win",dmg:{unit:a,hp:1,stagger:1}});
  const run=async steps=>{ const n=(S.debug.libMoveIds||[]).length; await S.play({kind:"clash",a:{unit:a},b:{unit:e},target:e,steps},{fast:true}); return S.debug.libMoveIds.slice(n); }, all=Object.values(M.COMBOS).flat(), is=x=>x.startsWith("combo-");
  const two=await run([win("참격"),win("타격")]); o.pair=all.some(c=>c.first===two[0]&&c.id===two[1]); o.three=(await run([win("참격"),win("관통"),win("타격")])).map(is); o.broken=(await run([lost("참격"),win("타격")])).map(is); o.mixed=(await run([win("참격"),win("방어"),win("타격")])).map(is);
  }catch(e){ o.err=String(e&&e.stack||e); } return o; });
ok(!cb.err&&!cb.missing.length&&!cb.bad.length,"연타: 모든 조합에 2벌 이상, 첫 동작에서 튀지 않고 이어짐·끝나면 제자리",cb);
ok(!cb.err&&!cb.sync.length,"연타: 이어지는 클립도 맞는 순간에 닿음",cb.sync);
ok(cb.kinds===3&&!cb.repeat&&cb.guard===null,"연타: 번갈아 나옴, 수비 주사위와는 안 묶임",cb);
ok(cb.pair&&JSON.stringify([cb.three,cb.broken,cb.mixed])==="[[false,true,true],[false,false],[false,false,false]]","교환: 공격이 이어지면 한 벌, 셋이면 끝까지, 앞에서 지거나 수비가 끼면 끊김",cb);
const mvr=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id, o={};
  const M=await import("/js/stage/moves.js"), S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  const hit=t=>({aDie:{type:t},bDie:{type:"참격"},winner:"a",aResult:"win",bResult:"lose",dmg:{unit:e,hp:1,stagger:1}}), lost={aDie:{type:"참격"},bDie:{type:"참격"},winner:"b",aResult:"lose",bResult:"win",dmg:{unit:a,hp:1,stagger:1}}, big=id=>[...Object.values(M.LIB_MOVES),...Object.values(M.COMBOS)].flat().find(m=>m.id===id).big===true;
  const run=async(steps,x={},opt={fast:true})=>{ const n=(S.debug.libMoveIds||[]).length; await S.play({kind:"clash",a:{unit:a},b:{unit:e},target:e,steps,...x},opt); return S.debug.libMoveIds.slice(n).map(big); };
  o.two=await run([hit("참격"),hit("참격")]); o.one=await run([hit("타격")]); o.lost=await run([hit("참격"),lost]); o.kill=await run([hit("타격")],{result:{dead:[e]}});
  const b=S.figure(a).body, z=()=>+(b.position.length()+Math.abs(b.rotation.x)+Math.abs(b.rotation.y)+Math.abs(b.scale.y-1)).toFixed(3); o.rest=z();
  const e2=U.filter(u=>u.side==="enemy")[1].id, pr=S.play({kind:"clash",a:{unit:a},b:{unit:e2},target:e2,steps:[{...hit("타격"),dmg:{unit:e2,hp:1,stagger:1}},{...hit("참격"),dmg:{unit:e2,hp:1,stagger:1}}]},{}); const t0=performance.now(); let moved=0; while(performance.now()-t0<3000){ await new Promise(r=>setTimeout(r,15)); moved=Math.max(moved,z()); if(moved>0.2) break; }
  o.moved=moved>0.2; S.finishNow(); await pr; await new Promise(r=>setTimeout(r,60)); o.skip=z(); return o; });
ok(JSON.stringify([mvr.two,mvr.one,mvr.lost,mvr.kill])==="[[false,true],[false],[false,true],[true]]","큰 동작: 연타의 끝(져도 이어서 휘두르다 튕김)·쓰러뜨릴 때만",mvr);
ok(mvr.rest===0&&mvr.moved&&mvr.skip===0,"교환 뒤·건너뛰기 뒤 사서 몸 제자리",mvr);
/* ---------- 전용 책장 모션(2026-12-03): 등 뒤의 거울 = 뒤돌아 웅크려 등의 거울로 막기, 끝나면 원래 방향 ---------- */
await goStage();
const mv=await p.evaluate(async()=>{ const s=__studyGame.save; s.pageCounts=Object.assign(s.pageCounts||{},Object.fromEntries(__studyGame.data.COMBAT_PAGES.filter(x=>!x.starter&&!x.exclusiveKey&&x.rarity==="R").slice(0,4).map(x=>[x.id,2])));   /* 장서복 10벌 = 책장도 더 가짐(사서 셋 덱 6장 이상) */ s.unlockedKeyIds=Game.data.KEY_PAGES.map(k=>k.id); __studyGame.libs.sync(s); __studyGame.libs.equipKey(s,"kyu","deception-coat");
  Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally"&&u.libId==="kyu").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U,Game.data.GUEST_BY.beccaria);
  const F=S.figure(a), wait=ms=>new Promise(r=>setTimeout(r,ms)), wrap=x=>Math.abs(Math.atan2(Math.sin(x),Math.cos(x)));
  const ev=card=>({kind:"clash",a:{unit:e,card:"x"},b:{unit:a,card},target:a,steps:[{aDie:{type:"참격"},bDie:{type:"방어"},winner:"b",bResult:"block"}]});
  const o={mirror:!!(F.parts&&F.parts.mirror)};
  /* 보통 속도: 도중에 거의 반 바퀴, 끝나면 시작 방향 */
  let ry0=null, maxTurn=0; const off=S.onFrame?null:null;
  const pr=S.play(ev("mirror-turn"),{}); const t0=performance.now();
  while(performance.now()-t0<4000){ await wait(20); if(S.debug.special&&S.debug.special.live&&ry0===null) ry0=S.debug.special.ry0; if(ry0!==null) maxTurn=Math.max(maxTurn,wrap(F.obj.rotation.y-ry0)); if(S.debug.special&&!S.debug.special.live&&ry0!==null) break; }
  await pr; o.normal={maxTurn:+maxTurn.toFixed(2), end:+wrap(F.obj.rotation.y-ry0).toFixed(3), sy:+(F.obj.scale.y/F.obj.scale.x).toFixed(3), n:S.debug.special&&S.debug.special.n, flash:S.debug.special&&S.debug.special.flash};
  /* 빨리 감기 */
  await S.play(ev("mirror-turn"),{fast:true}); o.fast={end:+wrap(F.obj.rotation.y-S.debug.special.ry0).toFixed(3), live:S.debug.special.live};
  /* 건너뛰기: 돌던 중에 finishNow */
  const p2=S.play(ev("mirror-turn"),{}); const t1=performance.now(); while(!(S.debug.special.live)&&performance.now()-t1<4000) await wait(10); await wait(60); S.finishNow(); await p2; await wait(50);
  o.skip={end:+wrap(F.obj.rotation.y-S.debug.special.ry0).toFixed(3), live:S.debug.special.live, sy:+(F.obj.scale.y/F.obj.scale.x).toFixed(3)};
  /* 일반 방어 책장은 그대로 Block_Hit */
  const n0=S.debug.special.n; const p3=S.play(ev("screening-gap"),{}); let cur=null; const t2=performance.now(); while(performance.now()-t2<4000){ await wait(20); if(F.current==="Block_Hit"){ cur="Block_Hit"; break; } } await p3; o.plain={cur, special:S.debug.special.n-n0};
  Game.battle.leave(); return o; });
ok(mv.mirror,"위계와 위력 장서복: 등에 거울(F.parts.mirror)",mv);
ok(mv.normal.maxTurn>2.6&&mv.normal.end<0.05&&Math.abs(mv.normal.sy-1)<0.01&&mv.normal.n>=1&&mv.normal.flash>=1,"등 뒤의 거울 막기: 거의 반 바퀴 돌았다가 원래 방향·크기로, 거울 번쩍",mv.normal);
ok(mv.fast.end<0.05&&mv.fast.live===false,"빨리 감기도 끝나면 원래 방향",mv.fast);
ok(mv.skip.end<0.05&&mv.skip.live===false&&Math.abs(mv.skip.sy-1)<0.01,"도중에 건너뛰어도 원래 방향·크기",mv.skip);
ok(mv.plain.cur==="Block_Hit"&&mv.plain.special===0,"일반 방어 책장은 Block_Hit 그대로",mv.plain);
/* ---------- 전용 책장 모션(2026-12-21): 신뢰 구간 = 한 바퀴 굴러 막고 한 번 더 튀어 오름, 끝나면 원래 방향·높이·크기 ---------- */
await goStage();
const iv=await p.evaluate(async()=>{ const s=__studyGame.save; s.unlockedKeyIds=Game.data.KEY_PAGES.map(k=>k.id); __studyGame.libs.sync(s); __studyGame.libs.equipKey(s,"kyu","sampling-coat");
  Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally"&&u.libId==="kyu").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U,Game.data.GUEST_BY.beccaria);
  const F=S.figure(a), wait=ms=>new Promise(r=>setTimeout(r,ms)), wrap=x=>Math.abs(Math.atan2(Math.sin(x),Math.cos(x)));
  const ev=card=>({kind:"clash",a:{unit:e,card:"x"},b:{unit:a,card},target:a,steps:[{aDie:{type:"참격"},bDie:{type:"방어"},winner:"b",bResult:"block"}]});
  const y0=F.obj.position.y, o={}; let seen=0;
  const pr=S.play(ev("confidence-interval"),{}); const t0=performance.now();
  while(performance.now()-t0<4000){ await wait(20); if(S.debug.special.live&&S.debug.special.card==="confidence-interval") seen++; else if(seen) break; }
  await pr; o.normal={seen, end:+wrap(F.obj.rotation.y-S.debug.special.ry0).toFixed(3), dy:+(F.obj.position.y-y0).toFixed(3), sy:+(F.obj.scale.y/F.obj.scale.x).toFixed(3), flash:S.debug.special.flash};
  const p2=S.play(ev("confidence-interval"),{}); const t1=performance.now(); while(!S.debug.special.live&&performance.now()-t1<4000) await wait(10); await wait(80); S.finishNow(); await p2; await wait(50);
  o.skip={end:+wrap(F.obj.rotation.y-S.debug.special.ry0).toFixed(3), dy:+(F.obj.position.y-y0).toFixed(3), live:S.debug.special.live};
  Game.battle.leave(); return o; });
ok(iv.normal.seen>3/SLOW&&iv.normal.end<0.05&&Math.abs(iv.normal.dy)<0.01&&Math.abs(iv.normal.sy-1)<0.01&&iv.normal.flash>=1,"신뢰 구간 막기: 한 바퀴 돌고 번쩍, 끝나면 원래 방향·높이·크기",iv.normal);
ok(iv.skip.end<0.05&&Math.abs(iv.skip.dy)<0.01&&iv.skip.live===false,"신뢰 구간: 도중에 건너뛰어도 원래대로",iv.skip);
/* ---------- 전용 책장 모션(2026-12-24): 안개 속의 한 걸음 = 발밑을 비추고 디딘 뒤 출렁임이 잦아듦, 끝나면 원래 방향·높이·크기 ---------- */
await goStage();
const sf=await p.evaluate(async()=>{ const s=__studyGame.save; s.unlockedKeyIds=Game.data.KEY_PAGES.map(k=>k.id); __studyGame.libs.sync(s); __studyGame.libs.equipKey(s,"kyu","descent-coat");
  Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally"&&u.libId==="kyu").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U,Game.data.GUEST_BY.beccaria);
  const F=S.figure(a), wait=ms=>new Promise(r=>setTimeout(r,ms)), wrap=x=>Math.abs(Math.atan2(Math.sin(x),Math.cos(x)));
  const ev=card=>({kind:"clash",a:{unit:e,card:"x"},b:{unit:a,card},target:a,steps:[{aDie:{type:"참격"},bDie:{type:"방어"},winner:"b",bResult:"block"}]});
  const y0=F.obj.position.y, o={}; let seen=0;
  const pr=S.play(ev("step-in-fog"),{}); const t0=performance.now();
  while(performance.now()-t0<4000){ await wait(20); if(S.debug.special.live&&S.debug.special.card==="step-in-fog") seen++; else if(seen) break; }
  await pr; o.normal={seen, end:+wrap(F.obj.rotation.y-S.debug.special.ry0).toFixed(3), dy:+(F.obj.position.y-y0).toFixed(3), sy:+(F.obj.scale.y/F.obj.scale.x).toFixed(3), flash:S.debug.special.flash};
  const p2=S.play(ev("step-in-fog"),{}); const t1=performance.now(); while(!S.debug.special.live&&performance.now()-t1<4000) await wait(10); await wait(80); S.finishNow(); await p2; await wait(50);
  o.skip={end:+wrap(F.obj.rotation.y-S.debug.special.ry0).toFixed(3), dy:+(F.obj.position.y-y0).toFixed(3), live:S.debug.special.live};
  Game.battle.leave(); return o; });
ok(sf.normal.seen>3/SLOW&&sf.normal.end<0.05&&Math.abs(sf.normal.dy)<0.01&&Math.abs(sf.normal.sy-1)<0.01&&sf.normal.flash>=1,"안개 속의 한 걸음 막기: 등불 번쩍, 끝나면 원래 방향·높이·크기",sf.normal);
ok(sf.skip.end<0.05&&Math.abs(sf.skip.dy)<0.01&&sf.skip.live===false,"안개 속의 한 걸음: 도중에 건너뛰어도 원래대로",sf.skip);
/* ---------- 사서 크기(2026-12-03): 꼬마 셋 같은 키, 머리 크기가 손님 KayKit 머리와 비슷 ---------- */
await goStage();
const ls=await p.evaluate(async()=>{ const C=await import("/js/stage/characters.js"), L=await import("/js/stage/looks.js"), THREE=await import("three"); await C.loadCharacters();
  const box=F=>{ F.obj.updateMatrixWorld(true); const b=new THREE.Box3(); F.obj.traverse(n=>{ if(n.isSkinnedMesh&&n.visible&&!/:outline$/.test(n.name)) { let v=true; for(let x=n;x;x=x.parent) if(!x.visible) v=false; if(v) b.expandByObject(n); } }); return +(b.max.y-b.min.y).toFixed(3); };
  const lib=id=>box(C.makeFigure(L.lookOf({side:"ally",libId:id},null,null)));
  const raw=m=>{ const F=C.makeFigure({model:m,palette:L.PALETTES.teal,scale:1,librarian:false}); F.obj.updateMatrixWorld(true); const b=new THREE.Box3().setFromObject(F.obj); return +(b.max.y-b.min.y).toFixed(3); };
  return {kyu:lib("kyu"),lib2:lib("lib2"),lib3:lib("lib3"),knightRaw:raw("Knight")}; });
ok(ls.kyu&&Math.abs(ls.lib2-ls.kyu)<0.08&&Math.abs(ls.lib3-ls.kyu)<0.08,"사서 셋의 키가 같음(머리카락 차이만)",ls);
ok(ls.kyu>=1.2&&ls.kyu<=1.6&&ls.knightRaw>ls.kyu,"꼬마 키 1.2~1.6, 손님(기사)보다 작음",ls);
/* ---------- 최후의 일격(2026-11-26): 전투를 끝내는 한 방에 슬로우 + 화면 충격파 셰이더 ---------- */
await goStage();
const fin=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, es=U.filter(u=>u.side==="enemy").map(u=>u.id);
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  const ev=e=>({kind:"one-sided",a:{unit:a},target:e,steps:[{aDie:{type:"타격"},winner:"a",dmg:{unit:e,hp:99,stagger:0}}],result:{dead:[e],staggered:[]}});
  const o={};
  await S.play(ev(es[0]),{}); o.normal={n:S.debug.finisher.n,waveFrames:S.debug.finisher.waveFrames};
  let minScale=1, waveSeen=false; const watch=setInterval(()=>{ minScale=Math.min(minScale,S.timeScale()); if(S.debug.finisher.wave) waveSeen=true; },16);
  const t0=performance.now(); await S.play(ev(es[1]),{final:true}); o.ms=performance.now()-t0; clearInterval(watch);
  await new Promise(r=>setTimeout(r,400));
  o.final={n:S.debug.finisher.n,waveFrames:S.debug.finisher.waveFrames,minScale,waveSeen,waveAfter:!!S.debug.finisher.wave,scaleAfter:S.timeScale()};
  /* 빨리 감기: 슬로우 없이 짧게 */
  await S.setUnits(U, Game.data.GUEST_BY.beccaria); minScale=1; const w2=setInterval(()=>{ minScale=Math.min(minScale,S.timeScale()); },16);
  const t1=performance.now(); await S.play(ev(es[2]),{final:true,fast:true}); o.fastMs=performance.now()-t1; clearInterval(w2); o.fastMin=minScale; o.fastN=S.debug.finisher.n;
  return o; });
ok(fin.normal.n===0&&fin.normal.waveFrames===0,"보통 쓰러짐엔 최후의 일격 연출 없음",fin);
ok(fin.final.n===1&&fin.final.waveFrames>0&&fin.final.minScale<=0.25,"최후의 일격: 슬로우(≤0.25배) + 충격파 셰이더",fin.final);
ok(!fin.final.waveAfter&&fin.final.scaleAfter===1,"끝나면 충격파·슬로우 정리",fin.final);
ok(fin.fastN===2&&fin.fastMin>=0.99&&fin.fastMs<2500,"빨리 감기: 충격파만 짧게, 슬로우 없음",fin);
/* ---------- 층별 무대 세트(2026-12-04): 세트마다 생김새가 다르고, 커튼 없음, 풋라이트·핀 조명, 빛 수 같음, 그리기 예산 ---------- */
await goStage();
const th=await p.evaluate(async()=>{ const S=await __stageMod.createStage(document.getElementById("stage")); const o={sets:{}};
  const {SET_KINDS}=await import("/js/stage/sets/index.js"); o.kinds=SET_KINDS.slice();
  for(const k of SET_KINDS){ S.setFloor({kind:k,accent:"#d9a35a",props:["scales","candles"]}); await S.debug.kkReady; const w=S.scene.getObjectByName("world"), n=x=>w.getObjectByName(x);
    S.renderer.info.autoReset=true; S.renderer.render(S.scene,S.camera);
    let pl=0; S.scene.traverse(x=>{ if(x.isPointLight) pl++; });
    let tris=0; const set=n("set:"+k); set&&set.traverse(x=>{ if(x.isMesh&&x.geometry){ const c=(x.geometry.index?x.geometry.index.count:x.geometry.attributes.position.count)/3; tris+=c*(x.isInstancedMesh?x.count:1); } });
    o.sets[k]={kind:S.debug.kind, set:!!set, curtains:!!(n("curtainL")||n("curtainR")||n("valance")), foot:(n("footlights")||{}).count||0, pool:!!n("spotPool"), books:(n("books")||{}).count||0,
      lights:pl, calls:S.renderer.info.render.calls, tris:S.renderer.info.render.triangles, setTris:Math.round(tris), upd:S.debug.setUpdates, kk:set?set.children.filter(c=>c.name.startsWith("kk:")).length:0, art:!!n("floorArt"), shadow:!!n("groundShadows"), dress:set?set.children.filter(c=>/^dress[WSMCPG]$/.test(c.name)).length:0}; }
  /* 층을 여러 번 바꿔도 지오메트리·셰이더가 쌓이지 않음 */
  S.setFloor({kind:"archive",props:["scales","candles"]}); S.renderer.render(S.scene,S.camera); const g0=S.renderer.info.memory.geometries, p0=S.renderer.info.programs.length;
  for(let i=0;i<8;i++){ S.setFloor({kind:SET_KINDS[i%SET_KINDS.length],props:["scales","candles"]}); S.renderer.render(S.scene,S.camera); }
  S.setFloor({kind:"archive",props:["scales","candles"]}); S.renderer.render(S.scene,S.camera);
  o.geoGrow=S.renderer.info.memory.geometries-g0; o.progGrow=S.renderer.info.programs.length-p0; o.upd=S.debug.setUpdates;
  /* 가 본 무대로 돌아가면 셰이더를 새로 만들지 않는다(2026-12-24 최적화) + 요철은 싼 방식만 */
  const had=new Set(S.renderer.info.programs); o.reNew=0; for(const k of ["court","archive"]){ S.setFloor({kind:k,props:["scales","candles"]}); await S.debug.kkReady; S.renderer.render(S.scene,S.camera); for(const q of S.renderer.info.programs) if(!had.has(q)) o.reNew++; }
  o.dearBump=[]; S.scene.getObjectByName("world").traverse(x=>{ for(const m of [].concat(x.material||[])) if(m.bumpMap&&(!m.bumpScale||!/cheapBump/.test(m.customProgramCacheKey()))) o.dearBump.push(x.name); });
  return o; });
ok(th.reNew===0,"가 본 무대로 돌아갈 때 셰이더를 다시 만들지 않음",th.reNew); ok(!th.dearBump.length,"무대 요철은 cheapBump 만",th.dearBump);
ok(th.kinds.length===8,"세트 8종",th.kinds);
for(const k of th.kinds){ const t=th.sets[k];
  ok(t.kind===k&&t.set&&!t.curtains&&t.foot>=12&&t.pool&&t.books>=60,`${k}: 세트·풋라이트·핀 조명·책, 커튼 없음`,t);
  ok(t.calls<=45&&t.tris<=30000,`${k}: 그리기 호출 ≤45, 삼각형 ≤3만(KayKit 소품 포함)`,t);
  ok(t.art&&t.shadow&&t.dress>=3,`${k}: 바닥 문장·접지 그림자·조각 모델이 붙음`,t);
  ok(t.kk>=1,`${k}: KayKit 소품이 팩별로 합쳐져 붙음`,t);
  ok(t.lights===th.sets[th.kinds[0]].lights,`${k}: 빛 수가 다른 세트와 같음(셰이더 다시 안 만듦)`,t); }
ok(th.geoGrow<=2&&th.upd===1,"층을 바꿔도 지오메트리·움직임 함수가 쌓이지 않음",th);
/* ---------- 최후의 일격 멈칫 방지(2026-11-26 큐 양: 터지는 순간 렉): 그 순간 새 셰이더를 만들지 않고, 충격파는 첫 프레임부터 시작 ---------- */
await goStage();
const warm=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  await new Promise(r=>setTimeout(r,400));
  const progs=()=>S.renderer.info.programs.map(p=>p.name+"|"+p.cacheKey.length), p0=progs();
  await S.play({kind:"one-sided",a:{unit:a},target:e,steps:[{aDie:{type:"관통"},winner:"a",dmg:{unit:e,hp:99,stagger:0}}],result:{dead:[e],staggered:[]}},{final:true});
  const p1=progs(); return {n0:p0.length,n1:p1.length,newProgs:p1.filter(x=>!p0.includes(x)),firstK:S.debug.finisher.firstK,frames:S.debug.finisher.waveFrames}; });
ok(warm.newProgs.length===0,"최후의 일격(첫 쓰러짐) 동안 새 셰이더 컴파일 없음",warm);
ok(warm.frames>0&&warm.firstK!=null&&warm.firstK<0.2,"충격파는 첫 프레임에서 처음부터 그려짐(멈칫이 있어도 건너뛰지 않음)",warm);
/* ---------- 기프트 발동 빛(2026-12-12 큐 양: 자세히 안 보면 모를 만큼) ---------- */
await goStage();
const gl=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  await new Promise(r=>setTimeout(r,400));
  const progs=()=>S.renderer.info.programs.map(p=>p.name+"|"+p.cacheKey.length), p0=progs();
  const r1=S.giftGlint(a), r2=S.giftGlint(a), mid=S.debug.glinting(); await new Promise(r=>setTimeout(r,250)); const p1=progs();
  await new Promise(r=>setTimeout(r,1300)); const after=S.debug.glinting();
  return {r1,r2,mid,after,n:S.debug.giftGlints,bad:S.giftGlint("nope"),newProgs:p1.filter(x=>!p0.includes(x))}; });
ok(gl.r1&&!gl.r2&&gl.mid===1&&gl.n===1,"기프트 빛: 한 번, 겹쳐 불러도 하나",gl);
ok(gl.after===0&&gl.bad===false,"기프트 빛: 약 1초 뒤 사라짐, 모르는 유닛은 무시",gl);
ok(gl.newProgs.length===0,"기프트 빛 재질은 미리 데워짐",gl);
/* ---------- 연출 조립 세트(compose.js, 2026-12-23): 표로 짠 본보기를 아무 책장에 걸어 실제 교환으로 ---------- */
await goStage();
const cp=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria); await new Promise(r=>setTimeout(r,300));
  const CO=await import("/js/stage/compose.js"), {SAMPLE}=await import("/tests/fixtures/compose-sample.js"), id="turn-page"; CO.PAGE_RIGS[id]=CO.composeRig(SAMPLE);
  const progs=()=>S.renderer.info.programs.map(p=>p.name+"|"+p.cacheKey.length), p0=progs(), cues=[], E=S.figures.get(e), kids=()=>S.scene.getObjectByName("compose-rig");
  const ev={kind:"clash",a:{unit:a,card:id},b:{unit:e},target:e,win:"ally",steps:[{aDie:{type:"참격"},bDie:{type:"참격"},winner:"a",dmg:{unit:e,hp:2,stagger:1}},{aDie:{type:"방어"},bDie:{type:"관통"},winner:"b",dmg:{unit:a,hp:1,stagger:1}},{aDie:{type:"회피"},bDie:{type:"참격"},winner:"a",aResult:"evade"}],result:{dead:[],staggered:[]}};
  const t0=performance.now(); await S.play(ev,{onCue:n=>cues.push(n)}); const ms=performance.now()-t0, info={...S.debug.legendRig}; await new Promise(r=>setTimeout(r,1500)); const later={done:S.debug.legendRig.done,left:!!kids()};
  const t1=performance.now(); await S.play(ev,{fast:true}); const fastMs=performance.now()-t1;
  const pr=S.play(ev); await new Promise(r=>setTimeout(r,500)); S.finishNow(); await pr; const skip={done:S.debug.legendRig.done,left:!!kids(),frozen:(E.frozenUntil||0)>performance.now()};
  delete CO.PAGE_RIGS[id]; return {info,ms,fastMs,later,skip,cues,ghosts:S.debug.ghosts,newProgs:progs().filter(x=>!p0.includes(x)),errs:CO.composeErrors(SAMPLE),bad:CO.composeErrors({parts:{a:{shape:"none"}},beats:[[[0,"nope"],[0,"show",{part:"zz"}]]]}),
    all:Object.entries(CO.PAGE_RIGS).flatMap(([k,m])=>CO.composeErrors(m.spec||{}).map(x=>k+": "+x)),pages:Object.keys(CO.PAGE_RIGS).filter(k=>!Game.data.COMBAT_PAGES.some(p=>p.id===k))}; });
ok(cp.info.seals===3&&cp.info.ok===2&&cp.info.failed===1&&cp.info.locked&&cp.info.frozenMs>0,"조립 연출: 주사위마다 큐, 진 주사위 따로, 끝에 맺음",cp);
ok(cp.cues.includes("book")&&cp.ghosts>0,"조립 연출: 소리·잔상 큐",cp);
ok(cp.ms<6000*SLOW&&cp.fastMs<2000*SLOW,"조립 연출: 길이, 빨리 감기는 안 기다림",cp);
ok(cp.later.done&&!cp.later.left&&cp.skip.done&&!cp.skip.left&&!cp.skip.frozen,"조립 연출: 끝나거나 건너뛰면 남는 것 없음",cp);
ok(cp.newProgs.length===0,"조립 연출: 새 셰이더 없음",cp.newProgs);
ok(!cp.errs.length&&cp.bad.length===3&&!cp.all.length&&!cp.pages.length,"조립 표 검사: 틀린 큐·부품·모양을 잡고, 등록된 표는 멀쩡",{bad:cp.bad,all:cp.all,pages:cp.pages});
/* ---------- 전설 「세 갈래의 봉인」 장치(2026-12-10 큐 양: 주사위마다 같은 이펙트가 번쩍이고 끝나지 않게) ----------
   주사위 하나 = 봉인 띠 하나(이긴 주사위는 몸에 물려 상대 정지, 진 주사위는 부서짐) → 마지막에 자물쇠로 잠금 → 사라짐 */
await goStage();
const lg=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  const LG=await import("/js/stage/legend.js"); await LG.loadLegendModels(); await new Promise(r=>setTimeout(r,300));
  const progs=()=>S.renderer.info.programs.map(p=>p.name+"|"+p.cacheKey.length), p0=progs();
  const E=S.figures.get(e); let frozeSeen=0; const watch=setInterval(()=>{ if((E.frozenUntil||0)>performance.now()) frozeSeen++; },20);
  const ev={kind:"clash",a:{unit:a,card:"three-seals"},b:{unit:e},target:e,win:"ally",steps:[
    {aDie:{type:"참격"},bDie:{type:"참격"},winner:"a",dmg:{unit:e,hp:2,stagger:1}},
    {aDie:{type:"방어"},bDie:{type:"관통"},winner:"b",dmg:{unit:a,hp:1,stagger:1}},
    {aDie:{type:"회피"},bDie:{type:"참격"},winner:"a",aResult:"evade"}],result:{dead:[],staggered:[]}};
  const t0=performance.now(); await S.play(ev); const ms=performance.now()-t0; clearInterval(watch);
  const info={...S.debug.legendRig}; const p1=progs();
  await new Promise(r=>setTimeout(r,1500)); const doneLater=S.debug.legendRig.done;
  const t1=performance.now(); await S.play(ev,{fast:true}); const fastMs=performance.now()-t1;
  const pr=S.play(ev); await new Promise(r=>setTimeout(r,500)); S.finishNow(); await pr; const skip={done:S.debug.legendRig.done, frozen:(E.frozenUntil||0)>performance.now()};
  return {info,ms,fastMs,frozeSeen,doneLater,skip,newProgs:p1.filter(x=>!p0.includes(x)),geo:!!LG.LEGEND_RIGS["three-seals"]}; });
ok(lg.info.seals===3&&lg.info.ok===2&&lg.info.failed===1,"봉인: 주사위 셋 = 띠 셋(이긴 둘 물림, 진 하나 부서짐)",lg);
ok(lg.info.locked&&lg.frozeSeen>0&&lg.info.frozenMs>=700,"마지막에 자물쇠로 잠김 + 상대 동작 정지",lg);
ok(lg.ms>2400&&lg.ms<6000*SLOW,"전설 교환: 봉인 박자 + 잠금이 보일 만큼 길고, 너무 길지 않음",lg);
ok(lg.fastMs<2000*SLOW,"빨리 감기는 잠금을 기다리지 않음",lg);
ok(lg.doneLater&&lg.skip.done&&!lg.skip.frozen,"끝나면 장치가 치워지고, 건너뛰면 바로 치우고 정지도 풂",lg);
ok(lg.newProgs.length===0,"봉인 디졸브 재질은 미리 데워져 처음 쓸 때 셰이더를 새로 안 만듦",lg);
/* ---------- 전설 「밤에 들어 올린 것」 장치(2026-12-12): 착수(손이 내려와 보석을 쥠) → 기수(달까지 들어 올림) → 보름달 ---------- */
await goStage();
const ln=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally").id, e=U.find(u=>u.side==="enemy").id;
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("criminal-law")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  const LG=await import("/js/stage/legend.js"); await LG.loadLegendModels(); await new Promise(r=>setTimeout(r,300));
  const progs=()=>S.renderer.info.programs.map(p=>p.name+"|"+p.cacheKey.length), p0=progs();
  const E=S.figures.get(e); let frozeSeen=0; const watch=setInterval(()=>{ if((E.frozenUntil||0)>performance.now()) frozeSeen++; },20);
  const mk=w2=>({kind:"clash",a:{unit:a,card:"lifted-at-night"},b:{unit:e},target:e,win:"ally",steps:[
    {aDie:{type:"관통"},bDie:{type:"참격"},winner:"a",dmg:{unit:e,hp:2,stagger:1}},
    w2?{aDie:{type:"타격"},bDie:{type:"참격"},winner:"a",dmg:{unit:e,hp:2,stagger:1}}:{aDie:{type:"타격"},bDie:{type:"관통"},winner:"b",dmg:{unit:a,hp:1,stagger:1}}],result:{dead:[],staggered:[]}});
  const t0=performance.now(); await S.play(mk(true)); const ms=performance.now()-t0; clearInterval(watch);
  const info={...S.debug.legendRig}; const p1=progs();
  await new Promise(r=>setTimeout(r,1500)); const doneLater=S.debug.legendRig.done;
  await S.play(mk(false)); const lose={...S.debug.legendRig};
  const t1=performance.now(); await S.play(mk(true),{fast:true}); const fastMs=performance.now()-t1;
  const pr=S.play(mk(true)); await new Promise(r=>setTimeout(r,500)); S.finishNow(); await pr; const skip={done:S.debug.legendRig.done, frozen:(E.frozenUntil||0)>performance.now()};
  return {info,lose,ms,fastMs,frozeSeen,doneLater,skip,newProgs:p1.filter(x=>!p0.includes(x)),geo:!!LG.LEGEND_RIGS["lifted-at-night"]}; });
ok(ln.geo&&ln.info.seals===2&&ln.info.ok===2&&ln.info.gripped&&ln.info.lifted&&ln.info.full,"밤: 착수(쥠) → 기수(들어 올림) → 보름달",ln);
ok(ln.lose.lifted===false&&ln.lose.dropped&&ln.lose.full===false,"밤: 기수 주사위를 지면 보석이 떨어지고 보름달이 안 됨",ln.lose);
ok(ln.frozeSeen>0&&ln.info.frozenMs>=900,"밤: 쥘 때·보름달 때 상대 동작 정지",ln);
ok(ln.ms>2000&&ln.ms<6000*SLOW,"밤: 교환이 연출을 읽을 만큼 길고, 너무 길지 않음",ln);
ok(ln.fastMs<2000*SLOW,"밤: 빨리 감기는 맺음을 기다리지 않음",ln);
ok(ln.doneLater&&ln.skip.done&&!ln.skip.frozen,"밤: 끝나면 치워지고, 건너뛰면 바로 치우고 정지도 풂",ln);
ok(ln.newProgs.length===0,"밤: 달·손·보석·웅덩이 재질은 미리 데워져 셰이더를 새로 안 만듦",ln);
/* ---------- 감정 빛(2026-12-16 큐 양): 코인마다 발치에 빛이 떨어져 머물고, 막 끝에 발밑 고리로 빨려 듦 ---------- */
await goStage();
const em=await p.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const U=Game.battle.state.units, a=U.find(u=>u.side==="ally"), e=U.find(u=>u.side==="enemy");
  const S=await __stageMod.createStage(document.getElementById("stage")); S.setFloor(Game.data.floorStage("crime")); await S.setUnits(U, Game.data.GUEST_BY.beccaria);
  await new Promise(r=>setTimeout(r,400));
  const progs=()=>S.renderer.info.programs.map(p=>p.name+"|"+p.cacheKey.length), p0=progs(), key=()=>S.figures.get(a.id).ring.userData.emo;
  const k0=key(); a.emotionCharge=(a.emotionCharge||0)+3; a.emoPos=(a.emoPos||0)+2; a.emoNeg=(a.emoNeg||0)+1;
  const n=S.emoDrop(a.id,2,1), n0=S.emoDrop("nope",1,0), ne=S.emoDrop(e.id,0,0); S.syncEmotion(U); const kHeld=key();
  await new Promise(r=>setTimeout(r,700)); const rest=S.debug.emo(), p1=progs();
  const t0=performance.now(); await S.emoAbsorb({}); const ms=performance.now()-t0, k1=key(), after=S.debug.emo(), arrived=S.debug.emoArrived;
  /* 건너뛰기: 흡수 중 finishNow → 바로 끝 */
  a.emotionCharge+=2; S.emoDrop(a.id,2,0); await new Promise(r=>setTimeout(r,500)); const t1=performance.now(); const pr=S.emoAbsorb({}); await new Promise(r=>setTimeout(r,30)); S.finishNow(); await pr; const skipMs=performance.now()-t1;
  /* 막 중간의 finishNow(다음 교환 시작)는 바닥 빛을 치우지 않음 */
  S.emoDrop(a.id,1,0); S.finishNow(); const kept=S.debug.emo().orbs; await S.emoAbsorb({skip:true}); const skipNow=S.debug.emo().orbs;
  return {n,n0,ne,k0,kHeld,k1,rest,after,arrived,ms,skipMs,kept,skipNow,newProgs:p1.filter(x=>!p0.includes(x))}; });
ok(em.n===3&&em.n0===0&&em.ne===0&&em.rest.orbs===3,"감정 빛: 코인 수만큼 떨어지고 바닥에 머묾(모르는 유닛·0개는 무시)",em);
ok(em.kHeld===em.k0&&em.k1!==em.k0,"감정 빛: 고리는 흡수 전엔 그대로, 흡수 뒤 새 상태",em);
ok(em.after.orbs===0&&em.after.held.length===0&&em.arrived===3&&em.ms<3000,"감정 빛: 막 끝 흡수가 멈추지 않고 전부 고리로(연출 약 0.7초, 느린 소프트웨어 렌더 감안 3초)",em);
ok(em.skipMs<800&&em.kept===1&&em.skipNow===0,"감정 빛: 흡수 중 건너뛰기는 바로 끝, 막 중간 finishNow 는 바닥 빛을 그대로",em);
ok(em.newProgs.length===0,"감정 빛 재질은 미리 데워짐",em);
/* ---------- 아공간 핏빛 정원(2026-12-20): setPlace 로 세트가 바뀌었다 원래 층으로, 예산, 빨리 감기·건너뛰기 ---------- */
await goStage();
const pg=await p.evaluate(async()=>{ const o={}, S=await __stageMod.createStage(document.getElementById("stage")); const {SETS,SET_KINDS,PLACE_KINDS}=await import("/js/stage/sets/index.js");
  o.outside=!!SETS.garden&&!SET_KINDS.includes("garden")&&PLACE_KINDS.includes("garden");
  S.setFloor(Game.data.floorStage("crime")); o.base=S.debug.kind;
  let t=performance.now(); await S.setPlace("garden"); o.openMs=performance.now()-t; o.kind=S.debug.kind; o.place=S.place();
  const {loadGarden}=await import("/js/stage/sets/garden.js"); o.loaded=!!(await loadGarden()); await new Promise(r=>setTimeout(r,300));
  S.renderer.info.autoReset=true; S.renderer.render(S.scene,S.camera); o.calls=S.renderer.info.render.calls; o.tris=S.renderer.info.render.triangles;
  o.garden=!!S.scene.getObjectByName("garden")&&!!S.scene.getObjectByName("petals");
  await S.placeToll({pay:["없음"],fail:["없음"],burst:[{unit:"없음",hp:3}]},{fast:true});
  t=performance.now(); await S.setPlace(null,{fast:true}); o.closeMs=performance.now()-t; o.back=S.debug.kind; o.place2=S.place();
  t=performance.now(); await S.setPlace("garden",{skip:true}); await S.setPlace(null,{skip:true}); o.skipMs=performance.now()-t;
  await S.setPlace("garden",{skip:true}); S.setFloor(Game.data.floorStage("crime")); o.reset=S.place();
  return o; });
ok(pg.outside&&pg.base!=="garden","정원은 층 세트 목록 밖(PLACE_KINDS)",pg);
ok(pg.kind==="garden"&&pg.place==="garden"&&pg.loaded&&pg.garden,"setPlace: 무대가 정원으로(Blender 부품·꽃잎)",pg);
ok(pg.calls<=45&&pg.tris<=30000,"정원: 그리기 호출 ≤45, 삼각형 ≤3만",{calls:pg.calls,tris:pg.tris});
ok(pg.back===pg.base&&pg.place2===null,"setPlace(null): 원래 층 무대로",pg);
ok(pg.openMs>1400&&pg.closeMs<pg.openMs-500&&pg.skipMs<pg.closeMs,"박자: 보통 0.72초×2(+세트 짓기), 빨리 감기 짧게, 건너뛰기는 세트 짓기만",pg);
ok(pg.reset===null,"층을 새로 정하면 아공간 상태가 풀림",pg);
/* ---------- 아공간 확률의 방(2026-12-21): 키트 세트, 떠 있는 주사위, 예산 ---------- */
await goStage();
const pc=await p.evaluate(async()=>{ const o={}, S=await __stageMod.createStage(document.getElementById("stage")); const {SETS,SET_KINDS,PLACE_KINDS}=await import("/js/stage/sets/index.js");
  o.outside=!!SETS.chance&&!SET_KINDS.includes("chance")&&PLACE_KINDS.includes("chance");
  S.setFloor(Game.data.floorStage("ai")); o.base=S.debug.kind;
  await S.setPlace("chance",{fast:true}); o.kind=S.debug.kind; o.place=S.place();
  S.renderer.info.autoReset=true; S.renderer.render(S.scene,S.camera); o.calls=S.renderer.info.render.calls; o.tris=S.renderer.info.render.triangles;
  o.dice=0; S.scene.traverse(n=>{ if(n.name==="die") o.dice++; });
  await S.setPlace(null,{skip:true}); o.back=S.debug.kind;
  return o; });
ok(pc.outside&&pc.kind==="chance"&&pc.place==="chance"&&pc.dice>=5,"확률의 방: 층 세트 밖, setPlace 로 바뀜, 떠 있는 주사위",pc);
ok(pc.calls<=45&&pc.tris<=30000,"확률의 방: 그리기 호출 ≤45, 삼각형 ≤3만",{calls:pc.calls,tris:pc.tris});
ok(pc.back===pc.base,"확률의 방 → 원래 층 무대로",pc);
/* @@NEXT@@ */
ok(errs.filter(e=>!/Error creating WebGL context/.test(e)).length===0,"오류 없음 (nogl 페이지의 WebGL 생성 실패 로그는 의도)",errs);
console.log("fails",fails); await b.close(); server.close(); process.exit(fails?1:0);
