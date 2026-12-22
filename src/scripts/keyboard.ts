// Brings the drawn keyboard to life: a key pressed on the visitor's own
// keyboard, or tapped in the drawing, lights up and says what it does in
// KeyBoSho's sample profile. Nothing is recorded and no key press is blocked.

const board = document.querySelector<HTMLElement>('[data-keyboard]');
const line = document.querySelector<HTMLElement>('[data-key-line]');

if (board && line) {
  const keys = new Map<string, HTMLElement>();
  for (const el of board.querySelectorAll<HTMLElement>('[data-key]')) keys.set(el.dataset.key!, el);
  let visible = false;
  let timer = 0;

  const show = (el: HTMLElement) => {
    for (const other of keys.values()) other.classList.toggle('down', other === el);
    line.replaceChildren(Object.assign(document.createElement('b'), { textContent: `${el.dataset.name}.` }), ` ${el.dataset.says}`);
    clearTimeout(timer);
    timer = window.setTimeout(() => el.classList.remove('down'), 1200);
  };

  new IntersectionObserver(([entry]) => (visible = entry!.isIntersecting), { threshold: 0.2 }).observe(board);
  addEventListener('keydown', (e) => {
    const typing = e.target instanceof Element && e.target.closest('input, .panel');
    const el = visible && !typing ? keys.get(e.code) : undefined;
    if (el) show(el);
  });
  board.addEventListener('pointerdown', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('[data-key]');
    if (el) show(el);
  });
}
