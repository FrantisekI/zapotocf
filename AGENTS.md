# Repository guide

This is a static Astro portfolio and study-notes site. Keep site UI and
descriptions in English; imported Czech study materials remain in Czech and
must be labelled by language. Read this file and `README.md` before structural
changes.

## Keep these behaviors

- Keep public note URLs stable. Current lecture pages use
  `/school/tcd/electronics-a-info-tech/lNN/`; the TCD course index is at
  `/tcd/` and its subject page is at `/tcd/electronics-a-info-tech/`.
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
- Run `npm run build` for a focused site-wide check. For export changes, also
  inspect the generated Markdown, validate generated ZIPs with `unzip -t`, and
  validate generated PDFs with `pdfinfo` or another PDF reader.
- Do not commit generated `dist/` output.
