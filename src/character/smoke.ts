// Puffs from the jetpack. A fixed set of elements is reused, so flying never
// adds to the page.

interface Puff {
  el: HTMLElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
}

export class Smoke {
  private puffs: Puff[] = [];
  private next = 0;

  constructor(layer: HTMLElement, count = 22) {
    for (let i = 0; i < count; i++) {
      const el = document.createElement('i');
      el.className = 'puff';
      layer.append(el);
      this.puffs.push({ el, x: 0, y: 0, vx: 0, vy: 0, age: 1, life: 0, size: 0 });
    }
  }

  emit(x: number, y: number, size: number) {
    const p = this.puffs[this.next]!;
    this.next = (this.next + 1) % this.puffs.length;
    p.x = x;
    p.y = y;
    p.vx = (Math.random() - 0.5) * size * 5;
    p.vy = size * (5 + Math.random() * 5);
    p.age = 0;
    p.life = 0.4 + Math.random() * 0.35;
    p.size = size * (0.7 + Math.random() * 0.6);
    p.el.classList.toggle('spark', Math.random() < 0.3);
  }

  /** Moves every puff. Returns true while any is still visible. */
  step(dt: number): boolean {
    let busy = false;
    for (const p of this.puffs) {
      if (p.age >= p.life) continue;
      p.age += dt;
      const t = Math.min(p.age / p.life, 1);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy *= 1 - 2.5 * dt;
      const s = (p.size / 20) * (0.5 + t * 1.3);
      p.el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) scale(${s.toFixed(2)})`;
      p.el.style.opacity = String((1 - t) * 0.9);
      busy = busy || t < 1;
    }
    return busy;
  }
}
