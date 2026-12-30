/* 접대 이어하기 화면: 접대 중 새로고침 → 첫 화면 [이어하기] → 같은 막에서 이어짐 → 개막까지, 나가면 단추가 사라짐. 소환된 적·아공간도 다시 섬 */
import { chromium } from "playwright-core"; import { createServer } from "http"; import { readFileSync, existsSync } from "fs"; import { extname, join, normalize } from "path";
import { LIB_ROOT, launchBrowser } from "./lib/browser.mjs";
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webp": "image/webp", ".mp3": "audio/mpeg" };
const server = createServer((q, r) => { const u = decodeURIComponent((q.url || "/").split("?")[0]), a = normalize(join(LIB_ROOT, u === "/" ? "/index.html" : u)); if (!a.startsWith(LIB_ROOT) || !existsSync(a)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[extname(a)] || "application/octet-stream" }); r.end(readFileSync(a)); });
await new Promise(r => server.listen(0, "127.0.0.1", r)); const BASE = "http://127.0.0.1:" + server.address().port + "/";
let fails = 0; const ok = (c, n, o) => { if (!c) fails++; console.log(c ? "PASS" : "FAIL", n, o === undefined ? "" : JSON.stringify(o).slice(0, 700)); };
const b = await launchBrowser(chromium, { noDraw: !process.env.SHOT, args: ["--no-sandbox", "--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
const scr = s => p.waitForSelector(`#ui[data-screen="${s}"]`, { timeout: 20000 }), snap = n => p.screenshot({ path: join(LIB_ROOT, `shots/resume-${n}.png`) });
const units = () => p.evaluate(() => ({ B: JSON.stringify(Game.battle.state.units.map(u => [u.id, u.hp, u.stagger, u.light, u.emotion])), scene: Game.battle.state.scene, phase: Game.battle.state.phase }));
const ready = () => p.waitForFunction(() => document.querySelector("#question.on") || !document.querySelector("#btn-open")?.hidden, null, { timeout: 40000 });
await p.goto(BASE); await scr("home"); ok(!(await p.$("#btn-resume")), "처음엔 [이어하기] 없음");
await p.evaluate(() => { const G = __studyGame, s = G.save; s.unlockedKeyIds = G.data.KEY_PAGES.map(k => k.id); G.libs.sync(s); G.libs.setParty(s, ["kyu", "lib2", "lib3"]); s.loreSeen = Object.fromEntries(G.data.WEAK_POINTS.map(g => [g.id, 3])); s.story = { seen: [1, 2, 3, 4, 5, 6, 7, 8], starsAt: 0 }; Game.persist(); });
await p.evaluate(() => { window.__app.nav.battle("beccaria"); }); await ready(); await p.waitForSelector("#question.on");

/* 문제에서 꺼짐 */
const q0 = await p.$eval("#question .prompt", e => e.textContent), u0 = await units();
await p.reload(); await scr("home"); await p.waitForSelector("#btn-resume"); await p.waitForTimeout(500);
const box = await p.evaluate(() => { const R = s => document.querySelector(s).getBoundingClientRect(), a = R("#btn-resume"), o = R("#btn-own"); return { t: document.querySelector("#btn-resume").textContent, gap: o.top - a.bottom, inside: a.right <= innerWidth && a.top > 0, h: a.height }; });
ok(/이어하기.*1막/.test(box.t) && box.gap >= 6 && box.inside && box.h >= 40, "첫 화면 [이어하기]: 손님·막, 다른 단추와 안 겹침", box); await snap("home");
await p.click("#btn-resume"); await scr("battle"); await p.waitForSelector("#question.on", { timeout: 40000 });
ok(await p.$eval("#question .prompt", e => e.textContent) === q0 && (await units()).B === u0.B, "같은 문제에서 이어짐");

/* 답한 뒤 꺼짐 → 배치부터, 그리고 개막 */
await p.evaluate(() => { const q = Game.battle.question(); if (q.type === "short") { document.querySelector("#q-short").value = q.answer; document.querySelector("#q-submit").click(); } else document.querySelector(`.q-opt[data-i="${q.correctIndex}"]`).click(); });
await p.waitForSelector("#btn-open:not([hidden])"); const u1 = await units();
await p.reload(); await p.waitForSelector("#btn-resume"); await p.click("#btn-resume"); await p.waitForSelector("#btn-open:not([hidden])", { timeout: 40000 }); await p.waitForTimeout(600); const u2 = await units(); await snap("assign");
ok(u2.phase === "assign" && u2.B === u1.B && await p.$$eval("#hand .card", l => l.length) > 0 && !(await p.$("#question.on")), "답한 뒤에 꺼졌으면 책장 놓기부터", u2.phase);
await p.click("#btn-open"); await p.waitForTimeout(250); await p.evaluate(() => { const s = document.querySelector("#skip-layer"); s.dispatchEvent(new PointerEvent("pointerdown")); });
await p.waitForFunction(() => Game.battle.state && Game.battle.state.scene === 2 && !document.querySelector("#skip-layer.on"), null, { timeout: 40000 }); ok(true, "이어서 개막 → 다음 막");
ok(await p.evaluate(() => Game.battle.resumable().scene) === 2, "막이 바뀌면 그 막으로 다시 담음");

/* 나가면 없어짐 */
await p.evaluate(() => { window.__app.nav.home(); }); await scr("home"); await p.waitForTimeout(400); ok(!(await p.$("#btn-resume")) && await p.evaluate(() => Game.playLog().slice(-1)[0].r) === "quit", "나가면 [이어하기]가 없고 나간 판으로 남음");

/* 쓰러진 적·도중에 나타난 적·아공간 */
await p.evaluate(() => { window.__app.nav.battle("beccaria"); }); await p.waitForSelector("#question.on", { timeout: 40000 });
const want = await p.evaluate(() => { const m = __studyGame.battleApi.mb, B = m.battle, k = B.units.find(u => u.side === "enemy" && !u.leader), L = B.units.find(u => u.leader), c = JSON.parse(JSON.stringify(L));
  m.x[k.id].cu.hp = k.hp = 0; k.dice = []; Object.assign(c, { id: "e9", parentId: L.id, leader: false, name: "분신", dice: [] }); B.units.push(c); m.x.e9 = { ...m.x[L.id], cu: { ...m.x[L.id].cu }, diePages: [], orig: [] };
  m.place = { kind: "garden", by: "a1", page: null, at: 1, flowers: 2, credit: {}, last: null }; Game.battle.answer(true); return { dead: k.id }; });
await p.reload(); await p.waitForSelector("#btn-resume"); await p.click("#btn-resume"); await p.waitForSelector("#btn-open:not([hidden])", { timeout: 40000 }); await p.waitForTimeout(1200); await snap("odd");
const st = await p.evaluate(d => { const S = window.__app.stage, f = S.figures; return { place: S.place(), born: !!f.get("e9"), dead: f.get(d).dead, xs: [...f.values()].filter(x => !x.dead).map(x => Math.round(x.home.x * 10)) }; }, want.dead);
ok(st.place === "garden" && st.born && st.dead && new Set(st.xs).size === st.xs.length, "아공간·분신·쓰러진 적도 그대로 섬(자리 안 겹침)", st);
ok(errs.length === 0, "오류 없음", errs);
console.log("fails", fails); await b.close(); server.close(); process.exit(fails ? 1 : 0);
