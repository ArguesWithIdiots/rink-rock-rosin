import type { State } from "./game.ts";

export const rewards = [
  ["Chamber interlude", "/chamber.mp3"],
  ["Cello waltz", "/waltz.mp3"],
  ["Morning oboe", "/morning.mp3"],
];
export const pieces = [
  {
    name: "Invention No. 8 in F major",
    composer: "J. S. Bach",
    work: "BWV 779",
    file: "invention",
    cost: 5,
    time: "1:08",
  },
  {
    name: "Prelude in E minor",
    composer: "Frédéric Chopin",
    work: "Op. 28, No. 4",
    file: "prelude",
    cost: 5,
    time: "1:49",
  },
  {
    name: "Für Elise",
    composer: "Ludwig van Beethoven",
    work: "WoO 59",
    file: "elise",
    cost: 10,
    time: "2:12",
  },
  {
    name: "Arabesque No. 1",
    composer: "Claude Debussy",
    work: "L. 66",
    file: "arabesque",
    cost: 10,
    time: "2:58",
  },
  {
    name: "Clair de lune",
    composer: "Claude Debussy",
    work: "Suite bergamasque",
    file: "moonlight",
    cost: 15,
    time: "5:24",
  },
  {
    name: "Impromptu in G-flat major",
    composer: "Franz Schubert",
    work: "D. 899, No. 3",
    file: "impromptu",
    cost: 15,
    time: "5:55",
  },
  {
    name: "Juniper Road",
    composer: "Blues rock",
    work: "Original instrumental",
    file: "juniper",
    cost: 5,
    time: "1:00",
    rock: true,
  },
  {
    name: "Breakers",
    composer: "Surf rock",
    work: "Original instrumental",
    file: "breakers",
    cost: 10,
    time: "1:00",
    rock: true,
  },
  {
    name: "Lantern Room",
    composer: "Psychedelic rock",
    work: "Original instrumental",
    file: "lantern",
    cost: 15,
    time: "1:00",
    rock: true,
  },
];
export const tracks = [
  ...rewards,
  ...pieces.map((p) => [
    p.name,
    (p.rock ? "/rock/" : "/piano/") + p.file + ".mp3",
  ]),
];
export function balance(s: State) {
  return (
    s.total -
    s.purchases.reduce(
      (spent, id) => spent + pieces.find((p) => p.file === id)!.cost,
      0,
    )
  );
}
export function owns(s: State, i: number) {
  if (!Number.isInteger(i) || !tracks[i]) return false;
  return i < rewards.length
    ? s.total >= 25 * i
    : s.purchases.includes(pieces[i - rewards.length].file);
}
export function buy(s: State, i: number) {
  const p = pieces[i];
  if (!p || s.purchases.includes(p.file) || balance(s) < p.cost) return false;
  s.purchases.push(p.file);
  return true;
}
export function validShop(s: State) {
  return (
    Array.isArray(s.purchases) &&
    new Set(s.purchases).size === s.purchases.length &&
    s.purchases.every((id) => pieces.some((p) => p.file === id)) &&
    balance(s) >= 0 &&
    owns(s, s.track)
  );
}
