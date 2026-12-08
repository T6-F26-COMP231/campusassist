import assert from 'node:assert/strict';
import test from 'node:test';
import { searchEvents } from './events.js';

test('searching an event name shows that event and its room', () => {
  const result = searchEvents('New Student Orientation');

  assert.equal(result.ok, true);
  assert.equal(result.results.length, 1);
  assert.equal(result.results[0].name, 'New Student Orientation');
  assert.equal(result.results[0].room, 'A3-74');
});

test('the search matches the event name in any letter case', () => {
  const result = searchEvents('campus open house');

  assert.equal(result.ok, true);
  assert.equal(result.results.length, 1);
  assert.equal(result.results[0].name, 'Campus Open House');
  assert.equal(result.results[0].room, 'Bookstore (B2-02)');
});

test('a partial event name still shows the room', () => {
  const result = searchEvents('orientation');

  assert.equal(result.ok, true);
  assert.equal(result.results[0].room, 'A3-74');
});

test('an unknown event name has no events', () => {
  const result = searchEvents('Not A Real Event');

  assert.equal(result.ok, false);
  assert.equal(result.error, 'No events were found.');
  assert.deepEqual(result.results, []);
});

test('a blank search asks for an event name', () => {
  const result = searchEvents('   ');

  assert.equal(result.ok, false);
  assert.equal(result.error, 'Enter an event name to search.');
});

test('a caller can search a list other than the page default', () => {
  const result = searchEvents('Workshop', [
    { id: 'workshop', name: 'Writing Workshop', room: 'A3-74' },
  ]);

  assert.equal(result.ok, true);
  assert.equal(result.results[0].room, 'A3-74');
});
