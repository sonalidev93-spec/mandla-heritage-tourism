/* Mandla Heritage & Eco-Tourism — service worker
   Cache-first for audio (enables offline playback after "Download for offline"),
   stale-while-revalidate for the app shell (html/css/js) so repeat visits work offline too. */
const APP_CACHE = "mandla-guide-app-v1";
const AUDIO_CACHE = "mandla-guide-audio-v1";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; // let cross-origin (Google Fonts) pass through untouched

  if (url.pathname.endsWith(".mp3")) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res.ok) cache.put(req, res.clone());
            return res;
          }).catch(() => cached);
        })
      )
    );
    return;
  }

  if (/\.(html|css|js)$/.test(url.pathname) || url.pathname === "/" || url.pathname.endsWith("/")) {
    event.respondWith(
      caches.open(APP_CACHE).then((cache) =>
        cache.match(req).then((cached) => {
          const network = fetch(req).then((res) => {
            if (res.ok) cache.put(req, res.clone());
            return res;
          }).catch(() => cached);
          return cached || network;
        })
      )
    );
  }
});
