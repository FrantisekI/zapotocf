import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createZip, imagesIn, markdownForZip } from '../../../../lib/school-downloads';
import { getCourseLessons, lessonSlug, schoolNoteRoutes } from '../../../../lib/school-course-routes';

export async function getStaticPaths() {
	const courses = await Promise.all(schoolNoteRoutes.map(async (course) => ({ course, lessons: await getCourseLessons(course) })));
	return courses.flatMap(({ course, lessons }) => lessons.map((lesson) => ({
		params: { school: course.school, course: course.slug, lesson: lessonSlug(lesson) },
		props: { lesson, course },
	})));
}

export async function GET({ props }) {
	const slug = lessonSlug(props.lesson);
	const imageDirectory = resolve(process.cwd(), `public/school/${props.course.school}/${props.course.slug}`);
	const images = await Promise.all(imagesIn(props.lesson.body).map(async (name) => ({
		name: `images/${name}`,
		data: await readFile(resolve(imageDirectory, name)),
	})));
	const zip = createZip([
		{ name: `${slug}.md`, data: markdownForZip(props.lesson.body) },
		...images,
	]);
	return new Response(zip, {
		headers: {
			'Content-Type': 'application/zip',
			'Content-Disposition': `attachment; filename="${slug}.zip"`,
		},
	});
}
