import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// Vercel's production domain is stable; VERCEL_URL is a per-deployment hostname.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const site = process.env.PUBLIC_SITE_URL ??
	(vercelHost ? `https://${vercelHost}` : 'https://www.ms.mff.cuni.cz');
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

function displayMath() {
	return (tree, file) => {
		const visit = (node) => {
			if (node.type === 'inlineMath' && file.value.slice(node.position.start.offset, node.position.end.offset).startsWith('$$')) {
				node.data.hProperties.className = ['language-math', 'math-display'];
			}
			for (const child of node.children ?? []) visit(child);
		};
		visit(tree);
	};
}

function scrollableMath() {
	return (tree) => {
		const visit = (node) => {
			if (!node.children) return;
			node.children = node.children.map((child) => {
				if (child.type === 'element' && child.properties.className?.includes('katex-display')) {
					return { type: 'element', tagName: 'span', properties: { className: ['math-scroll'] }, children: [child] };
				}
				visit(child);
				return child;
			});
		};
		visit(tree);
	};
}

export default defineConfig({
	site,
	base,
	markdown: { remarkPlugins: [remarkMath, displayMath, schoolImagePaths], rehypePlugins: [rehypeKatex, scrollableMath] },
	integrations: [mdx(), sitemap()],
	output: 'static',
	build: { assets: 'assets' },
});
