import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { test } from 'node:test';

const dist = resolve('dist');
const lecture = (name) => readFileSync(resolve(dist, `school/tcd/computational-mathematics/${name}/index.html`), 'utf8');

test('KaTeX stylesheet matches not-equal overlays and renders subscripts', () => {
	const html = lecture('l05');
	const stylesheet = html.match(/<link rel="stylesheet" href="([^"]*katex\.min\.[^"]+\.css)"/);
	assert.ok(stylesheet, 'lecture links the KaTeX stylesheet');
	assert.ok(!stylesheet[1].startsWith('http'), 'KaTeX CSS is served with the site');
	const css = readFileSync(resolve(dist, 'assets', basename(new URL(stylesheet[1], 'https://site.invalid').pathname)), 'utf8');
	assert.match(html, /<mo mathvariant="normal">≠<\/mo>/);
	assert.match(html, /class="rlap[^\"]*"[\s\S]*?class="inner"/);
	assert.match(css, /\.katex \.rlap>\.inner\{position:absolute\}/);
	assert.match(html, /<msub><mi>x<\/mi><mn>1<\/mn><\/msub>/);
	assert.match(html, /<msub><mi>x<\/mi><mn>2<\/mn><\/msub>/);
});

test('display math scrolls horizontally without a clipped-height wrapper', () => {
	const html = lecture('l02');
	const stylesheets = [...html.matchAll(/<link rel="stylesheet" href="([^"]+\.css)"/g)];
	const css = stylesheets.map(([, href]) => readFileSync(resolve(dist, 'assets', basename(new URL(href, 'https://site.invalid').pathname)), 'utf8')).join('\n');
	assert.match(html, /class="math-scroll"><span class="katex-display">/);
	assert.match(css, /\.note-content \.math-scroll[^}]*overflow-x:auto/);
	assert.doesNotMatch(css, /\.math-scroll[^}]*overflow-y:hidden/);
	assert.doesNotMatch(html, /class="katex-error"/);
});

test('multiline aligned equations render as display math', () => {
	const html = lecture('l10');
	assert.match(html, /class="math-scroll"><span class="katex-display">/);
	assert.match(html, /<annotation encoding="application\/x-tex">\\begin\{aligned\}/);
	assert.doesNotMatch(html, /class="katex-error"/);
});
