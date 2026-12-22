// The small copy of Frenmot on the page: one text, and the words in it. The verb
// forms are what its own lemmatizer returns for each word, and the starting deck
// comes from its 300-word starter list.

export interface Word {
  id: string;
  /** How the word is kept in the list. */
  show: string;
  en: string;
  pos: string;
  example: string;
}

const one = 'Ma sœur préfère les fraises, mais elles étaient trop chères ce matin.';
const two = 'Nous prenons le train et nous achetons du pain à la gare.';

export const words: Word[] = [
  { id: 'matin', show: 'le matin', en: 'morning', pos: 'noun', example: 'Je bois un café chaque matin.' },
  { id: 'trop', show: 'trop', en: 'too, too much', pos: 'adverb', example: 'C’est trop cher.' },
  { id: 'prendre', show: 'prendre', en: 'to take', pos: 'verb', example: 'Je prends le train demain.' },
  { id: 'acheter', show: 'acheter', en: 'to buy', pos: 'verb', example: 'J’achète du pain tous les matins.' },
  { id: 'soeur', show: 'la sœur', en: 'sister', pos: 'noun', example: one },
  { id: 'preferer', show: 'préférer', en: 'to prefer', pos: 'verb', example: one },
  { id: 'fraise', show: 'la fraise', en: 'strawberry', pos: 'noun', example: one },
  { id: 'etre', show: 'être', en: 'to be', pos: 'verb', example: one },
  { id: 'cher', show: 'cher', en: 'expensive', pos: 'adjective', example: one },
  { id: 'train', show: 'le train', en: 'train', pos: 'noun', example: two },
  { id: 'pain', show: 'le pain', en: 'bread', pos: 'noun', example: two },
  { id: 'gare', show: 'la gare', en: 'station', pos: 'noun', example: two },
];

/** The words in the list at the start, and how far along each one is. */
export const deck = [
  { id: 'matin', state: 'review', interval: 6 },
  { id: 'trop', state: 'learning', step: 1 },
  { id: 'prendre', state: 'review', interval: 2 },
  { id: 'acheter', state: 'new' },
] as const;

/** Plain text, or a word that can be tapped: how it is written, its id, and the form it is. */
export type Part = string | { text: string; id: string; form?: string };

export const text: Part[] = [
  'Ma ',
  { text: 'sœur', id: 'soeur' },
  ' ',
  { text: 'préfère', id: 'preferer', form: 'présent, je; présent, il/elle' },
  ' les ',
  { text: 'fraises', id: 'fraise' },
  ', mais elles ',
  { text: 'étaient', id: 'etre', form: 'imparfait, ils/elles' },
  ' ',
  { text: 'trop', id: 'trop' },
  ' ',
  { text: 'chères', id: 'cher' },
  ' ce ',
  { text: 'matin', id: 'matin' },
  '. Nous ',
  { text: 'prenons', id: 'prendre', form: 'présent, nous; impératif présent, nous' },
  ' le ',
  { text: 'train', id: 'train' },
  ' et nous ',
  { text: 'achetons', id: 'acheter', form: 'présent, nous; impératif présent, nous' },
  ' du ',
  { text: 'pain', id: 'pain' },
  ' à la ',
  { text: 'gare', id: 'gare' },
  '.',
];
