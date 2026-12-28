/* 서비스 워커(2026-12-04): 다시 들어올 때 빨리 뜨고, 인터넷이 없어도 공부할 수 있게.
   index.html 이 sw.js?b=<build 표시> 로 등록한다 → 배포 때 build 표시가 바뀌면 새 워커가 바로 자리를 잡는다(팝업 없음).
   "배포하면 바로 새 판이 보인다"(docs/decisions.md 2026-11-27)를 지키도록:
   - index.html: 늘 네트워크 먼저(안 되면 저장해 둔 것). 그 안의 build 표시로 지금 판을 안다.
   - 코드(js·css·json, 2026-12-27): 그 build 에서 이미 확인한 파일이면 바로 저장해 둔 것, build 가 바뀌었으면 하나하나 서버에 확인(304 면 그대로)
     → 배포한 코드는 바로 반영되고, 같은 판을 다시 열 땐 130여 개를 묻지 않는다. 배포 직후 CDN 이 옛 파일을 줬을 때를 대비해 10분 뒤 처음 쓸 때 뒤에서 한 번 더 확인한다.
   - 모델·그림·아이콘(assets/): build 와 상관없이 두고 쓴다(2026-12-11 큐 양). 새 build 에서 그 파일을 처음 쓸 때 서버에
     "바뀌었나?"만 묻고(ETag·Last-Modified 조건부 요청) 그대로면 저장해 둔 것, 바뀌었으면 새로 받는다 → 배포는 바로 보이고 안 바뀐 모델은 다시 안 받는다.
   - 안 바뀌는 것(vendor/ three.js r180, assets/fonts/): 배포가 바뀌어도 계속 쓴다.
   - 소리(assets/audio, Range 요청)·legacy/·tests/·다른 사이트는 손대지 않는다(Safari 는 소리를 206 응답으로만 튼다).
   https 에서만 켜진다. 로컬(http)·자동 테스트에서는 ?sw=1 을 붙여야 켜진다. */
const BUILD = new URL(self.location.href).searchParams.get("b") || "dev";
const CODE = "lib-code-v1", LONG = "lib-long-v1", ASSETS = "lib-assets-v1", STAMP = "x-sw-build", AT = "x-sw-at", SURE_MS = 600000;   /* AT: 이 build 에서 처음 확인한 때("sure" = 다시 확인까지 끝남) */
let pageBuild = null;   /* 지금 연 index.html 의 build. 워커가 잠들었다 깨면 null → 코드는 네트워크 먼저 */

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (![CODE, LONG, ASSETS].includes(k)) await caches.delete(k);
  await self.clients.claim();
})()));

const scope = new URL(self.registration.scope);
function kind(req) {
  if (req.method !== "GET" || req.headers.has("range")) return null;
  const u = new URL(req.url);
  if (u.search === "?again" || u.origin !== scope.origin || !u.pathname.startsWith(scope.pathname)) return null;
  const p = u.pathname.slice(scope.pathname.length);
  if (/^(legacy|tests|shots|docs|tools)\/|^sw\.js$|^assets\/audio\//.test(p)) return null;
  if (/^vendor\/|^assets\/fonts\//.test(p)) return "long";
  if (/^assets\//.test(p) && !/\.(js|json)$/.test(p)) return "static";
  return "code";
}

async function networkFirst(req) {
  const c = await caches.open(CODE);
  try {
    const res = await fetch(req, { cache: "no-cache" });   /* HTTP 캐시(10분)에 막히지 않고 서버에 확인 */
    if (res.ok) c.put(req, res.clone());
    return res;
  } catch (e) {
    const hit = await c.match(req, { ignoreSearch: req.mode === "navigate" });
    if (hit) return hit;
    throw e;
  }
}
async function cacheFirst(req, name) {
  const c = await caches.open(name), hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) c.put(req, res.clone());
  return res;
}

async function openPage(req) {
  const res = await networkFirst(req), m = (await res.clone().text()).match(/<meta name="build" content="([^"]+)"/);
  pageBuild = m ? m[1] : null; return res;
}
function code(e) {
  if (e.request.mode === "navigate") return openPage(e.request);
  return pageBuild ? checkedOnce(e.request, CODE, pageBuild, e) : networkFirst(e.request);
}

/* 이 build 에서 이미 확인한 파일이면 바로, 아니면 조건부 요청으로 확인(304 면 저장한 것에 이 build 도장만 새로) */
async function checkedOnce(req, name, build, e) {
  const c = await caches.open(name), hit = await c.match(req);
  if (hit && hit.headers.get(STAMP) === build) {
    const at = hit.headers.get(AT);
    if (e && at !== "sure" && Date.now() - at > SURE_MS) e.waitUntil(check(c, req, hit.clone(), build, "sure").catch(() => {}));
    return hit;
  }
  return check(c, req, hit, build, String(Date.now()));
}
/* 모델·그림: 저장해 둔 것이 있으면 확인을 STALL_MS 까지만 기다린다(2026-12-28: 배포 뒤 확인 응답이 멈추면 사서가 안 나오던 것). 늦으면 저장한 것을 쓰고 확인은 뒤에서 끝낸다 */
const STALL_MS = 2500;
async function assetOnce(req) {
  const hit = await (await caches.open(ASSETS)).match(req), fresh = checkedOnce(req, ASSETS, BUILD);
  if (!hit) return fresh;
  let t; const late = new Promise(r => { t = setTimeout(() => r(hit), STALL_MS); });
  return Promise.race([fresh, late]).finally(() => clearTimeout(t));
}
async function check(c, req, hit, build, at) {
  const h = {}, et = hit && hit.headers.get("etag"), lm = hit && hit.headers.get("last-modified");
  if (et) h["If-None-Match"] = et; else if (lm) h["If-Modified-Since"] = lm;
  let res;
  try { res = await fetch(req.url, { headers: h, cache: "no-store" }); }
  catch (e) { if (hit) return hit; throw e; }
  const keep = r => { const hh = new Headers(r.headers); hh.set(STAMP, build); hh.set(AT, at); return r.blob().then(b => { const out = new Response(b, { status: 200, statusText: "OK", headers: hh }); return c.put(req, out.clone()).then(() => out); }); };
  if (res.status === 304 && hit) return keep(hit);
  if (res.ok) return keep(res);
  return hit || res;
}

self.addEventListener("fetch", e => {
  const k = kind(e.request);
  if (k === "code") e.respondWith(code(e));
  else if (k === "static") e.respondWith(assetOnce(e.request));
  else if (k === "long") e.respondWith(cacheFirst(e.request, LONG));
});
