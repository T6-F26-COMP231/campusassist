import assert from 'node:assert/strict';
import test from 'node:test';
import { STAFF_HOME_ACTIONS, STAFF_HOME_ITEMS, barrierReturn } from './staffHome.js';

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

test('Report Barrier from Staff Home goes back to Staff Home, and the button says so', () => {
  assert.deepEqual(barrierReturn('staff'), { page: 'staff', label: 'Back to Staff Home' });
});

test('Report Barrier from Home still goes back to Home', () => {
  assert.deepEqual(barrierReturn('home'), { page: 'home', label: 'Back to home' });
  assert.deepEqual(barrierReturn(undefined), { page: 'home', label: 'Back to home' });
});
