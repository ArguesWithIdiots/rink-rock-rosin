import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  draft,
  solution,
  distance,
  pass,
  reveal,
  press,
  edit,
  finish,
  cards,
  plays,
} from "../src/game/game.ts";
import { validate } from "../src/storage/index.ts";
import { tile } from "../src/art/index.ts";
import rink from "../content/rink.json" with { type: "json" };
test("all plays and mirrored plays", () => {
  const mirror = ([x, y]) => [100 - x, y],
    swap = (id) => ({ left: "right", right: "left", middle: "middle" })[id];
  for (const p of rink.plays) {
    assert.equal(solution(p), p.solution);
    assert.equal(
      solution({
        ...p,
        start: mirror(p.start),
        defenders: p.defenders.map(mirror),
        receivers: p.receivers.map((r) => ({
          id: swap(r.id),
          at: mirror(r.at),
        })),
      }),
      swap(p.solution),
    );
  }
});
test("finite segment and reach", () => {
  for (const [point, d] of [
    [[5, 8], 8],
    [[5, 8.01], 8.01],
    [[19, 0], 9],
  ])
    assert.equal(distance(point, [0, 0], [10, 0]), d);
  assert.throws(() => distance([2, 3], [1, 1], [1, 1]));
});
test("twelve plays, blocked, demonstration and repeated reward", () => {
  const s = fresh();
  assert.equal(plays.length, 12);
  pass(s, "left");
  assert.equal(s.book.length, 0);
  for (const p of plays) {
    s.ice = { id: p.id, selected: "", lanes: true };
    pass(s, solution(p));
    pass(s, solution(p));
  }
  assert.equal(s.book.length, 12);
});
test("six program notes are independent of choice order", () => {
  const s = fresh();
  assert.equal(cards.length, 18);
  for (const c of cards) {
    assert.ok(c.choices.toReversed().includes(c.answer));
    s.music.id = c.id;
    reveal(s);
    reveal(s);
  }
  assert.deepEqual(
    s.album,
    cards.map((c) => c.id),
  );
});
test("eight violin combinations, bounded edits, smooth, undo, copy and save", () => {
  const s = fresh(),
    d = s.clay;
  for (let i = 0; i < 8; i++) {
    d.choices = [i & 1, (i >> 1) & 1, i >> 2];
    assert.match(tile(d), /impressions/);
  }
  for (let i = 0; i < 55; i++) press(d);
  assert.equal(d.marks.length, 48);
  assert.equal(new Set(d.marks.map(JSON.stringify.bind(JSON))).size, 48);
  assert.equal(d.history.length, 20);
  edit(d, (p) => (p.marks = []));
  Object.assign(d, d.history.pop());
  finish(s);
  finish(s);
  assert.equal(Object.keys(s.pieces).length, 1);
  s.clay = draft(d);
  s.clay.marks.pop();
  assert.equal(s.pieces[d.id].marks.length, 48);
  validate(s);
});
test("reject unsupported schema, invalid save identifiers and bounds", () => {
  for (const change of [
    (s) => s.schemaVersion++,
    (s) => (s.clay.step = 3),
    (s) => s.book.push("play-19"),
    (s) => s.clay.marks.push({ x: -1, y: 1, r: 0.03 }),
  ]) {
    const s = fresh();
    change(s);
    assert.throws(() => validate(s));
  }
});
import { puzzle, decks } from "../src/game/extra.ts";
import { surface } from "../src/game/sculpt.ts";
test("300 shootout puzzles have one order and no redundant clue", () => {
  for (const size of [4, 5, 6])
    for (let seed = 1; seed <= 100; seed++) {
      const { all, clues, result } = puzzle({ seed, size });
      assert.deepEqual(
        all.filter((o) => clues.every((c) => c.ok(o))),
        [result],
      );
      for (const clue of clues)
        assert.ok(
          all.filter((o) => clues.every((c) => c === clue || c.ok(o))).length >
            1,
        );
    }
});
test("every fact has an explanation, a unique question and four distinct choices", () => {
  for (const deck of Object.values(decks)) {
    assert.equal(new Set(deck.map((c) => c[0])).size, deck.length);
    for (const c of deck) {
      assert.equal(c.length, 6);
      assert.equal(new Set(c.slice(1, 5)).size, 4);
      assert.ok(c.every(Boolean));
    }
  }
});
test("old drafts survive, sculpting produces repeatable reliefs", () => {
  const s = fresh();
  delete s.logic;
  delete s.trivia;
  delete s.workshop;
  delete s.concert;
  pass(s, "right");
  validate(s);
  assert.equal(s.book[0], "play-01");
  const stroke = { points: [[120, 160]], copies: 4, tool: 0, size: 13 };
  s.workshop.strokes.push(stroke);
  delete s.workshop.soft;
  s.workshop.tool = 0;
  s.workshop.copies = 4;
  validate(s);
  assert.equal(s.workshop.copies, 1);
  const h = surface(s.workshop);
  assert.ok(h[160 * 320 + 120] > 0);
  assert.equal(h[160 * 320 + 120], h[160 * 320 + 200]);
  assert.deepEqual(surface(structuredClone(s.workshop)), h);
});

import {
  puzzles,
  wordGame,
  nextTarget,
  shuffle,
  entries,
  choose,
  state,
  submit,
  hint,
} from "../src/game/words.ts";
import { power, solutions, move, blocked } from "../src/game/power.ts";
import boards from "../content/power.json" with { type: "json" };
test("all 120 grids can be filled using each tile at most once per word", () => {
  const w = wordGame();
  assert.equal(
    new Set(puzzles.map((p) => [...p.rack].sort().join(""))).size,
    120,
  );
  assert.equal(new Set(puzzles.map((p) => p.grid.join("/"))).size, 120);
  puzzles.forEach(({ targets, grid }, i) => {
    choose(w, i);
    const words = entries(grid);
    const original = w.rack;
    assert.ok(words.length >= 10);

    assert.equal(
      new Set(words.flatMap((a) => a.cells)).size,
      grid.join("").replaceAll(".", "").length,
    );
    assert.ok(hint(w));
    for (const word of targets) {
      const rack = w.rack;
      assert.equal(rack, original);
      assert(rack.length <= 6);
      assert.equal(state(w).active.word, word);
      const used = [];
      for (const ch of word) {
        const index = [...rack].findIndex(
          (v, j) => v === ch && !used.includes(j),
        );
        assert.ok(index >= 0);
        used.push(index);
      }
      submit(w, used);
    }
    assert.ok(state(w).won);
  });
  const s = fresh();
  s.words = w;
  validate(s);
});
test("36 power plays require planning with multiple legal starts and a unique finish", () => {
  assert.equal(boards.length, 36);
  boards.forEach((b, index) => {
    const p = power();
    p.index = index;
    const ways = solutions(b);
    assert.equal(ways.length, 1);
    assert.ok(
      b.players.slice(1).filter((to) => !blocked(b, [], to)).length >= 2,
    );
    for (const n of ways[0]) move(p, b, n);
    move(p, b, 0);
    assert.ok(p.won);
    assert.deepEqual(p.done, [index]);
    const s = fresh();
    s.power = p;
    validate(s);
  });
});
import { composers, questions, study } from "../src/game/composers.ts";
import { mound, shape } from "../src/game/dough.ts";
test("bonus words count once and beta racks reset", () => {
  const s = fresh(),
    w = s.words;
  const path = [..."EAT"].map((c) => w.rack.indexOf(c));
  assert.match(submit(w, path), /bonus/);
  assert.match(submit(w, path), /already/);
  assert.deepEqual(state(w).bonus, ["EAT"]);
  assert.equal(state(w).found.length, 0);
  validate(s);
  w.edition = 2;
  validate(s);
  assert.equal(state(s.words).bonus.length, 0);
});
import { earn, today, localDay, achievement } from "../src/game/daily.ts";
test("daily points are unique and reset at local midnight", () => {
  const s = fresh();
  assert.equal(achievement(s, "concert", "pick0"), "");
  assert.equal(achievement(s, "concert", "pick2"), "");
  const key = achievement(s, "concert", "pick1");
  assert(!earn(s, key));
  assert(!earn(s, key));
  assert(!earn(s, achievement(s, "trivia", "pick1")));
  assert(!earn(s, "study0-0"));
  assert(earn(s, "study0-1"));
  assert(!earn(s, key));
  assert(earn(s, "grid1"));
  assert(!earn(s, "grid1"));
  assert.equal(today(s).length, 2);
  assert.equal(today(s, localDay(new Date(2020, 0, 1))).length, 0);
  assert.equal(s.total, 2);
});
test("each composer branch offers four distinct plausible answers and retains its place", () => {
  const s = fresh();
  assert.equal(composers.length, 48);
  for (const [i, c] of composers.entries()) {
    s.studies.artist = i;
    questions(i).forEach(([prompt, correct, ...rest], j) => {
      assert.equal(new Set([correct, ...rest.slice(0, 3)]).size, 4);
      assert.ok(
        c.works.some((a) => a[0] === correct) ||
          c.life.some((a) => a[1] === correct),
      );
      assert.ok(prompt && rest[3]);
      study(s.studies, "studyGo" + j);
      study(s.studies, "studyPick1");
    });
  }
  validate(s);
});
test("press moves material locally, knead pulls the outside edge and conserves volume", () => {
  const h = mound(),
    before = h.slice(),
    s = { tool: 6, size: 23, copies: 1, points: [] };
  const total = (a) => a.reduce((sum, n) => sum + n, 0);
  shape(h, s, [240, 160]);
  assert.equal(h[160 * 320 + 80], before[160 * 320 + 80]);
  assert.ok(h[160 * 320 + 240] < before[160 * 320 + 240]);
  for (let x = 246; x < 300; x += 6)
    shape(h, { ...s, tool: 5 }, [x, 160], [x - 6, 160]);
  assert.ok(h[160 * 320 + 292] > 0);
  assert.ok(Math.abs(total(h) - total(before)) < 1);
});

import { buy, balance, owns, pieces as recordings } from "../src/game/shop.ts";
test("Music shop spends the balance once while preserving daily and lifetime rewards", () => {
  const s = fresh();
  assert(!buy(s, 0));
  for (let i = 0; i < 50; i++) earn(s, "grid" + i);
  const progress = structuredClone(s.daily);
  for (let i of [1, 0, 3, 4, 5]) {
    assert(buy(s, i));
    assert(!buy(s, i));
    assert(owns(s, i + 3));
  }
  assert.equal(balance(s), 0);
  assert.equal(s.total, 50);
  assert.deepEqual(s.daily, progress);
  assert(owns(s, 1) && owns(s, 2));
  assert(!buy(s, 2));
  validate(s);
  s.purchases.push(recordings[0].file);
  assert.throws(() => validate(s));
});

test("rock progress, distinct quiz credit and shop purchases persist", () => {
  const s = fresh();
  delete s.rock;
  validate(s);
  for (let i = 0; i < 4; i++) {
    const key = "studyRock-0-" + i;
    assert.equal(earn(s, key), i === 3);
    assert.equal(earn(s, key), false);
  }
  assert.equal(s.total, 1);
  for (let i = 0; i < 4; i++) earn(s, "ear-" + i);
  assert(buy(s, 6));
  assert(!buy(s, 6));
  s.track = 9;
  assert(owns(s, 9));
  assert.equal(balance(s), 0);
  s.rock.saved.push([2, 1, 0, 2]);
  validate(structuredClone(s));
  s.rock.saved[0][3] = 99;
  assert.throws(() => validate(s));
});

test("skip, hint and guesses keep the wheel in place, even after a manual shuffle", () => {
  const w = wordGame();
  shuffle(w);
  const rack = w.rack;
  nextTarget(w);
  hint(w);
  assert.equal(w.rack, rack);
  for (const word of ["EAT", "STAR", "RATE", "SKATE"]) {
    submit(
      w,
      [...word].map((c) => rack.indexOf(c)),
    );
    assert.equal(w.rack, rack);
  }
  choose(w, 12);
  choose(w, 0);
  assert.equal(w.rack, rack);
  assert.deepEqual(state(w).found, ["STAR", "RATE", "SKATE"]);
});

test("older saves keep artist, rock trivia and guitar progress in the expanded catalog", () => {
  const s = fresh();
  s.rock.progress.splice(8, 6);
  s.rock.current = 8;
  s.rock.progress[8].index = 21;
  s.rock.progress[9].index = 5;
  validate(s);
  assert.equal(s.rock.current, 14);
  assert.equal(s.rock.progress[14].index, 21);
  assert.equal(s.rock.progress[15].index, 5);
});

import { pack, unpack, restored } from "../src/storage/backup.ts";
test("backup validation rejects malformed, oversize and future saves", () => {
  const s = fresh();
  assert.deepEqual(unpack(pack(s)).game, structuredClone(s));
  for (const mutate of [
    (b) => (b.format = "unrecognized"),
    (b) => (b.game.schemaVersion = 2),
    (b) => (b.game.words.edition = 999),
    (b) => (b.game.total = -1),
    (b) => (b.game.album = ["bogus"]),
    (b) => (b.game.workshop.strokes = [{}]),
    (b) => (b.game.prefs.dark = "<bad>"),
    (b) => delete b.game.total,
  ]) {
    const b = JSON.parse(pack(s));
    mutate(b);
    assert.throws(() => unpack(JSON.stringify(b)));
  }
  assert.throws(() => unpack(" ".repeat(8388609)));
});
test("merge keeps both clay designs on an ID collision and never doubles points", () => {
  const s = fresh();
  press(s.clay);
  finish(s);
  s.total = 15;
  s.prefs.dark = true;
  const copy = structuredClone(s);
  copy.prefs.dark = false;
  copy.pieces[s.clay.id].choices[0] = 1;
  s.book.push("play-01");
  copy.book.push("play-02");
  const next = restored(s, copy, true, false);
  assert.equal(next.total, 15);
  assert.equal(next.prefs.dark, true);
  assert.equal(Object.keys(next.pieces).length, 2);
  assert.deepEqual(next.book.sort(), ["play-01", "play-02"]);
  assert.equal(Object.keys(s.pieces).length, 1);
});
