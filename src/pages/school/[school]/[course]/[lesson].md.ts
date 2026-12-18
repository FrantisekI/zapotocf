import { markdownForDownload } from '../../../../lib/school-downloads';
import { getCourseLessons, lessonSlug, schoolNoteRoutes } from '../../../../lib/school-course-routes';

export async function getStaticPaths() {
	const courses = await Promise.all(schoolNoteRoutes.map(async (course) => ({ course, lessons: await getCourseLessons(course) })));
	return courses.flatMap(({ course, lessons }) => lessons.map((lesson) => ({
		params: { school: course.school, course: course.slug, lesson: lessonSlug(lesson) },
		props: { lesson, course },
	})));
}

export function GET({ props }) {
	const slug = lessonSlug(props.lesson);
	return new Response(markdownForDownload(props.lesson.body, `${props.course.school}/${props.course.slug}`), {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Content-Disposition': `attachment; filename="${slug}.md"`,
		},
	});
}
