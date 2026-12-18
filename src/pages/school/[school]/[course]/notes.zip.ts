import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createZip, imagesIn, markdownForZip } from '../../../../lib/school-downloads';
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
		return `## ${title}\n\n${markdownForZip(lesson.body).trim()}`;
	}).join('\n\n---\n\n');
	const imageNames = [...new Set(lessons.flatMap((lesson) => imagesIn(lesson.body)))];
	const imageDirectory = resolve(process.cwd(), `public/school/${props.course.school}/${props.course.slug}`);
	const images = await Promise.all(imageNames.map(async (name) => ({
		name: `images/${name}`,
		data: await readFile(resolve(imageDirectory, name)),
	})));
	const zip = createZip([
		{ name: `${props.course.slug}-notes.md`, data: `# ${props.course.title}\n\n${markdown}\n` },
		...images,
	]);
	return new Response(zip, {
		headers: {
			'Content-Type': 'application/zip',
			'Content-Disposition': `attachment; filename="${props.course.slug}-notes.zip"`,
		},
	});
}
