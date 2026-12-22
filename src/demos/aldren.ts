// Brings the small ALDREN to life. The order and the rules are those of
// ToolGateway.cs: a refused call is logged too, silence counts as no, and nothing
// runs before every check has passed.

import { requests, steps, tiers, TIMEOUT, type Request, type StepId } from '../data/aldren.ts';
import { calm, make } from './tools.ts';

type State = 'wait' | 'now' | 'done' | 'stop' | 'skip';

export function start(root: HTMLElement) {
  const get = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const pill = get('pill');
  const line = get('line');
  const text = get('text');
  const mark = get('mark');
  const confirm = get('confirm');
  const what = get('what');
  const tier = get('tier');
  const left = get('left');
  const timer = get('timer');
  const log = get('log');
  const permission = get<HTMLInputElement>('permission');
  const asks = [...root.querySelectorAll<HTMLButtonElement>('[data-ask-for]')];

  /** Counts requests, so an old one stops when a new one starts. */
  let turn = 0;
  let answer: ((yes: boolean) => void) | undefined;

  const wait = (ms: number) => new Promise((done) => setTimeout(done, calm() ? 0 : ms));

  // The island -----------------------------------------------------------------

  /** Changes what the island shows, and lets it grow or shrink to the new size. */
  function morph(change: () => void) {
    const before = pill.getBoundingClientRect();
    change();
    const after = pill.getBoundingClientRect();
    if (calm() || !before.width) return;
    pill.animate(
      [
        { width: `${before.width}px`, height: `${before.height}px` },
        { width: `${after.width}px`, height: `${after.height}px` },
      ],
      { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
  }
  const say = (words: string, busy = false) =>
    morph(() => {
      confirm.hidden = true;
      line.hidden = false;
      text.textContent = words;
      mark.classList.toggle('busy', busy);
    });

  // The checks --------------------------------------------------------------------

  const set = (id: StepId, state: State, note = '') => {
    const row = root.querySelector<HTMLElement>(`[data-step="${id}"]`)!;
    row.dataset.state = state;
    row.querySelector('[data-note]')!.textContent = note;
  };
  const write = (request: Request, stage: string) => {
    const row = make('li', 'fresh');
    const time = new Date().toLocaleTimeString('en-GB');
    row.append(make('span', '', time), make('b', '', request.tool), make('span', '', stage));
    log.append(row);
    // The log only grows. The window on it shows the last lines.
    while (log.children.length > 4) log.firstElementChild!.remove();
  };

  async function run(request: Request) {
    const mine = ++turn;
    const old = () => mine !== turn;
    answer?.(false);
    asks.forEach((b, i) => b.setAttribute('aria-pressed', String(requests[i] === request)));
    for (const s of steps) set(s.id, 'wait');
    say(request.say, true);
    await wait(650);

    const pass = async (id: StepId, note = '', ms = 300) => {
      if (old()) return;
      set(id, 'now');
      await wait(ms);
      if (!old()) set(id, 'done', note);
    };
    /** Stops here. The refusal goes to the log like everything else. */
    const refuse = async (id: StepId, note: string, status: string, words: string) => {
      if (old()) return;
      set(id, 'now');
      await wait(300);
      if (old()) return;
      set(id, 'stop', note);
      const rest = steps.slice(steps.findIndex((s) => s.id === id) + 1, -1);
      for (const s of rest) if (s.id !== 'started' || id !== 'ask') set(s.id, 'skip');
      set('finished', 'done', status);
      write(request, status);
      say(words);
    };

    if (!request.known) return refuse('known', 'no such tool', 'UnknownTool', request.reply);
    await pass('known', `${request.tool}(${request.args})`);
    if (old()) return;
    if (request.permission === 'files.change' && !permission.checked)
      return refuse('permission', `${request.permission} is off`, 'PermissionDenied', 'Changing files is off. You can turn it on in Settings.');
    await pass('permission', request.permission);
    await pass('risk', request.tier);
    await pass('started', 'started', 200);
    if (old()) return;
    write(request, 'started');

    let confirmed = false;
    if (request.confirm) {
      set('ask', 'now', 'waiting for you');
      confirmed = await ask(request);
      if (old()) return;
      if (!confirmed) return refuse('ask', 'you said no', 'Declined', 'You declined, so the action didn’t run.');
      set('ask', 'done', 'you said yes');
    } else {
      set('ask', 'skip', 'not needed');
    }
    say(request.doing, true);
    await pass('run', 'done', 700);
    await pass('verify', 'yes');
    if (old()) return;
    set('finished', 'done', 'Succeeded');
    write(request, confirmed ? 'Succeeded, confirmed' : 'Succeeded');
    say(request.reply);
  }

  // The question ---------------------------------------------------------------------

  function ask(request: Request): Promise<boolean> {
    return new Promise((resolve) => {
      const inside = root.contains(document.activeElement);
      const until = performance.now() + TIMEOUT * 1000;
      const count = () => {
        const s = Math.max(0, Math.ceil((until - performance.now()) / 1000));
        left.textContent = `Answers No by itself in ${s} s`;
        if (!s) answer?.(false);
      };
      const clock = window.setInterval(count, 250);
      answer = (yes) => {
        answer = undefined;
        clearInterval(clock);
        timer.classList.remove('runs');
        resolve(yes);
      };
      morph(() => {
        what.textContent = request.confirm!;
        tier.textContent = tiers[request.tier];
        line.hidden = true;
        confirm.hidden = false;
        count();
      });
      timer.classList.add('runs');
      // As in the app, the safe answer has the focus. Only if you were here already.
      if (inside) get('no').focus({ preventScroll: true });
    });
  }
  get('no').addEventListener('click', () => answer?.(false));
  get('yes').addEventListener('click', () => answer?.(true));
  confirm.addEventListener('keydown', (e) => {
    if (e.key === 'y' || e.key === 'Y') answer?.(true);
    if (e.key === 'n' || e.key === 'N' || e.key === 'Escape') answer?.(false);
  });

  asks.forEach((b, i) => b.addEventListener('click', () => void run(requests[i]!)));

  // It starts with one request by itself, and then it is your turn to answer.
  for (const s of steps) set(s.id, 'wait');
  log.replaceChildren();
  say('Ask ALDREN anything');
  new IntersectionObserver(
    ([entry], seen) => {
      if (!entry!.isIntersecting) return;
      seen.disconnect();
      if (!turn) void run(requests[0]!);
    },
    { threshold: 0.7 },
  ).observe(get('steps'));
}
