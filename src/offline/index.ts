let reg: ServiceWorkerRegistration | undefined;
let applying = false,
  started = false;
const version =
  document.querySelector<HTMLMetaElement>("meta[name=build]")?.content;
let status = !window.isSecureContext
  ? "Local preview · Keep Wi-Fi connected"
  : version
    ? "Preparing offline play"
    : "Development preview";
let detail = "";
async function explain(fallback: string) {
  try {
    const cache = await caches.open("rr-" + version);
    const error = await cache.match("/__offline_error");
    detail = error ? await error.text() : fallback;
  } catch (error) {
    detail = "Browser storage · " + (error as Error).name;
  }
  if (status === "Offline setup incomplete") display();
}
export function display() {
  const el = document.querySelector("#offline");
  if (el)
    el.innerHTML = `<span>${status === "Ready offline" ? "✓ " : ""}${status}</span>${status === "Offline setup incomplete" ? '<button data-action="retryOffline">Retry offline setup</button>' : ""}`;
  if (el && status === "Offline setup incomplete" && detail) {
    const note = document.createElement("small");
    note.textContent = detail;
    el.append(note);
  }
  const update = document.querySelector<HTMLElement>("#update");
  if (update) update.hidden = !reg?.waiting;
}
export function update() {
  if (!reg?.waiting) return;
  applying = true;
  reg.waiting.postMessage("update");
}
async function check(repair = false) {
  const sw = navigator.serviceWorker.controller;
  if (!sw) return;
  const channel = new MessageChannel();
  const ready = await new Promise<boolean>((resolve) => {
    channel.port1.onmessage = (e) => resolve(e.data);
    setTimeout(() => resolve(false), 15000);
    sw.postMessage({ version, repair }, [channel.port2]);
  });
  status = ready ? "Ready offline" : "Offline setup incomplete";
  display();
  if (!ready) void explain("Offline worker did not confirm this version.");
}
export async function setup(retry = false) {
  if (!version || !window.isSecureContext) return;
  const sw = navigator.serviceWorker;
  const fail = (reason = "Offline worker stopped before setup finished.") => {
    if (!sw?.controller) {
      status = "Offline setup incomplete";
      detail = reason;
      if (!reason.startsWith("Worker registration")) void explain(reason);
      display();
    }
  };
  if (!sw) return fail("Browser blocked the offline worker.");
  if (retry) {
    status = "Retrying offline setup…";
    display();
  }
  if (!started) {
    started = true;
    sw.addEventListener("controllerchange", () => {
      if (applying) location.reload();
      else void check();
    });
    window.addEventListener("online", () => void reg?.update().catch(() => {}));
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        void check();
        void reg?.update().catch(() => {});
      }
    });
  }
  try {
    if (retry && reg && !reg.active && !reg.installing) {
      await reg.unregister();
      reg = undefined;
    }
    if (!reg || !reg.active) {
      reg = await sw.register("/sw.js", { updateViaCache: "none" });
      const watch = () => {
        const w = reg?.installing;
        w?.addEventListener("statechange", () => {
          if (w.state === "redundant") fail();
          if (w.state === "installed") setTimeout(display, 50);
        });
      };
      reg.onupdatefound = watch;
      if (retry && !reg.active && !reg.installing) await reg.update();
      watch();
    }
    if (sw.controller) await check(retry);
    else if (reg.active && !reg.installing) {
      if (retry) location.reload();
      else fail();
    } else if (!reg.installing) fail();
    display();
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    fail("Worker registration · " + reason);
    if (!sw.controller) {
      try {
        const response = await fetch("/sw.js", {
          cache: "no-store",
          redirect: "manual",
        });
        const type = response.headers.get("content-type")?.split(";")[0];
        const result =
          response.headers.get("cf-mitigated") === "challenge"
            ? "Cloudflare verification page"
            : response.type === "opaqueredirect"
              ? "Redirect"
              : "HTTP " + response.status + " · " + type;
        if (status === "Offline setup incomplete") {
          detail = reason + " · /sw.js: " + result;
          display();
        }
      } catch {
        if (status === "Offline setup incomplete") {
          detail = reason + " · /sw.js unreachable";
          display();
        }
      }
    }
  }
}
