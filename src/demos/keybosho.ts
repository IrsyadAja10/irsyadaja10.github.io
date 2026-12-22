// Brings the small KeyBoSho to life: a key pressed on the visitor's own keyboard,
// or tapped in the drawing, lights up and says what it does in the chosen profile.
// Nothing is recorded and no key press is blocked.

import { pick } from './tools.ts';

const PLAIN = 'Not remapped. The key works normally.';

export function start(root: HTMLElement) {
  const name = root.querySelector<HTMLElement>('[data-key-name]')!;
  const says = root.querySelector<HTMLElement>('[data-key-says]')!;
  const drawn = [...root.querySelectorAll<HTMLElement>('[data-key]')];
  // How each key looks in the default profile, to go back to.
  const looks = new Map(drawn.map((el) => [el, { className: el.className, html: el.innerHTML }]));
  let gaming = false;
  let shown = 'CapsLock';
  let visible = false;
  let timer = 0;

  const meaning = (el: HTMLElement) => (gaming ? (el.dataset.gaming ?? PLAIN) : el.dataset.says!);

  function describe(code: string) {
    const el = drawn.find((k) => k.dataset.key === code);
    if (!el) return;
    shown = code;
    name.textContent = el.dataset.name!;
    says.textContent = meaning(el);
  }
  function press(code: string, aloud = true) {
    // A screen reader is not told about every key somebody types.
    says.parentElement!.setAttribute('aria-live', aloud ? 'polite' : 'off');
    describe(code);
    for (const el of drawn) el.classList.toggle('down', el.dataset.key === code);
    clearTimeout(timer);
    timer = window.setTimeout(() => drawn.forEach((el) => el.classList.remove('down')), 900);
  }

  function change(profile: string) {
    gaming = profile === 'gaming';
    pick(root, 'profile', profile);
    for (const [el, look] of looks) {
      el.className = look.className;
      el.innerHTML = look.html;
      if (!gaming) continue;
      el.classList.remove('does', 'off', 'shortcut');
      el.querySelector('em')?.remove();
      if (el.dataset.gaming) {
        el.classList.add('off');
        const off = document.createElement('em');
        off.textContent = 'Off';
        // The style sheet of the component only reaches elements with its mark.
        const cap = el.querySelector('span')!;
        for (const a of cap.attributes) if (a.name.startsWith('data-astro')) off.setAttribute(a.name, '');
        cap.append(off);
      }
    }
    describe(gaming ? 'MetaLeft' : shown === 'MetaLeft' ? 'CapsLock' : shown);
  }

  root.addEventListener('click', (e) => {
    const button = (e.target as Element).closest<HTMLElement>('button[data-profile]');
    if (button) change(button.dataset.profile!);
  });
  root.addEventListener('pointerdown', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('[data-key]');
    if (el) press(el.dataset.key!);
  });
  // Pressed with the keyboard, a drawn key sends a click without a pointer.
  root.addEventListener('click', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('button[data-key]');
    if (el && !(e as PointerEvent).pointerType) press(el.dataset.key!);
  });

  new IntersectionObserver(([entry]) => (visible = entry!.isIntersecting), { threshold: 0.3 }).observe(root);
  addEventListener('keydown', (e) => {
    if (!visible || (e.target instanceof Element && e.target.closest('input, .panel'))) return;
    // One of its own shortcuts: Ctrl, Alt and G switch to the Gaming profile.
    if (e.code === 'KeyG' && e.ctrlKey && e.altKey && !gaming) change('gaming');
    else press(e.code, false);
  });
}
