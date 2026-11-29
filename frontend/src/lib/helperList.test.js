import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEACTIVATE_NOT_CONNECTED_MESSAGE,
  LIST_NOT_CONNECTED_MESSAGE,
  deactivateHelperAccount,
  helperStatus,
  isActive,
  loadHelperAccounts,
  markInactive,
} from './helperList.js';

const helpers = [
  { id: 'h1', name: 'Sam Lee', email: 'sam@example.com', active: true },
  { id: 'h2', name: 'Ana Roy', email: 'ana@example.com', active: true },
];

test('a deactivated helper shows as inactive, and the others stay active', () => {
  const next = markInactive(helpers, 'h1');

  assert.deepEqual(next.map(helperStatus), ['Inactive', 'Active']);
  assert.deepEqual(next.map(isActive), [false, true]);
  assert.deepEqual(helpers.map(helperStatus), ['Active', 'Active']);
});

test('an unknown id changes nothing', () => {
  assert.deepEqual(markInactive(helpers, 'missing'), helpers);
});

test('nothing is listed or reported as deactivated before the backend is connected', async () => {
  assert.deepEqual(await loadHelperAccounts(), {
    ok: false,
    error: LIST_NOT_CONNECTED_MESSAGE,
  });
  assert.deepEqual(await deactivateHelperAccount('h1'), {
    ok: false,
    error: DEACTIVATE_NOT_CONNECTED_MESSAGE,
  });
});
