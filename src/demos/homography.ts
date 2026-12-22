// The transform that moves four corners onto four others, as a photo of a page
// is flattened. Points are [x, y].

export type Point = [number, number];
export type Quad = [Point, Point, Point, Point];
type M3 = [number, number, number, number, number, number, number, number, number];

const adjugate = (m: M3): M3 => [
  m[4] * m[8] - m[5] * m[7],
  m[2] * m[7] - m[1] * m[8],
  m[1] * m[5] - m[2] * m[4],
  m[5] * m[6] - m[3] * m[8],
  m[0] * m[8] - m[2] * m[6],
  m[2] * m[3] - m[0] * m[5],
  m[3] * m[7] - m[4] * m[6],
  m[1] * m[6] - m[0] * m[7],
  m[0] * m[4] - m[1] * m[3],
];
const multiply = (a: M3, b: M3) =>
  a.map((_, i) => {
    const row = i - (i % 3);
    const col = i % 3;
    return a[row]! * b[col]! + a[row + 1]! * b[col + 3]! + a[row + 2]! * b[col + 6]!;
  }) as M3;

/** Maps the standard corners of projective space to the four points. */
function basis([a, b, c, d]: Quad): M3 {
  const m: M3 = [a[0], b[0], c[0], a[1], b[1], c[1], 1, 1, 1];
  const [p, q, r] = multiply(adjugate(m), [d[0], 0, 0, d[1], 0, 0, 1, 0, 0]).filter((_, i) => i % 3 === 0) as [number, number, number];
  return multiply(m, [p, 0, 0, 0, q, 0, 0, 0, r!]);
}

/** A CSS matrix3d() that takes `from` to `to`, for `transform-origin: 0 0`. */
export function matrix(from: Quad, to: Quad): string {
  const t = multiply(basis(to), adjugate(basis(from))).map((v, _, all) => v / all[8]!);
  const n = (i: number) => +t[i]!.toFixed(8);
  return `matrix3d(${[n(0), n(3), 0, n(6), n(1), n(4), 0, n(7), 0, 0, 1, 0, n(2), n(5), 0, 1].join(',')})`;
}

export const rectangle = (w: number, h: number): Quad => [
  [0, 0],
  [w, 0],
  [w, h],
  [0, h],
];
