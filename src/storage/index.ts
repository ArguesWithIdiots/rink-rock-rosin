import { validShop } from "../game/shop.ts";
import { studies, validateStudies } from "../game/composers.ts";

import { power, move } from "../game/power.ts";
import boards from "../../content/power.json" with { type: "json" };
import { wordGame, validWords } from "../game/words.ts";
import { decks, logic, quiz } from "../game/extra.ts";
import { valid, workshop } from "../game/sculpt.ts";
import {
  plays,
  cards,
  defaults,
  type State,
  type Piece,
} from "../game/game.ts";
const validPiece = (p: Piece) =>
  Array.isArray(p.choices) &&
  p.choices.length === 3 &&
  p.choices.every((n) => n === 0 || n === 1) &&
  Array.isArray(p.marks) &&
  p.marks.length <= 48 &&
  p.marks.every(
    (m) =>
      [m.x, m.y, m.r].every((n) => Number.isFinite(n) && n >= 0 && n <= 1) &&
      m.r <= 0.05,
  );
import { rockGame, validRock } from "../game/rock.ts";
export function validate(s: State) {
  s.rock ??= rockGame();
  // I added the new bands before the two general quizzes. Keep those saves lined up.
  if (s.rock.progress?.length === 10) {
    const extra = rockGame().progress.slice(8, -2);
    s.rock.progress.splice(8, 0, ...extra);
    if (s.rock.current >= 8) s.rock.current += extra.length;
  }
  if (!validRock(s.rock)) throw Error("Invalid rock collection");
  // Older saves can be missing a few games.
  s.purchases ??= [];
  if (s.total === undefined) {
    s.daily = { day: "", keys: [], correct: [] };
    s.total = 0;
    s.track = 0;
    s.pending = [];
    s.trivia = quiz();
    s.studies = studies();
  }
  if (
    !Number.isSafeInteger(s.total) ||
    s.total < 0 ||
    !validShop(s) ||
    !Array.isArray(s.pending) ||
    s.pending.length >= 4 ||
    !Array.isArray(s.daily.correct) ||
    ![...s.pending, ...s.daily.correct].every((k) => typeof k === "string")
  )
    throw Error("Invalid rewards");
  s.prefs.quiet ??= false;
  s.prefs.dark ??= false;
  if (
    typeof s.daily.day !== "string" ||
    !Array.isArray(s.daily.keys) ||
    !s.daily.keys.every((key) => typeof key === "string")
  )
    throw Error("Invalid score");
  s.trivia ??= quiz();
  s.concert ??= quiz();
  s.logic ??= logic();
  s.workshop ??= workshop();
  s.workshop.camera ??= { turn: 0, tilt: 1 };
  s.studies ??= studies();
  if (!validateStudies(s.studies)) throw Error("Invalid composer notes");
  if (s.workshop.soft === undefined) {
    s.workshop.soft = !s.workshop.strokes.length && !s.workshop.redo.length;
    s.workshop.copies = 1;
    if (s.workshop.soft) {
      s.workshop.tool = 5;
      s.workshop.size = 23;
    }
  }
  s.power ??= power();
  if (s.words?.edition !== 5) s.words = wordGame();
  s.music.answer ??= -1;
  const challenge = s.power;
  const index = (n: number) => Number.isInteger(n) && !!boards[n];
  if (
    !validWords(s.words) ||
    !(
      s.music.answer === -1 ||
      (Number.isInteger(s.music.answer) &&
        cards.find((c) => c.id === s.music.id)?.choices[s.music.answer])
    ) ||
    !index(challenge.index) ||
    !Array.isArray(challenge.path) ||
    !Array.isArray(challenge.done) ||
    !challenge.done.every(index) ||
    typeof challenge.lanes !== "boolean" ||
    typeof challenge.won !== "boolean"
  )
    throw Error("Unsupported puzzle");
  const check = power();
  for (const n of challenge.path) {
    if (!Number.isInteger(n) || n < 1 || n > 4) throw Error("Invalid player");
    move(check, boards[challenge.index], n);
  }
  if (challenge.won) move(check, boards[challenge.index], 0);
  if (
    check.path.length !== challenge.path.length ||
    check.won !== challenge.won
  )
    throw Error("Invalid play");
  const l = s.logic;
  for (const mode of ["trivia", "concert"] as const) {
    const q = s[mode],
      index = (i: number) =>
        Number.isInteger(i) && i >= 0 && i < decks[mode].length;
    if (
      !index(q.index) ||
      ![-1, 0, 1, 2, 3, 4].includes(q.answer) ||
      !Array.isArray(q.seen) ||
      !q.seen.every(index) ||
      typeof q.browse !== "boolean"
    )
      throw Error("Invalid quiz");
  }
  if (
    !valid(s.workshop) ||
    ![4, 5, 6].includes(l.size) ||
    !Number.isSafeInteger(l.seed) ||
    !Array.isArray(l.order) ||
    new Set(l.order).size !== l.order.length ||
    !l.order.every((n) => Number.isInteger(n) && n >= 0 && n < l.size) ||
    typeof l.checked !== "boolean" ||
    typeof l.hint !== "boolean"
  )
    throw Error("Invalid draft");
  const p = plays.find((p) => p.id === s.ice.id),
    d = s.clay;
  const list = (a: string[], ids: string[]) =>
    Array.isArray(a) &&
    new Set(a).size === a.length &&
    a.every((i) => ids.includes(i));
  const uuid = (id: string) =>
    typeof id === "string" && /^[a-f0-9-]{36}$/.test(id);
  if (
    s.schemaVersion !== 1 ||
    !Number.isSafeInteger(s.revision) ||
    s.revision < 0 ||
    !p ||
    !["", ...p.receivers.map((r) => r.id)].includes(s.ice.selected) ||
    !cards.some((c) => c.id === s.music.id) ||
    ![
      s.ice.lanes,
      s.music.reveal,
      d.started,
      d.done,
      ...Object.keys(defaults).map((k) => s.prefs[k as keyof typeof defaults]),
    ].every((b) => typeof b === "boolean") ||
    !list(
      s.book,
      plays.map((p) => p.id),
    ) ||
    !list(
      s.album,
      cards.map((c) => c.id),
    ) ||
    !list(s.favorites, s.album) ||
    !validPiece(d) ||
    !uuid(d.id) ||
    ![0, 1, 2].includes(d.step) ||
    !Array.isArray(d.history) ||
    d.history.length > 20 ||
    !d.history.every(validPiece) ||
    Object.getPrototypeOf(s.pieces) !== Object.prototype ||
    !Object.entries(s.pieces).every(([id, p]) => uuid(id) && validPiece(p)) ||
    !!s.pieces[d.id] !== d.done
  )
    throw Error("Unsupported save");
  return s;
}
let db: IDBDatabase;
export async function read() {
  db = await new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open("rink-rosin", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("game");
    r.onsuccess = () => resolve(r.result);
    r.onerror = r.onblocked = () => reject(Error("Storage unavailable"));
  });
  db.onversionchange = () => db.close();
  const data = await new Promise<State | undefined>((resolve, reject) => {
    const r = db.transaction("game").objectStore("game").get("root");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  return data === undefined ? undefined : validate(data);
}
export function write(s: State, expected: number, restore?: { link?: Link }) {
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction("game", "readwrite"),
      store = tx.objectStore("game"),
      r = store.get("root");
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
    r.onsuccess = () => {
      if ((r.result?.revision ?? 0) !== expected) {
        tx.abort();
        return;
      }
      if (restore) {
        if (r.result)
          store.put({ game: r.result, saved: Date.now() }, "previous");
        if (restore.link) store.put(restore.link, "link");
        else store.delete("link");
      }
      store.put(s, "root");
    };
  });
}

export type Link = {
  code: string;
  tag: string;
  revision: number;
  time: number;
};
export function stored<T>(key: "link" | "previous" | "root") {
  return new Promise<T | undefined>((resolve, reject) => {
    const r = db.transaction("game").objectStore("game").get(key);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
// Another tab might have disconnected this device while the upload was running.
export function updateLink(before: Link | undefined, after: Link | undefined) {
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction("game", "readwrite"),
      store = tx.objectStore("game"),
      r = store.get("link");
    tx.oncomplete = () => resolve();
    tx.onabort = () =>
      reject(Error("Link changed in another tab. Reopen the app."));
    r.onsuccess = () => {
      if (JSON.stringify(r.result) !== JSON.stringify(before)) {
        tx.abort();
        return;
      }
      if (after) store.put(after, "link");
      else store.delete("link");
    };
  });
}
