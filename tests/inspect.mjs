import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({
  viewport: { width: 360, height: 736 },
  hasTouch: true,
  isMobile: true,
});
p.on("pageerror", console.log);
p.on("console", (m) => console.log(m.text()));
await p.goto("http://127.0.0.1:4173");
await p.waitForTimeout(700);
for (const action of [
  "start",
  "power",
  "home",
  "words",
  "home",
  "bach",
  "home",
  "clay",
  "press",
  "home",
  "settings",
]) {
  if (action !== "start")
    await p
      .locator('[data-action="' + action + '"]')
      .last()
      .tap({ timeout: 2500 });
  await p.waitForTimeout(230);
  await p.screenshot({ path: "/tmp/small" + action + ".png", fullPage: true });
}
await b.close();
