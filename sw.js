// sw.js
const cacheName = "exponent-game-v1";
const filesToCache = ["./", "./index.html", "./style1.css", "./script.js"];

// Install: cache all files
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(cacheName).then((cache) => cache.addAll(filesToCache))
  );
});

// Fetch: serve cached files if offline
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches
      .match(event.request)
      .then((response) => response || fetch(event.request))
  );
});
