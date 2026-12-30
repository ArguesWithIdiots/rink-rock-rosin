const key = "rr-" + version;
const paths = Object.keys(manifest);
async function fill() {
  const cache = await caches.open(key);
  const results = await Promise.allSettled(
    paths.map(async (path) => {
      const response = await fetch(path, {
        cache: "no-store",
        integrity: manifest[path],
        redirect: "error",
        mode: "same-origin",
      });
      const type = response.headers.get("content-type")?.split(";")[0];
      const expected =
        path === "/"
          ? "text/html"
          : path.endsWith(".js")
            ? "javascript"
            : path.endsWith(".css")
              ? "text/css"
              : path.endsWith(".png")
                ? "image/png"
                : path.endsWith(".mp3")
                  ? "audio/mpeg"
                  : path.endsWith(".wav")
                    ? "wav"
                    : path.endsWith(".txt")
                      ? "text/plain"
                      : "json";
      if (!response.ok || !type?.includes(expected))
        throw Error(
          "HTTP " + response.status + " · " + (type || "unknown content"),
        );
      await cache.put(path, response);
    }),
  );
  const failed = results.findIndex((result) => result.status === "rejected");
  if (failed !== -1) {
    const error = results[failed].reason;
    const detail = paths[failed] + " · " + error.name + " · " + error.message;
    await cache.put("/__offline_error", new Response(detail));
    throw Error(detail);
  }
  await cache.delete("/__offline_error");
}
self.addEventListener("install", (e) => e.waitUntil(fill()));
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      if (!(await self.clients.matchAll()).length) {
        await Promise.all(
          (await caches.keys())
            .filter((k) => k.startsWith("rr-") && k !== key)
            .map((k) => caches.delete(k)),
        );
      }
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("message", (e) => {
  if (e.data === "update") {
    e.waitUntil(self.skipWaiting());
    return;
  }
  e.waitUntil(
    (async () => {
      try {
        if (e.data.repair) await fill();
        const cache = await caches.open("rr-" + e.data.version);
        const entries = await Promise.all(
          paths.map((path) => cache.match(path)),
        );
        e.ports[0].postMessage(
          e.data.version === version && entries.every(Boolean),
        );
      } catch {
        e.ports[0].postMessage(false);
      }
    })(),
  );
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || e.request.method !== "GET") return;
  const path = url.pathname === "/index.html" ? "/" : url.pathname;
  e.respondWith(
    (async () => {
      const cache = await caches.open(key);
      const cached = await cache.match(path);
      const range = e.request.headers.get("range");
      if (cached && /\.(mp3|wav)$/.test(path) && range) {
        const match = /^bytes=(\d+)-(\d*)$/.exec(range);
        if (match) {
          const data = await cached.arrayBuffer(),
            size = data.byteLength;
          const start = Number(match[1]),
            end = match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
          if (start > end)
            return new Response(null, {
              status: 416,
              headers: { "Content-Range": "bytes */" + size },
            });
          return new Response(data.slice(start, end + 1), {
            status: 206,
            headers: {
              "Content-Type": cached.headers.get("content-type"),
              "Content-Length": String(end - start + 1),
              "Accept-Ranges": "bytes",
              "Content-Range": "bytes " + start + "-" + end + "/" + size,
            },
          });
        }
      }
      return (
        cached ||
        (path.startsWith("/assets/") && (await caches.match(path))) ||
        fetch(e.request)
      );
    })(),
  );
});
