import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

const site = process.env.PUBLIC_SITE_URL ??
	(process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://www.ms.mff.cuni.cz');
const base = (process.env.PUBLIC_BASE_PATH ?? (process.env.VERCEL ? '' : '/~zapotocf')).replace(/\/$/, '');

function schoolImagePaths() {
	return (tree, file) => {
		const coursePath = file.path?.match(/\/src\/content\/school\/(.+)\/[^/]+$/)?.[1];
		if (!coursePath) return;
		const visit = (node) => {
			const localImage = node.type === 'image' && node.url.match(/^(?:\.\.\/|\.\/)?(image[^/]*)$/);
			if (localImage) {
				node.url = `${base}/school/${coursePath}/${localImage[1]}`;
			}
			for (const child of node.children ?? []) visit(child);
		};
		visit(tree);
	};
}

export default defineConfig({
	site,
	base,
	markdown: { remarkPlugins: [schoolImagePaths] },
	integrations: [mdx(), sitemap()],
	output: 'static',
	build: { assets: 'assets' },
});
