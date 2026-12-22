// What the demos share.

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Fast at first, then it settles. */
export const ease = (t: number) => 1 - (1 - t) ** 4;

/** Calls `step` with 0 to 1 over `ms`. Returns a function that stops it. */
export function tween(ms: number, step: (t: number) => void, end = () => {}): () => void {
  if (calm()) {
    step(1);
    end();
    return () => {};
  }
  let frame = 0;
  let from = 0;
  const tick = (now: number) => {
    from ||= now;
    const t = Math.min(1, (now - from) / ms);
    step(t);
    if (t < 1) frame = requestAnimationFrame(tick);
    else end();
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}

/** Marks one button of a group, such as `data-view="edges"`, as the chosen one. */
export function pick(root: Element, group: string, value: string) {
  for (const b of root.querySelectorAll<HTMLElement>(`[data-${group}]`)) {
    b.setAttribute('aria-pressed', String(b.dataset[group] === value));
  }
}

/** Makes an element in one line. */
export function make<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}
