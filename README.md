# František’s website

A small, static Astro site for my portfolio, interests, and study notes.
The production deployment is at <https://zapotocf.vercel.app/>.

## Run locally

```sh
npm ci
npm run dev
```

Build and preview the static site with `npm run build` and `npm run preview`.

## Editing

- The site copy is in English.
- The palette is defined at the top of `src/styles/global.css` as CSS variables.
- The homepage is `src/pages/index.astro`; study notes start at `src/pages/school/index.astro`.
- TCD electronics notes are copied from their source repository with `python3 scripts/sync-school-notes.py /path/to/electronics_a_info_tech`. They render at stable `/school/tcd/electronics-a-info-tech/l01/` through `/l09/` URLs.
- To automate updates when the private notes repo changes, follow [the sync setup](docs/sync-school-notes.md). Imported notes become public website source files.
- The existing `/kariera/` and `/konicky/` routes are kept for compatibility and now use English copy.
- The site is static, so updating notes currently rebuilds and redeploys the site. A browser based upload page is not implemented.
- School formulas render with pinned KaTeX assets; copying a formula gives its `$...$` or `$$...$$` source.

Vercel deploys pushes to `main`; GitHub Actions checks each push with `npm ci` and `npm run build`. The local build defaults to the university server's `/~zapotocf` base path, while Vercel uses `/` and the `PUBLIC_SITE_URL` project environment variable.
