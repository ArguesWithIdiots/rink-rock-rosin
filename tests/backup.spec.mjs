import { test, expect } from "@playwright/test";
import { mkdtempSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { preview } from "vite";
import { createProfile, receiver } from "../deploy/desktop.mjs";
const tap = async (p, ...actions) => {
  for (const a of actions) {
    await p
      .locator('[data-action="' + a + '"],[data-backup="' + a + '"]')
      .last()
      .tap();
    await expect(p.locator("#view")).not.toHaveAttribute("inert", "");
    await expect(p.locator("dialog[aria-busy]")).toHaveCount(0);
  }
};
const file = (p, body) =>
  p.locator("input[type=file]").setInputFiles({
    name: "save.json",
    mimeType: "application/json",
    buffer: Buffer.from(body),
  });
test("offline file backup validates, cancels, restores and undoes without a desktop", async ({
  page: p,
  context,
}, info) => {
  await p.goto("/");
  await expect(p.locator("#offline")).toContainText("Ready offline");
  await context.setOffline(true);
  await tap(p, "power", "practice", "right", "home", "settings", "backup");
  const downloaded = p.waitForEvent("download");
  await tap(p, "export");
  const text = readFileSync(await (await downloaded).path(), "utf8");
  expect(JSON.parse(text).game.total).toBe(1);
  await tap(
    p,
    "close",
    "return",
    "workshop",
    "place",
    "saveRelief",
    "home",
    "settings",
    "backup",
  );
  await file(p, "{");
  await expect(p.locator("dialog")).toContainText("Invalid or unsupported");
  await file(p, text);
  await expect(p.locator("dialog")).toContainText("1 lifetime point");
  await tap(p, "cancel");
  await expect(p.locator("#daily")).toContainText("Total 2");
  await file(p, text);
  await p.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      IDBObjectStore.prototype.put = put;
      this.transaction.abort();
    };
  });
  await tap(p, "replace");
  await expect(p.locator("dialog")).toContainText("Couldn’t restore");
  await expect(p.locator("#daily")).toContainText("Total 2");
  await tap(p, "replace");
  await expect(p.locator("#daily")).toContainText("Total 1");
  await tap(p, "settings", "backup", "previous", "replace");
  await p.reload();
  await expect(p.locator("#daily")).toContainText("Total 2");
});
test("desktop uploads only on request across offline play, reload, restore and reconnect", async ({
  browser,
}, info) => {
  const root = mkdtempSync(join(tmpdir(), "rr-test-"));
  const code = readFileSync(createProfile(root, "test"), "utf8").trim();
  const server = await preview({
    configFile: false,
    preview: { host: "127.0.0.1", port: 0, cors: false },
    plugins: [
      {
        name: "test-desktop",
        configurePreviewServer({ middlewares }) {
          middlewares.use(receiver(root));
        },
      },
    ],
  });
  const url = "http://127.0.0.1:" + server.httpServer.address().port;
  const options = {
    isMobile: true,
    hasTouch: true,
    viewport: { width: 360, height: 740 },
  };
  const p = await browser.newPage(options),
    other = await browser.newPage(options);
  try {
    let writes = 0;
    for (const client of [p, other])
      client.on("request", (r) => {
        if (r.method() === "PUT" && r.url().endsWith("/api/backup")) writes++;
      });
    await p.goto(url);
    await tap(p, "power", "practice", "right", "home", "settings", "backup");
    await p.screenshot({ path: info.outputPath("backup.png") });
    await p.locator("#recoveryCode").fill("a".repeat(32));
    await tap(p, "connect");
    await expect(p.locator("dialog")).toContainText("Check the recovery code");
    await p.locator("#recoveryCode").fill(code);
    await tap(p, "connect", "enable");
    await expect(p.locator("dialog")).toContainText("No desktop backup yet");
    expect(writes).toBe(0);
    await tap(p, "sync");
    expect(writes).toBe(1);
    await expect(p.locator("dialog")).toContainText("Last backup");
    await tap(p, "close");
    await p.context().setOffline(true);
    await tap(p, "return", "workshop", "place", "saveRelief", "home");
    await tap(p, "settings", "backup", "sync");
    await expect(p.locator("dialog")).toContainText("Desktop unavailable");
    await tap(p, "close");
    const attempts = writes;
    await p.context().setOffline(false);
    await p.evaluate(() => window.dispatchEvent(new Event("online")));
    const api = url + "/api/backup",
      headers = { Authorization: "Bearer " + code.replaceAll("-", "") };
    expect((await p.request.get(api)).status()).toBe(401);
    await p.reload();
    await expect(p.locator("#daily")).toContainText("Total 2");
    await p.clock.install();
    await p.evaluate(() =>
      document.dispatchEvent(new Event("visibilitychange")),
    );
    await p.clock.fastForward(65000);
    await tap(p, "settings", "backup");
    expect(writes).toBe(attempts);
    expect(
      (await (await p.request.get(api, { headers })).json()).game.total,
    ).toBe(1);
    await tap(p, "sync", "close", "return");
    expect(writes).toBe(attempts + 1);
    await expect
      .poll(
        async () =>
          (await (await p.request.get(api, { headers })).json()).game.total,
      )
      .toBe(2);
    await other.goto(url);
    await tap(other, "dark", "settings", "backup");
    await other.locator("#recoveryCode").fill(code);
    await tap(other, "connect");
    await expect(other.locator("dialog")).toContainText("2 lifetime points");
    await other.screenshot({ path: info.outputPath("review.png") });
    await tap(other, "merge");
    await expect(other.locator("#daily")).toContainText("Total 2");
    await expect(other.locator("body")).toHaveClass(/dark/);
    await tap(other, "settings", "backup");
    expect(writes).toBe(attempts + 1);
    await tap(other, "sync");
    await expect(other.locator("dialog")).toContainText("Last backup");
    await tap(p, "settings", "backup", "sync");
    await expect(p.locator("dialog")).toContainText("newer desktop copy");
    await tap(p, "disconnect");
    await expect(p.locator("dialog")).toContainText("Disconnected");
  } finally {
    await p.close();
    await other.close();
    await server.close();
  }
});
