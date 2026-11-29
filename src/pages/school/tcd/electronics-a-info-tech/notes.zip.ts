import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { getCollection } from 'astro:content';
import { createZip, imagesIn, markdownForZip } from '../../../../lib/school-downloads';

const imageDirectory = resolve(process.cwd(), 'public/school/tcd/electronics-a-info-tech');

export async function GET() {
	const lessons = (await getCollection('school'))
		.filter((lesson) => lesson.id.startsWith('tcd/electronics-a-info-tech/'))
		.sort((a, b) => a.id.localeCompare(b.id));
	const markdown = lessons.map((lesson) => {
		const title = lesson.data.title ?? lesson.id.split('/').at(-1)?.toUpperCase();
		return `## ${title}\n\n${markdownForZip(lesson.body).trim()}`;
	}).join('\n\n---\n\n');
	const imageNames = [...new Set(lessons.flatMap((lesson) => imagesIn(lesson.body)))];
	const images = await Promise.all(imageNames.map(async (name) => ({
		name: `images/${name}`,
		data: await readFile(resolve(imageDirectory, name)),
	})));
	const zip = createZip([
		{ name: 'electronics-and-information-technology.md', data: `# Electronics and information technology\n\n${markdown}\n` },
		...images,
	]);

	return new Response(zip, {
		headers: {
			'Content-Type': 'application/zip',
			'Content-Disposition': 'attachment; filename="electronics-and-information-technology.zip"',
		},
	});
}
