import { getCollection } from 'astro:content';
import { markdownForDownload } from '../../../../lib/school-downloads';

export async function getStaticPaths() {
	const lessons = (await getCollection('school')).filter((lesson) =>
		lesson.id.startsWith('tcd/electronics-a-info-tech/'),
	);
	return lessons.map((lesson) => ({
		params: { lesson: lesson.id.split('/').at(-1) },
		props: { lesson },
	}));
}

export function GET({ props }) {
	const { lesson } = props;
	const filename = `${lesson.id.split('/').at(-1)}.md`;
	return new Response(markdownForDownload(lesson.body), {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Content-Disposition': `attachment; filename="${filename}"`,
		},
	});
}
