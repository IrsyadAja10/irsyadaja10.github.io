// A head that blinks, talks and looks where it is told to: small in the question
// panel and the header, and large as the portrait on the cover. It only draws a
// frame when something moves.

import { looking, talking } from './acting.ts';
import { bust } from './face.ts';
import { apply, partsOf, rest, type Parts, type Pose } from './pose.ts';
import { small } from './shapes-small.ts';

let count = 0;

export class Head {
  readonly el: HTMLElement;
  protected readonly parts: Parts;
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)');
  private pose: Pose = { ...rest };
  private look = { x: 0, y: 0 };
  private lookedAt = 0;
  private talkUntil = 0;
  private frame = 0;
  private last = 0;
  private blink = 0;
  private timer = 0;

  /** `el` is an element that already holds a drawing. Without it a small head is made. */
  constructor(el?: HTMLElement) {
    if (el) {
      this.el = el;
    } else {
      this.el = document.createElement('span');
      this.el.className = 'head-face';
      this.el.setAttribute('aria-hidden', 'true');
      this.el.innerHTML = bust(`h${count++}`, [120, 165, 1640, 1640], { ...small, melt: 9 });
    }
    this.parts = partsOf(this.el);
    apply(this.parts, this.pose);
  }

  /** Starts blinking now and then. Call `sleep` when it leaves the page. */
  wake() {
    clearTimeout(this.timer);
    if (this.calm.matches) return;
    this.timer = window.setTimeout(
      () => {
        this.blink = performance.now();
        // With nothing to follow, the eyes wander a little and come back.
        if (this.blink - this.lookedAt > 6000) {
          const away = Math.random() < 0.45;
          this.look = away ? { x: Math.random() * 1.2 - 0.6, y: Math.random() * 0.6 - 0.2 } : { x: 0, y: 0 };
        }
        this.run();
        this.wake();
      },
      1800 + Math.random() * 3200,
    );
  }

  sleep() {
    clearTimeout(this.timer);
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  /** Both numbers run from -1 to 1. */
  lookAt(x: number, y: number) {
    this.look = { x, y };
    this.lookedAt = performance.now();
    this.run();
  }

  talk(seconds: number) {
    this.talkUntil = performance.now() + seconds * 1000;
    this.run();
  }

  private run() {
    if (this.frame || this.calm.matches) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    const busy = now < this.talkUntil;
    const aim: Pose = { ...rest, ...looking(this.look.x, this.look.y), ...(busy ? talking(now / 1000) : {}) };
    const f = 1 - Math.exp(-(busy ? 14 : 8) * dt);
    let moving = 0;
    for (const key in aim) {
      const part = key as keyof Pose;
      const step = (aim[part] - this.pose[part]) * f;
      this.pose[part] += step;
      moving = Math.max(moving, Math.abs(step));
    }
    const b = (now - this.blink) / 150;
    apply(this.parts, { ...this.pose, lids: b < 1 ? Math.sin(b * Math.PI) : 0 });
    this.frame = busy || moving > 0.004 || b < 1 ? requestAnimationFrame(this.tick) : 0;
  };
}

/** The portrait on the cover. It rests while nobody can see it. */
export class Portrait extends Head {
  private readonly stop = new AbortController();
  private readonly seen: IntersectionObserver;
  private visible = false;

  constructor(el: HTMLElement) {
    super(el);
    this.seen = new IntersectionObserver(([entry]) => {
      this.visible = entry!.isIntersecting;
      if (this.visible) this.wake();
      else this.sleep();
    });
    this.seen.observe(el);
    const on = { signal: this.stop.signal, passive: true };
    addEventListener('pointermove', (e) => this.follow(e), on);
    document.addEventListener('character:talk', (e) => this.visible && this.talk((e as CustomEvent<number>).detail), on);
  }

  private follow(e: PointerEvent) {
    if (!this.visible) return;
    // From a point between the eyes, which is the middle of the glasses.
    const r = this.parts.glasses!.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy) + r.width * 0.85;
    this.lookAt(dx / d, dy / d);
  }

  destroy() {
    this.stop.abort();
    this.seen.disconnect();
    this.sleep();
  }
}
