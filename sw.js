const files = [
  "./",
  "index.html",
  "app.js",
  "icons.js",
  "style.css",
  "manifest.webmanifest",
  "a/180.png",
  "a/192.png",
  "a/512.png",
  "a/Black.woff2",
  "a/Bold.woff2",
  "a/Regular.woff2",
  "a/almond.webp",
  "a/bar.webp",
  "a/brew.webp",
  "a/butter.webp",
  "a/coffee.webp",
  "a/guest.webp",
  "a/hielo.webp",
  "a/hours.webp",
  "a/ice.webp",
  "a/j.woff2",
  "a/logo.svg",
  "a/pastry.webp",
  "a/roll.webp",
  "a/siphon.webp",
];
const cacheName = "famor-1";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) =>
        c.addAll(files.map((f) => new Request(f, { cache: "reload" }))),
      ),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("famor-") && k !== cacheName)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method === "GET" &&
    e.request.url.startsWith(self.registration.scope)
  )
    e.respondWith(
      caches
        .match(e.request, { cacheName, ignoreSearch: true })
        .then((r) => r || fetch(e.request)),
    );
});
