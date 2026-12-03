import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALREADY_CANCELLED_MESSAGE,
  CANCELLED_MESSAGE,
  CANCELLED_STATUS,
  canCancel,
  cancelBooking,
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
