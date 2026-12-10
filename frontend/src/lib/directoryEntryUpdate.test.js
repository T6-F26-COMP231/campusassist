import test from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY_LOCATION_MESSAGE, saveEntryLocation } from './directoryEntry.js';

test('Story 30 sends the trimmed office to the entry update API', async () => {
  let request;
  const result = await saveEntryLocation('office123', '  C306  ', async (url, options) => {
    request = { url, options };
    return { ok: true, json: async () => ({ success: true, entry: { id: 'office123', name: 'Mary Devine', office: 'C306', department: 'Chairperson' } }) };
  });
  assert.equal(result.ok, true);
  assert.match(request.url, /\/api\/directory\/office123$/);
  assert.equal(request.options.method, 'PUT');
  assert.deepEqual(JSON.parse(request.options.body), { officeLocation: 'C306' });
});

test('Story 30 rejects empty location before contacting server', async () => {
  let called = false;
  const result = await saveEntryLocation('office123', '   ', async () => { called = true; });
  assert.deepEqual(result, { ok: false, error: EMPTY_LOCATION_MESSAGE });
  assert.equal(called, false);
});

test('Story 30 reports server errors', async () => {
  const result = await saveEntryLocation('office123', 'B101', async () => ({ ok: false, json: async () => ({ message: 'Not found' }) }));
  assert.deepEqual(result, { ok: false, error: 'Not found' });
});

test('Story 30 handles connection failures', async () => {
  const result = await saveEntryLocation('office123', 'B101', async () => { throw Error('offline'); });
  assert.equal(result.ok, false);
});
