import assert from 'node:assert/strict';
import test from 'node:test';
import { EMPTY_LOCATION_MESSAGE, applyEntryLocation } from './directoryEntry.js';

const entry = { id: 'office-1', name: 'Accessibility Services', location: 'A1-51' };

test('an empty location is not saved, and the entry stays as it was', () => {
  for (const location of ['', '   ', undefined, null]) {
    const result = applyEntryLocation(entry, location);

    assert.equal(result.ok, false, String(location));
    assert.equal(result.error, EMPTY_LOCATION_MESSAGE);
    assert.equal(result.entry, undefined);
    assert.equal(entry.location, 'A1-51');
  }
});

test('a location is kept trimmed, and the original entry is not changed', () => {
  const result = applyEntryLocation(entry, '  L2-14  ');

  assert.deepEqual(result, {
    ok: true,
    entry: { id: 'office-1', name: 'Accessibility Services', location: 'L2-14' },
  });
  assert.equal(entry.location, 'A1-51');
});
