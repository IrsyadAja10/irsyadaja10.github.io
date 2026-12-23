// Run with `npm test`. Checks that questions reach the right prepared answer.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findAnswer } from '../src/character/match.ts';
import { answers, suggestions } from '../src/data/answers.ts';

const reply = (q: string) => findAnswer(q, answers)?.text ?? '';

const cases: [question: string, expected: RegExp][] = [
  ['What have you built?', /main projects/],
  ['What is your stack?', /Mostly Python/],
  ['How do I contact you?', /is best\. My code/],
  ['Are you available?', /Available immediately/],
  ['are you looking for an internship', /Open to internships/],
  ['Es-tu disponible pour une alternance ?', /alternance/],
  ['Which project should I open first?', /Open DOCO first/],
  ['Do you write tests?', /37 unit tests/],
  ['Have you worked in a team?', /Krishna Bansal/],
  ['How is this site made?', /With Astro/],
  ['Tell me about DOCO', /paperwork/],
  ['what is aldren', /assistant for Windows/],
  ['keybosho?', /remap keys/],
  ['tell me about frenmot', /French vocabulary/],
  ['the weather app', /almanac/],
  ['Do you know React?', /React is in DOCO/],
  ['do you know c#', /C# is in ALDREN/],
  ['Any .NET experience?', /\.NET is in/],
  ['Have you used Docker?', /Docker is in DOCO/],
  ['do you know java', /not on my CV/],
  ['Do you know JavaScript?', /JavaScript is in/],
  ['have you used php', /PHP is on my CV/],
  ['What languages do you speak?', /Bengali \(native\)/],
  ['Do you speak French?', /French \(intermediate \(B1\)\)/i],
  ['What programming languages do you know?', /Mostly Python/],
  ['which languages do you know', /To talk/],
  ['Where do you study?', /EPITA/],
  ['where are you based', /Paris/],
  ['what is your work experience', /Private tutor/],
  ['can I see your CV?', /no CV to download/],
  ['what is your phone number', /off the site/],
  ['how old are you', /off the site/],
  ['what salary do you expect', /won’t guess/],
  ['who are you', /^I’m Justin D’Costa/],
  ['are you a bot?', /written in advance/],
  ['do a trick', /Watch this/],
  ['bonjour', /Hello/],
  ['how do i conatct you', /is best\. My code/],
];

for (const [question, expected] of cases) {
  test(question, () => assert.match(reply(question), expected));
}

test('a question with no match gets no answer', () => {
  for (const q of ['what is the capital of Peru', 'asdf qwerty', '???', '']) assert.equal(reply(q), '');
});

test('every suggested question has an answer', () => {
  for (const q of suggestions) assert.notEqual(reply(q), '');
});
