const CACHE = "vexakit-shell-v9";
const CORE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./vexakit.svg",
  "./app-icon-192.png",
  "./app-icon-512.png",
  "./apple-touch-icon.png",
];
const CACHEABLE_DESTINATIONS = new Set(["script", "style", "worker", "image", "font"]);
let networkIsOffline = false;

async function announceNetworkStatus(isOffline) {
  if (networkIsOffline === isOffline) return;
  networkIsOffline = isOffline;
  try {
    const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    clients.forEach((client) => client.postMessage({ type: isOffline ? "VEXAKIT_OFFLINE" : "VEXAKIT_ONLINE" }));
  } catch (error) {
    console.warn("VexaKit could not report its network status.", error);
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("vexakit-") && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "VEXAKIT_SKIP_WAITING") {
    self.skipWaiting();
    return;
  }
  if (event.data?.type !== "VEXAKIT_GET_NETWORK_STATUS") return;
  event.source?.postMessage({ type: networkIsOffline ? "VEXAKIT_OFFLINE" : "VEXAKIT_ONLINE" });
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (event.request.headers.has("authorization") || event.request.headers.has("range")) return;
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;
  const isNavigation = event.request.mode === "navigate";
  const isAppAsset = CACHEABLE_DESTINATIONS.has(event.request.destination);
  if (!isNavigation && !isAppAsset) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(event.request);
        await announceNetworkStatus(false);
        const cacheControl = response.headers.get("Cache-Control") || "";
        const isPrivate = /\b(?:private|no-store)\b/i.test(cacheControl);
        if (response.ok && response.type === "basic" && !isPrivate) {
          try {
            await cache.put(event.request, response.clone());
          } catch (error) {
            console.warn("VexaKit could not cache an offline application resource.", error);
          }
        }
        return response;
      } catch {
        await announceNetworkStatus(true);
        const cached = await cache.match(event.request);
        if (cached) return cached;
        if (isNavigation) {
          const appShell = await cache.match(new URL("./index.html", self.registration.scope).href);
          if (appShell) return appShell;
        }
        return new Response("", { status: 503, statusText: "Offline and not cached" });
      }
    })(),
  );
});
