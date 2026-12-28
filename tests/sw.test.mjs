/* 오프라인 캐시(sw.js): ?sw=1 로 켜고 → 모델·three.js 가 저장되는지 → 인터넷을 끊고 다시 열어도 게임이 뜨는지.
   기본(?sw=1 없음)으로는 자동 테스트에서 워커가 등록되지 않는지(다른 테스트의 page.route 를 막지 않게)도 본다. */
import { chromium } from "playwright-core";
import { LIB_ROOT, launchBrowser } from "./lib/browser.mjs";
import { createServer } from "http";
import { readFileSync, existsSync, statSync } from "fs";
import { extname, join, normalize } from "path";
const ROOT=LIB_ROOT;
const MIME={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".json":"application/json",".woff2":"font/woff2",".png":"image/png",".webp":"image/webp",".glb":"model/gltf-binary",".mp3":"audio/mpeg"};
const swap={};   /* 배포 흉내: 주소 → 내용 바꾸기 */
const hits={};   /* 파일별 전체 응답·304 횟수(GitHub Pages 처럼 ETag 를 준다) */
const stall={};   /* 응답이 멈춘 파일: 주소 → 앞으로 몇 번 멈출지 */
const server=createServer((q,r)=>{const u=decodeURIComponent((q.url||"/").split("?")[0]);if(stall[u]>0){stall[u]--;return;}const a=normalize(join(ROOT,u==="/"?"/index.html":u));if(!a.startsWith(ROOT)||!existsSync(a)){r.writeHead(404);return r.end();}const st=statSync(a),sw=swap[u==="/"?"/index.html":u],body=sw?sw(readFileSync(a,"utf8")):null,tag='"'+st.size+"-"+st.mtimeMs+(sw?"-"+body.length+body.slice(-3,-1):"")+'"';hits[u]=hits[u]||{full:0,n304:0};if(q.headers["if-none-match"]===tag){hits[u].n304++;r.writeHead(304,{etag:tag});return r.end();}hits[u].full++;r.writeHead(200,{"content-type":MIME[extname(a)]||"application/octet-stream",etag:tag});r.end(body||readFileSync(a));});
await new Promise(r=>server.listen(0,"127.0.0.1",r)); const BASE="http://127.0.0.1:"+server.address().port+"/";
const b=await launchBrowser(chromium,{noDraw:true,args:["--no-sandbox","--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"]});
let fails=0; const ok=(c,n,o)=>{if(!c)fails++;console.log(c?"PASS":"FAIL",n,o===undefined?"":JSON.stringify(o).slice(0,700));};

/* 1) 기본: 자동 테스트(webdriver)·http 에서는 등록 안 됨 */
{ const ctx=await b.newContext({viewport:{width:844,height:390}}), p=await ctx.newPage();
  await p.goto(BASE); await p.waitForSelector('#ui[data-screen="home"]',{timeout:30000}); await p.waitForTimeout(500);
  const n=await p.evaluate(()=>navigator.serviceWorker.getRegistrations().then(r=>r.length));
  ok(n===0,"?sw=1 없으면 워커 등록 안 함",n); await ctx.close(); }

/* 2) ?sw=1: 등록 → 저장 → 오프라인에서 다시 열기 */
const ctx=await b.newContext({viewport:{width:844,height:390}}), p=await ctx.newPage(); const errs=[];
p.on("pageerror",e=>errs.push(e.message));
await p.goto(BASE+"?sw=1"); await p.waitForSelector('#ui[data-screen="home"]',{timeout:30000});
const reg=await p.evaluate(()=>navigator.serviceWorker.ready.then(r=>r.active&&r.active.scriptURL));
const build=await p.$eval('meta[name=build]',m=>m.content);
ok(reg&&reg.includes("sw.js?b="+build),"워커 등록(build 표시가 주소에)",reg);
await p.reload(); await p.waitForSelector('#ui[data-screen="home"]',{timeout:30000});
await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:10000});
await p.waitForTimeout(1500);   /* 뒤에서 받아 두기 끝날 때까지 */
const cached=await p.evaluate(async()=>{ const o={}; for(const k of await caches.keys()){ const c=await caches.open(k); o[k]=(await c.keys()).map(r=>new URL(r.url).pathname.replace(/^\//,"")); } return o; });
const all=Object.values(cached).flat();
const need=["vendor/three/three.module.min.js","assets/models/characters/Chibi.glb","assets/models/characters/anims.glb","js/core/data.js","js/ui/app.js","js/stage/stage.js"];
ok(need.every(f=>all.includes(f)),"모델·three.js·코드가 저장됨",{missing:need.filter(f=>!all.includes(f)),keys:Object.keys(cached)});
ok(!all.some(f=>/^assets\/audio\//.test(f)),"소리는 저장하지 않음(Safari Range)",all.filter(f=>/audio/.test(f)));

await ctx.setOffline(true);
await p.reload(); const offOk=await p.waitForSelector('#ui[data-screen="home"]',{timeout:30000}).then(()=>true,()=>false);
const st=await p.evaluate(()=>({game:!!window.Game,guests:window.Game&&Game.data.WEAK_POINTS.length,ready:window.__studyGame&&!!window.__studyGame.stage}));
ok(offOk&&st.game&&st.guests>0,"인터넷 없이 다시 열어도 층 화면이 뜸",st);
await ctx.setOffline(false);

/* 3) 배포(build 표시 바뀜) → 저장소는 모두 그대로, 모델은 "바뀌었나?"만 물어(304) 다시 받지 않음 */
ok(Object.keys(cached).includes("lib-assets-v1")&&Object.keys(cached).includes("lib-long-v1"),"저장소 이름: 모델·그림 + 오래 두는 것",Object.keys(cached));
const after=await p.evaluate(async()=>{ const r=await navigator.serviceWorker.register("sw.js?b=test-next-build");
  const w=r.installing||r.waiting||r.active;
  if(w&&w.state!=="activated") await new Promise(res=>{ w.addEventListener("statechange",()=>{ if(w.state==="activated"||w.state==="redundant") res(); }); setTimeout(res,20000); });
  await new Promise(r=>setTimeout(r,300)); return {keys:await caches.keys(),act:r.active&&r.active.scriptURL,state:w&&w.state}; });
ok(after.keys.includes("lib-assets-v1")&&after.keys.includes("lib-long-v1")&&after.keys.includes("lib-code-v1"),"새 build 가 자리 잡아도 모델 저장소는 그대로",after);
const G="/assets/models/characters/Chibi.glb", before={...(hits[G]||{})};
const re=await p.evaluate(async()=>{ const a=await (await fetch("assets/models/characters/Chibi.glb")).arrayBuffer(); await fetch("assets/models/characters/Chibi.glb");
  const h=await (await caches.open("lib-assets-v1")).match("assets/models/characters/Chibi.glb"); return {size:a.byteLength,stamp:h&&h.headers.get("x-sw-build")}; });
const d={full:(hits[G]?.full||0)-(before.full||0),n304:(hits[G]?.n304||0)-(before.n304||0)};
ok(re.size>1000&&re.stamp==="test-next-build"&&d.full===0&&d.n304===1,"새 build: 모델은 한 번만 물어보고(304) 다시 받지 않음, 저장한 것을 씀",{...re,...d});
/* 3-2) 코드(2026-12-27): 같은 build 를 다시 열면 index.html 만 묻고, build 가 바뀌면 코드마다 확인해 바뀐 것을 바로 쓴다. 배포 10분 뒤엔 뒤에서 한 번 더 */
{ const sum=()=>Object.entries(hits).filter(([u])=>/^\/js\//.test(u)).reduce((n,[,h])=>n+h.full+h.n304,0), open=async()=>{ await p.reload(); await p.waitForSelector('#ui[data-screen="home"]',{timeout:30000}); await p.waitForTimeout(400); };
  await open(); await open(); const s0=sum(), i0=hits["/"].full+hits["/"].n304; await open(); const s1=sum(), i1=hits["/"].full+hits["/"].n304;
  ok(s1===s0&&i1===i0+1,"같은 build 다시 열기: 코드는 안 묻고 index.html 만 확인",{js:s1-s0,index:i1-i0});
  swap["/index.html"]=t=>t.replace(/(<meta name="build" content=")[^"]+/,"$1library-next"); swap["/js/core/moon.js"]=t=>t+"\nwindow.__newCode=1;";
  await open(); const n=await p.evaluate(()=>({code:window.__newCode,build:document.querySelector("meta[name=build]").content})), s2=sum();
  ok(n.code===1&&n.build==="library-next"&&s2-s1>80,"새 build: 바뀐 코드가 첫 번에 바로 반영",{...n,asked:s2-s1});
  /* 배포 직후 옛 파일을 받은 경우: 확인한 지 10분이 지난 것처럼 만들면 한 번 더 물어 다음번엔 새 것 */
  swap["/js/core/moon.js"]=t=>t+"\nwindow.__newCode=2;";
  await p.evaluate(async()=>{ const c=await caches.open("lib-code-v1"), r=await c.match("js/core/moon.js"), h=new Headers(r.headers); h.set("x-sw-at","1"); await c.put("js/core/moon.js",new Response(await r.blob(),{headers:h})); });
  await open(); await p.waitForTimeout(500); await open(); const c2=await p.evaluate(()=>window.__newCode);
  ok(c2===2,"확인한 지 10분이 지나면 뒤에서 한 번 더 확인",c2); }
/* 3-3) 응답이 멈춘 모델(2026-12-28): 저장한 것이 있으면 그것으로, 없으면 다시 불러서, 계속 멈추면 자리표시로라도 접대가 열린다 */
{ const M="/assets/models/characters/Mage.glb", figs=(q,ms)=>q.waitForFunction(()=>window.__app&&__app.stage.figures.size>0,null,{timeout:ms}).then(()=>true,()=>false);
  const cached1=async()=>{ stall[M]=99;
    const r=await p.evaluate(async()=>{ const c=await caches.open("lib-assets-v1"), u="assets/models/characters/Mage.glb", h0=await c.match(u); if(!h0) return {no:1}; const h=new Headers(h0.headers); h.set("x-sw-build","old"); await c.put(u,new Response(await h0.blob(),{headers:h}));
      const t=performance.now(), b=await Promise.race([fetch(u).then(r=>r.arrayBuffer()),new Promise(r=>setTimeout(r,8000))]); return {size:b&&b.byteLength,ms:Math.round(performance.now()-t)}; });
    ok(r.size>1000&&r.ms<6000,"새 build 확인이 멈춰도 저장한 모델을 씀",r); };
  await cached1();
  const fresh=async(n,name)=>{ stall[M]=n; const c=await b.newContext({viewport:{width:844,height:390}}), q=await c.newPage(); await q.goto(BASE); await q.waitForFunction(()=>window.__app,null,{timeout:30000});
    if(n===1){ ok(await figs(q,20000),name); }
    else { const r=await q.evaluate(async()=>{ const d=await Promise.race([__app.nav.battle("cnn").then(()=>true),new Promise(r=>setTimeout(()=>r(false),25000))]); return {d,figs:__app.stage.figures.size}; }); ok(r.d&&r.figs>1,name,r); }
    await c.close(); };
  await fresh(1,"모델 하나가 한 번 멈추면 다시 불러서 사서가 나옴"); await fresh(99,"모델이 계속 멈춰도 접대가 열림"); stall[M]=0; }
/* GitHub Pages 는 .nojekyll 이 없으면 _ 로 시작하는 파일(js/core/guests/_define.js)을 빼고 올려 게임이 안 켜진다(2026-12-24) */
ok(existsSync(join(LIB_ROOT,".nojekyll")),".nojekyll 있음(_ 로 시작하는 파일도 배포됨)");
ok(!errs.length,"페이지 오류 없음",errs.slice(0,5));

await b.close(); server.close(); process.exit(fails?1:0);
