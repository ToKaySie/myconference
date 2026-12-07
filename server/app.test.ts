import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import { createApp } from './app';

let server: Server;

before(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => {
    server.once('listening', resolve);
  });
});

after(async () => {
  if (!server) return;
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
});

function getBaseUrl(): string {
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Adresse du serveur de test introuvable.');
  }
  return `http://127.0.0.1:${address.port}`;
}

test('GET /api/health returns a non-cacheable JSON response', async () => {
  const response = await fetch(`${getBaseUrl()}/api/health`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.ok(response.headers.get('x-request-id'));
  assert.deepEqual(await response.json(), { ok: true });
});

test('invalid JSON returns a controlled 400 response', async () => {
  const response = await fetch(`${getBaseUrl()}/api/tutor/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{ bad json',
  });

  assert.equal(response.status, 400);
  const body = (await response.json()) as { code?: string; error?: string };
  assert.equal(body.code, 'INVALID_JSON');
  assert.ok(body.error);
});

test('a null chat message returns 400 instead of crashing the process', async () => {
  const response = await fetch(`${getBaseUrl()}/api/tutor/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      courseTitle: 'Dérivées',
      discipline: 'Mathématiques',
      messages: [null],
    }),
  });

  assert.equal(response.status, 400);
  const body = (await response.json()) as { code?: string };
  assert.equal(body.code, 'INVALID_PAYLOAD');
});

test('invalid document payload returns 400', async () => {
  const response = await fetch(`${getBaseUrl()}/api/tutor/document`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ courseTitle: 'Dérivées' }),
  });

  assert.equal(response.status, 400);
  const body = (await response.json()) as { code?: string };
  assert.equal(body.code, 'INVALID_PAYLOAD');
});

test('unknown API routes return a JSON 404', async () => {
  const response = await fetch(`${getBaseUrl()}/api/unknown`);
  assert.equal(response.status, 404);
  const body = (await response.json()) as { code?: string };
  assert.equal(body.code, 'API_NOT_FOUND');
});

test('oversized payloads return 413', async () => {
  const response = await fetch(`${getBaseUrl()}/api/tutor/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      courseTitle: 'x'.repeat(1_100_000),
      discipline: 'Mathématiques',
      messages: [{ role: 'student', content: 'Bonjour' }],
    }),
  });

  assert.equal(response.status, 413);
  const body = (await response.json()) as { code?: string };
  assert.equal(body.code, 'PAYLOAD_TOO_LARGE');
});
