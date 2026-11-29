import { getCollection } from 'astro:content';
import { markdownForDownload } from '../../../../lib/school-downloads';

export async function GET() {
	const lessons = (await getCollection('school'))
		.filter((lesson) => lesson.id.startsWith('tcd/electronics-a-info-tech/'))
		.sort((a, b) => a.id.localeCompare(b.id));
	const markdown = lessons.map((lesson) => {
		const title = lesson.data.title ?? lesson.id.split('/').at(-1)?.toUpperCase();
		return `## ${title}\n\n${markdownForDownload(lesson.body).trim()}`;
	}).join('\n\n---\n\n');

	return new Response(`# Electronics and information technology\n\n${markdown}\n`, {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Content-Disposition': 'attachment; filename="electronics-and-information-technology.md"',
		},
	});
}
