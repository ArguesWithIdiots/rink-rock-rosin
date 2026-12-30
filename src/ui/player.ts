import { tracks, rewards } from "../game/shop.ts";
const sample = new Audio();
let active = -1,
  resume = false,
  timeout = 0;
export function endPreview(restore = true) {
  clearTimeout(timeout);
  sample.pause();
  active = -1;
  if (restore && resume)
    void player.play().catch(() => {
      problem = true;
      showPlayer();
    });
  resume = false;
  showPlayer();
}
export function preview(i: number) {
  if (active === i) return endPreview();
  if (active === -1) resume = !player.paused;
  player.pause();
  clearTimeout(timeout);
  active = i;
  sample.src = tracks[i + rewards.length][1];
  problem = false;
  showPlayer();
  void sample
    .play()
    .then(() => {
      if (active === i) timeout = window.setTimeout(() => endPreview(), 15000);
    })
    .catch(() => {
      if (active === i) {
        problem = true;
        endPreview();
      }
    });
}
sample.onended = () => endPreview();
const player = new Audio();
player.loop = true;
player.preload = "none";
let problem = false;
export function showPlayer() {
  for (const el of document.querySelectorAll<HTMLButtonElement>(
    '[data-action^="sample"]',
  )) {
    const on = el.dataset.action === "sample" + active;
    el.textContent = on ? "Stop" : "Preview";
    el.setAttribute("aria-pressed", String(on));
  }
  const button = document.querySelector("#player");
  if (!button) return;
  button.textContent = problem
    ? "Retry music"
    : player.paused
      ? "♫ Play music"
      : "Ⅱ Pause music";
  button.setAttribute("aria-pressed", String(!player.paused));

  const err = document.querySelector("#audioProblem");
  if (err)
    err.textContent = problem
      ? "Music is unavailable. You can keep playing."
      : "";
}
export const controls =
  '<button id="player" class="plain" data-action="listen">♫ Play music</button><div id="audioProblem" role="status"></div>';
export function stop() {
  endPreview(false);
  player.pause();
  showPlayer();
}
export async function listen(track: number, select = false) {
  endPreview(false);
  if (!select && !player.paused) return stop();
  try {
    if (player.getAttribute("src") !== tracks[track][1] || problem)
      player.src = tracks[track][1];
    problem = false;
    await player.play();
  } catch {
    problem = true;
  }
  showPlayer();
}
player.onpause = player.onplaying = showPlayer;
player.onerror = () => {
  problem = true;
  showPlayer();
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
window.addEventListener("pagehide", stop);
