import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { getCollection } from 'astro:content';
import { createZip, imagesIn, markdownForZip } from '../../../../lib/school-downloads';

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
		return `## ${title}\n\n${markdownForZip(lesson.body).trim()}`;
	}).join('\n\n---\n\n');
	const imageNames = [...new Set(lessons.flatMap((lesson) => imagesIn(lesson.body)))];
	const imageDirectory = resolve(process.cwd(), `public/school/mff/${props.course}`);
	const images = await Promise.all(imageNames.map(async (name) => ({
		name: `images/${name}`,
		data: await readFile(resolve(imageDirectory, name)),
	})));
	const zip = createZip([
		{ name: `${props.course}-notes.md`, data: `# ${props.course.replaceAll('-', ' ')}\n\n${markdown}\n` },
		...images,
	]);
	return new Response(zip, {
		headers: {
			'Content-Type': 'application/zip',
			'Content-Disposition': `attachment; filename="${props.course}-notes.zip"`,
		},
	});
}
