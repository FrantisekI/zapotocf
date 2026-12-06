import { getCollection } from 'astro:content';
import { markdownForDownload } from '../../../../lib/school-downloads';
import { schoolNoteRoutes } from '../../../../lib/school-course-routes';

export async function getStaticPaths() {
	const lessons = await getCollection('school');
	return schoolNoteRoutes.flatMap((course) => lessons
		.filter((lesson) => lesson.id.startsWith(`${course.school}/${course.slug}/`))
		.map((lesson) => ({
			params: { school: course.school, course: course.slug, lesson: lesson.id.split('/').at(-1) },
			props: { lesson, course },
		})));
}

export function GET({ props }) {
	const slug = props.lesson.id.split('/').at(-1);
	return new Response(markdownForDownload(props.lesson.body, `${props.course.school}/${props.course.slug}`), {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Content-Disposition': `attachment; filename="${slug}.md"`,
		},
	});
}
