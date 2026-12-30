import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const read = (name) =>
  JSON.parse(
    readFileSync(new URL("./" + name + ".json", import.meta.url), "utf8"),
  );
const { plays, net } = read("rink");
const { cards } = read("bach");
const { projects } = read("bench");
function unique(items) {
  assert.equal(items.length, new Set(items).size);
  for (const id of items) assert.match(id, /^[a-z][a-z0-9-]*$/);
}
function distance([x, y], [a, b], [c, d]) {
  const dx = c - a,
    dy = d - b;
  const t = Math.min(
    1,
    Math.max(0, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy)),
  );
  return Math.hypot(x - a - t * dx, y - b - t * dy);
}
assert.equal(plays.length, 12);
unique(plays.map((p) => p.id));
const answers = [];
for (const play of plays) {
  const { start, defenders, receivers, solution, level } = play;
  assert.equal(receivers.length, level === 3 ? 3 : 2);
  unique(receivers.map((r) => r.id));
  const points = [start, ...defenders, ...receivers.map((r) => r.at), net];
  for (const [i, [x, y]] of points.entries()) {
    assert(x >= 7 && x <= 93 && y >= 7 && y <= 121);
    for (const [a, b] of points.slice(0, i))
      assert(Math.hypot(x - a, y - b) >= 15);
  }
  const valid = [];
  for (const { id, at } of receivers) {
    const pass = Math.min(...defenders.map((d) => distance(d, start, at)));
    const shot = Math.min(...defenders.map((d) => distance(d, at, net)));
    for (const n of [pass, shot])
      assert(n <= 6 || n >= 11, "Ambiguous lane " + play.id);
    if (level === 1) assert(shot > 8);
    if (pass > 8 && shot > 8) valid.push(id);
    else if (level === 2) assert(pass > 8);
  }
  assert.deepEqual(valid, [solution], play.id);
  answers.push(solution);
}
assert.equal(cards.length, 18);
unique(cards.map((c) => c.id));
for (const c of cards) {
  assert.equal(new Set(c.choices).size, c.choices.length);
  assert([2, 4].includes(c.choices.length));
  assert(c.choices.includes(c.answer) && c.prompt && c.note);
  assert([1001, 1002, 1003, 1004, 1005, 1006, 1043].includes(c.bwv));
}
assert.equal(projects.length, 3);
unique(projects.map((p) => p.id));
let variants = 0;
for (const p of projects) {
  assert.equal(p.parts.length, 3);
  unique(p.parts.map((t) => t.id));
  for (const t of p.parts) assert.equal(new Set(t.choices).size, 2);
  variants += p.parts.reduce((n, t) => n * t.choices.length, 1);
}
console.log(
  "Verified",
  answers.length,
  "unique-solution plays:",
  answers.join(", "),
);
console.log(
  cards.length,
  "Bach card structures and",
  variants,
  "base relief designs verified.",
);
const composers = read("composers");
assert.equal(new Set(composers.map((c) => c.name)).size, 48);
function checkCard(card) {
  assert(
    card.length === 6 && card.every((v) => typeof v === "string" && v.trim()),
  );
  assert.equal(new Set(card.slice(1, 5)).size, 4);
}
const hockey = read("hockey");
assert.equal(hockey.length, 9);
for (const round of hockey) {
  assert.equal(round.cards.length, 10);
  round.cards.forEach(checkCard);
}
assert.equal(new Set(hockey.flatMap((r) => r.cards.map((c) => c[0]))).size, 90);
console.log("90 hockey questions across 9 categories verified.");
for (const { name, era, works, life } of composers) {
  assert.equal(life.length, 4);
  life.forEach(checkCard);
  assert(name && era && works.length >= 4);
  assert.equal(new Set(works.map((w) => w[0])).size, works.length);
  for (const work of works) assert(work.length === 3 && work.every(Boolean));
}
console.log(
  composers.length,
  "composers and",
  composers.flatMap((c) => [...c.works, ...c.life]).length,
  "questions verified.",
);

const grids = read("words");
assert.equal(new Set(grids.map((g) => [...g.rack].sort().join(""))).size, 120);
const rows = readFileSync(new URL("./answers.txt", import.meta.url), "utf8")
  .trim()
  .split("\n");
assert.equal(grids.length, 120);
assert.equal(rows.length, grids.length);
const sorted = (w) => [...w].sort().join("");
grids.forEach(({ grid, rack, targets }, i) => {
  const expected = rows[i].toUpperCase().split(" ");
  assert.deepEqual(expected, targets);
  assert.match(rack, /^[A-Z]{3,6}$/);
  assert(targets.some((t) => sorted(t) === sorted(rack)));
  for (const word of targets) {
    let available = rack;
    for (const letter of word) {
      assert(available.includes(letter), word + " cannot be made from " + rack);
      available = available.replace(letter, "");
    }
  }
  const entries = [
    ...grid,
    ...[...grid[0]].map((_, x) => grid.map((row) => row[x]).join("")),
  ]
    .join(".")
    .match(/[A-Z]{2,}/g);
  assert.deepEqual(entries.sort(), expected.sort());
  assert(entries.length >= 10 && new Set(entries).size === entries.length);
  for (const word of entries) assert.match(word, /^[A-Z]{3,6}$/);
});
console.log("120 word grids checked against answer lists and fixed wheels.");

import { rockDecks, general, guitar } from "../src/game/rock.ts";
const rockQuestions = new Set();
for (const [i, deck] of rockDecks.entries()) {
  assert.equal(
    deck.cards.length,
    i === general ? 60 : i === guitar || [0, 2, 3, 7].includes(i) ? 12 : 8,
  );
  for (const [question, ...options] of deck.cards) {
    assert(question.length > 0 && !rockQuestions.has(question));
    rockQuestions.add(question);
    assert.equal(options.length, 3);
    assert.equal(new Set(options).size, 3);
    assert(options.every((v) => v.trim().length > 0));
  }
}
for (let year = 1965; year <= 1979; year++)
  assert.equal(
    rockDecks[general].cards.filter(([q]) => q.startsWith(String(year))).length,
    4,
  );
console.log(
  rockQuestions.size +
    " Classic Rock questions verified across " +
    general +
    " artists, 15 years and electric guitar.",
);
