# Repository guide

This is an English-only, static Astro portfolio and study-notes site. Read this
file and `README.md` before making structural changes.

## Keep these behaviors

- Keep public note URLs stable. Current lecture pages use
  `/school/tcd/electronics-a-info-tech/lNN/`; the TCD course index is at
  `/tcd/` and its subject page is at `/tcd/electronics-a-info-tech/`.
- Keep lecture Markdown downloads at `.../lNN.md` and ZIP downloads at
  `.../lNN.zip`; course exports are `.../notes.md` and `.../notes.zip`.
- TCD source notes live in the private notes repository. The website copy is
  under `src/content/school/tcd/electronics-a-info-tech/`, with published
  images under `public/school/tcd/electronics-a-info-tech/`. Do not publish
  teacher materials or other files that are not already approved for this
  public site.
- When changing the note image format, update the rendered-note image rewrite
  in `astro.config.mjs` and the Markdown/ZIP export logic in
  `src/lib/school-downloads.ts` together. ZIP Markdown uses paths relative to
  the included `images/` directory. Online Markdown uses the stable Vercel
  hostname defined in that helper.
- PDFs are generated from the source notes by `scripts/build-school-pdfs.py`.
  The GitHub Actions workflow regenerates and commits the PDFs when notes or
  images change on `main`; do not hand-edit generated PDFs.
- The site is statically built; do not assume a server or database is present
  at runtime. Download endpoints run during the build and produce static files.
- Keep the existing legacy `/kariera/` and `/konicky/` routes unless a
  deliberate compatibility change is requested.

## Where things live

- `src/pages/`: page routes, including note and export routes.
- `src/content/`: blog and published school Markdown.
- `public/`: static assets served as-is, including note images.
- `src/styles/global.css`: shared styles and interchangeable palette variables.
- `src/layouts/` and `src/components/`: shared page structure.
- `scripts/sync-school-notes.py`: import approved lecture Markdown and images
  from the private notes checkout. Read `docs/sync-school-notes.md` first; the
  script replaces the destination lecture files and `image*` assets.

## Change workflow

- Preserve existing routes and English copy when editing pages.
- Keep dependencies pinned through `package-lock.json`; use `npm ci` for a
  clean install.
- Run `npm run build` for a focused site-wide check. For export changes, also
  inspect the generated Markdown, validate generated ZIPs with `unzip -t`, and
  validate generated PDFs with `pdfinfo` or another PDF reader.
- Do not commit generated `dist/` output.
