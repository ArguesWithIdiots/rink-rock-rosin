import { test, expect } from "@playwright/test";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { extname } from "node:path";
const read = (f) => readFileSync("dist/" + f);
const hash = (b) => createHash("sha256").update(b).digest("base64");
const html = read("index.html").toString();
const version = html.match(/name="build" content="([^"]+)"/)[1];
const types = {
  ".wav": "audio/wav",
  ".txt": "text/plain",
  ".mp3": "audio/mpeg",
  ".html": "text/html",
  ".js": "application/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
};
test("incomplete setup, recovery, failed upgrade and opt-in update between activities", async ({
  page: p,
}) => {
  let missing = true,
    build = version;
  const server = createServer((req, res) => {
    const file = req.url === "/" ? "index.html" : req.url.slice(1);
    if (
      !/^[a-zA-Z0-9_./-]+$/.test(file) ||
      file.includes("..") ||
      (missing && file === "512.png") ||
      !types[extname(file)]
    )
      return res.writeHead(404).end();
    const body = html.replace(version, build);
    const worker = read("sw.js")
      .toString()
      .replace(version, build)
      .replace(hash(html), hash(body));
    res.writeHead(200, {
      "Content-Type": types[extname(file)],
      "Cache-Control": "no-cache",
      "Content-Security-Policy":
        "default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    });
    res.end(
      file === "sw.js" ? worker : file === "index.html" ? body : read(file),
    );
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const update = () =>
    p.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      await reg.update();
    });
  const click = async (a) => {
    await p
      .locator('[data-action="' + a + '"]')
      .last()
      .click();
    await expect(p.locator("#view")).not.toHaveAttribute("inert", "");
  };
  try {
    await p.goto("http://127.0.0.1:" + server.address().port);
    await expect(p.locator("#offline")).toContainText("incomplete");
    missing = false;
    await click("retryOffline");
    await expect(p.locator("#offline")).toContainText("Ready offline");
    await click("bach");
    await click("show");
    await click("home");
    await click("settings");
    await click("large");
    await click("return");
    await click("clay");
    await click("part1");
    missing = true;
    build = "failed";
    await update();
    await expect
      .poll(() =>
        p.evaluate(
          async () => !(await navigator.serviceWorker.ready).installing,
        ),
      )
      .toBe(true);
    await expect(p.locator("meta[name=build]")).toHaveAttribute(
      "content",
      version,
    );
    await p.context().setOffline(true);
    await p.reload();
    await expect(p.locator("#offline")).toContainText("Ready offline");
    await click("clay");
    await p.context().setOffline(false);
    missing = false;
    build = "next";
    await update();
    await expect
      .poll(() =>
        p.evaluate(async () => !!(await navigator.serviceWorker.ready).waiting),
      )
      .toBe(true);
    await expect(p.locator("h1")).toHaveText("Body finish");
    await click("pause");
    await click("home");
    await click("update");
    await expect(p.locator("meta[name=build]")).toHaveAttribute(
      "content",
      "next",
    );
    await expect(p.locator("body")).toHaveClass(/large/);
    await click("clay");
    await expect(p.locator("[data-action=part1]")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await click("home");
    await click("collection");
    await expect(p.locator("article")).toHaveCount(1);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
