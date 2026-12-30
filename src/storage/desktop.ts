import type { State } from "../game/game.ts";
import { pack, unpack, type Backup } from "./backup.ts";
import { stored, updateLink, type Link } from "./index.ts";

export const secure =
  window.isSecureContext &&
  (location.protocol === "https:" ||
    ["localhost", "127.0.0.1"].includes(location.hostname));
async function request(code: string, save?: { tag: string; text: string }) {
  if (!secure) throw Error("Desktop backups need a secure connection.");
  const headers = new Headers({ Authorization: "Bearer " + code });
  if (save) {
    headers.set("If-Match", save.tag);
    headers.set("Content-Type", "application/json");
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch("/api/backup", {
      method: save ? "PUT" : "GET",
      headers,
      body: save?.text,
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      signal: controller.signal,
    });
    if (res.status === 401)
      throw Error("Check the recovery code and try again.");
    if (res.status === 412)
      throw Error("A newer desktop copy exists. Review it before continuing.");
    if (res.status === 422 || res.status === 413)
      throw Error("Desktop rejected this save. Keep a backup file instead.");
    const tag = res.headers.get("ETag");
    if (
      !res.ok ||
      !tag ||
      !/^"\d+"$/.test(tag) ||
      !res.headers.get("content-type")?.startsWith("application/json")
    )
      throw new TypeError();
    return { tag, text: await res.text() };
  } catch (error) {
    if (error instanceof TypeError || controller.signal.aborted)
      throw Error("Desktop unavailable. Local play still works.");
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
export async function lookup(input: string) {
  const code = input.toLowerCase().replace(/[\s-]/g, "");
  if (!/^[a-f0-9]{32}$/.test(code))
    throw Error("Enter the full recovery code from the desktop.");
  const { tag, text } = await request(code);
  let backup: Backup | undefined;
  if (tag !== '"0"') {
    try {
      backup = unpack(text);
    } catch {
      throw Error("The desktop copy is damaged or needs another app version.");
    }
  }
  return {
    backup,
    link: { code, tag, time: backup?.saved ?? 0, revision: -1 },
  };
}
export async function backUpNow(before: Link, game: State) {
  const current = await stored<Link>("link");
  if (
    current?.code !== before.code ||
    current.tag !== before.tag ||
    (await stored<State>("root"))?.revision !== game.revision
  )
    throw Error(
      "This save changed in another window. Reopen the app before backing up.",
    );
  const { tag } = await request(before.code, {
    tag: before.tag,
    text: pack(game),
  });
  await updateLink(before, {
    ...before,
    tag,
    revision: game.revision,
    time: Date.now(),
  });
}
