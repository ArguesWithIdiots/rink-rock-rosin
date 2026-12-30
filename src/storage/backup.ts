import { draft, fresh, type State } from "../game/game.ts";
import { nextTarget } from "../game/words.ts";
import { pieces } from "../game/shop.ts";
import { validate } from "./index.ts";
import { localDay } from "../game/daily.ts";
export const maxBytes = 8 * 1024 * 1024;
const format = "rink-rock-rosin/1";
export type Backup = { format: string; saved: number; game: State };
export function pack(game: State) {
  const text = JSON.stringify({ format, saved: Date.now(), game });
  if (new TextEncoder().encode(text).length > maxBytes)
    throw Error("Save exceeds the 8 MB backup limit.");
  return text;
}
export function unpack(text: string): Backup {
  if (new TextEncoder().encode(text).length > maxBytes)
    throw Error("Too large");
  const b = JSON.parse(text, (name, value) => {
    if (
      ["__proto__", "prototype", "constructor"].includes(name) ||
      /[<>&"']/.test(name) ||
      (typeof value === "string" &&
        (/[<>&"']/.test(value) || value.length > 256))
    )
      throw Error("Invalid data");
    return value;
  });
  if (
    b?.format !== format ||
    !Number.isSafeInteger(b.saved) ||
    b.saved <= 0 ||
    b.saved > 8640000000000000 ||
    b.game?.schemaVersion !== 1 ||
    b.game?.words?.edition !== 5
  )
    throw Error("Unsupported backup");
  const g: State = b.game;
  if (
    Object.keys(freshKeys).some((k) => !Object.hasOwn(g, k)) ||
    Object.keys(g).some((k) => !Object.hasOwn(freshKeys, k))
  )
    throw Error("Incomplete backup");
  for (const map of [g.studies.progress, g.words.boards]) {
    if (
      !map ||
      Array.isArray(map) ||
      typeof map !== "object" ||
      Object.keys(map).some((k) => String(Number(k)) !== k)
    )
      throw Error("Invalid progress");
  }
  if (
    Object.keys(g.prefs).some((k) => !Object.hasOwn(freshKeys.prefs, k)) ||
    Object.keys(g.prefs).length !== Object.keys(freshKeys.prefs).length
  )
    throw Error("Invalid preferences");
  if (
    !g.workshop.camera ||
    typeof g.workshop.camera.turn !== "number" ||
    g.power.path.length > 4 ||
    g.revision >= Number.MAX_SAFE_INTEGER ||
    g.total > 1e9 ||
    g.logic.seed < 1
  )
    throw Error("Invalid values");
  validate(g);
  return b;
}
const freshKeys = fresh();
const union = <T>(a: T[], b: T[]) => Array.from(new Set([...a, ...b]));
function combine<T>(a: T[], b: T[]) {
  const existing = new Set(a.map((v) => JSON.stringify(v)));
  return [...a, ...b.filter((v) => !existing.has(JSON.stringify(v)))];
}
// Two saves can cover the same games, so adding the scores would count them twice.
export function restored(
  current: State,
  incoming: State,
  merge: boolean,
  preferences: boolean,
) {
  const g = structuredClone(incoming);
  if (!preferences) g.prefs = { ...current.prefs };
  if (merge) {
    for (const k of ["book", "album", "favorites", "purchases"] as const)
      g[k] = union(g[k], current[k]);
    g.total = Math.max(
      g.total,
      current.total,
      g.purchases.reduce(
        (sum, id) => sum + pieces.find((p) => p.file === id)!.cost,
        0,
      ),
    );
    if (current.daily.day === localDay()) {
      if (g.daily.day !== current.daily.day)
        g.daily = structuredClone(current.daily);
      else {
        g.daily.keys = union(g.daily.keys, current.daily.keys);
        g.daily.correct = union(g.daily.correct, current.daily.correct);
      }
    }
    g.power.done = union(g.power.done, current.power.done);
    for (const k of ["trivia", "concert"] as const)
      g[k].seen = union(g[k].seen, current[k].seen);
    for (const [i, q] of current.rock.progress.entries())
      g.rock.progress[i].seen = union(g.rock.progress[i].seen, q.seen);
    for (const [id, q] of Object.entries(current.studies.progress)) {
      const existing = g.studies.progress[+id];
      if (existing) existing.seen = union(existing.seen, q.seen);
      else g.studies.progress[+id] = structuredClone(q);
    }
    for (const [id, board] of Object.entries(current.words.boards)) {
      const other = g.words.boards[+id];
      if (!other) g.words.boards[+id] = structuredClone(board);
      else
        for (const k of ["found", "bonus"] as const)
          other[k] = union(other[k], board[k]);
      if (other) other.hint = union(other.hint, board.hint);
    }
    if (g.words.boards[g.words.index]?.found.length) nextTarget(g.words, false);
    g.rock.saved = combine(g.rock.saved, current.rock.saved);
    g.workshop.saved = combine(g.workshop.saved, current.workshop.saved);
    for (const [id, p] of Object.entries(current.pieces)) {
      if (g.pieces[id] && JSON.stringify(g.pieces[id]) === JSON.stringify(p))
        continue;
      g.pieces[g.pieces[id] || id === g.clay.id ? draft().id : id] = p;
    }
  }
  g.revision = current.revision + 1;
  return validate(g);
}
