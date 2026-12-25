/* 무대 세트별 무게 재기(참고용, run.mjs 대상 아님): node tests/perf-sets.mjs [세트 ...]
   세트마다 그리기 호출·삼각형·짓는 시간·한 장 그리는 시간(readPixels 로 끝까지 기다림, 해상도 비율 1)을 잰다.
   이 Chromium 은 소프트웨어 GL 이라 절대값이 아니라 고치기 앞뒤 비교로만 본다. 다른 폴더(git worktree)와 비교: LIB_ROOT=<폴더>. PARTS=1 이면 그 부품을 숨겼을 때 줄어드는 시간도(오래 걸림) */
import { chromium } from "playwright-core";
import { LIB_ROOT, launchBrowser } from "./lib/browser.mjs";
import { createServer } from "http";
import { readFileSync, existsSync } from "fs";
import { extname, join, normalize } from "path";

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".glb": "model/gltf-binary" };
const server = createServer((q, r) => { const u = decodeURIComponent((q.url || "/").split("?")[0]); const a = normalize(join(LIB_ROOT, u)); if (!a.startsWith(LIB_ROOT) || !existsSync(a)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[extname(a)] || "application/octet-stream" }); r.end(readFileSync(a)); });
await new Promise(r => server.listen(0, "127.0.0.1", r)); const BASE = "http://127.0.0.1:" + server.address().port + "/";
const kinds = process.argv.slice(2).length ? process.argv.slice(2) : ["hall", "court", "archive", "clock", "observatory", "crypt", "greenhouse", "workshop", "scriptorium", "station", "aquarium"];
const b = await launchBrowser(chromium, { args: ["--no-sandbox", "--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] });
const rows = [];
for (const kind of kinds) {
  const p = await b.newPage({ viewport: { width: 844, height: 390 } }); p.on("pageerror", e => console.log("page error", e.message));
  await p.addInitScript(() => { window.__stageFullRes = true; });
  await p.goto(BASE + "tests/stage.html"); await p.waitForFunction(() => window.__stageMod, null, { timeout: 30000 });
  rows.push(await p.evaluate(async ([kind, parts]) => {
    const S = await __stageMod.createStage(document.getElementById("stage")), t0 = performance.now();
    S.setFloor({ kind, accent: "#d9a35a", props: [] }); const build = performance.now() - t0;
    await S.debug.kkReady; const ready = performance.now() - t0; await new Promise(r => setTimeout(r, 1200));
    window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 300));   /* 무대 자신의 그리기는 멈추고 여기서만 그린다 */
    let cam = null; const r0 = S.renderer, gl = r0.getContext(), px = new Uint8Array(4); S.scene.traverse(o => { if (o.isCamera) cam = o; }); cam = cam || S.camera || S.cam;
    const time = n => { const a = []; for (let i = 0; i < n; i++) { const t = performance.now(); r0.render(S.scene, cam); const c = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); a.push([performance.now() - t, c - t]); } a.sort((x, y) => x[0] - y[0]); return a[n >> 1]; };
    time(4); const [frame, js] = time(15), i = r0.info, out = { kind, calls: i.render.calls, tris: i.render.triangles, tex: i.memory.textures, prog: i.programs.length, build: Math.round(build), ready: Math.round(ready), frame: +frame.toFixed(1), js: +js.toFixed(1) };
    if (parts) { const w = []; S.scene.traverse(o => { if ((o.isMesh || o.isPoints) && o.visible) { o.visible = false; const f = time(5)[0]; o.visible = true; w.push([o.name || o.type, +(frame - f).toFixed(1), Math.round((o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * (o.count || 1))]); } });
      out.top = w.sort((a, b) => b[1] - a[1]).slice(0, 7).map(x => x.join(":")).join(" "); }
    return out;
  }, [kind, !!process.env.PARTS])); await p.close();
}
for (const r of rows) { const { top, ...x } = r; console.log(Object.entries(x).map(([k, v]) => k === "kind" ? String(v).padEnd(12) : `${k} ${v}`).join("  ")); if (process.env.PARTS) console.log("   ", top); }
await b.close(); server.close();
