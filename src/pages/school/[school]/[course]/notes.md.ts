import { getCollection } from 'astro:content';
import { markdownForDownload } from '../../../../lib/school-downloads';
import { schoolNoteRoutes } from '../../../../lib/school-course-routes';

export async function getStaticPaths() {
	return schoolNoteRoutes.map((course) => ({
		params: { school: course.school, course: course.slug },
		props: { course },
	}));
}

export async function GET({ props }) {
	const lessons = (await getCollection('school'))
		.filter((lesson) => lesson.id.startsWith(`${props.course.school}/${props.course.slug}/`))
		.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
	const markdown = lessons.map((lesson) => {
		const slug = lesson.id.split('/').at(-1);
		const title = lesson.data.title ?? `Lecture ${Number(slug.match(/^l(\d+)/i)?.[1])}`;
		return `## ${title}\n\n${markdownForDownload(lesson.body, `${props.course.school}/${props.course.slug}`).trim()}`;
	}).join('\n\n---\n\n');
	return new Response(`# ${props.course.title}\n\n${markdown}\n`, {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Content-Disposition': `attachment; filename="${props.course.slug}-notes.md"`,
		},
	});
}
