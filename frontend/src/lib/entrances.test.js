import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ENTRANCES_NOT_CONNECTED_MESSAGE,
  entranceBuildings,
  entrancesSummary,
  filterEntrances,
  loadEntrances,
} from './entrances.js';

const entrance = (id, name, building, features = ['Ramp']) => ({ id, name, building, features });
const list = [
  entrance('3', 'Main doors', 'B Block'),
  entrance('1', 'North ramp', 'A Block'),
  entrance('2', 'East doors', 'A Block', ['Automatic door']),
];

test('entrances are ordered by building and then name, and the passed list is not changed', () => {
  assert.deepEqual(filterEntrances(list).map((item) => item.id), ['2', '1', '3']);
  assert.deepEqual(list.map((item) => item.id), ['3', '1', '2']);
});

test('choosing a building shows only its entrances', () => {
  assert.deepEqual(filterEntrances(list, 'A Block').map((item) => item.id), ['2', '1']);
  assert.deepEqual(filterEntrances(list, 'C Block'), []);
});

test('the buildings to choose from are the ones that have an entrance, once each', () => {
  assert.deepEqual(entranceBuildings(list), ['A Block', 'B Block']);
  assert.deepEqual(entranceBuildings([]), []);
});

test('an entry without a name is not listed', () => {
  assert.deepEqual(filterEntrances([entrance('1', 'North ramp', 'A Block'), { id: 'x' }, null]).map((item) => item.id), ['1']);
});

test('the summary counts the entrances, and says nothing when there are none', () => {
  assert.equal(entrancesSummary(0), '');
  assert.equal(entrancesSummary(1), '1 accessible entrance');
  assert.equal(entrancesSummary(2), '2 accessible entrances');
});

test('no entrances are made up before the backend is connected', async () => {
  assert.deepEqual(await loadEntrances(), { ok: false, error: ENTRANCES_NOT_CONNECTED_MESSAGE });
});
