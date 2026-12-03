import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALREADY_CANCELLED_MESSAGE,
  ALREADY_HAPPENED_MESSAGE,
  CANCELLED_MESSAGE,
  CANCELLED_STATUS,
  canCancel,
  cancelBooking,
  currentCampusDateTime,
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

test('Story 43 hides cancel when the booking has already happened', () => {
  const now = new Date('2026-12-02T15:00:00Z');
  const campus = currentCampusDateTime(now);
  const past = { ...booking, date: '2020-01-01', time: '09:30' };
  const earlierToday = { ...booking, date: campus.date, time: '00:00' };
  const laterToday = { ...booking, date: campus.date, time: '23:30' };

  assert.equal(canCancel(past, now), false);
  assert.equal(canCancel(earlierToday, now), false);
  assert.equal(canCancel(laterToday, now), true);

  const result = cancelBooking(past, now);

  assert.deepEqual(result, { ok: false, error: ALREADY_HAPPENED_MESSAGE });
  assert.equal(past.status, undefined);
});

test('Story 43 leaves a cancelled booking unchanged', () => {
  const cancelled = { ...booking, status: CANCELLED_STATUS };
  const result = cancelBooking(cancelled);

  assert.deepEqual(result, { ok: false, error: ALREADY_CANCELLED_MESSAGE });
  assert.equal(cancelled.status, CANCELLED_STATUS);
});
