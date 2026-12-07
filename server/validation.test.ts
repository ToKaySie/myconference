import test from 'node:test';
import assert from 'node:assert/strict';
import { AppError } from './errors';
import {
  parseDocumentPayload,
  parseTutorChatPayload,
} from './validation';

function isBadRequest(error: unknown): boolean {
  return error instanceof AppError && error.status === 400;
}

test('parseTutorChatPayload accepts and trims a valid payload', () => {
  const payload = parseTutorChatPayload({
    courseTitle: '  Dérivées  ',
    discipline: ' Mathématiques ',
    objective: '  Comprendre la tangente. ',
    pedagogyMode: 'direct',
    activeMilestone: '  Sécante  ',
    messages: [
      { role: 'student', content: '  Bonjour  ' },
      { role: 'tutor', content: '  Bonjour.  ' },
    ],
  });

  assert.equal(payload.courseTitle, 'Dérivées');
  assert.equal(payload.discipline, 'Mathématiques');
  assert.equal(payload.objective, 'Comprendre la tangente.');
  assert.equal(payload.pedagogyMode, 'direct');
  assert.equal(payload.activeMilestone, 'Sécante');
  assert.deepEqual(payload.messages, [
    { role: 'student', content: 'Bonjour' },
    { role: 'tutor', content: 'Bonjour.' },
  ]);
});

test('parseTutorChatPayload rejects malformed messages without throwing raw errors', () => {
  assert.throws(
    () =>
      parseTutorChatPayload({
        courseTitle: 'Dérivées',
        discipline: 'Mathématiques',
        messages: [null],
      }),
    isBadRequest,
  );

  assert.throws(
    () =>
      parseTutorChatPayload({
        courseTitle: 'Dérivées',
        discipline: 'Mathématiques',
        messages: [{ role: 'system', content: 'Test' }],
      }),
    isBadRequest,
  );

  assert.throws(
    () =>
      parseTutorChatPayload({
        courseTitle: 'Dérivées',
        discipline: 'Mathématiques',
        messages: [{ role: 'student', content: '   ' }],
      }),
    isBadRequest,
  );

  assert.throws(() => parseTutorChatPayload(null), isBadRequest);
  assert.throws(
    () =>
      parseTutorChatPayload({
        courseTitle: '',
        discipline: 'Mathématiques',
        messages: [{ role: 'student', content: 'Bonjour' }],
      }),
    isBadRequest,
  );
});

test('parseTutorChatPayload keeps the last 16 messages and defaults pedagogyMode', () => {
  const messages = Array.from({ length: 20 }, (_, index) => ({
    role: 'student',
    content: `message-${index + 1}`,
  }));

  const payload = parseTutorChatPayload({
    courseTitle: 'Dérivées',
    discipline: 'Mathématiques',
    messages,
  });

  assert.equal(payload.pedagogyMode, 'socrate');
  assert.equal(payload.messages.length, 16);
  assert.equal(payload.messages[0].content, 'message-5');
  assert.equal(payload.messages[15].content, 'message-20');
});

test('parseDocumentPayload validates types and optional fields', () => {
  const payload = parseDocumentPayload({
    courseTitle: '  Dérivées ',
    discipline: 'Mathématiques',
    objective: 'Objectif',
    docType: 'exercices',
    focusTopic: '  Cas limites ',
  });
  assert.equal(payload.courseTitle, 'Dérivées');
  assert.equal(payload.docType, 'exercices');
  assert.equal(payload.focusTopic, 'Cas limites');

  const fallback = parseDocumentPayload({
    courseTitle: 'Dérivées',
    discipline: 'Mathématiques',
  });
  assert.equal(fallback.docType, 'fiche');
  assert.equal(fallback.focusTopic, undefined);

  assert.throws(
    () =>
      parseDocumentPayload({
        courseTitle: 'Dérivées',
        discipline: 'Mathématiques',
        docType: 'podcast',
      }),
    isBadRequest,
  );

  assert.throws(
    () =>
      parseDocumentPayload({
        courseTitle: 'x'.repeat(161),
        discipline: 'Mathématiques',
      }),
    isBadRequest,
  );
});
