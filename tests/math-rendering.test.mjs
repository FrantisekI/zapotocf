import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { test } from 'node:test';

const dist = resolve('dist');

/** Every built lecture page: dist/school/<school>/<course>/lNN/index.html */
function lecturePages() {
	const pages = [];
	const school = join(dist, 'school');
	for (const s of readdirSync(school, { withFileTypes: true }).filter((e) => e.isDirectory())) {
		for (const c of readdirSync(join(school, s.name), { withFileTypes: true }).filter((e) => e.isDirectory())) {
			for (const l of readdirSync(join(school, s.name, c.name), { withFileTypes: true })) {
				if (l.isDirectory() && /^l\d+$/.test(l.name)) {
					const path = join(school, s.name, c.name, l.name, 'index.html');
					pages.push({ path: `${s.name}/${c.name}/${l.name}`, html: readFileSync(path, 'utf8') });
				}
			}
		}
	}
	return pages;
}

const pages = lecturePages();
const stylesheet = (html) => [...html.matchAll(/<link rel="stylesheet" href="([^"]+\.css)"/g)]
	.map(([, href]) => readFileSync(resolve(dist, 'assets', basename(new URL(href, 'https://site.invalid').pathname)), 'utf8')).join('\n');

test('lecture pages were built', () => {
	assert.ok(pages.length > 20);
});

test('no lecture contains a KaTeX error', () => {
	const broken = pages.filter(({ html }) => html.includes('class="katex-error"')).map(({ path }) => path);
	assert.deepEqual(broken, []);
});

test('KaTeX stylesheet matches not-equal overlays and renders subscripts', () => {
	const page = pages.find(({ html }) => html.includes('<mo mathvariant="normal">≠</mo>') && /class="rlap/.test(html));
	assert.ok(page, 'some lecture uses a not-equal overlay');
	const link = page.html.match(/<link rel="stylesheet" href="([^"]*katex\.min\.[^"]+\.css)"/);
	assert.ok(link && !link[1].startsWith('http'), 'KaTeX CSS is served with the site');
	// KaTeX 0.19 renamed the overlay's `inner` class to `katex-inner`; follow whatever the HTML uses.
	const inner = page.html.match(/class="rlap".*?class="((?:katex-)?inner)"/s)?.[1];
	assert.ok(inner, 'overlay markup has an inner element');
	assert.match(stylesheet(page.html), new RegExp(`\\.katex \\.rlap>\\.${inner}\\{position:absolute\\}`));
	assert.ok(pages.some(({ html }) => /<msub><mi>x<\/mi><mn>1<\/mn><\/msub>/.test(html)));
});

test('display math scrolls horizontally without a clipped-height wrapper', () => {
	const page = pages.find(({ html }) => html.includes('class="math-scroll"><span class="katex-display">'));
	assert.ok(page, 'some lecture has display math');
	const css = stylesheet(page.html);
	assert.match(css, /\.note-content \.math-scroll[^}]*overflow-x:auto/);
	assert.doesNotMatch(css, /\.math-scroll[^}]*overflow-y:hidden/);
});

test('multiline aligned equations render as display math', (t) => {
	const page = pages.find(({ html }) => html.includes('\\begin{aligned}'));
	if (!page) return t.skip('no published lecture uses an aligned environment');
	assert.match(page.html, /class="math-scroll"><span class="katex-display">/);
});
