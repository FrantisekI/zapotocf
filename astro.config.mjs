import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

const site = process.env.PUBLIC_SITE_URL ??
	(process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://www.ms.mff.cuni.cz');
const base = (process.env.PUBLIC_BASE_PATH ?? (process.env.VERCEL ? '' : '/~zapotocf')).replace(/\/$/, '');

function schoolImagePaths() {
	return (tree, file) => {
		if (!file.path?.includes('/src/content/school/tcd/electronics-a-info-tech/')) return;
		const visit = (node) => {
			if (node.type === 'image' && node.url.startsWith('../image')) {
				node.url = `${base}/school/tcd/electronics-a-info-tech/${node.url.slice(3)}`;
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
