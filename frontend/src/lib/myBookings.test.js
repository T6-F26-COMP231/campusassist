import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALREADY_CANCELLED_MESSAGE,
  CANCELLED_MESSAGE,
  CANCELLED_STATUS,
  NO_BOOKINGS_MESSAGE,
  NO_UPCOMING_BOOKINGS_MESSAGE,
  canCancel,
  cancelBooking,
  cancelSavedBooking,
  ALREADY_HAPPENED_MESSAGE,
  isUpcomingBooking,
  orderedBookings,
  upcomingSummary,
} from './myBookings.js';

const booking = {
  id: 'booking-1',
  meetingPlace: 'B Block entrance',
  date: '2027-01-15',
  time: '09:30',
};

test('Story 43 cancels a booking and shows Cancelled', () => {
  const result = cancelBooking(booking);

  assert.deepEqual(result, {
    ok: true,
    message: CANCELLED_MESSAGE,
    booking: { ...booking, status: CANCELLED_STATUS },
  });
  assert.equal(booking.status, undefined);
  assert.equal(canCancel(result.booking), false);
});

test('Story 43 leaves a cancelled booking unchanged', () => {
  const cancelled = { ...booking, status: CANCELLED_STATUS };
  const result = cancelBooking(cancelled);

  assert.deepEqual(result, { ok: false, error: ALREADY_CANCELLED_MESSAGE });
  assert.equal(cancelled.status, CANCELLED_STATUS);
});

const entry = (id, date, time, extra = {}) => ({ id, meetingPlace: 'B Block entrance', date, time, ...extra });

test('Story 42 lists upcoming bookings soonest first, then the cancelled ones', () => {
  const now = new Date('2027-01-15T10:00:00');
  const list = [
    entry('c', '2027-01-16', '08:00'),
    entry('x', '2027-01-14', '08:00', { status: CANCELLED_STATUS }),
    entry('b', '2027-01-15', '14:00'),
    entry('a', '2027-01-15', '09:30'),
  ];

  assert.deepEqual(
    orderedBookings(list, now).map((item) => item.id),
    ['b', 'c', 'a', 'x'],
  );
  assert.deepEqual(list.map((item) => item.id), ['c', 'x', 'b', 'a']);
});

test('Story 42 identifies only future, valid, non-cancelled bookings as upcoming', () => {
  const now = new Date('2027-01-15T10:00:00');

  assert.equal(isUpcomingBooking(entry('future', '2027-01-15', '10:00'), now), true);
  assert.equal(isUpcomingBooking(entry('past', '2027-01-15', '09:59'), now), false);
  assert.equal(
    isUpcomingBooking(entry('cancelled', '2027-01-15', '12:00', { status: CANCELLED_STATUS }), now),
    false,
  );
  assert.equal(isUpcomingBooking(entry('invalid', 'bad-date', '12:00'), now), false);
  assert.equal(isUpcomingBooking({ meetingPlace: 'B Block entrance' }, now), false);
});

test('Story 42 gives an empty list for no bookings', () => {
  assert.deepEqual(orderedBookings([]), []);
  assert.deepEqual(orderedBookings(), []);
});

test('Story 42 shows a message when no bookings are upcoming', () => {
  const now = new Date('2027-01-15T10:00:00');

  assert.equal(NO_UPCOMING_BOOKINGS_MESSAGE, 'No upcoming bookings.');
  assert.equal(upcomingSummary([], now), NO_UPCOMING_BOOKINGS_MESSAGE);
  assert.equal(upcomingSummary(undefined, now), NO_UPCOMING_BOOKINGS_MESSAGE);

  const past = entry('past', '2027-01-15', '09:30');
  const cancelled = entry('cancelled', '2027-01-16', '12:00', {
    status: CANCELLED_STATUS,
  });

  for (const list of [[past], [cancelled], [past, cancelled]]) {
    assert.equal(upcomingSummary(list, now), NO_UPCOMING_BOOKINGS_MESSAGE);
  }

  const future = entry('future', '2027-01-15', '14:00');
  const later = entry('later', '2027-01-16', '09:30');

  assert.equal(
    upcomingSummary([past, cancelled, future], now),
    '1 upcoming booking, soonest first',
  );
  assert.equal(
    upcomingSummary([future, later, cancelled], now),
    '2 upcoming bookings, soonest first',
  );
});

test('Story 42 says when there are no bookings', () => {
  assert.equal(NO_BOOKINGS_MESSAGE, 'You have no bookings here yet.');
});

test('Story 42 places past bookings after upcoming bookings', () => {
  const now = new Date('2026-12-08T12:00:00');

  const list = [
    entry('past', '2026-12-01', '09:00'),
    entry('future2', '2027-01-16', '08:00'),
    entry('future1', '2027-01-15', '09:30'),
  ];

  assert.deepEqual(
    orderedBookings(list, now).map((b) => b.id),
    ['future1', 'future2', 'past']
  );
});

test('Story 43 cannot cancel a booking that already happened', () => {
  const past = entry('past-1', '2026-01-05', '09:00');
  assert.equal(canCancel(past, new Date('2026-12-13T12:00:00')), false);
  assert.deepEqual(cancelBooking(past, new Date('2026-12-13T12:00:00')), { ok: false, error: ALREADY_HAPPENED_MESSAGE });
});

test('Story 43 cancels the saved booking on the server', async () => {
  const calls = [];
  const fakeFetch = async (url, options) => {
    calls.push([url, options.method]);
    return { ok: true, json: async () => ({ success: true }) };
  };
  const saved = entry('6b1b76ae42cdb1978d51daf4', '2027-01-15', '09:30');
  const result = await cancelSavedBooking(saved, { fetchImpl: fakeFetch, now: new Date('2026-12-13T12:00:00') });

  assert.equal(result.ok, true);
  assert.equal(result.booking.status, CANCELLED_STATUS);
  assert.deepEqual(calls, [['/api/bookings/6b1b76ae42cdb1978d51daf4/cancel', 'PATCH']]);
});

test('Story 43 shows the server error and keeps the booking when the cancel fails', async () => {
  const fakeFetch = async () => ({ ok: false, json: async () => ({ success: false, message: 'This booking has already started and cannot be cancelled.' }) });
  const saved = entry('6b1b76ae42cdb1978d51daf4', '2027-01-15', '09:30');
  const result = await cancelSavedBooking(saved, { fetchImpl: fakeFetch, now: new Date('2026-12-13T12:00:00') });

  assert.deepEqual(result, { ok: false, error: 'This booking has already started and cannot be cancelled.' });
});
