import courses from '../data/school-courses.json';

// Electronics has dedicated TCD routes that preserve its existing page behavior.
export const schoolCourseRoutes = courses.filter((course) =>
	course.published !== false && !(course.school === 'tcd' && course.slug === 'electronics-a-info-tech'),
);

export const schoolNoteRoutes = schoolCourseRoutes.filter((course) => course.kind === 'notes');
