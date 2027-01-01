/* 테스트 공용: 저장소 경로(LIB_ROOT)와 브라우저 찾기.
   LIB_ROOT 가 없으면 이 파일 기준 저장소 맨 위(tests/lib/../..).
   브라우저: CHROME_PATH → /usr/bin/google-chrome → /usr/bin/chromium → macOS Chrome 중 있는 것
             → 없으면 chromium.launch({channel:"chrome"}) → 그것도 안 되면 playwright 기본 chromium
             (npx playwright-core install chromium 으로 받아 둔 것). */
import { existsSync, mkdirSync } from "fs";
import { fileURLToPath } from "url";
import { resolve } from "path";

export const LIB_ROOT = resolve(process.env.LIB_ROOT || fileURLToPath(new URL("../..", import.meta.url))).replace(/\/+$/, "");
/* 스크린샷 자리 (git 에 안 올림, .gitignore 의 shots/) */
try { mkdirSync(LIB_ROOT + "/shots/overlap", { recursive: true }); } catch (e) {}

const CANDIDATES = [
  process.env.CHROME_PATH,
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);

export function chromePath() {
  return CANDIDATES.find((p) => existsSync(p)) || null;
}

/* 무대는 돌리되 픽셀만 안 그리기(2026-12-25 큐 양): 그래픽 카드가 없는 여기선 3D 를 CPU 로 그려 테스트가 느리다.
   무대 논리(캐릭터 위치·연출 시간·debug 값)는 그대로 두고 WebGL 그리기 호출만 빈 동작으로 바꾼다. 게임 코드는 모른다.
   그림 자체를 보는 overlap-check·perf·tools/shot.mjs 는 쓰지 않는다. 무대 검사(stage-page.mjs)는 픽셀을 읽거나 사진을 찍기 직전에만
   페이지에서 window.__noDraw=false 로 켠다(새로 열면 다시 꺼짐). DRAW=1 이면 모두 원래대로 그린다. */
function stubDraw() {
  window.__noDraw = true;
  for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) if (C)
    for (const k of ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced", "drawRangeElements", "clear"])
      if (k in C.prototype) { const draw = C.prototype[k]; C.prototype[k] = function (...a) { if (!window.__noDraw) return draw.apply(this, a); }; }
}
/* 저장 모으기: 한 번의 evaluate 안에서 수만 판을 쉬지 않고 돌리면(mbdata) 판마다 한 localStorage 저장이 브라우저로 못 넘어가고 쌓여
   메모리를 12GB 넘게 쓴다(2026-12-25 확인, 게임에선 틈틈이 쉬므로 안 생김). 같은 키는 마지막 값만 들고 있다가 틈이 나면 한 번에 쓴다. 읽기는 늘 최신 값. */
function joinSaves() {
  const P = Storage.prototype, { setItem, getItem, removeItem, clear } = P, wait = new Map(); let timer = 0;
  const flush = () => { clearTimeout(timer); timer = 0; for (const [k, v] of wait) setItem.call(localStorage, k, v); wait.clear(); };
  P.setItem = function (k, v) { if (this !== localStorage) return setItem.call(this, k, v); wait.set(String(k), String(v)); if (!timer) timer = setTimeout(flush, 0); };
  P.getItem = function (k) { return this === localStorage && wait.has(String(k)) ? wait.get(String(k)) : getItem.call(this, k); };
  P.removeItem = function (k) { if (this === localStorage) wait.delete(String(k)); return removeItem.call(this, k); };
  P.clear = function () { if (this === localStorage) wait.clear(); return clear.call(this); };
  addEventListener("pagehide", flush);
}
function withScripts(b, scripts) {
  const newContext = b.newContext.bind(b);
  b.newContext = async (o) => { const c = await newContext(o); for (const s of scripts) await c.addInitScript(s); return c; };
  b.newPage = async () => { throw new Error("noDraw·joinSaves 브라우저는 newContext().newPage() 로 연다"); };
  return b;
}

export async function launchBrowser(chromium, { noDraw = false, joinSaves: join = false, ...opts } = {}) {
  const b = await launch(chromium, opts), scripts = [noDraw && !process.env.DRAW && stubDraw, join && joinSaves].filter(Boolean);
  return scripts.length ? withScripts(b, scripts) : b;
}
async function launch(chromium, opts) {
  const exe = chromePath();
  if (exe) return chromium.launch({ ...opts, executablePath: exe });
  try { return await chromium.launch({ ...opts, channel: "chrome" }); }
  catch (e) { return chromium.launch(opts); }
}
