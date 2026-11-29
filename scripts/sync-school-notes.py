#!/usr/bin/env python3
"""Copy lecture Markdown and local image assets into the public website repo."""
import argparse
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

parser = argparse.ArgumentParser()
parser.add_argument('source', type=Path, help='course directory containing l*.md files and image assets')
parser.add_argument('--school', required=True, help='URL grouping, for example tcd or mff')
parser.add_argument('--slug', required=True, help='stable URL slug for this course')
args = parser.parse_args()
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
	content = note.read_text()
	content = re.sub(r'\[[^\]]*\]\(teacher_notes/[^)]*\)', '', content)
	content = re.sub(
		r'\]\((?:/~zapotocf/)?school/[^)]*/(image[^)]+)\)',
		r'](../\1)',
		content,
	)
	content = re.sub(
		r'\]\((?:\.\.?/)*(image[^/)\s]+)\)',
		r'](../\1)',
		content,
	)
	(DEST / note.name).write_text(content)

for image in source.glob('image*'):
	if image.is_file() and image.suffix.lower() in {'.png', '.jpg', '.jpeg', '.svg', '.gif', '.webp'}:
		shutil.copy2(image, PUBLIC_IMAGES / image.name)

print(f'Synced {len(list(DEST.glob("l[0-9]*.md")))} notes and {len(list(PUBLIC_IMAGES.glob("image*")))} images to {DEST.relative_to(ROOT)}.')
