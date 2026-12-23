# Design

The decisions behind this site and the rules it follows. If a component disagrees
with this file, one of the two is wrong and needs fixing.

## What the site is for

The reader is a recruiter, a hiring manager or an engineer with a dozen tabs open.
Within ten seconds they should know who I am, what I build, and have seen a real
project.

One fact ties most of my projects together. DOCO runs on a home server. ALDREN runs
its model on a laptop. KeyBoSho sits between a keyboard and Windows. Frenmot keeps
its data in the browser. SelfReign has no internet permission. **The software runs on
the user's own machine.** The first sentence of the site says so, and the rest
follows from it.

## The idea: a quiet frame, and the software running in it

The five main apps each have a look of their own: the dots of DOCO, the dark island
of ALDREN, the keys of KeyBoSho, the paper cards of Frenmot, the almanac of Atmoxis.
A site that adds a sixth loud style on top competes with them. So the frame is quiet
(white or almost black, one grey, one typeface), and every project has a **stage** in
its own colours and its own typeface, with a small part of the app that works.

Nobody has to believe a description. They can drag the corner of a scan, refuse a
deletion or grade a flashcard, on a phone, in the page.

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

## Directions that were considered

Three directions were built as real pages, by day, at night and on a phone, and
compared from three points of view.

| | A. The portrait | B. The poster | C. The desktop |
|---|---|---|---|
| **What it is** | A first screen about one person: name, portrait, and the projects as a row of icons | Every section is a poster in one strong colour | The page is a computer screen, projects are windows |
| **Hiring manager** | Says in plain words what all five projects are | Loud, but slow to scan | Has to learn the desktop first |
| **Designer** | One calm typeface can carry it | Nothing is louder than the frame, so nothing stands out | Navigation posing as content |
| **Frontend engineer** | Survives long names and a 360 px phone | One flat colour per project is cheap and clear | Windows do not fit a phone |

A was chosen. From B it took one colour for each project, from C the projects in the
first screen. While the portrait is in view the small figure stays away, so there is
never two of him.

Three earlier ideas were dropped before that: a house cut open with a project in each
room (the drawing was remembered, not the projects), a changelog of releases (fast to
read, but a diploma weighed as much as DOCO), and one large keyboard (useless on a
phone, where most links are opened).

## Rules

**Type.** Google Sans Flex for everything. It has an optical size axis, so a heading
is drawn tight and a label is drawn open from the same file, and its round letters
sit well beside the portrait. Headings are semibold in two tones: the name in ink
with a full stop, and what it is in grey. Google Sans Code is for code only. Three
projects bring their own typeface, and only inside their stage: Doto for DOCO,
Newsreader for Frenmot, Fraunces for Atmoxis. The names of languages are set in their
own scripts, in Anek Bangla, Anek Devanagari and Gulzar. All fonts are served from the
site and cut down to the letters it needs. A stand-in with the same average width
keeps the page from jumping while they load.

**Colour.** A white page by day, almost black at night. One grey for panels and one
for second-rank text. Blue marks what has the focus and what is done. The sky behind
the portrait returns once, behind the contact address. At night it is dusk, light
enough at the bottom for a blue suit to stand out. Every other colour belongs to a
project or to the character. All text has a contrast of at least 4.5 to 1, in both
themes and in every state of the demos.

**Finish.** One family of round corners: 24 to 36 px for stages and panels, 20 for
cards, 12 for things inside them, full circles for buttons. Everything you press is
at least 44 px high, gives a little under the finger and shows a ring for the
keyboard. Shadows only lift what really lies on top: a card, a panel, the header.
Text never ends in a lonely word or in half of a hyphenated one.

**Layout.** Every part has the same skeleton: a head, and a panel or stage under it.
Beside the head is a **lane** free of text, as high as the character is plus a little
air, and the top edge of the panel is his floor. It is designed for a phone first.
Nothing scrolls sideways, down to 320 px. A keyboard with 104 keys would be too small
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
From one page to the next, the icon and the name of a project travel along. The
character goes where the reader is, and after three strolls in one place he settles
down. With reduced motion nothing travels, he appears where he is needed and still
answers, and the portrait is a picture. He can be minimised or removed at any time
(WCAG 2.2.2), and the choice is kept in the browser. Removing him also stops the
portrait.

**Words.** Plain first person. Facts come from the CV and the repositories.
Unfinished work is labelled as unfinished, and every featured project names a known
limit. No slogans, no percentages, no stars.

## The character

An SVG with named parts, moved by a small pose system. `face.ts` is the head,
`suit.ts` the shoulders of the portrait, `rig.ts` the walking body. `acting.ts` says
what each state looks like, and `character.ts` decides what he does and where. There
is no image file, no library and no outside service.

**Likeness.** The portrait is built from light. The light and shade of a photo were
smoothed into a map, the map was cut into levels, and each level became an outline of
a few curves: that is the hair and the skin in `shapes-large.ts`. The eyes, the mouth,
the glasses and the suit are drawn on measured points, because they have to move or
stay sharp. The drawing uses the pixels of the photo as its coordinates, so it can be
laid over it and compared. The photo itself is not part of this repository.

| What to keep | Why |
|---|---|
| Skin tones melt into each other (`melt` in `shapes-large.ts`) | Hard flat planes make a young face look carved |
| A slim navy frame, as thin as it was measured | A heavy black one is all you see at 40 px |
| Brows that rise a little towards the nose, and a light smile | Straight brows and a level mouth read as stern when a face is small |
| Four tones in the hair, along the strands | One dark block reads as a helmet |
| The moustache is dark, ends where the lips end and lifts with the smile | Longer, it takes over the mouth. Hanging, it turns the smile around |
| A blue suit, white shirt, navy tie, brown shoes | It stands out by day and at night |

**Two levels of detail.** The portrait is the fine version, about 50 KB of outlines
before compression. The walking figure, the chat and the small round picture in the
header and the browser tab use `shapes-small.ts`, less than half of that, with larger
and fewer tones. The round picture is cut so that the suit and the knot of the tie
show at 40 px, and it is checked down to 16 px. On a low screen the portrait gets
smaller instead of losing its hair.

**Proportions.** The figure is a little over three heads tall: small enough in the
head to wear a suit well, large enough to be recognised at 108 px.

**Standing.** `ledges.ts` reads the layout once, cuts everything marked
`data-solid` out of each strip marked `data-ledge`, and keeps the widest free
part. If no part is wide enough, he does not go there. When the layout changes he
is moved at once, so text never ends up under him. The animation loop never reads
the layout.

**Answers.** The question panel looks for words in the question and shows an
answer written in advance, built from the same data files as the page. If
nothing matches, it says so and points to contact. Nothing typed is sent
anywhere.
