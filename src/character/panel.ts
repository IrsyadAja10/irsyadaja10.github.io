// The question panel. It opens beside the page, not over all of it, and the
// page stays usable. Answers come from src/data/answers.ts.

import './panel.css';
import { answers, greeting, noMatch, suggestions, type Answer } from '../data/answers.ts';
import { findAnswer } from './match.ts';
import { Head } from './head.ts';

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
};
const icon = (d: string) =>
  `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const send = (name: string, detail?: unknown) => document.dispatchEvent(new CustomEvent(name, { detail }));

class Panel {
  private readonly el = make('section', 'panel');
  private readonly log = make('div', 'panel-log');
  private readonly picks = make('div', 'panel-picks');
  private readonly input = make('input');
  private readonly head = new Head();
  private readonly tools = make('p', 'panel-tools');
  private asked = new Set<string>();
  private opener: HTMLElement | undefined;

  constructor() {
    this.el.setAttribute('role', 'dialog');
    this.el.setAttribute('aria-labelledby', 'panel-title');
    this.el.hidden = true;
    // The character keeps out of the way of everything solid.
    this.el.dataset.solid = '';

    const top = make('div', 'panel-top');
    const title = make('h2', '', 'Ask me');
    title.id = 'panel-title';
    title.tabIndex = -1;
    title.append(make('small', '', 'I answer from what is on this site'));
    const close = make('button', 'panel-close');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close');
    close.innerHTML = icon('M6 6l12 12M18 6 6 18');
    close.addEventListener('click', () => this.close());
    top.append(this.head.el, title, close);

    this.log.setAttribute('role', 'log');
    this.log.tabIndex = 0;
    this.log.setAttribute('aria-label', 'Questions and answers');
    this.write(make('p', 'panel-said', greeting));

    const form = make('form', 'panel-form');
    this.input.type = 'text';
    this.input.placeholder = 'Your question';
    this.input.setAttribute('aria-label', 'Your question');
    this.input.maxLength = 200;
    this.input.autocomplete = 'off';
    this.input.enterKeyHint = 'send';
    const ask = make('button');
    ask.setAttribute('aria-label', 'Ask');
    ask.innerHTML = icon('M12 19V5M6 11l6-6 6 6');
    form.append(this.input, ask);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const question = this.input.value.trim();
      this.input.value = '';
      if (question) this.ask(question);
      this.input.focus();
    });

    const note = make('p', 'panel-note', 'The answers were written in advance and are found by keyword. Nothing you type leaves this page.');
    this.el.append(top, this.log, this.picks, form, note, this.tools);
    this.el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.close();
    });
    document.body.append(this.el);
    this.offer();
  }

  get open() {
    return !this.el.hidden;
  }

  show(opener: HTMLElement) {
    this.opener = opener;
    this.el.hidden = false;
    this.offerTools();
    this.head.wake();
    this.head.lookAt(-0.3, 0.5);
    send('character:room');
    // On a touch screen the keyboard would cover the suggestions, so the title
    // takes the focus there.
    if (matchMedia('(hover: hover)').matches) this.input.focus({ preventScroll: true });
    else this.el.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }

  close() {
    this.el.hidden = true;
    this.head.sleep();
    send('character:room');
    this.opener?.focus({ preventScroll: true });
    // The character may have left, and then he cannot take the focus back.
    if (document.activeElement !== this.opener) {
      [...document.querySelectorAll<HTMLElement>('[data-ask]')].find((b) => b.offsetWidth > 0)?.focus({ preventScroll: true });
    }
  }

  private write(...nodes: Node[]) {
    const entry = make('div', 'panel-entry');
    entry.append(...nodes);
    this.log.append(entry);
    // Show the question and the start of its answer, even when the answer is long.
    this.log.scrollTo({ top: entry.offsetTop - this.log.offsetTop - 6 });
  }

  private ask(question: string) {
    this.asked.add(question);
    const found: Answer = findAnswer(question, answers) ?? noMatch;
    const said = make('div', 'panel-said');
    said.append(make('p', '', found.text));
    if (found.links?.length) {
      const list = make('ul');
      for (const link of found.links) {
        const item = make('li');
        const a = make('a', '', link.label);
        a.href = link.href;
        // On a phone the panel covers the page, so it makes way for the place it points to.
        a.addEventListener('click', () => {
          if (link.href.startsWith('/#') && matchMedia('(max-width: 719px)').matches) this.close();
        });
        item.append(a);
        if (link.text) item.append(` ${link.text}`);
        list.append(item);
      }
      said.append(list);
    }
    this.write(make('p', 'panel-asked', question), said);
    this.el.classList.add('busy');
    this.offer();
    const seconds = Math.min(4.5, 0.9 + found.text.length / 45);
    this.head.talk(seconds);
    send('character:room');
    send('character:talk', seconds);
    if (found.action === 'fly') send('character:fly');
  }

  /** Three questions nobody has asked yet. */
  private offer() {
    const had = this.picks.contains(document.activeElement);
    this.picks.replaceChildren(
      ...suggestions
        .filter((s) => !this.asked.has(s))
        .slice(0, 3)
        .map((s) => {
          const b = make('button', '', s);
          b.type = 'button';
          b.addEventListener('click', () => this.ask(s));
          return b;
        }),
    );
    if (had) (this.picks.querySelector('button') ?? this.input).focus();
  }

  /** The ways to put the character away, or to bring it back. */
  private offerTools() {
    const state = document.documentElement.dataset.character ?? 'on';
    const tool = (text: string, next: string) => {
      const b = make('button', '', text);
      b.type = 'button';
      b.addEventListener('click', () => {
        send('character:presence', next);
        this.offerTools();
      });
      return b;
    };
    this.tools.replaceChildren(
      ...(state === 'on'
        ? [tool('Minimise the character', 'min'), tool('Remove it', 'off')]
        : [tool('Bring the character back', 'on')]),
    );
  }
}

let panel: Panel | undefined;

export function togglePanel(opener: HTMLElement) {
  panel ??= new Panel();
  if (panel.open) panel.close();
  else panel.show(opener);
}
