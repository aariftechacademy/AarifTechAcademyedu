
const CACHE_NAME = "aarif-academy-shell-v2";
const CACHE_PREFIX = "aarif-academy-shell-";

const APP_SHELL = [
  "./app.html",
  "./manifest.webmanifest",
  "./logo.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key =>
            key.startsWith(CACHE_PREFIX) &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);

  if (
    event.request.method !== "GET" ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  const isAppShell = APP_SHELL.some(
    path => url.href ===
      new URL(path, self.registration.scope).href
  );

  if (!isAppShell) return;

  event.respondWith(
    fetch(event.request, { cache: "no-cache" })
      .then(async response => {
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(
            event.request,
            response.clone()
          );
        }
        return response;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match(event.request)) ||
          Response.error();
      })
  );
});
