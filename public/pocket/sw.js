const key = "mdj-public-90";
const files = [
  "/pocket/read.html",
  "/pocket/read.js",
  "/pocket/books.webmanifest",
  "/hanmo/texts.json",
  "/poetry-license.txt",
  "/assets/logo/A0.png",
];
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (
    e.request.method !== "GET" ||
    u.origin !== self.location.origin ||
    u.search ||
    !files.includes(u.pathname)
  )
    return;
  e.respondWith(
    fetch(e.request).catch(
      async () =>
        (await caches.match(e.request, { cacheName: key })) || Response.error(),
    ),
  );
});
