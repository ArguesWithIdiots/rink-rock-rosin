import {
  rockDecks,
  rockYears,
  general,
  guitar,
  finishes,
  type Rock,
} from "../game/rock.ts";
import { feedback } from "./challenges.ts";
export const vinyl = `<svg viewBox="0 0 130 110" aria-hidden="true"><rect x="14" y="11" width="85" height="85" rx="4" fill="#9e453c" transform="rotate(-9 56 52)"/><path d="M14 44L98 31M15 52L99 39M16 60L100 47" stroke="#f8c779" stroke-width="6"/><circle cx="74" cy="57" r="49" fill="#212835"/>${[27, 32, 37, 42, 46].map((r) => `<circle cx="74" cy="57" r="${r}" fill="none" stroke="#515967"/>`).join("")}<path d="M74 57L44 23A46 46 0 0 1 65 12L74 57L104 91A46 46 0 0 1 83 102Z" fill="#ffffff25"/><circle cx="74" cy="57" r="20" fill="#e68648"/><circle cx="74" cy="57" r="13" fill="#ffc778"/><circle cx="74" cy="57" r="4" fill="#202728"/></svg>`;
const btn = (action: string, label: string, cls = "", attrs = "") =>
  `<button data-action="${action}" class="${cls}" ${attrs}>${label}</button>`;
const heading = (name: string, sub: string) =>
  `<div class="over">${sub}</div><h1 tabindex="-1">${name}</h1>`;
export function bands(r: Rock) {
  return (
    heading("Artist trivia", "Classic Rock · 1965–1979") +
    rockDecks
      .slice(0, general)
      .map((d, i) =>
        btn(
          "band" + i,
          `${d.name}<small>${r.progress[i].seen.length} / ${d.cards.length}</small>`,
          "band",
        ),
      )
      .join("")
  );
}
export function rockQuiz(r: Rock) {
  const id = r.current,
    q = r.progress[id],
    d = rockDecks[id],
    card = d.cards[q.index],
    offset = (id * 7 + q.index * 5 + Math.floor(q.index / 3) + 1) % 3;
  return (
    heading(d.name, `Classic Rock · ${q.index + 1} of ${d.cards.length}`) +
    (id === general
      ? `<details class="years"><summary>Choose a year · 1965–1979</summary><div class="choices">${rockYears
          .map((year) => {
            const first = d.cards.findIndex(([question]) =>
              question.startsWith(year),
            );
            const unseen = d.cards.findIndex(
              ([question], i) =>
                question.startsWith(year) && !q.seen.includes(i),
            );
            return btn(
              "rockCard" + (unseen < 0 ? first : unseen),
              year + (unseen < 0 ? " ✓" : ""),
              "",
              `aria-pressed="${card[0].startsWith(year)}"`,
            );
          })
          .join("")}</div></details>`
      : "") +
    (id === guitar ? instrument(r.design) : "") +
    `<h2>${card[0]}</h2>` +
    (q.answer < 0
      ? [0, 1, 2]
          .map((v) => {
            const n = ((v + offset) % 3) + 1;
            return btn("rockPick" + n, card[n]);
          })
          .join("") + btn("rockPick0", "Show me", "plain")
      : feedback(card[1], q.answer ? card[q.answer] : undefined) +
        btn(
          "rockNext",
          q.index === d.cards.length - 1 ? "Play again" : "Next question",
          "primary",
        )) +
    (id < general
      ? btn("bands", "Choose another artist", "plain")
      : id === guitar
        ? btn("custom", "Design this guitar", "plain")
        : "") +
    `<details><summary>Choose a question · ${q.seen.length} viewed</summary>${d.cards.map((c, i) => btn("rockCard" + i, i + 1 + ". " + c[0], "archive")).join("")}</details>`
  );
}
function instrument(d: number[]) {
  const finish = ["#ac2922", "#057a80", "#ed9a22", "#743d76", "#263855"][d[0]],
    guard = ["#fff2ce", "#202630", "#abe0c6"][d[1]];
  return `<svg viewBox="0 0 350 154" role="img" aria-label="${d.map((v, i) => finishes[i][v]).join(", ")} electric guitar"><defs><linearGradient id="lacquer" x2=".25" y2="1"><stop stop-color="#fff" stop-opacity=".48"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-opacity=".35"/></linearGradient><path id="bodyShape" d="M12 77 C8 31 40 12 77 30 C108 45 114 9 155 26 Q167 33 145 39 C119 46 125 60 141 67 L141 87 C112 92 123 113 148 114 Q166 120 143 128 C109 141 103 111 74 124 C42 142 11 122 12 77Z"/></defs>
<g transform="rotate(-7 175 77)"><use href="#bodyShape" fill="${finish}" stroke="#502c24" stroke-width="4"/><use href="#bodyShape" fill="url(#lacquer)"/>
${d[3] === 1 ? '<path d="M55 35L20 79H39L26 113L61 65H43Z" fill="#ffe698"/>' : d[3] === 2 ? '<path d="M32 33L48 127M43 29L59 125" stroke="#ffdf8b" stroke-width="7"/>' : ""}
<path d="M63 52Q117 61 133 39Q112 62 138 67V88Q105 93 126 112L72 101Z" fill="${guard}" stroke="#312723"/>
<path d="M277 66L321 55Q344 50 338 75L305 81L277 88Z" fill="#d09553" stroke="#643d29" stroke-width="2"/>
<path d="M118 63L287 67V87L118 91Z" fill="#432a25"/>
${Array.from({ length: 15 }, (_, i) => {
  const x = 121 + 6 * i + 0.35 * i * i;
  return `<path d="M${x} 65v24" stroke="#c8ad91"/>${i % 2 ? "" : `<g transform="translate(${x + 4} 77)" fill="ivory">${['<circle r="3"/>', '<path d="M-3 0L0 -6L3 0L0 6Z"/>', '<rect x="-2" y="-6" width="5" height="12"/>'][d[2]]}</g>`}`;
}).join("")}
${[60, 80, 102].map((x) => `<rect x="${x}" y="60" width="10" height="34" rx="3" fill="#aba9a4" stroke="#343434" stroke-width="2"/>`).join("")}
${Array.from({ length: 6 }, (_, i) => `<path d="M63 ${66 + i * 4.4}L288 ${70 + i * 2.8}L${295 + i * 7} ${67 - i}" fill="none" stroke="#e5dbc5" stroke-width=".7"/><circle cx="${295 + i * 7}" cy="${67 - i}" r="3" fill="#58504a"/>`).join("")}<circle cx="82" cy="111" r="5" fill="#fff5d6"/><circle cx="99" cy="114" r="5" fill="#fff5d6"/></g></svg>`;
}
export function custom(r: Rock) {
  const saved = r.saved.some((d) => d.join() === r.design.join());
  return (
    heading("Guitar studio", "Classic Rock") +
    `<div class="instrument">${instrument(r.design)}</div>` +
    finishes
      .map(
        (opts, i) =>
          `<fieldset><legend>${["Body finish", "Pickguard", "Fret markers", "Detail"][i]}</legend><div class="choices">${opts.map((o, v) => btn("spec" + i + "-" + v, o, "", `aria-pressed="${r.design[i] === v}"`)).join("")}</div></fieldset>`,
      )
      .join("") +
    btn(
      saved ? "collection" : "keepGuitar",
      saved ? "Saved · View collection" : "Keep this guitar",
      "primary",
    )
  );
}
export function rockCollection(r: Rock) {
  return (
    (r.saved.length
      ? "<h2>Guitar studio</h2>" +
        r.saved
          .map((d, i) =>
            btn("copyGuitar" + i, instrument(d) + "Edit a copy", "guitarCopy"),
          )
          .reverse()
          .join("")
      : "") +
    r.progress
      .map((q, i) =>
        q.seen.length
          ? btn(
              "band" + i,
              rockDecks[i].name + " · " + q.seen.length + " viewed",
            )
          : "",
      )
      .join("")
  );
}
