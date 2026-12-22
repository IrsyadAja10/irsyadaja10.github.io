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
  const color = getComputedStyle(document.querySelector('header')!).backgroundColor;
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

// On the home page the name appears in the header once the big one has gone.
const masthead = document.querySelector('[data-masthead]');
if (masthead) {
  const header = document.querySelector('header')!;
  new IntersectionObserver(([entry]) => header.classList.toggle('past', !entry!.isIntersecting), {
    rootMargin: '-72px 0px 0px',
  }).observe(masthead);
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
