---
layout: null
---
/* Offline cache exclusively for the Jeffs Bay Guest Guide.
   Jekyll's build time refreshes the precache on every website deployment. */
const BUILD = "{{ site.time | date: '%s' }}";
const CACHE_PREFIX = "jeffsbay-guest-guide-";
const CACHE = CACHE_PREFIX + BUILD;
const GUIDE_PAGES = [
  "/guide/",
  "/guide/arrival/",
  "/guide/house/",
  "/guide/departure/",
  "/guide/explore/",
  "/guide/make-it-your-stay/",
  "/guide/packing/",
  "/guide/house-rules/"
];
const OFFLINE_PAGE = "/guide/offline.html";
const VERSIONED_ASSETS = [
  "/assets/css/guide.css",
  "/assets/css/explore-north-devon.css",
  "/assets/css/guide-explore-drivers.css",
  "/assets/css/shared.css",
  "/assets/css/guide-offline.css",
  "/assets/js/guide-search.js",
  "/assets/js/guide-scroll-header.js",
  "/assets/js/guide-home-screen.js",
  "/assets/js/guide-welcome.js",
  "/assets/js/guide-offline.js",
  "/guide/manifest.json"
];
const CORE = [
  ...GUIDE_PAGES,
  OFFLINE_PAGE,
  ...VERSIONED_ASSETS.map(path => path + "?v=" + BUILD),
  "/assets/images/optimised/jeffs-bay-logo-transparent.webp",
  "/favicon.ico",
  "/apple-touch-icon.png",
  "/guide/icons/guide-192.png",
  "/guide/icons/guide-512.png"
];
// Local guide photos are optional: a slow image download must never prevent
// access to the text, search, or checkout checklist.
const PHOTOS = [
  "/assets/images/concierge/adventure.jpg",
  "/assets/images/concierge/chef.jpg",
  "/assets/images/concierge/concierge.jpg",
  "/assets/images/concierge/massage.jpg",
  "/assets/images/concierge/onshore-saunas-evening.jpg",
  "/assets/images/concierge/surf.jpg",
  "/assets/images/footer-tidal-lines.webp",
  "/assets/images/optimised/abbotsham-cliffs-480.webp",
  "/assets/images/optimised/abbotsham-cliffs-960.webp",
  "/assets/images/optimised/appledore-480.webp",
  "/assets/images/optimised/appledore-960.webp",
  "/assets/images/optimised/beach-480.webp",
  "/assets/images/optimised/beach-960.webp",
  "/assets/images/optimised/clovelly-480.webp",
  "/assets/images/optimised/clovelly-960.webp",
  "/assets/images/optimised/coastal-hero-960.webp",
  "/assets/images/optimised/instow-480.webp",
  "/assets/images/optimised/instow-960.webp",
  "/assets/images/optimised/jeff-on-beach-1280.webp",
  "/assets/images/optimised/jeff-on-beach-640.webp",
  "/assets/images/optimised/location-1280.webp",
  "/assets/images/optimised/location-640.webp",
  "/assets/images/optimised/northam-burrows-480.webp",
  "/assets/images/optimised/northam-burrows-960.webp",
  "/assets/images/optimised/promenade-1280.webp",
  "/assets/images/optimised/promenade-640.webp",
  "/assets/images/optimised/village-green-480.webp",
  "/assets/images/optimised/village-green-960.webp",
  "/assets/images/optimised/westward-ho-shops-480.webp",
  "/assets/images/optimised/westward-ho-shops-960.webp"
];

const cacheRequest = path => new Request(new URL(path, self.location.origin), {
  cache: "reload", credentials: "same-origin"
});

async function fetchWithTimeout(request, milliseconds, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), milliseconds);
  try {
    return await fetch(request, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

async function fillPhotos(cache) {
  await Promise.allSettled(PHOTOS.map(async path => {
    if (await cache.match(path)) return;
    const response = await fetchWithTimeout(cacheRequest(path), 10000);
    if (response.ok && !response.redirected) await cache.put(path, response);
  }));
}

async function ensureCore(cache) {
  const missing = (await Promise.all(CORE.map(async path =>
    await cache.match(path) ? null : path
  ))).filter(Boolean);
  if (missing.length) await cache.addAll(missing.map(cacheRequest));
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await ensureCore(cache);
    await fillPhotos(cache);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter(key =>
      key.startsWith(CACHE_PREFIX) && key !== CACHE
    );
    await Promise.all(old.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

function pageKey(pathname) {
  let path = pathname.replace(/\/index\.html$/, "/");
  if (!path.endsWith("/") && !path.includes(".")) path += "/";
  return GUIDE_PAGES.includes(path) ? path : null;
}

function isGuideAsset(request, pathname) {
  if (request.mode === "navigate") return false;
  return VERSIONED_ASSETS.includes(pathname) ||
    pathname === "/favicon.ico" ||
    pathname === "/apple-touch-icon.png" ||
    pathname.startsWith("/guide/icons/") ||
    (/^\/assets\/(css|js|images)\//.test(pathname) &&
      ["style", "script", "image", "font"].includes(request.destination));
}

async function guidePage(request, key, navigation) {
  const cache = await caches.open(CACHE);
  try {
    // Always prefer fresh house information when connectivity is available.
    const response = await fetchWithTimeout(request, 4000, { cache: "no-cache" });
    if (response.ok && key &&
        new URL(response.url || request.url).origin === self.location.origin &&
        pageKey(new URL(response.url || request.url).pathname) === key &&
        (response.headers.get("Content-Type") || "").includes("text/html")) {
      await cache.put(key, response.clone()).catch(() => {});
    }
    // If the connection reaches a transient server error, use the saved copy.
    if (response.status < 500) return response;
  } catch (_) { /* no connection or slow connection */ }
  const saved = key && await cache.match(key);
  if (saved) return saved;
  if (navigation) {
    const fallback = await cache.match(OFFLINE_PAGE);
    if (fallback) return fallback;
  }
  return new Response("This part of the guide is not available offline yet.", {
    status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" }
  });
}

async function guideAsset(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  try {
    const response = await fetchWithTimeout(request, 6000);
    if (response.ok && !response.redirected) {
      await cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch (_) {
    // A previous build's page can request a versioned asset while offline.
    const saved = await cache.match(request, { ignoreSearch: true });
    return saved || Response.error();
  }
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Never intercept booking, WhatsApp, maps, analytics, or the main website.
  if (url.origin !== self.location.origin) return;
  const key = pageKey(url.pathname);
  if (key || (request.mode === "navigate" && url.pathname.startsWith("/guide/"))) {
    event.respondWith(guidePage(request, key, request.mode === "navigate"));
  } else if (isGuideAsset(request, url.pathname)) {
    event.respondWith(guideAsset(request));
  }
});

self.addEventListener("message", event => {
  if (!event.data || event.data.type !== "JB_GUIDE_OFFLINE_STATUS" || !event.ports[0]) return;
  event.waitUntil((async () => {
    let ready = false;
    try {
      await ensureCore(await caches.open(CACHE));
      ready = true;
    } catch (_) { /* storage unavailable or an incomplete first download */ }
    event.ports[0].postMessage({ ready, build: BUILD });
  })());
});
