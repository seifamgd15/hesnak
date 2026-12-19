/* حصنك — Service Worker
 * غيّر رقم VERSION مع أي تحديث كبير لإجبار مسح الكاش القديم عند كل المستخدمين. */
const VERSION = "v3";
const PAGES = `hisnak-pages-${VERSION}`;
const ASSETS = `hisnak-assets-${VERSION}`;
const KEEP = [PAGES, ASSETS];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .open(PAGES)
      .then((c) => c.add(new Request("/", { cache: "reload" })))
      .catch(() => {}),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // امسح أي كاش قديم (بما فيها كاش Workbox القديم اللي كان بيعلّق النسخة القديمة)
      const names = await caches.keys();
      await Promise.all(names.filter((n) => !KEEP.includes(n)).map((n) => caches.delete(n)));
      await self.clients.claim();
      // حدّث التابات المفتوحة على النسخة الجديدة
      const wins = await self.clients.matchAll({ type: "window" });
      wins.forEach((c) => {
        try {
          c.navigate(c.url);
        } catch {
          /* ignore */
        }
      });
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // الصفحات: الشبكة أولاً (دايماً أحدث نسخة)، والكاش فقط لو مفيش إنترنت
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req);
          if (res.ok) {
            const copy = res.clone();
            caches.open(PAGES).then((c) => c.put(req, copy));
          }
          return res;
        } catch {
          const cache = await caches.open(PAGES);
          return (await cache.match(req)) || (await cache.match("/")) || Response.error();
        }
      })(),
    );
    return;
  }

  // ملفات /assets اسمها فيه hash: الكاش أولاً وتتحدث في الخلفية
  if (url.origin === self.location.origin && url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.open(ASSETS).then(async (cache) => {
        const hit = await cache.match(req);
        const net = fetch(req)
          .then((res) => {
            if (res.ok) cache.put(req, res.clone());
            return res;
          })
          .catch(() => hit);
        return hit || net;
      }),
    );
    return;
  }

  // الخطوط
  if (url.origin === "https://fonts.googleapis.com" || url.origin === "https://fonts.gstatic.com") {
    event.respondWith(
      caches.open(ASSETS).then(async (cache) => {
        const hit = await cache.match(req);
        const net = fetch(req)
          .then((res) => {
            if (res.ok || res.type === "opaque") cache.put(req, res.clone());
            return res;
          })
          .catch(() => hit);
        return hit || net;
      }),
    );
  }
});
