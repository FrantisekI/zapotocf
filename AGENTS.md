# Repository guide

This is a static Astro portfolio and study-notes site. Keep site UI and
descriptions in English; imported Czech study materials remain in Czech and
must be labelled by language. Read this file and `README.md` before structural
changes.

## Keep these behaviors

- Keep public note URLs stable. TCD pages live under `/school/tcd/`, with
  lecture pages at `/school/tcd/electronics-a-info-tech/lNN/`.
- Use English route names for portfolio pages, including `/career/` and
  `/hobbies/`.
- Keep lecture Markdown downloads at `.../lNN.md`, ZIP downloads at
  `.../lNN.zip`, and PDF downloads at `.../lNN.pdf`; course exports are
  `.../notes.md`, `.../notes.zip`, and `.../notes.pdf`.
- TCD source notes live in the private notes repository. The website copy is
  under `src/content/school/tcd/electronics-a-info-tech/`, with published
  images under `public/school/tcd/electronics-a-info-tech/`. Do not publish
  teacher materials or other files that are not already approved for this
  public site.
- Every TCD course is published under `/school/tcd/<slug>/`. Current TCD
  slugs: `electronics-a-info-tech`, `computational-mathematics` (hidden with
  `published: false`: the sync skips it, so no notes or images are in this repo; remove the flag and re-run the sync to publish it), `microprocessor-systems`, `fuzzy-logic`,
  `signals-and-systems`, `information-management`. Keep slugs stable.
- MFF course definitions live in `src/data/school-courses.json`; note sources
  live under `src/content/school/mff/<slug>/`. Keep each slug stable. Anki
  deck source and text export are published under
  `public/school/mff/automata-and-grammars/`.
- When changing the note image format, update the rendered-note image rewrite
  in `astro.config.mjs` and the Markdown/ZIP export logic in
  `src/lib/school-downloads.ts` together. ZIP Markdown uses paths relative to
  the included `images/` directory. Online Markdown uses the stable Vercel
  hostname defined in that helper.
- PDFs for all `kind: notes` courses are generated from source notes by
  `scripts/build-school-pdfs.py`.
  The GitHub Actions workflow regenerates and commits the PDFs when notes or
  images change on `main`; do not hand-edit generated PDFs.
- The site is statically built; do not assume a server or database is present
  at runtime. Download endpoints run during the build and produce static files.
- Use English route names such as `/career/` and `/hobbies/` for new pages.

## Automatic note sync

- `FrantisekI/MFF_IPP_od2024` (branch `master`) has
  `.github/workflows/publish-study-notes.yml`. On pushes touching `*.md`,
  `image*` or `school-publishing.json` it runs
  `scripts/sync-school-notes.py --manifest` and pushes
  "Update published study notes" to this repo's `main`. That push triggers the
  PDF workflow and the Vercel deploy. It uses the `WEBSITE_SYNC_TOKEN` secret.
- Only courses listed in the private repo's `school-publishing.json` are
  synced. A new private folder is **not** published until it is added there
  and to `src/data/school-courses.json`; use `scripts/add-school-course.py`
  or edit both by hand. Before finishing sync work, pull both repos
  (`git pull --ff-only`), since the bot commits to `main` here.
- Only `l[0-9]*.md` and the `image*` files they reference are copied (images
  may be in an `images/` subfolder). Exam notes, cheat sheets, PDFs and
  unreferenced images stay private.
- To publish a Markdown file that is not named `lNN.md`, add a `notes` map to
  its `school-publishing.json` entry, for example
  `"notes": {"l01.md": {"source": "notes_before_exam.md", "title": "Notes before the exam"}}`.
  The title becomes frontmatter, which the pages, exports and PDFs use.
- All note routes are the generic `src/pages/school/[school]/[course]/`
  files; there are no per-course page folders. Shared lookups (lessons,
  titles, school name) live in `src/lib/school-course-routes.ts`.
- Both sync workflows `git pull --rebase` before pushing so concurrent bot
  commits to `main` do not fail.

## Where things live

- `src/pages/`: page routes, including note and export routes.
- `src/content/`: blog and published school Markdown.
- `public/`: static assets served as-is, including note images.
- `src/styles/global.css`: shared styles and interchangeable palette variables.
- `src/layouts/` and `src/components/`: shared page structure.
- `scripts/sync-school-notes.py`: import approved lecture Markdown and images
  from the private notes checkout. Read `docs/sync-school-notes.md` first; pass
  `--school` and `--slug`. The script replaces the destination lecture files
  and `image*` assets.

## Change workflow

- Preserve existing routes and keep page UI and descriptions in English;
  leave imported note content in its labelled source language.
- Keep dependencies pinned through `package-lock.json`; use `npm ci` for a
  clean install.
- `scripts/validate-school-courses.mjs` validates `src/data/school-courses.json`
  (fields, kinds, unique slugs, existing lectures and Anki files). It runs
  before every build, so keep it in sync when adding manifest fields.
- Run `npm test` (build plus `tests/math-rendering.test.mjs`, which fails on
  any KaTeX error in a lecture). After dependency upgrades delete `.astro/`
  first; stale content cache can mask rendering changes.
- Markdown exports use `SITE` from `astro.config.mjs` (`PUBLIC_SITE_URL`, else
  Vercel's production domain) for absolute image URLs; do not hardcode a host.
- Run `npm run build` for a focused site-wide check. For export changes, also
  inspect the generated Markdown, validate generated ZIPs with `unzip -t`, and
  validate generated PDFs with `pdfinfo` or another PDF reader.
- Do not commit generated `dist/` output.
