import assert from 'node:assert/strict';
import test from 'node:test';
import {
  EVENTS_NOT_CONNECTED_MESSAGE,
  NAME_REQUIRED_MESSAGE,
  NO_MATCH_MESSAGE,
  UNREACHABLE_MESSAGE,
  directionsForEventRoom,
  loadEvents,
  searchEvents,
} from './events.js';
import { placeIdForLocation } from './routes.js';

const events = [
  { id: 'orientation', name: 'New Student Orientation', room: 'A3-74' },
  { id: 'open-house', name: 'Campus Open House', room: 'Bookstore (B2-02)' },
];

test('searching an event name shows that event and its room', () => {
  const result = searchEvents('New Student Orientation', events);

  assert.equal(result.ok, true);
  assert.equal(result.results.length, 1);
  assert.equal(result.results[0].name, 'New Student Orientation');
  assert.equal(result.results[0].room, 'A3-74');
});

test('the search matches the event name in any letter case', () => {
  const result = searchEvents('campus open house', events);

  assert.equal(result.ok, true);
  assert.equal(result.results.length, 1);
  assert.equal(result.results[0].name, 'Campus Open House');
  assert.equal(result.results[0].room, 'Bookstore (B2-02)');
});

test('a partial event name still shows the room', () => {
  const result = searchEvents('orientation', events);

  assert.equal(result.ok, true);
  assert.equal(result.results[0].room, 'A3-74');
});

test('an unknown event name has no events', () => {
  const result = searchEvents('Not A Real Event', events);

  assert.equal(result.ok, false);
  assert.equal(result.error, NO_MATCH_MESSAGE);
  assert.deepEqual(result.results, []);
});

test('a blank search asks for an event name', () => {
  const result = searchEvents('   ', events);

  assert.equal(result.ok, false);
  assert.equal(result.error, NAME_REQUIRED_MESSAGE);
});

test('no events are made up when none are loaded', () => {
  assert.deepEqual(searchEvents('orientation'), { ok: false, error: NO_MATCH_MESSAGE, results: [] });
});

const reply = (status, body) => async () => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

test('the events come from the backend events route', async () => {
  let url;
  const result = await loadEvents(async (requested) => {
    url = requested;
    return { ok: true, status: 200, json: async () => ({ events: [{ _id: 'e1', name: 'Open House', room: 'B2-02' }] }) };
  });

  assert.match(url, /\/api\/events$/);
  assert.deepEqual(result, { ok: true, events: [{ id: 'e1', name: 'Open House', room: 'B2-02' }] });
});

test('an event without a name or a room is not listed', async () => {
  const result = await loadEvents(
    reply(200, { events: [{ id: 'a', name: 'Open House' }, { id: 'b', room: 'B2-02' }, { id: 'c', name: 'Talk', room: 'A1-01' }] }),
  );

  assert.deepEqual(result.events.map((event) => event.id), ['c']);
});

test('a server without the events route says events are not available yet', async () => {
  assert.deepEqual(await loadEvents(reply(404, {})), { ok: false, error: EVENTS_NOT_CONNECTED_MESSAGE });
});

test('the server message is shown when the events cannot be loaded', async () => {
  assert.deepEqual(await loadEvents(reply(500, { message: 'Unable to load events' })), {
    ok: false,
    error: 'Unable to load events',
  });
});

test('a failed connection says the server could not be reached', async () => {
  const result = await loadEvents(async () => {
    throw new Error('offline');
  });

  assert.deepEqual(result, { ok: false, error: UNREACHABLE_MESSAGE });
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
