# Company and projects site

A static site that presents a company and all of its projects. All content comes from `site.json`.

## Build

Needs Node.js 20.19 or newer.

```sh
npm ci && npm run build
```

The site is now in `dist`. `npm run package` also packs it into `dist.zip` with `index.html` at the top. Other commands:

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts a local server for development |
| `npm run check` | Repeats the automatic checks of the brief on `dist`, with four data sets and three widths. Needs Chrome |
| `npm run package` | Builds the site and packs it into `dist.zip` |

## Code

- `src/data.ts` reads `site.json` and turns every kind of missing value into `null` or an empty list.
- `src/url.ts` decides which addresses from the data are safe to open.
- `src/dom.ts` creates elements. Data always becomes text nodes, and nothing uses `innerHTML`.
- `src/status.ts` holds the wording and the icon of each status.
- `src/wordmark` builds the large company name of the first screen. `src/art.ts` draws the waves on the cards.
- `src/views` has the two pages and the parts they share.

## Notes

**Who it is for.** Someone who does not work in IT and has one question: can I use this today?

**Main decisions**

- On the first screen, what the company does is written in white over its huge name. Below is whether each project can be used today.
- A ring made of layers takes the place of the first "o" in the name. It stands for training a model one layer at a time. A name without an "o" ends with the ring.
- The footer lists the links of every project under its name. With many projects, the first screen and the footer show the names only.
- Every project card has its own drawing of waves, made by the code from its id. The more finished the project, the more waves, with any data.
- The fine lines on both pages are a ram's horn, a motif of Kazakh ornament.
- Cards form a grid without gaps for any number of projects. Featured projects take two columns.
- Cards show the summary, not the tagline, because taglines are often slogans or jargon.
- Search and filters appear from seven projects up.
- A picture on another server is shown as a link, so the page never contacts third parties.
- There is no framework. The home page loads about 125 KB plus the data.

**What I would change next.** Test the wording with more readers and show the date of the last update on every card.

**AI tools.** Claude Code drew design options, rendered the 3D ring, and wrote the code, the checks and the first draft of this file. I chose the stack and the design, reviewed the result and answer for it.

## Licences

- The Onest font is used under the SIL Open Font License (`src/fonts/LICENSE.txt`).
- The ring (`src/wordmark/ring.webp`) and the ornament (`src/ornament/star.svg`) were made for this site and can be used with it.
