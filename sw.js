/* 서비스 워커(2026-12-04): 다시 들어올 때 빨리 뜨고, 인터넷이 없어도 공부할 수 있게.
   index.html 이 sw.js?b=<build 표시> 로 등록한다 → 배포 때 build 표시가 바뀌면 새 워커가 바로 자리를 잡는다(팝업 없음).
   "배포하면 바로 새 판이 보인다"(docs/decisions.md 2026-11-27)를 지키도록:
   - 코드·화면(html·js·css·json): 네트워크 먼저, 안 되면 저장해 둔 것 → 배포한 코드가 바로 반영된다.
   - 모델·그림·아이콘(assets/): 이 build 표시 전용 저장소에서 꺼낸다. build 가 바뀌면 옛 저장소를 지우고 새로 받는다.
   - 안 바뀌는 것(vendor/ three.js r180, assets/fonts/): 배포가 바뀌어도 계속 쓴다.
   - 소리(assets/audio, Range 요청)·legacy/·tests/·다른 사이트는 손대지 않는다(Safari 는 소리를 206 응답으로만 튼다).
   https 에서만 켜진다. 로컬(http)·자동 테스트에서는 ?sw=1 을 붙여야 켜진다. */
const BUILD = new URL(self.location.href).searchParams.get("b") || "dev";
const CODE = "lib-code-v1", LONG = "lib-long-v1", STATIC = "lib-static-" + BUILD;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (![CODE, LONG, STATIC].includes(k)) await caches.delete(k);
  await self.clients.claim();
})()));

const scope = new URL(self.registration.scope);
function kind(req) {
  if (req.method !== "GET" || req.headers.has("range")) return null;
  const u = new URL(req.url);
  if (u.origin !== scope.origin || !u.pathname.startsWith(scope.pathname)) return null;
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

self.addEventListener("fetch", e => {
  const k = kind(e.request);
  if (k === "code") e.respondWith(networkFirst(e.request));
  else if (k === "static") e.respondWith(cacheFirst(e.request, STATIC));
  else if (k === "long") e.respondWith(cacheFirst(e.request, LONG));
});
