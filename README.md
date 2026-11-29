# František Zápotocký — personal website

An English-language personal site and study-notes archive built with Astro.
The production site is [zapotocf.vercel.app](https://zapotocf.vercel.app/).

## Get started

Requirements: Node.js 22 and npm.

```sh
npm ci
npm run dev
```

Build the static site with `npm run build`; preview the result with
`npm run preview`. The build output goes to `dist/`.

## Site map

| URL | Content |
| --- | --- |
| `/` | Portfolio home page |
| `/career/` | Education, experience, and awards |
| `/hobbies/` | Hobbies and interests |
| `/school/` | Study notes index |
| `/school/mff/` | Charles University courses and materials |
| `/school/mff/advanced-cpp/` | Course notes and downloads |
| `/school/mff/automata-and-grammars/` | Anki deck and text export |
| `/school/tcd/` | Trinity College Dublin subjects |
| `/school/tcd/electronics-a-info-tech/` | Electronics course and downloads |
| `/school/tcd/electronics-a-info-tech/lNN/` | Individual TCD lecture notes |
| `/blog/` | Blog posts |

Lecture URLs are intentionally stable. Keep the `lNN` naming and existing
routes when reorganizing note content. New MFF course URLs use
`/school/mff/<course-slug>/`. Career and hobby pages use English routes. Site
navigation and descriptions are in English; imported MFF materials stay in
Czech and are labelled as such.

## Updating content

- **Blog:** edit or add Markdown/MDX files in `src/content/blog/`.
- **Lecture notes:** the private `MFF_IPP_od2024` repository is the canonical
  source. Import a course's `l*.md` files and `image*` assets with:

  ```sh
  python3 scripts/sync-school-notes.py /path/to/neproceduralni_prg --school mff --slug nonprocedural-programming
  ```

  The four published MFF courses are `nonprocedural-programming`,
  `advanced-cpp`, `programming-in-csharp`, and
  `high-performance-software-development`. Their titles, descriptions, and
  language labels are in `src/data/school-courses.json`. Keep each URL slug
  stable. To add a course, add a `kind: "notes"` entry there and sync its
  source folder with a new slug. The script replaces that course's copied
  lecture files and `image*` assets; review the changes before committing.
  Notes committed here become public. See
  [the course sync guide](docs/sync-school-notes.md) for all commands and
  optional automation from the private repository.

- **Anki materials:** the Automata and Grammars page publishes the original
  `.apkg` deck and its `.txt` text export. To update them, copy both files from
  `automaty_gramatiky/` into `public/school/mff/automata-and-grammars/` and
  commit them. To add another deck, add a `kind: "anki"` entry to the course
  manifest and publish its source and text export in the matching public
  folder.

- **Design:** palette variables are near the top of
  `src/styles/global.css`. Shared layout and navigation live in
  `src/layouts/` and `src/components/`.

## Lecture downloads

Each notes course page offers every lecture online, as plain Markdown, as a
ZIP containing Markdown and referenced images, or as a PDF. Course-wide
Markdown, ZIP, and PDF exports are available too. ZIP image links are relative
to the included `images/` directory. Plain Markdown links to stable
`zapotocf.vercel.app` image URLs.

Export routes are generated at build time, so updates require a rebuild and
redeploy. There is no browser upload backend. The PDF workflow uses Pandoc
3.7.0.2 and XeLaTeX. It commits generated PDFs under each course's `public/`
folder so Vercel can serve them as static files. Install Pandoc and XeLaTeX
locally before running `python3 scripts/build-school-pdfs.py`; the GitHub
Actions workflow regenerates the PDFs when notes, images, or the course
manifest change on `main`.

## Deploying

GitHub Actions runs `npm ci` and `npm run build` for pushes and pull requests
to `main`. The Vercel project deploys from GitHub. The local build defaults to
the university server's `/~zapotocf` base path; Vercel uses `/`. Astro's
canonical site URL can be set with `PUBLIC_SITE_URL`.

For local validation, run:

```sh
npm run build
```
