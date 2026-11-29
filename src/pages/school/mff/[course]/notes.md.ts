import { getCollection } from 'astro:content';
import { markdownForDownload } from '../../../../lib/school-downloads';

export async function getStaticPaths() {
	const courses = [...new Set((await getCollection('school'))
		.filter((lesson) => lesson.id.startsWith('mff/'))
		.map((lesson) => lesson.id.split('/')[1]))];
	return courses.map((course) => ({ params: { course }, props: { course } }));
}

export async function GET({ props }) {
	const lessons = (await getCollection('school'))
		.filter((lesson) => lesson.id.startsWith(`mff/${props.course}/`))
		.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
	const markdown = lessons.map((lesson) => {
		const slug = lesson.id.split('/').at(-1);
		const title = lesson.data.title ?? `Lecture ${Number(slug.match(/^l(\d+)/i)?.[1])}`;
		return `## ${title}\n\n${markdownForDownload(lesson.body, `mff/${props.course}`).trim()}`;
	}).join('\n\n---\n\n');
	return new Response(`# ${props.course.replaceAll('-', ' ')}\n\n${markdown}\n`, {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Content-Disposition': `attachment; filename="${props.course}-notes.md"`,
		},
	});
}
