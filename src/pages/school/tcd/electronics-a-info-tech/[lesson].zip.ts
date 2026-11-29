import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { getCollection } from 'astro:content';
import { createZip, imagesIn, markdownForZip } from '../../../../lib/school-downloads';

const imageDirectory = resolve(process.cwd(), 'public/school/tcd/electronics-a-info-tech');

export async function getStaticPaths() {
	const lessons = (await getCollection('school')).filter((lesson) =>
		lesson.id.startsWith('tcd/electronics-a-info-tech/'),
	);
	return lessons.map((lesson) => ({
		params: { lesson: lesson.id.split('/').at(-1) },
		props: { lesson },
	}));
}

export async function GET({ props }) {
	const { lesson } = props;
	const slug = lesson.id.split('/').at(-1);
	const images = await Promise.all(imagesIn(lesson.body).map(async (name) => ({
		name: `images/${name}`,
		data: await readFile(resolve(imageDirectory, name)),
	})));
	const zip = createZip([
		{ name: `${slug}.md`, data: markdownForZip(lesson.body) },
		...images,
	]);
	return new Response(zip, {
		headers: {
			'Content-Type': 'application/zip',
			'Content-Disposition': `attachment; filename="${slug}.zip"`,
		},
	});
}
