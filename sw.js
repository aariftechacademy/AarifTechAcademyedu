const CACHE_NAME = "aarif-academy-shell-v1";
const APP_SHELL = ["./app.html", "./manifest.webmanifest", "./logo.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/app.html") || url.pathname.endsWith("/manifest.webmanifest") || url.pathname.endsWith("/logo.png")) {
    event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
  }
});