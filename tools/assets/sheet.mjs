/* 적 모델 하나하나를 크게 보는 검토용 한 장(2026-12-25): 앞·비스듬·옆 + 동작 순간들. 카탈로그(catalog.mjs)는 여러 모델을 고를 때, 이건 만들면서 다듬을 때.
   실행: node tools/assets/sheet.mjs <id…> [--clips Attack@0.4,Attack2@0.5,Death@1] [--out 이름] [--cell 260]  → shots/shot/sheet-<이름>.png */
import { chromium } from "playwright-core";
import { createServer } from "http";
import { readFileSync, existsSync, mkdirSync } from "fs";
import { extname, join, normalize } from "path";
import { LIB_ROOT, launchBrowser } from "../../tests/lib/browser.mjs";
const av = process.argv.slice(2), opt = (n, d) => { const i = av.indexOf("--" + n); if (i < 0) return d; const v = av[i + 1]; av.splice(i, 2); return v; };
const clips = opt("clips", "Run@0.25,Attack@0.3,Attack@0.5,Attack2@0.3,Attack2@0.5,Hit@0.2,Death@1").split(",").filter(Boolean), out = opt("out", null), cell = +opt("cell", 230), pal = opt("pal", "crimson");
const ids = av; if (!ids.length) { console.error("id 를 적는다"); process.exit(1); }
const OUT = join(LIB_ROOT, "shots/shot"); mkdirSync(OUT, { recursive: true });
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".glb": "model/gltf-binary", ".json": "application/json" };
const server = createServer((q, r) => { const u = decodeURIComponent((q.url || "/").split("?")[0]), a = normalize(join(LIB_ROOT, u)); if (!a.startsWith(LIB_ROOT) || !existsSync(a)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[extname(a)] || "application/octet-stream" }); r.end(readFileSync(a)); });
await new Promise(r => server.listen(0, "127.0.0.1", r));
const browser = await launchBrowser(chromium, { args: ["--no-sandbox", "--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] });
const cols = 3 + clips.length, page = await browser.newPage({ viewport: { width: cell * cols, height: Math.min(4000, cell * ids.length) } }), errs = [];
page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (["error", "warning"].includes(m.type()) && !/GPU|WebGL|Automatic fallback/.test(m.text())) errs.push(m.text()); });
await page.goto("http://127.0.0.1:" + server.address().port + "/tests/stage.html"); await page.waitForFunction(() => window.__stageMod, null, { timeout: 20000 });
const info = await page.evaluate(async ({ ids, clips, cell, pal }) => {
  const THREE = await import("three"), C = await import("/js/stage/characters.js"), L = await import("/js/stage/looks.js"); await C.loadCharacters(); await C.loadMonsters(ids);
  const cols = 3 + clips.length; document.body.innerHTML = `<div id="g" style="position:relative;width:${cell * cols}px;font:600 12px sans-serif;color:#f0e2c8"></div>`;
  const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(cell * cols, cell * ids.length); R.setScissorTest(true); const g = document.getElementById("g"); g.appendChild(R.domElement); const info = [];
  ids.forEach((id, row) => {
    const shots = [["앞", null, 0, 0], ["비스듬", null, 0, -0.6], ["옆", null, 0, -1.4], ...clips.map(c => { const [n, k] = c.split("@"); return [c, n, +k || 0, -0.7]; })];
    let tri = 0; shots.forEach(([label, clip, k, yaw], i) => {
      const s = new THREE.Scene(); s.background = new THREE.Color(0x3a302a); s.add(new THREE.HemisphereLight(0xcfd8e4, 0x4a382c, 2.2)); const d = new THREE.DirectionalLight(0xffdcb0, 2.6); d.position.set(-3, 6, 4); s.add(d);
      const f = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), new THREE.MeshStandardMaterial({ color: 0x574636, roughness: 0.9 })); f.rotation.x = -Math.PI / 2; s.add(f);
      const F = C.makeFigure({ monster: id, model: "Rogue", palette: L.PALETTES[pal], scale: 1 }); F.act("Idle"); F.update(0.3);
      if (clip) { F.act({ Run: "Running_A", Hit: "Hit_A", Death: "Death_A", Dodge: "Dodge_Backward" }[clip] || (clip === "Attack2" ? "Melee_Attack" : clip === "Attack" ? "Melee_Attack" : clip), { once: true, fadeMs: 0 }); if (clip === "Attack2") F.act("Melee_Attack", { once: true, fadeMs: 0 });
        const src = F.debugClip && F.debugClip(); const len = F.clipDur ? F.clipDur() : 0.8; F.update((len || 0.8) * Math.min(k, 0.995)); label = clip + "@" + k + (src !== clip ? "→" + src : ""); }
      F.obj.rotation.y = yaw; s.add(F.obj); if (!i) F.obj.traverse(n => { if (n.isMesh && n.visible) tri += (n.geometry.index ? n.geometry.index.count : n.geometry.attributes.position.count) / 3; });
      const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0, 1.7, 5); cam.lookAt(0, 0.92, 0);
      const x = i * cell, y = (ids.length - 1 - row) * cell; R.setViewport(x, y, cell, cell); R.setScissor(x, y, cell, cell); R.render(s, cam);
      const t = document.createElement("div"); t.style.cssText = `position:absolute;left:${x + 6}px;top:${row * cell + 4}px`; t.textContent = (i ? "" : id + (F.monster ? " " : " (실패) ")) + label; g.appendChild(t); });
    info.push(id + " 삼각형 " + Math.round(tri)); }); return info; }, { ids, clips, cell, pal });
const f = join(OUT, "sheet-" + (out || ids[0]) + ".png"); await page.locator("#g").screenshot({ path: f }); console.log(info.join("\n")); console.log("→", f); if (errs.length) console.error([...new Set(errs)].slice(0, 8).join("\n"));
await browser.close(); server.close();
