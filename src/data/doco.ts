// The small copy of DOCO on the page. The letter and the library are the samples
// from the screenshots in its repository, and the filed result is what
// processing/classify.py makes of that letter.

import type { Quad } from '../demos/homography.ts';

/** The photo, in pixels. Corners are shares of it. */
export const photo = { width: 288, height: 372 };
/** Where the sheet lies in the photo. */
export const sheet: Quad = [
  [0.215, 0.125],
  [0.83, 0.085],
  [0.905, 0.87],
  [0.095, 0.915],
];
export const corners = ['Top left', 'Top right', 'Bottom right', 'Bottom left'];

export interface Doc {
  title: string;
  sub: string;
  date: string;
  /** Words inside the document. The search finds them too. */
  text: string;
}

export const library: Doc[] = [
  { title: 'Payslip November', sub: 'Work · Northwind Services Ltd', date: 'Nov 30, 2026', text: 'payslip salary net pay employee' },
  { title: 'Lab results', sub: 'Medical · Greenfield Hospital', date: 'Sep 21, 2026', text: 'laboratory blood patient doctor' },
  { title: 'Insurance, Harbour Insurance Ltd', sub: 'Insurance · Harbour Insurance Ltd', date: 'Jun 2, 2026', text: 'policy number premium policyholder' },
  { title: 'Bills, City Power Services Ltd', sub: 'Bills · City Power Services Ltd', date: 'Nov 4, 2026', text: 'electricity billing period amount due' },
  { title: 'Passport', sub: 'Identity', date: 'Jan 10, 2017', text: 'passport nationality date of birth' },
];

export const letter = {
  from: 'City Water Board',
  subject: 'Water bill',
  lines: [
    ['Bill date', '02/12/2026'],
    ['Due date', '28/12/2026'],
    ['Meter reading', '1182'],
  ],
  total: ['Amount due', 'Rs. 640.00'],
  end: 'Thank you for paying on time.',
};
export const filed: Doc = {
  title: 'Bills, City Water Board',
  sub: 'Bills · City Water Board · due Dec 28',
  date: 'Dec 2, 2026',
  text: 'city water board water bill amount due meter reading 1182 thank you for paying on time',
};
