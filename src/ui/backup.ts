import {
  pack,
  unpack,
  restored,
  maxBytes,
  type Backup,
} from "../storage/backup.ts";
import { stored, write, updateLink, type Link } from "../storage/index.ts";
import { backUpNow, lookup, secure } from "../storage/desktop.ts";
import type { State } from "../game/game.ts";

const button = (id: string, label: string, primary = false) =>
  `<button type="button" data-backup="${id}" class="${primary ? "primary" : ""}">${label}</button>`;
const count = (n: number, label: string) =>
  n + " " + label + (n === 1 ? "" : "s");
const date = (n: number) =>
  new Date(n).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
export async function backups(
  game: State,
  temporary: boolean,
  apply: (save: State) => void,
) {
  const box = document.createElement("dialog");
  box.className = "backupPanel";
  box.setAttribute("aria-labelledby", "backupHeading");
  document.body.append(box);
  let pending = false,
    link: Link | undefined,
    previous: Pick<Backup, "game" | "saved"> | undefined,
    incoming: Backup | undefined,
    pairing: Link | undefined;
  const show = (title: string, html: string) => {
    box.innerHTML = `<div><h2 id="backupHeading" tabindex="-1">${title}</h2>${html}<p role="status"></p>${button("close", "Close")}</div>`;
    box.querySelector<HTMLElement>("h2")!.focus();
    box.scrollTop = 0;
  };
  const say = (msg: string) => {
    box.querySelector('[role="status"]')!.textContent = msg;
  };
  const refresh = async () => {
    if (!temporary) {
      link = await stored<Link>("link");
      previous = await stored<Pick<Backup, "game" | "saved">>("previous");
    }
    incoming = pairing = undefined;
    show(
      "Backup & recovery",
      `<p>Save a copy of your points, music purchases, puzzles, creations and settings. Keep it somewhere other than this device.</p>
 ${button("export", "Save backup file", true)}
 ${
   temporary
     ? "<p>Temporary play. Reopen with storage available to restore progress.</p>"
     : `
 ${button("import", "Restore from file")}<input type="file" hidden accept=".json,application/json" aria-label="Backup file">
 ${previous ? button("previous", "Review pre-restore save") : ""}
 <section><h3>Desktop backup</h3>${
   !secure
     ? "<p>Desktop backup requires a secure connection. You can save a file and copy it to your computer.</p>"
     : link
       ? `
 <p>${link.time ? "Last backup · " + date(link.time) : "No desktop backup yet"}</p><p>Progress stays on this device until you tap Back up now.</p>
 ${button("sync", "Back up now", true)}${button("review", "Review desktop copy")}${button("disconnect", "Disconnect this device")}`
       : `
 <p>Use your private recovery code to connect or restore on a new device. The desktop service must be reachable.</p>
 <label>Recovery code<input type="password" autocomplete="off" spellcheck="false" autocapitalize="none" id="recoveryCode" maxlength="64"></label>
 ${button("connect", "Check recovery code")}`
 }
 </section>`
 }`,
    );
  };
  const preview = (data: Backup, remote?: Link) => {
    incoming = data;
    pairing = remote;
    const g = data.game;
    show(
      "Review backup",
      `<section><h3>${date(data.saved)}</h3><p>${count(g.total, "lifetime point")} · ${count(g.purchases.length, "purchase")}</p><p>${count(Object.keys(g.words.boards).length, "word grid")} started · ${count(g.workshop.saved.length + g.rock.saved.length + Object.keys(g.pieces).length, "creation")}</p></section>
 <p>This device has ${count(game.total, "point")}. Merge keeps both collections and the higher point total, using the backup’s active games. Replace uses only the backup’s progress.</p>
 <label><input type="checkbox" id="usePrefs"> Use backup display and sound settings</label>
 <p>A copy of your current save will stay on this device for undo. ${remote ? "This device will remember your recovery code. Tap Back up now whenever you want to save to the desktop." : "Restoring here disconnects any desktop backup."}</p>
 ${button("merge", "Merge progress", true)}${button("replace", "Replace progress")}${button("cancel", "Cancel")}`,
    );
  };
  async function task(fn: () => Promise<void>) {
    if (pending) return;
    pending = true;
    box.setAttribute("aria-busy", "true");
    box.querySelectorAll("button").forEach((b) => (b.disabled = true));
    try {
      await fn();
    } catch (e) {
      say(e instanceof Error ? e.message : "Couldn’t complete the operation.");
    } finally {
      pending = false;
      box.removeAttribute("aria-busy");
      box.querySelectorAll("button").forEach((b) => (b.disabled = false));
    }
  }
  box.oncancel = (e) => {
    if (pending) e.preventDefault();
  };
  box.onclose = () => {
    box.remove();
  };
  box.onchange = (e) => {
    const input = e.target as HTMLInputElement;
    if (input.type !== "file") return;
    const file = input.files?.[0];
    if (!file) return;
    input.value = "";
    void task(async () => {
      if (file.size > maxBytes)
        throw Error("That file exceeds the 8 MB limit.");
      try {
        preview(unpack(await file.text()));
      } catch {
        say("Invalid or unsupported backup. Your progress is unchanged.");
      }
    });
  };
  box.onclick = (e) => {
    const id = (e.target as Element).closest("button")?.dataset.backup;
    if (!id) return;
    void task(async () => {
      switch (id) {
        case "close":
          box.close();
          break;
        case "export": {
          const text = pack(game);
          const url = URL.createObjectURL(
            new Blob([text], { type: "application/json" }),
          );
          const a = document.createElement("a");
          a.href = url;
          a.download =
            "rink-rock-rosin-" +
            new Date().toISOString().replace(/[:.]/g, "-") +
            ".json";
          document.body.append(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 60000);
          say("Check Downloads or Files. Keep the backup in a safe place.");
          break;
        }
        case "import":
          box.querySelector<HTMLInputElement>('input[type="file"]')!.click();
          break;
        case "previous":
          preview({ ...unpack(pack(previous!.game)), saved: previous!.saved });
          break;
        case "cancel":
          await refresh();
          break;
        case "sync":
          say("Backing up…");
          await backUpNow(link!, game);
          await refresh();
          say("Saved to desktop.");
          break;
        case "disconnect":
          await updateLink(link, undefined);
          await refresh();
          say("Disconnected. Your desktop copy is unchanged.");
          break;
        case "review":
        case "connect": {
          say("Checking the desktop…");
          const result = await lookup(
            link?.code ??
              box.querySelector<HTMLInputElement>("#recoveryCode")!.value,
          );
          if (result.backup) preview(result.backup, result.link);
          else {
            pairing = result.link;
            show(
              "Connect this device?",
              `<p>This desktop profile is empty. This device will remember your code. Only Back up now sends progress and settings to the desktop. Keep your recovery code private. Anyone with it can access this save.</p>${button("enable", "Connect this device", true)}${button("cancel", "Cancel")}`,
            );
          }
          break;
        }
        case "enable":
          await updateLink(link, pairing);
          await refresh();
          break;
        case "merge":
        case "replace": {
          const prefs =
            box.querySelector<HTMLInputElement>("#usePrefs")!.checked;
          const next = restored(game, incoming!.game, id === "merge", prefs);
          try {
            await write(next, game.revision, { link: pairing });
          } catch {
            throw Error(
              "Couldn’t restore. Check storage or reopen if another window has changed your save.",
            );
          }
          apply(next);
          box.close();
          break;
        }
      }
    });
  };
  show("Backup & recovery", "<p>Checking backup status…</p>");
  box.showModal();
  await task(refresh);
}
