import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DIRECTORY_NOT_CONNECTED_MESSAGE,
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

test('no faculty members are made up before the backend is connected', async () => {
  assert.deepEqual(await loadDirectory(), { ok: false, error: DIRECTORY_NOT_CONNECTED_MESSAGE });
});
