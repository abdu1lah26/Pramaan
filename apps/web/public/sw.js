const VERSION = "v3";
const SHELL_CACHE = `pramaan-shell-${VERSION}`;
const STATIC_CACHE = `pramaan-static-${VERSION}`;
const PRECACHE = ["/home", "/manifest.webmanifest", "/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== SHELL_CACHE && k !== STATIC_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return; // never cache API calls

  // Page loads: network first, fall back to the cached copy when offline
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && url.pathname === "/home") {
            const copy = res.clone();
            caches.open(SHELL_CACHE).then((c) => c.put("/home", copy));
          }
          return res;
        })
        .catch(() =>
          caches
            .match(url.pathname === "/home" ? "/home" : req)
            .then((hit) => hit || caches.match("/home"))
        )
    );
    return;
  }

  // Prefer current Next.js assets online; use cached copies only when offline.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            event.waitUntil(caches.open(STATIC_CACHE).then((c) => c.put(req, copy)));
          }
          return res;
        })
        .catch(async (error) => {
          const cached = await caches.match(req);
          if (cached) return cached;
          throw error;
        }),
    );
    return;
  }

  // Icons: cache first
  if (url.pathname.startsWith("/icon-")) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(STATIC_CACHE).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
  }
});