// Finds the prepared answer that fits a question best. No model and no network:
// it counts which words and phrases of each answer appear in the question.

import type { Answer } from '../data/answers.ts';

/** Lower case, no accents, and names like C# kept in one piece. */
export function plain(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[’']/g, '')
    .replace(/c\s?#|c sharp/g, 'csharp')
    .replace(/c\+\+/g, 'cpp')
    .replace(/(^|\s)\.net\b/g, ' dotnet')
    .replace(/\.(js|cpp)\b/g, '$1')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Drops a plural s, so "projects" meets "project". */
const stem = (word: string) => (word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word);

/** True when the words differ by one typing slip: a letter added, lost, changed or swapped. */
function slip(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  let j = 0;
  while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  const restA = a.slice(i, a.length - j);
  const restB = b.slice(i, b.length - j);
  if (restA.length <= 1 && restB.length <= 1) return true;
  return restA.length === 2 && restB.length === 2 && restA[0] === restB[1] && restA[1] === restB[0];
}

function score(answer: Answer, question: string, words: string[]): number {
  let total = 0;
  for (const entry of answer.words) {
    // A leading ! marks a name, which counts more than an ordinary word.
    const name = entry.startsWith('!');
    const phrase = plain(name ? entry.slice(1) : entry);
    const parts = phrase.split(' ').map(stem);
    if (parts.length > 1) {
      if (` ${question} `.includes(` ${parts.join(' ')} `)) total += 2 + parts.length + (name ? 3 : 0);
    } else if (words.includes(parts[0]!)) {
      total += name ? 5 : 2;
    } else if (parts[0]!.length > 4 && words.some((w) => w.length > 4 && slip(w, parts[0]!))) {
      total += name ? 3 : 1.5;
    }
  }
  return total;
}

export function findAnswer(question: string, answers: Answer[]): Answer | undefined {
  const words = plain(question).split(' ').map(stem);
  const stemmed = words.join(' ');
  let best: Answer | undefined;
  let high = 1;
  for (const answer of answers) {
    const s = score(answer, stemmed, words);
    if (s > high) {
      high = s;
      best = answer;
    }
  }
  return best;
}
