import { goal, today } from "../game/daily.ts";
import type { State } from "../game/game.ts";
const slap = new Audio("/slap.wav");
const bell = new Audio("/bell.wav");
const display = document.createElement("div");
display.id = "daily";
display.setAttribute("role", "status");
document.querySelector("#view")!.before(display);
export function meter(s: State, quiz = false) {
  const points = today(s).length;
  display.innerHTML = `<span>${points >= goal ? "★ Goal reached" : "Today"}</span><progress max="${goal}" value="${Math.min(goal, points)}" aria-label="Daily progress"></progress><b>${points} / ${goal}</b><button data-action="tracks" aria-label="♫ Total ${s.total} points, music rewards">♫ Total ${s.total}</button>`;
  if (quiz)
    display.insertAdjacentHTML(
      "beforeend",
      `<small>Trivia round · ${s.pending.length} / 4 correct</small>`,
    );
}
export function celebrate(
  s: State,
  motion: boolean,
  earned: boolean,
  hockey = false,
) {
  if (!s.prefs.quiet) {
    const sound = hockey ? slap : bell;
    sound.currentTime = 0;
    void sound.play().catch(() => {});
  }
  const toast = document.createElement("div");
  toast.className = "reward";
  toast.textContent = earned
    ? s.total === 25 || s.total === 50
      ? "♫ New track unlocked!"
      : today(s).length === goal
        ? "★ Daily goal reached!"
        : "✓ +1 point"
    : "✓ Well done";
  display.append(toast);
  if (motion)
    toast.animate(
      [
        { transform: "translateY(12px) scale(.85)", opacity: 0 },
        { transform: "none", opacity: 1, offset: 0.18 },
        { opacity: 1, offset: 0.76 },
        { opacity: 0 },
      ],
      { duration: 1200 },
    );
  setTimeout(() => toast.remove(), 1200);
}
