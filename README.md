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
| `/school/` | Study notes index |
| `/tcd/` | Trinity College Dublin subjects |
| `/tcd/electronics-a-info-tech/` | Electronics course and downloads |
| `/school/tcd/electronics-a-info-tech/lNN/` | Individual lecture notes |
| `/blog/` | Blog posts |

Lecture URLs are intentionally stable. Keep the `lNN` naming and existing
routes when reorganizing note content. The older `/kariera/` and `/konicky/`
routes are also kept for compatibility.

## Updating content

- **Blog:** edit or add Markdown/MDX files in `src/content/blog/`.
- **TCD lectures:** the private notes repository is the canonical source.
  Import approved `lNN.md` files and images with:

  ```sh
  python3 scripts/sync-school-notes.py /path/to/electronics_a_info_tech
  ```

  The script replaces this website's lecture files and `image*` assets. Review
  its changes before committing. Notes committed here become public. See
  [the notes sync guide](docs/sync-school-notes.md) for the optional GitHub
  Actions workflow.

- **Design:** the palette variables are near the top of
  `src/styles/global.css`. Shared layout and navigation live in
  `src/layouts/` and `src/components/`.

## Lecture downloads

The course page offers each lecture online, as plain Markdown, or as a ZIP
containing the Markdown and referenced images, or as a PDF. Course-wide
Markdown, ZIP, and PDF exports are available there too. In ZIP files, image
links are relative to the included `images/` directory. Plain Markdown links
to the stable `zapotocf.vercel.app` image URLs.

Export routes are generated at build time, so adding or changing notes means
rebuilding and redeploying the site. There is no browser upload backend.
The PDF workflow uses Pandoc and XeLaTeX and commits generated PDFs under
`public/school/tcd/electronics-a-info-tech/` so Vercel can serve them as static
files. It pins Pandoc to 3.7.0.2 and installs XeLaTeX from Ubuntu packages.
Install Pandoc and XeLaTeX locally before running
`python3 scripts/build-school-pdfs.py` to regenerate them. The same files
update automatically when lecture notes or images change on `main`.

## Deploying

GitHub Actions runs `npm ci` and `npm run build` for pushes and pull requests
to `main`. The Vercel project deploys from GitHub. The local build defaults to
the university server's `/~zapotocf` base path; Vercel uses `/`. Astro's
canonical site URL can be set with `PUBLIC_SITE_URL`.

For local validation, run:

```sh
npm run build
```
