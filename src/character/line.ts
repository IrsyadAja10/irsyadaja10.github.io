// Smooth lines for the drawing: a curve through given points, and a brush stroke
// that swells and thins out along its way.

export type Point = readonly [x: number, y: number];

const n = Math.round;

/** An outline or a line through `points`. At the indexes in `corners` it may turn sharply. */
export function through(points: readonly Point[], closed = true, corners: readonly number[] = []): string {
  const count = points.length;
  const at = (i: number) => (closed ? points[(i + count) % count]! : points[Math.min(count - 1, Math.max(0, i))]!);
  let [x, y] = [n(points[0]![0]), n(points[0]![1])];
  let d = `M${x} ${y}`;
  for (let i = 0; i < (closed ? count : count - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const out = corners.includes(i) ? [(c[0] - b[0]) / 3, (c[1] - b[1]) / 3] : [(c[0] - a[0]) / 6, (c[1] - a[1]) / 6];
    const back = corners.includes((i + 1) % count) ? [(c[0] - b[0]) / 3, (c[1] - b[1]) / 3] : [(e[0] - b[0]) / 6, (e[1] - b[1]) / 6];
    // Whole numbers, measured from the last point: that keeps the paths short.
    const step = [b[0] + out[0]!, b[1] + out[1]!, c[0] - back[0]!, c[1] - back[1]!, c[0], c[1]].map((v, k) => n(v) - (k % 2 ? y : x));
    d += `c${step.join(' ').replaceAll(' -', '-')}`;
    x += step[4]!;
    y += step[5]!;
  }
  return closed ? `${d}z` : d;
}

/** A stroke along `points`. `widths` has one width for each point. */
export function brush(points: readonly Point[], widths: readonly number[]): string {
  const last = points.length - 1;
  const left: Point[] = [];
  const right: Point[] = [];
  points.forEach(([x, y], i) => {
    const a = points[Math.max(0, i - 1)]!;
    const b = points[Math.min(last, i + 1)]!;
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const half = widths[i]! / 2;
    const [dx, dy] = [((b[1] - a[1]) / long) * half, ((b[0] - a[0]) / long) * half];
    left.push([x - dx, y + dy]);
    right.unshift([x + dx, y - dy]);
  });
  return through([...left, ...right], true, [0, last, last + 1, 2 * last + 1]);
}
