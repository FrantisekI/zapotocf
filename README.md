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
| `/school/tcd/computational-mathematics/` | Computational mathematics notes and downloads |
| `/school/tcd/microprocessor-systems/` | Microprocessor systems notes and downloads |
| `/school/tcd/fuzzy-logic/` | Fuzzy logic notes and downloads |
| `/school/tcd/signals-and-systems/` | Signals and systems notes and downloads |
| `/school/tcd/information-management/` | Information management notes and downloads |
| `/blog/` | Blog posts |

Lecture URLs are intentionally stable. Keep the `lNN` naming and existing
routes when reorganizing note content. Course URLs use
`/school/<school>/<course-slug>/`. Career and hobby pages use English routes.
Site navigation and descriptions are in English; imported study materials
retain their source language and are labelled as such.

## Updating content

- **Blog:** edit or add Markdown/MDX files in `src/content/blog/`.
- **Lecture notes:** the private `MFF_IPP_od2024` repository is the canonical
  source. To refresh an existing course manually, run:

  ```sh
  python3 scripts/sync-school-notes.py /path/to/MFF_IPP_od2024/tcd/comp_math --school tcd --slug computational-mathematics
  ```

  To add a course, run `python3 scripts/add-school-course.py SOURCE SCHOOL/SLUG`.
  It asks for the title and language, copies lecture Markdown and images, and
  updates both the website manifest and private publishing map. For example:

  ```sh
  python3 scripts/add-school-course.py /path/to/MFF_IPP_od2024/tcd/new_course tcd/new-course
  ```

  Review the copied notes before committing: they become public. Commit the
  website changes to this repo and the publishing map to the private notes
  repo. See [the course sync guide](docs/sync-school-notes.md) for details.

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
