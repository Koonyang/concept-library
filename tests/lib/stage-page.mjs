/* 3D 무대 테스트(stage*.test.mjs) 공용 준비: 서버·브라우저·페이지·ok·SLOW·finish.
   픽셀은 안 그린다(noDraw, 2027-01-01): 시간·순서를 보는 검사가 CPU 로 3D 를 그리느라 느린 기계에서 한 장에 2초씩 걸려 흔들렸다. 그림을 읽는 곳만 그 직전에 window.__noDraw=false.
   무대 검사는 혼자 7분이라 둘로 나눠 동시에 돌린다(2026-12-25). 구역마다 goStage() 로 페이지를 새로 열어 앞 구역에 기대지 않는다. */
import { chromium } from "playwright-core";
import { LIB_ROOT, launchBrowser } from "./browser.mjs";
import { createServer } from "http";
import { readFileSync, existsSync } from "fs";
import { extname, join, normalize } from "path";
const ROOT=LIB_ROOT;
const MIME={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".woff2":"font/woff2",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".webp":"image/webp",".mp3":"audio/mpeg"};
const server=createServer((q,r)=>{const u=decodeURIComponent((q.url||"/").split("?")[0]);const a=normalize(join(ROOT,u==="/"?"/index.html":u));if(!a.startsWith(ROOT)||!existsSync(a)){r.writeHead(404);return r.end();}r.writeHead(200,{"content-type":MIME[extname(a)]||"application/octet-stream"});r.end(readFileSync(a));});
await new Promise(r=>server.listen(0,"127.0.0.1",r)); const BASE="http://127.0.0.1:"+server.address().port+"/";
const b=await launchBrowser(chromium,{noDraw:true,args:["--no-sandbox","--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"]});
let fails=0; const ok=(c,n,o)=>{if(!c)fails++;console.log(c?"PASS":"FAIL",n,o===undefined?"":JSON.stringify(o).slice(0,c?700:3000));};
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage(); const errs=[]; p.on("pageerror",e=>errs.push(e.message)); p.on("console",m=>{if(m.type()==="error")errs.push(m.text());});
if(+process.env.THROTTLE>1) await (await p.context().newCDPSession(p)).send("Emulation.setCPUThrottlingRate",{rate:+process.env.THROTTLE});   /* THROTTLE=3: 느린 기계(GitHub 검사) 흉내 */
const goStage=async(q="")=>{ await p.goto(BASE+"tests/stage.html"+q); await p.waitForFunction(()=>window.__stageMod,null,{timeout:15000}); };
await goStage();
/* 시간 재는 검사(연출이 몇 초 안에 끝나는가)는 그래픽 카드 없이 CPU 로 그리는 렌더러(SwiftShader 등)에서 기준을 2.5배로(2026-12-04 큐 양 A안):
   무대 세트에 질감·반사를 넣어 이 렌더러에선 장면 하나가 0.3초쯤 걸려, 연출 논리와 상관없이 시간만 늘어난다. 실제 폰(GPU)은 이 기준 그대로 */
const SW=await p.evaluate(()=>{ const g=document.createElement("canvas").getContext("webgl2")||document.createElement("canvas").getContext("webgl"); if(!g) return true; const e=g.getExtension("WEBGL_debug_renderer_info"); return /swiftshader|llvmpipe|software/i.test(e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)); });
const HOST=Math.max(1,+process.env.SLOW_HOST||1), SLOW=(SW?2.5:1)*HOST;   /* SLOW_HOST: 이 컴퓨터보다 느린 기계(GitHub 검사)에서 시간 기준에만 곱함 */ console.log("렌더러:",SW?"소프트웨어":"GPU","— 시간 기준 ×"+SLOW);
async function finish(){
  ok(errs.filter(e=>!/Error creating WebGL context/.test(e)).length===0,"오류 없음 (nogl 페이지의 WebGL 생성 실패 로그는 의도)",errs);
  console.log("fails",fails); await b.close(); server.close(); process.exit(fails?1:0);
}
export { ROOT, BASE, b, p, errs, ok, goStage, SLOW, HOST, finish };
