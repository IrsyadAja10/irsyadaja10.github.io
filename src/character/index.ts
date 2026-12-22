// Puts the character on the page, in the header, or away, and remembers which.
// The portrait on the cover is alive as long as he is not removed.

import { Character } from './character.ts';
import { Head, Portrait } from './head.ts';

export type Presence = 'on' | 'min' | 'off';

let character: Character | undefined;
let portrait: Portrait | undefined;

const cover = document.querySelector<HTMLElement>('[data-portrait]');
const dock = document.querySelector<HTMLElement>('[data-dock]');
const restore = document.querySelector<HTMLButtonElement>('[data-character-restore]');

async function ask(opener: HTMLElement) {
  const { togglePanel } = await import('./panel.ts');
  togglePanel(opener);
}

/** The button that opens the questions. A page can have two, and hide one. */
export const askButton = () =>
  [...document.querySelectorAll<HTMLElement>('[data-ask]')].find((b) => b.offsetWidth > 0);

export function setPresence(next: Presence, byVisitor = true) {
  document.documentElement.dataset.character = next;
  if (byVisitor) {
    try {
      localStorage.setItem('character', next);
    } catch {
      // Storage can be refused. The choice then lasts until the page closes.
    }
  }
  const hadFocus = document.activeElement?.closest('.character, [data-dock], [data-character-restore]');
  character?.destroy();
  character = undefined;
  dock?.replaceChildren();
  if (restore) restore.hidden = next !== 'off';

  if (next === 'off') {
    portrait?.destroy();
    portrait = undefined;
  } else if (cover) {
    portrait ??= new Portrait(cover);
  }

  let focus = askButton();
  if (next === 'on') {
    character = new Character({
      portrait: cover,
      onAsk: ask,
      onMinimise: () => setPresence('min'),
      onDismiss: () => setPresence('off'),
    });
  } else if (next === 'min' && dock) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'dock-head';
    button.title = 'Bring the character back';
    button.setAttribute('aria-label', 'Bring the character back');
    button.append(new Head().el);
    button.addEventListener('click', () => setPresence('on'));
    dock.append(button);
    focus = button;
  }
  if (byVisitor && hadFocus) focus?.focus({ preventScroll: true });
}
