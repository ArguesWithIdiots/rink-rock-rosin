// Only expose the backup endpoint. The save files stay outside the site.
import { randomBytes, createHash } from "node:crypto";
import {
  mkdirSync,
  existsSync,
  writeFileSync,
  readFileSync,
  readdirSync,
  renameSync,
  unlinkSync,
} from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { pathToFileURL } from "node:url";
import { unpack, maxBytes } from "../src/storage/backup.ts";
const profile = (root, code) =>
  join(root, createHash("sha256").update(code).digest("hex"));
export function createProfile(root, name) {
  if (!/^[a-zA-Z0-9_-]{1,32}$/.test(name))
    throw Error("Use a short label with letters, numbers or dashes.");
  mkdirSync(root, { recursive: true, mode: 0o700 });
  const code = randomBytes(16).toString("hex");
  const file = join(root, name + ".txt");
  writeFileSync(file, code.match(/.{4}/g).join("-") + "\n", {
    flag: "wx",
    mode: 0o600,
  });
  mkdirSync(profile(root, code), { mode: 0o700 });
  return file;
}
export function receiver(root) {
  return async (req, res, next) => {
    if (req.url !== "/api/backup") return next();
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Type", "application/json");
    const end = (status) => res.writeHead(status).end();
    if (!["GET", "PUT"].includes(req.method)) return end(405);
    const code = /^Bearer ([a-f0-9]{32})$/.exec(
      req.headers.authorization ?? "",
    )?.[1];
    if (!code || !existsSync(profile(root, code))) return end(401);
    const dir = profile(root, code);
    try {
      let body;
      if (req.method === "PUT") {
        if (req.headers["content-type"] !== "application/json") return end(415);
        if (Number(req.headers["content-length"]) > maxBytes) return end(413);
        const chunks = [];
        let size = 0;
        for await (const block of req) {
          size += block.length;
          if (size > maxBytes) return end(413);
          chunks.push(block);
        }
        body = Buffer.concat(chunks);
        try {
          unpack(body.toString("utf8"));
        } catch {
          return end(422);
        }
      }
      // Keep the version check and rename together so two uploads can’t both win.
      const history = readdirSync(dir)
        .filter((f) => /^\d{12}\.json$/.test(f))
        .sort();
      const latest = history.at(-1);
      const version = latest ? Number(latest.slice(0, -5)) : 0;
      const tag = '"' + version + '"';
      if (!body) {
        res.setHeader("ETag", tag);
        if (!latest) return end(204);
        return res.end(readFileSync(join(dir, latest)));
      }
      if (req.headers["if-match"] !== tag) return end(412);
      const file = join(dir, String(version + 1).padStart(12, "0") + ".json");
      const tmp = join(dir, "." + randomBytes(12).toString("hex"));
      writeFileSync(tmp, body, { mode: 0o600, flag: "wx", flush: true });
      renameSync(tmp, file);
      for (const f of history.slice(0, -9)) unlinkSync(join(dir, f));
      res.setHeader("ETag", '"' + (version + 1) + '"');
      return end(204);
    } catch {
      if (!res.headersSent) end(500);
    }
  };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const root = join(homedir(), ".local", "share", "rink-rock-rosin", "backups");
  if (process.argv[2] === "create") {
    console.log(
      "Recovery code saved in",
      createProfile(root, process.argv[3] ?? "player"),
    );
  } else {
    const { preview } = await import("vite");
    const server = await preview({
      configFile: false,
      preview: { host: "127.0.0.1", port: 4180, strictPort: true, cors: false },
      plugins: [
        {
          name: "desktop-backups",
          configurePreviewServer({ middlewares }) {
            middlewares.use(receiver(root));
          },
        },
      ],
    });
    server.printUrls();
  }
}
