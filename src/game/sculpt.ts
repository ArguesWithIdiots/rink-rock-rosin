import {
  shape,
  mound,
  solid,
  methods,
  defaultView,
  type Camera,
} from "./dough.ts";
export const tools = [
  "Build",
  "Carve",
  "Smooth",
  "Leaf",
  "Ridge",
  ...methods.map((m) => m[0]),
];
export const colors = [
  "Terracotta",
  "Porcelain",
  "Celadon",
  "Slate",
  "Cherry",
  "Sunflower",
  "Forest",
  "Cobalt",
  "Lilac",
  "Rose",
  "Turquoise",
  "Chocolate",
];
const rgb = [
  [196, 107, 73],
  [226, 206, 166],
  [113, 159, 140],
  [91, 113, 136],
  [188, 45, 54],
  [244, 184, 39],
  [44, 109, 63],
  [41, 84, 183],
  [169, 126, 208],
  [227, 116, 156],
  [29, 169, 169],
  [109, 65, 42],
];
export type Stroke = {
  tool: number;
  size: number;
  copies: number;
  points: number[][];
};
export type Relief = {
  camera?: Camera;
  soft?: boolean;
  color: number;
  strokes: Stroke[];
};
export function workshop() {
  return {
    camera: { ...defaultView },
    soft: true,
    tool: 5,
    size: 23,
    copies: 1,
    color: 0,
    strokes: [] as Stroke[],
    redo: [] as Stroke[],
    saved: [] as Relief[],
  };
}
export type Workshop = ReturnType<typeof workshop>;
export function valid(w: Workshop) {
  const index = (v: number, n: number) =>
    Number.isInteger(v) && v >= 0 && v < n;
  const validStroke = (s: Stroke) =>
    index(s.tool, tools.length) &&
    [7, 13, 23].includes(s.size) &&
    [1, 2, 4, 6, 8].includes(s.copies) &&
    Array.isArray(s.points) &&
    s.points.length <= 128 &&
    s.points.every(
      (p) =>
        Array.isArray(p) && p.length === 2 && p.every((n) => index(n, 321)),
    );
  const relief = (r: Relief) =>
    (!r.camera || (index(r.camera.turn, 12) && index(r.camera.tilt, 3))) &&
    (r.soft === undefined || typeof r.soft === "boolean") &&
    index(r.color, colors.length) &&
    Array.isArray(r.strokes) &&
    r.strokes.length <= 120 &&
    r.strokes.every(validStroke);
  return (
    relief(w) &&
    typeof w.soft === "boolean" &&
    w.tool >= 5 === w.soft &&
    w.copies === 1 &&
    validStroke({ ...w, points: [] }) &&
    Array.isArray(w.redo) &&
    w.redo.length <= 120 &&
    w.redo.every(validStroke) &&
    Array.isArray(w.saved) &&
    w.saved.every(relief)
  );
}
// The slope at each point tells me how much light hits the clay.
const N = 320;
export function stamp(h: Float32Array, s: Stroke, point: number[]) {
  const [px, py] = point,
    r = s.size;
  const angle = Math.atan2(py - 160, px - 160);
  const copies = Math.hypot(px - 160, py - 160) < 2 ? 1 : s.copies;
  for (let k = 0; k < copies; k++) {
    const a = (k * 2 * Math.PI) / copies,
      cos = Math.cos(a),
      sin = Math.sin(a);
    const cx = 160 + (px - 160) * cos - (py - 160) * sin,
      cy = 160 + (px - 160) * sin + (py - 160) * cos;
    const c = Math.cos(a + angle),
      t = Math.sin(a + angle);
    for (
      let y = Math.max(1, Math.floor(cy - 2 * r));
      y <= Math.min(N - 2, cy + 2 * r);
      y++
    )
      for (
        let x = Math.max(1, Math.floor(cx - 2 * r));
        x <= Math.min(N - 2, cx + 2 * r);
        x++
      ) {
        const dx = (x - cx) / r,
          dy = (y - cy) / r,
          u = dx * c + dy * t,
          v = dy * c - dx * t,
          i = y * N + x;
        const d =
          s.tool === 3
            ? Math.abs(u) * 0.6 + v * v * 2
            : s.tool === 4
              ? u * u * 0.32 + v * v * 5
              : dx * dx + dy * dy;
        if (d >= 1) continue;
        const shape = (1 - d) ** 2;
        if (s.tool === 2) h[i] *= 1 - 0.84 * shape;
        else
          h[i] = Math.min(
            48,
            Math.max(
              -48,
              h[i] +
                shape *
                  r *
                  (s.tool === 1
                    ? -0.4
                    : s.tool === 3
                      ? 0.58 - Math.exp(-v * v * 320) * 0.2
                      : 0.45),
            ),
          );
      }
  }
}

// Changing the color shouldn’t make us replay every stroke.
let recent:
  { strokes: Stroke[]; soft?: boolean; field: Float32Array } | undefined;
export function surface(r: Relief) {
  if (
    recent &&
    r.soft === recent.soft &&
    r.strokes.length === recent.strokes.length &&
    r.strokes.every((s, i) => recent!.strokes[i] === s)
  )
    return recent.field.slice();

  const h = r.soft ? mound() : new Float32Array(N * N);
  for (const s of r.strokes) {
    for (const [i, p] of s.points.entries()) {
      if (s.tool >= 5) shape(h, s, p, s.points[i - 1]);
      else stamp(h, s, p);
    }
  }
  return h;
}
export function draw(
  canvas: HTMLCanvasElement,
  h: Float32Array,
  color: number,
  soft = false,
  camera = defaultView,
) {
  if (soft) return solid(canvas.getContext("2d")!, h, rgb[color], camera);
  const ctx = canvas.getContext("2d")!,
    image = ctx.createImageData(N, N),
    base = rgb[color];
  for (let y = 1; y < N - 1; y++)
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x,
        dx = x - 160,
        dy = y - 160,
        d = Math.sqrt(dx * dx + dy * dy);
      if (d > 154) continue;
      const rim = Math.max(0, d - 147) * 0.0013;
      const a = (h[i + 1] - h[i - 1]) * 0.58 - dx * rim,
        b = (h[i + N] - h[i - N]) * 0.58 - dy * rim;
      const light = (1 + 0.48 * a + 0.62 * b) / Math.sqrt(1 + a * a + b * b);
      const value =
        0.36 +
        0.64 * light +
        0.002 * h[i] -
        0.00037 * (dx + dy) +
        (((i * 3911) % 83) / 83 - 0.5) * 0.055;
      for (let k = 0; k < 3; k++) image.data[i * 4 + k] = base[k] * value;
      image.data[i * 4 + 3] = 255;
    }
  ctx.putImageData(image, 0, 0);
}
export function bind(
  canvas: HTMLCanvasElement,
  w: Workshop,
  commit: (s: Stroke) => void,
) {
  const h = surface(w);
  let pick = draw(canvas, h, w.color, w.soft, w.camera);
  let stroke: Stroke | undefined,
    pointer = -1,
    frame = 0;
  const paint = (e: PointerEvent) => {
    if (!stroke || pointer !== e.pointerId || stroke.points.length >= 128)
      return;
    const box = canvas.getBoundingClientRect();
    const u = Math.floor(((e.clientX - box.left) * N) / box.width),
      v = Math.floor(((e.clientY - box.top) * N) / box.height);
    if (u < 0 || u >= N || v < 0 || v >= N) return;
    const [x, y] = pick ? pick(u, v) : [u, v];
    const last = stroke.points.at(-1);
    if (
      (w.soft
        ? x < 0 || x > 320 || y < 0 || y > 320
        : Math.hypot(x - 160, y - 160) > 154) ||
      (last && Math.hypot(last[0] - x, last[1] - y) < w.size * 0.34)
    )
      return;
    const count = last
      ? Math.min(
          128 - stroke.points.length,
          Math.max(
            1,
            Math.round(Math.hypot(last[0] - x, last[1] - y) / (w.size * 0.42)),
          ),
        )
      : 1;
    for (let i = 1; i <= count; i++) {
      const sample = last
        ? [
            Math.round(last[0] + ((x - last[0]) * i) / count),
            Math.round(last[1] + ((y - last[1]) * i) / count),
          ]
        : [x, y];
      stroke.points.push(sample);
      if (w.soft) shape(h, stroke, sample, stroke.points.at(-2));
      else stamp(h, stroke, sample);
    }
    if (!frame)
      frame = requestAnimationFrame(() => {
        pick = draw(canvas, h, w.color, w.soft, w.camera);
        frame = 0;
      });
  };
  canvas.onpointerdown = (e) => {
    if (stroke || w.strokes.length >= 120 || e.button !== 0) return;
    pointer = e.pointerId;
    canvas.setPointerCapture(pointer);
    stroke = { tool: w.tool, copies: w.copies, size: w.size, points: [] };
    paint(e);
  };
  canvas.onpointermove = paint;
  canvas.onpointerup = (e) => {
    if (!stroke || pointer !== e.pointerId) return;
    paint(e);
    const s = stroke;
    stroke = undefined;
    if (s.points.length) {
      recent = { strokes: [...w.strokes, s], soft: w.soft, field: h.slice() };
      commit(s);
    }
  };
  canvas.onpointercancel = (e) => {
    if (e.pointerId !== pointer) return;
    stroke = undefined;
    h.set(surface(w));
    pick = draw(canvas, h, w.color, w.soft, w.camera);
  };
}
