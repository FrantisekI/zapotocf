# Sync notes and study materials

The private `FrantisekI/MFF_IPP_od2024` repository is the canonical source.
Only the lecture Markdown and referenced image assets listed below are
published; the programming assignments, build output, and downloaded lecture
slides are not copied. The MFF notes and Anki materials are in Czech, and the
English site labels their language.

## Sync the lecture notes locally

Run the sync script once per course. It replaces that course's copied `l*.md`
files and `image*` assets, so run it with the correct source folder and slug.

| Source folder | Stable course slug | Command |
| --- | --- | --- |
| `neproceduralni_prg` | `nonprocedural-programming` | `python3 scripts/sync-school-notes.py /path/to/neproceduralni_prg --school mff --slug nonprocedural-programming` |
| `cpp_pokrocile` | `advanced-cpp` | `python3 scripts/sync-school-notes.py /path/to/cpp_pokrocile --school mff --slug advanced-cpp` |
| `programovaniCsh` | `programming-in-csharp` | `python3 scripts/sync-school-notes.py /path/to/programovaniCsh --school mff --slug programming-in-csharp` |
| `vyvoj_vys_v_sW` | `high-performance-software-development` | `python3 scripts/sync-school-notes.py /path/to/vyvoj_vys_v_sW --school mff --slug high-performance-software-development` |
| `tcd/electronics_a_info_tech` | `electronics-a-info-tech` | `python3 scripts/sync-school-notes.py /path/to/electronics_a_info_tech --school tcd --slug electronics-a-info-tech` |

The existing source filenames determine lecture URLs. Keep them when updating
notes. The MFF course title, description, language, and slug are in
`src/data/school-courses.json`. To add a new MFF notes course:

1. Add an entry with `school: "mff"`, a stable lowercase `slug`, an English
   `title` and `description`, `language: "Czech"`, and `kind: "notes"`.
2. Run the sync script on its source folder with the same slug.
3. Review `src/content/school/mff/<slug>/` and
   `public/school/mff/<slug>/`; add only notes and images intended for public
   release.
4. Run `python3 scripts/build-school-pdfs.py` if Pandoc and XeLaTeX are
   installed, then `npm run build`. The PDF workflow also regenerates PDFs
   automatically after the source files reach `main`.
5. Commit the notes and assets. Their Markdown, ZIP, and PDF exports become
   available at `/school/mff/<slug>/` after deployment.

## Update the Anki deck

The `automata-and-grammars` page serves `Autogramy26.apkg` (the Anki deck) and
`Autogramy26.txt` (the text export). Copy refreshed files from
`automaty_gramatiky/` into `public/school/mff/automata-and-grammars/` and
commit them. Both files are published as-is.

## Automate sync from the private repository

To publish updates automatically, add a fine-grained GitHub token with Contents
read/write access only to `FrantisekI/zapotocf` as the secret
`WEBSITE_SYNC_TOKEN` in the private notes repository. Add this workflow there:

```yaml
name: Publish study materials
on:
  push:
    branches: [main]
    paths:
      - 'tcd/electronics_a_info_tech/**'
      - 'neproceduralni_prg/**'
      - 'cpp_pokrocile/**'
      - 'programovaniCsh/**'
      - 'vyvoj_vys_v_sW/**'
      - 'automaty_gramatiky/Autogramy26.apkg'
      - 'automaty_gramatiky/Autogramy26.txt'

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
      - name: Sync lecture notes and images
        working-directory: site
        run: |
          python3 scripts/sync-school-notes.py ../notes/neproceduralni_prg --school mff --slug nonprocedural-programming
          python3 scripts/sync-school-notes.py ../notes/cpp_pokrocile --school mff --slug advanced-cpp
          python3 scripts/sync-school-notes.py ../notes/programovaniCsh --school mff --slug programming-in-csharp
          python3 scripts/sync-school-notes.py ../notes/vyvoj_vys_v_sW --school mff --slug high-performance-software-development
          python3 scripts/sync-school-notes.py ../notes/tcd/electronics_a_info_tech --school tcd --slug electronics-a-info-tech
          cp ../notes/automaty_gramatiky/Autogramy26.apkg public/school/mff/automata-and-grammars/
          cp ../notes/automaty_gramatiky/Autogramy26.txt public/school/mff/automata-and-grammars/
      - name: Commit published materials
        working-directory: site
        run: |
          git config user.name github-actions[bot]
          git config user.email 41898282+github-actions[bot]@users.noreply.github.com
          git add src/content/school public/school
          git diff --cached --quiet || git commit -m "Update published study materials"
          git push
```

The token push triggers the website's PDF generation workflow and Vercel
deployment. Publishing makes the selected notes, images, and Anki files
public; confirm each source folder contains only material you intend to share.
