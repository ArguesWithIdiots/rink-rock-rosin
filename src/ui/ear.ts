const names = ["C", "D", "E", "F", "G", "A", "B"],
  pitch = [60, 62, 64, 65, 67, 69, 71];
let ctx: AudioContext | undefined,
  sample: AudioBuffer | undefined,
  epoch = 0;
const sources = new Set<AudioBufferSourceNode>();
export function silence() {
  epoch++;
  for (const source of sources) source.stop();
  sources.clear();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) silence();
});
window.addEventListener("pagehide", silence);
async function play(keys: number[]) {
  silence();
  const ticket = epoch,
    info = document.querySelector<HTMLElement>("#earInfo")!;
  info.textContent = "Playing…";
  try {
    const audio = (ctx ??= new AudioContext());
    await audio.resume();
    sample ??= await audio.decodeAudioData(
      await (await fetch("/key.wav")).arrayBuffer(),
    );
    if (ticket !== epoch) return;
    const start = audio.currentTime + 0.05;
    keys.forEach((key, i) => {
      const src = audio.createBufferSource(),
        gain = audio.createGain(),
        at = start + i * 1.05;
      src.buffer = sample!;
      src.playbackRate.value = 2 ** ((pitch[key] - 69 - (low ? 12 : 0)) / 12);
      gain.gain.setValueAtTime(0.8, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.85);
      src.connect(gain).connect(audio.destination);
      sources.add(src);
      src.onended = () => {
        sources.delete(src);
        if (ticket === epoch && !sources.size)
          info.textContent = "Ready to replay";
      };
      src.start(at, 0, 0.9);
      src.stop(at + 0.9);
    });
  } catch {
    if (ticket === epoch) {
      info.textContent =
        "Couldn’t play the piano. Check sound and tap Play again.";
      heard = false;
    }
  }
}
let low = false,
  length = 1,
  round = 0,
  score = 0,
  keys: number[] = [],
  answers: number[] = [],
  heard = false;
function deal() {
  const previous = keys.join();
  do {
    keys = Array.from({ length }, () =>
      Math.floor(Math.random() * (length === 1 ? 3 : length === 2 ? 5 : 7)),
    );
  } while (previous === keys.join());
  answers = [];
  heard = false;
}
export function startEar(rock: boolean, n = 1) {
  low = rock;
  length = n;
  score = round = 0;
  deal();
}
export function earAction(a: string, n: number) {
  if (a === "hear" || a.startsWith("refKey")) {
    if (a === "hear") {
      heard = true;
      document.querySelector('[data-action="hear"]')!.textContent =
        "▶ Replay · " + length + (length === 1 ? " note" : " notes");
    }
    void play(a === "hear" ? keys : [n]);
    return "audio";
  }
  silence();
  if (a.startsWith("earLevel")) startEar(low, n);
  if (a === "earNext") {
    if (++round === 4) startEar(low, Math.min(4, length + 1));
    else deal();
  }
  if (a.startsWith("guess") && answers.length < length) {
    if (!heard) {
      document.querySelector("#earInfo")!.textContent =
        "Tap Play first to hear the question.";
      return "audio";
    }
    answers.push(n);
    if (answers.length === length && keys.every((k, i) => answers[i] === k)) {
      score++;
      return score === 4 ? "point" : "correct";
    }
  }
  return "";
}
export function earScreen() {
  const done = answers.length === length,
    choices = names.slice(0, length === 1 ? 3 : length === 2 ? 5 : 7);
  const buttons = (a: string) =>
    `<div class="choices notes keys${choices.length}">${choices.map((v, i) => `<button data-action="${a}${i}">${v}</button>`).join("")}</div>`;
  return `<div class="over">${low ? "Classic Rock · Low piano" : "Classical · Piano"} · Round ${round + 1} of 4</div><h1 tabindex="-1">Ear training</h1>
<div class="choices earLevels">${[1, 2, 3, 4].map((n) => `<button data-action="earLevel${n}" aria-pressed="${length === n}">${n} ${n === 1 ? "note" : "notes"}</button>`).join("")}</div>
<p>Listen, then choose ${length === 1 ? "the note" : "each note in order"}. Replay as often as you like.</p>
<button class="primary" data-action="hear">▶ ${heard ? "Replay" : "Play"} · ${length === 1 ? "1 note" : length + " notes"}</button><small id="earInfo" role="status"></small>
<div class="answerStrip">${keys.map((k, i) => `<b>${names[answers[i]] ?? "—"}${done ? (answers[i] === k ? " ✓" : " ✕") : ""}</b>`).join("")}</div>
${done ? `<div class="verdict ${keys.every((k, i) => answers[i] === k) ? "rightAnswer" : "wrongAnswer"}">${keys.every((k, i) => answers[i] === k) ? "✓ Correct" : "✕ The answer was " + keys.map((k) => names[k]).join(" · ")}</div><p>${score} correct in ${round + 1} ${round ? "rounds" : "round"}</p><button class="primary" data-action="earNext">${round === 3 ? (length === 4 ? "Play again" : "Try " + (length + 1) + " notes") : "Next round"}</button>` : `<h2>Choose note ${answers.length + 1} of ${length}</h2>${buttons("guess")}`}
<section class="reference"><h2>Reference keys</h2><p>Tap to hear a note without answering.</p>${buttons("refKey")}</section><small>Get all four rounds right to earn a point.</small>`;
}
