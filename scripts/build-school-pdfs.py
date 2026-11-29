#!/usr/bin/env python3
"""Build the published TCD lecture PDFs from their Markdown sources."""
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NOTES = ROOT / 'src/content/school/tcd/electronics-a-info-tech'
IMAGES = ROOT / 'public/school/tcd/electronics-a-info-tech'
OUTPUT = IMAGES
IMAGE_REFERENCE = re.compile(r'\]\(\.\./(image[\w.-]*\.(?:png|jpe?g|gif|webp|svg))\)', re.IGNORECASE)
LECTURES = sorted(NOTES.glob('l[0-9][0-9].md'))


def stage_markdown(markdown: str, directory: Path) -> Path:
	"""Stage Markdown and local image copies so Pandoc can resolve them."""
	images = sorted(set(IMAGE_REFERENCE.findall(markdown)))
	image_directory = directory / 'images'
	image_directory.mkdir(exist_ok=True)
	for image in images:
		shutil.copy2(IMAGES / image, image_directory / image)

	markdown = IMAGE_REFERENCE.sub(r'](images/\1)', markdown)
	path = directory / 'notes.md'
	path.write_text(markdown)
	return path


def render_pdf(markdown_path: Path, output_path: Path, title: str, *, combined=False):
	command = [
		'pandoc', str(markdown_path), '--standalone', '--pdf-engine=xelatex',
		'--metadata', f'title={title}', '-V', 'geometry:margin=22mm',
		'-V', 'colorlinks=true',
		'-o', str(output_path),
	]
	if combined:
		command.insert(2, '--shift-heading-level-by=1')
	subprocess.run(command, check=True, cwd=markdown_path.parent)


def main():
	if not LECTURES:
		raise SystemExit(f'No lecture Markdown files found in {NOTES}')
	for tool in ('pandoc', 'xelatex'):
		if not shutil.which(tool):
			raise SystemExit(f'{tool} is required to build school PDFs')

	OUTPUT.mkdir(parents=True, exist_ok=True)
	combined_parts = ['# Electronics and information technology']
	with tempfile.TemporaryDirectory(prefix='school-pdfs-') as temporary:
		root = Path(temporary)
		for lecture in LECTURES:
			slug = lecture.stem
			markdown = lecture.read_text()
			lecture_directory = root / slug
			lecture_directory.mkdir()
			path = stage_markdown(markdown, lecture_directory)
			render_pdf(path, OUTPUT / f'{slug}.pdf', slug.upper())
			combined_parts.append(f'\\newpage\n\n# {slug.upper()}\n\n{markdown}')

		course_directory = root / 'course'
		course_directory.mkdir()
		course_path = stage_markdown('\n\n'.join(combined_parts), course_directory)
		render_pdf(
			course_path,
			OUTPUT / 'notes.pdf',
			'Electronics and information technology',
			combined=True,
		)

	print(f'Generated {len(LECTURES)} lecture PDFs and one course PDF in {OUTPUT}')


if __name__ == '__main__':
	main()
