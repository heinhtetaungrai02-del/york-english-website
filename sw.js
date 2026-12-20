/* =========================================================
   YORK ENGLISH — service worker (makes the site work as an app)

   - Pages, scripts and the stylesheet: always try the network first,
     so students see updates straight away. If there's no connection,
     the saved copy is used, or offline.html if the page was never saved.
   - Fonts and images: served from the saved copy (they rarely change),
     then refreshed in the background.
   - Videos, analytics and other websites are never saved.

   After changing the PRECACHE list, raise VERSION so phones refresh.
   ========================================================= */
const VERSION = "york-v56";
const PRECACHE = [
  "./",
  "today",
  "programmes",
  "instructors",
  "level-test",
  "advanced-test",
  "ielts-mock",
  "resources",
  "progress",
  "contact",
  "help",
  "offline.html",
  "css/style.css",
  "js/components.js",
  "js/programmes.js",
  "js/main.js",
  "js/daily.js",
  "js/motion.js",
  "js/quiz.js",
  "js/logo-film.js",
  "js/faq-helper.js",
  "js/search.js",
  "js/level-test.js",
  "js/advanced-test-bank.js",
  "js/advanced-test-score.js",
  "js/advanced-test.js",
  "js/ielts-mock-bank.js",
  "js/ielts-mock.js",
  "css/ielts-mock.css",
  "js/avatar.js",
  "js/words.js",
  "js/path.js",
  "assets/fonts/bebas-neue-latin.woff2",
  "assets/fonts/montserrat-latin.woff2",
  "assets/fonts/montserrat-italic-latin.woff2",
  "assets/fonts/inter-latin.woff2",
  "assets/img/logo.svg",
  "assets/img/logo-white.svg",
  "assets/img/lion-white.svg",
  "assets/img/patterns/mix-red.svg",
  "assets/img/patterns/mix-navy.svg",
  "assets/img/patterns/knit.svg",
  "assets/img/patterns/stripes-white.svg",
  "assets/img/patterns/stripes-navy.svg",
  "assets/img/patterns/halftone-white.svg",
  "assets/img/patterns/halftone-navy.svg",
  "assets/img/lion-navy.svg",
  "assets/img/lion-red.svg",
  "assets/img/petals.svg",
  "assets/img/flag-mm.svg",
  "assets/img/favicon.svg",
  "assets/img/icon-192.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => Promise.all(PRECACHE.map((url) => cache.add(url).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const isStatic = (path) => /\.(woff2|svg|png|jpg|jpeg|webp|ico)$/i.test(path);

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (/\.(mp4|webm|mov)$/i.test(url.pathname) || req.headers.has("range")) return;

  if (isStatic(url.pathname)) {
    event.respondWith(fromCacheThenRefresh(event, req));
  } else {
    event.respondWith(fromNetworkThenCache(event, req));
  }
});

/* On a very slow connection, wait at most this long before using the saved copy. */
const SLOW_MS = 4000;

async function fromNetworkThenCache(event, req) {
  const cache = await caches.open(VERSION);
  const network = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; });
  event.waitUntil(network.catch(() => {}));
  const saved = (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true }));
  if (saved) {
    const slow = new Promise((resolve) => setTimeout(() => resolve(saved), SLOW_MS));
    return Promise.race([network.catch(() => saved), slow]);
  }
  try {
    return await network;
  } catch (err) {
    if (req.mode === "navigate") return (await cache.match("offline.html")) || Response.error();
    throw err;
  }
}

async function fromCacheThenRefresh(event, req) {
  const cache = await caches.open(VERSION);
  const saved = (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true }));
  const refresh = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; });
  if (saved) {
    event.waitUntil(refresh.catch(() => {}));
    return saved;
  }
  return refresh;
}
