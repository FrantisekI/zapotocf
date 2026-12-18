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
| `tcd/comp_math` | `computational-mathematics` | `python3 scripts/sync-school-notes.py /path/to/tcd/comp_math --school tcd --slug computational-mathematics` |
| `tcd/micropr_sys` | `microprocessor-systems` | `python3 scripts/sync-school-notes.py /path/to/tcd/micropr_sys --school tcd --slug microprocessor-systems` |
| `tcd/electronics_a_info_tech` | `electronics-a-info-tech` | `python3 scripts/sync-school-notes.py /path/to/electronics_a_info_tech --school tcd --slug electronics-a-info-tech` |
| `tcd/fuzzy_logic` | `fuzzy-logic` | `python3 scripts/sync-school-notes.py /path/to/tcd/fuzzy_logic --school tcd --slug fuzzy-logic` |
| `tcd/signals_and_systems` | `signals-and-systems` | `python3 scripts/sync-school-notes.py /path/to/tcd/signals_and_systems --school tcd --slug signals-and-systems` |
| `tcd/information_management` | `information-management` | `python3 scripts/sync-school-notes.py /path/to/tcd/information_management --school tcd --slug information-management --note notes_before_exam.md=l01.md="Notes before the exam"` |

Only `l[0-9]*.md` files are published. Images must be named `image*` and sit
next to the lectures or in an `images/` subfolder of the source. Other files
(exam notes, cheat sheets, PDFs, `teacher_notes/`) are never copied.

The existing source filenames determine lecture URLs. Keep them when updating
notes. To add a course, run this from the website checkout:

```sh
python3 scripts/add-school-course.py /path/to/MFF_IPP_od2024/tcd/new_course tcd/new-course
```

The destination is `<school>/<slug>` (`mff` or `tcd`). The script asks for the
course title and note language, copies only lecture Markdown and supported
`image*` files, adds the course manifest entry, and registers the source path
in the private repository's `school-publishing.json`. It refuses to overwrite
an existing course. Review the copied notes and images before committing;
they become public. Commit the website changes to this repo and the mapping
change to the private repo. After both reach their default branches, future
note pushes publish automatically and this site regenerates the PDFs.

## Update the Anki deck

The `automata-and-grammars` page serves `Autogramy26.apkg` (the Anki deck) and
`Autogramy26.txt` (the text export). Copy refreshed files from
`automaty_gramatiky/` into `public/school/mff/automata-and-grammars/` and
commit them. Both files are published as-is.

## Automate sync from the private repository

The private repository's `.github/workflows/publish-study-notes.yml` reads the
approved source paths from `school-publishing.json` and publishes only those
lecture Markdown files and images. Before its first run, add a fine-grained
GitHub token with Contents read/write access only to `FrantisekI/zapotocf` as
the `WEBSITE_SYNC_TOKEN` secret in the private repository. Its push triggers
this website's PDF generation workflow and Vercel deployment. Publishing makes
the mapped notes and images public; keep each mapped source folder limited to
material approved for this site.
