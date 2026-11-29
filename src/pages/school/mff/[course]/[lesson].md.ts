import { getCollection } from 'astro:content';
import { markdownForDownload } from '../../../../lib/school-downloads';

export async function getStaticPaths() {
	const lessons = (await getCollection('school')).filter((lesson) => lesson.id.startsWith('mff/'));
	return lessons.map((lesson) => {
		const [, course] = lesson.id.split('/');
		return { params: { course, lesson: lesson.id.split('/').at(-1) }, props: { lesson, course } };
	});
}

export function GET({ props }) {
	const slug = props.lesson.id.split('/').at(-1);
	return new Response(markdownForDownload(props.lesson.body, `mff/${props.course}`), {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Content-Disposition': `attachment; filename="${slug}.md"`,
		},
	});
}
