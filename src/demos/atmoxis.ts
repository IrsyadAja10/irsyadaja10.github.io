// Brings the small Atmoxis to life: the sun can be dragged along its arc, or moved
// with the arrow keys, and everything else follows the hour.

import { now, sunrise, sunset } from '../data/atmoxis.ts';
import { arc, at, clock } from './day.ts';
import { ease, tween } from './tools.ts';

export function start(root: HTMLElement) {
  const get = <T extends Element>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const field = get<HTMLElement>('arc');
  const input = get<HTMLInputElement>('time');
  const gone = get<SVGPathElement>('gone');
  const handle = get<SVGGElement>('handle');
  const sky = get<SVGSVGElement>('sky');
  const texts = { clock: get('clock'), degrees: get('degrees'), sentence: get('sentence'), caption: get('caption'), pressure: get('pressure') };
  const hint = root.querySelector('.hint')!;

  const write = (el: Element, words: string | number) => {
    if (el.textContent !== String(words)) el.textContent = String(words);
  };

  function show(minutes: number) {
    const min = Math.round(Math.min(1439, Math.max(0, minutes)));
    const t = at(min);
    write(texts.clock, clock(min));
    write(texts.degrees, t.degrees);
    write(texts.sentence, t.sentence);
    write(texts.caption, t.caption);
    write(texts.pressure, t.pressure);
    gone.style.strokeDashoffset = String(1 - t.way);
    handle.setAttribute('transform', `translate(${t.x.toFixed(2)} ${t.y.toFixed(2)})`);
    handle.classList.toggle('set', !t.day);
    if (sky.dataset.sky !== t.sky) sky.dataset.sky = t.sky;
    if (sky.dataset.day !== String(t.day)) {
      sky.dataset.day = String(t.day);
      root.classList.toggle('night', !t.day);
    }
    input.value = String(min);
    input.setAttribute('aria-valuetext', `${clock(min)}, ${t.degrees} degrees`);
  }

  // From the finger to the hour. Past the ends of the arc it goes on into the night.
  function hour(x: number) {
    const box = field.getBoundingClientRect();
    const at = ((x - box.left) / box.width) * arc.width;
    const from = arc.cx - arc.rx;
    const to = arc.cx + arc.rx;
    if (at < from) return sunrise - (from - at) * 7;
    if (at > to) return sunset + (at - to) * 5;
    return sunrise + (Math.acos((arc.cx - at) / arc.rx) / Math.PI) * (sunset - sunrise);
  }

  let stop = () => {};
  let held = -1;
  const take = () => {
    stop();
    hint.classList.add('gone');
  };
  field.addEventListener('pointerdown', (e) => {
    take();
    held = e.pointerId;
    field.setPointerCapture(held);
    // A tap somewhere else on the arc: the sun travels there.
    const from = Number(input.value);
    const to = hour(e.clientX);
    if (Math.abs(to - from) > 40) stop = tween(450, (t) => show(from + (to - from) * ease(t)));
  });
  field.addEventListener('pointermove', (e) => {
    if (e.pointerId !== held) return;
    if (Math.abs(e.movementX) > 0) {
      stop();
      show(hour(e.clientX));
    }
  });
  const drop = () => (held = -1);
  field.addEventListener('pointerup', drop);
  field.addEventListener('pointercancel', drop);
  input.addEventListener('input', () => {
    take();
    show(Number(input.value));
  });

  // The first time it comes into view, the morning passes by.
  new IntersectionObserver(
    ([entry], seen) => {
      if (!entry!.isIntersecting) return;
      seen.disconnect();
      if (held < 0 && Number(input.value) === now) stop = tween(2000, (t) => show(sunrise + (now - sunrise) * ease(t)));
    },
    { threshold: 0.8 },
  ).observe(field);
}
