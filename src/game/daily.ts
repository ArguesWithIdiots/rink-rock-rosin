import { cards, plays, solution, type State } from "./game.ts";
import { puzzle } from "./extra.ts";
export const goal = 5;
export function localDay(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-");
}
export function today(s: State, day = localDay()) {
  if (s.daily.day !== day) s.daily = { day, keys: [], correct: [] };
  return s.daily.keys;
}
export function earn(s: State, key: string) {
  const keys = today(s);
  if (!key || keys.includes(key)) return false;
  if (/^(study|concert|trivia|bach)/.test(key)) {
    if (s.daily.correct.includes(key) || s.pending.includes(key)) return false;
    s.daily.correct.push(key);
    s.pending.push(key);
    if (s.pending.length < 4) return false;
    s.pending = [];
    key = "round-" + key;
  }
  keys.push(key);
  s.total++;
  return true;
}
export function achievement(s: State, page: string, a: string) {
  if (a === "pick1" && (page === "concert" || page === "trivia"))
    return page + s[page].index;
  if (a === "studyPick1")
    return (
      "study" +
      s.studies.artist +
      "-" +
      s.studies.progress[s.studies.artist].index
    );
  if (a.startsWith("answer")) {
    const card = cards.find((c) => c.id === s.music.id)!;
    if (card.choices[s.music.answer] === card.answer) return "bach" + card.id;
  }
  if (
    ["middle", "right", "left"].includes(a) &&
    solution(plays.find((p) => p.id === s.ice.id)!) === a
  )
    return "rink" + s.ice.id;
  if (a === "shoot" && s.power.won) return "power" + s.power.index;
  if (a === "verify" && s.logic.order.join() === puzzle(s.logic).result.join())
    return "logic" + s.logic.size + "-" + s.logic.seed;
  if (a === "step" && s.clay.done) return "violin" + s.clay.id;
  if (a === "saveRelief") return "studio" + s.workshop.saved.length;
  return "";
}
