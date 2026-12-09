import assert from 'node:assert/strict';
import test from 'node:test';
import { directionsForEventRoom, searchEvents } from './events.js';
import { placeIdForLocation } from './routes.js';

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

test('choosing an event room starts directions to that room', () => {
  const orientation = directionsForEventRoom('A3-74');
  const openHouse = directionsForEventRoom('Bookstore (B2-02)');

  assert.equal(orientation.ok, true);
  assert.equal(orientation.placeId, placeIdForLocation('A3-74'));
  assert.equal(openHouse.ok, true);
  assert.equal(openHouse.placeId, placeIdForLocation('Bookstore (B2-02)'));
});

test('a room that is not on the map does not start directions', () => {
  const result = directionsForEventRoom('Room 999');

  assert.equal(result.ok, false);
  assert.equal(result.error, 'That room is not on the map, so directions cannot start.');
});

test('an event with no room does not start directions', () => {
  const result = directionsForEventRoom('   ');

  assert.equal(result.ok, false);
  assert.equal(result.error, 'This event has no room, so directions cannot start.');
});
