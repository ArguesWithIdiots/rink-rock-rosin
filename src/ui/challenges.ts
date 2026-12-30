import { svg } from "../art/index.ts";
import { type Words, state, puzzles, entries } from "../game/words.ts";
import { type Power, positions, goal, solutions } from "../game/power.ts";
import boards from "../../content/power.json" with { type: "json" };
export { boards };
const b = (a: string, t: string, cls = "", attr = "") =>
  `<button data-action="${a}" class="${cls}" ${attr}>${t}</button>`;
const group = (...buttons: string[]) =>
  `<div class="choices">${buttons.join("")}</div>`;
const heading = (t: string, sub: string) =>
  `<div class="over">${sub}</div><h1 tabindex="-1">${t}</h1>`;
export function feedback(correct: string, chosen?: string) {
  if (!chosen) return `<strong>${correct}</strong>`;
  return chosen === correct
    ? `<div class="verdict rightAnswer">✓ Correct · ${correct}</div>`
    : `<div class="verdict wrongAnswer">✕ Incorrect · You chose ${chosen}</div><div class="solution">Correct answer <b>${correct}</b></div>`;
}
export const wordArt = svg(
  "0 0 120 100",
  `<ellipse cx="60" cy="84" rx="51" ry="7" fill="#53756133"/>${["W", "O", "R", "D"].map((ch, i) => `<g transform="translate(${(i % 2) * 41 + 18} ${Math.floor(i / 2) * 38 + 8}) rotate(${[-10, 7, 5, -6][i]} 20 20)"><rect y="4" width="38" height="36" rx="6" fill="#966337"/><rect width="38" height="36" rx="6" fill="#ffebbe" stroke="#9c6b37" stroke-width="1.5"/><text x="19" y="27" text-anchor="middle" font-size="25" font-weight="700" fill="#143b3e">${ch}</text></g>`).join("")}`,
);
export function wordList(w: Words) {
  return (
    heading("Puzzle library", "120 grids · 10 words each") +
    b("continue", "Back to grid") +
    puzzles
      .map(({ rack, grid }, i) =>
        b(
          "grid" + i,
          `${i + 1}. ${rack.split("").join(" ")} <small>${w.boards[i]?.found.length ?? 0} / ${entries(grid).length}</small>`,
          "artist",
          `aria-pressed="${w.index === i}"`,
        ),
      )
      .join("")
  );
}
function coords(i: number, n: number) {
  const a = (2 * Math.PI * i) / n;
  return [50 + 41 * Math.sin(a), 50 - 41 * Math.cos(a)];
}
const trace = (path: number[], n: number) =>
  path.map((i) => coords(i, n).join(",")).join(" ");
export function words(w: Words, msg: string) {
  const { active, grid, known, found, bonus, answers, won } = state(w);
  const n = w.rack.length,
    letters = w.selection.map((i) => w.rack[i]).join("");
  const cells = grid.join("");
  const summary = answers
    .map((a) =>
      a.cells.map((i) => (known.has(i) ? cells[i] : "blank")).join(" "),
    )
    .join(". ");
  return (
    heading("Word circle", `Puzzle ${w.index + 1} of ${puzzles.length}`) +
    `<div class="themeTip"><span>${won ? "All words found" : active.word.length + " letters · " + (active.cells[1] - active.cells[0] === 1 ? "Across" : "Down")}</span><details><summary>★ ${bonus.length} bonus</summary><p>${bonus.join(" · ") || "Other dictionary words of 3 or more letters count here."}</p></details></div><div class="crossword" data-cols="${grid[0].length}" data-rows="${grid.length}" role="img" aria-label="${summary}">${[...cells].map((ch, i) => (ch === "." ? "<i></i>" : `<span class="${known.has(i) ? "filled" : ""} ${!won && active.cells.includes(i) ? "currentCell" : ""}">${known.has(i) ? ch : ""}</span>`)).join("")}</div>
 <div class="wordInfo"><b>${found.length} / ${answers.length}</b><output>${won ? "Grid complete!" : letters || msg || "Swipe or tap letters"}</output></div>` +
    (won
      ? group(
          b("nextGrid", "Next puzzle", "primary"),
          b("repeatGrid", "Replay"),
        )
      : `<div class="wheel">${svg("0 0 100 100", `<polyline points="${trace(w.selection, n)}" stroke="#b67434" stroke-width="3.5" stroke-linejoin="round" fill="none"/>`)}${[...w.rack].map((ch, i) => b("letter" + i, ch, "letter", `data-index="${i}" aria-label="${ch}, tile ${i + 1}" aria-pressed="${w.selection.includes(i)}"`)).join("")}${b("shuffle", "↻", "shuffle", 'aria-label="Shuffle letters"')}</div>` +
        group(
          b("erase", "Undo"),
          b("submit", "Enter", "primary"),
          b("wordHint", "Hint"),
          b("skipWord", "Skip"),
        )) +
    (found.length ? `<p class="found">${found.join(" · ")}</p>` : "") +
    b("library", "Choose a puzzle")
  );
}
export function wireWords(w: Words, send: (path: number[]) => void) {
  const grid = document.querySelector<HTMLElement>(".crossword")!;
  grid.style.gridTemplateColumns = `repeat(${grid.dataset.cols},minmax(0,1fr))`;
  grid.style.width = `min(100%, ${Math.min(34, Math.min(236, Math.max(190, innerHeight - 630)) / Number(grid.dataset.rows)) * Number(grid.dataset.cols)}px)`;
  grid.style.setProperty("--number-cols", grid.dataset.cols!);
  const wheel = document.querySelector<HTMLElement>(".wheel");
  if (!wheel) return;
  const buttons = [...wheel.querySelectorAll<HTMLElement>(".letter")];
  buttons.forEach((el, i) => {
    const [x, y] = coords(i, buttons.length);
    el.style.left = x + "%";
    el.style.top = y + "%";
  });
  let path: number[] = [],
    pointer = -1,
    drag = false;
  function preview() {
    buttons.forEach((el, i) =>
      el.setAttribute("aria-pressed", String(path.includes(i))),
    );
    wheel!
      .querySelector("polyline")!
      .setAttribute("points", trace(path, buttons.length));
    document.querySelector("output")!.textContent =
      path.map((i) => w.rack[i]).join("") || "Swipe or tap letters";
  }
  wheel.onpointerdown = (e) => {
    const el = (e.target as Element).closest<HTMLElement>(".letter");
    if (!el || pointer !== -1) return;
    pointer = e.pointerId;
    path = [Number(el.dataset.index)];
    drag = false;
    el.setPointerCapture(pointer);
  };
  wheel.onpointermove = (e) => {
    if (e.pointerId !== pointer) return;
    const index = buttons.findIndex((el) => {
      const r = el.getBoundingClientRect();
      return (
        Math.hypot(
          e.clientX - r.left - r.width / 2,
          e.clientY - r.top - r.height / 2,
        ) <
        r.width *
          (buttons.length >= 13 ? 0.23 : buttons.length >= 11 ? 0.3 : 0.38)
      );
    });
    if (index < 0 || index === path.at(-1)) return;
    if (index === path.at(-2)) path.pop();
    else if (!path.includes(index)) path.push(index);
    else return;
    drag = true;
    preview();
  };
  wheel.onpointercancel = () => {
    pointer = -1;
    path = [...w.selection];
    preview();
  };
  wheel.onpointerup = (e) => {
    if (e.pointerId !== pointer) return;
    pointer = -1;
    if (drag) {
      e.preventDefault();
      send(path);
    }
  };
  wheel.addEventListener(
    "click",
    (e) => {
      if (drag && e.detail) {
        e.stopPropagation();
        drag = false;
      }
    },
    true,
  );
}
export function powerList(p: Power) {
  return (
    heading("Choose a setup", "Power play") +
    b("continue", "Back to the rink") +
    [2, 3, 4]
      .map(
        (n) =>
          `<h2>${n} passes</h2>` +
          group(
            ...boards.map((v, i) =>
              v.passes === n
                ? b(
                    "setup" + i,
                    (p.done.includes(i) ? "✓ " : "") + (i + 1),
                    "",
                    `aria-pressed="${p.index === i}"`,
                  )
                : "",
            ),
          ),
      )
      .join("")
  );
}
export function powerPage(p: Power, msg: string) {
  const board = boards[p.index],
    { players, passes } = board,
    path = p.path,
    defense = positions(board, path);
  const carrier = path.at(-1) ?? 0,
    full = path.length === passes;
  const prompt = p.won
    ? "Goal! The goalie couldn’t get across."
    : full
      ? "Shoot or revise your passing sequence."
      : `Make ${passes} passes. Cross from one side to the other on the last pass, then shoot.`;
  const seq = [0, ...path],
    targets = full
      ? [goal]
      : players.slice(1).filter((_, i) => !path.includes(i + 1));
  const cx = players[carrier][0];
  const ice = svg(
    "0 0 100 120",
    `<rect x="1" y="1" width="98" height="118" rx="16" fill="#edf9fc" stroke="#477181" stroke-width="1.5"/>
 <path d="M2 98H98" stroke="#8bb4cc" stroke-width="2"/><path d="M3 13H97M50 13V98" stroke="#db988a" stroke-dasharray="3 2"/>
 <path d="M39 12a11 11 0 0 0 22 0" fill="#abd6e2"/><rect x="41" y="4" width="18" height="8" rx="2" stroke="#a33a28" stroke-width="1.5" fill="white"/>
 ${[24, 76].map((x) => `<circle cx="${x}" cy="43" r="15" stroke="#eac0b4" fill="none"/>`).join("")}
 ${p.lanes && !p.won ? targets.map((t) => `<path d="M${players[carrier]}L${t}" stroke="#426575" stroke-dasharray="2 2" fill="none"/>`).join("") : ""}
 <polyline points="${seq
   .map((i) => players[i])
   .concat(p.won ? [goal] : [])
   .join(" ")}" fill="none" stroke="#12695d" stroke-width="1.7"/>
 ${defense.map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="8" fill="#ab371b22" stroke="#b04529" stroke-width=".5"/><rect x="-5" y="-5" width="10" height="10" rx="2" fill="#a83b25"/><path d="M-2.4-2.4l4.8 4.8M2.4-2.4l-4.8 4.8" stroke="white" stroke-width="1.3"/></g>`).join("")}
 ${players.map(([x, y], i) => `<g transform="translate(${x} ${y})"><circle r="7.5" fill="${i === carrier ? "#102f38" : seq.includes(i) ? "#526f77" : "#12695d"}" stroke="${i === carrier ? "#ce8623" : "white"}" stroke-width="1.4"/><text y="2.6" text-anchor="middle" font-size="7.5" font-weight="bold" fill="white">${i || "P"}</text></g>`).join("")}
 <circle r="3" cx="${p.won ? 50 : cx + (cx > 50 ? -7 : 7)}" cy="${p.won ? 8 : players[carrier][1] + 5}" fill="#15252a" stroke="white"/>`,
    `Puck at ${p.won ? "net" : players[carrier]}. Skaters ${players
      .slice(1)
      .map((v, i) => i + 1 + " at " + v)
      .join("; ")}. Defenders at ${defense.join("; ")}. Net at 50,8.`,
  );
  return (
    heading(
      p.won ? "Goal!" : "Power play",
      `Setup ${p.index + 1} of ${boards.length} · ${passes} passes`,
    ) +
    `<div class="board tactical">${ice}${full ? "" : players.map(([x, y], i) => (seq.includes(i) ? "" : b("passTo" + i, "", "target", `data-x="${x}" data-y="${(y * 128) / 120}" aria-label="Pass to ${i}" tabindex="-1" aria-hidden="true"`))).join("")}</div>
 <div class="route">${["Point", ...Array.from({ length: passes }, (_, i) => path[i] ?? "○"), "Net"].join(" → ")}</div><p class="playMsg" role="status">${msg || prompt}</p>` +
    (p.won
      ? group(
          b("nextSetup", "Next setup", "primary"),
          b("resetSetup", "Replay"),
        )
      : (full
          ? b("shoot", "Shoot", "primary")
          : group(
              ...[1, 2, 3, 4].map((n) =>
                b(
                  "passTo" + n,
                  String(n),
                  "primary",
                  path.includes(n) ? "disabled" : "",
                ),
              ),
            )) +
        group(
          b("undoPass", "Undo", "", path.length ? "" : "disabled"),
          b("paths", p.lanes ? "Hide lanes" : "Lanes"),
          b("assist", "Hint"),
        )) +
    group(b("setups", "Choose setup"), b("practice", "Practice")) +
    '<p class="small">Red circles block the puck. Defenders shift toward each receiver. Use each skater once.</p>'
  );
}
