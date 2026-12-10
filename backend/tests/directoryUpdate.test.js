import test from 'node:test';
import assert from 'node:assert/strict';
import DirectoryEntry, { EMPTY_OFFICE_MESSAGE } from '../models/DirectoryEntry.js';
import { updateDirectoryEntry } from '../controllers/directoryController.js';

const id = '507f1f77bcf86cd799439011';
const response = () => ({ code: 200, body: null, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } });

test('Story 30 saves the changed office and returns it', async (t) => {
  let args;
  t.mock.method(DirectoryEntry, 'findByIdAndUpdate', async (...values) => {
    args = values;
    return { _id: id, name: 'Michelle Johnson', title: 'Librarian', officeLocation: 'L2-14' };
  });
  const res = response();
  await updateDirectoryEntry({ params: { id }, body: { officeLocation: '  L2-14  ' } }, res);
  assert.equal(res.code, 200);
  assert.deepEqual(args, [id, { $set: { officeLocation: 'L2-14' } }, { new: true, runValidators: true }]);
  assert.deepEqual(res.body.entry, { id, name: 'Michelle Johnson', office: 'L2-14', department: 'Librarian' });
});

test('Story 30 refuses an empty office without updating the database', async (t) => {
  let called = false;
  t.mock.method(DirectoryEntry, 'findByIdAndUpdate', () => { called = true; });
  const res = response();
  await updateDirectoryEntry({ params: { id }, body: { officeLocation: '  ' } }, res);
  assert.equal(res.code, 400);
  assert.equal(res.body.message, EMPTY_OFFICE_MESSAGE);
  assert.equal(called, false);
});

test('Story 30 rejects an invalid entry ID', async () => {
  const res = response();
  await updateDirectoryEntry({ params: { id: 'wrong' }, body: { officeLocation: 'B202' } }, res);
  assert.equal(res.code, 400);
});

test('Story 30 handles missing entries', async (t) => {
  t.mock.method(DirectoryEntry, 'findByIdAndUpdate', async () => null);
  const res = response();
  await updateDirectoryEntry({ params: { id }, body: { officeLocation: 'B202' } }, res);
  assert.equal(res.code, 404);
});

test('Story 30 handles database failures', async (t) => {
  t.mock.method(DirectoryEntry, 'findByIdAndUpdate', async () => { throw new Error('offline'); });
  t.mock.method(console, 'error', () => {});
  const res = response();
  await updateDirectoryEntry({ params: { id }, body: { officeLocation: 'B202' } }, res);
  assert.equal(res.code, 500);
});
test('Story 30 rejects missing or non-text offices without database writes', async (t) => {
  let calls = 0;
  t.mock.method(DirectoryEntry, 'findByIdAndUpdate', async () => {
    calls++;
  });

  for (const body of [undefined, {}, { officeLocation: null },
    { officeLocation: 123 }, { officeLocation: '' }]) {
    const res = response();

    await updateDirectoryEntry({ params: { id }, body }, res);

    assert.equal(res.code, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, EMPTY_OFFICE_MESSAGE);
  }

  assert.equal(calls, 0);
});

test('Story 30 updates only the selected office and ignores other submitted fields', async (t) => {
  const update = t.mock.method(
    DirectoryEntry,
    'findByIdAndUpdate',
    async () => ({
      _id: id,
      name: 'Michelle Johnson',
      title: 'Librarian',
      officeLocation: 'B202',
    }),
  );

  const res = response();

  await updateDirectoryEntry({
    params: { id },
    body: {
      officeLocation: 'B202',
      name: 'Changed name',
      title: 'Changed title',
      _id: '507f1f77bcf86cd799439012',
    },
  }, res);

  assert.equal(update.mock.callCount(), 1);
  assert.deepEqual(update.mock.calls[0].arguments, [
    id,
    { $set: { officeLocation: 'B202' } },
    { new: true, runValidators: true },
  ]);
  assert.equal(res.body.success, true);
  assert.equal(res.body.entry.name, 'Michelle Johnson');
  assert.equal(res.body.entry.department, 'Librarian');
});

test('Story 30 returns an empty department when no title is stored', async (t) => {
  t.mock.method(DirectoryEntry, 'findByIdAndUpdate', async () => ({
    _id: id,
    name: 'Michelle Johnson',
    officeLocation: 'B202',
  }));

  const res = response();

  await updateDirectoryEntry({
    params: { id },
    body: { officeLocation: 'B202' },
  }, res);

  assert.equal(res.code, 200);
  assert.deepEqual(res.body, {
    success: true,
    entry: {
      id,
      name: 'Michelle Johnson',
      office: 'B202',
      department: '',
    },
  });
});