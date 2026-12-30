export function distance([x, y]: number[], [a, b]: number[], [c, d]: number[]) {
  const dx = c - a,
    dy = d - b,
    len = dx * dx + dy * dy;
  if (!len) throw Error("Invalid zero-length lane");
  const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / len));
  return Math.hypot(x - a - t * dx, y - b - t * dy);
}
