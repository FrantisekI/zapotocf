#!/usr/bin/env python3
"""Add a notes course from a private notes checkout to this website."""
import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[1]
PUBLISHING_MANIFEST = 'school-publishing.json'
COURSE_SLUG = re.compile(r'[a-z0-9]+(?:-[a-z0-9]+)*')


def write_json(path: Path, value) -> None:
	temporary = None
	try:
		with tempfile.NamedTemporaryFile('w', encoding='utf-8', dir=path.parent, delete=False) as handle:
			temporary = Path(handle.name)
			json.dump(value, handle, ensure_ascii=False, indent='\t')
			handle.write('\n')
		os.replace(temporary, path)
	finally:
		if temporary and temporary.exists():
			temporary.unlink()

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', type=Path, help='course notes directory in the private repository')
parser.add_argument('destination', help='website route as school/slug, for example tcd/computational-mathematics')
args = parser.parse_args()

source = args.source.resolve()
if not source.is_dir() or not list(source.glob('l[0-9]*.md')):
	raise SystemExit(f'No lecture Markdown files found in {source}')

destination = PurePosixPath(args.destination)
if destination.is_absolute() or len(destination.parts) != 2 or destination.parts[0] not in {'mff', 'tcd'} or not COURSE_SLUG.fullmatch(destination.parts[1]):
	raise SystemExit('Destination must be a school and lowercase course slug, such as tcd/computational-mathematics')
school, slug = destination.parts

try:
	private_root = Path(subprocess.check_output(
		['git', '-C', str(source), 'rev-parse', '--show-toplevel'],
		text=True,
		stderr=subprocess.DEVNULL,
	).strip()).resolve()
except subprocess.CalledProcessError:
	raise SystemExit(f'Source must be inside a Git checkout: {source}')

try:
	source_relative = source.relative_to(private_root).as_posix()
except ValueError:
	raise SystemExit(f'Source must be inside its Git checkout: {source}')
if source_relative == '.':
	raise SystemExit('Source must be a course subdirectory inside its Git checkout')

content_directory = ROOT / f'src/content/school/{school}/{slug}'
image_directory = ROOT / f'public/school/{school}/{slug}'
if content_directory.exists() or image_directory.exists():
	raise SystemExit(f'The destination already exists: {destination}')

courses_path = ROOT / 'src/data/school-courses.json'
courses = json.loads(courses_path.read_text())
if not isinstance(courses, list):
	raise SystemExit(f'{courses_path} must contain a list')
if any(course['school'] == school and course['slug'] == slug for course in courses):
	raise SystemExit(f'Course already exists in {courses_path}: {destination}')

publishing_path = private_root / PUBLISHING_MANIFEST
if not publishing_path.is_file():
	raise SystemExit(f'Missing {publishing_path}; restore it from the private repository before adding a course')
publications = json.loads(publishing_path.read_text())
if not isinstance(publications, list):
	raise SystemExit(f'{publishing_path} must contain a list')
if any(not isinstance(entry, dict) for entry in publications):
	raise SystemExit(f'Each entry in {publishing_path} must be an object')
if any(entry.get('source') == source_relative or (entry.get('school') == school and entry.get('slug') == slug) for entry in publications):
	raise SystemExit(f'Source or destination already exists in {publishing_path}')

suggested_title = slug.replace('-', ' ').title()
title = input(f'Course title [{suggested_title}]: ').strip() or suggested_title
language = input('Notes language (for example Czech or English): ').strip()
if not language:
	raise SystemExit('Notes language cannot be empty')

subprocess.run([
	sys.executable,
	str(ROOT / 'scripts/sync-school-notes.py'),
	str(source),
	'--school', school,
	'--slug', slug,
], check=True)

courses.append({
	'school': school,
	'slug': slug,
	'title': title,
	'description': f'{language} lecture notes for {title}.',
	'language': language,
	'kind': 'notes',
})
publications.append({'source': source_relative, 'school': school, 'slug': slug})
write_json(courses_path, courses)
write_json(publishing_path, publications)

print(f'Added {title} at /school/{school}/{slug}/.')
print(f'Updated {courses_path.relative_to(ROOT)} and {publishing_path}.')
