import { studies } from "./composers.ts";
import { power } from "./power.ts";
import { wordGame } from "./words.ts";
import { distance } from "./geometry.ts";
export { distance } from "./geometry.ts";
import { logic, quiz } from "./extra.ts";
import { workshop } from "./sculpt.ts";
import rink from "../../content/rink.json" with { type: "json" };
import bach from "../../content/bach.json" with { type: "json" };
import bench from "../../content/bench.json" with { type: "json" };
export const plays = rink.plays,
  cards = bach.cards,
  parts = bench.projects[0].parts,
  net = rink.net;
export type Play = (typeof plays)[number];
export function solution(p: Play) {
  const clear = p.receivers.filter((r) =>
    p.defenders.every(
      (d) => distance(d, p.start, r.at) > 8 && distance(d, r.at, net) > 8,
    ),
  );
  if (clear.length !== 1) throw Error("Ambiguous play");
  return clear[0].id;
}
export type Mark = { x: number; y: number; r: number };
export type Piece = { choices: number[]; marks: Mark[] };
export const piece = (): Piece => ({ choices: [0, 0, 0], marks: [] });
// My Wi-Fi preview runs over HTTP, so randomUUID can be missing.
function pieceId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  return Array.from(
    bytes,
    (b, i) =>
      ([4, 6, 8, 10].includes(i) ? "-" : "") + b.toString(16).padStart(2, "0"),
  ).join("");
}
export function draft(base = piece()) {
  return {
    ...structuredClone(base),
    id: pieceId(),
    step: 0,
    history: [] as Piece[],
    started: false,
    done: false,
  };
}
export type Draft = ReturnType<typeof draft>;
export const defaults = {
  dark: false,
  quiet: false,
  large: false,
  contrast: false,
  still: false,
  stack: false,
  left: false,
};
import { rockGame } from "./rock.ts";
export const fresh = () => ({
  schemaVersion: 1,
  rock: rockGame(),
  daily: { day: "", keys: [] as string[], correct: [] as string[] },
  total: 0,
  purchases: [] as string[],
  track: 0,
  pending: [] as string[],
  studies: studies(),
  power: power(),
  words: wordGame(),
  trivia: quiz(),
  concert: quiz(),
  logic: logic(),
  workshop: workshop(),
  revision: 0,
  prefs: { ...defaults },
  ice: { id: plays[0].id, selected: "", lanes: false },
  music: { id: cards[0].id, reveal: false, answer: -1 },
  clay: draft(),
  book: [] as string[],
  album: [] as string[],
  favorites: [] as string[],
  pieces: {} as Record<string, Piece>,
});
export type State = ReturnType<typeof fresh>;
export const add = (items: string[], id: string) => {
  if (!items.includes(id)) items.push(id);
};
export function pass(s: State, id: string) {
  const p = plays.find((p) => p.id === s.ice.id)!;
  if (s.ice.selected || !p.receivers.some((r) => r.id === id)) return;
  s.ice.selected = id;
  if (id === solution(p)) add(s.book, p.id);
}
export function reveal(s: State) {
  s.music.reveal = true;
  add(s.album, s.music.id);
}
export function snapshot({ choices, marks }: Piece) {
  return structuredClone({ choices, marks });
}
export function edit(d: Draft, change: (p: Piece) => void) {
  const before = snapshot(d);
  change(d);
  if (JSON.stringify(before) === JSON.stringify(snapshot(d))) return;
  d.history.push(before);
  if (d.history.length > 20) d.history.shift();
  d.started = true;
}
export function finish(s: State) {
  s.pieces[s.clay.id] ??= snapshot(s.clay);
  s.clay.done = true;
}
// Keep the middle clear for the violin.
export function press(d: Draft, x?: number, y?: number) {
  if (d.marks.length >= 48) return;
  const spots = Array.from({ length: 48 }, (_, i) => {
    const n = (i * 13) % 48;
    return {
      x: (n % 2 ? 0.86 : 0.14) + (Math.floor(n / 2) % 2 ? 0.043 : -0.043),
      y: 0.085 + Math.floor(n / 2) * 0.036,
      r: 0.036,
    };
  });
  if (x !== undefined && y !== undefined) {
    const px = Math.max(0.07, Math.min(0.93, x)),
      py = Math.max(0.07, Math.min(0.93, y));
    const options = [
      [Math.min(px, 0.276), py],
      [Math.max(px, 0.76), py],
      [px, 0.07],
      [px, 0.93],
    ];
    const dist = ([a, b]: number[]) =>
      Math.hypot((a - px) * 256, (b - py) * 228);
    const [a, b] = options.sort((a, b) => dist(a) - dist(b))[0];
    spots.unshift({ x: a, y: b, r: 0.036 });
  }
  const mark =
    spots.find((m) =>
      d.marks.every((n) => Math.hypot(m.x - n.x, m.y - n.y) > 0.07),
    ) ?? spots[d.marks.length];
  edit(d, (p) => p.marks.push(mark));
}
