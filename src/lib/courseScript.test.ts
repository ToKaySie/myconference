import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getSlideDescription,
  getSlidePhrases,
  interpolateJsonStrings,
  interpolateScript,
  parseCourseScript,
} from './courseScript';

function validScript(overrides: Record<string, unknown> = {}) {
  return {
    version: 1,
    courseId: 'course-test',
    slides: [
      {
        order: 2,
        board: 'boards/02.json',
        title: 'Deuxième diapo',
        subtitle: 'Sous-titre',
        segments: [
          { order: 2, type: 'description', text: 'Description de la diapo.' },
          { order: 1, type: 'phrase', text: 'Une phrase complète.' },
        ],
      },
      {
        order: 1,
        board: 'boards/01.json',
        title: 'Première diapo',
        segments: [
          { order: 1, type: 'phrase', text: 'Première phrase.' },
          { order: 2, type: 'phrase', text: 'Deuxième phrase.' },
          { order: 3, type: 'description', text: 'Récapitulatif.' },
        ],
      },
    ],
    ...overrides,
  };
}

test('parseCourseScript sorts slides and segments and extracts phrases and description', () => {
  const parsed = parseCourseScript(validScript(), 'course-test');
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  assert.equal(parsed.script.slides[0].order, 1);
  assert.equal(parsed.script.slides[1].order, 2);
  assert.deepEqual(
    parsed.script.slides[0].segments.map((segment) => segment.order),
    [1, 2, 3],
  );
  assert.equal(getSlidePhrases(parsed.script.slides[0]).length, 2);
  assert.equal(getSlideDescription(parsed.script.slides[0]), 'Récapitulatif.');
});

test('parseCourseScript rejects invalid versions, ids, and boards', () => {
  assert.equal(parseCourseScript(validScript({ version: 2 })).ok, false);
  assert.equal(
    parseCourseScript(validScript({ courseId: 'other' }), 'course-test').ok,
    false,
  );
  assert.equal(
    parseCourseScript(
      validScript({
        slides: [
          {
            ...validScript().slides[0],
            board: '../secret.json',
          },
        ],
      }),
    ).ok,
    false,
  );
  assert.equal(
    parseCourseScript(
      validScript({
        slides: [
          {
            ...validScript().slides[0],
            board: '/absolute.json',
          },
        ],
      }),
    ).ok,
    false,
  );
});

test('parseCourseScript rejects duplicate orders', () => {
  const duplicateSlideOrders = validScript({
    slides: [
      validScript().slides[0],
      { ...validScript().slides[1], order: 2 },
    ],
  });
  assert.equal(parseCourseScript(duplicateSlideOrders).ok, false);

  const duplicateSegmentOrders = validScript({
    slides: [
      {
        ...validScript().slides[0],
        segments: [
          { order: 1, type: 'phrase', text: 'A' },
          { order: 1, type: 'phrase', text: 'B' },
          { order: 2, type: 'description', text: 'C' },
        ],
      },
    ],
  });
  assert.equal(parseCourseScript(duplicateSegmentOrders).ok, false);
});

test('parseCourseScript requires exactly one description, last, and at least one phrase', () => {
  const missingDescription = validScript({
    slides: [
      {
        ...validScript().slides[0],
        segments: [{ order: 1, type: 'phrase', text: 'A' }],
      },
    ],
  });
  assert.equal(parseCourseScript(missingDescription).ok, false);

  const descriptionNotLast = validScript({
    slides: [
      {
        ...validScript().slides[0],
        segments: [
          { order: 1, type: 'description', text: 'A' },
          { order: 2, type: 'phrase', text: 'B' },
        ],
      },
    ],
  });
  assert.equal(parseCourseScript(descriptionNotLast).ok, false);

  const noPhrase = validScript({
    slides: [
      {
        ...validScript().slides[0],
        segments: [{ order: 1, type: 'description', text: 'A' }],
      },
    ],
  });
  assert.equal(parseCourseScript(noPhrase).ok, false);
});

test('interpolateScript and interpolateJsonStrings replace course placeholders safely', () => {
  const parsed = parseCourseScript(
    validScript({
      slides: [
        {
          order: 1,
          board: 'boards/01.json',
          title: 'Cours : {{title}}',
          subtitle: '{{discipline}}',
          segments: [
            { order: 1, type: 'phrase', text: 'Objectif : {{objective}}' },
            { order: 2, type: 'description', text: 'Durée : {{durationMinutes}}' },
          ],
        },
      ],
    }),
    'course-test',
  );
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  const variables = {
    title: 'Lois "de" Kepler',
    discipline: 'Physique',
    objective: 'Comprendre les orbites.',
    durationMinutes: 45,
  };
  const script = interpolateScript(parsed.script, variables);
  assert.equal(script.slides[0].title, 'Cours : Lois "de" Kepler');
  assert.equal(script.slides[0].segments[0].text, 'Objectif : Comprendre les orbites.');
  assert.equal(script.slides[0].segments[1].text, 'Durée : 45');

  assert.deepEqual(
    interpolateJsonStrings(
      {
        title: '{{title}}',
        nested: ['{{discipline}}', 12, null],
        untouched: '{{unknown}}',
      },
      variables,
    ),
    {
      title: 'Lois "de" Kepler',
      nested: ['Physique', 12, null],
      untouched: '{{unknown}}',
    },
  );
});
