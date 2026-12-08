import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALREADY_CANCELLED_MESSAGE,
  CANCELLED_MESSAGE,
  CANCELLED_STATUS,
  NO_BOOKINGS_MESSAGE,
  canCancel,
  cancelBooking,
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
  const list = [
    entry('c', '2027-01-16', '08:00'),
    entry('x', '2027-01-14', '08:00', { status: CANCELLED_STATUS }),
    entry('b', '2027-01-15', '14:00'),
    entry('a', '2027-01-15', '09:30'),
  ];

  assert.deepEqual(orderedBookings(list).map((item) => item.id), ['a', 'b', 'c', 'x']);
  assert.deepEqual(list.map((item) => item.id), ['c', 'x', 'b', 'a']);
});

test('Story 42 gives an empty list for no bookings', () => {
  assert.deepEqual(orderedBookings([]), []);
  assert.deepEqual(orderedBookings(), []);
});

test('Story 42 counts only the upcoming bookings in the summary', () => {
  assert.equal(upcomingSummary([]), '');
  assert.equal(upcomingSummary([entry('x', '2027-01-14', '08:00', { status: CANCELLED_STATUS })]), '');
  assert.equal(upcomingSummary([entry('a', '2027-01-15', '09:30')]), '1 upcoming booking, soonest first');
  assert.equal(
    upcomingSummary([entry('a', '2027-01-15', '09:30'), entry('b', '2027-01-16', '09:30'), entry('x', '2027-01-14', '08:00', { status: CANCELLED_STATUS })]),
    '2 upcoming bookings, soonest first',
  );
});

test('Story 42 says when there are no bookings', () => {
  assert.equal(NO_BOOKINGS_MESSAGE, 'You have no bookings here yet.');
});
