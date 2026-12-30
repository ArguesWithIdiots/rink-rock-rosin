import { Resvg } from "@resvg/resvg-js";
import {
  readFileSync as read,
  writeFileSync as write,
  readdirSync,
} from "node:fs";
import { createHash } from "node:crypto";
const hash = (data) => createHash("sha256").update(data).digest("base64");
for (const [name, n] of [
  ["192", 192],
  ["512", 512],
  ["apple", 180],
]) {
  const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${n}" height="${n}"><rect width="100" height="100" fill="#143b3e"/><g fill="none" stroke="#fcf8ef" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M23 20L65 73H82M77 20L35 73H18"/></g><ellipse cx="50" cy="79" rx="10" ry="4" fill="#edb672"/><path d="M50 14L53 24L62 27L53 30L50 40L47 30L38 27L47 24Z" fill="#edb672"/></svg>`;
  write("dist/" + name + ".png", new Resvg(icon).render().asPng());
}
const worker = read("src/offline/worker.js", "utf8");
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && !["_headers", "sw.js"].includes(f.name))
  .map((f) => f.parentPath + "/" + f.name);
const version = hash(worker + files.map((f) => hash(read(f))).join(""));
write(
  "dist/index.html",
  read("dist/index.html", "utf8").replace(
    "<head>",
    `<head><meta name="build" content="${version}">`,
  ),
);
const manifest = Object.fromEntries(
  files.map((f) => [
    f === "dist/index.html" ? "/" : f.slice(4),
    "sha256-" + hash(read(f)),
  ]),
);
write(
  "dist/sw.js",
  `const version=${JSON.stringify(version)},manifest=${JSON.stringify(manifest)};\n` +
    worker,
);
