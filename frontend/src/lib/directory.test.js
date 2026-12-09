import assert from 'node:assert/strict';
import test from 'node:test';
import {
  COLLEAGUE_DIRECTORY,
  STAFF_NAME_REQUIRED_MESSAGE,
  STAFF_NO_MATCH_MESSAGE,
  STAFF_VIEW,
  resultsSummary,
  searchDirectory,
} from './directory.js';

test('staff search reuses the directory search and shows the same office', () => {
  const campus = searchDirectory('Michelle Johnson', COLLEAGUE_DIRECTORY);
  const staff = searchDirectory('Michelle Johnson', COLLEAGUE_DIRECTORY, STAFF_VIEW);

  assert.equal(campus.ok, true);
  assert.equal(staff.ok, true);
  assert.equal(staff.results[0].office, 'L3-06');
  assert.deepEqual(staff.results, campus.results);
  assert.equal(resultsSummary(1, STAFF_VIEW), '1 colleague found');
});

test('a partial colleague name still shows that office', () => {
  const outcome = searchDirectory('weatherhead', COLLEAGUE_DIRECTORY, STAFF_VIEW);

  assert.equal(outcome.ok, true);
  assert.equal(outcome.results[0].name, 'David Weatherhead');
  assert.equal(outcome.results[0].office, 'C108E');
});

test('an unknown colleague name shows no results', () => {
  const outcome = searchDirectory('Not A Real Colleague', COLLEAGUE_DIRECTORY, STAFF_VIEW);

  assert.equal(outcome.ok, false);
  assert.equal(outcome.error, STAFF_NO_MATCH_MESSAGE);
  assert.deepEqual(outcome.results, []);
});

test('a blank colleague search asks for a name', () => {
  const outcome = searchDirectory('   ', COLLEAGUE_DIRECTORY, STAFF_VIEW);

  assert.equal(outcome.ok, false);
  assert.equal(outcome.error, STAFF_NAME_REQUIRED_MESSAGE);
});
