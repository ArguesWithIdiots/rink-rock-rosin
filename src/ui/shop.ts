import { controls } from "./player.ts";
import type { State } from "../game/game.ts";
import { balance, pieces, rewards, owns, tracks } from "../game/shop.ts";
const play = (s: State, i: number) =>
  `<button class="archive" data-action="track${i}" aria-pressed="${i === s.track}" ${owns(s, i) ? "" : "disabled"}>${tracks[i][0]} · ${!owns(s, i) ? 25 * i - s.total + " points to go" : i === s.track ? "Selected" : "Play"}</button>`;
export function shop(s: State, rock = false) {
  const funds = balance(s);
  return `<div class="choices"><button data-action="shopHome" aria-pressed="${!rock}">Classical</button><button data-action="rockShop" aria-pressed="${rock}">Classic Rock</button></div><section class="wallet"><b>${funds} points available</b><span>${s.total} earned all time</span></section>
 <p>Try a free 15-second preview. Spend points to keep one on this device. Your daily score and lifetime total stay the same.</p>
 <div class="choices"><button data-action="myMusic">My music · ${tracks.filter((_, i) => owns(s, i)).length}</button>${controls}</div>
 <div class="nowPlaying">Selected · ${tracks[s.track][0]}</div>
 ${pieces
   .map((p, i) => {
     if (!!p.rock !== rock) return "";
     const id = i + rewards.length,
       owned = owns(s, id);
     return `<section class="record"><div class="recordMeta"><span>${p.composer}</span><span>${p.time}</span></div><h2>${p.name}</h2><small>${p.work}</small>
 <div class="choices">${owned ? `<button data-action="track${id}" aria-pressed="${id === s.track}">${id === s.track ? "Selected · Play" : "Play"} </button><span class="kept">✓ Owned</span>` : `<button data-action="sample${i}" aria-pressed="false">Preview</button><button class="primary" data-action="offer${i}" ${funds < p.cost ? "disabled" : ""}>Buy · ${p.cost} pts</button>`}</div>
 ${!owned && funds < p.cost ? `<small>${p.cost - funds} more to unlock</small>` : ""}</section>`;
   })
   .join("")}
 <details><summary>How points work</summary><p>Finish a puzzle, solve a play, keep a creation or get four different trivia answers right for a point. Hints are free. Music purchases use game points only.</p></details>`;
}
export function library(s: State) {
  return `<p>Choose a piece and return to your game. It will repeat until paused.</p>${s.purchases
    .slice()
    .reverse()
    .map((id) => {
      const i = pieces.findIndex((p) => p.file === id);
      const p = pieces[i];
      return `<section class="record"><small>${p.composer}</small>${play(s, i + rewards.length)}</section>`;
    })
    .join("")}
 <h2>Lifetime rewards</h2><p>Earn 25 and 50 points to unlock both extra tracks automatically.</p>${rewards.map((_, i) => play(s, i)).join("")}`;
}
