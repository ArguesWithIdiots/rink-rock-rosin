import { achievement, earn, localDay } from "../game/daily.ts";
import { celebrate, meter } from "./rewards.ts";
import { directory, studyScreen } from "./composers.ts";
import { study, composers } from "../game/composers.ts";
import {
  wordArt,
  words,
  wordList,
  wireWords,
  powerPage,
  powerList,
  boards,
  feedback,
} from "./challenges.ts";
import {
  puzzles,
  choose,
  nextTarget,
  shuffle,
  submit,
  hint,
  state as wordState,
  entries,
} from "../game/words.ts";
import { move, solutions, power } from "../game/power.ts";
let puzzleMessage = "";
import {
  expanded,
  archive,
  change,
  titles,
  guides,
  extras,
  canvas,
} from "./expanded.ts";
import { buy, balance, owns, pieces as catalog } from "../game/shop.ts";
import { shop, library as musicLibrary } from "./shop.ts";
import {
  controls,
  showPlayer,
  listen,
  stop,
  preview,
  endPreview,
} from "./player.ts";
import { bind, draw, surface, type Stroke } from "../game/sculpt.ts";
import { type Deck } from "../game/extra.ts";
import { distance } from "../game/game.ts";
import "./style.css";
import { bands, custom, rockQuiz, rockCollection, vinyl } from "./rock.ts";
import { earScreen, startEar, earAction, silence } from "./ear.ts";
import { general, guitar, rockDecks } from "../game/rock.ts";
let rockShop = false;
import {
  plays,
  cards,
  parts,
  pass,
  solution,
  reveal,
  defaults,
  draft,
  press,
  edit,
  finish,
  fresh,
  type State,
} from "../game/game.ts";
import { svg, rink, program, art, tile } from "../art/index.ts";
import { backups } from "./backup.ts";
import { read, write } from "../storage/index.ts";
import * as offline from "../offline/index.ts";
const view = document.querySelector<HTMLElement>("#view")!,
  notice = document.querySelector<HTMLElement>("#notice")!,
  status = document.querySelector<HTMLElement>("#status")!;
let s: State = fresh(),
  page = "home",
  activity = "",
  previous = "home",
  temporary = false,
  busy = false,
  revision = 0,
  failed = false,
  limit = 12;
const labels = [
  "Read the ice",
  "Bach’s violin",
  "Violin relief",
  ...titles,
  "Power play",
  "Word circle",
  "Composer study",
];
const modes = ["rink", "bach", "clay", ...extras, "power", "words", "study"];
const icon = (d: string) =>
  svg(
    "0 0 24 24",
    `<path d="${d}" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9"/>`,
  );
const arrow = icon("M9 6l6 6-6 6"),
  book = icon("M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21");
const gear = icon(
  "M10 2h4l.6 2.4 2 .9 2.2-1.1 2.8 3-1.3 2 .7 1.6 2 .5v3.3l-2.4.5-.9 1.7 1 2-3 2.6-2-1.2-1.7.6-.6 2.2H10l-.6-2.4-1.8-.8-2.2 1-2.6-2.9 1.3-2-.8-1.9-2.2-.5V10l2.3-.6.9-1.8-1-2 2.9-2.5 2.1 1.2 1.3-.4ZM15.6 12a3.6 3.6 0 1 0-7.2 0 3.6 3.6 0 1 0 7.2 0",
);
const button = (action: string, label: string, cls = "", attrs = "") =>
  `<button data-action="${action}" class="${cls}" ${attrs}>${label}</button>`;
const plain = (a: string, t: string) => button(a, t, "plain");
const primary = (a: string, t: string) => button(a, t, "primary");
const row = (html: string) => `<div class="row">${html}</div>`;
const title = (text: string, over = "") =>
  `${over ? `<div class="over">${over}</div>` : ""}<h1 tabindex="-1">${text}</h1>`;
const nav = () =>
  `<nav>${plain("home", icon("M15 6l-6 6 6 6") + "Home")}${plain("pause", icon("M9 5v14M15 5v14") + "Pause")}</nav>`;
const done = plain("home", "Done"),
  help = plain("help", "How to play"),
  show = plain("show", "Show me");
const offlineLine = '<div id="offline" role="status"></div>';
const motion = () =>
  !s.prefs.still && !matchMedia("(prefers-reduced-motion: reduce)").matches;
function home() {
  const shelves = [
    [
      "Hockey",
      [
        ["power", "Power play"],
        ["hockeyMenu", "Hockey trivia"],
        ["logic", "Shootout logic"],
      ],
    ],
    [
      "Classical",
      [
        ["composers", "Composer trivia"],
        ["shopHome", "Music shop"],
        ["bach", "Bach’s violin"],
        ["concert", "Classical trivia"],
        [
          "clay",
          s.clay.started && !s.clay.done ? "Continue violin" : "Violin relief",
        ],
        ["classEar", "Ear training"],
      ],
    ],
    [
      "Classic Rock",
      [
        ["bands", "Artist trivia"],
        ["rockShop", "Music shop"],
        ["electric", "Electric guitar"],
        ["rockGeneral", "Rock trivia"],
        ["custom", "Guitar studio"],
        ["rockEar", "Ear training"],
      ],
    ],
    [
      "Clay studio",
      [
        [
          "workshop",
          s.workshop.strokes.length ? "Continue sculpting" : "Open studio",
        ],
      ],
    ],
    [
      "Words",
      [
        ["words", "Word circle"],
        ["library", "Puzzle library"],
      ],
    ],
  ] as const;
  return `<section class="home"><header>${button("dark", s.prefs.dark ? icon("M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0") : icon("M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"), "themeSwitch", `aria-label="Dark mode" aria-pressed="${s.prefs.dark}" title="Dark mode"`)}<div class="ornament" aria-hidden="true">✦</div><h1 tabindex="-1">Rink, Rock, <em>and</em> Rosin</h1></header>
<div class="activities">${shelves.map(([name, items], i) => `<section class="shelf ${["rink", "bach", "rock", "clay", "words"][i]}"><div class="art">${[art[0], art[1], vinyl, art[2], wordArt][i]}<h2>${name}</h2></div><div>${items.map(([a, t]) => button(a, t + arrow, "shelfLink")).join("")}</div></section>`).join("")}</div>
${button("collection", book + "My collection", "collection")}
<div class="row">${plain("settings", gear + "Settings")}${controls}</div>${offlineLine}${button("update", "Update now", "primary", 'id="update" hidden')}</section>`;
}
const levelNames = ["Find a pass", "Set up a shot", "Read both lanes"];
const label = (v: string) => v[0].toUpperCase() + v.slice(1);
function hockey(animate: boolean) {
  const p = plays.find((p) => p.id === s.ice.id)!,
    { selected, lanes } = s.ice,
    win = solution(p) === selected;
  const side = selected ? label(selected) : "";
  const target = p.receivers.find((r) => r.id === selected);
  const blocked =
    target && p.defenders.some((d) => distance(d, p.start, target.at) <= 8);
  const remaining = plays.some(
    (v) => v.level === p.level && !s.book.includes(v.id),
  );
  const msg = win
    ? side + " was open all the way to the net."
    : selected
      ? blocked
        ? `The ${selected} pass is blocked.`
        : "The pass gets through. The shot is blocked."
      : lanes
        ? "Solid lines are passes. Dashed lines are shots."
        : [
            "",
            "The square blocks the pass.",
            "Both passes are clear. Look at the shot.",
            "Find a clear pass and a clear shot.",
          ][p.level];
  return (
    nav() +
    title(
      win
        ? "Clear to the net"
        : ["", "Who’s open?", "Who can shoot?", "Who can score?"][p.level],
      `Play ${plays.indexOf(p) + 1} of 12 · ${levelNames[p.level - 1]}`,
    ) +
    `<div class="board">${rink(p, selected, lanes, animate)}${selected ? "" : p.receivers.map(({ at, id }) => button(id, "", "target", `aria-label="Pass ${id}" tabindex="-1" aria-hidden="true" data-x="${at[0]}" data-y="${at[1]}"`)).join("")}</div>
 <p class="message" role="status">${msg}</p>` +
    (win
      ? `${remaining ? primary("another", "Another play") : ""}${row(button("replay", "Replay") + done)}`
      : selected
        ? primary("replay", "Try again") + show
        : row(p.receivers.map((r) => primary(r.id, label(r.id))).join("")) +
          row(plain("lanes", lanes ? "Hide lanes" : "Show the lanes") + show)) +
    button("choose", "Choose a play") +
    plain("power", "Power play") +
    help
  );
}
const works: Record<number, string> = {
  1001: "Sonata No. 1 in G minor",
  1004: "Partita No. 2 in D minor",
  1006: "Partita No. 3 in E major",
  1002: "Partita No. 1 in B minor",
  1003: "Sonata No. 2 in A minor",
  1005: "Sonata No. 3 in C major",
  1043: "Concerto for two violins in D minor",
};
function note(c: (typeof cards)[number], answer = -1) {
  return `<div class="note">${feedback(c.answer, c.choices[answer])}<p>${c.note}</p><small>${works[c.bwv]} · BWV ${c.bwv}</small></div>`;
}
function bach() {
  const c = cards.find((c) => c.id === s.music.id)!,
    i = cards.indexOf(c),
    fav = s.favorites.includes(c.id);
  return (
    nav() +
    title("Bach’s violin", `Program card ${i + 1} of ${cards.length}`) +
    `<div class="program">${program}</div>` +
    (s.music.reveal
      ? note(c, s.music.answer) +
        row(
          button(
            "keep",
            fav ? "★ Kept" : "☆ Keep card",
            "",
            `aria-pressed="${fav}"`,
          ) +
            primary("nextCard", i === cards.length - 1 ? "Start over" : "Next"),
        ) +
        done
      : `<h2>${c.prompt}</h2>` +
        c.choices.map((v, i) => button("answer" + i, v)).join("") +
        show) +
    button("violinIndex", "Choose a card") +
    button("composers", "Explore composers") +
    help
  );
}
function option(i: number, n: number) {
  return svg(
    "0 0 90 46",
    i === 0
      ? `<rect x="13" y="3" width="64" height="40" rx="12" fill="${n ? "#983919" : "#de8c39"}" stroke="#743416" stroke-width="2"/><path d="M16 18q10-8 30-3t30-2M14 24q14-8 32-3t30-2M14 32q9-6 30-4t32-2" stroke="#ffcf86" opacity=".6" fill="none"/>`
      : i === 1
        ? `<g stroke="#803d24" stroke-width="2" fill="#efaf83"><rect x="14" y="3" width="62" height="40" rx="9"/>${n ? '<rect x="19" y="8" width="52" height="30" rx="5"/>' : ""}</g>`
        : `<path d="M39 3V40M32 3V40M46 3V40M53 3V40" stroke="#774224" stroke-width="3"/><path d="${n ? "M12 33L76 11" : "M65 3V42"}" stroke="#12695d" stroke-width="5"/>`,
  );
}
function studio(animate: boolean) {
  const d = s.clay,
    i = d.step,
    t = parts[i];
  if (d.done)
    return (
      nav() +
      title(temporary ? "Violin complete" : "Your keepsake") +
      `<div class="mat">${tile(d)}</div>` +
      primary("home", "Done") +
      button("new", "New violin") +
      button("copy", "Make a copy")
    );
  return (
    nav() +
    title(t.label, `Clay studio · Step ${i + 1} of 3`) +
    `<button class="mat" data-action="press" aria-label="Press clay on the violin tile">${tile(d, animate)}</button><span class="sr">${d.marks.length} impression${d.marks.length === 1 ? "" : "s"}</span>` +
    (d.marks.length >= 48
      ? "<p>48 impressions. Smooth to start again.</p>"
      : "") +
    `<div class="tools">${button("press", "Press clay", "", d.marks.length >= 48 ? "disabled" : "") + button("undo", "Undo", "", d.history.length ? "" : "disabled") + button("smooth", "Smooth", "", d.marks.length ? "" : "disabled")}</div>` +
    row(
      t.choices
        .map((name, n) =>
          button(
            "part" + n,
            option(i, n) + name,
            "option",
            `aria-pressed="${d.choices[i] === n}"`,
          ),
        )
        .join(""),
    ) +
    row(
      (i ? plain("back", "Back") : "") +
        primary("step", i === 2 ? "Keep my piece" : "Next"),
    ) +
    help
  );
}
function collection() {
  const pieces = Object.values(s.pieces).reverse();
  return (
    plain("home", "‹ Home") +
    title("My collection") +
    (s.workshop.saved.length
      ? "<h2>Clay reliefs</h2>" +
        s.workshop.saved
          .map((_, i) => canvas(i))
          .reverse()
          .join("")
      : "") +
    archive(s, "trivia") +
    archive(s, "concert") +
    rockCollection(s.rock) +
    (Object.values(s.studies.progress).some((q) => q.seen.length)
      ? "<h2>Composer notes</h2>" +
        Object.entries(s.studies.progress)
          .map(([id, q]) =>
            q.seen.length
              ? button(
                  "artist" + id,
                  composers[Number(id)].name +
                    " · " +
                    q.seen.length +
                    " viewed",
                )
              : "",
          )
          .join("")
      : "") +
    "<h2>Playbook</h2>" +
    (s.power.done.length
      ? '<div class="choices">' +
        s.power.done
          .map((i) => button("setup" + i, "Power play " + (i + 1)))
          .join("") +
        "</div>"
      : "") +
    (s.book
      .map((id) => {
        const p = plays.find((v) => v.id === id)!;
        return `<figure><div class="board">${rink(p, solution(p))}</div><figcaption>Play ${plays.indexOf(p) + 1} · Pass ${solution(p)}</figcaption></figure>`;
      })
      .join("") || "<p>Finish a play to keep its diagram.</p>") +
    "<h2>Bach album</h2>" +
    (s.album
      .map((id) => {
        const c = cards.find((c) => c.id === id)!;
        return `<article>${s.favorites.includes(id) ? "★ Favorite" : ""}<div class="program">${program}</div>${note(c)}</article>`;
      })
      .join("") || "<p>Reveal a card to keep its note.</p>") +
    "<h2>Clay keepsakes</h2>" +
    (pieces
      .slice(0, limit)
      .map((p) => `<div class="mat">${tile(p)}</div>`)
      .join("") || "<p>Keep a violin to see it here.</p>") +
    (pieces.length > limit ? button("more", "More") : "") +
    done
  );
}
const preferences = {
  dark: "Dark mode",
  quiet: "Mute success sounds",
  large: "Larger text",
  contrast: "Increased contrast",
  still: "Still motion",
  stack: "Stacked choices",
  left: "Secondary controls on left",
};
function settings() {
  return (
    plain("return", "‹ Back") +
    title("Settings") +
    button("backup", "Backup & recovery") +
    `<p>Finish a grid, solve a play or lineup, keep a creation, or get four different trivia questions right for one point. A repeat solve counts once per day. Reach five points today. Spend points in the Music shop. Lifetime rewards unlock at 25 and 50 points.</p>` +
    Object.entries(preferences)
      .map(([k, label]) =>
        button(
          k,
          label,
          "setting",
          `aria-pressed="${s.prefs[k as keyof typeof defaults]}"`,
        ),
      )
      .join("") +
    `<aside><h2>Preview</h2>${row("<span>Left</span><span>Right</span>")}</aside>` +
    button("defaults", "Restore display defaults") +
    "<h2>Offline play</h2>" +
    offlineLine +
    (window.isSecureContext
      ? button("check", "Check offline readiness")
      : "<p>Offline installation requires HTTPS.</p>") +
    "<p>Progress is saved in this browser. Before switching phones or clearing site data, save a backup file or check your desktop backup.</p>" +
    plain("return", "Back")
  );
}
const instructions = [
  "Read both halves of the play. A square can cut off the pass or block the shot. Tap a teammate or a position. Choose a play to switch sets at any time.",
  "Choose an answer or tap Show me. The program note goes into your album either way. Keep card marks a favorite.",
  "Choose a finish, border and bow. Tap the clay or use Press clay to leave an impression. Smooth clears all impressions. Undo reverses your last change. On the final step, choose Keep my piece.",
  ...guides,
  "Start at the point (P). Pass to a different numbered skater each time. A red circle intercepts any line touching it. After each pass the defense slides eight units toward the receiver’s side, up to twelve units from its starting position. Cross the center line on the final pass to beat the goalie, then shoot through a clear lane. Undo backs up one pass. Practice opens the original diagrams.",
  "Trace a word on the circle and lift your finger, or tap letters and press Enter. Each tile works once per word. Slide back one tile to undo. Use the same letters for the whole grid. Find words in any order. Skip moves the highlight. Shuffle rearranges the same tiles. Other dictionary words of three or more letters go into your bonus list. Finish the entire grid for one point. Hint uncovers one letter. Use the library to change puzzles without losing progress.",
  "Explore the composer’s life and music, or use Just browse to read the notes. Each composer keeps a separate place. Choose another composer to switch eras or explore another body of work.",
];
function screen(action: string) {
  if (extras.includes(page)) return nav() + expanded(s, page) + help;
  switch (page) {
    case "bands":
      return plain("home", "‹ Home") + bands(s.rock);
    case "rockQuiz":
      return plain("home", "‹ Home") + rockQuiz(s.rock);
    case "custom":
      return plain("home", "‹ Home") + custom(s.rock);
    case "ear":
      return plain("home", "‹ Home") + earScreen();
    case "tracks":
      return (
        plain("backTracks", "‹ Back") +
        title("Music shop", rockShop ? "Classic Rock" : "Piano collection") +
        shop(s, rockShop)
      );
    case "myMusic":
      return (
        plain("returnShop", "‹ Music shop") +
        title(
          "My music",
          action === "purchase" ? catalog[offer].name + " unlocked" : "",
        ) +
        plain("backTracks", "Back to game") +
        musicLibrary(s)
      );
    case "offer": {
      const piece = catalog[offer];
      return (
        title("Unlock this piece?", piece.composer) +
        `<section class="record"><h2>${piece.name}</h2><p>Spend ${piece.cost} points and keep ${balance(s) - piece.cost} available.</p></section>` +
        primary("purchase", "Spend " + piece.cost + " points") +
        button("returnShop", "Cancel")
      );
    }
    case "composers":
      return plain("home", "‹ Home") + directory(s.studies) + done;
    case "study":
    case "studyList":
      return nav() + studyScreen(s.studies, page === "studyList") + help;
    case "violinIndex":
      return (
        title("Bach’s violin", "Choose a card") +
        plain("continue", "Back") +
        cards
          .map((c, i) =>
            button(
              "violinCard" + i,
              (s.album.includes(c.id) ? "✓ " : "") + c.prompt,
              "archive",
            ),
          )
          .join("")
      );
    case "words":
      return nav() + words(s.words, puzzleMessage) + help;
    case "library":
      return wordList(s.words) + done;
    case "power":
      return nav() + powerPage(s.power, puzzleMessage) + help;
    case "setups":
      return powerList(s.power) + done;
    case "topics":
      return (
        title(activity === "trivia" ? "Hockey trivia" : "Choose a question") +
        plain("continue", activity === "trivia" ? "Continue playing" : "Back") +
        (activity === "trivia" ? done : "") +
        archive(s, activity as Deck, true)
      );
    case "resetRelief":
      return (
        title("Start fresh?") +
        "<p>This clears the current clay surface and undo history. Your saved pieces stay in the collection.</p>" +
        button("clearConfirmed", "Clear surface") +
        primary("continue", "Cancel")
      );
    case "finished":
      return (
        title(temporary ? "Relief complete" : "Your relief") +
        canvas(s.workshop.saved.length - 1) +
        primary("workshop", "New relief") +
        button("editCopy", "Make a copy") +
        done
      );
    case "rink":
      return hockey(
        motion() && ["left", "middle", "right", "show"].includes(action),
      );
    case "bach":
      return bach();
    case "clay":
      return studio(motion() && action === "press");
    case "help":
      return (
        title("How to play", labels[modes.indexOf(activity)]) +
        `<p>${instructions[modes.indexOf(activity)]}</p>` +
        primary("continue", "Continue")
      );
    case "pause":
      return (
        title("Paused", labels[modes.indexOf(activity)]) +
        primary("continue", "Continue") +
        button("home", temporary ? "Leave" : "Save and leave") +
        plain("settings", "Settings")
      );
    case "settings":
      return settings();
    case "collection":
      return collection();
    case "choose":
      return (
        title("Choose a play") +
        levelNames
          .map(
            (name, j) =>
              "<h2>" +
              name +
              '</h2><div class="choices">' +
              plays
                .map((p, i) =>
                  p.level === j + 1
                    ? button(
                        "play" + i,
                        (s.book.includes(p.id) ? "✓ " : "") + (i + 1),
                      )
                    : "",
                )
                .join("") +
              "</div>",
          )
          .join("") +
        done
      );
    default:
      return home();
  }
}
function render(action = "", stay = false) {
  document.body.className = Object.keys(defaults)
    .filter((k) => s.prefs[k as keyof typeof defaults])
    .join(" ");
  document.documentElement.classList.toggle("night", s.prefs.dark);
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content =
    s.prefs.dark ? "#101d21" : "#fcf8ef";
  meter(s, ["study", "trivia", "concert", "bach", "rockQuiz"].includes(page));
  const scroll = scrollY;
  view.innerHTML =
    screen(action) +
    (page === "home" || page === "ear" || page === "tracks" ? "" : controls);
  showPlayer();
  if (page === "words") wireWords(s.words, (path) => void act("trace", path));
  for (const c of view.querySelectorAll<HTMLCanvasElement>(
    "canvas[data-relief]",
  )) {
    const i = Number(c.dataset.relief);
    if (i === -1)
      bind(c, s.workshop, (stroke) => void act("stroke", undefined, stroke));
    else {
      const piece = s.workshop.saved[i];
      draw(c, surface(piece), piece.color, piece.soft, piece.camera);
    }
  }
  for (const b of view.querySelectorAll<HTMLElement>(".target")) {
    b.style.left = b.dataset.x + "%";
    b.style.top = (Number(b.dataset.y) / 128) * 100 + "%";
  }
  offline.display();
  const focus =
    (stay &&
      view.querySelector<HTMLElement>(
        `[data-action="${action}"]:not(:disabled)`,
      )) ||
    view.querySelector("h1")!;
  focus.focus({ preventScroll: true });
  window.scrollTo(0, stay ? scroll : 0);
  if (page === "workshop" && /^(tool|brush|repeat|color|place)/.test(action)) {
    const surface = view.querySelector("canvas")!;
    if (surface.getBoundingClientRect().top < 0)
      surface.scrollIntoView({ block: "start" });
  }
}
function play(id: string) {
  s.ice = { id, lanes: false, selected: "" };
  page = "rink";
}
let beforeTracks = "home",
  offer = -1;
async function act(a: string, position?: number[], stroke?: Stroke) {
  if (a === "listen") {
    void listen(s.track);
    return;
  }
  if (busy) return;
  if (a === "backup" && page === "settings") {
    await backups(s, temporary, (next) => {
      stop();
      s = next;
      revision = s.revision;
      page = "home";
      activity = "";
      previous = "home";
      render();
      status.textContent = "Progress restored.";
    });
    return;
  }
  if (a === "pause") stop();
  if (a === "retryOffline" || a === "check") {
    void offline.setup(a === "retryOffline");
    return;
  }
  if (a === "update") {
    if (!failed) offline.update();
    return;
  }
  if (a === "temporary") {
    temporary = true;
    failed = false;
    view.inert = false;
    notice.textContent = "This session won’t be saved";
    render();
    return;
  }
  if (failed && a !== "retry") return;
  let stay = false,
    msg = "";
  const d = s.clay,
    h = s.ice,
    m = s.music;
  const w = s.words,
    p = s.power,
    board = boards[p.index];
  const n = Number(a.match(/\d+$/)?.[0]);
  let wordKey = "",
    wordSuccess = false,
    invalid = false;
  puzzleMessage = "";
  if (page === "ear" && !/^(hear|refKey|guess|earLevel|earNext)/.test(a))
    silence();
  if (page === "tracks" && /^sample[0-9]+$/.test(a) && catalog[n]) {
    preview(n);
    return;
  }
  if (page === "tracks" && !/^track[0-9]+$/.test(a)) endPreview();
  const r = s.rock,
    q = r.progress[r.current];
  if (a === "classEar" || a === "rockEar") {
    stop();
    startEar(a === "rockEar");
    page = "ear";
  } else if (
    page === "ear" &&
    /^(hear|refKey|guess|earLevel|earNext)/.test(a)
  ) {
    const result = earAction(a, n);
    if (result === "audio") return;
    if (result === "point") wordKey = "ear-" + s.revision;
    wordSuccess = result === "correct";
    stay = a.startsWith("guess");
  } else if (a === "bands" || a === "custom") page = a;
  else if (a === "rockGeneral" || a === "electric" || /^band[0-9]+$/.test(a)) {
    r.current = a === "electric" ? guitar : a === "rockGeneral" ? general : n;
    page = "rockQuiz";
  } else if (
    page === "rockQuiz" &&
    a.startsWith("rockPick") &&
    q.answer === -1
  ) {
    q.answer = n;
    if (!q.seen.includes(q.index)) q.seen.push(q.index);
    if (n === 1)
      wordKey = "studyRock-" + rockDecks[r.current].name + "-" + q.index;
  } else if (
    page === "rockQuiz" &&
    (a === "rockNext" || a.startsWith("rockCard"))
  ) {
    q.index =
      a === "rockNext" ? (q.index + 1) % rockDecks[r.current].cards.length : n;
    q.answer = -1;
  } else if (a.startsWith("copyGuitar")) {
    r.design = r.saved[n].slice();
    page = "custom";
  } else if (page === "custom" && a.startsWith("spec")) {
    r.design[Number(a[4])] = n;
    stay = true;
  } else if (
    page === "custom" &&
    a === "keepGuitar" &&
    !r.saved.some((d) => d.join() === r.design.join())
  ) {
    r.saved.push(r.design.slice());
    wordKey = "guitar-" + r.design.join("-");
    stay = true;
    msg = "Guitar saved to My collection.";
  } else if (
    page === "tracks" &&
    /^offer[0-9]+$/.test(a) &&
    catalog[n] &&
    balance(s) >= catalog[n].cost &&
    !s.purchases.includes(catalog[n].file)
  ) {
    offer = n;
    page = "offer";
  } else if (page === "offer" && a === "purchase") {
    if (!buy(s, offer)) return;
    msg = catalog[offer].name + " unlocked.";
    page = "myMusic";
  } else if (a === "myMusic") page = "myMusic";
  else if (
    a === "returnShop" ||
    a === "tracks" ||
    a === "shopHome" ||
    a === "rockShop"
  ) {
    if (a !== "returnShop")
      rockShop =
        a === "rockShop" ||
        (a === "tracks" && ["bands", "rockQuiz", "custom"].includes(page));
    if (!["tracks", "offer", "myMusic"].includes(page)) beforeTracks = page;
    page = "tracks";
  } else if (a === "backTracks") {
    page = beforeTracks;
    if (page === "ear") stop();
  } else if (/^track[0-9]+$/.test(a) && owns(s, n)) {
    s.track = n;
    void listen(n, true);
    stay = true;
  } else if (a === "hockeyMenu") {
    activity = "trivia";
    page = "topics";
  } else if (a === "composers" || a === "studyList" || a === "violinIndex")
    page = a;
  else if (/^era\d+$/.test(a)) {
    s.studies.era = n - 1;
    stay = true;
  } else if (a.startsWith("artist")) {
    s.studies.artist = n;
    activity = page = "study";
  } else if (a.startsWith("study")) {
    study(s.studies, a);
    activity = page = "study";
  } else if (a.startsWith("violinCard")) {
    m.id = cards[n].id;
    m.answer = -1;
    m.reveal = false;
    activity = page = "bach";
  } else if (a === "library") {
    activity = "words";
    page = "library";
  } else if (a === "setups") page = "setups";
  else if (a === "practice") {
    activity = page = "rink";
  } else if (/^setup\d+$/.test(a) || a === "resetSetup" || a === "nextSetup") {
    const index =
      a === "nextSetup"
        ? (p.index + 1) % boards.length
        : a === "resetSetup"
          ? p.index
          : n;
    s.power = { ...power(), index, done: p.done };
    activity = page = "power";
  } else if (
    /^passTo\d+$/.test(a) ||
    ["shoot", "undoPass", "assist", "paths"].includes(a)
  ) {
    stay = true;
    if (a === "paths") p.lanes = !p.lanes;
    else if (a === "undoPass") p.path.pop();
    else if (a === "assist") {
      const route = solutions(board, p.path)[0];
      msg = route
        ? route.length === p.path.length
          ? "The shooting lane is clear. Take the shot."
          : "Try skater " + route[p.path.length] + " next."
        : "This route closes off the shot. Undo a pass.";
    } else msg = move(p, board, a === "shoot" ? 0 : n);
    puzzleMessage = msg;
  } else if (/^grid\d+$/.test(a) || a === "repeatGrid" || a === "nextGrid") {
    let index = n;
    if (a === "repeatGrid") {
      index = w.index;
      delete w.boards[index];
    }
    if (a === "nextGrid") {
      index = (w.index + 1) % puzzles.length;
      for (
        let count = 0;
        count < puzzles.length &&
        w.boards[index]?.found.length === entries(puzzles[index].grid).length;
        count++
      )
        index = (index + 1) % puzzles.length;
    }
    choose(w, index);
    activity = page = "words";
  } else if (
    /^letter\d+$/.test(a) ||
    ["skipWord", "erase", "shuffle", "submit", "trace", "wordHint"].includes(a)
  ) {
    stay = true;
    if (a === "skipWord") nextTarget(w);
    else if (a === "erase") w.selection.pop();
    else if (a === "shuffle") {
      shuffle(w);
    } else if (a === "wordHint") {
      w.selection = [];
      msg = hint(w);
    } else if (a === "submit" || a === "trace") {
      const before = wordState(w),
        count = before.found.length,
        extra = before.bonus.length;
      msg = submit(w, position);
      const after = wordState(w);
      wordSuccess = after.found.length > count || after.bonus.length > extra;
      if (after.won && wordSuccess) wordKey = "grid" + w.index;
      invalid = !wordSuccess && !msg.includes("already");
      if (wordState(w).won) stay = false;
    } else if (w.selection.at(-1) === n) w.selection.pop();
    else if (!w.selection.includes(n)) w.selection.push(n);
    puzzleMessage = msg;
  } else if (a.startsWith("open")) {
    const key = a.startsWith("opentrivia") ? "trivia" : "concert";
    const q = s[key];
    if (page === "topics" && key === "trivia") q.browse = false;
    q.index = Number(a.slice(4 + key.length));
    q.answer = page === "collection" || q.browse ? 0 : -1;
    if (q.answer === 0 && !q.seen.includes(q.index)) q.seen.push(q.index);
    page = activity = key;
  } else if (
    (page === "settings" && a in preferences) ||
    (page === "home" && a === "dark")
  ) {
    const k = a as keyof typeof defaults;
    s.prefs[k] = !s.prefs[k];
    stay = true;
  } else if (modes.includes(a)) {
    activity = page = a;
  } else
    switch (a) {
      case "home":
      case "pause":
      case "help":
      case "collection":
      case "choose":
      case "resetRelief":
      case "topics":
        page = a;
        break;
      case "continue":
        page = activity;
        break;
      case "settings":
        previous = page;
        page = a;
        break;
      case "return":
        page = previous;
        break;
      case "defaults":
        s.prefs = { ...defaults };
        break;
      case "more":
        limit += 12;
        stay = true;
        break;
      case "lanes":
        h.lanes = !h.lanes;
        stay = true;
        msg = h.lanes
          ? "Solid lines are passes. Dashed lines are shots."
          : "Shot lines hidden";
        break;
      case "middle":
      case "left":
      case "right":
        pass(s, a);

        break;
      case "show":
        if (page === "rink")
          pass(s, solution(plays.find((p) => p.id === h.id)!));
        else {
          m.answer = -1;
          reveal(s);
        }
        break;
      case "another":
        play(
          plays.find(
            (p) =>
              p.level === plays.find((v) => v.id === h.id)!.level &&
              !s.book.includes(p.id),
          )!.id,
        );
        break;
      case "replay":
        play(h.id);
        break;
      case "answer0":
      case "answer2":
      case "answer3":
      case "answer1": {
        const card = cards.find((c) => c.id === m.id)!;
        if (card.choices[n]) {
          m.answer = n;
          reveal(s);
        }
        break;
      }
      case "keep":
        s.favorites = s.favorites.includes(m.id)
          ? s.favorites.filter((id) => id !== m.id)
          : [...s.favorites, m.id];
        stay = true;
        break;
      case "nextCard":
        m.id =
          cards[(cards.findIndex((c) => c.id === m.id) + 1) % cards.length].id;
        m.reveal = false;
        m.answer = -1;
        break;
      case "press":
        press(d, position?.[0], position?.[1]);
        stay = true;
        msg = `${d.marks.length} impression${d.marks.length === 1 ? "" : "s"}`;
        break;
      case "smooth":
        edit(d, (p) => (p.marks = []));
        stay = true;
        msg = "Clay smoothed";
        break;
      case "undo":
        Object.assign(d, d.history.pop());
        stay = true;
        msg = "Last change undone";
        break;
      case "part0":
      case "part1": {
        const n = Number(a.at(-1));
        edit(d, (p) => (p.choices[d.step] = n));
        d.started = true;
        stay = true;
        msg = `${parts[d.step].choices[n]} selected, step ${d.step + 1} of 3`;
        break;
      }
      case "back":
        d.step--;
        break;
      case "step":
        d.started = true;
        if (d.step === 2) finish(s);
        else d.step++;
        break;
      case "new":
      case "copy":
        s.clay = draft(a === "copy" ? d : undefined);
        s.clay.started = true;
        break;
      case "editCopy":
        const copy = structuredClone(s.workshop.saved.at(-1)!);
        Object.assign(s.workshop, copy, {
          soft: !!copy.soft,
          tool: copy.soft ? 5 : 0,
          copies: 1,
          redo: [],
        });
        page = "workshop";
        break;
      case "retry":
        break;
      default:
        if (/^play[0-9]+$/.test(a)) play(plays[Number(a.at(-1))].id);
        else {
          const result = change(s, page, a, stroke);
          if (!result) return;
          stay = result.stay;
          msg = result.msg;
          if (a === "saveRelief") page = "finished";
          if (a === "clearConfirmed") page = "workshop";
        }
    }
  if (
    page === "bach" &&
    m.reveal &&
    ["answer0", "answer1", "answer2", "answer3", "show"].includes(a)
  )
    msg = cards.find((c) => c.id === m.id)!.note;
  const key = wordKey || achievement(s, page, a);
  const earned = earn(s, key);
  busy = true;
  view.inert = true;
  s.revision++;
  try {
    if (!temporary) {
      await write(s, revision);
      revision = s.revision;
      notice.innerHTML = "";
    }
    failed = false;
    view.inert = false;
    status.textContent = msg;
  } catch {
    failed = true;
    notice.innerHTML =
      "Couldn’t save. Your changes are still here. Another window may have newer progress." +
      button("retry", "Retry") +
      button("temporary", "Continue without saving");
    notice.querySelector("button")!.focus();
  } finally {
    busy = false;
    view.inert = failed;
  }
  if (!failed) {
    render(a, stay);
    if (key || wordSuccess)
      celebrate(
        s,
        motion(),
        earned,
        ["trivia", "logic", "rink", "power"].includes(page),
      );
    if (invalid) {
      const wheel = view.querySelector(".wheel");
      wheel?.classList.add("invalid");
      if (motion()) {
        wheel?.animate(
          [0, -6, 5, -4, 3, 0].map((x) => ({
            transform: "translateX(" + x + "px)",
          })),
          240,
        );
        navigator.vibrate?.(38);
      }
    }
    if (
      (page === "bach" ||
        page === "concert" ||
        page === "study" ||
        page === "rockQuiz" ||
        page === "ear" ||
        page === "trivia") &&
      view.querySelector(".verdict")
    )
      status.textContent =
        view.querySelector(".verdict")!.textContent +
        " " +
        (view.querySelector(".solution")?.textContent ?? "");
    if (page === "rink" && h.selected)
      status.textContent =
        document.querySelector(".message")?.textContent ?? "";
  }
}
document.addEventListener("click", (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>(
    "button[data-action]",
  );
  if (!b || b.disabled) return;
  let position;
  if (b.classList.contains("mat") && e.detail) {
    const box = b.getBoundingClientRect();
    position = [
      (((e.clientX - box.left) / box.width) * 320 - 32) / 256,
      (((e.clientY - box.top) / box.height) * 260 - 14) / 228,
    ];
  }
  void act(b.dataset.action!, position);
});
async function start() {
  try {
    s = (await read()) ?? s;
    revision = s.revision;
  } catch {
    temporary = true;
    notice.textContent =
      "This session won’t be saved. Local storage is unavailable or the save format is unsupported.";
  }
  render();
  void offline.setup();
}
void start();

function refreshDay() {
  if (!busy && s.daily.day !== localDay())
    meter(s, ["study", "trivia", "concert", "bach", "rockQuiz"].includes(page));
}
document.addEventListener("visibilitychange", refreshDay);
setInterval(refreshDay, 15000);
