import { solutions, positions, blocked } from "../src/game/power.ts";
import { writeFileSync } from "node:fs";
let seed = 7935;
const r = (a, b) =>
  a +
  Math.floor(
    ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) *
      (b - a + 1),
  );
const boards = [];
for (let passes = 2; passes <= 4; passes++) {
  let guard = 0;
  while (boards.length < 12 * (passes - 1)) {
    if (++guard > 300000) throw Error("Too few boards");
    const players = [
      [50, 108],
      [r(12, 28), r(24, 42)],
      [r(72, 88), r(24, 42)],
      [r(12, 33), r(68, 85)],
      [r(67, 88), r(68, 85)],
    ];
    const defense = [
      [r(31, 69), r(16, 34)],
      [r(23, 45), r(46, 65)],
      [r(55, 77), r(46, 65)],
      [r(29, 71), r(81, 96)],
    ];
    const b = { players, defense, passes };
    if (
      defense.some(
        ([x, y], i) =>
          defense
            .slice(i + 1)
            .some(([a, c]) => Math.hypot(a - x, c - y) < 17) ||
          players.some(
            ([a, c]) =>
              Math.hypot(Math.max(0, Math.abs(a - x) - 12), c - y) < 14,
          ),
      )
    )
      continue;
    if (players.slice(1).filter((t) => !blocked(b, [], t)).length < 2) continue;
    const paths = solutions(b);
    if (paths.length !== 1) continue;
    if (boards.at(-1) && solutions(boards.at(-1))[0].join() == paths[0].join())
      continue;
    boards.push(b);
  }
}
writeFileSync(
  new URL("./power.json", import.meta.url),
  JSON.stringify(boards, null, 1) + "\n",
);
console.log(
  boards.length,
  boards.map((b) => solutions(b)[0].join("")).join(" "),
);
