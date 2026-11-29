#!/usr/bin/env python3
"""Copy the published TCD electronics notes and images from their source folder."""
import argparse
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'src/content/school/tcd/electronics-a-info-tech'
PUBLIC_IMAGES = ROOT / 'public/school/tcd/electronics-a-info-tech'

parser = argparse.ArgumentParser()
parser.add_argument('source', type=Path, help='electronics_a_info_tech source directory')
source = parser.parse_args().source.resolve()
if not source.is_dir() or not list(source.glob('l[0-9][0-9].md')):
	raise SystemExit(f'No lecture Markdown files found in {source}')

DEST.mkdir(parents=True, exist_ok=True)
PUBLIC_IMAGES.mkdir(parents=True, exist_ok=True)
for old in DEST.glob('l[0-9][0-9].md'):
	old.unlink()
for old in PUBLIC_IMAGES.glob('image*'):
	if old.is_file():
		old.unlink()

for note in sorted(source.glob('l[0-9][0-9].md')):
	content = note.read_text()
	content = re.sub(r'\[[^\]]*\]\(teacher_notes/[^)]*\)', '', content)
	content = re.sub(
		r'\]\((?:/~zapotocf/school/tcd/electronics-a-info-tech/)?(image[^)]+)\)',
		r'](../\1)',
		content,
	)
	(DEST / note.name).write_text(content)

for image in source.glob('image*'):
	if image.is_file() and image.suffix.lower() in {'.png', '.jpg', '.jpeg', '.svg', '.gif', '.webp'}:
		shutil.copy2(image, PUBLIC_IMAGES / image.name)

print(f'Synced {len(list(DEST.glob("l[0-9][0-9].md")))} notes and {len(list(PUBLIC_IMAGES.glob("image*")))} images.')
