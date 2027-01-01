/* 3D 무대(js/stage) ①: 분위기·소품 setFloor, 그려짐, WebGL 없음, 캐릭터·복장, 책 소각, 중앙 홀, 오답 연출, 적 모델. 전투 연출·층 세트는 stage-fx.test.mjs */
import { ROOT, BASE, b, p, errs, ok, goStage, SLOW, finish } from "./lib/stage-page.mjs";
import { join } from "path";
/* ---------- Task 3: 무대·분위기·소품 ---------- */
await goStage();
const t3=await p.evaluate(async()=>{ const S=await __stageMod.createStage(document.getElementById("stage")); window.__S=S;
  S.setFloor(Game.data.floorStage("crime")); const a={ok:S.ok,kind:S.debug.kind,props:S.debug.props.slice()};
  { const t0=performance.now(); while(!S.debug.frames&&performance.now()-t0<4000) await new Promise(r=>setTimeout(r,50)); }   /* 느린 소프트웨어 GL 에선 층 셰이더 준비(warmFx)가 오래 걸려 첫 프레임이 늦다 */
  window.__noDraw=false; S.renderer.render(S.scene,S.camera); /* 그린 직후 같은 작업 안에서 읽어야 버퍼가 비어 있지 않다 */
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
  await p.evaluate(()=>{ window.__noDraw=false; return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))); }); await p.screenshot({path:join(ROOT,`shots/stage-units-${w}.png`)});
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
  window.__noDraw=false; S.renderer.render(S.scene,S.camera); const c=document.getElementById("stage"), g=document.createElement("canvas"); g.width=c.width; g.height=c.height; const x=g.getContext("2d"); x.drawImage(c,0,0);
  const d=x.getImageData(0,0,g.width,g.height).data; const set=new Set(); for(let i=0;i<d.length;i+=4*97) set.add(d[i]<<16|d[i+1]<<8|d[i+2]);
  return {lostFlag,lostFrames,resumed:S.debug.frames-f2,colors:set.size,after:S.debug.contextLost}; });
ok(cl.skip||(cl.lostFlag===true&&cl.lostFrames===0),"컨텍스트 손실 중엔 그리기 멈춤",cl);
ok(cl.skip||(cl.after===false&&cl.resumed>0&&cl.colors>20),"복구되면 다시 그려짐(검은 화면 아님)",cl);
/* ---------- 복장(장서복 look) → 자작 꼬마 사서(2026-12-03): 옷(top)·모자·망토(show)·손 물건(hand)·색·소품 ---------- */
const LOOK_RED=`{cloth:"#ff0000",top:"Mage",hand:"wand",show:["Mage_Hat"],props:[{name:"orb",bone:"hand.l"}]}`;
const kyuFig=`(S=>{ const u=Game.battle.state.units.find(u=>u.side==="ally"&&u.libId==="kyu"); return u&&S.figure(u.id); })`;
const probe=`(F=>{ if(!F) return null; const o=F.obj, n=k=>o.getObjectByName(k), rig=n("Rig"), hl=n("handslot.l")||n("handslotl");
  const props=[]; o.traverse(x=>{ if(/^prop:/.test(x.name)) props.push(x.name+"@"+(x.parent&&x.parent.name)); });
  const vis=rig?rig.children.filter(c=>!c.isBone&&c.visible&&!/:outline$|^Face_/.test(c.name)).map(c=>c.name).sort():[];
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
await p.evaluate(()=>{ window.__noDraw=false; return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))); }); await p.screenshot({path:join(ROOT,"shots/stage-library-390.png")});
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
    await new Promise(r=>setTimeout(r,750)); o.midPapers=S.debug.burn.papers; peak=Math.max(peak,o.midPapers); { const v=S.debug.burn.group.position.clone().project(S.camera); o.pos={x:+((v.x+1)/2).toFixed(3),y:+((1-v.y)/2).toFixed(3)}; }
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
ok(hb.kinds===10&&hb.hasHub&&hb.hub==="hall","중앙 홀은 층 세트 목록 밖(SET_KINDS 10종), SETS.hall 있음",hb);
ok(hb.set.kind==="hall"&&Array.isArray(hb.set.furnace)&&hb.set.furnace.length===3&&hb.set.fire,"중앙 홀: 화로·불꽃, debug.furnace = 입구 좌표",hb.set);
ok(hb.set.calls<=45&&hb.set.tris<=50000,"중앙 홀: 그리기 호출 ≤45, 삼각형 ≤5만(2026-12-24 리뉴얼, 전투가 없는 화면이라 층 세트보다 넉넉히)",hb.set);
ok(hb.models===5&&hb.spots===14&&hb.hit.length===0,"중앙 홀: 모델 5묶음이 붙고 사서 자리 14곳이 비어 있음",{m:hb.models,s:hb.spots,hit:hb.hit});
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
ok(lf.n===8&&lf.figs===8,"일상: 사서 8명이 홀에 나옴(자리 14곳 − 1까지)",lf);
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
  await new Promise(r=>setTimeout(r,1000)); for(let i=0;i<150&&!allies.every(id=>S.figure(id).current==="Idle");i++) await new Promise(r=>setTimeout(r,100));   /* 느린 기계에선 움찔 동작도 느리게 끝난다 */ o.b=count(); o.cur=allies.map(id=>S.figure(id).current); return o; });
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
ok(mf.n===101&&mf.np===6&&!(mf.badH||[]).length&&!(mf.badKind||[]).length,"MONSTERS 101종(자작 34·보스 전용 4 포함), 키 ≤ 1.9, 분류 정상",mf);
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
  ok(r.ms<3500*SLOW&&r.figs.every(f=>f&&!f.mon&&!f.ph),"몬스터 받기가 멈춰도 3.5초 안에 전투가 열림",r); await ctx.close(); }
/* 늦게 온 모델(2026-12-28 큐 양 "적 랜덤으로 바뀌는거 너무 짜침"): 대신할 사람을 보여 주지 않고, 오면 그 전투 안에서 진짜 모습으로. 그 사이 시작한 동작도 끝난다 */
{ const ctx=await b.newContext({viewport:{width:844,height:390}}), q=await ctx.newPage(); const held=[];
  await q.route("**/assets/models/monsters/**",r=>{ held.push(r); });
  await q.goto(BASE+"tests/stage.html"); await q.waitForFunction(()=>window.__stageMod,null,{timeout:15000});
  const r1=await q.evaluate(async()=>{ Game.battle.leave(); Game.battle.begin("beccaria"); const e=Game.battle.state.units.find(u=>u.side==="enemy"); e.model="redhand";
    const S=await __stageMod.createStage(document.getElementById("stage")); window.__S=S; window.__e=e.id; S.setFloor(Game.data.floorStage("crime")); await (await import("/js/stage/characters.js")).loadCharacters();
    await S.setUnits(Game.battle.state.units, Game.data.GUEST_BY.beccaria); const F=S.figure(e.id); window.__F=F;
    const seen=()=>{ let n=0; F.obj.traverseVisible(m=>{ if(m.isMesh&&m.userData.fromModel) n++; }); return n; }; window.__seen=seen; window.__act=F.act("Hit_A",{once:true}).then(()=>true); return {mon:F.monster||null,seen:seen()}; });
  for(const r of held) await r.continue();
  const r2=await q.evaluate(async(SLOW)=>{ const t=performance.now(); while(!__F.monster&&performance.now()-t<5000*SLOW) await new Promise(r=>setTimeout(r,50));
    const act=await Promise.race([__act,new Promise(r=>setTimeout(()=>r(false),5000*SLOW))]); return {mon:__F.monster,same:__S.figure(__e)===__F,seen:__seen(),act}; },SLOW);
  ok(!r1.mon&&r1.seen===0&&r2.mon==="redhand"&&r2.same&&r2.seen>0&&r2.act,"늦게 온 적 모델: 대역 없이 기다렸다가 같은 전투에서 진짜 모습으로",{r1,r2}); await ctx.close(); }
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
/* @@NEXT@@ */
await finish();
