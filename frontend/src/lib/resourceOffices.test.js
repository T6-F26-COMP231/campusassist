import assert from 'node:assert/strict';
import test from 'node:test';
import {
  OFFICES_NOT_CONNECTED_MESSAGE,
  loadResourceOffices,
  officesSummary,
  sortedOffices,
} from './resourceOffices.js';

const office = (id, name) => ({ id, name, where: 'Second floor', services: '' });

test('offices are listed alphabetically, ignoring case, and the passed list is not changed', () => {
  const list = [office('c', 'Student HUB'), office('a', 'bookstore'), office('b', 'Registrar')];

  assert.deepEqual(sortedOffices(list).map((entry) => entry.id), ['a', 'b', 'c']);
  assert.deepEqual(list.map((entry) => entry.id), ['c', 'a', 'b']);
});

test('an entry without a name is not listed', () => {
  assert.deepEqual(sortedOffices([office('a', 'Bookstore'), { id: 'x' }, null]).map((entry) => entry.id), ['a']);
});

test('no offices give an empty list', () => {
  assert.deepEqual(sortedOffices([]), []);
  assert.deepEqual(sortedOffices(), []);
});

test('the summary counts the offices, and says nothing when there are none', () => {
  assert.equal(officesSummary(0), '');
  assert.equal(officesSummary(1), '1 resource office');
  assert.equal(officesSummary(3), '3 resource offices');
});

test('no offices are made up before the backend is connected', async () => {
  assert.deepEqual(await loadResourceOffices(), { ok: false, error: OFFICES_NOT_CONNECTED_MESSAGE });
});
