import { getCollection } from 'astro:content';
import courses from '../data/school-courses.json';

type Course = (typeof courses)[number];

export const schoolCourseRoutes = courses.filter((course) => course.published !== false);

export const schoolNoteRoutes = schoolCourseRoutes.filter((course) => course.kind === 'notes');

export const lessonSlug = (lesson: { id: string }) => lesson.id.split('/').at(-1)!;

export const lessonTitle = (lesson: { id: string; data: { title?: string } }) =>
	lesson.data.title ?? `Lecture ${Number(lessonSlug(lesson).match(/^l(\d+)/i)?.[1])}`;

export const schoolName = (course: Course) => (course.school === 'mff' ? 'Charles University' : 'Trinity College Dublin');

/** Lectures of one notes course in natural order (l2 before l10). */
export async function getCourseLessons(course: Pick<Course, 'school' | 'slug'>) {
	return (await getCollection('school'))
		.filter((lesson) => lesson.id.startsWith(`${course.school}/${course.slug}/`))
		.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
}
