/* 앱 한 바퀴(index.html): 층 → 손님 → 전투 → 결과 → 층, 층마다 무대 분위기, 오류 없음 */
import { chromium } from "playwright-core";
import { LIB_ROOT, launchBrowser } from "./lib/browser.mjs";
import { createServer } from "http";
import { readFileSync, existsSync } from "fs";
import { extname, join, normalize } from "path";
const ROOT=LIB_ROOT;
const MIME={".json":"application/json",".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".woff2":"font/woff2",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".webp":"image/webp",".mp3":"audio/mpeg"};
const server=createServer((q,r)=>{const u=decodeURIComponent((q.url||"/").split("?")[0]);const a=normalize(join(ROOT,u==="/"?"/index.html":u));if(!a.startsWith(ROOT)||!existsSync(a)){r.writeHead(404);return r.end();}r.writeHead(200,{"content-type":MIME[extname(a)]||"application/octet-stream"});r.end(readFileSync(a));});
await new Promise(r=>server.listen(0,"127.0.0.1",r)); const BASE="http://127.0.0.1:"+server.address().port+"/";
const b=await launchBrowser(chromium,{noDraw:true,args:["--no-sandbox","--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"]});
let fails=0; const ok=(c,n,o)=>{if(!c)fails++;console.log(c?"PASS":"FAIL",n,o===undefined?"":JSON.stringify(o).slice(0,700));};
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage(); const errs=[]; p.on("pageerror",e=>errs.push(e.message+(process.env.STK?e.stack:""))); p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
await p.goto(BASE); await p.evaluate(()=>localStorage.clear()); await p.goto(BASE);
await p.waitForSelector('#ui[data-screen="home"]',{timeout:20000});
/* 켜기(2026-12-27): 메뉴가 먼저 그려지고 홀·사서가 온 뒤 이펙트 셰이더를 조금씩 데운다 */
{ const fcp=await p.evaluate(()=>performance.getEntriesByName("first-contentful-paint")[0]?.startTime);
  const done=await p.waitForFunction(()=>window.__app&&window.__app.stage.debug.warm==="done"&&window.__app.stage.debug.lifeN>0,null,{timeout:60000}).then(()=>true,()=>false);
  const w=await p.evaluate(()=>({warm:__app.stage.debug.warm,err:__app.stage.debug.warmErr||null,kind:__app.stage.debug.kind,life:__app.stage.debug.lifeN,frames:__app.stage.debug.frames}));
  ok(done&&!w.err&&w.kind==="hall","켠 뒤 홀·사서가 서고 이펙트 데우기가 뒤에서 끝남",{...w,fcp}); }
ok((await p.$$(".floor-card")).length===0&&!!(await p.$("#nav-bm")),"첫 화면엔 층 카드 없음(무대·제목·메뉴만)");
/* 첫 화면 돌려 보기(2026-12-22) */
const orb=()=>p.evaluate(()=>{ const S=window.__app.stage,o=S.orbitNow,c=S.camera.position,f=S.scene.getObjectByName("hallFront"); return {az:o.state.az,el:o.state.el,zoom:o.state.zoom,on:o.on,front:!!(f&&f.visible),x:c.x,y:c.y,z:c.z}; });
const drag=async(dx,dy)=>{ await p.mouse.move(420,200); await p.mouse.down(); for(let i=1;i<=8;i++){ await p.mouse.move(420+dx*i/8,200+dy*i/8); await p.waitForTimeout(20); } await p.waitForTimeout(150); await p.mouse.up(); };
const o0=await orb(); ok(o0.on&&o0.az===0&&!o0.front&&Math.abs(o0.z-8.2)<0.01,"첫 화면: 처음엔 원래 정면 카메라, 앞쪽 홀은 숨김",o0);
await drag(-300,40); await p.waitForTimeout(900); const o1=await orb();
ok(o1.az>1&&o1.az<2.2&&o1.el>0.05&&o1.front&&o1.x>4,"왼쪽으로 밀면 카메라가 홀을 돌고 앞쪽 홀이 보임",o1);
await p.mouse.wheel(0,-400); await p.waitForTimeout(700); const o2=await orb(); ok(o2.zoom<0.8,"휠로 다가감",o2);
ok(await p.evaluate(()=>{ const S=window.__app.stage,o=S.orbitNow,b={pos:S.camera.position.clone().set(0,2.7,8.2),look:S.camera.position.clone().set(0,1.05,0)},c=S.camera.clone(),s={...o.state}; let good=true;
  for(let d=5;d<360;d+=5) for(const el of [-0.14,0,0.5]) for(const zoom of [0.5,1]){ Object.assign(o.state,{az:d*Math.PI/180,el,zoom}); o.place(c,b); const q=c.position; if(Math.hypot(q.x,q.z-1.4)>9.3||q.z<-8.1||q.y<0.7) good=false; }
  Object.assign(o.state,s); return good; }),"어느 각도·높이·줌에서도 카메라가 벽을 뚫지 않음");
await p.mouse.dblclick(420,200); await p.waitForTimeout(1500);
await p.waitForFunction(()=>window.__app.stage.orbitNow.state.az===0,null,{timeout:6000}).catch(()=>{});   /* 소프트웨어 렌더러에선 프레임이 느려 마저 돌아올 때까지 기다린다 */
const o3=await orb(); ok(o3.az===0&&o3.zoom===1&&!o3.front,"두 번 톡톡 = 정면으로",o3);
await drag(-200,0);
await p.click("#nav-bm"); await p.waitForSelector("#nav-drawer.open"); await p.click('.nav-item[data-go="floors"]');
await p.waitForSelector('#ui[data-screen="floors"]');
{ await drag(-200,0); await p.waitForTimeout(900); const q=await orb(); ok(!q.on&&q.az===0&&!q.front,"다른 화면에선 정면으로 돌아오고 밀어도 안 돌아감",q); }
const nFloors=await p.$$eval(".floor-card",e=>e.length);
ok(nFloors===6,"층 카드 6개",{nFloors});
/* 2026-12-25 층 안내판: 판 하나에 줄이 나란히(폭·왼쪽이 같고 화면 안), 무대엔 접대에 나갈 사서들(전투 고리 없이) */
{ await p.waitForFunction(()=>{ const f=window.__app.stage.figure("lib:"+Game.save.party[0]); return !!f; },null,{timeout:30000});
  const r=await p.evaluate(()=>[...document.querySelectorAll(".floor-row > button")].map(e=>{ const b=e.getBoundingClientRect(); return [b.left,b.width,b.top,b.bottom].map(Math.round); }));
  ok(r.every((b,i)=>b[0]===r[0][0]&&b[1]===r[0][1]&&b[3]<=390&&(!i||b[2]>=r[i-1][3]-1)),"층 안내판: 한 줄씩 나란히, 화면 안",r);
  ok(await p.evaluate(()=>Game.save.party.every(id=>window.__app.stage.figure("lib:"+id))),"층 화면 무대에 접대 나갈 사서들"); }
await p.click('.floor-card[data-floor="memory"]');
await p.waitForSelector('#ui[data-screen="guests"]');
ok(await p.evaluate(()=>window.__app.stage.debug.kind)==="clock","기억의 층 → 시계 기록실");
await p.click('#btn-back');
await p.waitForSelector('#ui[data-screen="floors"]');
await p.click('.floor-card[data-floor="crime"]');
await p.waitForSelector('#ui[data-screen="guests"]');
const nGuests=await p.evaluate(()=>document.querySelectorAll("#ui .guest-card").length);   /* 물러나는 앞 화면(섀도 DOM)의 카드는 세지 않는다 */
ok(nGuests===6,"범죄학 층 손님 6명",{nGuests});
ok(await p.evaluate(()=>window.__app.stage.debug.kind)==="archive","범죄학 층 → 등불 문서고");
/* 2026-12-02: 손님을 누르면 바로 시작하지 않고 정보 탭(적 무리·문항·내성·보상) → [접대 시작] */
await p.click('.guest-card[data-guest="beccaria"]'); await p.waitForSelector(".guest-detail");
{ const d=await p.evaluate(()=>{ const t=document.querySelector(".guest-detail"); return {n:Game.guestInfo("beccaria").enemies.length, txt:t.textContent, foes:t.querySelectorAll(".foes li").length, chips:[...t.querySelectorAll(".rchip")].length, battle:document.querySelector('#ui[data-screen="battle"]')!==null, go:document.getElementById("btn-go").textContent}; });
  ok(!d.battle&&d.foes===d.n&&d.chips===3&&/문항/.test(d.txt)&&/내성/.test(d.txt)&&/접대 시작/.test(d.go),"손님 선택 → 정보 탭(적 무리·내성 3종·문항), 아직 전투 아님",{foes:d.foes,chips:d.chips,go:d.go}); }
await p.click("#btn-back"); await p.waitForSelector(".guest-grid"); await p.click('.guest-card[data-guest="beccaria"]'); await p.waitForSelector("#btn-go");
/* 입장(2026-12-24): 책이 날아와 펼쳐지고 전투가 드러나면 겹이 사라짐, 탭 = 건너뛰기, 같은 손님 재도전은 짧게 */
{ const T=await p.evaluate(async()=>{ const until=async f=>{ const t=performance.now(); while(!f()&&performance.now()-t<15000) await new Promise(r=>setTimeout(r,16)); return Math.round(performance.now()-t); };
    document.getElementById("btn-go").click(); const cover=!!document.querySelector(".mo-open .cv img"); const full=await until(()=>!document.querySelector(".mo-open")), scr=document.getElementById("ui").dataset.screen;
    await until(()=>document.querySelector("#question.on")); __app.nav.battle("beccaria"); const book=!!document.querySelector(".mo-open .mo-book"); await until(()=>!document.querySelector(".mo-open")); await until(()=>document.querySelector("#question.on"));
    __app.nav.floor("crime"); await new Promise(r=>setTimeout(r,500)); document.querySelector('.guest-card[data-guest="beccaria"]').click(); document.getElementById("btn-go").click(); await new Promise(r=>setTimeout(r,60));
    const box=document.querySelector(".mo-open"); box.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true})); const gone=!document.querySelector(".mo-book"); dispatchEvent(new PointerEvent("pointerup")); await until(()=>!document.querySelector(".mo-open"));
    await until(()=>document.getElementById("ui").dataset.screen==="battle"); __app.nav.floor("crime"); await new Promise(r=>setTimeout(r,500)); document.querySelector('.guest-card[data-guest="beccaria"]').click(); return {cover,full,scr,book,gone,left:!!document.querySelector(".mo-open")}; });
  ok(T.cover&&T.full>=700&&T.scr==="battle"&&!T.book&&T.gone&&!T.left,"전투 입장: 책이 펼쳐져 들어가고, 재도전은 책 없이 짧게, 탭하면 건너뜀",T); }
await p.click("#btn-go");
await p.waitForSelector('#ui[data-screen="battle"]');
/* 2026-12-12: 접대 중 뒤로가기 → 화면 안에 계속하기·재도전·나가기(다시 뒤로가기 = 계속하기), 페이지는 떠나지 않음 */
{ await p.waitForSelector("#question.on",{timeout:30000}); const back=()=>p.evaluate(()=>history.back());
  await back(); await p.waitForSelector("#pause-menu",{timeout:3000}).catch(()=>{});
  const m=await p.evaluate(()=>({btn:[...document.querySelectorAll("#pause-menu button")].map(b=>b.textContent),battle:!!document.querySelector('#ui[data-screen="battle"]'),url:location.pathname}));
  ok(m.btn.join()==="계속하기,재도전,나가기"&&m.battle,"접대 중 뒤로가기 → 계속하기·재도전·나가기",m);
  await back(); await p.waitForFunction(()=>!document.querySelector("#pause-menu"),null,{timeout:3000}).catch(()=>{});
  ok(!(await p.$("#pause-menu"))&&!!(await p.$('#ui[data-screen="battle"]')),"다시 뒤로가기 = 계속하기");
  await back(); await p.waitForSelector("#pause-menu"); await p.click('#pause-menu [data-k="go"]');
  ok(!(await p.$("#pause-menu"))&&!!(await p.$("#question.on")),"[계속하기] → 그대로 이어서");
  await back(); await p.waitForSelector("#pause-menu"); await p.click('#pause-menu [data-k="retry"]');
  await p.waitForFunction(()=>Game.battle.state&&document.querySelector("#question.on")&&!document.querySelector(".mo-open"),null,{timeout:30000});   /* 앞 전투의 문제판이 아니라 새 전투가 선 뒤 */
  ok(!(await p.$("#pause-menu"))&&await p.evaluate(()=>Game.battle.state.scene===1&&Game.battle.state.units.every(u=>u.hp===u.maxHp)),"[재도전] → 같은 손님 처음부터"); }
/* 흐름 시험이라 이기는 판으로: 새 저장은 사서 1명이고 2026-12-09부터 사서 1명은 그냥 어렵다(Ruina 정렬) → 적 체력을 낮춘다 */
await p.evaluate(()=>{ const A=__studyGame.battleApi, X=A.internals(); for(const u of A.mb.battle.units) if(u.side==="enemy"){ X[u.id].cu.hp=2; u.hp=2; } });
/* 전투: 정답 → 배정 → 개막 반복 (길게 눌러 연출 건너뛰기) */
let scenes=0;
while(!(await p.$('#ui[data-screen="result"]'))&&scenes<40){
  scenes++;
  await p.waitForSelector("#question.on",{timeout:30000});
  const q=await p.evaluate(()=>{ const q=Game.battle.question(); return {type:q.type,ci:q.correctIndex,answer:q.answer}; });
  if(q.type==="short"){ await p.fill("#q-short",String(q.answer)); await p.click("#q-submit"); } else await p.click(`.q-opt[data-i="${q.ci}"]`);
  const dice=await p.evaluate(()=>Game.battle.state.units.filter(u=>u.side==="ally"&&u.hp>0).flatMap(u=>u.dice.map((d,i)=>({u:u.id,i}))));
  for(const d of dice){ await p.click(`.speed-die[data-unit="${d.u}"][data-die="${d.i}"]`); const c=await p.$("#hand .card:not(.disabled)"); if(!c) continue; await c.click(); const t=await p.$('.speed-die[data-side="enemy"]')||await p.$('.enemy-target'); if(t) await t.click(); }
  await p.click("#btn-open"); await p.mouse.move(422,200); await p.mouse.down(); await p.waitForTimeout(500); await p.mouse.up();
  await p.waitForFunction(()=>document.querySelector('#ui[data-screen="result"]')||document.querySelector("#question.on"),null,{timeout:30000});
}
ok(!!(await p.$('#ui[data-screen="result"]')),"결과 화면",{scenes});
ok(!!(await p.$('#result img[src$="book-7.webp"]')),"결과에 베카리아 책 표지");
await p.screenshot({path:join(ROOT,"shots/app-result-844.png")});
/* 이겨서 책을 얻었으면 결과에서 바로 도서관 책 탭으로(그 손님 책 선택) */
ok(!!(await p.$("#btn-burn")),"결과에 [도서관에서 소각]");
await p.click("#btn-burn"); await p.waitForSelector('#ui[data-screen="library"] .lib-tab[data-tab="books"].on');
ok(!!(await p.$('.book-item.sel[data-guest="beccaria"]'))&&!!(await p.$("#btn-burn1:not([disabled])")),"책 탭에서 베카리아 책이 골라져 있고 바로 소각 가능");
await p.evaluate(()=>window.__app.nav.floors());
await p.waitForSelector('#ui[data-screen="floors"]');
ok(await p.evaluate(()=>JSON.parse(localStorage.getItem("concept-library-game-v1")).conqueredIds.includes("beccaria")),"저장에 베카리아가 책이 됨");
for(const [w,h] of [[844,390],[390,844]]){ await p.setViewportSize({width:w,height:h}); await p.waitForTimeout(300); await p.screenshot({path:join(ROOT,`shots/app-floors-${w}.png`)});
  await p.click('.floor-card[data-floor="crime"]'); await p.waitForSelector('#ui[data-screen="guests"]'); await p.waitForTimeout(300); await p.screenshot({path:join(ROOT,`shots/app-guests-${w}.png`)}); await p.click("#btn-back"); await p.waitForSelector('#ui[data-screen="floors"]'); }
ok(errs.length===0,"오류 없음",errs);
/* 2026-11-27: 크롬 카메라 구멍(흰 띠) 진단 — ?diag 일 때만 화면 크기·안전 영역 표시, 평소엔 없음. 페이지는 어두운 테마라고 알림(color-scheme) */
{ await p.goto(BASE); await p.waitForFunction(()=>window.__app,null,{timeout:30000});
  const plain=await p.evaluate(()=>({diag:!!document.getElementById("diag"),cs:(document.querySelector('meta[name="color-scheme"]')||{}).content||null}));
  await p.goto(BASE+"?diag"); await p.waitForFunction(()=>window.__app,null,{timeout:30000}); await p.waitForTimeout(300);
  const d=await p.evaluate(()=>{ const el=document.getElementById("diag"); return el?{text:el.textContent,pe:getComputedStyle(el).pointerEvents}:null; });
  ok(!plain.diag&&plain.cs==="dark","평소엔 진단 없음, color-scheme=dark",plain);
  ok(d&&/inner/.test(d.text)&&/safe/.test(d.text)&&/screen/.test(d.text)&&d.pe==="none","?diag: 화면·안전 영역 값 표시(터치 막지 않음)",d); }
/* 2026-11-27: 홈 화면 앱으로 설치 가능(크롬 검사 오류 없음, 테스트 브라우저의 시크릿 모드 오류만 뺌) */
{ await p.goto(BASE.replace("127.0.0.1","localhost")); await p.waitForTimeout(2000);
  const c=await p.context().newCDPSession(p); const r=await c.send("Page.getInstallabilityErrors");
  const errs=(r.installabilityErrors||[]).map(e=>e.errorId).filter(id=>id!=="in-incognito");
  ok(errs.length===0,"앱으로 설치 가능(manifest·아이콘)",r.installabilityErrors); }
/* 2026-11-28 손님 카드: 숙달 별 ★, 다시 찾아온 손님은 칩 + 맨 앞, 결과 화면 별 오름 */
{ await p.goto(BASE); await p.waitForFunction(()=>window.__app,null,{timeout:30000});
  const g=await p.evaluate(async()=>{ const s=Game.save; s.conqueredIds=["deterrence"]; s.mastery={beccaria:{stars:2,at:0,due:Date.now()+864e5*5}}; Game.persist&&Game.persist();
    window.__app.nav.floor("crime"); await new Promise(r=>setTimeout(r,300));
    const cards=[...document.querySelectorAll(".guest-card")].map(c=>({id:c.dataset.guest,stars:c.querySelector(".stars")?.textContent||"",due:!!c.querySelector(".revisit")}));
    return cards; });
  const det=g.find(c=>c.id==="deterrence"), bec=g.find(c=>c.id==="beccaria"), nw=g.find(c=>c.id==="legality");
  ok(det&&det.due&&g[0].id==="deterrence"&&/★☆☆/.test(det.stars),"정복만 한(예전) 손님: ★1 + 다시 찾아옴 칩 + 맨 앞",g);
  ok(bec&&/★★☆/.test(bec.stars)&&!bec.due&&nw&&nw.stars==="","★2 손님은 별만, 새 손님은 별 없음",g);
  const rs=await p.evaluate(async()=>{ const S=await import("/js/ui/screens.js"); const d=document.createElement("div"); document.body.appendChild(d);
    S.renderResult(d,{won:true,guestId:"beccaria",isRecall:true,bookGain:1,books:2,gifts:[],correct:8,total:10,explanation:"",mastery:{before:1,after:2},revisit:true},{floors(){},floor(){},battle(){}});
    const q=()=>({on:d.querySelectorAll(".star-row .st.on").length,nw:d.querySelectorAll(".st.new").length,part:d.querySelectorAll(".st.part").length,say:(d.querySelector(".star-row .say")||{}).textContent||"",im:(d.querySelector(".im-gain")||{}).textContent||""});
    const o={gain:q()}; o.play=!!d.querySelector("#result.play canvas.star-fx"); const M=await import("/js/ui/star-fx.js"); o.marks=[M.marksOf({marks:[0,1,1]}).join(""),M.marksOf({correct:6,total:8})]; d.querySelector("h1").dispatchEvent(new PointerEvent("pointerdown",{bubbles:true})); o.skipped=!d.querySelector("#result.play")&&!d.querySelector("canvas");
    const again=(won,mastery)=>{ S.renderResult(d,{won,guestId:"beccaria",isRecall:true,bookGain:1,books:2,gifts:[],correct:6,total:10,explanation:"",mastery},{floors(){},floor(){},battle(){}}); return q(); };
    o.short=again(true,{before:1,after:1,acc:.699,need:.7,from:0}); o.wait=again(true,{before:1,after:1,acc:1,need:.7,from:Date.now()+1e7}); o.max=again(true,{before:3,after:3,acc:1,need:0,from:0}); o.lost=again(false,{before:1,after:1}); d.remove(); return o; });
  ok(rs.gain.on===2&&rs.gain.nw===1&&/두 번째 별/.test(rs.gain.say)&&/→/.test(rs.gain.im),"결과 화면: 별을 받으면 새 별과 달라진 각인",rs.gain);
  ok(rs.play&&rs.skipped,"별 연출은 누르면 바로 끝(캔버스도 치움)",rs); ok(rs.marks[0]==="011"&&rs.marks[1].length===8&&rs.marks[1].filter(Boolean).length===6,"빛 조각: 답한 순서, 기록이 없으면 맞힌 수만큼",rs.marks);
  ok(rs.short.on===1&&rs.short.part===1&&/받지 못했어/.test(rs.short.say)&&/69%.*70%/.test(rs.short.say)&&!rs.short.im,"정답률이 모자라면 덜 찬 별",rs.short);
  ok(/월/.test(rs.wait.say)&&!rs.wait.part&&rs.max.on===3&&!rs.lost.say,"이르면 받을 수 있는 때, 다 받았으면 세 별, 졌으면 별 없음",rs); }
/* 2026-11-28 손님 카드: 난이도(약함) 대신 이 손님에게서 얻을 수 있는 책장마다 ●(얻음)/○(아직) */
{ await p.goto(BASE); await p.waitForFunction(()=>window.__app,null,{timeout:30000});
  const r=await p.evaluate(async()=>{ const s=Game.save; s.unlockedPageIds=[...new Set([...s.unlockedPageIds,"crime-and-punishment"])]; s.pageCounts={...s.pageCounts,"crime-and-punishment":1};
    window.__app.nav.floor("crime"); await new Promise(r=>setTimeout(r,300));
    const c=document.querySelector('.guest-card[data-guest="beccaria"]'), sub=c.querySelector(".sub").textContent, dots=c.querySelector(".got");
    return {sub, dots:dots?dots.textContent:"", n:Game.books.pool("beccaria").length, owned:Game.books.pool("beccaria").filter(e=>e.count>0).length}; });
  ok(!/약함/.test(r.sub)&&r.dots.length===r.n&&(r.dots.match(/●/g)||[]).length===r.owned&&r.owned>=1,"손님 카드: 얻을 수 있는 책장 수만큼 ●/○, 난이도 표기 없음",r); }
/* 손님 정보의 보상: 얻은 것만 이름·등급, 나머지는 ???(2026-12-24). 정보 판은 비치지 않음 */
{ const r=await p.evaluate(async()=>{ document.querySelector('.guest-card[data-guest="beccaria"]').click(); await new Promise(r=>setTimeout(r,200)); const D=Game.data, t=document.querySelector(".pool-tx").textContent, nm=e=>(e.k==="page"?D.PAGE_BY[e.id]:D.KEY_BY[e.id]).name, P=Game.books.pool("beccaria");
    return {leak:P.filter(e=>e.count<1&&t.includes(nm(e))).map(nm),shown:P.filter(e=>e.count>0).every(e=>t.includes(nm(e))),unk:(t.match(/\?\?\?/g)||[]).length,want:P.filter(e=>e.count<1).length,bg:getComputedStyle(document.querySelector(".guest-detail")).backgroundColor}; });
  ok(!r.leak.length&&r.shown&&r.unk===r.want&&/0\.9\d*\)$/.test(r.bg),"손님 정보 보상: 못 얻은 것은 ???",r); }
/* 첫 막부터 각인을 고르는 접대(감정 단계 1로 시작): 입장이 다 끝나고 카메라가 선 뒤에야 각인 컷신(2027-01-01). 아주 느린 기계는 12초 안전 타이머로 */
{ await p.evaluate(()=>{ const B=Game.battle, bg=B.begin; B.begin=(...a)=>{ B.begin=bg; const r=bg(...a), m=__studyGame.battleApi.mb; m.battle.phase="imprint"; m.im.offer=["insult","ml-vs-dl","legality"].map(id=>({id,side:"good",star:2})); return r; };
    const S=window.__app.stage, D=S.debug, n0=D.enter.n, o=window.__ent={}; const off=S.onFrame(()=>{ const t=performance.now(); if(D.enter.n>n0&&D.enter.live) o.in=o.in||t; if(o.in&&!o.out&&!D.enter.live) o.out=t; if(D.cut.live==="imprint"){ o.im=t; off(); } }); window.__app.nav.battle("beccaria"); });
  await p.waitForFunction(()=>window.__ent.im,null,{timeout:60000}); const r=await p.evaluate(()=>{ const o=window.__ent; return {seen:!!o.in,rest:o.im-o.out,wait:o.im-o.in}; });
  ok(r.seen&&(r.rest>=300||r.wait>=11000),"첫 막 각인: 입장이 끝나고 한숨 돌린 뒤 각인 컷신",r); }
/* 적 기믹 칩을 누르면 표 쪽지: 화면 안에 다 들어오고, 다른 곳을 누르면 닫힘(2026-12-24) */
{ await p.evaluate(()=>window.__app.nav.battle("aggravated-theft")); await p.waitForSelector("#hud-bars .gm",{timeout:30000}); await p.waitForFunction(()=>!document.querySelector(".mo-open")&&!document.querySelector("#ui[data-cut]"),null,{timeout:15000}); await p.waitForTimeout(600);   /* 입장 연출(우두머리 등장 컷신까지)이 끝나야 탭이 칩에 닿는다 */
  const bb=await (await p.$("#hud-bars .gm")).boundingBox(); await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2); await p.waitForTimeout(2200);
  const r=await p.evaluate(()=>{ const n=document.querySelector(".peek-note.rich"); if(!n) return null; const b=n.getBoundingClientRect(); return {dt:[...n.querySelectorAll("dt")].map(x=>x.textContent).join(),in:b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight,over:n.scrollWidth>n.clientWidth+1}; });
  ok(r&&/^조건,효과,정답이면,(오답이면,)?지금$/.test(r.dt)&&r.in&&!r.over,"기믹 칩을 누르면 조건·효과·정답이면·지금 쪽지",r);
  const onStage=await p.evaluate(()=>!document.getElementById("ui").contains(document.elementFromPoint(420,120))); await p.mouse.click(420,120); const shut=await p.waitForFunction(()=>!document.querySelector(".peek-note"),null,{timeout:4000}).then(()=>true,()=>false); ok(shut&&onStage,"무대를 누르면 쪽지 닫힘",{shut,onStage}); }
/* 2026-12-02 보스: 잠긴 동안엔 하위 손님 셋이 그대로 나오고 보스는 안 보인다 → 조건이 갖춰지면 책이 합쳐지는 연출 뒤 보스만 나타나고(하위 손님은 서랍으로) */
{ await p.goto(BASE); await p.waitForFunction(()=>window.__app,null,{timeout:30000});
  await p.evaluate(()=>window.__app.nav.floor("criminal-law")); await p.waitForSelector(".guest-grid");
  const l=await p.evaluate(()=>({ids:[...document.querySelectorAll(".guest-card")].map(c=>c.dataset.guest)}));
  ok(["business-value","business-means","business-dispute","credit-bid"].every(x=>l.ids.includes(x))&&!l.ids.includes("business-boss"),"보스가 잠긴 동안: 하위 손님 셋이 목록에 그대로, 보스는 안 보임",l);
  /* 2027-01-02 보스의 낌새: 0권 아무것도 없음 → 1권 같은 실(완성한 책만 빛남) → 한 권 남음 가려진 책 ??? (이름은 안 보임, 눌러도 안 열림) */
  const hint=async parts=>{ await p.evaluate(ps=>{ const s=Game.save; for(const pt of ps) for(const e of Game.data.BOOK_POOLS[pt]){ if(e.k==="page"){ s.pageCounts={...(s.pageCounts||{}),[e.id]:2}; if(!s.unlockedPageIds.includes(e.id)) s.unlockedPageIds.push(e.id);} else if(!s.unlockedKeyIds.includes(e.id)) s.unlockedKeyIds.push(e.id); } window.__app.nav.floor("criminal-law"); },parts); await p.waitForTimeout(600);
    return p.evaluate(()=>{ const q=s=>[...document.querySelectorAll("#ui "+s)], v=q(".veil-card"); return {tied:q(".guest-card .thread").map(x=>x.closest(".guest-card").dataset.guest).sort().join(),lit:q(".guest-card .thread.lit").map(x=>x.closest(".guest-card").dataset.guest).sort().join(),veil:v.length,tx:v.map(x=>x.textContent.trim()).join(),last:!!v[0]&&!v[0].nextElementSibling,leak:document.querySelector("#ui .guest-grid").innerHTML.includes("대서고")}; }); };
  const h0=await hint([]), h1=await hint(["business-value"]), h2=await hint(["business-means"]);
  ok(!h0.tied&&!h0.veil&&h1.tied==="business-dispute,business-means,business-value"&&h1.lit==="business-value"&&!h1.veil,"보스의 낌새: 0권은 아무것도 없고 1권부터 묶인 책에 실, 완성한 책만 빛남",{h0,h1});
  ok(h2.lit==="business-means,business-value"&&h2.veil===1&&h2.tx==="???"&&h2.last&&!h2.leak,"한 권 남으면 목록 끝에 가려진 책 ???, 보스 이름은 안 보임",h2);
  await p.evaluate(()=>{ const s=Game.save; for(const pt of ["business-value","business-means","business-dispute"]) for(const e of Game.data.BOOK_POOLS[pt]){ if(e.k==="page"){ s.pageCounts={...(s.pageCounts||{}),[e.id]:2}; if(!s.unlockedPageIds.includes(e.id)) s.unlockedPageIds.push(e.id);} else if(!s.unlockedKeyIds.includes(e.id)) s.unlockedKeyIds.push(e.id); } });
  const pend=await p.evaluate(()=>({pending:Game.boss.pending("business-boss"),shown:Game.boss.shown("business-boss")}));
  await p.evaluate(()=>window.__app.nav.floor("criminal-law")); await p.waitForSelector("#merge-skip",{timeout:5000}).catch(()=>{});
  const mid=await p.evaluate(()=>({scene:!!document.getElementById("merge-skip"),phase:window.__app.stage.debug.merge&&window.__app.stage.debug.merge.phase,n:window.__app.stage.debug.merges||0}));
  await p.waitForSelector(".guest-card.boss",{timeout:30000});
  const after=await p.evaluate(()=>({ids:[...document.querySelectorAll(".guest-card")].map(c=>c.dataset.guest),merged:!!Game.save.bossMerged["business-boss"],banner:!!document.querySelector(".merge-banner")}));
  ok(pend.pending&&!pend.shown&&mid.scene&&mid.n>=1,"조건 충족 → 합쳐짐 연출이 먼저(보스는 아직 안 보임)",{pend,mid});
  ok(after.ids.includes("business-boss")&&!["business-value","business-means","business-dispute"].some(x=>after.ids.includes(x))&&after.ids.includes("credit-bid")&&after.merged&&after.banner,"연출 뒤: 보스만 목록에(하위 손님은 빠짐, 신용훼손 손님은 그대로), 본 것으로 저장",after);
  await p.evaluate(()=>window.__app.nav.floor("criminal-law")); await p.waitForSelector(".guest-grid"); ok(!(await p.$("#merge-skip")),"한 번 본 연출은 다시 안 나옴");
  await p.click('.guest-card[data-guest="business-boss"]'); await p.waitForSelector(".guest-detail.boss");
  const d=await p.evaluate(()=>({rows:[...document.querySelectorAll(".drawer-row")].map(r=>r.dataset.part), go:document.getElementById("btn-go").disabled}));
  ok(d.rows.join()==="business-value,business-means,business-dispute"&&!d.go,"보스 정보 탭: 서랍에 하위 손님 3명, 접대 시작 가능",d);
  await p.click('.drawer-row[data-part="business-dispute"]'); await p.waitForSelector("#btn-go");
  const q=await p.evaluate(()=>({t:document.querySelector(".gd-title h2").textContent, go:document.getElementById("btn-go").disabled}));
  ok(/쟁의/.test(q.t)&&!q.go,"서랍에서 하위 손님을 누르면 그 손님 정보 탭 → 접대 시작 가능",q);
  await p.click("#btn-back"); await p.waitForSelector(".guest-detail.boss"); ok(true,"하위 손님 정보 탭 ← 보스로 돌아감"); }
/* 2026-12-01 설정 → 저장 옮기기(화면 안에서, 팝업 없이): 내보내기 코드를 다른 기기(빈 저장)에서 가져오면 이어진다 */
{ await p.goto(BASE); await p.waitForFunction(()=>window.__app,null,{timeout:30000});
  const code=await p.evaluate(async()=>{ Game.save.conqueredIds=["beccaria","marker-y"]; Game.persist(); document.getElementById("btn-set").click(); await new Promise(r=>setTimeout(r,100));
    [...document.querySelectorAll(".set-panel button")].find(b=>b.dataset.k==="tx").click(); await new Promise(r=>setTimeout(r,100));
    document.querySelector('[data-k="tx-copy"]').click(); await new Promise(r=>setTimeout(r,600)); return document.getElementById("tx-out")&&document.getElementById("tx-out").value; });
  ok(/^CL1[zp]\./.test(code||""),"저장 옮기기: 내보내기 칸에 코드가 나옴",String(code).slice(0,30));
  await p.evaluate(()=>localStorage.clear()); await p.goto(BASE); await p.waitForFunction(()=>window.__app,null,{timeout:30000});   /* 새 기기 */
  const empty=await p.evaluate(()=>Game.save.conqueredIds.includes("marker-y")); 
  await p.evaluate(async c=>{ document.getElementById("btn-set").click(); await new Promise(r=>setTimeout(r,100));
    [...document.querySelectorAll(".set-panel button")].find(b=>b.dataset.k==="tx").click(); await new Promise(r=>setTimeout(r,100));
    const ta=document.getElementById("tx-in"); ta.value=c; ta.dispatchEvent(new Event("input",{bubbles:true}));
    document.querySelector('[data-k="tx-import"]').click(); await new Promise(r=>setTimeout(r,500)); },code);
  const first=await p.evaluate(()=>document.querySelector('[data-k="tx-import"]').textContent);
  await Promise.all([p.waitForNavigation({timeout:20000}).catch(()=>{}),p.evaluate(()=>document.querySelector('[data-k="tx-import"]').click())]);
  await p.waitForFunction(()=>window.__app,null,{timeout:30000});
  const after=await p.evaluate(()=>Game.save.conqueredIds.join());
  ok(!empty&&/한 번 더|덮어/.test(first)&&after==="beccaria,marker-y","저장 옮기기: 붙여넣고 두 번 눌러 가져오면 새 기기에서 이어짐",{empty,first,after}); }
/* 2026-12-02 설정 → 플레이 기록: 복사 칸에 기록 JSON(판 수 그대로) */
{ await p.goto(BASE); await p.waitForFunction(()=>window.__app,null,{timeout:30000});
  const r=await p.evaluate(async()=>{ Game.save.playLog=[{v:1,at:1,g:"beccaria",r:"win",sc:5,n:1,hp:50,ehp:0,a:[],p:{}},{v:1,at:2,g:"pomodoro",r:"quit",sc:1,n:1,hp:90,ehp:90,a:[],p:{}}];
    document.getElementById("btn-set").click(); await new Promise(r=>setTimeout(r,100));
    [...document.querySelectorAll(".set-panel button")].find(b=>b.dataset.k==="log").click(); await new Promise(r=>setTimeout(r,100));
    const note=document.querySelector(".set-panel .tx-note").textContent;
    document.querySelector('[data-k="log-copy"]').click(); await new Promise(r=>setTimeout(r,500));
    const t=document.getElementById("tx-out"); let n=-1; try{ n=JSON.parse(t.value).log.length; }catch(e){}
    document.querySelector('[data-k="tx-back"]').click(); await new Promise(r=>setTimeout(r,100));
    [...document.querySelectorAll(".set-panel button")].find(b=>b.dataset.k==="tx").click(); await new Promise(r=>setTimeout(r,100));
    return {note,n,leak:!!document.getElementById("tx-out")}; });
  ok(/2판/.test(r.note)&&r.n===2&&!r.leak,"플레이 기록: 판 수 표시, 복사 칸에 기록 JSON, 저장 옮기기 칸엔 안 남음",r); }
/* 2026-12-22 본편: 첫 화면에서 한 장, 끝까지 봐야 본 것으로 저장, 도서관 [기록] 탭은 본 장이 있을 때만 */
{ const keep=await p.evaluate(()=>{ const k=JSON.stringify(Game.save.story||null); Game.save.story={seen:[],starsAt:0,finaleWon:false}; Game.persist(); return k; });
  const go=async q=>{ await p.goto(BASE+q); await p.waitForFunction(()=>window.__app,null,{timeout:30000}); };
  const st=()=>p.evaluate(()=>({lore:!!document.getElementById("lore"),seen:Game.save.story.seen.join(),tab:!!document.querySelector('.lib-tab[data-tab="story"]')}));
  await go(""); await p.evaluate(()=>window.__app.nav.library()); const a=await st(); ok(!a.lore&&a.seen===""&&!a.tab,"자동 테스트에선 본편을 안 틀고, 본 장이 없으면 [기록] 탭도 없음",a);
  await go("?story=1"); await p.waitForSelector("#lore .lore-text"); await p.keyboard.press("Escape"); await p.waitForTimeout(300); const b1=await st(); ok(!b1.lore&&b1.seen==="","?story=번호 는 보기만 하고 저장 안 함",b1);
  await go("?story=on"); await p.waitForSelector("#lore .lore-text"); const mid=await st(); await p.keyboard.press("Escape"); await p.waitForTimeout(300); const c=await st();
  ok(mid.seen===""&&!c.lore&&c.seen==="0","첫 화면에서 서장을 틀고 끝나야 본 것으로 저장",{mid,c});
  await p.evaluate(()=>window.__app.nav.library("story")); const d=await p.evaluate(()=>({items:document.querySelectorAll(".story-item").length,ps:document.querySelectorAll(".story-text p").length,want:STORY[0].paras.length,fit:(e=>e.scrollWidth<=e.clientWidth+1)(document.querySelector(".story-text"))}));
  ok(d.items===1&&d.ps===d.want&&d.fit,"[기록] 탭에서 본 장을 다시 읽음",d);
  await p.evaluate(k=>{ Game.save.story=JSON.parse(k)||undefined; Game.persist(); localStorage.removeItem("concept-library-libtab"); },keep); await go(""); }

/* 2026-12-09 손님 이야기: 자동 테스트에선 안 틀고(?lore=1 이면 틂), 탭 = 다음 문단, 길게 누르기 = 건너뛰기 → 전투. 손님 정보에 기록, 표지 각인 */
{ await p.goto(BASE); await p.waitForFunction(()=>window.__app,null,{timeout:30000});
  await p.evaluate(()=>{ Game.save.loreSeen={}; Game.persist(); window.__app.nav.battle("beccaria"); });
  await p.waitForSelector("#question.on",{timeout:30000}); const off=await p.evaluate(()=>({lore:!!document.getElementById("lore"),seen:(Game.save.loreSeen||{}).beccaria|0}));
  ok(!off.lore&&off.seen===0,"자동 테스트(webdriver)에서는 이야기를 안 틀고 본 것으로도 안 침",off);
  await p.goto(BASE+"?lore=1"); await p.waitForFunction(()=>window.__app,null,{timeout:30000});
  await p.evaluate(()=>{ const s=Game.save; s.loreSeen={}; s.conqueredIds=s.conqueredIds.filter(x=>x!=="beccaria"); delete (s.mastery||{}).beccaria; Game.persist(); window.__app.nav.battle("beccaria"); });
  await p.waitForSelector("#lore .lore-text",{timeout:30000});
  await p.waitForFunction(()=>!document.querySelector(".mo-open"),null,{timeout:10000}); await p.waitForTimeout(500);   /* 책 펼침 연출 중의 탭은 연출 건너뛰기라 이야기까지 안 간다 */
  const t0=await p.textContent("#lore .lore-text"); const box=await (await p.$("#lore")).boundingBox();
  await p.mouse.click(box.x+box.width/2,box.y+box.height/2); await p.waitForTimeout(150); const t1=await p.textContent("#lore .lore-text");
  /* 길게 누르기는 문제 보기가 뜰 아래쪽에서: 뗄 때 그 보기가 눌리면 안 됨(2026-12-12) */
  await p.mouse.move(box.x+box.width/2,box.y+box.height-40); await p.mouse.down(); await p.waitForSelector("#question.on",{timeout:30000}); await p.waitForTimeout(300); await p.mouse.up(); await p.waitForTimeout(400);
  const after=await p.evaluate(()=>({lore:!!document.getElementById("lore"),seen:(Game.save.loreSeen||{}).beccaria|0,help:/탭|누르/.test(document.body.textContent),answered:Game.battle.state.question.answered}));
  ok(after.answered===false,"이야기를 건너뛴 손가락을 떼도 문제 보기가 안 눌림",after);
  ok(t0&&t1&&t0!==t1,"탭하면 다음 문단",[t0.slice(0,20),t1.slice(0,20)]);
  ok(!after.lore&&after.seen===1,"길게 누르면 건너뛰고 전투(1차 발현을 본 것으로 기록)",after);
  /* 터치로 마지막 문단을 넘긴 손가락이 그 자리에 뜬 문제 보기를 누르면 안 됨(2026-12-12 큐 양: 읽다가 넘겼더니 답이 골라짐) */
  { const tc=await b.newContext({viewport:{width:844,height:390},hasTouch:true}), tp=await tc.newPage();
    const go=async q=>{ await tp.goto(BASE+q); await tp.waitForFunction(()=>window.__app,null,{timeout:30000}); await tp.evaluate(()=>{ Game.save.loreSeen={}; Game.persist(); window.__app.nav.battle("beccaria"); }); };
    await go("?lore=0"); await tp.waitForSelector("#question.on",{timeout:30000});   /* 같은 화면에서 첫 보기(단답이면 [확인]) 자리를 먼저 잰다 */
    const optPt=await tp.evaluate(()=>{ const r=document.querySelector("#question .q-opt, #q-submit").getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; });
    await go("?lore=1");
    await tp.waitForSelector("#lore .lore-text",{timeout:30000});
    for(let k=0;k<30&&!(await tp.$("#question.on"));k++){ await tp.touchscreen.tap(optPt.x,optPt.y); await tp.waitForTimeout(450); }
    await tp.waitForTimeout(400); const r=await tp.evaluate(()=>({q:!!document.querySelector("#question.on"),answered:Game.battle.state.question.answered,lore:!!document.getElementById("lore"),dots:document.querySelectorAll("#lore .lore-dots i.on").length}));
    ok(r.q&&r.answered===false&&!r.lore,"터치로 이야기를 끝까지 넘겨도 그 자리 문제 보기가 안 눌림",{...r,optPt}); await tc.close(); }
  await p.evaluate(()=>{ window.__app.nav.floors(); }); await p.waitForTimeout(200);
  const d=await p.evaluate(async()=>{ const s=Game.save, now=Date.now(); s.conqueredIds=[...new Set([...s.conqueredIds,"beccaria","bentham"])];
    s.mastery={...s.mastery,beccaria:{stars:3,at:now,due:now+864e5*30},bentham:{stars:1,at:0,due:now-1000}}; s.loreSeen={beccaria:3}; Game.persist();
    window.__app.nav.floor("crime"); await new Promise(r=>setTimeout(r,300));
    const card=id=>document.querySelector(`.guest-card[data-guest="${id}"] .cover-w`);
    const o={settled:card("beccaria")?.classList.contains("settled"),seals:card("beccaria")?.querySelectorAll(".seal i.on").length,faded:card("bentham")?.classList.contains("faded")};
    document.querySelector('.guest-card[data-guest="beccaria"]').click(); await new Promise(r=>setTimeout(r,200));
    o.parts=[...document.querySelectorAll(".lore-book .lore-part h4")].map(h=>h.textContent); return o; });
  ok(d.settled&&d.seals===3&&d.faded,"표지 각인: ★3 정착·눈금 3, 다시 찾아온 손님은 흐림",d);
  ok(d.parts.length===8&&d.parts[0]==="탈출"&&d.parts[7]==="갇히기 전의 기억","손님 정보 기록: ★3이면 8구역 전부",d.parts); }
console.log("fails",fails); await b.close(); server.close(); process.exit(fails?1:0);
