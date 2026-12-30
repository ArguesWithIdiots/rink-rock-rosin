import dictionary from "../../content/bonus.json" with { type: "json" };
const lexicon = new Set(dictionary);
function fits(word: string, rack: string) {
  for (const ch of word) {
    if (!rack.includes(ch)) return false;
    rack = rack.replace(ch, "");
  }
  return true;
}
import puzzles from "../../content/words.json" with { type: "json" };
export { puzzles };
export function entries(grid: string[]) {
  const result: { word: string; cells: number[] }[] = [];
  const width = grid[0].length;
  for (const [dy, dx] of [
    [0, 1],
    [1, 0],
  ])
    grid.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (ch === "." || /[A-Z]/.test(grid[y - dy]?.[x - dx] ?? "")) return;
        let word = "",
          cells = [];
        for (
          let j = y, i = x;
          grid[j]?.[i] && grid[j][i] !== ".";
          j += dy, i += dx
        ) {
          word += grid[j][i];
          cells.push(j * width + i);
        }
        if (word.length > 1) result.push({ word, cells });
      }),
    );
  return result;
}
export const blank = () => ({
  order: undefined as string | undefined,
  found: [] as string[],
  bonus: [] as string[],
  hint: [] as number[],
});
export const wordGame = () => ({
  edition: 5,
  target: 0,
  index: 0,
  boards: {} as Record<number, ReturnType<typeof blank>>,
  rack: puzzles[0].rack,
  selection: [] as number[],
});
export type Words = ReturnType<typeof wordGame>;
export function state(w: Words) {
  const { grid } = puzzles[w.index],
    answers = entries(grid);
  const { found, bonus, hint } = w.boards[w.index] ?? blank();
  const known = new Set([
    ...answers.filter((a) => found.includes(a.word)).flatMap((a) => a.cells),
    ...hint,
  ]);
  return {
    active: answers.find((a) => a.word === puzzles[w.index].targets[w.target])!,
    grid,
    answers,
    found,
    known,
    bonus,
    won: answers.length === found.length,
  };
}
export function choose(w: Words, i: number) {
  w.index = i;
  w.target = 0;
  w.rack = w.boards[i]?.order ?? puzzles[i].rack;
  nextTarget(w, false);
}
export function nextTarget(w: Words, skip = true) {
  const { targets } = puzzles[w.index],
    found = w.boards[w.index]?.found ?? [];
  if (skip) w.target = (w.target + 1) % targets.length;
  for (let i = 0; i < targets.length && found.includes(targets[w.target]); i++)
    w.target = (w.target + 1) % targets.length;
  w.selection = [];
}
export function shuffle(w: Words) {
  const tiles = [...w.rack];
  for (let j = tiles.length - 1; j > 0; j--) {
    const k = Math.floor(Math.random() * (j + 1));
    [tiles[j], tiles[k]] = [tiles[k], tiles[j]];
  }
  if (tiles.join("") === w.rack) tiles.push(tiles.shift()!);
  w.rack = tiles.join("");
  (w.boards[w.index] ??= blank()).order = w.rack;
  w.selection = [];
}
export function submit(w: Words, indices = w.selection) {
  const word = indices.map((i) => w.rack[i]).join("");
  w.selection = [];
  if (
    indices.some((i) => !Number.isInteger(i) || !w.rack[i]) ||
    indices.length !== new Set(indices).size ||
    !word
  )
    return "Use each tile once.";
  const { answers, found } = state(w);
  if (!answers.some((a) => a.word === word)) {
    if (word.length < 3) return "Try at least three letters.";
    if (!lexicon.has(word)) return word + " isn’t in the dictionary.";
    const board = (w.boards[w.index] ??= blank());
    if (board.bonus.includes(word)) return word + " already counted.";
    board.bonus.push(word);
    return word + " · bonus!";
  }
  if (found.includes(word)) return word + " is already filled.";
  const board = (w.boards[w.index] ??= blank());
  board.found.push(word);
  if (board.found.includes(puzzles[w.index].targets[w.target])) nextTarget(w);
  return state(w).won ? "Grid complete!" : word + " fits!";
}
export function hint(w: Words) {
  const { active: target, known } = state(w);
  if (!target) return "";
  const next = target.cells.find((i) => !known.has(i));
  if (next === undefined) return "Trace " + target.word + " to claim it.";
  const board = (w.boards[w.index] ??= blank());
  board.hint.push(next);
  return "One letter revealed.";
}
export function validWords(w: Words) {
  const valid = (n: number) => Number.isInteger(n) && !!puzzles[n];
  if (
    w.edition !== 5 ||
    !Number.isInteger(w.target) ||
    !valid(w.index) ||
    typeof w.rack !== "string" ||
    !puzzles[w.index].targets[w.target] ||
    [...w.rack].sort().join("") !==
      [...puzzles[w.index].rack].sort().join("") ||
    !Array.isArray(w.selection) ||
    new Set(w.selection).size !== w.selection.length ||
    !w.selection.every((i) => Number.isInteger(i) && !!w.rack[i])
  )
    return false;
  return Object.entries(w.boards).every(([key, b]) => {
    const i = Number(key);
    if (!valid(i)) return false;
    const list = entries(puzzles[i].grid);
    return (
      (b.order === undefined ||
        (typeof b.order === "string" &&
          [...b.order].sort().join("") ===
            [...puzzles[i].rack].sort().join(""))) &&
      Array.isArray(b.bonus) &&
      new Set(b.bonus).size === b.bonus.length &&
      b.bonus.every(
        (v) =>
          lexicon.has(v) &&
          fits(v, puzzles[i].rack) &&
          !list.some((a) => a.word === v),
      ) &&
      Array.isArray(b.found) &&
      new Set(b.found).size === b.found.length &&
      b.found.every((v) => list.some((a) => a.word === v)) &&
      Array.isArray(b.hint) &&
      b.hint.every((n) => list.some((a) => a.cells.includes(n)))
    );
  });
}
