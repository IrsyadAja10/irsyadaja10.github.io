// Brings the small Frenmot to life: tap a word to look it up and keep it, and it
// joins the cards on the right. Again, Hard, Good and Easy plan the next review
// with the scheduler of the app, and the underlines in the text follow.

import { deck, words, type Word } from '../data/frenmot.ts';
import { inWords, newCard, schedule, short, type Card, type Grade } from './srs.ts';
import { calm, make } from './tools.ts';

export function start(root: HTMLElement) {
  const get = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const tokens = [...root.querySelectorAll<HTMLButtonElement>('[data-word]')];
  const paper = get('card');
  const face = get('face');
  const answer = get('answer');
  const show = get<HTMLButtonElement>('show');
  const grades = get('grades');
  const done = get('done');
  const add = get<HTMLButtonElement>('add');
  const kept = get('kept');
  const listen = get<HTMLButtonElement>('listen');

  const word = (id: string) => words.find((w) => w.id === id)!;
  let cards = new Map<string, Card>();
  /** Today's cards, the next one first. */
  let queue: string[] = [];
  let looked = tokens[1]!;

  function reset() {
    cards = new Map(deck.map(({ id, ...from }) => [id, newCard(from)]));
    queue = [...cards.keys()];
  }

  // The text ------------------------------------------------------------------------

  function underline() {
    for (const t of tokens) {
      const card = cards.get(t.dataset.word!);
      if (card) t.dataset.state = card.state;
      else delete t.dataset.state;
    }
  }

  function look(token: HTMLButtonElement) {
    looked = token;
    for (const t of tokens) t.setAttribute('aria-pressed', String(t === token));
    const w = word(token.dataset.word!);
    const card = cards.get(w.id);
    const status = card && { new: 'New', learning: 'Learning', relearning: 'Learning', review: 'Reviewing' }[card.state];
    get('slip-word').textContent = token.textContent!.trim();
    get('slip-form').textContent = token.dataset.form ? `Form of ${w.show} (${token.dataset.form}).` : '';
    get('slip-about').textContent = card ? `${w.show}, ${w.en}. ${status}.` : 'Not in your words yet.';
    add.hidden = Boolean(card);
    kept.hidden = !card;
    get('add-text').textContent = `Add ${w.show}`;
  }

  root.addEventListener('click', (e) => {
    const token = (e.target as Element).closest<HTMLButtonElement>('[data-word]');
    if (token) look(token);
  });

  add.addEventListener('click', () => {
    const w = word(looked.dataset.word!);
    cards.set(w.id, newCard());
    // The new word is the next card, so you can see what became of it.
    const wasDone = !queue.length;
    queue.splice(wasDone ? 0 : 1, 0, w.id);
    underline();
    look(looked);
    looked.focus({ preventScroll: true });
    if (wasDone) next();
    else count();
  });

  // Reading aloud, with a French voice if the device has one.
  if ('speechSynthesis' in window) {
    const voice = () => {
      const french = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('fr'));
      return french.find((v) => v.lang.replace('_', '-') === 'fr-FR') ?? french[0];
    };
    const ready = () => (listen.hidden = !voice());
    ready();
    speechSynthesis.addEventListener?.('voiceschanged', ready);
    listen.addEventListener('click', () => {
      const line = new SpeechSynthesisUtterance(looked.textContent!.trim());
      line.voice = voice() ?? null;
      line.lang = 'fr-FR';
      line.rate = 0.9;
      speechSynthesis.cancel();
      speechSynthesis.speak(line);
    });
  }

  // The cards --------------------------------------------------------------------------

  function count() {
    const states = queue.map((id) => cards.get(id)!.state);
    const of = (...kinds: Card['state'][]) => String(states.filter((s) => kinds.includes(s)).length);
    root.querySelector('[data-count="new"]')!.textContent = of('new');
    root.querySelector('[data-count="learning"]')!.textContent = of('learning', 'relearning');
    root.querySelector('[data-count="review"]')!.textContent = of('review');
  }

  /** Shows the first card of the queue, or what comes on the next days. */
  function next() {
    const id = queue[0];
    face.hidden = !id;
    show.hidden = !id;
    grades.hidden = true;
    done.hidden = Boolean(id);
    count();
    if (!id) {
      const rows = [...cards].sort(([, a], [, b]) => a.wait - b.wait).slice(0, 5);
      get('next').replaceChildren(
        ...rows.map(([key, card]) => {
          const row = make('li');
          const name = make('b', '', word(key).show);
          name.lang = 'fr';
          row.append(name, make('span', '', inWords(card.wait)));
          return row;
        }),
      );
      return;
    }
    const w: Word = word(id);
    get('prompt').textContent = w.show;
    get('pos').textContent = w.pos;
    get('en').textContent = w.en;
    get('example').textContent = w.example;
    answer.hidden = true;
    for (const b of grades.querySelectorAll<HTMLElement>('[data-grade]')) {
      b.querySelector('span')!.textContent = short(schedule(cards.get(id)!, Number(b.dataset.grade) as Grade).wait);
    }
  }

  const move = (frames: Keyframe[], ms: number, easing = 'cubic-bezier(0.22, 1, 0.36, 1)') =>
    calm() ? Promise.resolve() : paper.animate(frames, { duration: ms, easing }).finished;

  show.addEventListener('click', () => {
    answer.hidden = false;
    show.hidden = true;
    grades.hidden = false;
    if (!calm()) answer.animate([{ opacity: 0, transform: 'translateY(8px)' }, {}], { duration: 260, easing: 'ease-out' });
    grades.querySelector<HTMLElement>('[data-grade="2"]')!.focus({ preventScroll: true });
  });

  let busy = false;
  grades.addEventListener('click', async (e) => {
    const button = (e.target as Element).closest<HTMLElement>('[data-grade]');
    if (!button || busy) return;
    busy = true;
    const id = queue.shift()!;
    const card = schedule(cards.get(id)!, Number(button.dataset.grade) as Grade);
    cards.set(id, card);
    // A card that is due again within minutes comes back at the end of the pile.
    if (card.state !== 'review') queue.push(id);
    underline();
    look(looked);
    await move([{}, { transform: 'translateX(-28%) rotate(-7deg)', opacity: 0 }], 220, 'ease-in');
    next();
    busy = false;
    (queue.length ? show : get('again')).focus({ preventScroll: true });
    void move([{ transform: 'translateY(9px) scale(0.965)' }, {}], 380);
  });

  get('again').addEventListener('click', () => {
    reset();
    underline();
    look(looked);
    next();
    show.focus({ preventScroll: true });
  });

  reset();
  underline();
  look(looked);
  next();
}
