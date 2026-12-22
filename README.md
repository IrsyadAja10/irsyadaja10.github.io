# Portfolio of Justin D'Costa

**[justindcosta.github.io](https://justindcosta.github.io)**

A static site made with Astro, TypeScript and plain CSS. The reasons behind the
design are in [DESIGN.md](DESIGN.md).

## Run it

Needs [Node.js](https://nodejs.org) 22.12 or newer.

```
npm install
npm run dev        # work on it at http://localhost:4321
npm run build      # check types and write the site to dist/
npm run preview    # look at the built site
npm test           # check that questions reach the right answers
```

## Change the content

Everything you read on the site is in `src/data`.

| File | What is in it |
|---|---|
| `profile.ts` | Introduction, contact links, education, jobs, spoken languages |
| `projects.ts` | Projects and case studies |
| `skills.ts` | Skills, and the project that proves each one |
| `answers.ts` | What the character can answer |

- **Change what you are looking for:** `lookingFor` in `profile.ts`. It shows in
  the introduction, in the contact section and in the answers.
- **Remove or change the email address:** `email` in `profile.ts`. An empty
  string removes it from the whole site.
- **Add a small project:** copy an entry in `more` in `projects.ts`.
- **Add a case study:** give a featured project a `study`. Its page appears at
  `/work/<id>/`. Screenshots for the pages are chosen in `src/pages`.
- **Only add a `live` link after opening it yourself.**

`public/social.png` is the preview picture for shared links. It is a fixed image,
so replace it if you change the first line of the home page.

## Put it online

Every push to `main` builds the site, runs the tests and puts the result on GitHub
Pages. The steps are in `.github/workflows/publish.yml`. If the types, the tests or
the build fail, the old version stays online.

To use another address, set `SITE_URL` when you build, for example
`SITE_URL=https://example.com npm run build`. In PowerShell:
`$env:SITE_URL="https://example.com"; npm run build`. Link previews, canonical
links and the sitemap need it. The links start at `/`, so an address with a folder
in it, such as `example.com/portfolio/`, does not work without changes.

The result is a folder of plain files, `dist/`, and no server code runs. To host it
yourself, copy it to any web server and send unknown addresses to `/404.html`. With
Caddy:

```
example.com {
  root * /srv/portfolio
  file_server
  handle_errors {
    rewrite * /404.html
    file_server
  }
}
```

## How it is put together

```
src/
  data/         the content
  pages/        home page, case studies, 404
  components/   the cover, project texts, diagrams, screenshots
  styles/       colours, sizes and the few shared classes
  character/    the character, loaded after the page
    face.ts       the drawing of the head and shoulders
    rig.ts        the drawing of the walking body
    pose.ts       turns a list of numbers into a pose
    acting.ts     what each state and gesture looks like
    head.ts       the portrait on the cover and the small head in the panel
    character.ts  what the walking figure does and where he goes
    ledges.ts     where he may stand
    panel.ts      the question panel
    match.ts      finds an answer for a question
  scripts/      the small script every page runs
```

When you add something to a page, three marks matter to the character:

- `data-solid` on anything he must not cover.
- `class="front"` on text and pictures, so he passes behind them.
- `data-ledge` on an empty strip above a line he may stand on.

## Credits

- Typefaces, all under the SIL Open Font License, cut down to the letters the site
  needs: [Libre Caslon Condensed](https://github.com/ertekinno/libre-caslon-condensed),
  [Hanken Grotesk](https://github.com/marcologous/hanken-grotesk),
  [Tiro Bangla and Tiro Devanagari Hindi](https://github.com/TiroTypeworks/Indigo) and
  [Gulzar](https://github.com/googlefonts/gulzar). The licence is in
  `src/assets/fonts/OFL.txt`.
- Interactive Fiction is built with Krishna Bansal.
