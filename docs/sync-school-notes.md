# Sync the TCD notes from their source repository

The notes in `tcd/electronics_a_info_tech` stay canonical in the private
`FrantisekI/MFF_IPP_od2024` repository. The website imports only `lNN.md` and
the referenced `image*` files. Teacher PDFs and generated PDFs are excluded.

To enable automatic publishing after each notes change:

1. Create a fine-grained GitHub token that can write **only** to
   `FrantisekI/zapotocf` (Contents: read and write). Add it to the private
   notes repository as the Actions secret `WEBSITE_SYNC_TOKEN`.
2. Add this workflow to the private repository as
   `.github/workflows/publish-school-notes.yml`:

```yaml
name: Publish school notes
on:
  push:
    branches: [main]
    paths:
      - 'tcd/electronics_a_info_tech/**'

permissions:
  contents: read

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          path: notes
      - uses: actions/checkout@v4
        with:
          repository: FrantisekI/zapotocf
          token: ${{ secrets.WEBSITE_SYNC_TOKEN }}
          path: site
      - uses: actions/setup-python@v5
        with:
          python-version: '3.x'
      - name: Sync notes and images
        run: python site/scripts/sync-school-notes.py notes/tcd/electronics_a_info_tech
      - name: Commit published notes
        working-directory: site
        run: |
          git config user.name github-actions[bot]
          git config user.email 41898282+github-actions[bot]@users.noreply.github.com
          git add src/content/school/tcd/electronics-a-info-tech public/school/tcd/electronics-a-info-tech
          git diff --cached --quiet || git commit -m "Update published school notes"
          git push
```

The resulting Markdown and images are committed to the public website repo,
making them public. Vercel deploys the resulting commit from `main`, and the
GitHub Actions build check verifies it. Only include material you have the
right to publish.

The local equivalent is `python3 scripts/sync-school-notes.py /path/to/electronics_a_info_tech`.
