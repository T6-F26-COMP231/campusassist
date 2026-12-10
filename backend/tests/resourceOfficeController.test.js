import test from "node:test";
import assert from "node:assert/strict";
import ResourceOffice from "../models/ResourceOffice.js";
import { getResourceOffices } from "../controllers/resourceOfficeController.js";

function response() {
  return { statusCode: 200, body: null,
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = data; return this; } };
}
function stub(t, records) {
  let sortCriteria;
  t.mock.method(ResourceOffice, 'find', () => ({
    select: () => ({
      sort: (value) => { sortCriteria = value; return { lean: async () => records }; }
    })
  }));
  return () => sortCriteria;
}
test('Story 15 returns office locations and route IDs', async (t) => {
  const sortedBy = stub(t, [{ _id: 'a', name: 'Bookstore', where: 'B2-02', services: '', routePlaceId: '1002074368' }]);
  const res = response();
  await getResourceOffices({}, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(sortedBy(), { name: 1 });
  assert.deepEqual(res.body, { success: true, offices: [{ id: 'a', name: 'Bookstore', where: 'B2-02', services: '', routePlaceId: '1002074368' }] });
});
test('Story 15 excludes offices missing names or locations', async (t) => {
  stub(t, [{ _id: 'a', name: ' ', where: 'B2-02' }, { _id: 'b', name: 'Registrar', where: ' ' }]);
  const res = response();
  await getResourceOffices({}, res);
  assert.deepEqual(res.body, { success: true, offices: [] });
});
test('Story 15 returns HTTP 500 when database access fails', async (t) => {
  t.mock.method(ResourceOffice, 'find', () => { throw new Error('offline'); });
  t.mock.method(console, 'error', () => {});
  const res = response();
  await getResourceOffices({}, res);
  assert.equal(res.statusCode, 500);
  assert.deepEqual(res.body, { success: false, message: 'Unable to load resource offices.' });
});
