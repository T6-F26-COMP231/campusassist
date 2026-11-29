import assert from 'node:assert/strict';
import test from 'node:test';
import { STAFF_HOME_ACTIONS, STAFF_HOME_ITEMS } from './staffHome.js';

test('Staff Home opens the directory and Report Barrier, each in one step', () => {
  assert.deepEqual(STAFF_HOME_ITEMS.map((item) => item.label), [
    'Directory',
    'Report Barrier',
  ]);
  assert.deepEqual(STAFF_HOME_ACTIONS, ['directory', 'reportBarrier']);
});

test('the directory is the main button, and each button has its own hint', () => {
  assert.deepEqual(
    STAFF_HOME_ITEMS.filter((item) => item.primary).map((item) => item.label),
    ['Directory']
  );
  for (const item of STAFF_HOME_ITEMS) {
    assert.ok(item.hint.trim(), item.action);
  }
  assert.equal(new Set(STAFF_HOME_ACTIONS).size, STAFF_HOME_ACTIONS.length);
});
