/* 겹침 검사(새 UI): 전투 UI끼리(속도 주사위·체력/흐트러짐 막대·화살표·손패·[개막]·상태판·문제) 겹침 0건이어야 통과. 화면별 개수를 출력. node tests/overlap-check.mjs [--monsters]
   --monsters: 손님 적에 괴물 모델(dragon·slime_pink·puppet_mage·robot_large, tools/shot.mjs monsters 와 같음)을 넣고 같은 검사 */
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
const party3=`(()=>{ const G=__studyGame, s=G.save; s.pageCounts=Object.assign(s.pageCounts||{},Object.fromEntries(__studyGame.data.COMBAT_PAGES.filter(x=>!x.starter&&!x.exclusiveKey&&x.rarity==="R").slice(0,4).map(x=>[x.id,2])));   /* 장서복 10벌 = 책장도 더 가짐(사서 셋 덱 6장 이상) */ s.unlockedKeyIds=["novice","reading-room","midnight","archivist","classical-robe","panopticon-coat","truth-robe","pad8","pad9","pad10"]; G.libs.sync(s);
  G.libs.equipKey(s,"lib2","archivist"); G.libs.equipKey(s,"lib3","classical-robe"); G.libs.setParty(s,["kyu","lib2","lib3"]); Game.persist(); })()`;
const solo=`(()=>{ const G=__studyGame, s=G.save; G.libs.setParty(s,["kyu"]); Game.persist(); })()`;
/* 화면의 전투 UI 상자를 모아 서로 다른 요소끼리 겹치는 쌍을 센다 */
const measure=`(()=>{ const R=e=>{ const r=e.getBoundingClientRect(); return {x:r.left,y:r.top,w:r.width,h:r.height}; }, vis=e=>{ const s=getComputedStyle(e); return s.display!=="none"&&s.visibility!=="hidden"&&e.getBoundingClientRect().width>0; };
  const boxes=[];
  document.querySelectorAll(".unit-bar").forEach(e=>vis(e)&&boxes.push({k:"bar:"+e.dataset.unit,g:"bars",...R(e)}));
  document.querySelectorAll(".die-row").forEach(e=>vis(e)&&boxes.push({k:"dice:"+e.dataset.unit,g:"dice:"+e.dataset.unit,...R(e)}));
  document.querySelectorAll("#clash-panel .cp-side").forEach(e=>vis(e)&&boxes.push({k:"clash:"+(e.classList.contains("l")?"l":"r"),g:"clash:"+(e.classList.contains("l")?"l":"r"),...R(e)}));
  { const h=document.querySelector("#skip-layer.on .hint"); if(h&&vis(h)) boxes.push({k:"skip-hint",g:"skip-hint",...R(h)}); }
  document.querySelectorAll("#dice-stack.on .st-row").forEach((e,i)=>vis(e)&&boxes.push({k:"stack"+i,g:"stack",...R(e)}));
  { const s=document.querySelector("#status .sub"); if(s&&vis(s)) boxes.push({k:"sub",g:"sub",...R(s)}); }
  for(const id of ["hand","btn-open","btn-orb","status","question","learn","enemy-info","imprint"]){ const e=document.getElementById(id); if(e&&vis(e)) boxes.push({k:id,g:id,...R(e)}); }
  /* 화살표: 곡선 위 점 몇 개를 작은 상자로(이어지는 주사위와는 비교 안 함) */
  document.querySelectorAll("#target-arrows path").forEach((p,i)=>{ const L=p.getTotalLength(); for(const t of [0.25,0.5,0.75]){ const q=p.getPointAtLength(L*t); boxes.push({k:"arrow"+i+"@"+t,g:"arrow",x:q.x-2,y:q.y-2,w:4,h:4}); } });
  const hits=[]; for(let i=0;i<boxes.length;i++) for(let j=i+1;j<boxes.length;j++){ const a=boxes[i], b=boxes[j]; if(a.g===b.g) continue; if(a.g==="arrow"&&b.g.startsWith("dice")||b.g==="arrow"&&a.g.startsWith("dice")) continue; if(a.g==="arrow"&&b.g==="arrow") continue;
    const ox=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x), oy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y); if(ox>2&&oy>2) hits.push(a.k+" × "+b.k); }
  const W=innerWidth,H=innerHeight, out=boxes.filter(b=>b.g!=="arrow"&&(b.x<-1||b.y<-1||b.x+b.w>W+1||b.y+b.h>H+1)).map(b=>b.k+" 화면 밖");
  return {n:boxes.length,hits:hits.concat(out)}; })()`;
const MONSTERS=process.argv.includes("--monsters"), MONSTER_MODELS=["dragon","slime_pink","puppet_mage","robot_large"];
async function scene(gid, setup, phase, fullHand, peek){
  /* 사서 구성은 다시 불러오면 장서복 검사로 줄어들 수 있으니, 같은 페이지에서 설정한 뒤 전투를 새로 띄운다 */
  await p.goto(BASE+"tests/battle.html?guest="+gid); await p.waitForFunction(()=>window.__ready,null,{timeout:20000});
  await p.evaluate(setup);
  if(MONSTERS) await p.evaluate(([gid,ms])=>{ ms.forEach((m,i)=>{ const e=Game.data.GUEST_BY[gid].enemies[i]; if(e) e.model=m; }); },[gid,MONSTER_MODELS]);
  await p.evaluate(async()=>{ window.__battle.unmount(); Game.battle.leave(); window.__battle=await window.__mount(); });
  await p.waitForSelector("#question.on");
  const nU=await p.evaluate(()=>Game.battle.state.units.length); if(setup===party3&&nU!==6) { fails++; console.log("FAIL 3:3 이 아님",nU); }
  if(phase==="wrong"){ /* 오답 직후(2026-12-24): 모든 손님 문제 중 내 답+정답+해설이 가장 긴 것으로 바꿔 틀린다 */
    await p.evaluate(()=>{ const D=Game.data, all=D.WEAK_POINTS.flatMap(g=>g.questions.concat(D.KEY_QUESTIONS[g.id]||[])).filter(q=>q.type==="mc");
      const worst=q=>[...q.options.keys()].filter(i=>i!==q.correctIndex).sort((a,b)=>q.options[b].length-q.options[a].length)[0], len=q=>q.options[worst(q)].length+q.options[q.correctIndex].length+q.why.length;
      const q=all.sort((a,b)=>len(b)-len(a))[0]; __studyGame.battleApi.mb.cur.q={...q,options:q.options.slice()}; window.__battle.render(); document.querySelector(`.q-opt[data-i="${worst(q)}"]`).click(); });
    await p.waitForTimeout(800); const L=await p.evaluate(()=>{ const e=document.getElementById("learn"), t=e.querySelector("p"); return {on:e.classList.contains("on"),why:t&&t.textContent===Game.battle.explain()&&t.textContent.length>0,cut:e.scrollHeight>e.clientHeight+1||t.scrollHeight>t.clientHeight+1}; });
    if(!L.on||!L.why||L.cut){ fails++; console.log("FAIL 오답 해설이 안 보이거나 잘림",L); }
    const r=await p.evaluate(measure); r.hits=r.hits.filter(h=>!(h.includes("learn")&&h.includes("arrow")));   /* 해설은 탭하면 사라지는 쪽지라 뒤의 화살표 선은 세지 않는다 */ return r; }
  if(phase==="imprint"){ /* 각인 고르기(2026-12-24): 글이 가장 긴 카드 세 장, 모두 얼룩 면 */
    const cut=await p.evaluate(()=>{ const m=__studyGame.battleApi.mb, S=Game.save, keep=S.conqueredIds, all=(S.conqueredIds=Game.data.WEAK_POINTS.map(g=>g.id),Game.imprint.list()), L=(S.conqueredIds=keep,all).sort((a,b)=>b.stain.text.concat(b.stain.bad).join("").length-a.stain.text.concat(a.stain.bad).join("").length).slice(0,3); m.battle.phase="imprint"; m.im.offer=L.map(c=>({id:c.id,side:"stain",star:3})); window.__battle.render(); return document.querySelectorAll(".im-card").length!==3||[...document.querySelectorAll(".im-card, .im-card *")].some(x=>x.scrollWidth>x.clientWidth+1&&getComputedStyle(x).display!=="inline"); });
    if(cut){ fails++; console.log("FAIL 각인 카드 글이 잘림"); }
    await p.waitForSelector("#imprint.fan.show",{timeout:15000}); await p.waitForTimeout(300);   /* 컷신이 펼친 자리: 카드끼리 겹치거나 화면 밖이면 안 됨 */
    const bad=await p.evaluate(()=>{ const R=[...document.querySelectorAll(".im-card")].map(e=>e.getBoundingClientRect()); return R.map(r=>[r.left,r.top,r.right,r.bottom].map(Math.round)).filter((r,i)=>r[0]<0||r[1]<0||r[2]>innerWidth||r[3]>innerHeight||i&&R[i-1].right>R[i].left+2); });
    if(bad.length){ fails++; console.log("FAIL 각인 카드 자리",bad); } }
  if(phase==="assign") await p.evaluate(()=>{ const m=__studyGame.battleApi.mb; m.im.taken=[{id:"beccaria",side:"good",star:1},{id:"insult",side:"stain",star:1}]; m.combo=4;
    m.place={kind:"garden",by:"a1",page:"blood-garden",at:m.battle.scene,flowers:12,credit:{},last:null}; m.placeUsed={"blood-garden":1};   /* 막 아래 줄이 가장 길 때: 각인 표지 둘 + 핏빛 정원 + 꽃 수 + 연속 */
    for(const u of m.battle.units) for(const s of ["bleed","str","haste"]) Game.battle.give(u.id,s,2); });   /* 체력 띠마다 상태 칩 셋 */
  if(phase==="question"){ /* 가장 긴 문제(사례형 핵심 문제, 2026-12-24)로 바꿔 놓고 잰다 */
    const cut=await p.evaluate(()=>{ const D=Game.data, len=q=>q.prompt.length+q.options.join("").length, q=D.WEAK_POINTS.flatMap(g=>g.questions.concat(D.KEY_QUESTIONS[g.id]||[])).filter(q=>q.type==="mc").sort((a,b)=>len(b)-len(a))[0];
      __studyGame.battleApi.mb.cur.q={...q,options:q.options.slice()}; window.__battle.render(); const e=document.getElementById("question"); return [e,...e.querySelectorAll(".q-opt")].some(x=>x.scrollHeight>x.clientHeight+1); });
    if(cut){ fails++; console.log("FAIL 가장 긴 문제가 잘림"); } }
  if(phase!=="question"&&phase!=="imprint"){ /* assign·resolve 공통 준비 */ const ci=await p.evaluate(()=>Game.battle.question().correctIndex); await p.evaluate(ci=>{ const b=document.querySelector(`.q-opt[data-i="${ci}"]`); if(b) b.click(); else Game.battle.answer(true); },ci);
    if(fullHand) await p.evaluate(()=>{ const X=__studyGame.battleApi.internals(), a=Game.battle.state.units.find(u=>u.side==="ally"); X[a.id].handIds=["turn-page","margin-guard","silence","breathe","focus-line","page-echo","cover-slam","stamp-seal"]; });
    /* 첫 사서 주사위 하나에 카드를 놓아 화살표도 생기게 */
    await p.evaluate(()=>{ const B=Game.battle.state, a=B.units.find(u=>u.side==="ally"), e=B.units.find(u=>u.side==="enemy"); const c=Game.battle.hand(a.id).find(c=>Game.battle.usable(a.id,c).usable); if(c) Game.battle.assign(a.id,0,c,{unit:e.id,die:e.dice.length?0:null}); });
    await p.click(`.speed-die[data-side="ally"]`); await p.click(`.speed-die[data-side="enemy"]`); }   /* 적 주사위 정보창도 연 상태로 */
  if(phase==="resolve"){ await p.evaluate(()=>{ const B=Game.battle.state; for(const u of B.units.filter(u=>u.side==="ally")) u.dice.forEach((d,i)=>{ const e=B.units.find(x=>x.side==="enemy"&&x.hp>0); const c=Game.battle.hand(u.id).find(c=>Game.battle.usable(u.id,c).usable); if(c&&!d.card) Game.battle.assign(u.id,i,c,{unit:e.id,die:e.dice.length?0:null}); }); });
    await p.click("#btn-open"); await p.waitForSelector("#clash-panel.on .cp-die.shown",{timeout:30000}); await p.waitForTimeout(120); return p.evaluate(measure); }
  if(peek){ /* 전황 수정구슬을 누르고 있는 동안: 모든 내 주사위에 책장·대상을 놓아 더미를 가장 길게 */
    await p.evaluate(()=>{ const B=Game.battle.state; for(const u of B.units.filter(u=>u.side==="ally"&&u.hp>0)) u.dice.forEach((d,i)=>{ if(d.card) return; const e=B.units.find(x=>x.side==="enemy"&&x.hp>0); const c=Game.battle.hand(u.id).find(c=>Game.battle.usable(u.id,c).usable); if(c&&e) Game.battle.assign(u.id,i,c,{unit:e.id,die:e.dice.length?i%e.dice.length:null}); }); });
    await p.evaluate(()=>{ const o=document.getElementById("btn-orb"); o.dispatchEvent(new PointerEvent("pointerdown",{pointerId:7,bubbles:true})); });
    await p.waitForTimeout(500); const r=await p.evaluate(measure);
    await p.evaluate(()=>{ const o=document.getElementById("btn-orb"); o.dispatchEvent(new PointerEvent("pointerup",{pointerId:7,bubbles:true})); });
    return r; }
  await p.waitForTimeout(500); return p.evaluate(measure);
}
let total=0;
for(const [w,h] of [[844,390]]) for(const [pn,setup] of [["1:3",solo],["3:3",party3]]) for(const [ph,full] of [["question",false],["imprint",false],["wrong",false],["assign",false],["assign-hand8",true],["assign-peek",false],["resolve",false]]){
  if(pn==="1:3"&&ph==="assign-hand8") continue;
  await p.setViewportSize({width:w,height:h});
  const r=await scene("beccaria",setup,ph==="resolve"||ph==="wrong"||ph==="imprint"?ph:ph.startsWith("assign")?"assign":"question",full,ph==="assign-peek");
  total+=r.hits.length; console.log(`${r.hits.length?"FAIL":"PASS"} ${w}x${h} ${pn} ${ph}: overlaps ${r.hits.length} (상자 ${r.n})`+(r.hits.length?" — "+r.hits.slice(0,6).join(", "):""));
  if(r.hits.length) await p.screenshot({path:join(ROOT,`shots/overlap/${w}-${pn.replace(":","v")}-${ph}.png`)});
}
/* 기본 화면(도서관 4탭·계시 퀴즈): 서랍 버튼·설정·제목·탭·패널·퀴즈 요소끼리 */
const measureMenu=`(()=>{ const vis=e=>{ const s=getComputedStyle(e); return s.display!=="none"&&s.visibility!=="hidden"&&e.getBoundingClientRect().width>0; };
  const sel=["#nav-bm","#settings","#ui > .lobby-head",".lib-tabs",".lib-pane",".moon-top","#moon-q",".moon-opts",".moon-card:not(#moon-q)",".shard-view",".shard-bar","#deck-pile"];
  const boxes=[]; for(const s of sel) document.querySelectorAll(s).forEach(e=>{ if(s==="#deck-pile"&&getComputedStyle(e).position!=="fixed") return;   /* 덱 책 더미: 가로에선 판 밖(fixed), 세로에선 판 안 */
    if(vis(e)){ const r=e.getBoundingClientRect(); boxes.push({k:s,x:r.left,y:r.top,w:r.width,h:r.height}); } });
  const hits=[]; for(let i=0;i<boxes.length;i++) for(let j=i+1;j<boxes.length;j++){ const a=boxes[i], b=boxes[j]; const ox=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x), oy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y); if(ox>2&&oy>2) hits.push(a.k+" × "+b.k); }
  const W=innerWidth,H=innerHeight; boxes.forEach(b=>{ if(b.x<-1||b.y<-1||b.x+b.w>W+1||b.y+b.h>H+1) hits.push(b.k+" 화면 밖"); });
  return {n:boxes.length,hits}; })()`;
for(const [w,h] of [[844,390]]){   /* 2026-12-04 가로 전용(세로는 맞추지 않음) */
  await p.setViewportSize({width:w,height:h});
  await p.goto(BASE); await p.evaluate(()=>{ __studyGame.acq.addBooks(__studyGame.save,"pomodoro",2); __studyGame.giveAllPages(); Game.persist(); }); await p.goto(BASE);
  await p.waitForSelector('#ui[data-screen="home"]',{timeout:20000});
  for(const t of ["books","deck","libs","gifts","imprint","moon","shards"]){
    if(t==="shards"){ await p.evaluate(()=>{ window.__app.nav.floors(); Game.save.moonShards=Game.moon.words().slice(0,40).map(Game.moon.keyOf); Game.persist(); window.__app.nav.moon(); }); await p.waitForSelector("#moon-shards"); await p.click("#moon-shards"); await p.waitForSelector(".shard-list"); }
    else if(t==="moon"){ await p.evaluate(()=>{ Game.save.moon=null; window.__app.nav.moon(); }); await p.click("#moon-start"); await p.waitForSelector("#moon-q"); }
    else await p.evaluate(t=>window.__app.nav.library(t),t);
    await p.waitForTimeout(400); const r=await p.evaluate(measureMenu); total+=r.hits.length;
    console.log(`${r.hits.length?"FAIL":"PASS"} ${w}x${h} ${t}: overlaps ${r.hits.length} (상자 ${r.n})`+(r.hits.length?" — "+r.hits.slice(0,6).join(", "):""));
    if(r.hits.length) await p.screenshot({path:join(ROOT,`shots/overlap/${w}-${t}.png`)});
  }
}
console.log("fighter-front-ui: 참고용(이번 검사에서 세지 않음)");
ok(total===0,"전투 UI 겹침 0건",{total});
ok(errs.length===0,"오류 없음",errs);
console.log("fails",fails); await b.close(); server.close(); process.exit(fails?1:0);
