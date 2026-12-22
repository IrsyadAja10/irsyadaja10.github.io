// Where the character may stand. A ledge is the strip above a line, marked with
// `data-ledge`. Everything that must stay readable is marked `data-solid`, and
// is cut out of the strip here. All numbers are page coordinates.

export interface Ledge {
  /** The strip in the page. Used to find the same ledge after a change. */
  at: Element;
  /** The line under the feet. */
  y: number;
  /** Free space from left to right. */
  x0: number;
  x1: number;
  /** True when nothing stands between the free space and that side of the window. */
  openLeft: boolean;
  openRight: boolean;
  /** Part of the page that is dark in both themes. */
  night: boolean;
}

export interface Ground {
  ledges: Ledge[];
  width: number;
  /** Height of the page header, and whether it stays in view while scrolling. */
  header: number;
  sticky: boolean;
}

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Keeps the character this far from the nearest letter. */
const GAP = 12;

/** Reads the layout once. The animation loop only uses the result. */
export function measure(figure: { width: number; height: number }): Ground {
  const { scrollX, scrollY } = window;
  const width = document.documentElement.clientWidth;
  const box = (el: Element): Box => {
    const r = el.getBoundingClientRect();
    return { left: r.left + scrollX, right: r.right + scrollX, top: r.top + scrollY, bottom: r.bottom + scrollY };
  };
  const solids = [...document.querySelectorAll('[data-solid]')].map(box).filter((b) => b.right > b.left);

  const ledges: Ledge[] = [];
  for (const el of document.querySelectorAll('[data-ledge]')) {
    const strip = box(el);
    const y = strip.bottom;
    const near = solids.filter((s) => s.bottom > y - figure.height - 4 && s.top < y - 1);

    let free: [number, number][] = [[strip.left, strip.right]];
    for (const s of near) {
      free = free.flatMap(([a, b]): [number, number][] => {
        const left: [number, number] = [a, Math.min(b, s.left - GAP)];
        const right: [number, number] = [Math.max(a, s.right + GAP), b];
        return [left, right];
      });
      free = free.filter(([a, b]) => b - a >= figure.width);
    }
    const best = free.sort((p, q) => q[1] - q[0] - (p[1] - p[0]))[0];
    if (!best) continue;
    ledges.push({
      at: el,
      y,
      x0: best[0],
      x1: best[1],
      openLeft: !near.some((s) => s.left < best[0]),
      openRight: !near.some((s) => s.right > best[1]),
      night: !!el.closest('.night'),
    });
  }

  const header = document.querySelector('header');
  return {
    ledges,
    width,
    header: header?.offsetHeight ?? 0,
    sticky: !!header && getComputedStyle(header).position === 'sticky',
  };
}
