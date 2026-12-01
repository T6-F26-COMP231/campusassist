import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BOOKING_NOT_CONNECTED_MESSAGE,
  DATE_REQUIRED_MESSAGE,
  PLACE_REQUIRED_MESSAGE,
  TIME_REQUIRED_MESSAGE,
  buildBooking,
  saveBooking,
} from './bookings.js';

test('a booking keeps the meeting place, date and time, without extra spaces', () => {
  assert.deepEqual(
    buildBooking({ meetingPlace: '  B Block entrance ', date: '2027-01-15', time: '09:30' }),
    {
      ok: true,
      booking: {
        meetingPlace: 'B Block entrance',
        date: '2027-01-15',
        time: '09:30',
        description: '',
      },
    }
  );
});

test('each missing required field gets its own message', () => {
  for (const input of [{}, { meetingPlace: '   ', date: '', time: '' }]) {
    assert.deepEqual(buildBooking(input), {
      ok: false,
      errors: {
        meetingPlace: PLACE_REQUIRED_MESSAGE,
        date: DATE_REQUIRED_MESSAGE,
        time: TIME_REQUIRED_MESSAGE,
      },
    });
  }
});

test('saving does not report success before the backend is connected', async () => {
  assert.deepEqual(await saveBooking(), { ok: false, error: BOOKING_NOT_CONNECTED_MESSAGE });
});
