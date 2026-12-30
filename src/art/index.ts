import {
  distance,
  net,
  parts,
  solution,
  type Piece,
  type Play,
} from "../game/game.ts";
export const svg = (box: string, body: string, alt = "") =>
  `<svg viewBox="${box}" ${alt ? `role="img" aria-label="${alt}"` : 'aria-hidden="true"'} xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const repeat = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join("");
let serial = 0;
const body =
  "M46 73 C21 72 14 89 19 107 L16 111 Q31 108 30 123 Q29 136 12 134 L15 139 C-5 171 16 194 50 194 C84 194 105 171 85 139 L88 134 Q71 136 70 123 Q69 108 84 111 L81 107 C86 89 79 72 54 73Z";
function violin(dark = false, double = false, across = false) {
  const id = "wood" + serial++;
  return `<defs><linearGradient id="${id}" x2="1" y2=".3"><stop stop-color="#7b3218"/><stop offset=".26" stop-color="${dark ? "#be5021" : "#f19b3d"}"/><stop offset=".54" stop-color="${dark ? "#803018" : "#be591f"}"/><stop offset=".77" stop-color="${dark ? "#a73d14" : "#e8882b"}"/><stop offset="1" stop-color="#6b2615"/></linearGradient></defs>
<g stroke="#492519" stroke-linejoin="round"><path d="${body}" transform="translate(1 3)" fill="#592416" stroke-width="3"/>
<path d="${body}" fill="url(#${id})" stroke-width="2"/>
<path d="${body}" transform="translate(3 7) scale(.94)" fill="none" stroke="#ffcb75" stroke-width="1.6"/>
${double ? `<path d="${body}" transform="translate(6 14) scale(.88)" fill="none" stroke="#ffdf96" stroke-width="2"/>` : ""}
<path d="M23 149q-12 23 10 33M27 100q-3-12 11-18" fill="none" stroke="#ffdc85" stroke-width="3" opacity=".55"/>
<path d="M44 29L43 77H57L56 29Z" fill="#d98636"/>
<rect x="44" y="7" width="12" height="33" rx="5" fill="#91451f"/>
<circle cx="50" cy="8" r="6" fill="#d37329" stroke-width="2"/><circle cx="50" cy="7" r="3" fill="#783214"/>
${repeat(4, (i) => `<path d="M50 ${16 + i * 6}h${i % 2 ? 11 : -11}" stroke-width="3"/><ellipse cx="${i % 2 ? 62 : 38}" cy="${16 + i * 6}" rx="4" ry="3" fill="#2c231e"/>`)}
<path d="M45 34H55L60 117H40Z" fill="#282625"/><path d="M45 192L40 151H60L55 192Z" fill="#292526"/>
<path d="M37 138L39 130Q50 126 61 130L63 138L58 137Q50 131 42 137Z" fill="#ffdb8d"/>
${repeat(2, (i) => `<g transform="${i ? "translate(100 0) scale(-1 1)" : ""}" fill="none" stroke="#341f18" stroke-width="2.9" stroke-linecap="round"><path d="M35 119q-4-6-1 7l-3 14q-2 8-5 3M30 132h6"/></g>`)}
${repeat(4, (i) => `<path d="M${47 + i * 2} 34L${44 + i * 4} 154" stroke="#ffe7ba" stroke-width=".8"/>`)}
<path d="M18 171q18-10 28 16q-16 7-28-16" fill="#302523"/></g>
<g transform="${across ? "translate(-46 29) rotate(-64 97 100) translate(14 15) scale(.85)" : "rotate(6 97 100)"}"><path d="M94 5Q101 90 95 188" stroke="#582d1d" fill="none" stroke-width="3"/><path d="M90 10V185" stroke="#fff1c8" stroke-width="3"/><path d="M89 12l5-8 3 9M88 171h10v18H88Z" fill="#302924"/></g>`;
}
const sparkle = (x: number, y: number, size = 1) =>
  `<path transform="translate(${x} ${y}) scale(${size})" d="M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8" fill="currentColor"/>`;
const staff = repeat(
  5,
  (i) =>
    `<path d="M-12 ${45 + i * 6}q40 -30 80 0t95 -8" fill="none" stroke="#a66f31" opacity=".35"/>`,
);
const music = `${staff}${sparkle(27, 30, 0.8)}${sparkle(103, 88, 0.68)}<g transform="translate(31 -5) rotate(29 30 63) scale(.61)">${violin()}</g>`;
const ice = `<path d="M0 76L26 45L39 56L72 25L110 66L137 52V94H0" fill="#95c3cd"/><path d="M26 45l-13 19 13-9 4 5 4-5 5 1M72 25L49 55l21-13 6 9 4-8 14 6" fill="#f8fcfa"/>
${repeat(12, (i) => `<path transform="translate(${i * 11} 84) scale(${0.45 + Math.sin(i * 2) * 0.17})" fill="#518996" d="M0 -52L-12 -27H-7L-18-10H-11L-23 0H23L11-10H18L7-27H12Z"/>`)}
<path d="M0 84Q40 80 125 84V123H0" fill="#e8f7fa"/><path d="M0 92l119-5M15 111l100-5M38 117l49-2" stroke="#9fc7d1" stroke-width="2"/>
${sparkle(54, 24, 0.7)}${sparkle(14, 41, 0.5)}
${repeat(2, (i) => `<g transform="${i ? "translate(124 0) scale(-1 1)" : ""}" stroke="#163d47" stroke-linejoin="round"><path d="M29 15L36 12L86 88L112 85Q119 87 114 97L85 99Q82 99 79 94Z" fill="${i ? "#255369" : "#cb7040"}" stroke-width="2"/><path d="M29 15L36 12L46 27L39 31M80 94L86 88L112 85Q119 87 114 97L85 99Z" fill="#173440"/><path d="M40 32l7-4M43 37l7-4M95 88l1 9M100 87l1 10" stroke="#fcf0d3" stroke-width="3"/></g>`)}
<ellipse cx="62" cy="106" rx="17" ry="3" fill="#83afbd"/><rect x="47" y="94" width="30" height="11" rx="4" fill="#102832"/><ellipse cx="62" cy="95" rx="15" ry="4.7" fill="#375766" stroke="#102832" stroke-width="2"/>`;
const pottery = `<ellipse cx="63" cy="101" rx="58" ry="7" fill="#b76a4c" opacity=".28"/>
<g fill="#567567" stroke="#3c6255" stroke-width="1.6"><path d="M35 85Q35 45 16 22M34 68Q35 42 47 23" fill="none"/><path d="M24 38Q8 37 11 14Q25 22 24 38M32 60Q11 57 8 41Q26 41 32 60M39 39Q32 22 51 12Q54 26 39 39M36 52Q51 34 60 39Q57 51 36 52"/></g>
<g transform="rotate(24 94 59)" stroke="#673d28" stroke-width="1.6"><rect x="90" y="42" width="8" height="58" rx="4" fill="#ba7440"/><path d="M91 44Q73 13 94 12Q115 13 97 44Z" fill="none" stroke-width="3"/><path d="M89 42h10v9H89Z" fill="#f6c17b"/></g>
<g stroke="#803c28" stroke-width="1.6"><path d="M40 40Q47 50 32 62Q13 81 40 98Q63 105 83 98Q107 77 88 61Q74 50 81 40" fill="#bd5836"/>
<path d="M44 44Q51 53 36 65Q22 80 43 94Q57 99 67 96Q85 69 72 45" fill="#e68c5b" stroke="none"/><ellipse cx="60" cy="40" rx="22" ry="7" fill="#f29d67"/><ellipse cx="60" cy="40" rx="16" ry="3.5" fill="#743425"/>
<path d="M32 63Q58 75 90 63M28 71Q56 83 95 71M36 91Q60 100 87 91" stroke="#f8c38e" stroke-width="3" fill="none"/>
<path d="M73 79Q96 87 119 79Q115 98 105 102H87Q77 99 73 79" fill="#cb6543"/><ellipse cx="96" cy="79" rx="23" ry="6" fill="#ffa97a"/><ellipse cx="96" cy="79" rx="18" ry="3.4" fill="#8d422f"/></g>${sparkle(69, 20, 0.8)}${sparkle(114, 59, 0.65)}`;
export const art = [ice, music, pottery].map((a) => svg("0 0 124 120", a));
export const program = svg(
  "0 0 320 178",
  `<g transform="scale(2.6 1.6)">${staff}</g>${sparkle(83, 42)}${sparkle(242, 128)}<g transform="translate(110 -1) rotate(28 48 90) scale(.88)">${violin()}</g>`,
  "A maple violin with four strings and a bow",
);
export function tile(p: Piece, animate = false) {
  const id = "tile" + serial++;
  const [dark, double, across] = p.choices;
  return svg(
    "0 0 320 260",
    `<defs><linearGradient id="${id}" x2=".3" y2="1"><stop stop-color="#f3ae7f"/><stop offset="1" stop-color="#c66b47"/></linearGradient>
 <radialGradient id="dent${id}" cx=".65" cy=".85" r=".85"><stop stop-color="#e79966"/><stop offset=".68" stop-color="#b25835"/><stop offset="1" stop-color="#873b24"/></radialGradient></defs>
 <g transform="translate(32 14)"><path id="slab${id}" d="M22 0Q120 3 235 0Q256 1 255 23L256 207Q255 229 233 228Q130 226 22 228Q0 228 1 206L0 22Q1 1 22 0" fill="#904429" stroke="#803e29" stroke-width="3" transform="translate(0 6)"/>
 <use href="#slab${id}" transform="translate(0 -6)" class="surface"/>
 <rect x="2" y="2" width="252" height="224" rx="20" fill="url(#${id})" stroke="#ffcb99" stroke-width="2"/>
 <rect x="9" y="9" width="238" height="210" rx="15" stroke="#91472b" stroke-width="2" fill="none"/>
 ${double ? '<rect x="14" y="14" width="228" height="200" rx="12" stroke="#803c23" stroke-width="2" fill="none"/>' : ""}
 ${repeat(180, (i) => `<circle cx="${17 + ((i * 79) % 222)}" cy="${15 + ((i * i * 17) % 198)}" r=".8" fill="#73351a" opacity=".19"/>`)}
 ${p.marks.map((m, i) => `<g transform="translate(${m.x * 256} ${m.y * 228})"><g class="${animate && i === p.marks.length - 1 ? "press" : ""}"><circle cy="1.5" r="${m.r * 228}" fill="#ffbe8b"/><circle r="${m.r * 228}" fill="url(#dent${id})"/></g></g>`).join("")}
 <g transform="translate(75 14)">${violin(!!dark, !!double, !!across)}</g></g>`,
    parts.map((t, i) => t.choices[p.choices[i]]).join(", ") +
      `, ${p.marks.length} impression${p.marks.length === 1 ? "" : "s"}`,
  );
}
export function rink(p: Play, selected = "", lanes = false, animate = false) {
  const r = p.receivers.find((r) => r.id === selected),
    win = selected === solution(p);
  const block = r && p.defenders.find((d) => distance(d, p.start, r.at) <= 8);
  const end = win
      ? net
      : (block ??
        (r && p.defenders.find((d) => distance(d, r.at, net) <= 8)) ??
        net),
    path = `M${p.start} L${block ? end : r?.at} L${end}`;
  return svg(
    "0 0 100 128",
    `<rect x=".8" y=".8" width="98.4" height="126.4" rx="18" fill="#eef9fa" stroke="#547784" stroke-width="1.6"/>
 <path d="M1.5 98H98.5" stroke="#93bccc" stroke-width="2.6"/><path d="M2 12H98" stroke="#d9a197"/>
 <path d="M40 12a10 10 0 0 0 20 0" fill="#b8dfed" stroke="#cb8476"/>
 <rect x="41" y="5" width="18" height="7" rx="2" fill="white" stroke="#ad4733" stroke-width="1.6"/>
 ${[24, 76].map((x) => `<circle cx="${x}" cy="45" r="14" stroke="#e4b6a9" fill="none"/><circle cx="${x}" cy="45" r="1.3" fill="#d88575"/>`).join("")}
 ${!lanes && p.level > 1 ? "" : p.receivers.map(({ at }) => `<path d="M${p.start}L${at}" stroke="${lanes ? "#335761" : "#819ca6"}" stroke-width="1.3"/>${lanes ? `<path d="M${at}L50 10" stroke="#335761" stroke-dasharray="3 2" stroke-width="1.3"/>` : ""}`).join("")}
 ${r ? `<path d="${path}" stroke="${win ? "#12695d" : "#a43f28"}" stroke-width="2.5" fill="none"/>` : ""}
 ${p.defenders.map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="8" fill="#a43f2822" stroke="#a43f28" stroke-width=".5"/><rect x="-6" y="-6" width="12" height="12" rx="2" fill="#a43f28"/><path d="M-3-3L3 3M-3 3L3-3" stroke="white" stroke-width="1.5"/></g>`).join("")}
 ${p.receivers.map(({ at, id }) => `<g transform="translate(${at})"><circle r="9" fill="#12695d"/><text text-anchor="middle" y="3" fill="white" font-size="8.6" font-weight="bold">${id[0].toUpperCase()}</text></g>`).join("")}
 <circle cx="${p.start[0]}" cy="${p.start[1]}" r="5" fill="#153741" stroke="white" stroke-width="1.2"/>
 ${win ? `<circle r="4" fill="#10262b" stroke="white" stroke-width="1" transform="translate(50 10)">${animate ? `<animateMotion path="M${p.start[0] - 50} 100 L${r!.at[0] - 50} ${r!.at[1] - 10} L0 0" calcMode="linear" keyTimes="0;.5;1" dur=".7s"/>` : ""}</circle>` : ""}`,
    `Net at top center. Puck at ${p.start}. Teammates ${p.receivers.map((r) => r.id + " at " + r.at).join("; ")}. Defenders at ${p.defenders.join(" and ")}. ${p.receivers.map((r) => r.id + ": " + (p.defenders.some((d) => distance(d, p.start, r.at) <= 8) ? "pass blocked" : p.defenders.some((d) => distance(d, r.at, net) <= 8) ? "shot blocked" : "both lanes clear")).join(". ")}`,
  );
}
