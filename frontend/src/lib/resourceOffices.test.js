import assert from 'node:assert/strict';
import test from 'node:test';
import {
  OFFICES_NOT_CONNECTED_MESSAGE, OFFICES_UNREACHABLE_MESSAGE,
  loadResourceOffices, officeRouteTarget, officesSummary, sortedOffices,
} from './resourceOffices.js';

const office = (id, name) => ({ id, name, where: 'Second floor', services: '' });
const response = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

test('offices are sorted alphabetically without changing the passed list', () => {
  const list = [office('c', 'Student HUB'), office('a', 'bookstore'), office('b', 'Registrar')];
  assert.deepEqual(sortedOffices(list).map((o) => o.id), ['a', 'b', 'c']);
  assert.deepEqual(list.map((o) => o.id), ['c', 'a', 'b']);
});
test('unnamed offices are excluded', () => {
  assert.deepEqual(sortedOffices([office('a', 'Bookstore'), { id: 'x' }, null]).map((o) => o.id), ['a']);
});
test('no offices produce an empty list', () => {
  assert.deepEqual(sortedOffices([]), []);
  assert.deepEqual(sortedOffices(), []);
});
test('the office count is singular or plural', () => {
  assert.equal(officesSummary(0), '');
  assert.equal(officesSummary(1), '1 resource office');
  assert.equal(officesSummary(3), '3 resource offices');
});
test('GET /api/resource-offices returns real offices in order', async () => {
  let called;
  const result = await loadResourceOffices(async (url) => {
    called = url;
    return response(200, { success: true, offices: [office('s', 'Student HUB'), office('b', 'Bookstore')] });
  });
  assert.match(called, /\/api\/resource-offices$/);
  assert.deepEqual(result.offices.map((o) => o.name), ['Bookstore', 'Student HUB']);
});
test('unknown offices are not made up', async () => {
  assert.deepEqual(await loadResourceOffices(async () => response(200, { success: true, offices: [] })),
    { ok: true, offices: [] });
});
test('missing API route is reported clearly', async () => {
  assert.deepEqual(await loadResourceOffices(async () => response(404, {})),
    { ok: false, error: OFFICES_NOT_CONNECTED_MESSAGE });
});
test('server errors are reported', async () => {
  assert.deepEqual(await loadResourceOffices(async () => response(500, { message: 'Database error' })),
    { ok: false, error: 'Database error' });
});
test('network failures return a helpful message', async () => {
  assert.deepEqual(await loadResourceOffices(async () => { throw new Error('offline'); }),
    { ok: false, error: OFFICES_UNREACHABLE_MESSAGE });
});
test('an office opens only an exact map destination ID', () => {
  const ids = ['1002074368', '1002096928'];
  assert.equal(officeRouteTarget({ routePlaceId: '1002074368' }, ids), '1002074368');
  assert.equal(officeRouteTarget({ routePlaceId: 'unknown' }, ids), null);
  assert.equal(officeRouteTarget({}, ids), null);
});
