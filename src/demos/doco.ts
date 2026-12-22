// Brings the small DOCO to life: draggable corners, the flattened page, filters,
// saving and searching. Nothing leaves the page.

import { filed, library, photo, sheet } from '../data/doco.ts';
import { matrix, rectangle, type Quad } from './homography.ts';
import { calm, ease, pick, tween } from './tools.ts';

const full = rectangle(photo.width, photo.height);
const inPixels = (q: Quad) => q.map(([x, y]) => [x * photo.width, y * photo.height]) as Quad;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const copy = (q: Quad) => q.map((p) => [...p]) as Quad;

export function start(root: HTMLElement) {
  const frame = root.querySelector<HTMLElement>('[data-photo]')!;
  const scene = root.querySelector<HTMLElement>('[data-scene]')!;
  const marks = root.querySelector<HTMLElement>('[data-marks]')!;
  const outline = marks.querySelector('polygon')!;
  const handles = [...marks.querySelectorAll<HTMLButtonElement>('[data-corner]')];
  const loupe = root.querySelector<HTMLElement>('[data-loupe]')!;
  const save = root.querySelector<HTMLButtonElement>('[data-save]')!;
  const hint = root.querySelector<HTMLElement>('[data-hint]')!;
  const list = root.querySelector<HTMLElement>('[data-list]')!;
  const kept = root.querySelector<HTMLElement>('[data-kept]')!;
  const heading = root.querySelector<HTMLElement>('[data-heading]')!;
  const none = root.querySelector<HTMLElement>('[data-none]')!;
  const search = root.querySelector<HTMLInputElement>('[data-search]')!;

  let quad = copy(sheet);
  /** 0 shows the photo, 1 the flattened page. */
  let flat = 0;
  let filter = 'auto';
  let stop = () => {};

  // The lens holds a second copy of the photo, twice as large.
  const ZOOM = 2.2;
  const lens = scene.cloneNode(true) as HTMLElement;
  lens.removeAttribute('data-scene');
  loupe.append(lens);

  const drawMarks = () => {
    outline.setAttribute('points', quad.map((p) => p.join()).join(' '));
    handles.forEach((h, i) => {
      h.style.left = `${quad[i]![0] * 100}%`;
      h.style.top = `${quad[i]![1] * 100}%`;
    });
  };
  const drawScene = () => {
    const from = inPixels(quad);
    const to = from.map((p, i) => [p[0] + (full[i]![0] - p[0]) * flat, p[1] + (full[i]![1] - p[1]) * flat]) as Quad;
    // The scale comes from the style sheet, which knows how large the photo is.
    scene.style.transform = `scale(var(--k)) ${matrix(from, to)}`;
    // Nothing of the desk may shine through at the round corners of the result.
    frame.classList.toggle('flat', flat === 1);
  };

  // Edges and result ---------------------------------------------------------

  function show(view: 'edges' | 'result') {
    pick(root, 'view', view);
    marks.hidden = view === 'result';
    frame.dataset.look = view === 'result' ? filter : 'original';
    stop();
    const begin = flat;
    const end = view === 'result' ? 1 : 0;
    stop = tween(620, (t) => {
      flat = begin + (end - begin) * ease(t);
      drawScene();
    });
  }
  root.addEventListener('click', (e) => {
    const button = (e.target as Element).closest<HTMLElement>('button');
    if (button?.dataset.view) show(button.dataset.view as 'edges' | 'result');
    if (button?.dataset.filter) {
      filter = button.dataset.filter;
      pick(root, 'filter', filter);
      if (flat < 0.5) show('result');
      else frame.dataset.look = filter;
    }
  });

  // Corners --------------------------------------------------------------------

  const place = (i: number, x: number, y: number) => {
    quad[i] = [clamp(x), clamp(y)];
    drawMarks();
  };
  handles.forEach((handle, i) => {
    let held = false;
    const move = (e: PointerEvent) => {
      const r = frame.getBoundingClientRect();
      place(i, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      const [x, y] = quad[i]!;
      const size = loupe.clientWidth;
      loupe.classList.toggle('right', x < 0.5);
      lens.style.transform = `translate(${size / 2 - x * photo.width * ZOOM}px, ${size / 2 - y * photo.height * ZOOM}px) scale(${ZOOM})`;
    };
    handle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      held = true;
      loupe.hidden = false;
      move(e);
    });
    handle.addEventListener('pointermove', (e) => held && move(e));
    const drop = () => {
      held = false;
      loupe.hidden = true;
    };
    handle.addEventListener('pointerup', drop);
    handle.addEventListener('pointercancel', drop);
    handle.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!step) return;
      e.preventDefault();
      place(i, quad[i]![0] + step[0]! * 0.01, quad[i]![1] + step[1]! * 0.01);
    });
  });

  // Saving ----------------------------------------------------------------------

  let row: HTMLElement | undefined;
  let timer = 0;

  function file() {
    if (flat < 0.5) show('result');
    search.value = '';
    find();
    row = list.querySelector('li')!.cloneNode(true) as HTMLElement;
    row.className = 'new';
    row.dataset.text = '';
    row.querySelector('b')!.textContent = 'Scan';
    row.querySelector('small')!.innerHTML = '<i class="pulse"></i>Reading…';
    row.querySelector('time')!.textContent = '';
    list.prepend(row);
    save.disabled = true;
    save.textContent = 'Saving…';
    hint.textContent = 'Reading the words on the page…';
    timer = window.setTimeout(done, calm() ? 0 : 1500);
  }
  function done() {
    if (!row) return;
    row.dataset.text = `${filed.title} ${filed.sub} ${filed.text}`.toLowerCase();
    row.querySelector('b')!.textContent = filed.title;
    row.querySelector('small')!.textContent = filed.sub;
    row.querySelector('time')!.textContent = filed.date;
    kept.textContent = String(library.length + 1);
    save.disabled = false;
    save.textContent = 'Scan it again';
    hint.textContent = 'Filed by type, sender and date, from the words in the letter. Search for “meter”: it is in there too.';
  }
  function reset() {
    clearTimeout(timer);
    row?.remove();
    row = undefined;
    kept.textContent = String(library.length);
    save.textContent = 'Save document';
    search.value = '';
    find();
    quad = copy(sheet);
    drawMarks();
    show('edges');
    hint.textContent = 'Drag the red corners, look at the result, then save it.';
  }
  save.addEventListener('click', () => (row ? reset() : file()));

  // Searching --------------------------------------------------------------------

  function find() {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    let found = 0;
    for (const item of list.querySelectorAll<HTMLElement>('li')) {
      const hit = words.every((w) => item.dataset.text!.includes(w));
      item.hidden = !hit;
      if (hit) found++;
    }
    list.classList.toggle('finding', words.length > 0);
    heading.textContent = words.length ? `${found} found` : 'Recently added';
    none.hidden = found > 0;
  }
  search.addEventListener('input', find);

  // The app looks for the edges by itself. So does this one, once you can see it.
  frame.dataset.look = 'original';
  if (!calm()) {
    const guess: Quad = [
      [0.06, 0.05],
      [0.94, 0.05],
      [0.94, 0.95],
      [0.06, 0.95],
    ];
    quad = copy(guess);
    drawMarks();
    new IntersectionObserver(
      ([entry], seen) => {
        if (!entry!.isIntersecting) return;
        seen.disconnect();
        tween(900, (t) => {
          const f = ease(t);
          quad = guess.map((p, i) => [p[0] + (sheet[i]![0] - p[0]) * f, p[1] + (sheet[i]![1] - p[1]) * f]) as Quad;
          drawMarks();
        });
      },
      { threshold: 0.6 },
    ).observe(frame);
  }
}
