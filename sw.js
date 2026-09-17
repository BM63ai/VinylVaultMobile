const CACHE_NAME = "vinyl-vault-mobile-v101";
const APP_SHELL = [
  "./",
  "./index.html",
  "./mobile.html",
  "./mobile.css",
  "./mobile.css?v=101",
  "./mobile.js",
  "./mobile.js?v=101",
  "./assets/format-tiles/album.jpg",
  "./assets/format-tiles/7.jpg",
  "./assets/format-tiles/10.jpg",
  "./assets/format-tiles/12.jpg",
  "./assets/format-tiles/cd.jpg",
  "./assets/format-tiles/cd-single.jpg",
  "./assets/format-tiles/cassette.jpg",
  "./assets/format-tiles/cassingle.jpg",
  "./assets/format-tiles/boxset.jpg",
  "./assets/format-tiles/dvd.jpg",
  "./assets/format-tiles/bluray.jpg",
  "./assets/format-tiles/flexidisc.jpg",
  "./manifest.webmanifest",
  "./assets/apple-touch-icon.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/vinyl-vault-logo.jpeg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./index.html")))
  );
});
