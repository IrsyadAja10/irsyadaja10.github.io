# Design

This file records what was decided, why, and the rules the site follows. If a
component disagrees with it, one of the two is wrong and needs fixing.

## What the site is for

The reader is a recruiter, a hiring manager or an engineer with a dozen tabs open.
Within ten seconds they should know who I am, what I build, and have seen a real
project.

One fact ties most of my repositories together. DOCO runs on a home server. ALDREN runs its model on a laptop.
KeyBoSho sits between a keyboard and Windows. Frenmot keeps its data in the
browser. SelfReign has no internet permission. **The software runs on the
user's own machine.** Every direction, in both rounds, starts from there.

## Why there is a third version

Version 1 was a yellow page with a shelf of machines, and the drawn face did not
look like me. Version 2 was a magazine cover with a measured portrait. The face was
better, but the font and the finish of the interface did not feel polished. What
worked was that the projects were part of the site itself.

A condensed book serif told a story about magazines, not about
software. Flat bands of colour, thick lines and squarish buttons left every screen
looking half done, and screenshots of the apps were too small to read on a phone.

Both older rounds are kept at the end of this file.

## The idea: a quiet frame, and the software running in it

The answer was in the repositories. The five main apps are finished things,
and each has a look of its own: the dots of DOCO, the dark island of ALDREN, the
keys of KeyBoSho, the paper cards of Frenmot, the almanac of Atmoxis. A site that
adds a sixth loud style on top competes with them. So the frame went quiet (white
or almost black, one grey, one typeface), and every project got a **stage** in its
own colours and its own typeface, with a small part of the app that works.

A recruiter does not have to believe a description. They can drag the corner of a
scan, refuse a deletion or grade a flashcard, on a phone, in the page.

What each working copy shows is a rule taken from the code of the real app:

| Stage | What you can do | What it follows |
|---|---|---|
| DOCO | Drag the corners of a photographed letter, look at the flat page, file it, search inside it | The scan editor. The page is flattened with the same four-point mapping |
| ALDREN | Ask for something and answer the question it asks back | The order of checks in `ToolGateway.cs`: a refusal is logged too, and silence counts as no |
| KeyBoSho | Press any key on your own keyboard, or switch the profile | The keyboard page, with a sample profile |
| Frenmot | Tap a word in a text, keep it, review it | The word lookup and the scheduler, which is a port of `srs.js` |
| Atmoxis | Drag the sun through a day | The front page of the app, on one sample day in June |

They are rebuilt for this page with sample data, and the page says so. Nothing is
sent anywhere.

## Rules

**Type.** Google Sans Flex for everything. Eighteen open typefaces were set in the
real headline, the introduction and the small labels before it was chosen. It has
an optical size axis, so a heading is drawn tight and a label is drawn open from
the same file, and its round letters sit well beside the drawn portrait. Inter and
Geist would have done the job too, and nobody would have remembered it. Headings
are semibold in two tones: the name in ink with a full stop, and what it is in
grey. Google Sans Code is for code only. Three projects bring their own typeface,
and only inside their stage: Doto for DOCO, Newsreader for Frenmot, Fraunces for
Atmoxis. The names of his other languages are set in their own scripts, in Anek
Bangla, Anek Devanagari and Gulzar. All fonts are served from the site and cut down
to the letters it needs. A stand-in with the same average width keeps the page from
jumping while they load.

**Colour.** A white page by day, almost black at night. One grey for panels and one
for second-rank text. Blue marks what has the focus and what is done. The sky
behind the portrait returns once, behind the contact address. Every other colour
belongs to a project or to his face. All text has a contrast of at least 4.5 to 1,
in both themes and in every state of the demos.

**Finish.** One family of round corners: 24 to 36 px for stages and panels, 20 for
cards, 12 for things inside them, full circles for buttons. Everything you press is
at least 44 px high, gives a little under the finger and shows a ring for the
keyboard. Shadows only lift what really lies on top: a card, a panel, the header.
The header is one small dark pill, a nod to the island of ALDREN. Text never ends
in a lonely word or in half of a hyphenated one.

**Layout.** Every part has the same skeleton: a head, and a panel or stage under it.
Beside the head is a **lane** free of text, as high as he is plus a little air, and
the top edge of the panel is his floor. It is designed for a phone first. Nothing
scrolls sideways, down to 320 px. A keyboard with 104 keys would be too small
there, so phones get ten large keys, the ones the sample profile changes.

**Demos.** Without JavaScript a stage is a readable picture and is marked `inert`.
Its code loads when it is about to come into view, a few kilobytes each. Every one
works with a mouse, a finger and a keyboard. Sideways drags belong to the demo, up
and down still scrolls the page.

**Stacking.** Backgrounds, then the character, then text and stages (`.front`). A
part of the page may never create a stacking context, or he would vanish behind it.
While a visitor holds him he is on top of everything, because he is in their hand.
The moment they let go he is behind the text again.

**Motion.** Every movement means something. A demo shows once what it does: the
corners find the letter, a request goes through the checks, the morning passes.
From one page to the next, the icon and the name of a project travel along. He goes
where the reader is, and after three strolls in one place he settles down. With
reduced motion nothing travels, he appears where he is needed and still answers,
and the portrait is a picture. He can be minimised or removed at any time
(WCAG 2.2.2), and the choice is kept in the browser. Removing him also stops the
portrait.

**Words.** Plain first person. Facts come from the CV and the repositories.
Unfinished work is labelled as unfinished, and every featured project names a known
limit. No slogans, no percentages, no stars.

## The character

He is an SVG with named parts, moved by a small pose system. `face.ts` is the
head, `rig.ts` the body, `acting.ts` says what each state looks like, and
`character.ts` decides what he does and where. The portrait, the walking figure, the
question panel and the header all use the same head. There is no image file, no
library and no outside service.

**Likeness.** The first version was drawn by eye, and it showed. This one is
measured. Points on his face were found in the photo by a program running on the
computer it was drawn on, and `face.ts` uses the pixels of the photo as its
coordinates, so every version could be laid beside the photo at the same size.
The photo is not part of this project and was not sent anywhere.

What had been wrong: it was a cartoon of someone else. The face was short and
wide, the eyes were round and far too large, the nose was a button, the mouth a
wide grin, and the hair hung like a curtain on both sides of a parting.

1. Head outline, hairline and glasses traced from the measured points.
2. Hair in locks that follow the real strands, back from the forehead and away
   from the parting, with loose curls over the ears.
3. Light from the right as in the photo, in flat shapes, so the face has bones.
4. A long nose with a rounded tip, and full lips in their real colours.
5. Collar, lapels, tie and shoulders in the proportions of the photo.
6. The head on the small body, checked down to 44 px.
7. Smaller, calmer eyes. They had been drawn almost half as tall again as they
   are. A moustache of single hairs, and brows without a frown.
8. Eyes on their exact places, ears almost covered by the curls, a moustache that
   is dense at the corners of the mouth and light under the nose, and the light
   beard along the jaw.
9. Light and shade. Half of his face is in shadow in the photo, and that is what
   makes it slim. The drawing was lit evenly, so it still looked rounder and older
   than he does. Now the forehead goes from shade to light, the eye sockets, the
   side of the nose and the jaw are in shade, and the jaw is narrower. The eyes
   slope down a little to the outside and have lost their drawn-on lash line, the
   whites are greyer, the brows end in single hairs, and the shirt collar has its
   two points.
10. A shorter moustache, still dark, that ends just past the corners of the mouth.

At night a thin light edge separates his dark hair and suit from the page.

**Standing.** `ledges.ts` reads the layout once, cuts everything marked
`data-solid` out of each strip marked `data-ledge`, and keeps the widest free
part. If no part is wide enough, he does not go there. When the layout changes he
is moved at once, so text never ends up under him. The animation loop never reads
the layout.

**Answers.** The question panel looks for words in the question and shows an
answer written in advance, built from the same data files as the page. If
nothing matches, it says so and points to contact. Nothing typed is sent
anywhere.

## Round two, for the record

Version 2 started from a new portrait, measured from the photo. Version 3 keeps that
portrait and the character, and replaces the page around them.

### Three directions

Thirty-two open typefaces were set in his real headline first, and only then was
each direction built as a real page, by day, at night and on a phone.

**A. The portrait.** The first screen is the cover of a magazine about one person. His name runs
across the whole width, a large drawn portrait rises between the two words, and
his projects are the cover lines. Libre Caslon Condensed for names, Hanken
Grotesk for reading. Sky blue by day, the navy of his tie at night.

**B. The poster.** Every section is a poster in one strong colour, with the project's name as large
as the page and a screenshot laid over the letters. Anek Latin in its heaviest
condensed cut. No portrait on the first screen.

**C. The desktop.** The page is the screen of a computer, since that is where his software lives.
Sections are windows, projects are icons in a dock, and he stands on the title
bars. Stack Sans Notch on a lilac and blue ground.

### Review

The same three pages were compared from three points of view. A came out first in
all of them, for different reasons.

| | Why A and not B or C | What was wrong with A | Worth taking from B and C |
|---|---|---|---|
| **Hiring manager** | Only A says in plain words what all five projects are. | The first screen was so tall that a laptop showed no project at all. | B: large screenshots with nothing cropped. C: DOCO visible right at the start. |
| **Designer** | Only A's typeface can carry the page without shouting. | Too many type sizes, shoulders cut like a sticker, and not yet a real cover. | B: the head breaking into the name. C: window edges as places to stand. |
| **Frontend engineer** | Only A's idea survives long names and a 360 px phone. | "See the work" was below the fold at 1366 by 768, and the portrait and the figure made two of him. | B: one flat colour per project. C: a compact list of projects on phones. |

### Decision: A, as a real cover

It was changed before it was built, with the best parts of the other two:

- **A cover, not a banner.** The name spans the page, his hair rises between the
  two words (from B), and all five projects are in the first screen as links
  (from C, on phones as a compact list).
- **"See the work" is above the fold** at 1366 by 768, and the DOCO screenshot
  follows right behind it.
- **One of him at a time.** While the portrait is in view, the small figure stays
  away. When the portrait has gone, he flies in.
- **The portrait is alive.** It blinks, follows the pointer and speaks the
  answers. The speech bubble beside his mouth is a real button.
- **Each project shows its own kind of evidence.** DOCO its screens, ALDREN the
  eight checks between a wish and a deleted file, KeyBoSho a keyboard you can
  press, Frenmot a French sentence, Atmoxis its almanac page.

B lost because its volume leaves nothing louder for what matters. C lost because a
visitor first has to learn the desktop, and that costs the ten seconds.

## Round one, for the record

### Three directions

**A. The cutaway house.** The page is a building seen in section. Every page section is a floor with a
thick slab under it. The hero is a room where the real projects sit as objects:
the server on the shelf is DOCO, the laptop is ALDREN, the keyboard is KeyBoSho,
the phone is Frenmot, the weather outside the window is Atmoxis. The character
lives in the house, walks on the slabs, and changes floor by jetpack through a
lift shaft kept free on the right. Flat colour, one large typeface in heavy
expanded weights, a yellow wall by day and a blue one at night.

**B. The release notes.** The whole site is one long, dated, typographic changelog from 2020 to now.
Projects, jobs and diplomas are all releases, each with "added", "changed" and
"known issues". One column, two weights, almost no pictures. The character is a
small figure who walks along the current entry's rule.

**C. The keyboard.** The page is one large keyboard. Each key is a section or a project, pressing the
physical key jumps to it, and a switch remaps the whole layout for a different
visitor (recruiter, engineer), the way KeyBoSho does. The character walks along
the top of the keys and presses them.

### Review

Each direction was argued for and against once, from the point of view of a
hiring manager, a designer and a frontend engineer.

| | Hiring manager | Designer | Frontend engineer |
|---|---|---|---|
| **A. House** | For: five projects and his angle at a glance. Against: drawings are not real projects, and it can read as an illustrator's page. | For: shows the one idea without words. Against: projects become props. | For: slabs and shaft are real layout that CSS can reserve. Against: tiny tap targets at 360 px, and new art for every project. |
| **B. Release notes** | For: fastest to scan, and "known issues" shows honesty. Against: a diploma weighs as much as DOCO, and there are no pictures. | For: fast, shows judgement. Against: hides the best evidence. | For: lightest to build. Against: no empty place for the character on a phone. |
| **C. Keyboard** | For: you try KeyBoSho's idea in two seconds. Against: phones have no keys, and it puts KeyBoSho before DOCO. | For: demonstrates a project. Against: navigation posing as content, and identical tiles on a phone. | For: a grid of real links. Against: 30 px keys at 360 px, and single-key shortcuts fail WCAG 2.1.4. |

### Decision: A, turned from a house into a shelf

A won from all three points of view, with the same warning: the visitor may
remember the man with the jetpack and forget DOCO. So A changed before it was
built.

- **A shelf, not a house.** Things on a shelf are products. Rooms are scenery.
  He is a small figure among the machines, so the odd scale is on purpose.
- **Real screenshots.** The monitor, the tablet and the framed print in the hero
  show DOCO, Frenmot and Atmoxis as they are. DOCO is on screen before the first
  scroll.
- **Real links.** The drawing is decoration. The names on the shelf edge are
  ordinary links that work without JavaScript and with a thumb.
- **"Known limit" from B.** Every featured project shows one on the home page,
  and every case study ends with the full list.
- **KeyBoSho's idea from C** became a small diagram inside its own section.

B lost because its best quality, honesty about unfinished work, could be moved
into A. C lost because most of its cost falls on phones, where many people open
a link from a message.
