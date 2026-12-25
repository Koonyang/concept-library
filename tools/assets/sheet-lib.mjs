/* 사서(꼬마) 검토용 한 장(2026-12-25): 머리 모양·옷·모자·장신구를 줄로 놓고 앞·비스듬·옆·뒤를 크게 본다.
   실행: node tools/assets/sheet-lib.mjs '<JSON 배열>' [--out 이름] [--cell 240] [--glb 다른 Chibi.glb] [--close]
   배열 한 칸 = lookOf 결과에 덮어쓸 값. 예: '[{"hair":"Hair_pony"},{"hair":"Hair_twin","hat":"Judge","outfit":"Judge"}]' */
import { chromium } from "playwright-core";
import { createServer } from "http";
import { readFileSync, existsSync, mkdirSync } from "fs";
import { extname, join, normalize } from "path";
import { LIB_ROOT, launchBrowser } from "../../tests/lib/browser.mjs";
const av = process.argv.slice(2), opt = (n, d, flag) => { const i = av.indexOf("--" + n); if (i < 0) return d; const v = av[i + 1]; av.splice(i, flag ? 1 : 2); return flag ? true : v; };
const out = opt("out", "lib"), cell = +opt("cell", 230), glb = opt("glb", null), close = opt("close", false, true), pose = opt("pose", null), looks = JSON.parse(av[0] || "[{}]");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".glb": "model/gltf-binary", ".json": "application/json" };
const server = createServer((q, r) => { const u = decodeURIComponent((q.url || "/").split("?")[0]); let a = normalize(join(LIB_ROOT, u)); if (glb && /Chibi\.glb$/.test(u)) a = glb; else if (!a.startsWith(LIB_ROOT) || !existsSync(a)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[extname(a)] || "application/octet-stream" }); r.end(readFileSync(a)); });
await new Promise(r => server.listen(0, "127.0.0.1", r));
const browser = await launchBrowser(chromium, { args: ["--no-sandbox", "--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] });
const per = 4, cols = 2 * per, page = await browser.newPage({ viewport: { width: cell * cols, height: cell * Math.ceil(looks.length / 2) } }), errs = [];
page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (["error", "warning"].includes(m.type()) && !/GPU|WebGL|fallback/.test(m.text())) errs.push(m.text()); });
await page.goto("http://127.0.0.1:" + server.address().port + "/tests/stage.html"); await page.waitForFunction(() => window.__stageMod, null, { timeout: 20000 });
await page.evaluate(async ({ looks, cell, per, cols, close, pose }) => {
  const THREE = await import("three"), C = await import("/js/stage/characters.js"), L = await import("/js/stage/looks.js"); await C.loadCharacters();
  document.body.innerHTML = `<div id="g" style="position:relative;width:${cell * cols}px;font:600 12px sans-serif;color:#f0e2c8"></div>`; const rows = Math.ceil(looks.length / 2), R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(cell * cols, cell * rows); R.setScissorTest(true); const g = document.getElementById("g"); g.appendChild(R.domElement);
  looks.forEach((o, i) => [0, -0.7, -1.57, Math.PI].forEach((yaw, k) => {
    const s = new THREE.Scene(); s.background = new THREE.Color(0x4a4038); s.add(new THREE.HemisphereLight(0xdfe6f0, 0x5a483c, 2.0)); const d = new THREE.DirectionalLight(0xffe4c0, 2.2); d.position.set(-3, 5, 4); s.add(d);
    const look = Object.assign(L.lookOf({ side: "ally", libId: o.lib || "lib2" }, null, o.key ? Game.data.KEY_PAGES.find(x => x.id === o.key) : null), o, o.palette ? { palette: L.PALETTES[o.palette] } : {}); const F = C.makeFigure(look); if (pose) { const [n, q] = pose.split("@"); F.debugPose(n, +q || 0); } else { F.act("Idle"); F.update(0.3); } if (o.face) { F.face(o.face); F.update(0); } F.obj.rotation.y = yaw; s.add(F.obj);
    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); if (close) { cam.position.set(0, 1.15, 2.1); cam.lookAt(0, 0.98, 0); } else { cam.position.set(0, 1.1, 3.3); cam.lookAt(0, 0.7, 0); }
    const x = ((i % 2) * per + k) * cell, y = (rows - 1 - Math.floor(i / 2)) * cell; R.setViewport(x, y, cell, cell); R.setScissor(x, y, cell, cell); R.render(s, cam);
    if (!k) { const t = document.createElement("div"); t.style.cssText = `position:absolute;left:${x + 6}px;top:${Math.floor(i / 2) * cell + 4}px`; t.textContent = o.label || Object.values(o).filter(v => typeof v === "string").join(" "); g.appendChild(t); } })); }, { looks, cell, per, cols, close, pose });
const f = join(LIB_ROOT, "shots/shot", "sheet-" + out + ".png"); mkdirSync(join(LIB_ROOT, "shots/shot"), { recursive: true }); await page.locator("#g").screenshot({ path: f }); console.log("→", f); if (errs.length) console.error([...new Set(errs)].slice(0, 8).join("\n"));
await browser.close(); server.close();
