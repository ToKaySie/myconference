import test from 'node:test';
import assert from 'node:assert/strict';
import type { Course } from '../types/tutor';
import { INITIAL_COURSES, INITIAL_DOCUMENTS } from '../data/seedData';
import {
  calculateCourseProgress,
  createCourseFromInput,
  filterCourses,
  filterDocuments,
  formatSessionDuration,
  hydrateCoursesWithContentId,
  removeCourseAndDocuments,
  removeDocumentById,
  toggleMilestoneInCourses,
  validateNewCourseInput,
  validateNewDocumentInput,
} from './tutorLogic';

test('seed data starts with 1 course bound to its content folder and linked documents', () => {
  assert.equal(INITIAL_COURSES.length, 1);
  const course = INITIAL_COURSES[0];
  assert.equal(course.contentId, 'course-math-derivees');
  assert.equal('slides' in course, false);
  assert.equal(INITIAL_DOCUMENTS.every((doc) => doc.courseId === course.id), true);
});

test('filterCourses filters by status and search query without tutor names', () => {
  const activeOnly = filterCourses(INITIAL_COURSES, 'active', '');
  assert.equal(activeOnly.length, 1);

  const completedOnly = filterCourses(INITIAL_COURSES, 'completed', '');
  assert.equal(completedOnly.length, 0);

  const mathSearch = filterCourses(INITIAL_COURSES, 'all', 'tangentes');
  assert.equal(mathSearch.length, 1);
  assert.equal(mathSearch[0].id, 'course-math-derivees');
});

test('filterDocuments filters documents belonging to existing courses', () => {
  const mathDocs = filterDocuments(
    INITIAL_DOCUMENTS,
    INITIAL_COURSES,
    'course-math-derivees',
    '',
  );
  assert.equal(mathDocs.length, 2);

  const queryDocs = filterDocuments(
    INITIAL_DOCUMENTS,
    INITIAL_COURSES,
    'all',
    'tangente',
  );
  assert.equal(queryDocs.length, 2);

  const orphanFiltered = filterDocuments(
    [
      ...INITIAL_DOCUMENTS,
      {
        id: 'orphan',
        courseId: 'non-existent-course',
        title: 'Orphan',
        docType: 'fiche',
        summary: 'Orphan',
        content: 'Orphan document content',
        updatedAt: 'Hier',
      },
    ],
    INITIAL_COURSES,
    'all',
    '',
  );
  assert.equal(orphanFiltered.length, INITIAL_DOCUMENTS.length);
});

test('calculateCourseProgress computes completed counts and percentage cleanly', () => {
  assert.deepEqual(calculateCourseProgress([]), {
    completedCount: 0,
    totalCount: 0,
    percentage: 0,
  });

  const progress = calculateCourseProgress([
    { id: '1', title: 'A', completed: true },
    { id: '2', title: 'B', completed: true },
    { id: '3', title: 'C', completed: false },
    { id: '4', title: 'D', completed: false },
  ]);
  assert.deepEqual(progress, {
    completedCount: 2,
    totalCount: 4,
    percentage: 50,
  });
});

test('formatSessionDuration formats elapsed seconds in tabular MM:SS', () => {
  assert.equal(formatSessionDuration(0), '00:00');
  assert.equal(formatSessionDuration(65), '01:05');
  assert.equal(formatSessionDuration(754), '12:34');
  assert.equal(formatSessionDuration(-5), '00:00');
});

test('validateNewCourseInput rejects incomplete forms and accepts valid inputs', () => {
  const invalid = validateNewCourseInput({
    title: 'ab',
    discipline: '',
    objective: 'court',
    durationMinutes: 45,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.discipline);
  assert.ok(invalid.errors.objective);

  const valid = validateNewCourseInput({
    title: 'Lois de Kepler',
    discipline: 'Physique',
    objective: 'Comprendre le mouvement elliptique des planètes.',
    durationMinutes: 45,
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('validateNewDocumentInput validates course link, title, and content', () => {
  const invalid = validateNewDocumentInput({
    courseId: '',
    title: 'ab',
    docType: 'fiche',
    summary: '',
    content: 'court',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.courseId);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.content);

  const valid = validateNewDocumentInput({
    courseId: 'course-math-derivees',
    title: 'Formulaire des dérivées',
    docType: 'fiche',
    summary: 'Synthèse rapide',
    content: 'La dérivée de x^n est n * x^(n-1).',
  });
  assert.equal(valid.valid, true);
});

test('createCourseFromInput builds a course on the default script without inline slides', () => {
  const course = createCourseFromInput(
    {
      title: 'Lois de Kepler',
      discipline: 'Physique',
      objective: 'Comprendre le mouvement des planètes.',
      durationMinutes: 50,
    },
    123456,
  );

  assert.equal(course.id, 'course-123456');
  assert.equal(course.contentId, 'default');
  assert.equal(course.status, 'active');
  assert.equal('slides' in course, false);
  assert.equal(course.milestones.length, 3);
});

test('toggleMilestoneInCourses updates completion status when all milestones are checked', () => {
  const baseCourse = createCourseFromInput(
    {
      title: 'Logique formelle',
      discipline: 'Mathématiques',
      objective: 'Maîtriser les tables de vérité.',
      durationMinutes: 30,
      milestones: ['Étape 1', 'Étape 2'],
    },
    999,
  );

  let updated = toggleMilestoneInCourses(
    [baseCourse],
    baseCourse.id,
    baseCourse.milestones[0].id,
  );
  assert.equal(updated[0].status, 'active');
  assert.equal(updated[0].milestones[0].completed, true);

  updated = toggleMilestoneInCourses(
    updated,
    baseCourse.id,
    baseCourse.milestones[1].id,
  );
  assert.equal(updated[0].status, 'completed');
  assert.equal(updated[0].milestones.every((m) => m.completed), true);
});

test('removeDocumentById removes only the targeted lesson document', () => {
  const firstId = INITIAL_DOCUMENTS[0].id;
  const remaining = removeDocumentById(INITIAL_DOCUMENTS, firstId);
  assert.equal(remaining.length, INITIAL_DOCUMENTS.length - 1);
  assert.equal(remaining.some((d) => d.id === firstId), false);
});

test('removeCourseAndDocuments removes the targeted course and all its linked documents', () => {
  const targetCourseId = 'course-math-derivees';
  const result = removeCourseAndDocuments(
    INITIAL_COURSES,
    INITIAL_DOCUMENTS,
    targetCourseId,
  );
  assert.equal(result.courses.length, 0);
  assert.equal(result.documents.length, 0);
});

test('hydrateCoursesWithContentId migrates legacy courses and removes inline slides', () => {
  const legacySeedCourse = {
    ...INITIAL_COURSES[0],
    contentId: '',
    slides: [{ id: 'legacy-slide' }],
  } as unknown as Course;

  const customCourse = createCourseFromInput(
    {
      title: 'Philosophie morale',
      discipline: 'Philosophie',
      objective: 'Comprendre la distinction entre devoir et désir.',
      durationMinutes: 45,
    },
    777,
  );
  const customLegacyCourse = {
    ...customCourse,
    contentId: '',
  } as unknown as Course;

  const hydrated = hydrateCoursesWithContentId(
    [legacySeedCourse, customLegacyCourse],
    INITIAL_COURSES,
  );

  assert.equal(hydrated.length, 2);
  assert.equal(hydrated[0].contentId, 'course-math-derivees');
  assert.equal(hydrated[1].contentId, 'default');
  assert.equal('slides' in hydrated[0], false);
  assert.equal('slides' in hydrated[1], false);
});
