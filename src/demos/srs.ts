// The scheduler of Frenmot, from public/js/lib/srs.js in its repository: SM-2 with
// the default settings. Left out are the parts one short session never reaches,
// such as reviews that are days late.

export type Grade = 0 | 1 | 2 | 3;
export const GRADES = ['Again', 'Hard', 'Good', 'Easy'] as const;

export interface Card {
  state: 'new' | 'learning' | 'review' | 'relearning';
  step: number;
  ease: number;
  /** In days. */
  interval: number;
  /** Minutes until the next review. */
  wait: number;
}

const DAY = 24 * 60;
const learning = [1, 10];
const relearning = [10];

export const newCard = (from: Partial<Card> = {}): Card => ({ state: 'new', step: 0, ease: 2.5, interval: 0, wait: 0, ...from });

const days = (card: Card, interval: number): Card => ({ ...card, state: 'review', step: 0, interval, wait: interval * DAY });

export function schedule(card: Card, grade: Grade): Card {
  if (card.state === 'review') {
    const { ease, interval } = card;
    if (grade === 0) {
      return { state: 'relearning', step: 0, ease: Math.max(1.3, ease - 0.2), interval: 1, wait: relearning[0]! };
    }
    const hard = Math.max(interval + 1, Math.round(interval * 1.2));
    const good = Math.max(hard + 1, Math.round(interval * ease));
    const easy = Math.max(good + 1, Math.round(interval * ease * 1.3));
    if (grade === 1) return days({ ...card, ease: Math.max(1.3, ease - 0.15) }, hard);
    if (grade === 2) return days(card, good);
    return days({ ...card, ease: ease + 0.15 }, easy);
  }

  const again = card.state === 'relearning';
  const steps = again ? relearning : learning;
  const state = again ? 'relearning' : 'learning';
  if (grade === 0) return { ...card, state, step: 0, wait: steps[0]! };
  if (grade === 1) {
    // Hard repeats the step. On the first one it waits halfway to the second.
    const halfway = steps.length > 1 ? (steps[0]! + steps[1]!) / 2 : steps[0]! * 1.5;
    return { ...card, state, wait: card.step ? steps[card.step]! : halfway };
  }
  if (grade === 2 && card.step + 1 < steps.length) return { ...card, state, step: card.step + 1, wait: steps[card.step + 1]! };
  if (again) return days(card, Math.max(1, card.interval) + (grade === 3 ? 1 : 0));
  return days(card, grade === 3 ? 4 : 1);
}

/** "6m", "4d", "1.5mo", as on the buttons of the app. */
export function short(wait: number): string {
  if (wait < 60) return `${Math.max(1, Math.round(wait))}m`;
  const n = wait / DAY;
  return n < 30 ? `${Math.round(n)}d` : `${Math.round(n / 3) / 10}mo`;
}

/** "in 10 min", "tomorrow", "in 4 days" */
export function inWords(wait: number): string {
  if (wait < 60) return `in ${Math.max(1, Math.round(wait))} min`;
  const n = Math.round(wait / DAY);
  return n === 1 ? 'tomorrow' : `in ${n} days`;
}
