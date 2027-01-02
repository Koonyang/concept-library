/* 전투 화면 UI(js/ui/battle.js): 화면 조작만으로 승리, [개막] 두 번 방지, 길게 눌러 건너뛰기, 패배 */
import { chromium } from "playwright-core";
import { LIB_ROOT, launchBrowser } from "./lib/browser.mjs";
import { createServer } from "http";
import { readFileSync, existsSync } from "fs";
import { extname, join, normalize } from "path";
const ROOT=LIB_ROOT;
const MIME={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".woff2":"font/woff2",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".webp":"image/webp",".mp3":"audio/mpeg"};
const server=createServer((q,r)=>{const u=decodeURIComponent((q.url||"/").split("?")[0]);const a=normalize(join(ROOT,u==="/"?"/index.html":u));if(!a.startsWith(ROOT)||!existsSync(a)){r.writeHead(404);return r.end();}r.writeHead(200,{"content-type":MIME[extname(a)]||"application/octet-stream"});r.end(readFileSync(a));});
await new Promise(r=>server.listen(0,"127.0.0.1",r)); const BASE="http://127.0.0.1:"+server.address().port+"/";
const b=await launchBrowser(chromium,{noDraw:true,args:["--no-sandbox","--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"]});
let fails=0; const ok=(c,n,o)=>{if(!c)fails++;console.log(c?"PASS":"FAIL",n,o===undefined?"":JSON.stringify(o).slice(0,700));};
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage(); const errs=[]; p.on("pageerror",e=>errs.push(e.message)); p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
let partyUsed=false;   /* ?party=n 는 저장에 남으므로, 사서 1명 검사로 돌아올 땐 저장을 비운다 */
const go=async(gid="pomodoro",party=0)=>{ if(partyUsed&&!party){ await p.evaluate(()=>localStorage.clear()); partyUsed=false; } if(party) partyUsed=true; await p.goto(BASE+"tests/battle.html?guest="+gid+(party?"&party="+party:"")); await p.waitForFunction(()=>window.__ready,null,{timeout:20000}); };
/* 한 막: 정답 → 내 주사위마다 카드 → 적 → (개막은 따로) */
async function answer(correct){
  await p.waitForSelector("#question.on",{timeout:8000});
  const q=await p.evaluate(()=>{ const q=Game.battle.question(); return {type:q.type,ci:q.correctIndex,answer:q.answer,n:(q.options||[]).length}; });
  if(q.type==="short"){ await p.fill("#q-short", correct?String(q.answer):"모르겠다"); await p.click("#q-submit"); }
  else await p.click(`.q-opt[data-i="${correct?q.ci:(q.ci+1)%q.n}"]`);
  await p.waitForFunction(()=>Game.battle.state.phase==="assign",null,{timeout:5000});
}
async function assignAll(){
  const dice=await p.evaluate(()=>Game.battle.state.units.filter(u=>u.side==="ally"&&u.hp>0).flatMap(u=>u.dice.map((d,i)=>({u:u.id,i}))));
  for(const d of dice){
    await p.click(`.speed-die[data-unit="${d.u}"][data-die="${d.i}"]`);
    const card=await p.$("#hand .card:not(.disabled)"); if(!card) continue; await card.click();
    const t=await p.$('.speed-die[data-side="enemy"]')||await p.$('.enemy-target'); if(t) await t.click();
  }
}
await go("pomodoro",3);   /* 사서 3명이 기본(2026-12-09 Ruina 정렬: 적은 사서 3명 기준 고정, 사서 1명은 그냥 어려움) */
await p.evaluate(()=>{ let z=4; Math.random=()=>{z|=0;z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}; });
let scenes=0, doubleChecked=null, skipChecked=null;
while(!(await p.evaluate(()=>window.__end))&&scenes<40){
  scenes++; await answer(true); await assignAll();
  const sc0=await p.evaluate(()=>Game.battle.state.scene), assigned=await p.evaluate(()=>Game.battle.state.units.filter(u=>u.side==="ally").flatMap(u=>u.dice).filter(d=>d.card).length);
  if(scenes===1) ok(assigned>0,"화면 조작으로 카드 배정",{assigned});
  if(scenes===2) await p.evaluate(()=>{ window.__plays=0; window.__held=false; const pl=__stage.play, fn=__stage.finishNow; __stage.play=(ev,o)=>{ if(window.__held&&ev&&ev.kind!=="skip") window.__plays++; return pl(ev,o); }; __stage.finishNow=()=>{ window.__held=true; fn(); }; });
  if(scenes===1){ await p.evaluate(()=>{ const b=document.getElementById("btn-open"); b.click(); b.click(); }); }   /* 연달아 두 번 */
  else await p.click("#btn-open");
  if(scenes===2){ /* 개막 직후 화면 길게 누르기 → 건너뛰기 (연출이 길게 누르기 전에 끝났으면 검사할 것이 없음) */
    await p.waitForSelector("#skip-layer.on",{timeout:3000}).catch(()=>{});   /* 층이 켜진 뒤 눌러야 길게 누르기가 잡힌다(느린 환경 경쟁 방지) */
    await p.mouse.move(422,200); await p.mouse.down(); await p.waitForTimeout(470);
    const layerOn=await p.evaluate(()=>!!document.querySelector("#skip-layer.on")); await p.waitForTimeout(430); await p.mouse.up();   /* 느린 환경에서 450ms 타이머가 늦게 돌아도 잡히게 넉넉히 */
    await p.waitForFunction(()=>window.__end||document.querySelector("#question.on"),null,{timeout:8000}).catch(()=>{});
    skipChecked=await p.evaluate(l=>({layerOn:l,held:window.__held,playsAfter:window.__plays}),layerOn);
  }
  if(scenes>2){ /* 3막부터는 길게 눌러 건너뛰기(화면 조작)로 빨리 — 연출을 다 보면 이 검사만 2분이 넘는다 */
    if(await p.waitForSelector("#skip-layer.on",{timeout:3000}).then(()=>true,()=>false)){ await p.mouse.move(422,200); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up(); } }
  await p.waitForFunction(()=>window.__end||(Game.battle.state&&Game.battle.state.phase==="question"&&document.querySelector("#question.on")),null,{timeout:30000});
  if(scenes===1) doubleChecked=(await p.evaluate(()=>Game.battle.state?Game.battle.state.scene:-1))-sc0;
}
const end=await p.evaluate(()=>window.__end);
ok(end&&end.won===true,"화면 조작만으로 승리 → onEnd(won:true)",{end,scenes});
ok(doubleChecked===1,"[개막] 두 번 눌러도 막은 한 번만 넘어감",{doubleChecked});
ok(skipChecked&&(skipChecked.layerOn?(skipChecked.held&&skipChecked.playsAfter===0):true),"길게 누르면 건너뛰기: 남은 교환 연출 없이 다음 막",{skipChecked});
await p.screenshot({path:join(ROOT,"shots/ui-battle-end.png")});
/* 패배 */
await go("beccaria");
await p.evaluate(()=>{ const X=__studyGame.battleApi.internals(); for(const u of Game.battle.state.units.filter(u=>u.side==="ally")){ X[u.id].cu.hp=1; u.hp=1; } });
await answer(false);
await p.click("#btn-open");
await p.waitForFunction(()=>window.__end,null,{timeout:30000}).catch(()=>{});
const lose=await p.evaluate(()=>window.__end);
ok(lose&&lose.won===false,"사서 전멸 → onEnd(won:false)",lose);
/* 연출이 예외를 던져도 전투가 멈추지 않음 */
await go("beccaria");
await p.evaluate(()=>{ const pl=__stage.play; let n=0; __stage.play=(ev,o)=>{ if(n++===0) return Promise.reject(new Error("연출 실패 시험")); return pl(ev,o); }; });
await answer(true); await assignAll(); await p.click("#btn-open");
const recovered=await p.waitForFunction(()=>window.__end||(Game.battle.state.phase==="question"&&document.querySelector("#question.on")),null,{timeout:20000}).then(()=>true).catch(()=>false);
ok(recovered,"연출 예외가 나도 다음 막으로 진행");
errs.splice(0,errs.length,...errs.filter(e=>!/연출 실패 시험/.test(e)));
/* 합 중: 양쪽 책장 판(각 캐릭터 옆) · 주사위 값 공개 · 결과 · 속도 주사위 숨김 */
await go("beccaria"); await answer(true); await assignAll();
const myCard=await p.evaluate(()=>{ const a=Game.battle.state.units.find(u=>u.side==="ally"); const d=a.dice.find(d=>d.card); return d&&Game.battle.cardInfo(d.card,a.id).name; });
await p.evaluate(()=>{ window.__cpTexts=[]; const cp=document.getElementById("clash-panel"); new MutationObserver(()=>window.__cpTexts.push(cp.textContent)).observe(cp,{childList:true,subtree:true,characterData:true}); });
await p.click("#btn-open");
const cs=await p.waitForFunction(()=>{ const e=document.querySelector("#clash-panel.on"); if(!e) return null; const v=e.querySelector(".cp-die.shown .val"); if(!v||!/\d/.test(v.textContent)) return null;
  const sides=[...e.querySelectorAll(".cp-side")], L=e.querySelector(".cp-side.l"), R=e.querySelector(".cp-side.r"), u=id=>Game.battle.state.units.find(x=>x.id===id);
  const pt=id=>id&&__stage.unitPoint(id), lr=L.getBoundingClientRect(), rr=R.getBoundingClientRect();
  return { n:sides.length, lSide:u(L.dataset.unit)?.side, text:e.textContent, diceHidden:document.getElementById("dice-layer").hidden,
    lLeft:lr.left, lRight:lr.right, lPt:pt(L.dataset.unit), rLeft:rr.left, rRight:rr.right, rPt:pt(R.dataset.unit), rNone:R.classList.contains("none")||L.classList.contains("none") }; },null,{timeout:15000,polling:50}).then(h=>h.jsonValue()).catch(()=>null);
ok(cs&&cs.n===2&&cs.lSide==="ally","합 표시: 판 2장(내 쪽 왼쪽)",cs);
ok(cs&&/(승|패|무승부|막음|회피|대응 없음)/.test(cs.text),"합 표시: 결과 글자",cs&&cs.text.slice(0,200));
ok(cs&&cs.diceHidden===true,"합 중 속도 주사위 숨김",cs&&cs.diceHidden);
ok(cs&&cs.lPt&&(cs.lLeft+cs.lRight)/2<cs.lPt.x&&(cs.rNone||cs.rPt&&(cs.rLeft+cs.rRight)/2>cs.rPt.x),"판이 캐릭터 옆(가로): 내 판 가운데는 캐릭터 왼쪽, 상대 판은 오른쪽",cs);
const seen=await p.waitForFunction(n=>!n||window.__cpTexts.some(t=>t.includes(n))?true:null,myCard,{timeout:15000}).then(()=>true).catch(()=>false);
ok(seen,"내 책장 이름이 합 표시에 나옴",{myCard});
await p.waitForFunction(()=>Game.battle.state.phase==="question"||window.__end,null,{timeout:30000});
ok(!(await p.$("#clash-panel.on")),"막이 끝나면 합 표시 닫힘");
if(!(await p.evaluate(()=>window.__end))){ await answer(true); ok(await p.evaluate(()=>!document.getElementById("dice-layer").hidden),"막이 끝나면 속도 주사위 다시 보임"); }
/* 길게 누르면 판이 남지 않음 */
await go("beccaria"); await answer(true); await assignAll(); await p.click("#btn-open");
await p.waitForSelector("#clash-panel.on",{timeout:15000});
{ const sk=await p.$("#skip-layer"), bb=await sk.boundingBox(); await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2); await p.mouse.down(); await p.waitForTimeout(600); await p.mouse.up(); }
await p.waitForFunction(()=>Game.battle.state.phase!=="resolve"||window.__end,null,{timeout:20000}).catch(()=>{});
await p.waitForTimeout(300);
ok(!(await p.$("#clash-panel.on"))&&!(await p.$("#clash-panel .cp-side")),"길게 누르면 판 닫힘");
/* 주사위 없는 적(흐트러짐)의 몸을 누르는 자리는 투명해야 함(회색 사각형 버그) */
await go("beccaria");
const etBg=await p.evaluate(()=>{ const b=document.createElement("button"); b.className="enemy-target"; document.getElementById("dice-layer").appendChild(b); const c=getComputedStyle(b); const r={bg:c.backgroundColor,img:c.backgroundImage,border:c.borderTopWidth}; b.remove(); return r; });
ok((etBg.bg==="rgba(0, 0, 0, 0)"||etBg.bg==="transparent")&&etBg.img==="none"&&etBg.border==="0px","적 몸 누르는 자리: 배경·테두리 없음",etBg);
/* 책장을 안 고른 상태에서 적 주사위를 누르면 그 적이 쓸 책장 정보 */
await go("beccaria"); await answer(true);
const ed=await p.evaluate(()=>{ const e=Game.battle.state.units.find(u=>u.side==="enemy"&&u.dice.length), d=e.dice[0], c=Game.battle.cardInfo(d.card,e.id);
  return {unit:e.id,name:c.name,min:c.dice[0].min,max:c.dice[0].max,speed:d.speed}; });
await p.click(`.speed-die[data-unit="${ed.unit}"][data-die="0"]`);
const info=await p.waitForSelector("#enemy-info.on",{timeout:3000}).then(h=>h.textContent()).catch(()=>"");
ok(info.includes(ed.name)&&info.includes(`${ed.min}~${ed.max}`)&&info.includes(String(ed.speed))&&!info.includes("노림"),"적 주사위 → 책장 이름·범위·속도(대상 글은 없음)",{info:info.slice(0,160),ed});
/* 대상은 글 대신 그 주사위의 선을 실선으로(하나만), 끝은 대상의 몸통 */
{ await p.waitForTimeout(150); const f=await p.evaluate(()=>{ const ps=[...document.querySelectorAll("#target-arrows path.enemy.focus")], u=document.getElementById("enemy-info").dataset.unit, d=Game.battle.state.units.find(x=>x.id===u).dice[+document.getElementById("enemy-info").dataset.die];
    const end=ps[0]&&ps[0].getAttribute("d").trim().split(/[ MQ]+/).filter(Boolean).slice(-2).map(Number), cs=ps[0]&&getComputedStyle(ps[0]);
    /* 적 → 나: 노린 내 주사위(머리 위에 있으면), 아니면 몸통 */
    const chip=d.target&&d.target.die!=null&&document.querySelector(`#dice-layer .speed-die[data-k="${d.target.unit}:${d.target.die}"]`), cr=chip&&chip.getBoundingClientRect();
    const body=cr&&cr.width?{x:cr.left+cr.width/2,y:cr.top+cr.height/2,die:true}:d.target&&window.__stage.unitPoint(d.target.unit,"body");
    return {n:ps.length,end,body,dash:cs&&cs.strokeDasharray,others:document.querySelectorAll("#target-arrows path.enemy:not(.focus)").length}; });
  ok(f.n===1&&f.end&&f.body&&f.body.die&&Math.hypot(f.end[0]-f.body.x,f.end[1]-f.body.y)<4&&(f.dash==="none"||!f.dash),"누른 적 주사위의 대상 선만 실선, 끝은 노린 내 주사위(없으면 몸통)",f); }
ok(await p.evaluate(()=>Game.battle.state.units.filter(u=>u.side==="ally").flatMap(u=>u.dice).every(d=>!d.card)),"정보만 보고 배정은 안 함");
await p.mouse.click(422,330); await p.waitForTimeout(200);
ok(!(await p.$("#enemy-info.on")),"다른 데 누르면 닫힘");
/* 꾹 누르면 그 책장 키워드의 뜻도(2026-12-31) */
{ await go("beccaria"); await answer(true); await p.evaluate(()=>{ const u=Game.battle.state.units.find(x=>x.side==="ally"), h=Game.battle.hand(u.id); h.splice(0,h.length,"check-source","blood-garden"); window.__battle.render(); });
  for(const [id,re] of [["check-source",/정화.*나쁜 상태/],["blood-garden",/^경계 덱에서 뽑지 않고 1막에 손패로 들어온다\.$/]]){ const bb=await (await p.$(`#hand .card[data-card="${id}"]`)).boundingBox(); await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2); await p.mouse.down(); await p.waitForTimeout(700);
    const r=await p.evaluate(()=>{ const d=document.querySelector("#card-detail.on"), k=d&&d.querySelector(".cd-kw"), b=d&&d.getBoundingClientRect(); return {tx:k?k.textContent:"",fx:d?d.querySelector(".ei-fx").textContent:"",h:b&&b.bottom,in:!!b&&b.bottom<=innerHeight}; }); if(process.env.KW_SHOT) await p.screenshot({path:`shots/kw-hold-${id}.png`});
    await p.mouse.up(); await p.waitForTimeout(150); ok(re.test(r.tx)&&r.in&&(id!=="blood-garden"||r.fx==="경계 : 핏빛 정원"),"꾹 누르면 키워드 뜻: "+id,r); }
  /* 열린 뒤엔 막 아래 이름을 눌러 그 공간의 효과를(2027-01-01) */
  await p.evaluate(async()=>{ (await import("/js/ui/peek.js")).bindPeek(document.getElementById("ui")); });
  for(const [kind,re] of [["garden",/핏빛 정원.*열린 동안 맞으면 출혈 1.*터진다/],["chance",/확률의 방.*접대 끝까지.*폭주 1/]]){
    await p.evaluate(k=>{ const m=__studyGame.battleApi.mb; m.place={kind:k,by:"a1",page:null,at:m.battle.scene,flowers:6,credit:{},last:null}; window.__battle.render(); }, kind);
    await p.click("#status .pl-name"); await p.waitForTimeout(250); const r=await p.evaluate(()=>{ const n=document.querySelector(".peek-note.on"), b=n&&n.getBoundingClientRect(); return n&&{tx:n.textContent,in:b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight}; }); if(process.env.KW_SHOT) await p.screenshot({path:`shots/kw-place-${kind}.png`});
    ok(r&&r.in&&re.test(r.tx),"막 아래 경계 이름을 누르면 공간 효과: "+kind,r); } }
/* 책장 꾹 누르기(2026-12-02): 누르고 있는 동안 상세(효과·플레이버), 떼면 닫히고 책장은 고르지 않음 */
{ await go("beccaria"); await answer(true); const bb=await (await p.$("#hand .card")).boundingBox(), cid=await p.evaluate(()=>document.querySelector("#hand .card").dataset.card);
  await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2); await p.mouse.down(); await p.waitForTimeout(700);
  const t=await p.evaluate(()=>{ const d=document.getElementById("card-detail"); return d.classList.contains("on")?d.textContent:""; }), fl=await p.evaluate(c=>Game.data.PAGE_BY[c].flavor,cid);
  await p.mouse.up(); await p.waitForTimeout(150);
  const after=await p.evaluate(()=>({on:document.getElementById("card-detail").classList.contains("on"),assigned:Game.battle.state.units.filter(u=>u.side==="ally").flatMap(u=>u.dice).some(d=>d.card)}));
  ok(t.includes(fl)&&!after.on&&!after.assigned,"책장 꾹 누르기: 플레이버 텍스트가 보이고 떼면 닫히며 배정은 안 됨",{t:t.slice(0,80),after}); }
/* 일방 공격 화살표는 대상 몸통으로(2026-11-23): 적 주사위 하나에 합 하나 + 같은 적 주사위를 노린 일방 공격 → 화살표 끝 = 그 적의 몸통.
   몸통 자리(enemy-target)에 끌어다 놓으면 주사위가 아니라 몸(die:null)을 노림 */
await go("beccaria"); await answer(true);
const aim=await p.evaluate(()=>{ const B=Game.battle.state, G=Game.battle, a=B.units.find(u=>u.side==="ally");
  const e=B.units.filter(u=>u.side==="enemy").flatMap(u=>u.dice.map((d,i)=>({u:u.id,i,d}))).find(x=>x.d.target&&x.d.target.unit===a.id&&x.d.target.die!=null);
  if(!e) return null; const card=()=>G.hand(a.id).find(c=>G.usable(a.id,c).usable), j=e.d.target.die, k=a.dice.findIndex((d,i)=>i!==j);
  G.assign(a.id,j,card(),{unit:e.u,die:e.i}); if(k>=0) G.assign(a.id,k,card(),{unit:e.u,die:e.i}); window.__battle.render();
  /* 더 빠른 쪽이 그 적 주사위를 끌어가므로 어느 쪽이 합인지는 주사위 값에 따라 다름: 하나는 합, 하나는 일방 공격이면 됨 */
  const cl=[j,k].filter(i=>i>=0&&G.isClash(a.id,i)).length; return {enemy:e.u,clash:cl===1,one:k>=0&&cl===1}; });
await p.waitForTimeout(400);
if(aim&&aim.one){
  const geo=await p.evaluate(en=>{ const body=window.__stage.unitPoint(en,"body"), head=window.__stage.unitPoint(en);
    const ends=[...document.querySelectorAll("#target-arrows path.ally")].map(q=>q.getAttribute("d").trim().split(/[ MQ]+/).filter(Boolean).slice(-2).map(Number));
    const t=document.querySelector(`.enemy-target[data-unit="${en}"]`).getBoundingClientRect();
    return {body,head,ends,tc:{x:t.left+t.width/2,y:t.top+t.height/2},stack:document.querySelectorAll("#dice-stack .st-row").length}; },aim.enemy);
  ok(aim.clash&&geo.stack>=1,"합 짝은 바닥 더미로",{aim,stack:geo.stack});
  ok(geo.ends.length>=1&&geo.ends.every(([x,y])=>Math.hypot(x-geo.body.x,y-geo.body.y)<4)&&geo.body.y>geo.head.y+20,"일방 공격 화살표 끝 = 대상 몸통(머리 위보다 아래)",geo);
  ok(Math.hypot(geo.tc.x-geo.body.x,geo.tc.y-geo.body.y)<4,"몸통 누르는 자리 가운데 = 몸통",geo);
  /* 화살표는 3D 무대가 캐릭터 뒤에 그림: SVG 는 숨기고(자리만), 무대 화살표 수 = path 수, 캐릭터 메시는 화살표(1) 다음 순서(2) */
  const lay=await p.evaluate(()=>{ const sv=document.getElementById("target-arrows"), S=window.__stage; let ch=0, bad=0;
    S.scene.getObjectByName("units").traverse(n=>{ if(n.isMesh&&!n.material.transparent){ ch++; if(n.renderOrder<=1) bad++; } });
    return {hidden:getComputedStyle(sv).visibility==="hidden",paths:sv.querySelectorAll("path").length,stage:S.debug.arrows,ch,bad}; });
  ok(lay.hidden&&lay.paths>0&&lay.stage===lay.paths&&lay.ch>0&&lay.bad===0,"화살표는 캐릭터 뒤(무대가 그림, 캐릭터가 덮음)",lay);
} else ok(false,"합+일방 공격 장면을 못 만듦",aim);
/* 끌어다 몸통에 놓기: 적 주사위가 모두 나보다 빠르면 몸에 일방 공격(die:null), 합 안 잡힌 느린 주사위가 있으면 그것과 합(라오루 규칙) */
for(const fast of [true,false]){ await go("beccaria"); await answer(true);
  const a=await p.evaluate(fast=>{ const B=Game.battle.state, G=Game.battle, a=B.units.find(u=>u.side==="ally"), e=B.units.find(u=>u.side==="enemy"&&u.hp>0&&u.dice.length), c=G.hand(a.id).find(c=>G.usable(a.id,c).usable);
    a.dice[0].speed=fast?1:50; e.dice.forEach(d=>{ d.speed=fast?99:2; }); G.assign(a.id,0,c,null); window.__battle.render(); return {unit:a.id,enemy:e.id}; },fast);
  await p.waitForTimeout(300);
  const from=await (await p.$(`.speed-die[data-unit="${a.unit}"][data-die="0"]`)).boundingBox(), to=await (await p.$(`.enemy-target[data-unit="${a.enemy}"]`)).boundingBox();
  await p.mouse.move(from.x+from.width/2,from.y+from.height/2); await p.mouse.down();
  for(let s=1;s<=8;s++){ await p.mouse.move(from.x+from.width/2+(to.x+to.width/2-from.x-from.width/2)*s/8,from.y+from.height/2+(to.y+to.height/2-from.y-from.height/2)*s/8); await p.waitForTimeout(20); }
  await p.mouse.up(); await p.waitForTimeout(200);
  const t=await p.evaluate(u=>({t:Game.battle.state.units.find(x=>x.id===u).dice[0].target,clash:Game.battle.isClash(u,0)}),a.unit);
  if(fast) ok(t.t&&t.t.unit===a.enemy&&t.t.die==null&&!t.clash,"몸통에 끌어다 놓기(적이 더 빠름) → 그 적의 몸에 일방 공격",t);
  else ok(t.t&&t.t.unit===a.enemy&&t.t.die!=null&&t.clash,"몸통에 끌어다 놓기(내가 더 빠름) → 그 적의 느린 주사위와 합",t); }
/* 발밑 감정 고리(2026-12-12): 숫자 = 감정 단계, 고리 = 다음 단계까지 찬 조각. 체력바를 누르면 그 캐릭터 발밑 고리가 반짝(2026-11-23) */
/* 감정 빛(2026-12-16): 정답 덤 코인은 사서 발치에 빛으로 떨어지고 고리는 막 끝 흡수 때 찬다 → 답 직후엔 빛만, 흡수 뒤 고리 확인 */
await go("beccaria"); await answer(true); await p.waitForTimeout(300);
{ const pre=await p.evaluate(()=>{ const S=window.__stage, a=Game.battle.state.units.find(u=>u.side==="ally"&&u.hp>0); return {...S.debug.emo(),key:S.figures.get(a.id).ring.userData.emo,a:a.id}; });
  ok(pre.orbs>0&&pre.held.includes(pre.a)&&/:0\/\d+$/.test(pre.key),"정답 덤 코인 → 사서 발치에 감정 빛, 고리는 아직 그대로",pre);
  await p.evaluate(()=>window.__stage.emoAbsorb({})); await p.waitForTimeout(100); }
{ const nb=await p.evaluate(()=>{ const S=window.__stage, out=[];
    for(const u of Game.battle.state.units){ const f=S.figures.get(u.id), n=f&&f.ring&&f.ring.getObjectByName("ring-number"); if(!f||u.hp<=0) continue;
      const full=(u.emotion||0)>=(u.emotionMax||5), per=u.chargesPerEmotion||2;
      out.push({u:u.id,emo:u.emotion||0,ring:n?n.userData.n:null,key:f.ring.userData.emo,want:(u.emotion||0)+":"+(full?"full":Math.min(per,u.emotionCharge||0)+"/"+per)}); } return out; });
  ok(nb.length>=2&&nb.every(x=>x.emo===x.ring&&x.key===x.want),"발밑 숫자 = 감정 단계, 고리 조각 = 감정 충전",nb);
  ok(nb.filter(x=>x.u.startsWith("a")).every(x=>/:[1-9]\d*\/\d+$|:full$/.test(x.key)||x.emo>0),"정답 뒤 사서 감정 고리가 찬다",nb);
  const bar=await p.$('.unit-bar.enemy:not(.dead)'), uid=await bar.getAttribute("data-unit"); await bar.click(); await p.waitForTimeout(350);
  await p.waitForFunction(u=>{ const f=window.__stage.figures.get(u); return f&&(f.ring.material.opacity>f.ringOp||f.ring.scale.x>1.01); },uid,{timeout:3000}).catch(()=>{});   /* 느린 렌더러: 반짝임이 첫 장면에 아직 안 그려졌을 수 있음 */
  const fl=await p.evaluate(u=>{ const f=window.__stage.figures.get(u); return {flash:window.__stage.debug.flash,op:f.ring.material.opacity,base:f.ringOp,sc:f.ring.scale.x,ping:document.querySelector(`.unit-bar[data-unit="${u}"]`).classList.contains("ping")}; },uid);
  ok(fl.flash===uid&&(fl.op>fl.base||fl.sc>1.01)&&fl.ping,"체력바를 누르면 그 캐릭터 발밑 고리가 반짝",fl);
  await p.waitForTimeout(800); await p.waitForFunction(u=>{ const f=window.__stage.figures.get(u); return f&&f.ring.scale.x<1.001; },uid,{timeout:3000}).catch(()=>{});   /* 느린 렌더러: 반짝임 시간은 장면 수로 셈 */ const back=await p.evaluate(u=>{ const f=window.__stage.figures.get(u); return {op:f.ring.material.opacity,base:f.ringOp,sc:f.ring.scale.x}; },uid);
  ok(back.op===back.base&&back.sc===1,"반짝임은 0.9초 뒤 원래대로",back); }
/* 가로·세로 스크린샷 (배정 단계) */
for(const [w,h] of [[844,390],[390,844]]){ await p.setViewportSize({width:w,height:h}); await go("beccaria"); await answer(true);
  await p.click(`.speed-die[data-side="ally"]`); await p.waitForTimeout(400); await p.screenshot({path:join(ROOT,`shots/ui-battle-${w}.png`)}); }
await p.setViewportSize({width:844,height:390}); await go("beccaria"); await p.waitForSelector("#question.on"); await p.screenshot({path:join(ROOT,"shots/ui-question-844.png")});
/* 2026-11-25: 흐트러진 적 상대 방어·회피만 교환(ev.idle)은 무대 연출 없이 넘긴다 */
{ await go("beccaria"); await answer(true);
  const r=await p.evaluate(async()=>{ const A=__studyGame.battleApi, B=Game.battle.state, U=id=>B.units.find(u=>u.id===id), X=A.internals();
    X.e1.cu.stag=1; U("e1").staggered=true; U("a1").light=9; X.a1.handIds.splice(0,X.a1.handIds.length,"silence");
    B.units.filter(u=>u.side==="ally").forEach(u=>u.dice.forEach((d,i)=>{ if(d.card) A.unassign(u.id,i); }));
    A.assign("a1",0,"silence",{unit:"e1",die:null}); window.__battle.render();
    let idlePlays=0, plays=0; const pl=__stage.play; __stage.play=(ev,o)=>{ plays++; if(ev&&ev.idle) idlePlays++; return pl(ev,o); };
    const t=performance.now(); document.getElementById("btn-open").click();
    await new Promise(res=>{ const k=()=>Game.battle.state.phase!=="resolve"&&Game.battle.state.phase!=="assign"||performance.now()-t>20000?res():setTimeout(k,50); setTimeout(k,300); });
    return {idlePlays,plays}; });
  ok(r.idlePlays===0,"흐트러진 적 상대 방어·회피만 교환은 무대 연출 안 함",r); }
/* 2026-12-28 핏빛 정원이 닫힘: 앞에서 빨리 감았어도 닫힘은 제 박자로, 터지는 순간 피해 숫자, 끝나면 원래 층·배정 단계 */
{ await go("beccaria"); await answer(true);
  const r=await p.evaluate(async()=>{ const A=__studyGame.battleApi, m=A.mb, B=m.battle, X=A.internals(), o={cue:[]};
    m.place={kind:"garden",by:"a1",page:"blood-garden",at:B.scene-1,flowers:6,credit:{},last:null}; m.placeUsed={"blood-garden":1}; await __stage.setPlace("garden",{skip:true}); window.__battle.render(); { const f=document.querySelector("#status .flowers"); o.fl=f.hidden?"":f.textContent+"|"+f.dataset.peek; o.en=B.units.filter(u=>u.side==="enemy"&&u.hp>0).length; }
    for(const u of B.units){ u.dice.forEach((d,i)=>{ if(u.side==="ally"&&d.card) A.unassign(u.id,i); }); if(u.side==="enemy"){ u.dice=[]; X[u.id].cu.hp=u.hp=Math.max(u.hp,20); } }
    const pc=__stage.placeClose; __stage.placeClose=(t,q)=>{ o.quick=q.quick(); o.burst=t.burst.length; const ob=q.onBurst; return pc(t,{...q,onCue:n=>{ o.cue.push(n); q.onCue(n); },onBurst:()=>{ ob(); o.at=__stage.place(); o.num=[...document.querySelectorAll("#battle *, #ui *")].filter(e=>!e.children.length&&/^-\d+$/.test(e.textContent)).length; }}); };
    const t=performance.now(); document.getElementById("btn-open").click(); await new Promise(z=>{ const q=()=>Game.battle.state.phase!=="resolve"&&__stage.place()===null&&!document.querySelector("#btn-skip.on")||performance.now()-t>25000?z():setTimeout(q,50); setTimeout(q,300); });
    __stage.placeClose=pc; o.place=__stage.place(); o.scene=B.scene; o.phase=Game.battle.state.phase; o.api=Game.battle.place(); return o; });
  ok(r.quick===false&&r.burst>0&&r.cue.join()==="garden-gather,garden-burst"&&r.at==="garden"&&r.num>=r.burst&&r.place===null&&r.phase!=="resolve","핏빛 정원 닫힘: 전투에서 꽃이 터지며 피해 숫자, 원래 층으로",r);
  ok(r.fl===`6|꽃 6\n닫히면 적마다 피해 ${Math.floor(6/r.en)}`&&await p.waitForFunction(()=>document.querySelector("#status .flowers").hidden,null,{timeout:8000}).then(()=>true,()=>false),"핏빛 정원: 거둔 꽃 수가 막 아래에, 닫히면 사라짐",r); }
/* 2026-11-28 연속 정답 콤보 칩 */
{ await go("beccaria"); await answer(true);
  const c=await p.evaluate(()=>{ const A=__studyGame.battleApi, o={}; A.mb.combo=2; window.__battle.render(); o.two=document.querySelector("#status .combo")?.textContent||"";
    A.mb.combo=3; window.__battle.render(); const el=document.querySelector("#status .combo"); o.three=el?.textContent||""; o.hot=!!el?.classList.contains("hot");
    A.mb.combo=1; window.__battle.render(); o.one=document.querySelector("#status .combo")?.hidden; return o; });
  ok(/연속 2/.test(c.two)&&/연속 3/.test(c.three)&&/\+1/.test(c.three)&&c.hot&&c.one===true,"상태 줄 콤보 칩: 2부터 보이고 3부터 주사위 +1 강조",c); }
/* 2026-12-05 큰 일격 경고: 장착한 적 주사위 .big + 무대 경고 연출(stage.setCharging), 막이 끝나면 꺼짐 */
{ await go("beccaria"); await answer(true);
  const c=await p.evaluate(()=>{ const mb=__studyGame.battleApi.mb, e=Game.battle.state.units.find(u=>u.side==="enemy"&&u.hp>0&&u.dice.length); mb.cards[e.dice[0].card].big=true; window.__battle.render();
    return {big:document.querySelectorAll('.speed-die.big[data-side="enemy"]').length, own:!!document.querySelector(`.speed-die.big[data-unit="${e.id}"][data-die="0"]`), on:__stage.chargingIds(), id:e.id, n:__stage.debug.charging}; });
  ok(c.big===1&&c.own&&c.on.length===1&&c.on[0]===c.id&&c.n===1,"큰 일격: 그 적 주사위에만 표시 + 그 적 무대 경고",c);
  await assignAll(); await p.click("#btn-open"); await p.waitForFunction(()=>Game.battle.state.phase!=="resolve"&&!document.querySelector("#clash-panel.on"),null,{timeout:30000}).catch(()=>{});
  await p.waitForFunction(()=>window.__end||Game.battle.state.phase==="question",null,{timeout:30000}).catch(()=>{});
  const off=await p.evaluate(()=>__stage.chargingIds().length);
  ok(off===0,"큰 일격: 막이 끝나면 경고 꺼짐",off); }
/* 각인(2026-12-24): 문제 자리에 책 세 권 → 한 번 탭하면 바로 문제, 고른 책은 막 아래 표지로, 켜지면 반짝 */
{ await go("beccaria"); await p.evaluate(()=>{ const m=__studyGame.battleApi.mb, c=(id,side)=>({id,side,star:1}); m.battle.phase="imprint"; m.im.offer=[c("insult","good"),c("ml-vs-dl","stain"),c("legality","good")]; window.__battle.render(); });
  const a=await p.evaluate(()=>({n:document.querySelectorAll("#imprint.on .im-card").length,stain:document.querySelectorAll(".im-card.stain p.bad").length,q:!!document.querySelector("#question.on"),img:[...document.querySelectorAll(".im-card img")].every(i=>i.src.includes("/assets/books/"))}));
  await p.waitForSelector("#imprint.fan.show",{timeout:15000}); await p.waitForTimeout(400);
  const still=()=>p.evaluate(()=>[...document.querySelectorAll(".im-card")].map(c=>{ const r=c.getBoundingClientRect(), s=getComputedStyle(c); return [r.x,r.y,r.width,s.filter,s.opacity].join(); }).join("|")), s1=await still(); await p.waitForTimeout(1600); ok(s1===await still(),"각인: 읽는 동안 카드는 자리도 밝기도 그대로",s1); await p.click('.im-card[data-i="1"]'); await p.waitForSelector("#question.on",{timeout:15000});
  const z=await p.evaluate(()=>({on:document.querySelector("#imprint").classList.contains("on"),ims:[...document.querySelectorAll("#status .ims i")].map(i=>i.dataset.im+i.className),taken:Game.battle.imprint().taken.length,phase:Game.battle.state.phase}));
  ok(a.n===3&&a.stain===1&&!a.q&&a.img&&!z.on&&z.ims.length===1&&/^ml-vs-dl.*stain/.test(z.ims[0])&&z.taken===1&&z.phase==="question","각인: 세 권 → 탭 한 번 → 바로 문제, 막 아래 표지",{a,z});
  const f=await p.evaluate(()=>{ const m=__studyGame.battleApi.mb; m.im.taken=[{id:"active-recall",side:"stain",star:1}]; window.__battle.render();
    window.__fx=[]; new MutationObserver(L=>{ for(const r of L) for(const n of r.addedNodes) if(n.matches&&n.matches(".float-num.fx")) __fx.push(n.textContent); }).observe(document.body,{childList:true,subtree:true});   /* 글자는 0.95초 뒤 사라진다 → 느린 기계에서도 뜬 것을 놓치지 않게 */
    return Game.battle.question().type; });
  await answer(true); await p.waitForFunction(()=>__fx.length,null,{timeout:3000}).catch(()=>{}); const fl=await p.evaluate(()=>({fire:!!document.querySelector(".ims i.fire"),tx:__fx})); ok(fl.fire&&fl.tx.some(t=>/책장 \+1/.test(t)),"각인이 켜지면 표지 반짝 + 머리 위 글자",{fl,f}); }
/* 상태 칩(2026-12-24): 키워드마다 아이콘 하나 + 수, 이름은 누르면 쪽지로 */
{ await go("beccaria"); const c=await p.evaluate(()=>{ const B=Game.battle.state, ids=Object.keys(Game.battle.statusInfo), u=B.units.find(u=>u.side==="enemy"); ids.forEach((id,i)=>Game.battle.give(u.id,id,i+1)); window.__battle.render();
    const L=[...document.querySelectorAll(`.unit-bar[data-unit="${u.id}"] .sts i:not(.gm)`)]; return {ids:ids.length,n:L.length,svg:new Set(L.map(i=>(i.querySelector("svg.kw")||{}).innerHTML)).size,txt:L.map(i=>i.textContent).join(""),bar:document.querySelector(`.unit-bar[data-unit="${u.id}"]`).getBoundingClientRect().height}; });
  await p.evaluate(async()=>(await import("/js/ui/peek.js")).bindPeek(document.getElementById("ui")));   /* 쪽지는 app.js 가 붙인다(battle.html 엔 없음) */
  await p.click(".unit-bar.enemy .sts i.st-frag"); await p.waitForTimeout(250); const nt=await p.evaluate(()=>(document.querySelector(".peek-note")||{}).textContent||""); await p.screenshot({path:"shots/status-icons.png"});
  ok(c.n===c.ids&&c.svg===c.ids&&/^\d+$/.test(c.txt)&&/무방비/.test(nt),"상태 칩: 아이콘이 저마다 다르고 이름은 쪽지로",{c,nt}); }
/* 합 연출 중 결과 미리 보이지 않기(2027-01-02): 연출이 시작될 때 체력·상태 칩은 교환 전 그대로, 단계마다 체력은 그 단계 값까지만 */
{ await go("beccaria",3); await answer(true); await assignAll();
  await p.evaluate(()=>{ const api=Game.battle, next=api.stepNext, pl=__stage.play, all=()=>api.state.units;
    for(const u of all()) api.give(u.id,"bleed",3);
    const bars=()=>Object.fromEntries([...document.querySelectorAll(".unit-bar")].map(n=>[n.dataset.unit,{hp:parseInt(n.querySelector(".hp .v").textContent),sts:(n.querySelector(".sts")||{}).textContent||""}]));
    const R=window.__sp={n:0,changed:0,multi:0,bad:[]}; let pre=null;
    window.__battle.render();
    api.stepNext=r=>{ pre=bars(); return next(r); };
    __stage.play=(ev,o)=>{ const was=pre, now=bars(); R.n++; if(JSON.stringify(was)!==JSON.stringify(now)) R.bad.push(["시작",was,now]);
      const late=document.querySelectorAll(".cp-die.again:not(.shown)"); for(const x of late) if(x.offsetHeight) R.bad.push(["다시 굴림 줄"]);
      const on=o.onStep; return pl(ev,{...o,onStep:i=>{ on(i); const b=bars(), s=ev.steps[i], last=i===ev.steps.length-1; if(!last) R.multi++;
        for(const [id,k] of [[ev.ally,"pHp"],[ev.enemy,"gHp"]]) if(b[id]){ const dead=last&&ev.result.dead.includes(id); if(b[id].hp!==(dead?0:s.snap[k])) R.bad.push(["단계"+i,id,b[id].hp,s.snap[k]]); if(b[id].hp>0&&b[id].sts!==was[id].sts) R.bad.push(["칩"+i,id,was[id].sts,b[id].sts]); }
        if(ev.fx.some(f=>f.kind==="bleed")) R.changed++; }}); }; });
  await p.click("#btn-open"); await p.waitForFunction(()=>window.__end||Game.battle.state.phase==="question",null,{timeout:60000}); await p.waitForTimeout(200);
  const sp=await p.evaluate(()=>{ const hp=[...document.querySelectorAll(".unit-bar")].every(n=>parseInt(n.querySelector(".hp .v").textContent)===Game.battle.state.units.find(u=>u.id===n.dataset.unit).hp); return {...__sp,hp}; });
  ok(sp.n>0&&sp.changed>0&&sp.multi>0&&!sp.bad.length&&sp.hp,"합 연출: 결과(체력·상태)를 미리 보이지 않고 단계마다 그만큼만, 끝나면 실제 값",{...sp,bad:sp.bad.slice(0,3)}); }
ok(errs.length===0,"오류 없음",errs);
console.log("fails",fails); await b.close(); server.close(); process.exit(fails?1:0);
