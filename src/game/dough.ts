import type { Stroke } from "./sculpt.ts";
const width = 320;
const scratch = new Float32Array(width * width);
const initial = new Float32Array(width * width);
const grain = new Float32Array(width * width);
for (let i = 0; i < initial.length; i++) {
  const x = (i % width) - 160,
    y = Math.floor(i / width) - 160;
  const angle = Math.atan2(y, x);
  const radius =
    119 +
    3 * Math.sin(angle * 3) +
    2 * Math.cos(angle * 5) +
    Math.sin(angle * 9);
  const t = Math.hypot(x, y * 1.08) / radius;
  initial[i] =
    t < 1
      ? 42 * Math.sqrt(1 - t * t) +
        2 * Math.sin(x * 0.05) * Math.cos(y * 0.043) * (1 - t)
      : 0;
  grain[i] = ((Math.sin(i * 41.72) * 13243.4) % 1) * 0.014;
}
export const mound = () => initial.slice();
export const methods = [
  ["Knead", "Press a dent or drag the edge to stretch the clay."],
  ["Press", "Press down to spread clay out around your fingertip."],
  ["Pinch", "Gather nearby clay into a raised fold."],
  ["Smooth", "Rub over bumps and seams to soften them."],
  ["Add", "Tap to add a ball or draw a soft coil."],
];
// Move clay from one cell to the next so a pinch doesn’t create extra clay.
export function shape(
  h: Float32Array,
  s: Stroke,
  point: number[],
  last?: number[],
) {
  const [x, y] = point;
  const dx = last ? x - last[0] : 0,
    dy = last ? y - last[1] : 0;
  const mode = s.tool === 5 && !last ? 6 : s.tool;
  const r = s.size * (mode === 5 ? 3.55 : mode === 9 ? 1.12 : 2.42);
  const ox = mode === 5 ? x - dx : x,
    oy = mode === 5 ? y - dy : y;
  const left = Math.max(2, Math.floor(ox - r)),
    right = Math.min(317, Math.ceil(ox + r));
  const top = Math.max(2, Math.floor(oy - r)),
    bottom = Math.min(317, Math.ceil(oy + r));
  const padding = 3;
  // Big steps leave a grid pattern around dents.
  const scale = mode === 6 ? (last ? 0.11 : 0.29) : mode === 7 ? -0.19 : 0;
  const steps =
    mode === 5
      ? Math.ceil((Math.abs(dx) + Math.abs(dy)) / 0.85) || 1
      : mode === 6 || mode === 7
        ? Math.ceil(r * Math.abs(scale) * 0.53)
        : 1;
  const a = Math.max(1, left - padding),
    b = Math.min(318, right + padding);
  const start = Math.max(1, top - padding),
    end = Math.min(318, bottom + padding);
  for (let step = 0; step < steps; step++) {
    for (let j = start; j <= end; j++)
      scratch.fill(0, j * width + a, j * width + b + 1);
    for (let j = top; j <= bottom; j++)
      for (let i = left; i <= right; i++) {
        const u = i - ox,
          v = j - oy,
          d = (u * u + v * v) / (r * r);
        if (d >= 1) continue;
        const k = j * width + i,
          fall = (1 - d) ** 2;
        if (mode === 9) {
          h[k] = Math.max(
            h[k],
            Math.min(65, h[k] + (last ? 0.45 : 1) * s.size * fall * 1.2),
          );
          continue;
        }
        if (mode === 8) continue;
        const fx = Math.max(0, 1 - d - (u + 0.25) / (r * r));
        const fy = Math.max(0, 1 - d - (v + 0.25) / (r * r));
        const vx =
          (fx * fx * (mode === 5 ? dx * 0.94 : (u + 0.5) * scale)) / steps;
        const vy =
          (fy * fy * (mode === 5 ? dy * 0.94 : (v + 0.5) * scale)) / steps;
        const mx = vx * (vx >= 0 ? h[k] : h[k + 1]);
        const my = vy * (vy >= 0 ? h[k] : h[k + width]);
        scratch[k] -= mx + my;
        scratch[k + 1] += mx;
        scratch[k + width] += my;
      }
    if (mode === 9) return;
    for (let j = start; j <= end; j++)
      for (let i = a; i <= b; i++) {
        const k = j * width + i;
        h[k] = Math.max(0, h[k] + scratch[k]);
      }
  }
  // Spread out the steep edges without losing clay.
  const iterations = mode === 8 ? 18 : 3;
  for (let pass = 0; pass < iterations; pass++) {
    for (let j = start; j <= end; j++)
      for (let i = a; i <= b; i++) {
        const k = j * width + i;
        const weight = Math.min(
          1,
          Math.max(0, 1 - ((i - ox) ** 2 + (j - oy) ** 2) / (r * r)) * 3,
        );
        const alpha = weight * 0.23;
        if (i < b) {
          const shift = (h[k] - h[k + 1]) * alpha;
          h[k] -= shift;
          h[k + 1] += shift;
        }
        if (j < end) {
          const shift = (h[k] - h[k + width]) * alpha;
          h[k] -= shift;
          h[k + width] += shift;
        }
      }
  }
}
// Draw back to front and remember where each pixel lands on the clay.
// That’s how a finger tap finds the right spot after a turn.
export type Camera = { turn: number; tilt: number };
export const defaultView: Camera = { turn: 0, tilt: 1 };
export function solid(
  ctx: CanvasRenderingContext2D,
  h: Float32Array,
  base: number[],
  camera: Camera,
) {
  const angle = (camera.turn * Math.PI) / 6,
    c = Math.cos(angle),
    s = Math.sin(angle);
  const tilt = [0, 0.7, 1.08][camera.tilt],
    ct = Math.cos(tilt),
    st = Math.sin(tilt);
  const img = ctx.createImageData(width, width),
    out = img.data;
  const hit = new Int32Array(h.length);
  const center = 160 + st * 31;
  // Leave room for another pinch at the top.
  const elevation = (v: number) => (95 * v) / (v + 42);
  for (let x = 0; x < width; x++) {
    const u = x - 160;
    let previous = 0;
    for (let v = -226; v <= 226; v++) {
      const i = Math.round(160 + u * c + v * s),
        j = Math.round(160 - u * s + v * c);
      const ground = center + v * ct;
      if (i < 1 || i > 318 || j < 1 || j > 318) {
        previous = 0;
        continue;
      }
      const k = i + j * width,
        z = h[k];
      const y = Math.round(ground - elevation(z) * st);
      if (z < 0.45) {
        if (previous) {
          for (
            let row = Math.max(1, previous + 1);
            row <= Math.min(319, Math.round(ground));
            row++
          ) {
            const idx = row * width + x;
            hit[idx] = hit[idx - width];
            out.set(
              out.subarray((idx - width) * 4, (idx - width) * 4 + 4),
              idx * 4,
            );
          }
        }
        previous = 0;
        continue;
      }
      const dx = (elevation(h[k + 1]) - elevation(h[k - 1])) * 0.5;
      const dy = (elevation(h[k + width]) - elevation(h[k - width])) * 0.5;
      const a = dx * c - dy * s,
        b = dy * c + dx * s;
      const inv = 1 / Math.sqrt(1 + a * a + b * b);
      const diffuse = Math.max(0, (0.84 + 0.5 * a + 0.24 * b) * inv);
      const shine = Math.max(0, (0.94 + 0.25 * a - 0.22 * b) * inv) ** 16;
      const value =
        (0.46 + 0.68 * diffuse + grain[k]) *
        (0.73 + 0.27 * Math.min(1, z / 11));
      const end = Math.min(319, Math.max(y, previous || Math.round(ground)));
      for (
        let row = Math.max(0, previous ? Math.min(previous, y) : y);
        row <= end;
        row++
      ) {
        const p = x + row * width;
        hit[p] = k;
        for (let n = 0; n < 3; n++)
          out[p * 4 + n] = base[n] * value + shine * 24;
        out[p * 4 + 3] = 255;
      }
      previous = y;
    }
  }
  ctx.putImageData(img, 0, 0);
  return (x: number, y: number) => {
    const k = hit[y * width + x];
    if (k) return [k % width, Math.floor(k / width)];
    const v = (y - center) / ct,
      u = x - 160;
    return [Math.round(160 + u * c + v * s), Math.round(160 - u * s + v * c)];
  };
}
