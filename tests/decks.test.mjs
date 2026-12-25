import { chromium } from "playwright-core";
import { LIB_ROOT, launchBrowser } from "./lib/browser.mjs";
import { createServer } from "http";
import { readFileSync, existsSync } from "fs";
import { extname, join, normalize } from "path";
const ROOT=LIB_ROOT;
const MIME={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".woff2":"font/woff2",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".webp":"image/webp",".mp3":"audio/mpeg"};
const server=createServer((q,r)=>{const u=decodeURIComponent((q.url||"/").split("?")[0]);const a=normalize(join(ROOT,u==="/"?"/index.html":u));if(!a.startsWith(ROOT)||!existsSync(a)){r.writeHead(404);return r.end();}r.writeHead(200,{"content-type":MIME[extname(a)]||"application/octet-stream"});r.end(readFileSync(a));});
await new Promise(r=>server.listen(+(process.env.PORT||0),"127.0.0.1",r)); const URL="http://127.0.0.1:"+server.address().port+"/";
const b=await launchBrowser(chromium,{noDraw:true,args:["--no-sandbox"]});
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage(); const errs=[]; p.on("pageerror",e=>errs.push(e.message)); p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
let fails=0; const ok=(c,n,o)=>{if(!c)fails++;console.log(c?"PASS":"FAIL",n,o===undefined?"":JSON.stringify(o));};
const boot=async()=>{ await p.goto(URL); await p.waitForFunction(()=>window.__studyGame&&window.__studyGame.libs); };
const setLS=async(obj)=>{ await p.evaluate(o=>{ const K=__studyGame.acq.SAVE_KEY; if(o===null) localStorage.removeItem(K); else localStorage.setItem(K,JSON.stringify(o)); },obj); };
await boot();
/* 덱 나눠 쓰기(2026-12-03): 사서마다 자기 덱, 같은 책장은 사서 전체 덱 합계가 가진 장수(최대 2) 이하, 6장 미만이면 남는 책장으로 채움 */
const K5=["novice","reading-room","midnight","archivist","classical-robe"];
const K10=[...K5,"panopticon-coat","truth-robe","social-norm-coat","protection-coat","bid-coat"];
const lib=(id,k,d)=>({id,name:id,keyPage:k,deckId:d,gifts:{owned:[],equipped:{}},pity:{}});
const starters=await p.evaluate(()=>__studyGame.data.COMBAT_PAGES.filter(x=>x.starter).map(x=>x.id));
const A=await p.evaluate(()=>__studyGame.data.COMBAT_PAGES.find(x=>!x.starter&&!x.exclusiveKey).id);
const state=()=>p.evaluate(()=>{ const s=__studyGame.save, ids=Object.keys(s.librarians), deck=id=>(s.decks.find(d=>d.id===s.librarians[id].deckId)||{pageIds:[]}).pageIds;
  const tot={}; ids.forEach(id=>deck(id).forEach(x=>tot[x]=(tot[x]||0)+1));
  const over=Object.entries(tot).filter(([x,n])=>n>__studyGame.acq.ownedCount(s,x));
  return {ids, decks:Object.fromEntries(ids.map(id=>[id,{id:s.librarians[id].deckId,pages:deck(id)}])), over}; });
const cnt=(a,x)=>a.filter(y=>y===x).length;

// shared: 두 사서가 같은 덱 → 앞 사서가 갖고 뒤 사서는 새 덱
await setLS({libV:2,activeLibrarianId:"kyu",librarians:{kyu:lib("kyu","midnight","deck-1"),lib2:lib("lib2","archivist","deck-1")},unlockedKeyIds:K5,
  equippedKeyId:"midnight",activeDeckId:"deck-1",decks:[{id:"deck-1",name:"제1 덱",pageIds:starters.slice(0,6)}]});
await boot(); let st=await state();
ok(st.decks.kyu.id==="deck-1"&&st.decks.lib2.id!=="deck-1","shared: kyu keeps deck-1, lib2 gets its own deck",st.decks);
ok(st.decks.kyu.pages.length>=6&&st.decks.lib2.pages.length>=6&&!st.over.length,"shared: both decks ≥6, no page over owned",st);

// cap: 합계가 넘으면 뒤 사서 덱에서 뺀다
await setLS({libV:2,activeLibrarianId:"kyu",librarians:{kyu:lib("kyu","midnight","deck-1"),lib2:lib("lib2","archivist","deck-2")},unlockedKeyIds:K5,
  unlockedPageIds:[A],pageCounts:{[A]:2},acqV:2,equippedKeyId:"midnight",activeDeckId:"deck-1",
  decks:[{id:"deck-1",name:"1",pageIds:[A,A,...starters.slice(0,4)]},{id:"deck-2",name:"2",pageIds:[A,A,...starters.slice(0,4)]}]});
await boot(); st=await state();
ok(cnt(st.decks.kyu.pages,A)===2&&cnt(st.decks.lib2.pages,A)===0&&st.decks.lib2.pages.length>=6&&!st.over.length,"cap: kyu keeps A×2, lib2 loses A, refilled to ≥6",st);

// toggle: 다른 사서 덱에 다 쓰인 책장은 못 넣는다
const tg=await p.evaluate(a=>{ Game.libs.pick("lib2"); return {r:Game.deck.toggle(a),room:Game.deck.room(a),el:Game.deck.elsewhere(a)}; },A);
ok(!tg.r.ok&&/다른 사서/.test(tg.r.why)&&tg.room===0&&tg.el.some(e=>e.libId==="kyu"&&e.n===2),"toggle: page used up by kyu is refused for lib2",tg);

// fill: 책장이 모자란 3사서 — 끝나고, 규칙을 안 어기고, 앞 사서는 6장
const tb=Date.now(); await boot(); const base=Date.now()-tb;   // 채울 것 없는 저장으로 켠 시간 = 이 컴퓨터의 보통 켜는 시간(컴퓨터 속도를 재지 않게)
await setLS({libV:2,activeLibrarianId:"kyu",librarians:{kyu:lib("kyu","midnight",null),lib2:lib("lib2","archivist",null),lib3:lib("lib3","novice",null)},
  unlockedKeyIds:K10,equippedKeyId:"midnight",party:["kyu","lib2","lib3"],decks:[]});
const t0=Date.now(); await boot(); const took=Date.now()-t0; st=await state();
ok(took<base+2000&&!st.over.length&&st.decks.kyu.pages.length>=6&&new Set(["kyu","lib2","lib3"].map(i=>st.decks[i].id)).size===3,"fill: 3 separate decks, no page over owned, kyu ≥6",st);

// noBorrow: 전투 덱은 그 사서 자기 덱
const nb=await p.evaluate(()=>{ const s=__studyGame.save, d=id=>(s.decks.find(x=>x.id===s.librarians[id].deckId)||{pageIds:[]}).pageIds;
  return {lib3:__studyGame.battleApi.libDeckIds("lib3").slice().sort().join(), own:d("lib3").slice().sort().join(), kyu:d("kyu").slice().sort().join()}; });
ok(nb.lib3===nb.own,"noBorrow: libDeckIds(lib3) is lib3's own deck",nb);


// manual: 큐 양이 직접 6장 아래로 빼면 그대로(경고만), 다시 불러와도 채우지 않음
const mn=await p.evaluate(()=>{ Game.libs.pick("kyu"); const d=()=>Game.deck.active().pageIds; while(d().length>5) Game.deck.toggle(d()[0],{slot:true}); return d().length; });
await boot(); const mn2=await p.evaluate(()=>Game.deck.active().pageIds.length);
ok(mn===5&&mn2===5,"manual: hand-trimmed deck stays at 5 (no auto-fill)",{mn,mn2});
// ---- 전용 책장(Task 2): 가짜 짝 underline ↔ midnight 를 데이터에 끼워 검사(진짜 짝은 위계와 위력) ----
await setLS({libV:2,activeLibrarianId:"kyu",librarians:{kyu:lib("kyu","reading-room","deck-1")},unlockedKeyIds:["novice","reading-room"],acqV:2,
  unlockedPageIds:["underline"],pageCounts:{underline:2},equippedKeyId:"reading-room",activeDeckId:"deck-1",decks:[{id:"deck-1",name:"1",pageIds:starters.slice(0,6)}]});
await boot();
const ex=await p.evaluate(()=>{ PAGE_BY.underline.exclusiveKey="midnight"; KEY_BY.midnight.exclusivePage="underline";
  const s=__studyGame.save, w=()=>(__studyGame.acq.poolEntries({...s,pageCounts:{},unlockedPageIds:[]},"pomodoro").find(e=>e.id==="underline")||{}).w, o={};
  o.w0=w(); o.lock=Game.deck.toggle("underline"); o.of=Game.deck.exclusiveOf("underline");
  s.unlockedKeyIds=[...s.unlockedKeyIds,"midnight"]; o.w1=w();
  Game.libs.equipKey("midnight"); o.put=Game.deck.toggle("underline"); o.in1=activeDeck(s).pageIds.filter(x=>x==="underline").length;
  Game.libs.equipKey("reading-room"); const d=activeDeck(s); o.in2=d.pageIds.filter(x=>x==="underline").length; o.len2=d.pageIds.length;
  d.pageIds.push("underline"); o.battle=__studyGame.battleApi.libDeckIds("kyu").includes("underline");
  return o; });
ok(ex.w0===0&&ex.w1>0,"exclusive drop: weight 0 until its key page is owned",ex);
ok(!ex.lock.ok&&/전용/.test(ex.lock.why)&&ex.of==="midnight","exclusive lock: other key page can't put it in",ex);
ok(ex.put.ok&&ex.in1>=1,"exclusive: wearing the key page can put it in",ex);
ok(ex.in2===0&&ex.len2>=6,"exclusive autoRemove: changing key page removes it and refills ≥6",ex);
ok(!ex.battle,"exclusive hand: battle deck never carries it for another key page",ex);
// short: 책장이 모자라 덱이 6장이 안 되는 (활성 아닌) 사서는 접대에 빠진다 — 빈 손패로 서 있지 않게
await setLS({libV:2,activeLibrarianId:"kyu",party:["kyu","lib2"],librarians:{kyu:lib("kyu","midnight","deck-1"),lib2:lib("lib2","archivist","deck-2")},unlockedKeyIds:K5,
  equippedKeyId:"midnight",activeDeckId:"deck-1",decks:[{id:"deck-1",name:"제1 덱",pageIds:starters.slice(0,6)},{id:"deck-2",name:"제2 덱",pageIds:[]}]});
await boot();
const sh=await p.evaluate(()=>{ const G=__studyGame, s=G.save, d2=s.decks.find(d=>d.id===s.librarians.lib2.deckId); d2.pageIds=d2.pageIds.slice(0,2);
  G.battleApi?0:0; window.Game.battle.leave(); const r=window.Game.battle.begin("beccaria"); const al=r&&r.ok!==false?window.Game.battle.state.units.filter(u=>u.side==="ally").map(u=>u.libId):null; window.Game.battle.leave(); return {ok:r&&r.ok!==false, al}; });
ok(sh.ok&&JSON.stringify(sh.al)==='["kyu"]',"short deck: 6장 못 채운 다른 사서는 접대에서 빠지고 시작은 막히지 않음",sh);
ok(!errs.length,"no page errors",errs.slice(0,3));
await b.close(); server.close(); console.log(fails?`FAILED ${fails}`:"ALL PASS"); process.exit(fails?1:0);
