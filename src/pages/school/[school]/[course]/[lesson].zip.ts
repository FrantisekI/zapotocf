import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { getCollection } from 'astro:content';
import { createZip, imagesIn, markdownForZip } from '../../../../lib/school-downloads';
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

export async function GET({ props }) {
	const slug = props.lesson.id.split('/').at(-1);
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
