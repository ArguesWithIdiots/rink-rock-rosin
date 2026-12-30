import { type Studies, eras, composers, questions } from "../game/composers.ts";
import { quiz } from "../game/extra.ts";
import { feedback } from "./challenges.ts";
const button = (a: string, label: string, cls = "") =>
  `<button class="${cls}" data-action="${a}">${label}</button>`;
export function directory(s: Studies) {
  const counts = Object.values(s.progress).reduce(
    (v, q) => v + q.seen.length,
    0,
  );
  return (
    `<div class="over">48 composers · ${counts} of ${composers.reduce((n, c) => n + c.works.length + c.life.length, 0)} notes explored</div><h1 tabindex="-1">Composer trivia</h1>` +
    (s.progress[s.artist]
      ? button(
          "artist" + s.artist,
          "Continue · " + composers[s.artist].name,
          "primary",
        )
      : "") +
    `<div class="choices">${["All eras", ...eras].map((e, i) => `<button aria-pressed="${s.era === i - 1}" data-action="era${i}">${e}</button>`).join("")}</div>` +
    eras
      .map((era, j) =>
        s.era !== -1 && s.era !== j
          ? ""
          : `<h2>${era}</h2>` +
            composers
              .map(({ name, works, life, era: period }, i) =>
                period === era
                  ? button(
                      "artist" + i,
                      `<span>${name}</span><small>${s.progress[i]?.seen.length ?? 0}/${works.length + life.length} ›</small>`,
                      "artist",
                    )
                  : "",
              )
              .join(""),
      )
      .join("")
  );
}
export function studyScreen(s: Studies, list = false) {
  const id = s.artist,
    c = composers[id],
    q = s.progress[id] ?? quiz(),
    deck = questions(id),
    card = deck[q.index];
  const order = [1, 2, 3, 4];
  let seed = (id * 31 + q.index + 13) * 2654435761;
  for (let i = 3; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const top = `<div class="over">${c.era} · ${list ? "Choose a question" : q.index + 1 + " of " + deck.length}</div><h1 tabindex="-1">${c.name}</h1>`;
  if (list)
    return (
      top +
      button("continue", "Back to question") +
      deck
        .map((v, i) =>
          button(
            "studyGo" + i,
            (q.seen.includes(i) ? "✓ " : "") + v[0],
            "archive",
          ),
        )
        .join("")
    );
  return (
    top +
    `<section class="question bach"><h2>${card[0]}</h2>${q.answer < 0 ? "" : feedback(card[1], q.answer ? card[q.answer] : undefined) + "<p>" + card[5] + "</p>"}</section>` +
    (q.answer < 0
      ? order.map((n) => button("studyPick" + n, card[n])).join("") +
        button("studyPick0", "Show me", "plain")
      : button(
          "studyNext",
          q.index === deck.length - 1 ? "Start over" : "Next",
          "primary",
        )) +
    button("composers", "Choose another composer") +
    button("studyList", "Choose a question", "plain") +
    button(
      "studyBrowse",
      q.browse ? "Return to questions" : "Just browse",
      "plain",
    ) +
    (c.name === "Johann Sebastian Bach"
      ? button("bach", "Bach’s violin · 18 cards")
      : "")
  );
}
