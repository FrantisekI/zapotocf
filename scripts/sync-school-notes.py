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
		if not match or not match.group(2):
			result.append(lines[i])
			i += 1
			continue

		prefix, body = match.groups()
		if body.endswith('$$'):
			result.append(lines[i])
			i += 1
			continue

		body = [body]
		end = next((j for j in range(i + 1, len(lines))
			if lines[j].removeprefix(prefix).rstrip().endswith('$$')), None)
		if end is None:
			result.extend(lines[i:])
			break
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
args = parser.parse_args()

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
		subprocess.run([
			sys.executable, str(Path(__file__).resolve()), str(source),
			'--school', course['school'], '--slug', course['slug'],
		], check=True, cwd=ROOT)
	parser.exit()

if not args.source or not args.school or not args.slug or args.source_root:
	parser.error('provide source, --school, and --slug, or use --manifest with --source-root')

source = args.source.resolve()
if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', args.school) or not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', args.slug):
	raise SystemExit('School and course slug must use lowercase letters, digits, and hyphens')
if not source.is_dir() or not list(source.glob('l[0-9]*.md')):
	raise SystemExit(f'No lecture Markdown files found in {source}')

DEST = ROOT / f'src/content/school/{args.school}/{args.slug}'
PUBLIC_IMAGES = ROOT / f'public/school/{args.school}/{args.slug}'
DEST.mkdir(parents=True, exist_ok=True)
PUBLIC_IMAGES.mkdir(parents=True, exist_ok=True)
for old in DEST.glob('l[0-9]*.md'):
	old.unlink()
for old in PUBLIC_IMAGES.glob('image*'):
	if old.is_file():
		old.unlink()

for note in sorted(source.glob('l[0-9]*.md')):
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
	(DEST / note.name).write_text(content)

for image in [*source.glob('image*'), *(source / 'images').glob('image*')]:
	if image.is_file() and image.suffix.lower() in {'.png', '.jpg', '.jpeg', '.svg', '.gif', '.webp'}:
		shutil.copy2(image, PUBLIC_IMAGES / image.name)

print(f'Synced {len(list(DEST.glob("l[0-9]*.md")))} notes and {len(list(PUBLIC_IMAGES.glob("image*")))} images to {DEST.relative_to(ROOT)}.')
