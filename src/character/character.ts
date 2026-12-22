// The character: where he is, what he is doing, and how he moves.
//
// He stands on the lines of the page (see ledges.ts). When a new part of the page
// scrolls into view he leaves past the side of the window and flies in beside a
// line there. His layer sits behind every text block, so passing something never
// hides it. While the large portrait on the cover is in view he stays away.

import './character.css';
import * as acting from './acting.ts';
import { figure, RIG } from './rig.ts';
import { apply, partsOf, rest, type Parts, type Pose } from './pose.ts';
import { measure, type Ground, type Ledge } from './ledges.ts';
import { Smoke } from './smoke.ts';

type Mode = 'away' | 'idle' | 'walk' | 'fly' | 'drag' | 'fall';

interface Point {
  x: number;
  y: number;
  /** Continue from here instead. Used while he is outside the window. */
  jump?: { x: number; y: number };
}

interface Options {
  onAsk: (figure: HTMLElement) => void;
  /** The large portrait, if this page has one. */
  portrait: Element | null;
  onMinimise: () => void;
  onDismiss: () => void;
}

const REMARKS = ['Whoa!', 'Hey, I was standing there.', 'Mind the suit!', 'Put me down gently.'];
const RAD = Math.PI / 180;
/** Height of the collar, where he is picked up, in drawing units. */
const COLLAR = 205;
/** The point the figure turns around, as in pose.ts. */
const PIVOT = 290;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const between = (a: number, b: number) => a + Math.random() * (b - a);

export class Character {
  private readonly layer = document.createElement('div');
  private readonly mover = document.createElement('div');
  private readonly body = document.createElement('button');
  private readonly bubble = document.createElement('p');
  private readonly parts: Parts;
  private readonly smoke: Smoke;
  private readonly stop = new AbortController();
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly watcher: ResizeObserver;

  private mode: Mode = 'away';
  private ground: Ground = { ledges: [], width: 0, header: 0, sticky: false };
  private ledge: Ledge | undefined;
  /** Feet, in page coordinates. */
  private x = 0;
  private y = 0;
  private vx = 0;
  private vy = 0;
  /** Height, half the width, and pixels per drawing unit. */
  private h = 0;
  private half = 0;
  private k = 1;

  private pose: Pose = { ...rest };
  private gesture: acting.Beat[] = [];
  private path: Point[] = [];
  private target: { ledge: Ledge; x: number } | undefined;
  private goal = 0;
  private stride = 0;
  /** Walking because he is in the way, not for fun. */
  private hurry = false;
  private lift = 0;
  private speed = 0;
  private landing = 0;
  private strolls = 0;
  private greeted = false;

  private swing = 0;
  private swingV = 0;
  private grab: { id: number; from: Point; x: number; y: number; lastX: number; moved: boolean } | undefined;
  /** True until the click that ends a drag has passed. */
  private dragged = false;
  private fallTime = 0;
  /** Ledges in view, close enough below to land on. */
  private catchers: Ledge[] = [];

  private pointer: { x: number; y: number; at: number } | undefined;
  private glance = { x: 0, y: 0 };
  private nextGlance = 0;
  private nextBlink = 1;
  private nextStroll = 6;
  private nextPuff = 0;
  private talkUntil = 0;
  private clock = 0;
  private last = 0;
  private frame = 0;
  private quietTimer = 0;
  private bubbleTimer = 0;

  constructor(private readonly options: Options) {
    this.layer.className = 'character-layer';
    this.mover.className = 'character';
    this.body.type = 'button';
    this.body.className = 'figure';
    this.body.setAttribute('aria-label', 'Drawing of Justin. Press to ask a question.');
    this.body.innerHTML = figure('c');
    this.bubble.className = 'bubble';
    this.bubble.setAttribute('aria-hidden', 'true');
    this.bubble.hidden = true;

    const tools = document.createElement('div');
    tools.className = 'character-tools';
    tools.append(
      this.tool('Minimise the character', 'M5 17h14', options.onMinimise),
      this.tool('Remove the character', 'M6 6l12 12M18 6L6 18', options.onDismiss),
    );
    this.mover.append(this.body, tools, this.bubble);
    this.smoke = new Smoke(this.layer);
    this.layer.append(this.mover);
    this.parts = partsOf(this.body);
    this.mover.style.visibility = 'hidden';
    document.body.append(this.layer);

    const on = { signal: this.stop.signal };
    const passive = { ...on, passive: true };
    addEventListener('scroll', () => this.settleSoon(170), passive);
    addEventListener('pointermove', (e) => this.look(e), passive);
    addEventListener('pointerdown', (e) => this.look(e), passive);
    this.calm.addEventListener('change', () => this.reset(), on);
    this.body.addEventListener('pointerdown', (e) => this.press(e), on);
    this.body.addEventListener('pointermove', (e) => this.move(e), on);
    this.body.addEventListener('pointerup', (e) => this.release(e), on);
    this.body.addEventListener('pointercancel', (e) => this.release(e), on);
    this.body.addEventListener('dragstart', (e) => e.preventDefault(), on);
    // A click after a drag is part of the drag. Keyboard presses arrive here too.
    this.body.addEventListener(
      'click',
      () => {
        if (this.dragged) this.dragged = false;
        else this.options.onAsk(this.body);
      },
      on,
    );

    document.addEventListener('character:talk', (e) => this.talk((e as CustomEvent<number>).detail), on);
    document.addEventListener('character:fly', () => this.showOff(), on);
    document.addEventListener('character:room', () => this.makeRoom(), on);

    this.watcher = new ResizeObserver(() => this.remeasure());
    this.watcher.observe(document.body);
    for (const el of document.querySelectorAll('[data-solid], [data-ledge]')) this.watcher.observe(el);
    addEventListener('resize', () => this.remeasure(), on);

    this.survey();
    this.settleSoon(0);
  }

  // ---------------------------------------------------------------- public

  /** Moves the mouth for a while, as if reading an answer aloud. */
  talk(seconds: number) {
    if (this.calm.matches) return;
    this.talkUntil = this.clock + seconds;
    if (this.mode === 'walk' && !this.hurry) this.mode = 'idle';
    this.wake();
  }

  /** Takes off and lands somewhere else, just because someone asked. */
  showOff() {
    if (this.mode === 'away') return this.flyBy();
    if (this.mode !== 'idle' && this.mode !== 'walk') return;
    const others = this.inView().filter((l) => l !== this.ledge);
    const to = others[0] ?? this.ledge;
    if (!to) return;
    const x = to === this.ledge ? this.spot(to, this.x < (to.x0 + to.x1) / 2 ? 0.9 : 0.1) : this.spot(to);
    this.travel(to, x, true);
  }

  /**
   * The question panel opened, grew or closed. Nobody could see him behind it, so
   * he steps aside, or leaves until there is room. The panel shows his portrait.
   */
  private makeRoom() {
    this.adapt(true);
    this.settleSoon(120);
  }

  destroy() {
    this.stop.abort();
    this.watcher.disconnect();
    cancelAnimationFrame(this.frame);
    clearTimeout(this.quietTimer);
    clearTimeout(this.bubbleTimer);
    this.layer.remove();
  }

  // ---------------------------------------------------------------- places

  private tool(label: string, path: string, action: () => void) {
    const b = document.createElement('button');
    b.type = 'button';
    b.title = label;
    b.setAttribute('aria-label', label);
    b.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`;
    b.addEventListener('click', action);
    return b;
  }

  private remeasure() {
    this.adapt(false);
    this.settleSoon(200);
  }

  /** Reads the layout. */
  private survey() {
    const size = { width: this.body.offsetWidth, height: this.body.offsetHeight };
    this.h = size.height;
    this.half = size.width / 2;
    this.k = this.h / RIG.height;
    this.ground = measure(size);
  }

  /**
   * Reads the layout again and moves him with it. When text has moved he does so
   * at once, so it never ends up under him. `gently` lets him walk there instead.
   */
  private adapt(gently: boolean) {
    this.survey();
    const again = (old: Ledge) => this.ground.ledges.find((l) => l.at === old.at);
    const share = (x: number, l: Ledge) => (x - l.x0) / Math.max(1, l.x1 - l.x0);

    if (this.mode === 'fly' && this.target) {
      const { ledge, x } = this.target;
      const next = again(ledge);
      if (!next) return this.reset();
      this.target = { ledge: next, x: this.spot(next, share(x, ledge)) };
      for (const p of this.path) p.y += next.y - ledge.y;
      const end = this.path[this.path.length - 1];
      if (end) end.x = this.target.x;
    } else if (this.ledge) {
      const old = this.ledge;
      const same = again(old);
      if (!same) return this.reset();
      this.ledge = same;
      if (gently && !this.calm.matches) {
        const free = this.within(same, this.x);
        if (Math.abs(free - this.x) > 1) this.walkTo(free, true);
        else this.goal = this.within(same, this.goal);
      } else {
        this.mode = 'idle';
        this.place(this.spot(same, share(this.x, old)), same.y);
        this.draw();
      }
    }
  }

  /** Leaves the page, then comes back on whichever ledge is in view. */
  private reset() {
    this.mode = 'away';
    this.ledge = undefined;
    this.target = undefined;
    this.path = [];
    this.pose = { ...rest };
    this.draw();
    this.settleSoon(120);
  }

  /** The place on a ledge closest to `x`, with all of him on it. */
  private within(l: Ledge, x: number) {
    return clamp(x, l.x0 + this.half, l.x1 - this.half);
  }

  /** A place on a ledge, from 0 at the left end to 1 at the right end. */
  private spot(l: Ledge, share = between(0.12, 0.5)) {
    return this.within(l, l.x0 + share * (l.x1 - l.x0));
  }

  /** Top and bottom of the part of the page a visitor can see. */
  private view() {
    const { header, sticky } = this.ground;
    return { top: sticky ? scrollY + header : Math.max(scrollY, header), bottom: scrollY + innerHeight };
  }

  private inView(): Ledge[] {
    const { top, bottom } = this.view();
    const middle = top + (bottom - top) * 0.6;
    return this.ground.ledges
      .filter((l) => l.y - this.h > top - 4 && l.y < bottom - 4)
      .sort((a, b) => Math.abs(a.y - middle) - Math.abs(b.y - middle));
  }

  private settleSoon(ms: number) {
    clearTimeout(this.quietTimer);
    this.quietTimer = window.setTimeout(() => this.settle(), ms);
  }

  /** One of him at a time: is the large portrait still in view? */
  private portraitInView() {
    const r = this.options.portrait?.getBoundingClientRect();
    return !!r && Math.min(r.bottom, innerHeight) - Math.max(r.top, this.ground.header) > r.height * 0.3;
  }

  /** Once scrolling has stopped: is there a better place to stand? */
  private settle() {
    if (this.mode === 'drag' || this.mode === 'fall') return;
    if (this.portraitInView()) return this.leave();
    // The panel stays put while the page scrolls, so it now covers other ledges.
    if (document.querySelector('.panel:not([hidden])')) this.adapt(true);
    this.wake();
    const seen = this.inView();
    const now = this.mode === 'fly' ? this.target?.ledge : this.ledge;
    if (!seen.length || (now && seen.includes(now))) return;
    this.travel(seen[0]!, this.spot(seen[0]!));
  }

  private onScreen() {
    const { top, bottom } = this.view();
    return this.mode !== 'away' && this.y > top && this.y - this.h < bottom;
  }

  // ---------------------------------------------------------------- moving

  private travel(to: Ledge, x: number, direct = false) {
    if (this.calm.matches) {
      this.arrive(to, x);
      this.draw();
      return;
    }
    const first = this.mode === 'away';
    const visible = !first && this.onScreen();
    const up = this.h * 0.2;
    const w = this.half * 2;
    const end = { x, y: to.y - up * 1.3 };
    const { width } = this.ground;
    const outside = to.openRight ? width + w : -w;

    if (direct) {
      this.path = [{ x: (this.x + x) / 2, y: Math.min(this.y, to.y) - up * 2.4 }, end];
    } else if (visible) {
      const exit = this.ledge && !this.ledge.openRight ? -w : width + w;
      this.path = [{ x: exit, y: this.y - up * 2, jump: { x: outside, y: to.y - up * 2 } }, end];
    } else {
      this.place(outside, to.y - up * 2);
      this.path = [end];
    }
    this.target = { ledge: to, x };
    this.takeOff(visible);
    // The edge of light he needs on dark parts of the page, see character.css.
    this.mover.classList.toggle('night', to.night);
  }

  /** Starts along the path that was just laid out. */
  private takeOff(visible: boolean) {
    let length = 0;
    let from: Point = { x: this.x, y: this.y };
    for (const p of this.path) {
      length += Math.hypot(p.x - from.x, p.y - from.y);
      from = p.jump ?? p;
    }
    // Long trips are faster, so he never keeps a reader waiting.
    this.speed = clamp(length / 1.5, this.h * 4.2, this.h * 7.5);
    this.lift = visible && this.mode !== 'fly' ? 0.26 : 0;
    this.mode = 'fly';
    this.ledge = undefined;
    this.gesture = [];
    this.wake();
  }

  /** Flies out past the nearest side of the window. */
  private leave() {
    if (this.mode === 'away' || (this.mode === 'fly' && !this.target)) return;
    if (this.calm.matches || !this.onScreen()) {
      this.mode = 'away';
      this.ledge = this.target = undefined;
      this.path = [];
      this.draw();
      return;
    }
    const w = this.half * 2;
    const right = this.ledge ? this.ledge.openRight && (!this.ledge.openLeft || this.x > this.ground.width / 2) : true;
    this.path = [{ x: right ? this.ground.width + w : -w, y: this.y - this.h * 0.5 }];
    this.target = undefined;
    this.takeOff(true);
  }

  /** Crosses the window once, when someone asks to see him fly beside the portrait. */
  private flyBy() {
    if (this.calm.matches) return;
    const w = this.half * 2;
    this.place(-w, scrollY + innerHeight * 0.8);
    this.path = [
      { x: this.ground.width * 0.45, y: scrollY + innerHeight * 0.72 },
      { x: this.ground.width + w, y: scrollY + innerHeight * 0.45 },
    ];
    this.target = undefined;
    this.takeOff(false);
  }

  private place(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.vx = this.vy = 0;
  }

  private arrive(ledge: Ledge, x = this.x) {
    const greet = this.strolls === 0 && !this.greeted;
    this.mode = 'idle';
    this.ledge = ledge;
    this.target = undefined;
    this.path = [];
    this.place(x, ledge.y);
    this.mover.classList.toggle('night', ledge.night);
    this.strolls = 0;
    this.nextStroll = this.clock + between(5, 9);
    if (greet) {
      this.greeted = true;
      this.gesture = [[0.5, {}], ...acting.wave()];
    } else if (Math.random() < 0.5) {
      this.gesture = [[0.35, {}], ...acting.fixTie()];
    }
  }

  private fly(dt: number) {
    if (this.lift > 0) {
      this.lift -= dt;
      return;
    }
    const top = this.speed;
    const agile = this.h * 30;
    const to = this.path[0];
    const goal = this.target;
    if (!goal && !to) {
      // He has flown out of the window.
      this.mode = 'away';
      return;
    }
    const last = !!goal && this.path.length <= 1;
    const x = (to ?? goal)!.x;
    const y = to?.y ?? goal!.ledge.y + 2;
    const dx = x - this.x;
    const dy = y - this.y;
    const d = Math.hypot(dx, dy) || 1;
    // Fast in the open, slower into corners, slowest for the last step down.
    const pace = to ? clamp((last ? this.h * 0.35 : this.h) + d * (last ? 2.6 : 3), 0, top) : this.h * 0.95;
    const turn = agile * dt;
    this.vx += clamp((dx / d) * pace - this.vx, -turn, turn);
    this.vy += clamp((dy / d) * pace - this.vy, -turn, turn);
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (to) {
      if (d < (last ? this.h * 0.12 : this.h * 0.3)) {
        if (to.jump) this.place(to.jump.x, to.jump.y);
        this.path.shift();
      }
    } else if (goal && this.y >= goal.ledge.y - 1) {
      this.landing = 0.14;
      this.arrive(goal.ledge, this.within(goal.ledge, this.x));
    }

    if (this.clock > this.nextPuff) {
      this.nextPuff = this.clock + 0.035;
      const a = this.pose.tilt * RAD;
      for (const side of [58, 262]) {
        const u = side - 160;
        const v = 350 - PIVOT;
        this.smoke.emit(
          this.x + (u * Math.cos(a) - v * Math.sin(a)) * this.k,
          this.y + (PIVOT - RIG.sole + u * Math.sin(a) + v * Math.cos(a)) * this.k,
          this.h * 0.1,
        );
      }
    }
  }

  private walkTo(x: number, hurry = false) {
    this.goal = x;
    this.hurry = hurry;
    this.mode = 'walk';
    this.gesture = [];
    this.wake();
  }

  private walk(dt: number) {
    // He waits for a pointer that reaches him, so he is easy to catch.
    if (!this.hurry && this.mover.matches(':hover')) this.goal = this.x;
    const dir = Math.sign(this.goal - this.x) || 1;
    const step = this.h * (this.hurry ? 0.8 : 0.42) * dt;
    this.x += dir * step;
    // The legs turn exactly as fast as he moves, so the feet do not slide.
    this.stride += (step / (acting.STRIDE * this.k)) * Math.PI * 2;
    if ((this.goal - this.x) * dir <= 0) {
      this.mode = 'idle';
      this.nextStroll = this.clock + between(7, 14);
    }
  }

  private fall(dt: number) {
    const before = this.y;
    this.vy = Math.min(this.vy + this.h * 15 * dt, this.h * 9);
    this.x = clamp(this.x + this.vx * dt, this.half, this.ground.width - this.half);
    this.y += this.vy * dt;
    this.vx *= 1 - 1.5 * dt;
    this.swing += this.swingV * dt;
    this.swing *= 1 - 5 * dt;
    const half = this.half * 0.8;
    const under = this.catchers.find(
      (l) => before <= l.y + 1 && this.y >= l.y && this.x > l.x0 + half && this.x < l.x1 - half,
    );
    if (under) {
      const hard = clamp(this.vy / (this.h * 60), 0.05, 0.2);
      this.arrive(under, this.within(under, this.x));
      this.landing = hard;
      this.gesture = hard > 0.09 ? acting.recover() : [];
      return;
    }
    this.fallTime += dt;
    // Nothing to land on: light the jetpack and go back.
    if (this.fallTime > (this.catchers.length ? 1.4 : 0.28)) {
      const to = this.nearest();
      if (to) this.travel(to, this.within(to, this.x), true);
      else this.reset();
    }
  }

  private nearest(): Ledge | undefined {
    const seen = this.inView();
    const far = (l: Ledge) => Math.hypot(l.y - this.y, clamp(this.x, l.x0, l.x1) - this.x);
    return (seen.length ? seen : [...this.ground.ledges]).sort((a, b) => far(a) - far(b))[0];
  }

  // -------------------------------------------------------------- dragging

  private look(e: PointerEvent) {
    this.pointer = { x: e.clientX, y: e.clientY, at: this.clock };
  }

  private press(e: PointerEvent) {
    if (e.button !== 0) return;
    this.dragged = false;
    const at = { x: e.clientX, y: e.clientY };
    this.grab = { id: e.pointerId, from: at, ...at, lastX: at.x, moved: false };
    this.body.setPointerCapture(e.pointerId);
  }

  private move(e: PointerEvent) {
    const g = this.grab;
    if (!g || g.id !== e.pointerId) return;
    if (!g.moved && Math.hypot(e.clientX - g.from.x, e.clientY - g.from.y) > 6) {
      g.moved = true;
      this.dragged = true;
      this.mode = 'drag';
      this.ledge = undefined;
      this.target = undefined;
      this.gesture = [];
      this.swing = this.swingV = 0;
      this.mover.classList.add('held');
      this.layer.classList.add('raised');
      this.say(REMARKS[Math.floor(Math.random() * REMARKS.length)]!, 2.2);
      this.wake();
    }
    g.x = e.clientX;
    g.y = e.clientY;
    if (g.moved && this.calm.matches) {
      this.hang(1);
      this.draw();
    }
  }

  private release(e: PointerEvent) {
    const g = this.grab;
    if (!g || g.id !== e.pointerId) return;
    this.grab = undefined;
    if (!g.moved) return;
    // The browser sends no click when the pointer was cancelled or left the figure.
    setTimeout(() => (this.dragged = false), 0);
    this.mover.classList.remove('held');
    this.layer.classList.remove('raised');
    this.hush();
    if (this.calm.matches) {
      const to = this.nearest();
      if (to) this.arrive(to, this.within(to, this.x));
      this.draw();
      return;
    }
    this.mode = 'fall';
    this.fallTime = 0;
    this.vx = clamp(this.vx, -this.h * 5, this.h * 5);
    this.vy = clamp(this.vy, -this.h * 5, this.h * 3);
    const half = this.half * 0.8;
    this.catchers = this.inView().filter(
      (l) => l.y >= this.y - 2 && l.y - this.y < this.h * 3.2 && this.x > l.x0 + half && this.x < l.x1 - half,
    );
    this.wake();
  }

  /** Follows the pointer, held by the collar. */
  private hang(ease: number) {
    const g = this.grab;
    if (!g) return;
    const a = this.swing * RAD;
    const arm = PIVOT - COLLAR;
    const x = g.x + scrollX - arm * Math.sin(a) * this.k;
    const y = g.y + scrollY + (RIG.sole - PIVOT + arm * Math.cos(a)) * this.k;
    this.x += (x - this.x) * ease;
    this.y += (y - this.y) * ease;
  }

  private drag(dt: number) {
    const g = this.grab;
    if (!g) return;
    const px = this.x;
    const py = this.y;
    // The faster the hand moves, the further the legs swing out behind.
    const hand = (g.x - g.lastX) / dt;
    g.lastX = g.x;
    const pull = clamp(hand * 0.045, -55, 55);
    this.swingV += (130 * (pull - this.swing) - 9 * this.swingV) * dt;
    this.swing += this.swingV * dt;
    this.hang(1 - Math.exp(-26 * dt));
    this.vx += ((this.x - px) / dt - this.vx) * 0.3;
    this.vy += ((this.y - py) / dt - this.vy) * 0.3;
  }

  // --------------------------------------------------------------- talking

  private say(text: string, seconds: number) {
    this.bubble.textContent = text;
    this.bubble.hidden = false;
    clearTimeout(this.bubbleTimer);
    this.bubbleTimer = window.setTimeout(() => this.hush(), seconds * 1000);
  }

  private hush() {
    this.bubble.hidden = true;
  }

  // ----------------------------------------------------------------- loop

  private wake() {
    if (this.frame || this.calm.matches) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    if (this.calm.matches) return;
    const dt = (now - this.last) / 1000;
    const still = this.mode === 'idle' && !this.gesture.length && this.landing < 0.004 && this.clock > this.talkUntil;
    // Standing still needs half as many frames.
    if (dt < (still ? 0.03 : 0.004)) {
      this.frame = requestAnimationFrame(this.tick);
      return;
    }
    this.last = now;
    const smoking = this.step(Math.min(dt, 0.05));
    const busy = this.mode !== 'idle' && this.mode !== 'away';
    if (busy || smoking || this.onScreen()) this.frame = requestAnimationFrame(this.tick);
  };

  private step(dt: number): boolean {
    this.clock += dt;
    if (this.mode === 'fly') this.fly(dt);
    else if (this.mode === 'walk') this.walk(dt);
    else if (this.mode === 'drag') this.drag(dt);
    else if (this.mode === 'fall') this.fall(dt);
    else if (this.mode === 'idle') this.idle();
    this.ease(dt);
    this.draw();
    return this.smoke.step(dt);
  }

  private idle() {
    const l = this.ledge;
    if (!l || this.gesture.length || this.clock < this.talkUntil || this.clock < this.nextStroll) return;
    // After a few strolls he settles down, so he does not distract from reading.
    if (this.strolls >= 3) return;
    if (this.mover.matches(':hover') || this.mover.querySelector(':focus-visible')) return;
    this.strolls++;
    this.nextStroll = this.clock + between(7, 14);
    const room = l.x1 - l.x0 - this.half * 2;
    if (room < this.h * 0.35 || Math.random() < 0.25) {
      this.gesture = Math.random() < 0.6 ? acting.fixGlasses() : acting.fixTie();
      return;
    }
    const step = between(0.5, 1.8) * this.h * (Math.random() < 0.5 ? -1 : 1);
    const reachable = this.within(l, this.x + step);
    const farEnd = this.within(l, this.x < (l.x0 + l.x1) / 2 ? l.x1 : l.x0);
    this.walkTo(Math.abs(reachable - this.x) > this.h * 0.25 ? reachable : farEnd);
  }

  /** Eyes follow the pointer, or wander when it has been still. */
  private lookAround() {
    const t = this.clock;
    if (this.pointer && t - this.pointer.at < 5) {
      const dx = this.pointer.x + scrollX - this.x;
      const dy = this.pointer.y + scrollY - (this.y - this.h * 0.79);
      const d = Math.hypot(dx, dy) + this.h * 0.45;
      this.glance = { x: dx / d, y: dy / d };
    } else if (t > this.nextGlance) {
      this.nextGlance = t + between(1.6, 4.5);
      this.glance = Math.random() < 0.45 ? { x: 0, y: 0.1 } : { x: between(-0.9, 0.9), y: between(-0.3, 0.6) };
    }
  }

  /** The pose for this moment, and how quickly to get there. */
  private aim(): [pose: Partial<Pose>, speed: number] {
    const t = this.clock;
    switch (this.mode) {
      case 'walk':
        return [acting.walking(Math.sign(this.goal - this.x) || 1, this.stride), 22];
      case 'fly': {
        if (this.lift > 0) return [acting.crouching, 16];
        const top = this.h * 4.2;
        return [acting.flying(t, clamp(this.vx / top, -1, 1), clamp(this.vy / top, -1, 1)), 12];
      }
      case 'drag':
        return [acting.dangling(t, this.swingV), 18];
      case 'fall':
        return [{ ...acting.falling(t), tilt: this.swing }, 18];
      default:
        return t < this.talkUntil ? [{ ...acting.talking(t), ...acting.explaining(t) }, 16] : [{}, 11];
    }
  }

  /** Moves the current pose towards the one to aim for. */
  private ease(dt: number) {
    this.lookAround();
    let [pose, speed] = this.aim();
    const beat = this.gesture[0];
    if (beat) {
      pose = { ...pose, ...beat[1] };
      speed = 15;
      beat[0] -= dt;
      if (beat[0] <= 0) this.gesture.shift();
    }
    const to: Pose = { ...rest, ...acting.looking(this.glance.x, this.glance.y), ...pose };
    const f = 1 - Math.exp(-speed * dt);
    for (const key in to) {
      const part = key as keyof Pose;
      this.pose[part] += (to[part] - this.pose[part]) * f;
    }
    // These two follow the feet and the hand exactly.
    if (this.mode === 'walk') this.pose.bob = to.bob;
    if (this.mode === 'drag') this.pose.tilt = this.swing;
    this.landing *= Math.exp(-9 * dt);
  }

  private draw() {
    if (this.mode === 'away') {
      this.mover.style.visibility = 'hidden';
      return;
    }
    const t = this.clock;
    const out = { ...(this.calm.matches ? rest : this.pose) };
    if (this.calm.matches) {
      if (this.mode === 'drag') Object.assign(out, acting.held);
    } else {
      // Breathing, blinking and the bounce of a landing go on top of any pose.
      const breath = Math.sin(t * 2.1);
      if (this.mode === 'idle') {
        out.squash += breath * 0.0055;
        out.armL += breath * 0.9;
        out.armR -= breath * 0.9;
      }
      if (this.landing > 0.002) out.squash += this.landing * Math.cos((0.2 - this.landing) * 26);
      if (t > this.nextBlink) {
        const b = (t - this.nextBlink) / 0.15;
        if (b >= 1) this.nextBlink = t + (Math.random() < 0.15 ? 0.12 : between(2, 5.5));
        else if (this.mode !== 'drag' && this.mode !== 'fall') out.lids = Math.max(out.lids, Math.sin(b * Math.PI));
      }
    }
    apply(this.parts, out);
    const s = this.mover.style;
    s.visibility = '';
    s.transform = `translate3d(${(this.x - this.half).toFixed(2)}px,${(this.y - this.h).toFixed(2)}px,0)`;
    this.mover.classList.toggle('flip', this.x - scrollX > this.ground.width * 0.55);
  }
}
