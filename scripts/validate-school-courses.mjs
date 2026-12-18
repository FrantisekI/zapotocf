#!/usr/bin/env node
// Validate src/data/school-courses.json. Runs before every build and in `npm test`,
// so a typo in a course entry fails loudly instead of silently dropping a page.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const file = 'src/data/school-courses.json';
const SCHOOLS = ['mff', 'tcd'];
const KINDS = ['notes', 'anki'];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const COMMON = ['school', 'slug', 'title', 'description', 'language', 'kind', 'published'];
const ALLOWED = { notes: COMMON, anki: [...COMMON, 'deckFile', 'exportFile'] };

const errors = [];
let courses;
try {
	courses = JSON.parse(readFileSync(resolve(root, file), 'utf8'));
} catch (error) {
	console.error(`${file}: ${error.message}`);
	process.exit(1);
}
if (!Array.isArray(courses)) {
	console.error(`${file}: must be a JSON array`);
	process.exit(1);
}

const seen = new Set();
courses.forEach((course, index) => {
	const label = course && typeof course === 'object' ? `${course.school}/${course.slug}` : `#${index}`;
	const fail = (message) => errors.push(`${file} [${label}]: ${message}`);
	if (!course || typeof course !== 'object' || Array.isArray(course)) return fail('entry must be an object');

	if (!SCHOOLS.includes(course.school)) fail(`school must be one of ${SCHOOLS.join(', ')}`);
	if (typeof course.slug !== 'string' || !SLUG.test(course.slug)) fail('slug must be lowercase letters, digits and hyphens');
	for (const key of ['title', 'description', 'language']) {
		if (typeof course[key] !== 'string' || !course[key].trim()) fail(`${key} must be a non-empty string`);
	}
	if (!KINDS.includes(course.kind)) fail(`kind must be one of ${KINDS.join(', ')}`);
	if ('published' in course && typeof course.published !== 'boolean') fail('published must be true or false');

	const allowed = ALLOWED[course.kind] ?? COMMON;
	for (const key of Object.keys(course)) if (!allowed.includes(key)) fail(`unknown field "${key}" for kind "${course.kind}"`);

	const id = `${course.school}/${course.slug}`;
	if (seen.has(id)) fail('duplicate school/slug');
	seen.add(id);

	const published = course.published !== false;
	if (course.kind === 'anki') {
		for (const key of ['deckFile', 'exportFile']) {
			if (typeof course[key] !== 'string' || !course[key]) fail(`${key} is required for anki courses`);
			else if (published && !existsSync(resolve(root, 'public/school', id, course[key]))) fail(`public/school/${id}/${course[key]} does not exist`);
		}
	} else if (course.kind === 'notes' && published) {
		const directory = resolve(root, 'src/content/school', id);
		const lectures = existsSync(directory) ? readdirSync(directory).filter((name) => /^l\d.*\.md$/.test(name)) : [];
		if (!lectures.length) fail(`no l<number>*.md lectures in src/content/school/${id}`);
	}
});

if (errors.length) {
	console.error(errors.join('\n'));
	process.exit(1);
}
console.log(`${file}: ${courses.length} courses OK`);
