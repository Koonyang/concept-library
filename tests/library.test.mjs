/* 서랍·도서관(책·덱·사서·기프트) 화면: 이동, 소각, 덱 편성, 장착, 스크롤 유지 */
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
const home=async()=>{ await p.goto(BASE); await p.waitForSelector('#ui[data-screen="home"]',{timeout:20000}); };
const openNav=async()=>{ await p.click("#nav-bm"); await p.waitForSelector("#nav-drawer.open"); };
await p.goto(BASE); await p.evaluate(()=>localStorage.clear()); await home();
/* ---------- Task 1: 서랍 ---------- */
await openNav(); const items=await p.$$eval(".nav-item",e=>e.map(x=>x.dataset.go));
ok(JSON.stringify(items)==='["floors","library","moon"]',"서랍 항목 접대·도서관·계시",items);
await p.click('.nav-item[data-go="library"]'); await p.waitForSelector('#ui[data-screen="library"]');
ok(!(await p.$("#nav-drawer.open")),"이동하면 서랍 닫힘");
await openNav(); await p.click('.nav-item[data-go="moon"]'); await p.waitForSelector('#ui[data-screen="moon"]');
await openNav(); await p.mouse.click(700,200); await p.waitForTimeout(250);
ok(!(await p.$("#nav-drawer.open")),"서랍 밖을 누르면 닫힘");
await openNav(); await p.click('.nav-item[data-go="floors"]'); await p.waitForSelector('#ui[data-screen="floors"]');
await p.click('.floor-card[data-floor="memory"]'); await p.waitForSelector('#ui[data-screen="guests"]');
ok(!!(await p.$("#nav-bm")),"손님 화면에도 서랍 버튼");
await p.click('.guest-card[data-guest="pomodoro"]'); await p.waitForSelector("#btn-go"); await p.click("#btn-go"); await p.waitForSelector('#ui[data-screen="battle"]');
ok(!(await p.$("#nav-bm"))&&!(await p.$("#btn-set")),"전투 화면엔 서랍·설정 없음");
/* ---------- Task 2: 책 탭 ---------- */
const lib=async(tab)=>{ await home(); await openNav(); await p.click('.nav-item[data-go="library"]'); await p.waitForSelector('#ui[data-screen="library"]'); if(tab){ await p.click(`.lib-tab[data-tab="${tab}"]`); await p.waitForSelector(`.lib-tab[data-tab="${tab}"].on`); } };
await p.evaluate(()=>localStorage.clear()); await lib("books");
ok(!!(await p.$(".lib-pane .empty")),"책이 없으면 빈 상태 안내");
await p.evaluate(()=>{ const G=__studyGame; G.acq.addBooks(G.save,"pomodoro",2); Game.persist(); });
await lib("books");
await p.evaluate(()=>{ let z=7; Math.random=()=>{z|=0;z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}; });
const n0=await p.$eval('.book-item[data-guest="pomodoro"] .cnt',e=>e.textContent);
const hall0=await p.evaluate(()=>window.__app&&window.__app.stage.debug.kind);
ok(hall0==="hall","도서관 화면 무대 = 중앙 홀(화로)",hall0);
await p.click('.book-item[data-guest="pomodoro"]');
/* 못 얻은 책장은 이름·등급·확률을 가리고, 얻은 것만 이름과 등급(2026-12-24 큐 양) */
const poolView=()=>p.evaluate(()=>{ const D=Game.data, P=Game.books.pool("pomodoro"), nm=e=>(e.k==="page"?D.PAGE_BY[e.id]:D.KEY_BY[e.id]).name, li=[...document.querySelectorAll(".pool li")], tx=document.querySelector(".pool").textContent;
  return {n:P.length,rows:li.length,own:P.filter(e=>e.count>0).length,leak:P.filter(e=>e.count<1&&tx.includes(nm(e))).map(nm),shown:P.filter(e=>e.count>0).every(e=>tx.includes(nm(e))),unk:li.filter(x=>x.textContent.trim()==="???").length,rar:document.querySelectorAll(".pool .rar").length}; });
{ const v=await poolView(); ok(v.rows===v.n&&!v.leak.length&&v.shown&&v.unk===v.n-v.own&&v.rar===v.own,"책 탭: 못 얻은 책장은 ???",v); }
await p.click("#btn-burn1");
const burningCls=await p.evaluate(()=>document.getElementById("ui").classList.contains("burning"));
await p.waitForSelector("#burn-result");
ok(burningCls&&!(await p.evaluate(()=>document.getElementById("ui").classList.contains("burning"))),"소각 컷신 동안만 패널이 물러남(#ui.burning)");
ok((await p.$eval("#burn-result .eyebrow",e=>e.textContent)).includes("정화"),"결과 카드: N권 정화");
const gets=await p.$$eval("#burn-result .burn-get",e=>e.length);
ok(gets>=1,"1권 소각 → 결과 카드에 얻은 것",{gets});
{ const d=await p.evaluate(()=>{ const li=document.querySelector("#burn-result .burn-get"), nm=li.querySelector("b").textContent, D=Game.data, P=[...D.COMBAT_PAGES,...D.KEY_PAGES].find(x=>x.name===nm), t=li.textContent; return {nm,dice:!P.dice||P.dice.every(x=>t.includes(x.type+" "+x.min+"~"+x.max)),text:!P.text||t.includes(P.text),rar:!!li.querySelector(".rar"),fit:document.querySelector("#burn-ok").getBoundingClientRect().bottom<=innerHeight}; });
  ok(d.dice&&d.text&&d.rar&&d.fit,"결과 카드에 등급·주사위·효과까지",d); }
await p.click("#burn-ok"); const n1=await p.$eval('.book-item[data-guest="pomodoro"] .cnt',e=>e.textContent).catch(()=>"없음");
ok(n0.includes("2")&&n1.includes("1"),"권 수 2 → 1",{n0,n1});
{ const v=await poolView(); ok(v.own>=1&&!v.leak.length&&v.shown&&v.unk===v.n-v.own&&v.rar===v.own,"얻은 책장만 이름·등급이 드러남",v); }
/* ---------- Task 3: 덱 탭 ---------- */
await p.evaluate(()=>__studyGame.giveAllPages()); await lib("deck");
const cnt=async()=>p.$eval("#deck-count",e=>+e.textContent.match(/\d+/)[0]);
const d0=await cnt();
await p.$eval("#deck-pool",e=>{ e.scrollTop=e.scrollHeight; }); const st0=await p.$eval("#deck-pool",e=>e.scrollTop);
const cards=await p.$$("#deck-pool .pool-card:not(.full)"); await cards[cards.length-1].click(); const d1=await cnt(); const st1=await p.$eval("#deck-pool",e=>e.scrollTop);
ok(d1===d0+1,"풀 카드 눌러 덱에 넣기",{d0,d1});
ok(Math.abs(st1-st0)<4,"넣어도 목록 스크롤 그대로",{st0,st1});
ok(await p.$eval("#deck-pool .pool-card .rng",e=>/~/.test(e.textContent)&&/정답/.test(e.textContent)&&/오답/.test(e.textContent)),"카드에 정답·오답 범위");
/* 덱 더미(2026-12-12): 짧게 누르면 목록의 그 책장으로, 오른쪽으로 밀면 빼기 */
const swipe=async()=>{ const b=await (await p.$("#deck-slots .slot-card")).boundingBox(), x=b.x+b.width/3, y=b.y+b.height/2;
  await p.mouse.move(x,y); await p.mouse.down(); for(let s=1;s<=6;s++){ await p.mouse.move(x+s*14,y); await p.waitForTimeout(10); } await p.mouse.up(); await p.waitForTimeout(60); };
{ await p.$eval("#deck-pool",e=>{ e.scrollTop=0; }); const sl=await p.$$("#deck-slots .slot-card"), last=sl[sl.length-1], pid=await last.getAttribute("data-page");
  await last.click();
  /* 부드러운 스크롤이 느린 컨테이너에선 0.7초를 넘기도 해서, 그 책장이 목록 안에 들어올 때까지(최대 2.5초) 기다림 */
  await p.waitForFunction(id=>{ const pool=document.querySelector("#deck-pool"), c=pool&&pool.querySelector(`.pool-card[data-page="${id}"]`); if(!c) return false; const pr=pool.getBoundingClientRect(), cr=c.getBoundingClientRect(); return cr.top>=pr.top-2&&cr.top<pr.bottom-10; },pid,{timeout:2500}).catch(()=>{});
  const j=await p.evaluate(id=>{ const pool=document.querySelector("#deck-pool"), c=pool.querySelector(`.pool-card[data-page="${id}"]`), pr=pool.getBoundingClientRect(), cr=c.getBoundingClientRect();
    return {flash:c.classList.contains("flash"),inView:cr.top>=pr.top-2&&cr.top<pr.bottom-10}; },pid);
  ok(await cnt()===d0+1&&j.flash&&j.inView,"덱 칸 짧게 누르면 빼지 않고 목록의 그 책장으로",j); }
await swipe(); ok(await cnt()===d0,"덱 칸 오른쪽으로 밀어 빼기");
while(await cnt()>5) await swipe();
ok(!!(await p.$("#deck-count.warn")),"6장 미만이면 경고");
ok(!(await p.$(".tray.on")),"서랍은 처음엔 닫힘");
await p.click('.drawer[data-drawer="type"]'); await p.click('.chip[data-f="type"][data-v="방어"]'); const types=await p.$$eval("#deck-pool .pool-card",e=>e.map(x=>x.dataset.types));
ok(types.length>0&&types.every(t=>t.includes("방어")),"종류 필터",{n:types.length});
await p.click('.chip[data-f="type"][data-v="회피"]'); const types2=await p.$$eval("#deck-pool .pool-card",e=>e.map(x=>x.dataset.types));
ok(types2.length>types.length&&types2.every(t=>t.includes("방어")||t.includes("회피"))&&types2.some(t=>!t.includes("방어")),"서랍 안 여러 개 고르기 = 또는",{a:types.length,b:types2.length});
ok(await p.$eval('.drawer[data-drawer="type"] .n',e=>e.textContent.trim())==="2","서랍 손잡이에 고른 개수");
await p.click('.drawer[data-drawer="cost"]'); await p.click('.chip[data-f="cost"][data-v="0"]');
const c0=await p.$$eval("#deck-pool .pool-card",e=>e.map(x=>x.querySelector(".cost").textContent.trim()[0]));
ok(c0.length<types2.length&&c0.every(c=>c==="0"),"서랍끼리 = 그리고",{n:c0.length});
await p.click('.chip.clear[data-f="cost"]'); await p.click('.drawer[data-drawer="type"]'); await p.click('.chip.clear[data-f="type"]');
ok((await p.$$("#deck-pool .pool-card")).length>types2.length,"비우기 → 전부");
/* 키워드 서랍·검색 칸(2026-12-28) */
{ const own=await p.evaluate(()=>{ window.__ownKeep={...__studyGame.save.pageCounts}; for(const q of Game.data.COMBAT_PAGES) __studyGame.save.pageCounts[q.id]=1; Game.persist(); return Game.data.COMBAT_PAGES.length; }); await lib("deck");
  const shown=()=>p.$$eval("#deck-pool .pool-card",e=>e.map(x=>({id:x.dataset.page,tx:x.textContent})));
  const all=(await shown()).length; await p.click('.drawer[data-drawer="kw"]'); const chips=await p.$$eval('.chip[data-f="kw"][data-v]:not(.clear)',e=>e.map(x=>x.dataset.v));
  await p.click('.chip[data-f="kw"][data-v="출혈"]'); const bl=await shown();
  ok(chips.includes("출혈")&&chips.includes("경계")&&bl.length>3&&bl.length<all&&bl.every(c=>/출혈/.test(c.tx))&&bl.some(c=>c.id==="blood-garden"),"키워드 서랍: 출혈 책장만(핏빛 정원 포함)",{own,all,n:bl.length,chips});
  await p.click('.chip.clear[data-f="kw"]');
  await p.evaluate(()=>{ window.__fi=document.querySelector(".find input"); }); await p.click(".find input"); await p.keyboard.type("핏빛"); const nm=await shown();
  ok(nm.length===1&&nm[0].id==="blood-garden"&&await p.evaluate(()=>document.activeElement===window.__fi),"검색: 이름으로, 치는 동안 입력 칸은 그대로",nm.map(c=>c.id));
  await p.fill(".find input","관통 속박"); const two=await shown(); ok(two.length>0&&two.every(c=>/관통/.test(c.tx)&&/속박/.test(c.tx)),"검색: 띄어 쓰면 둘 다 맞는 책장",{n:two.length});
  await p.click(".find-x"); ok((await shown()).length===all&&await p.$eval(".find input",e=>e.value)==="","× = 전부");
  /* 키워드 누르기(2026-12-31): 뜻 쪽지만 뜨고 덱에는 안 꽂힌다 */
  { await p.fill(".find input","정화"); const L=await shown(), sel='#deck-pool .pool-card[data-page="check-source"]', deck=()=>p.evaluate(()=>Game.deck.active().pageIds.join()), d0=await deck();
    await p.click(sel+' [data-kw="cleanse"]'); await p.waitForTimeout(250); const n=await p.evaluate(()=>{ const x=document.querySelector(".peek-note"), b=x&&x.getBoundingClientRect(); return x&&{tx:x.textContent,in:b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight}; });
    if(process.env.KW_SHOT) await p.screenshot({path:"shots/kw-tap.png"});
    ok(L.some(c=>c.id==="check-source"&&/정화 1\./.test(c.tx))&&n&&n.in&&/정화.*나쁜 상태/.test(n.tx)&&await deck()===d0,"키워드를 누르면 뜻 쪽지, 덱은 그대로",{n,ids:L.map(c=>c.id)});
    await p.click(sel+" .top b"); await p.waitForTimeout(250); ok(!(await p.$(".peek-note.on"))&&await deck()!==d0,"키워드 밖을 누르면 쪽지가 닫히고 전처럼 덱에"); await p.click(sel+" .top b"); await p.click(".find-x"); }
  /* 비밀 책서랍(2027-01-02): 꾹 누르면 작은 서랍에 쌓이고 목록은 그대로, 당기면 이어진 책장 */
  { const deck=()=>p.evaluate(()=>Game.deck.active().pageIds.join()), card=id=>`#deck-pool .pool-card[data-page="${id}"]`, picks=()=>p.$$eval(".rel-chips .chip",e=>e.map(x=>x.dataset.rel)), relL=()=>p.$$eval("#rel-pool .pool-card",e=>e.map(x=>({id:x.dataset.page,tx:x.textContent}))), d0=await deck();
    const hold=async sel=>{ await p.$eval(sel,e=>{ const r=e.getBoundingClientRect(), q=e.parentElement.getBoundingClientRect(); if(r.top<q.top||r.top+20>q.bottom) e.scrollIntoView({block:"center"}); }); await p.waitForTimeout(150); const b=await p.locator(sel).boundingBox(), id=sel.match(/data-page="([^"]+)/)[1], n=(await picks()).includes(id); await p.mouse.move(b.x+b.width*.4,b.y+12); await p.mouse.down(); await p.waitForFunction(([id,n])=>!!document.querySelector(`.rel-chips .chip[data-rel="${id}"]`)!==n,[id,n],{timeout:8000}).catch(()=>{}); await p.mouse.up(); await p.waitForTimeout(400); };
    const pull=async dy=>{ const b=await p.locator(".rel-pull").boundingBox(), x=b.x+b.width/2, y=b.y+b.height/2; await p.mouse.move(x,y); await p.mouse.down(); for(let i=1;i<=6;i++) await p.mouse.move(x,y+dy*i/6); await p.waitForTimeout(60); await p.mouse.up(); await p.waitForTimeout(450); };
    { const n=await p.evaluate(async id=>{ const box=document.querySelector("#deck-pool"), c=box.querySelector(`[data-page="${id}"]`), r=c.getBoundingClientRect(), ev=t=>c.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:r.left+20,clientY:r.top+10})), w=ms=>new Promise(r=>setTimeout(r,ms)), n=()=>document.querySelectorAll(".rel-chips .chip").length;
        ev("pointerdown"); box.scrollTop+=40; await w(600); const moved=n(); box.scrollTop-=40; await w(200); ev("pointerdown"); box.dispatchEvent(new Event("scroll")); await w(600); const late=n(); ev("pointerup"); return {moved,late}; },"turn-page"); ok(n.moved===0&&n.late===1,"스크롤하면 꾹 누르기 취소, 늦게 온 스크롤 신호는 무시",n); await p.click(".rel-clear"); ok(!(await p.$(".rel-box")),"비우면 서랍이 사라짐"); }
    await p.fill(".find input","출혈"); const l0=(await shown()).map(c=>c.id).join(); await p.$eval(card("red-underline"),e=>e.scrollIntoView({block:"center"})); const y0=(await p.locator(card("red-underline")).boundingBox()).y;
    await hold(card("red-underline")); const y1=(await p.locator(card("red-underline")).boundingBox()).y; ok((await picks()).join()==="red-underline"&&(await shown()).map(c=>c.id).join()===l0&&Math.abs(y1-y0)<3&&await deck()===d0,"꾹 누르면 서랍에 쌓이고 목록은 내용·자리 그대로, 덱도 그대로",{y0,y1});
    await p.click(".find-x"); await hold(card("lifted-moment")); ok((await picks()).length===2&&(await shown()).length===all&&!(await relL()).length,"검색을 바꿔 가며 더 고를 수 있음");
    await hold(card("turn-page")); await hold(card("turn-page")); ok((await picks()).length===2,"다시 꾹 누르면 빠짐");
    await p.fill(".find input","서고"); await pull(20); ok(!(await p.$(".rel-box.open")),"조금만 당기면 도로 닫힘"); await pull(200); const t=await relL();
    ok(!!(await p.$(".rel-box.open"))&&t.length>5&&t.length<all&&/2장/.test(t[0].tx)&&/출혈/.test(t[0].tx)&&t.slice(-2).map(c=>c.id).sort().join()==="lifted-moment,red-underline","아래로 당기면 이어진 책장(검색·필터와 상관없이), 둘 다와 이어진 것이 위",{n:t.length,top:t[0]});
    const fit=await p.evaluate(()=>{ const q=s=>document.querySelector(s).getBoundingClientRect(), f=q(".rel-front"), b=q(".deck-book"), l=q("#rel-pool"); return {front:b.bottom-f.bottom,list:f.top-l.bottom,h:l.height}; }); ok(fit.front>=0&&Math.abs(fit.list)<2&&fit.h>150,"열린 서랍이 책 안에 들어맞음",fit);
    await p.click('.drawer[data-drawer="type"]'); await p.click('.chip[data-f="type"][data-v="참격"]'); const tt=await relL(); ok(tt.length>0&&tt.length<t.length,"서랍 안에서도 필터",{n:tt.length}); await p.click('.chip.clear[data-f="type"]'); await p.click('.drawer[data-drawer="type"]'); await p.waitForTimeout(260);
    const R=id=>`#rel-pool .pool-card[data-page="${id}"] .top b`; await p.click(R("public-duty-line")); ok(await deck()!==d0&&!!(await p.$(".rel-box.open")),"서랍 안의 책장을 짧게 누르면 덱에"); await p.click(R("public-duty-line"));
    await p.click('.rel-chips .chip[data-rel="red-underline"]'); ok((await picks()).join()==="lifted-moment"&&(await relL()).length!==t.length&&!/장/.test(((await p.textContent("#rel-pool .rel"))||"")),"열린 채 이름을 누르면 빠지고 결과가 바뀜");
    await pull(-200); ok(!(await p.$(".rel-box.open"))&&await p.$eval(".find input",e=>e.value)==="서고"&&(await picks()).length===1,"위로 밀면 닫히고 보던 목록·검색 그대로"); await p.click(".find-x"); await p.click(".rel-pull"); await p.waitForTimeout(450); ok(!!(await p.$(".rel-box.open")),"손잡이를 눌러도 열림"); await p.click(".rel-clear"); ok(!(await p.$(".rel-box"))&&(await shown()).length===all,"비우기 → 장서 목록");
    const s0=await p.$eval("#deck-slots .slot-card",e=>e.dataset.page), d1=await deck(); await hold(`#deck-slots .slot-card[data-page="${s0}"]`); ok((await picks()).join()===s0&&await deck()===d1,"덱 더미의 책장도 꾹 눌러 넣음",s0); await p.click(".rel-clear");
    for(const k of ["floor","type","cost","rarity","kw"]){ await p.click(`.drawer[data-drawer="${k}"]`); await p.click(`.chip[data-f="${k}"]`); }
    const o=await p.evaluate(()=>{ const r=q=>document.querySelector(q).getBoundingClientRect(); return {gap:r(".sorts").left-r(".find").right,edge:innerWidth-r(".sorts").right,w:r(".find").width}; }); ok(o.gap>=0&&o.edge>=10&&o.w>=60,"필터가 다 켜져도 한 줄에 들어감",o);
    for(const k of ["floor","type","cost","rarity","kw"]){ await p.click(`.drawer[data-drawer="${k}"]`); await p.click(`.chip.clear[data-f="${k}"]`); } }
  const ov=await p.evaluate(()=>{ const f=document.querySelector(".find").getBoundingClientRect(), s=document.querySelector(".sorts").getBoundingClientRect(); return {gap:s.left-f.right,edge:innerWidth-s.right,w:f.width}; }); ok(ov.gap>=0&&ov.edge>=10&&ov.w>=60,"검색 칸·정렬 탭이 안 겹치고 화면 안",ov);
  await p.click('.drawer[data-drawer="type"]'); await p.evaluate(()=>{ __studyGame.save.pageCounts=window.__ownKeep; Game.persist(); }); await p.click('.drawer[data-drawer="type"]'); await p.waitForTimeout(260); await lib("deck"); }
/* NEW 도장 책장은 정렬과 상관없이 맨 위(2026-12-09), 나머지가 정렬을 따른다 */
const poolCards=async()=>p.$$eval("#deck-pool .pool-card",e=>e.map(x=>({n:x.querySelector(".top b").textContent,nw:!!x.querySelector(".new-stamp")})));
const newTop=l=>{ const i=l.findIndex(c=>!c.nw); return i<0||l.slice(i).every(c=>!c.nw); }, rest=l=>l.filter(c=>!c.nw).map(c=>c.n);
await p.click('.sort-tab[data-sort="name"]'); const cA=await poolCards(); await p.click('.sort-tab[data-sort="name"]'); const cB=await poolCards(); const nA=rest(cA), nB=rest(cB);
ok(newTop(cA)&&newTop(cB),"NEW 책장은 정렬해도 맨 위",{newN:cA.filter(c=>c.nw).length});
ok(nA.join()===[...nA].sort((a,b)=>a.localeCompare(b,"ko")).join()&&nB.join()===[...nA].reverse().join(),"이름 정렬, 다시 누르면 반대로");
await p.click('.sort-tab[data-sort="cost"]');
/* NEW: 처음 얻은 책장 → [덱] 탭 점 + 도장, 한 번 보고 나가면 사라짐 */
const newId=await p.evaluate(()=>({ id:Object.keys(Game.data.PAGE_BY).find(id=>!Game.data.PAGE_BY[id].starter) }));
await p.evaluate(({id})=>{ const s=__studyGame.save; s.pageCounts[id]=1; s.pageNew=[id]; s.pageGot={...(s.pageGot||{}),[id]:Date.now()}; Game.persist(); localStorage.setItem("concept-library-libtab","books"); },newId);
await lib("books"); ok(!!(await p.$('.lib-tab[data-tab="deck"].has-new')),"새 책장 → [덱] 탭에 점");
await lib("deck"); ok(!!(await p.$(`.pool-card[data-page="${newId.id}"] .new-stamp`)),"덱 목록에 NEW 도장");
await lib("books"); ok(!(await p.$('.lib-tab[data-tab="deck"].has-new')),"본 뒤엔 점 사라짐");
await lib("deck"); ok(!(await p.$(`.pool-card[data-page="${newId.id}"] .new-stamp`)),"다시 오면 NEW 없음");
await openNav(); await p.click('.nav-item[data-go="floors"]'); await p.click('.floor-card[data-floor="memory"]'); await p.waitForSelector('#ui[data-screen="guests"]');
await p.click('.guest-card[data-guest="pomodoro"]'); await p.waitForSelector("#btn-go");
ok(await p.$eval("#btn-go",e=>e.disabled),"덱 5장이면 [접대 시작] 막힘");
await p.evaluate(()=>{ __studyGame.setDeckPages(Game.deck.owned().slice(0,8)); });
/* ---------- Task 4: 사서·기프트 ---------- */
await p.evaluate(()=>{ const s=__studyGame.save; s.unlockedKeyIds=["novice","reading-room"]; __studyGame.libs.sync(s); Game.persist(); });
await lib("libs");
const keyOn0=await p.$eval(".key-card.on",e=>e.dataset.key);
await p.click('.key-card[data-key="reading-room"]'); const keyOn1=await p.$eval(".key-card.on",e=>e.dataset.key);
ok(keyOn0!=="reading-room"&&keyOn1==="reading-room","장서복 착용 바꾸기",{keyOn0,keyOn1});
ok(await p.evaluate(()=>Game.libs.keyOf("kyu").id)==="reading-room","저장에 반영");
await p.evaluate(()=>{ __studyGame.setGifts([Game.data.EGO_GIFTS[0].id],{}); });
await lib("gifts");
const gid=await p.evaluate(()=>Game.data.EGO_GIFTS[0].id);
await p.click(`.gift-card[data-gift="${gid}"]`); ok(!!(await p.$(`.gift-card[data-gift="${gid}"].on`)),"기프트 착용");
await p.click(`.gift-card[data-gift="${gid}"]`); ok(!(await p.$(`.gift-card[data-gift="${gid}"].on`)),"기프트 해제");
/* 각인 탭(2026-12-24): 정화한 손님만 카드, 탭하면 꽂고 빼기, 6권까지 */
{ const keep=await p.evaluate(()=>{ const s=__studyGame.save, L=Game.data.WEAK_POINTS.filter(g=>!g.boss).map(g=>g.id), k=[s.conqueredIds,s.imprints]; s.conqueredIds=L.slice(0,8); s.imprints=[]; Game.persist(); return k; }); await lib("imprint");
  const c0=await p.evaluate(()=>[document.querySelectorAll(".im-item[data-im]").length,document.querySelectorAll(".im-item.unk").length,document.querySelectorAll(".im-slot").length]);
  for(let i=0;i<7;i++) await p.evaluate(i=>document.querySelectorAll(".im-item[data-im]")[i].click(),i);
  const c1=await p.evaluate(()=>[document.querySelectorAll(".im-slot.on").length,Game.save.imprints.length,document.querySelector(".im-shelf").classList.contains("full")]); await p.click(".im-slot.on"); const c2=await p.evaluate(()=>document.querySelectorAll(".im-slot.on").length);
  ok(c0.join()==="8,29,6"&&c1.join()==="6,6,true"&&c2===5,"각인 탭: 꽂기·6권 꽉 참·빼기",[c0,c1,c2]); await p.evaluate(k=>{ const s=__studyGame.save; [s.conqueredIds,s.imprints]=k; Game.persist(); },keep); }
/* 조건부 효과 기프트 카드(2026-12-12): 효과 한 줄, 선명하면 .vivid 와 숫자 +1 */
await p.evaluate(()=>{ __studyGame.setGifts(["legal-scroll","legal-wig"],{}); const s=__studyGame.save; s.vivid={legality:Date.now()+864e5}; Game.persist(); });
await lib("books"); await lib("gifts");
const vc=await p.evaluate(()=>{ const GF=__studyGame.gifts, g=Game.data.EGO_GIFTS.find(x=>x.id==="legal-scroll"), c=document.querySelector('.gift-card[data-gift="legal-scroll"]');
  return {has:!!c,vivid:!!(c&&c.classList.contains("vivid")),txt:c&&c.querySelector(".perk").textContent,want:GF.giftEffText(g,true)}; });
ok(vc.has&&vc.vivid&&vc.txt===vc.want,"기프트 카드: 효과 한 줄 · 선명 표시",vc);
await p.click('.gift-card[data-gift="legal-scroll"]');
const tot=await p.$eval(".gift-side .total",e=>e.textContent); ok(tot.includes(vc.want),"기프트 합계: 착용한 조건부 효과 줄",tot);
await p.click('.gift-card[data-gift="legal-scroll"]');
for(const [w,h] of [[844,390],[390,844]]){ await p.setViewportSize({width:w,height:h}); for(const t of ["books","deck","libs","gifts"]){ await lib(t); await p.waitForTimeout(250); await p.screenshot({path:join(ROOT,`shots/lib-${t}-${w}.png`)}); } }
await p.setViewportSize({width:844,height:390});
/* 손맛(2026-12-24, motion.js): 누르면 눌리고 떼면 돌아옴, 지나간 화면은 겹에서 치워짐, 새 화면은 바로 누를 수 있음, 꽂으면 날아가 칸에 남음, 진동 없음 */
{ await lib("imprint"); await p.waitForTimeout(700); await p.evaluate(()=>{ window.__vib=0; navigator.vibrate=()=>{ window.__vib++; return true; }; const s=Game.save; window.__keepIm=[s.conqueredIds,s.imprints]; s.conqueredIds=Game.data.WEAK_POINTS.filter(g=>!g.boss).map(g=>g.id).slice(0,8); s.imprints=[]; Game.persist(); __app.nav.library("imprint"); }); await p.waitForTimeout(900);
  const b=await (await p.$(".im-item[data-im]")).boundingBox(); await p.mouse.move(b.x+20,b.y+20); await p.mouse.down(); await p.waitForTimeout(150);
  const s0=await p.$eval(".im-item[data-im]",e=>+getComputedStyle(e).scale); await p.mouse.up(); const fly=await p.evaluate(()=>[document.querySelectorAll(".mo-front > :not(.mo-shots):not(.mo-host)").length,document.querySelectorAll(".im-slot.on").length]);
  await p.waitForFunction(()=>!document.querySelector(".mo-front > :not(.mo-shots):not(.mo-host)"),null,{timeout:5000});
  const s1=await p.evaluate(()=>[getComputedStyle(document.querySelector(".im-item[data-im]")).scale,getComputedStyle(document.querySelector(".im-slot.on .cover-w")).opacity]);
  ok(s0<1&&fly[0]>=1&&fly[1]===1&&s1[0]==="none"&&s1[1]==="1","손맛: 누르면 눌리고, 고른 책이 날아가 칸에 꽂힌 뒤 겹이 비워짐",{s0,fly,s1});
  const c=await p.evaluate(()=>{ document.querySelector('.lib-tab[data-tab="gifts"]').click(); const a=document.querySelector(".lib-pane").dataset.tab, g=document.querySelector(".mo-host").shadowRoot.querySelectorAll("#ui").length; document.querySelector('.lib-tab[data-tab="libs"]').click(); return [a,g,document.querySelector(".lib-pane").dataset.tab,document.querySelectorAll("#ui").length]; });
  await p.waitForFunction(()=>!document.querySelector(".mo-host").shadowRoot.querySelector("#ui")&&!document.querySelector(".mo-back canvas"),null,{timeout:5000});
  ok(c.join()==="gifts,1,libs,1"&&await p.evaluate(()=>window.__vib)===0,"화면 전환: 넘어가는 중에도 바로 다음 탭, 지나간 화면은 치워짐, 진동 없음",c); await p.evaluate(()=>{ [Game.save.conqueredIds,Game.save.imprints]=window.__keepIm; Game.persist(); }); }
/* 탭 바꾸기(2026-12-05): 알약이 새 탭 밑으로 미끄러지고, 내용은 탭 순서 방향에서 밀려 들어옴 + 서랍 소리·보스전 음악 */
{ await lib("books"); await p.click('.lib-tab[data-tab="libs"]'); await p.waitForSelector('.lib-pane[data-tab="libs"]');
  const s=await p.evaluate(async()=>{ const pill=document.querySelector(".lib-pill"), on=document.querySelector(".lib-tab.on"), pane=document.querySelector(".lib-pane");
    const cls=pane.className; await new Promise(r=>setTimeout(r,450)); const pr=pill.getBoundingClientRect(), tr=on.getBoundingClientRect();
    const head=async u=>(await fetch(u,{method:"HEAD"})).ok;
    return {cls, dx:Math.abs(pr.left-tr.left), dw:Math.abs(pr.width-tr.width), drawer:await head("assets/audio/sfx/drawer.mp3"),
      boss:__app.bgmOf("business-boss"), normal:__app.bgmOf("beccaria"), bossFile:await head(__app.bgmOf("business-boss")), normalFiles:(await Promise.all(__app.bgmOf("beccaria").map(head))).every(Boolean)}; });
  ok(/slide-from-r/.test(s.cls)&&s.dx<2&&s.dw<2,"탭: 오른쪽 탭으로 가면 내용이 오른쪽에서 밀려 오고 알약이 그 탭 밑에",s);
  await p.click('.lib-tab[data-tab="books"]'); await p.waitForSelector('.lib-pane[data-tab="books"]');
  ok(/slide-from-l/.test(await p.$eval(".lib-pane",e=>e.className)),"탭: 왼쪽 탭으로 가면 왼쪽에서");
  ok(s.drawer&&s.boss==="assets/audio/bgm-boss.mp3"&&Array.isArray(s.normal)&&s.normal.length===3&&s.normalFiles&&s.bossFile,"서랍 소리 파일, 보스전은 보스 음악·일반 접대는 접대 음악",s); }
/* 핏빛 정원 전용 배경음(2026-12-28): 겹치며 넘어갔다가 닫히면 앞 곡이 멈췄던 자리부터, 접대를 떠난 뒤의 닫힘은 곡을 안 바꿈 */
{ const s=await p.evaluate(async()=>{ const {bgm,__debug}=await import("/js/ui/bgm.js"), S=__app.stage, w=ms=>new Promise(r=>setTimeout(r,ms)), on=()=>__debug().filter(t=>t.playing).map(t=>t.src), o={}, keep=Game.save.bgmMuted;
    const until=async(f,ms=9000)=>{ const t0=performance.now(); while(!f()&&performance.now()-t0<ms) await w(30); };
    Game.save.bgmMuted=false; bgm.play("assets/audio/bgm.mp3"); await until(()=>on().includes("bgm.mp3")); await w(1200);
    S.onPlace("garden",{}); await until(()=>on().length===2); o.both=on(); await until(()=>on().length===1); o.garden=on(); o.v=__debug().find(t=>t.src==="bgm-garden.mp3").v;
    S.onPlace(null,{}); await until(()=>on().length===2); await until(()=>on().length===1); o.back=on();
    S.onPlace(null,{}); await w(200); o.still=on(); S.onPlace("chance",{}); await until(()=>on().length===2); await until(()=>on().length===1); o.chance=on(); bgm.stop(); Game.save.bgmMuted=keep; return o; });
  ok(s.both.length===2&&s.garden.join()==="bgm-garden.mp3"&&s.v>0.3&&s.back.length===1&&s.back[0]!=="bgm-garden.mp3"&&s.still.join()===s.back.join(),"핏빛 정원: 전용 곡으로 겹쳐 넘어갔다 돌아옴",s); ok(s.chance.join()==="bgm-chance.mp3","확률의 방: 전용 곡으로 넘어감",s); }
/* @@NEXT@@ */
ok(errs.length===0,"오류 없음",errs);
console.log("fails",fails); await b.close(); server.close(); process.exit(fails?1:0);
