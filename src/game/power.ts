import { distance } from "./geometry.ts";
export type Board = {
  players: number[][];
  defense: number[][];
  passes: number;
};
export const goal = [50, 8];
export function positions(b: Board, path: number[]) {
  const offset = path.reduce(
    (sum, id) =>
      Math.max(-12, Math.min(12, sum + (b.players[id][0] < 50 ? -8 : 8))),
    0,
  );
  return b.defense.map(([x, y]) => [x + offset, y]);
}
export function blocked(b: Board, path: number[], to: number[]) {
  const from = b.players[path.at(-1) ?? 0];
  return positions(b, path).find((d) => distance(d, from, to) <= 8);
}
export function crosses(b: Board, path: number[]) {
  return (
    (b.players[path.at(-1)!][0] - 50) * (b.players[path.at(-2)!][0] - 50) < 0
  );
}
export function solutions(b: Board, path: number[] = []): number[][] {
  if (path.length === b.passes)
    return crosses(b, path) && !blocked(b, path, goal) ? [path] : [];
  return [1, 2, 3, 4].flatMap((n) =>
    path.includes(n) || blocked(b, path, b.players[n])
      ? []
      : solutions(b, [...path, n]),
  );
}
export const power = () => ({
  index: 0,
  path: [] as number[],
  won: false,
  done: [] as number[],
  lanes: false,
});
export type Power = ReturnType<typeof power>;
export function move(p: Power, b: Board, n: number) {
  if (p.won) return "Goal!";
  if (n === 0) {
    if (p.path.length !== b.passes) return "Complete the passes first.";
    if (!crosses(b, p.path))
      return "The goalie is set. Cross the center line on your final pass.";
    if (blocked(b, p.path, goal)) return "Shot blocked. Try a different setup.";
    p.won = true;
    if (!p.done.includes(p.index)) p.done.push(p.index);
    return "Goal! The final pass pulled the goalie across the crease.";
  }
  if (n < 1 || n > 4 || p.path.includes(n) || p.path.length >= b.passes)
    return "Choose an unused skater.";
  if (blocked(b, p.path, b.players[n]))
    return "Pass intercepted. The puck stays with the passer.";
  p.path.push(n);
  return p.path.length === b.passes
    ? "Take the shot or undo a pass."
    : "The defense shifted " + (b.players[n][0] < 50 ? "left." : "right.");
}
