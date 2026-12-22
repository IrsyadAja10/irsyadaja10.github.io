// Runs on every page. Small on purpose: the character and the question panel
// are separate files that load once the page is idle.

import type { Presence } from '../character/index.ts';

const root = document.documentElement;

function saved(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

// Theme ---------------------------------------------------------------------

const systemDark = matchMedia('(prefers-color-scheme: dark)');
const toggle = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');

const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches);

/** Names the button after what it does next, and gives phones a matching browser bar. */
function showTheme() {
  toggle?.setAttribute('aria-label', isDark() ? 'Switch to light theme' : 'Switch to dark theme');
  if (!root.dataset.theme) return;
  const color = getComputedStyle(document.body).backgroundColor;
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) meta.content = color;
}

toggle?.addEventListener('click', () => {
  const next = isDark() ? 'light' : 'dark';
  root.dataset.theme = next;
  try {
    localStorage.setItem('theme', next);
  } catch {
    // Private windows can refuse storage. The theme still changes for this visit.
  }
  showTheme();
});
systemDark.addEventListener('change', showTheme);
showTheme();

// Header --------------------------------------------------------------------

// A light patch in the header sits behind the link of the part you are reading.
const links = [...document.querySelectorAll<HTMLAnchorElement>('header nav a')];
const bar = links[0]?.closest('nav');
if (bar) {
  const here = document.createElement('i');
  here.className = 'here';
  here.setAttribute('aria-hidden', 'true');
  here.style.opacity = '0';
  bar.prepend(here);
  let current: HTMLAnchorElement | undefined;

  const show = (link: HTMLAnchorElement | undefined, moved = false) => {
    if (link === current && !moved) return;
    // On its first appearance it does not slide in from the side.
    here.style.transition = current && !moved ? '' : 'opacity 0.2s';
    current = link;
    for (const l of links) {
      if (l === link) l.setAttribute('aria-current', 'true');
      else l.removeAttribute('aria-current');
    }
    here.style.opacity = link ? '1' : '0';
    if (!link) return;
    here.style.width = `${link.offsetWidth}px`;
    here.style.transform = `translateX(${link.offsetLeft}px)`;
  };

  const parts = links.flatMap((link) => {
    const part = document.getElementById(link.hash.slice(1));
    return part ? [{ link, part }] : [];
  });
  const find = () => {
    const line = innerHeight * 0.4;
    show(parts.filter(({ part }) => part.getBoundingClientRect().top < line).pop()?.link);
  };
  if (parts.length) {
    let waiting = 0;
    addEventListener('scroll', () => (waiting ||= requestAnimationFrame(() => ((waiting = 0), find()))), { passive: true });
    find();
  } else {
    show(links.find((l) => l.hasAttribute('aria-current')));
  }
  new ResizeObserver(() => show(current, true)).observe(bar);
}

// Copying the email address --------------------------------------------------

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  let timer = 0;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy!);
      button.classList.add('done');
      button.querySelector('[data-copy-text]')!.textContent = 'Copied';
    } catch {
      // Not allowed here: open the mail program instead.
      location.href = `mailto:${button.dataset.copy}`;
      return;
    }
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      button.classList.remove('done');
      button.querySelector('[data-copy-text]')!.textContent = 'Copy';
    }, 1800);
  });
}

// Character -----------------------------------------------------------------

const presence = saved('character');
const setPresence = async (next: Presence, byVisitor = true) =>
  (await import('../character/index.ts')).setPresence(next, byVisitor);

const restore = document.querySelector<HTMLButtonElement>('[data-character-restore]');
restore?.addEventListener('click', () => setPresence('on'));
document.addEventListener('character:presence', (e) => setPresence((e as CustomEvent<Presence>).detail));

for (const button of document.querySelectorAll<HTMLElement>('[data-ask]')) {
  button.addEventListener('click', async () => {
    const { togglePanel } = await import('../character/panel.ts');
    togglePanel(button);
  });
}
// The portrait itself can be pressed too. For the keyboard there is the button in it.
const portrait = document.querySelector('[data-portrait]');
portrait?.querySelector('svg')?.addEventListener('click', () => portrait.querySelector<HTMLElement>('[data-ask]')?.click());

if (presence === 'off') {
  // Removed on an earlier visit: nothing is loaded, only the way back is shown.
  root.dataset.character = 'off';
  if (restore) restore.hidden = false;
} else {
  const start = () => setPresence(presence === 'min' ? 'min' : 'on', false);
  const whenIdle = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 400));
  if (document.readyState === 'complete') whenIdle();
  else addEventListener('load', whenIdle, { once: true });
}
