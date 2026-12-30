import { methods } from "../game/dough.ts";
import { feedback } from "./challenges.ts";
import {
  hockeyRounds,
  decks,
  names,
  puzzle,
  type Deck,
} from "../game/extra.ts";
import { colors, tools, type Stroke } from "../game/sculpt.ts";
import { type State } from "../game/game.ts";
export const extras = ["trivia", "concert", "logic", "workshop"];
export const titles = [
  "Hockey trivia",
  "Classical trivia",
  "Shootout order",
  "Open studio",
];
export const guides = [
  "Choose an answer or reveal the story. Use Browse to read the notes directly. Each revealed question stays in your collection.",
  "Choose an answer or reveal the note. Browse lets you read without answering. Every revealed note is kept in your collection.",
  "Each player shoots once. Tap names in order, first to last. Tap a filled position to remove that player. Check your order to see which clues fit. A hint reveals the first place where your order needs work.",
  "Left and Right rotate the clay. Tap the view button to switch between a tilted, low or overhead view. Knead moves the clay with your finger. Start just inside the edge and pull outward. Press spreads the material, Pinch gathers it, and Smooth blends ridges. Use Add to build up a shape. One tap affects just one spot. Undo reverses a whole gesture.",
];
const btn = (a: string, t: string, cls = "", attrs = "") =>
  `<button class="${cls}" data-action="${a}" ${attrs}>${t}</button>`;
const choice = (a: string, t: string, on: boolean) =>
  btn(a, t, "", `aria-pressed="${on}"`);
const group = (html: string) => `<div class="choices">${html}</div>`;
const heading = (name: string, subtitle: string) =>
  `<div class="over">${subtitle}</div><h1 tabindex="-1">${name}</h1>`;
function quizPage(s: State, key: Deck) {
  const q = s[key],
    deck = decks[key],
    card = deck[q.index],
    revealed = q.answer !== -1;
  const sequence = [1, 2, 3, 4];
  let seed = (q.index + 1) * 2654435761;
  for (let i = 3; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [sequence[i], sequence[j]] = [sequence[j], sequence[i]];
  }
  return (
    heading(
      key === "trivia" ? "Hockey trivia" : "Classical trivia",
      `${key === "trivia" ? hockeyRounds[Math.floor(q.index / 10)].title : q.index < 6 ? "Bach in focus" : q.index < 18 ? "Beyond Bach" : "Orchestra & form"} · ${key === "trivia" ? (q.index % 10) + 1 : q.index + 1} of ${key === "trivia" ? 10 : deck.length}`,
    ) +
    `<section class="question ${key === "trivia" ? "rink" : "bach"}"><h2>${card[0]}</h2>${revealed ? `${feedback(card[1], q.answer > 0 ? card[q.answer] : undefined)}<p>${card[5]}</p>` : ""}</section>` +
    (revealed
      ? btn("advance", "Next", "primary") +
        btn(
          "topics",
          key === "trivia" ? "Choose a category" : "Choose a question",
        )
      : sequence.map((n) => btn("pick" + n, card[n])).join("") +
        btn("pick0", "Show me", "plain")) +
    btn("browse", q.browse ? "Return to questions" : "Just browse", "plain") +
    (!revealed
      ? btn(
          "topics",
          key === "trivia" ? "Choose a category" : "Choose a question",
          "plain",
        )
      : "")
  );
}
function lineup(s: State) {
  const l = s.logic,
    { clues, result, all } = puzzle(l),
    full = l.order.length === l.size,
    won = l.checked && clues.every((c) => c.ok(l.order));
  const unmet = clues.filter((c) => !c.ok(l.order)).length,
    misplaced = result.filter((n, i) => l.order[i] !== n).length;
  const first = result.findIndex((n, i) => n !== l.order[i]);
  const fixed = result.slice(0, first);
  const possible = all.filter((o) => fixed.every((n, i) => o[i] === n));
  let narrowed = possible;
  const reasoning: string[] = [];
  for (const [i, clue] of clues.entries()) {
    const next = narrowed.filter(clue.ok);
    if (next.length < narrowed.length) reasoning.push(String(i + 1));
    narrowed = next;
    if (narrowed.every((o) => o[first] === result[first])) break;
  }
  return (
    heading("Shootout order", `Puzzle ${l.seed} · ${l.size} shooters`) +
    `<section class="coach"><h2>${l.checked ? `${clues.length - unmet} of ${clues.length} clues met · ${unmet} unmet` : "Coach’s clues"}</h2><ol class="clues">${clues.map((c) => `<li class="${l.checked && !c.ok(l.order) ? "miss" : ""}"><span>${c.text}</span>${l.checked ? (c.ok(l.order) ? '<b aria-label="Clue met">✓</b>' : '<b aria-label="Clue unmet">✕</b>') : ""}</li>`).join("")}</ol></section>
 <h2>Your shooting order</h2>
 <div class="lineup count${l.size}">${Array.from({ length: l.size }, (_, i) => btn("remove" + i, `<small>${i + 1}</small> ${names[l.order[i]] ?? "—"}`, "", l.order[i] === undefined || won ? "disabled" : "")).join("")}</div>` +
    (won
      ? "<p>Every clue fits this order.</p>" +
        btn("newLogic", "Another puzzle", "primary")
      : group(
          names
            .slice(0, l.size)
            .map((n, i) =>
              l.order.includes(i) ? "" : btn("player" + i, n, "primary"),
            )
            .join(""),
        ) +
        (l.checked
          ? `<p><b>${misplaced} shooters out of position.</b> The marks check clues. Tap a name to remove it.</p>`
          : "") +
        (full ? btn("verify", "Check order", "primary") : "") +
        (l.hint
          ? `<p>${first < 0 ? "All positions fit." : `Position ${first + 1} belongs to ${names[result[first]]}. ${reasoning.length ? (first ? "Given the earlier positions, " : "") + (reasoning.length === 1 ? "Clue " + reasoning[0] + " leaves" : "Clues " + reasoning.join(", ") + " leave") + " no other choice." : "Only one shooter remains."}`}</p>`
          : "") +
        group(
          btn("hint", "Hint") +
            btn("clearLine", "Clear") +
            btn("solve", "Show me"),
        )) +
    "<h2>Number of shooters</h2>" +
    group(
      [4, 5, 6]
        .map((n) => choice("size" + n, String(n), n === l.size))
        .join(""),
    ) +
    (!won ? btn("newLogic", "Different puzzle", "plain") : "")
  );
}
export const canvas = (i = -1) =>
  `<canvas width="320" height="320" role="img" aria-label="${i < 0 ? "Clay work surface" : "Clay relief " + (i + 1)}" data-relief="${i}"></canvas>`;
function workshopPage(s: State) {
  const w = s.workshop,
    full = w.strokes.length >= 120;
  return (
    heading("Open studio", w.soft ? "Shape the clay" : "Earlier relief") +
    (w.soft
      ? `<p class="clayGuide">${methods[w.tool - 5][1]}</p>`
      : "<p>Your earlier relief is still here.</p>" +
        btn("softStart", "Keep it and try the new clay", "primary")) +
    '<div class="workmat">' +
    canvas() +
    "</div>" +
    (w.soft
      ? group(
          btn("spinLeft", "↶ Left") +
            btn(
              "tilt",
              ["Top", "3D", "Low"][w.camera.tilt] + " view",
              "",
              'aria-label="Change angle, ' +
                ["top", "3D", "low"][w.camera.tilt] +
                ' view"',
            ) +
            btn("spinRight", "Right ↷"),
        )
      : "") +
    group(
      tools
        .map((t, i) =>
          w.soft === i >= 5 ? choice("tool" + i, t, w.tool === i) : "",
        )
        .join(""),
    ) +
    group(
      btn("unmake", "Undo", "", w.strokes.length ? "" : "disabled") +
        btn("remake", "Redo", "", w.redo.length ? "" : "disabled") +
        btn("place", "Place mark", "", full ? "disabled" : ""),
    ) +
    (full
      ? "<p>This relief has 120 strokes. Keep it or undo a stroke to continue.</p>"
      : "") +
    "<h2>Touch size</h2>" +
    group(
      [7, 13, 23]
        .map((n, i) =>
          choice("brush" + n, ["Fine", "Medium", "Broad"][i], n === w.size),
        )
        .join(""),
    ) +
    "<h2>Clay</h2>" +
    group(
      colors
        .map((c, i) =>
          choice(
            "color" + i,
            `<i class="swatch tone${i}"></i>${c}`,
            i === w.color,
          ),
        )
        .join(""),
    ) +
    btn(
      "saveRelief",
      "Keep relief",
      "primary",
      w.strokes.length ? "" : "disabled",
    ) +
    btn(
      "resetRelief",
      "Start fresh",
      "plain",
      w.strokes.length ? "" : "disabled",
    )
  );
}
export function expanded(s: State, page: string) {
  if (page === "workshop") return workshopPage(s);
  if (page === "logic") return lineup(s);
  return quizPage(s, page as Deck);
}
export function archive(s: State, key: Deck, topics = false) {
  if (topics && key === "trivia")
    return hockeyRounds
      .map(({ title, cards }, j) => {
        const start = j * 10;
        const remaining = cards
          .map((_, i) => start + i)
          .filter((i) => !s.trivia.seen.includes(i));
        return btn(
          "opentrivia" + (remaining[0] ?? start),
          `<span>${title}</span><span>${cards.length - remaining.length}/${cards.length}</span><span aria-hidden="true">›</span>`,
          "decade",
        );
      })
      .join("");
  const ids = topics ? decks[key].map((_, i) => i) : s[key].seen;
  if (!ids.length) return "";
  return (
    `<h2>${key === "concert" ? "Classical trivia" : "Hockey trivia"}</h2>` +
    ids.map((i) => btn("open" + key + i, decks[key][i][0], "archive")).join("")
  );
}
export function change(s: State, page: string, a: string, stroke?: Stroke) {
  const w = s.workshop,
    l = s.logic;
  const n = Number(a.match(/\d+$/)?.[0]);
  const command = a.replace(/\d+$/, "");
  const q = s[page === "trivia" ? "trivia" : "concert"];
  const saveNote = () => {
    if (!q.seen.includes(q.index)) q.seen.push(q.index);
  };
  let stay = true,
    msg = "";
  switch (command) {
    case "pick":
      q.answer = n;
      saveNote();
      stay = false;
      break;
    case "advance":
      q.index = (q.index + 1) % decks[page as Deck].length;
      q.answer = q.browse ? 0 : -1;
      if (q.browse) saveNote();
      stay = false;
      break;
    case "browse":
      q.browse = !q.browse;
      q.answer = q.browse ? 0 : -1;
      if (q.browse) saveNote();
      stay = false;
      break;
    case "size":
      if (l.size === n) break;
      l.size = n;
      l.order = [];
      l.hint = l.checked = false;
      stay = false;
      break;
    case "newLogic":
      l.seed++;
      l.order = [];
      l.hint = l.checked = false;
      stay = false;
      break;
    case "player":
      if (!l.order.includes(n)) l.order.push(n);
      l.checked = l.hint = false;
      msg = names[n] + " in position " + l.order.length;
      break;
    case "remove":
      l.order.splice(n, 1);
      l.checked = l.hint = false;
      break;
    case "clearLine":
      l.order = [];
      l.checked = l.hint = false;
      break;
    case "hint":
      l.hint = true;
      break;
    case "solve":
      l.order = [...puzzle(l).result];
      l.checked = true;
      stay = false;
      break;
    case "verify":
      l.checked = true;
      stay = false;
      break;
    case "spinLeft":
    case "spinRight":
      w.camera.turn = (w.camera.turn + (a === "spinRight" ? 1 : 11)) % 12;
      break;
    case "tilt":
      w.camera.tilt = (w.camera.tilt + 1) % 3;
      break;
    case "tool":
      w.tool = n;
      break;
    case "brush":
      w.size = n;
      break;

    case "color":
      w.color = n;
      break;
    case "place":
    case "stroke": {
      if (w.strokes.length >= 120) break;
      const angle = w.strokes.length * 2.4,
        r = (w.strokes.length * 29) % 87;
      w.strokes.push(
        stroke ?? {
          tool: w.tool,
          size: w.size,
          copies: w.copies,
          points: [
            [
              Math.round(160 + r * Math.cos(angle)),
              Math.round(160 + r * Math.sin(angle)),
            ],
          ],
        },
      );
      w.redo = [];
      msg = `${w.strokes.length} strokes`;
      break;
    }
    case "unmake":
      if (w.strokes.length) w.redo.push(w.strokes.pop()!);
      break;
    case "remake":
      if (w.redo.length) w.strokes.push(w.redo.pop()!);
      break;
    case "clearConfirmed":
      w.strokes = [];
      if (!w.soft) {
        w.soft = true;
        w.size = 23;
        w.tool = 5;
        w.copies = 1;
      }
      w.redo = [];
      stay = false;
      break;
    case "softStart":
    case "saveRelief":
      if (w.strokes.length || a === "softStart") {
        if (w.strokes.length)
          w.saved.push({
            camera: { ...w.camera },
            soft: w.soft,
            color: w.color,
            strokes: w.strokes,
          });
        w.strokes = [];
        if (!w.soft) {
          w.soft = true;
          w.size = 23;
          w.tool = 5;
          w.copies = 1;
        }
        w.redo = [];
      }
      stay = false;
      break;
    default:
      return null;
  }
  return { stay, msg };
}
