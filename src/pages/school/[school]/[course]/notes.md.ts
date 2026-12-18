import { markdownForDownload } from '../../../../lib/school-downloads';
import { getCourseLessons, lessonTitle, schoolNoteRoutes } from '../../../../lib/school-course-routes';

export async function getStaticPaths() {
	return schoolNoteRoutes.map((course) => ({
		params: { school: course.school, course: course.slug },
		props: { course },
	}));
}

export async function GET({ props }) {
	const lessons = await getCourseLessons(props.course);
	const markdown = lessons.map((lesson) => {
		const title = lessonTitle(lesson);
		return `## ${title}\n\n${markdownForDownload(lesson.body, `${props.course.school}/${props.course.slug}`).trim()}`;
	}).join('\n\n---\n\n');
	return new Response(`# ${props.course.title}\n\n${markdown}\n`, {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Content-Disposition': `attachment; filename="${props.course.slug}-notes.md"`,
		},
	});
}
