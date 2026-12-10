import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DIRECTORY_NOT_CONNECTED_MESSAGE,
  UNREACHABLE_MESSAGE,
  NAME_REQUIRED_MESSAGE,
  NO_MATCH_MESSAGE,
  loadDirectory,
  resultsSummary,
  searchDirectory,
} from './directory.js';

const entries = [
  { id: '1', name: 'Dana Reyes', office: 'A3-74', department: 'Computer Science' },
  { id: '2', name: 'Daniel Okoye', office: 'B2-04', department: 'Business' },
  { id: '3', name: 'Mei Chen', office: 'A1-96', department: 'Nursing' },
];

test('a search matches part of a name and ignores case and extra spaces', () => {
  const outcome = searchDirectory('  DAN ', entries);

  assert.equal(outcome.ok, true);
  assert.equal(outcome.query, 'DAN');
  assert.deepEqual(outcome.results.map((entry) => entry.id), ['1', '2']);
});

test('an empty search asks for a name', () => {
  assert.deepEqual(searchDirectory('   ', entries), { ok: false, error: NAME_REQUIRED_MESSAGE });
  assert.deepEqual(searchDirectory(undefined, entries), { ok: false, error: NAME_REQUIRED_MESSAGE });
});

test('a name nobody has says no faculty members were found', () => {
  assert.deepEqual(searchDirectory('Zed', entries), { ok: false, error: NO_MATCH_MESSAGE, results: [] });
});

test('the summary counts the results, and says nothing when there are none', () => {
  assert.equal(resultsSummary(0), '');
  assert.equal(resultsSummary(1), '1 faculty member found');
  assert.equal(resultsSummary(2), '2 faculty members found');
});

test('directory loads entries from the backend', async () => {
  let url;
  const result = await loadDirectory(async (requested) => {
    url = requested;
    return { ok: true, status: 200, json: async () => ({
      entries: [{ id: '1', name: 'Dana Reyes', office: 'A3-74', department: 'Computer Science' }]
    }) };
  });
  assert.match(url, /\/api\/directory$/);
  assert.deepEqual(result, { ok: true, entries: [entries[0]] });
});

test('directory excludes invalid faculty records', async () => {
  const result = await loadDirectory(async () => ({
    ok: true, status: 200,
    json: async () => ({ entries: [
      { id: 'a', name: 'Dana', office: '' },
      { id: 'b', name: 'Mei Chen', office: 'A1-96' },
    ] }),
  }));
  assert.deepEqual(result, { ok: true, entries: [{ id: 'b', name: 'Mei Chen', office: 'A1-96', department: '' }] });
});

test('directory returns a clear message when the route does not exist', async () => {
  assert.deepEqual(await loadDirectory(async () => ({ status: 404 })),
    { ok: false, error: DIRECTORY_NOT_CONNECTED_MESSAGE });
});

test('directory shows a server message on a failed response', async () => {
  const result = await loadDirectory(async () => ({
    ok: false, status: 500, json: async () => ({ message: 'Database unavailable' }),
  }));
  assert.deepEqual(result, { ok: false, error: 'Database unavailable' });
});

test('directory handles an offline server', async () => {
  assert.deepEqual(await loadDirectory(async () => { throw new Error('offline'); }),
    { ok: false, error: UNREACHABLE_MESSAGE });
});
