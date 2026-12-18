#!/usr/bin/env python3
"""Build PDFs for every Markdown course in the school-course manifest."""
import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
COURSES = json.loads((ROOT / 'src/data/school-courses.json').read_text())
IMAGE_REFERENCE = re.compile(r'\]\((?:\.\.?/)?(image[\w.-]*\.(?:png|jpe?g|gif|webp|svg))\)', re.IGNORECASE)


def natural_key(path: Path):
	return tuple((0, int(part)) if part.isdigit() else (1, part.lower()) for part in re.split(r'(\d+)', path.stem))


FRONTMATTER = re.compile(r'\A---\n(.*?)\n---\n+', re.DOTALL)


def split_frontmatter(markdown: str):
	"""Return (title or None, body) for notes with an optional `title:` header."""
	match = FRONTMATTER.match(markdown)
	if not match:
		return None, markdown
	title = re.search(r'^title:\s*(.+)$', match[1], re.MULTILINE)
	return (json.loads(title[1]) if title else None), markdown[match.end():]


def lecture_title(path: Path, title: str | None = None) -> str:
	if title:
		return title
	number = re.match(r'l(\d+)', path.stem, re.IGNORECASE)
	return f'Lecture {int(number[1])}' if number else path.stem.upper()


def stage_markdown(markdown: str, directory: Path, image_source: Path) -> Path:
	"""Stage Markdown and local image copies so Pandoc can resolve them."""
	images = sorted(set(IMAGE_REFERENCE.findall(markdown)))
	image_directory = directory / 'images'
	image_directory.mkdir(exist_ok=True)
	for image in images:
		shutil.copy2(image_source / image, image_directory / image)

	markdown = IMAGE_REFERENCE.sub(r'](images/\1)', markdown)
	path = directory / 'notes.md'
	path.write_text(markdown)
	return path


def render_pdf(markdown_path: Path, output_path: Path, title: str, *, combined=False):
	command = [
		'pandoc', str(markdown_path), '--from=markdown-yaml_metadata_block',
		'--standalone', '--pdf-engine=xelatex',
		'--metadata', f'title={title}', '-V', 'geometry:margin=22mm',
		'-V', 'colorlinks=true', '-o', str(output_path),
	]
	if combined:
		command.insert(2, '--shift-heading-level-by=1')
	subprocess.run(command, check=True, cwd=markdown_path.parent)


def build_course(course):
	course_path = f"{course['school']}/{course['slug']}"
	notes_directory = ROOT / 'src/content/school' / course_path
	image_directory = ROOT / 'public/school' / course_path
	output_directory = image_directory
	lectures = sorted(notes_directory.glob('l[0-9]*.md'), key=natural_key)
	if not lectures:
		raise SystemExit(f'No lecture Markdown files found in {notes_directory}')
	output_directory.mkdir(parents=True, exist_ok=True)
	combined_parts = [f"# {course['title']}"]

	with tempfile.TemporaryDirectory(prefix='school-pdfs-') as temporary:
		root = Path(temporary)
		for lecture in lectures:
			slug = lecture.stem
			title, markdown = split_frontmatter(lecture.read_text())
			lecture_directory = root / slug
			lecture_directory.mkdir()
			path = stage_markdown(markdown, lecture_directory, image_directory)
			render_pdf(path, output_directory / f'{slug}.pdf', lecture_title(lecture, title))
			combined_parts.append(f'\\newpage\n\n# {lecture_title(lecture, title)}\n\n{markdown}')

		course_directory = root / 'course'
		course_directory.mkdir()
		course_markdown = stage_markdown('\n\n'.join(combined_parts), course_directory, image_directory)
		render_pdf(course_markdown, output_directory / 'notes.pdf', course['title'], combined=True)
	print(f"Generated {len(lectures)} lecture PDFs and one course PDF for {course['title']}.")


def main():
	for tool in ('pandoc', 'xelatex'):
		if not shutil.which(tool):
			raise SystemExit(f'{tool} is required to build school PDFs')
	for course in COURSES:
		if course['kind'] == 'notes' and course.get('published', True):
			build_course(course)


if __name__ == '__main__':
	main()
