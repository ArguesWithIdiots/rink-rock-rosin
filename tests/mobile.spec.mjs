import { test, expect, chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const el = (p, a) => p.locator('[data-action="' + a + '"]').last();
async function taps(p, ...actions) {
  for (const a of actions) {
    await el(p, a).tap();
    await expect(p.locator("#view")).not.toHaveAttribute("inert", "");
  }
}
const ready = (p) =>
  expect(p.locator("#offline")).toContainText("Ready offline");
test("independent drafts, hints, all four plays and three cards, marks and settings", async ({
  page: p,
}) => {
  await p.goto("/");
  await ready(p);
  await taps(
    p,
    "power",
    "practice",
    "lanes",
    "home",
    "bach",
    "answer1",
    "home",
    "clay",
    "part1",
    "press",
    "step",
    "part1",
    "smooth",
    "undo",
    "pause",
    "settings",
    "large",
    "still",
    "return",
    "home",
  );
  await p.reload();
  await taps(p, "clay");
  await expect(p.locator("h1")).toHaveText("Border inlay");
  await expect(p.locator(".mat svg")).toHaveAttribute(
    "aria-label",
    /Deep amber, Double line, Alongside, 1 impression/,
  );
  await taps(
    p,
    "step",
    "part1",
    "step",
    "copy",
    "press",
    "step",
    "step",
    "step",
    "home",
    "power",
    "practice",
  );
  await expect(el(p, "lanes")).toHaveText("Hide lanes");
  await taps(p, "left", "replay", "right");
  await expect(p.locator("animateMotion")).toHaveCount(0);
  await taps(
    p,
    "another",
    "show",
    "another",
    "left",
    "another",
    "right",
    "home",
    "bach",
    "keep",
    "nextCard",
  );
  await expect(p.locator("body")).not.toContainText("1004");
  await taps(p, "show", "nextCard", "answer0", "home", "collection");
  await expect(p.locator("figure")).toHaveCount(4);
  await expect(p.locator("article")).toHaveCount(3);
  await expect(p.locator(".mat")).toHaveCount(2);
  await expect(p.locator(".mat svg").last()).toHaveAttribute(
    "aria-label",
    /1 impression/,
  );
});
test("phone sizes, 200 percent text and accessibility", async ({
  page: p,
}, info) => {
  await p.goto("/");
  await ready(p);
  for (const a of [
    "home",
    "bands",
    "electric",
    "custom",
    "classEar",
    "rockGeneral",
    "rockShop",
    "power",
    "words",
    "composers",
    "bach",
    "clay",
    "settings",
    "collection",
    "hockeyMenu",
    "concert",
    "logic",
    "workshop",
  ]) {
    if (a !== "home") await taps(p, a);
    const { violations } = await new AxeBuilder({ page: p }).analyze();
    expect
      .soft(violations.map((v) => [v.id, v.nodes.map((n) => n.target)]))
      .toEqual([]);
    for (const [width, height] of [
      [320, 568],
      [375, 667],
      [390, 844],
      [430, 932],
      [844, 390],
    ]) {
      await p.setViewportSize({ width, height });
      for (const scale of [1, 2]) {
        await p.evaluate(
          (n) => (document.documentElement.style.fontSize = n * 112.5 + "%"),
          scale,
        );
        expect
          .soft(
            await p.evaluate(() => document.documentElement.scrollWidth),
            a + width + scale,
          )
          .toBeLessThanOrEqual(width);
        if (width === 320 || width === 390)
          await p.screenshot({
            path: info.outputPath(a + width + "-" + scale + ".png"),
            fullPage: true,
          });
      }
    }
    await p.evaluate(() => (document.documentElement.style.fontSize = ""));
    await p.setViewportSize({ width: 390, height: 844 });
    if (a !== "home")
      await taps(
        p,
        a === "settings" ? "return" : a === "rockShop" ? "backTracks" : "home",
      );
  }
});
test("cold offline launch from a persistent profile", async ({
  baseURL,
}, info) => {
  const dir = info.outputPath("profile");
  let c = await chromium.launchPersistentContext(dir);
  let p = c.pages()[0];
  await p.goto(baseURL);
  await ready(p);
  await c.close();
  c = await chromium.launchPersistentContext(dir, {
    offline: true,
    hasTouch: true,
  });
  try {
    p = c.pages()[0];
    await p.goto(baseURL);
    await ready(p);
    await taps(
      p,
      "power",
      "practice",
      "right",
      "home",
      "bach",
      "show",
      "home",
      "clay",
      "press",
      "step",
      "step",
      "step",
      "home",
      "collection",
    );
    for (const selector of ["figure", "article", ".mat"])
      await expect(p.locator(selector)).toHaveCount(1);
  } finally {
    await c.close();
  }
});
test("unavailable storage allows temporary play", async ({ page: p }) => {
  await p.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", { value: undefined }),
  );
  await p.goto("/");
  await taps(p, "power", "practice", "show");
  await expect(p.locator("#notice")).toContainText("won’t be saved");
});
test("failed completion can retry, with no premature success", async ({
  page: p,
}) => {
  await p.goto("/");
  await taps(p, "power", "practice");
  await p.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function () {
      IDBObjectStore.prototype.put = put;
      this.transaction.abort();
    };
  });
  await el(p, "right").tap();
  await expect(p.locator("#notice")).toContainText("Couldn’t save");
  await expect(p.locator("h1")).toHaveText("Who’s open?");
  await taps(p, "retry", "home", "collection");
  await expect(p.locator("figure")).toHaveCount(1);
});
test("keyboard controls and reduced motion", async ({ page: p }) => {
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto("/");
  await ready(p);
  for (const a of [
    "power",
    "practice",
    "right",
    "home",
    "bach",
    "show",
    "home",
    "clay",
    "press",
    "step",
    "step",
    "step",
  ]) {
    await el(p, a).press("Enter");
    await expect(p.locator("#view")).not.toHaveAttribute("inert", "");
    await expect(p.locator("animateMotion")).toHaveCount(0);
  }
  await expect(p.locator("h1")).toHaveText("Your keepsake");
});
test("tap targets, double activation and stale windows", async ({
  page: p,
  context,
}) => {
  const origins = new Set();
  context.on("request", (req) => origins.add(new URL(req.url()).origin));
  await p.goto("/");
  await ready(p);
  const second = await context.newPage();
  await second.goto("/");
  await ready(second);
  await taps(p, "power", "practice");
  await p.locator(".target").first().tap();
  await expect(el(p, "replay")).toHaveText("Try again");
  await taps(p, "replay");
  await p
    .locator(".target")
    .last()
    .evaluate((b) => {
      b.click();
      b.click();
    });
  await taps(p, "home", "collection");
  await expect(p.locator("figure")).toHaveCount(1);
  await el(second, "clay").tap();
  await expect(second.locator("#notice")).toContainText("Couldn’t save");
  await taps(second, "temporary", "press");
  await expect(second.locator(".mat svg")).toHaveAttribute(
    "aria-label",
    /1 impression/,
  );
  await second.reload();
  await taps(second, "collection");
  await expect(second.locator("figure")).toHaveCount(1);
  expect([...origins]).toEqual([new URL(p.url()).origin]);
});
test("a future schema is left untouched", async ({ page: p }) => {
  await p.goto("/");
  await taps(p, "power", "practice");
  await p.evaluate(
    () =>
      new Promise((resolve) => {
        const r = indexedDB.open("rink-rosin");
        r.onsuccess = () => {
          const tx = r.result.transaction("game", "readwrite");
          tx.objectStore("game").put(
            { schemaVersion: 9, revision: 42 },
            "root",
          );
          tx.oncomplete = () => resolve(true);
        };
      }),
  );
  await p.reload();
  await taps(p, "bach", "show");
  await expect(p.locator("#notice")).toContainText("unsupported");
  await p.reload();
  await expect(p.locator("#notice")).toContainText("unsupported");
});
test("advanced plays, lineup, concert and hockey notes", async ({
  page: p,
}, info) => {
  await p.goto("/");
  await ready(p);
  await taps(p, "power", "practice", "choose", "play4", "right");
  await expect(p.locator(".message")).toContainText("shot is blocked");
  await taps(
    p,
    "show",
    "choose",
    "play8",
    "middle",
    "home",
    "logic",
    "player2",
    "player1",
    "hint",
  );
  await p.reload();
  await taps(p, "logic");
  await expect(el(p, "remove0")).toContainText("Bell");
  await taps(
    p,
    "solve",
    "newLogic",
    "size6",
    "home",
    "hockeyMenu",
    "continue",
    "pick1",
    "advance",
    "browse",
    "home",
    "concert",
    "topics",
    "openconcert12",
    "pick0",
    "home",
    "collection",
  );
  await expect(el(p, "openconcert12")).toBeVisible();
  await expect(el(p, "opentrivia1")).toBeVisible();
});
test("offline music, freehand gestures, kneading, undo and saved relief", async ({
  page: p,
  context,
}, info) => {
  await p.goto("/");
  await ready(p);
  await context.setOffline(true);
  await taps(p, "listen");
  await expect(el(p, "listen")).toContainText("Pause music");
  await taps(p, "workshop", "tool5");
  const canvas = p.locator("canvas");
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  await p.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.28);
  await p.mouse.down();
  await p.mouse.move(box.x + box.width * 0.62, box.y + box.height * 0.16, {
    steps: 10,
  });
  await p.mouse.up();
  await expect(el(p, "unmake")).toBeEnabled();
  await taps(
    p,
    "tool6",
    "place",
    "place",
    "unmake",
    "remake",
    "color2",
    "spinRight",
    "tilt",
  );
  await expect(el(p, "tilt")).toHaveText("Low view");
  await p.screenshot({ path: info.outputPath("sculpt.png"), fullPage: true });
  const pixels = () => canvas.evaluate((c) => c.toDataURL());
  const before = await pixels();
  await taps(p, "saveRelief", "home", "collection");
  expect(await pixels()).toEqual(before);
  await taps(p, "listen");
  await expect(el(p, "listen")).toContainText("Play music");
});

test("power play shifts, resumes, accepts a shot and changes difficulty", async ({
  page: p,
}) => {
  await p.goto("/");
  await ready(p);
  await taps(p, "power", "passTo3", "home");
  await p.reload();
  await taps(p, "power");
  await expect(p.locator(".route")).toContainText("3");
  await taps(p, "undoPass", "assist");
  await expect(p.locator(".playMsg")).toContainText("3");
  await taps(p, "passTo3", "passTo2", "shoot");
  await expect(p.locator("h1")).toHaveText("Goal!");
  await taps(p, "setups", "setup24");
  await expect(p.locator(".over")).toContainText("4 passes");
});
test("Bach, hockey, and concert answers distinguish misses, success, and a neutral reveal", async ({
  page: p,
}, info) => {
  await p.goto("/");
  await ready(p);
  await expect(p.locator("section.shelf.bach [data-action=clay]")).toHaveText(
    "Violin relief",
  );
  await taps(p, "bach", "answer1");
  await expect(p.locator(".wrongAnswer")).toContainText("Gigue");
  await expect(p.locator(".solution")).toContainText("Preludio");
  await p.screenshot({ path: info.outputPath("wrong.png"), fullPage: true });
  await p.reload();
  await taps(p, "bach");
  await expect(p.locator(".wrongAnswer")).toHaveCount(1);
  await taps(p, "nextCard", "answer1");
  await expect(p.locator(".rightAnswer")).toHaveCount(1);
  await taps(p, "home");
  for (const section of ["trivia", "concert"]) {
    await taps(
      p,
      ...(section === "trivia" ? ["hockeyMenu", "continue"] : [section]),
      "pick2",
    );
    await expect(p.locator(".wrongAnswer")).toContainText("Incorrect");
    await expect(p.locator(".solution")).toContainText("Correct answer");
    await taps(p, "advance", "pick1");
    await expect(p.locator(".rightAnswer")).toContainText("Correct");
    await taps(p, "advance", "pick0");
    await expect(p.locator(".verdict")).toHaveCount(0);
    await taps(p, "home");
  }
});
test("word circle supports offline swipes, taps, hints, switching, and completion", async ({
  page: p,
  context,
}, info) => {
  await p.goto("/");
  await ready(p);
  await context.setOffline(true);
  await taps(p, "words");
  await taps(p, "letter4", "letter5", "letter0", "submit");
  await expect(p.locator(".themeTip")).toContainText("1 bonus");
  await taps(p, "letter4", "letter5", "letter0", "submit");
  await expect(p.locator("output")).toContainText("already");
  await taps(p, "letter3", "letter0", "letter2", "submit");
  await expect(p.locator(".wheel")).toHaveClass(/invalid/);
  await expect(p.locator("#daily")).toContainText("0 / 5");
  const wheel = p.locator(".wheel");
  await wheel.scrollIntoViewIfNeeded();
  for (const [i, ch] of [..."SKATE"].entries()) {
    const box = await wheel
      .getByRole("button", { name: new RegExp("^" + ch + ",") })
      .boundingBox();
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
      steps: i ? 10 : 1,
    });
    if (!i) await p.mouse.down();
  }
  await p.mouse.up();
  await expect(p.locator(".found")).toHaveText("SKATE");
  await taps(
    p,
    "wordHint",
    "shuffle",
    "library",
    "grid44",
    "home",
    "library",
    "grid0",
  );
  await expect(p.locator(".found")).toHaveText("SKATE");
  await taps(p, "skipWord");
  for (const word of [
    "STEAK",
    "STAKE",
    "TAKE",
    "TASK",
    "STAR",
    "RATE",
    "SEAT",
    "TEA",
    "SKATER",
  ]) {
    for (const ch of word) {
      await p
        .locator('.letter[aria-pressed=false][aria-label^="' + ch + ',"]')
        .first()
        .tap();
      await expect(p.locator("#view")).not.toHaveAttribute("inert", "");
    }
    await expect(p.locator("output")).toHaveText(word);
    await taps(p, "submit");
  }
  await expect(p.locator("output")).toHaveText("Grid complete!");
  await expect(p.locator("#daily")).toContainText("1 / 5");
  await p.screenshot({ path: info.outputPath("complete.png"), fullPage: true });
  await taps(p, "nextGrid");
  await expect(p.locator(".over")).toContainText("2 of 120");
});
test("composer paths retain independent places offline and lead back to Bach", async ({
  page: p,
  context,
}, info) => {
  await p.goto("/");
  await ready(p);
  await context.setOffline(true);
  await taps(p, "composers", "era2");
  await p.screenshot({ path: info.outputPath("baroque.png"), fullPage: true });
  await taps(p, "artist5", "studyPick2");
  await expect(p.locator(".wrongAnswer")).toContainText("Musical Offering");
  await taps(
    p,
    "studyNext",
    "studyPick1",
    "composers",
    "artist4",
    "studyBrowse",
    "studyNext",
    "home",
  );
  await p.reload();
  await taps(p, "composers", "artist5");
  await expect(p.locator(".rightAnswer")).toContainText("pressed to leave");
  await taps(p, "bach", "violinIndex", "violinCard6", "answer2");
  await expect(p.locator(".rightAnswer")).toContainText("A Double");
});

test("daily rewards persist across activities, respect mute and play the bell", async ({
  page: p,
}) => {
  await p.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    window.bells = 0;
    window.slaps = 0;
    HTMLMediaElement.prototype.play = function () {
      if (this.src.endsWith("/slap.wav"))
        this.addEventListener("playing", () => window.slaps++, { once: true });
      if (this.src.endsWith("/bell.wav"))
        this.addEventListener("playing", () => window.bells++, { once: true });
      return play.call(this);
    };
  });
  await p.goto("/");
  await ready(p);
  await taps(p, "hockeyMenu");
  await expect(p.locator(".decade")).toHaveCount(9);
  await expect(p.locator("button.decade")).toHaveCount(9);
  await taps(p, "opentrivia30", "pick1");
  await expect.poll(() => p.evaluate(() => window.slaps)).toBe(1);
  await expect(p.locator("#daily")).toContainText("1 / 4 correct");
  await taps(p, "home", "concert", "pick1");
  await expect.poll(() => p.evaluate(() => window.bells)).toBe(1);
  await taps(
    p,
    "home",
    "settings",
    "quiet",
    "return",
    "concert",
    "advance",
    "pick1",
    "advance",
    "pick1",
  );
  await expect(p.locator("#daily")).toContainText("1 / 5");
  await taps(p, "home", "workshop", "place", "saveRelief");
  expect(await p.evaluate(() => window.bells)).toBe(1);
  await p.reload();
  await expect(p.locator("#daily")).toContainText("2 / 5");
  await taps(p, "tracks", "myMusic");
  await expect(el(p, "track1")).toBeDisabled();
  await expect(el(p, "track2")).toContainText("48 points to go");
});
test("dark mode persists and can be switched off from Settings", async ({
  page: p,
}, info) => {
  await p.goto("/");
  await ready(p);
  await taps(p, "dark");
  await p.reload();
  await expect(el(p, "dark")).toHaveAttribute("aria-pressed", "true");
  for (const a of ["home", "words", "concert", "workshop", "settings"]) {
    if (a !== "home") await taps(p, a);
    await p.screenshot({
      path: info.outputPath("dark-" + a + ".png"),
      fullPage: true,
    });
    const { violations } = await new AxeBuilder({ page: p }).analyze();
    expect
      .soft(violations.map((v) => [v.id, v.nodes.map((n) => n.target)]))
      .toEqual([]);
    if (a !== "settings" && a !== "home") await taps(p, "home");
  }
  await taps(p, "dark", "return");
  await expect(el(p, "dark")).toHaveAttribute("aria-pressed", "false");
});

test("music unlocks at 25 and 50 points and plays offline", async ({
  page: p,
  context,
}) => {
  await p.goto("/");
  await ready(p);
  await taps(p, "workshop", "place", "home");
  await p.reload();
  await ready(p);
  await context.setOffline(true);
  for (const total of [24, 49]) {
    await p.evaluate(async (n) => {
      const db = await new Promise((resolve) => {
        const req = indexedDB.open("rink-rosin");
        req.onsuccess = () => resolve(req.result);
      });
      await new Promise((resolve) => {
        const tx = db.transaction("game", "readwrite"),
          store = tx.objectStore("game"),
          req = store.get("root");
        req.onsuccess = () => store.put({ ...req.result, total: n }, "root");
        tx.oncomplete = resolve;
      });
      db.close();
    }, total);
    await p.reload();
    await taps(p, "tracks", "myMusic");
    const id = total === 24 ? "track1" : "track2";
    await expect(el(p, id)).toBeDisabled();
    await taps(p, "backTracks", "workshop");
    if (total === 49) await taps(p, "place");
    await taps(p, "saveRelief", "tracks", "myMusic", id);
    await expect(el(p, "listen")).toContainText("Pause music");
    await expect(el(p, id)).toHaveAttribute("aria-pressed", "true");
    await taps(p, "listen", "backTracks", "home");
  }
});

test("shop previews and purchases work offline and music follows the player", async ({
  page: p,
  context,
}, info) => {
  await p.goto("/");
  await ready(p);
  await context.setOffline(true);
  await taps(p, "shopHome");
  await expect(el(p, "offer0")).toBeDisabled();
  await p.screenshot({ path: info.outputPath("shop.png"), fullPage: true });
  for (let i = 0; i < 6; i++) {
    await taps(p, "sample" + i);
    await expect(el(p, "sample" + i)).toHaveText("Stop");
    await taps(p, "sample" + i);
  }
  await taps(p, "backTracks", "workshop");
  for (let n = 0; n < 5; n++)
    await taps(p, "place", "saveRelief", "home", "workshop");
  await taps(p, "home", "words", "tracks");
  await expect(p.locator(".wallet")).toContainText("5 points available");
  await taps(
    p,
    "offer0",
    "returnShop",
    "offer0",
    "purchase",
    "track3",
    "backTracks",
  );
  await expect(p.locator("h1")).toHaveText("Word circle");
  await expect(el(p, "listen")).toContainText("Pause music");
  await expect(p.locator("#daily")).toContainText("5 / 5");
  await p.reload();
  await taps(p, "tracks");
  await expect(p.locator(".wallet")).toContainText("0 points available");
  await expect(el(p, "offer1")).toBeDisabled();
  await expect(el(p, "track3")).toHaveAttribute("aria-pressed", "true");
  await taps(p, "track3");
  await expect(el(p, "listen")).toContainText("Pause music");
  for (const screen of ["tracks", "myMusic"]) {
    if (screen === "myMusic") await taps(p, screen);
    const { violations } = await new AxeBuilder({ page: p }).analyze();
    expect
      .soft(violations.map((v) => [v.id, v.nodes.map((n) => n.target)]))
      .toEqual([]);
  }
});
test("shootout separates unmet clues and misplaced shooters", async ({
  page: p,
}, info) => {
  await p.goto("/");
  await ready(p);
  await taps(
    p,
    "logic",
    "newLogic",
    "player1",
    "player3",
    "player2",
    "player0",
    "player4",
    "verify",
  );
  await expect(p.locator(".coach h2")).toHaveText("4 of 5 clues met · 1 unmet");
  await expect(p.locator(".miss")).toContainText("Kelly shoots before Roy");
  await expect(p.locator("#view")).toContainText("4 shooters out of position");
  await p.screenshot({ path: info.outputPath("shootout.png"), fullPage: true });
});
test("rock, designs and ear training work offline", async ({
  page: p,
  context,
}, info) => {
  await p.goto("/");
  await ready(p);
  await context.setOffline(true);
  await p.screenshot({ path: info.outputPath("menu.png"), fullPage: true });
  await taps(p, "bands", "band0", "rockPick2");
  await expect(p.locator(".wrongAnswer")).toBeVisible();
  await taps(
    p,
    "rockNext",
    "rockPick1",
    "home",
    "rockGeneral",
    "rockPick1",
    "home",
    "electric",
    "rockPick1",
    "custom",
    "spec0-1",
    "spec2-1",
    "spec3-1",
  );
  await p.screenshot({ path: info.outputPath("studio.png"), fullPage: true });
  await taps(
    p,
    "keepGuitar",
    "collection",
    "copyGuitar0",
    "home",
    "rockShop",
    "sample6",
  );
  await expect(el(p, "sample6")).toHaveText("Stop");
  await taps(p, "backTracks", "classEar", "hear");
  await expect(p.locator("#earInfo")).toHaveText("Ready to replay");
  await taps(
    p,
    "guess1",
    "earNext",
    "home",
    "rockEar",
    "earLevel3",
    "refKey1",
    "hear",
  );
  await expect(p.locator("#earInfo")).toHaveText("Ready to replay");
  await taps(p, "guess0", "guess2");
  await p.screenshot({ path: info.outputPath("ear.png"), fullPage: true });
  await taps(p, "guess1");
  await expect(p.locator(".verdict")).toBeVisible();
});

test("rock trivia jumps directly to 1979 and remembers progress", async ({
  page: p,
}) => {
  await p.goto("/");
  await ready(p);
  await taps(p, "rockGeneral");
  await p.locator(".years summary").tap();
  await p.getByRole("button", { name: "1979" }).tap();
  await expect(p.locator("h2")).toContainText("1979");
  await taps(p, "rockPick1", "rockNext", "home", "bands", "band8");
  await expect(p.locator("h1")).toHaveText("Queen");
  await taps(p, "home", "rockGeneral");
  await expect(p.locator("h2")).toContainText("Damn the Torpedoes");
});

test("one tap opens the first unseen hockey question and completed categories replay", async ({
  page: p,
}, info) => {
  await p.goto("/");
  await ready(p);
  await taps(p, "dark", "hockeyMenu");
  const original = p.getByRole("button", { name: /Original Six/ });
  await expect(original).toContainText("0/10");
  await p.screenshot({
    path: info.outputPath("categories.png"),
    fullPage: true,
  });
  await original.tap();
  await expect(p.locator(".over")).toContainText("1 of 10");
  await taps(p, "browse", "topics");
  await expect(original).toContainText("1/10");
  await original.tap();
  await expect(p.locator(".over")).toContainText("2 of 10");
  await expect(el(p, "pick1")).toBeVisible();
  for (let i = 2; i <= 10; i++) {
    await taps(p, "pick0", i === 10 ? "topics" : "advance");
  }
  await expect(original).toContainText("10/10");
  await original.tap();
  await expect(p.locator(".over")).toContainText("1 of 10");
  await expect(el(p, "pick1")).toBeVisible();
});
