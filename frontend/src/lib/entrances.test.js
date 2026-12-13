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

test('an entrance that is not accessible is not listed', () => {
  const withStep = [...list, { ...entrance('4', 'Step entrance', 'C Block', []), accessible: false }];
  assert.deepEqual(filterEntrances(withStep).map((item) => item.id), ['2', '1', '3']);
  assert.deepEqual(filterEntrances(withStep, 'C Block'), []);
  assert.deepEqual(entranceBuildings(withStep), ['A Block', 'B Block']);
});

test('an entrance marked accessible, or with no accessible value, is still listed', () => {
  const marked = [
    { ...entrance('1', 'North ramp', 'A Block'), accessible: true },
    entrance('2', 'East doors', 'A Block'),
    { ...entrance('3', 'Side door', 'A Block'), accessible: null },
    { ...entrance('4', 'Back door', 'A Block'), accessible: undefined },
  ];
  assert.deepEqual(filterEntrances(marked, 'A Block').map((item) => item.id), ['4', '2', '1', '3']);
});

test('a list with only inaccessible entrances has nothing to show', () => {
  const none = [{ ...entrance('1', 'Step entrance', 'C Block', []), accessible: false }];
  assert.deepEqual(filterEntrances(none), []);
  assert.deepEqual(entranceBuildings(none), []);
});

test('the summary counts the entrances, and says nothing when there are none', () => {
  assert.equal(entrancesSummary(0), '');
  assert.equal(entrancesSummary(1), '1 accessible entrance');
  assert.equal(entrancesSummary(2), '2 accessible entrances');
});

test('the closest entrance is listed first when distances are known', () => {
  const near = { ...entrance('4', 'West ramp', 'B Block'), metres: 20 };
  const far = { ...entrance('5', 'Atrium doors', 'A Block'), metres: 90 };
  assert.deepEqual(filterEntrances([far, near]).map((item) => item.id), ['4', '5']);
});

test('the entrances load from the backend, with the entrance ID as the ID', async () => {
  const fakeFetch = async (url) => {
    assert.match(url, /\/api\/entrances$/);
    return {
      ok: true,
      json: async () => ({
        success: true,
        entrances: [{ entranceId: 'northRamp', name: 'North ramp', building: 'A Block', accessible: true, metres: 40 }],
      }),
    };
  };
  const result = await loadEntrances(fakeFetch);
  assert.equal(result.ok, true);
  assert.equal(result.entrances[0].id, 'northRamp');
  assert.equal(result.entrances[0].metres, 40);
});

test('a failed load shows an error and makes up no entrances', async () => {
  const failed = async () => ({ ok: false, json: async () => ({ success: false }) });
  assert.deepEqual(await loadEntrances(failed), { ok: false, error: ENTRANCES_NOT_CONNECTED_MESSAGE });
  const offline = async () => { throw new Error('offline'); };
  assert.deepEqual(await loadEntrances(offline), { ok: false, error: ENTRANCES_NOT_CONNECTED_MESSAGE });
});
