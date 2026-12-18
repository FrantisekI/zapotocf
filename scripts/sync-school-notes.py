#!/usr/bin/env python3
"""Copy lecture Markdown and local image assets into the public website repo."""
import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def normalize_display_math(markdown):
	lines = markdown.splitlines()
	result = []
	i = 0
	fence = None
	while i < len(lines):
		fence_match = re.match(r'^\s*(?:>\s*)*(`{3,}|~{3,})', lines[i])
		if fence is not None or fence_match:
			if fence_match and (fence is None or fence_match.group(1)[0] == fence):
				fence = None if fence is not None else fence_match.group(1)[0]
			result.append(lines[i])
			i += 1
			continue

		match = re.match(r'^(\s*(?:>\s*)*)\$\$(.*)$', lines[i])
		if not match:
			result.append(lines[i])
			i += 1
			continue

		prefix, body = match.groups()
		if body.endswith('$$'):
			result.append(lines[i])
			i += 1
			continue

		body = [body] if body else []
		end = next((j for j in range(i + 1, len(lines))
			if lines[j].removeprefix(prefix).rstrip().endswith('$$')), None)
		if end is None:
			result.extend(lines[i:])
			break
		if not body and lines[end].removeprefix(prefix).strip() == '$$':
			# A bare `$$` ... `$$` block is already valid display math.
			result.extend(lines[i:end + 1])
			i = end + 1
			continue
		body.extend(line.removeprefix(prefix) for line in lines[i + 1:end])
		body.append(lines[end].removeprefix(prefix).rstrip()[:-2])

		result.extend([prefix + '$$', *(prefix + line for line in body), prefix + '$$'])
		i = end + 1

	return '\n'.join(result) + ('\n' if markdown.endswith('\n') else '')

parser = argparse.ArgumentParser()
parser.add_argument('source', type=Path, nargs='?', help='course directory containing l*.md files and image assets')
parser.add_argument('--school', help='URL grouping, for example tcd or mff')
parser.add_argument('--slug', help='stable URL slug for this course')
parser.add_argument('--manifest', type=Path, help='sync every course listed in a publishing manifest')
parser.add_argument('--source-root', type=Path, help='private repository root used with --manifest')
parser.add_argument('--note', action='append', default=[], metavar='SOURCE=lNN.md[=TITLE]',
	help='publish SOURCE (a Markdown file in the course directory) as lNN.md, optionally with a page title; repeatable')
args = parser.parse_args()


def parse_notes(pairs):
	notes = {}
	for pair in pairs:
		name, _, rest = pair.partition('=')
		target, _, title = rest.partition('=')
		if not re.fullmatch(r'[\w.-]+\.md', name) or not re.fullmatch(r'l\d+\.md', target):
			raise SystemExit(f'Invalid --note {pair!r}; expected SOURCE.md=lNN.md[=TITLE]')
		notes[target] = (name, title)
	return notes

if args.manifest:
	if args.source or args.school or args.slug or not args.source_root:
		parser.error('--manifest requires --source-root and cannot be combined with source, --school, or --slug')
	source_root = args.source_root.resolve()
	publications = json.loads(args.manifest.read_text())
	if not isinstance(publications, list):
		raise SystemExit('Publishing manifest must contain a list of courses')
	for course in publications:
		if not isinstance(course, dict) or not all(isinstance(course.get(key), str) for key in ('source', 'school', 'slug')):
			raise SystemExit('Each publishing entry needs source, school, and slug fields')
		source = (source_root / course['source']).resolve()
		try:
			source.relative_to(source_root)
		except ValueError:
			raise SystemExit(f'Publishing source must stay inside {source_root}: {course["source"]}')
		notes = course.get('notes', {})
		if not isinstance(notes, dict) or not all(isinstance(k, str) and isinstance(v, dict) and isinstance(v.get('source'), str)
				and isinstance(v.get('title', ''), str) for k, v in notes.items()):
			raise SystemExit(f'"notes" must map lNN.md to {{"source", "title"}}: {course["source"]}')
		subprocess.run([
			sys.executable, str(Path(__file__).resolve()), str(source),
			'--school', course['school'], '--slug', course['slug'],
			*(f'--note={v["source"]}={target}={v.get("title", "")}' for target, v in notes.items()),
		], check=True, cwd=ROOT)
	parser.exit()

if not args.source or not args.school or not args.slug or args.source_root:
	parser.error('provide source, --school, and --slug, or use --manifest with --source-root')

source = args.source.resolve()
if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', args.school) or not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', args.slug):
	raise SystemExit('School and course slug must use lowercase letters, digits, and hyphens')
extra_notes = parse_notes(args.note)
if any(not (source / name).is_file() for name, _ in extra_notes.values()):
	raise SystemExit(f'--note sources must be Markdown files directly inside {source}')
if not source.is_dir() or not (extra_notes or list(source.glob('l[0-9]*.md'))):
	raise SystemExit(f'No lecture Markdown files found in {source}')

manifest_courses = json.loads((ROOT / 'src/data/school-courses.json').read_text())
if any(c['school'] == args.school and c['slug'] == args.slug and c.get('published') is False for c in manifest_courses):
	print(f'Skipping {args.school}/{args.slug}: marked "published": false in src/data/school-courses.json.')
	raise SystemExit(0)

DEST = ROOT / f'src/content/school/{args.school}/{args.slug}'
PUBLIC_IMAGES = ROOT / f'public/school/{args.school}/{args.slug}'
DEST.mkdir(parents=True, exist_ok=True)
PUBLIC_IMAGES.mkdir(parents=True, exist_ok=True)
for old in DEST.glob('l[0-9]*.md'):
	old.unlink()
for old in PUBLIC_IMAGES.glob('image*'):
	if old.is_file():
		old.unlink()

lectures = {} if extra_notes else {note.name: (note, '') for note in source.glob('l[0-9]*.md')}
lectures.update({target: (source / name, title) for target, (name, title) in extra_notes.items()})
referenced_images = set()
for name, (note, title) in sorted(lectures.items()):
	content = normalize_display_math(note.read_text())
	content = re.sub(r'\[[^\]]*\]\(teacher_notes/[^)]*\)', '', content)
	content = re.sub(
		r'\]\((?:/~zapotocf/)?school/[^)]*/(image[^)]+)\)',
		r'](../\1)',
		content,
	)
	content = re.sub(
		r'\]\((?:\.\.?/)*(?:images/)?(image[^/)\s]+)\)',
		r'](../\1)',
		content,
	)
	referenced_images.update(re.findall(r'\]\(\.\./(image[^/)\s]+)\)', content))
	if title:
		content = f'---\ntitle: {json.dumps(title, ensure_ascii=False)}\n---\n\n{content}'
	(DEST / name).write_text(content)

for image in [*source.glob('image*'), *(source / 'images').glob('image*')]:
	if image.is_file() and image.name in referenced_images and image.suffix.lower() in {'.png', '.jpg', '.jpeg', '.svg', '.gif', '.webp'}:
		shutil.copy2(image, PUBLIC_IMAGES / image.name)

print(f'Synced {len(list(DEST.glob("l[0-9]*.md")))} notes and {len(list(PUBLIC_IMAGES.glob("image*")))} images to {DEST.relative_to(ROOT)}.')
