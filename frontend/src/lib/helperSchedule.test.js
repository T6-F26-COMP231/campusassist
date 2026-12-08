import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LOAD_FAILED_MESSAGE,
  NO_HELPER_MESSAGE,
  loadHelperBookings,
  scheduleBookings,
  scheduleSummary,
} from './helperSchedule.js';

const booking = (id, date, time, extra = {}) => ({
  id,
  date,
  time,
  meetingPlace: 'B Block entrance',
  description: '',
  ...extra,
});

test('bookings are listed soonest first, by date and then by time', () => {
  const list = [
    booking('c', '2027-01-16', '08:00'),
    booking('b', '2027-01-15', '14:00'),
    booking('a', '2027-01-15', '09:30'),
  ];

  assert.deepEqual(scheduleBookings(list).map((entry) => entry.id), ['a', 'b', 'c']);
  assert.deepEqual(list.map((entry) => entry.id), ['c', 'b', 'a']);
});

test('a cancelled booking no longer appears, and the others stay', () => {
  const list = [
    booking('a', '2027-01-15', '09:30'),
    booking('b', '2027-01-15', '10:30', { status: 'Cancelled' }),
    booking('c', '2027-01-16', '08:00', { status: 'Assigned' }),
  ];

  assert.deepEqual(scheduleBookings(list).map((entry) => entry.id), ['a', 'c']);
});

test('no bookings give an empty schedule', () => {
  assert.deepEqual(scheduleBookings([]), []);
  assert.deepEqual(scheduleBookings(), []);
});

test('the summary counts the bookings, and says nothing when there are none', () => {
  assert.equal(scheduleSummary(0), '');
  assert.equal(scheduleSummary(1), '1 booking is assigned to you, soonest first');
  assert.equal(scheduleSummary(2), '2 bookings are assigned to you, soonest first');
});

test('Story 41 loads the helper bookings from the backend', async () => {
  const originalFetch = globalThis.fetch;
  const helperId = '507f1f77bcf86cd799439011';
  const bookings = [booking('a', '2027-01-15', '09:30', { description: 'First class' })];

  try {
    globalThis.fetch = async (url) => {
      assert.equal(url, `http://localhost:5000/api/bookings?helperId=${helperId}`);
      return {
        ok: true,
        json: async () => ({ success: true, bookings }),
      };
    };

    assert.deepEqual(await loadHelperBookings(helperId), { ok: true, bookings });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Story 41 does not call the server when no helper is selected', async () => {
  let called = false;
  globalThis.fetch = async () => {
    called = true;
    return { ok: true, json: async () => ({ success: true, bookings: [] }) };
  };

  assert.deepEqual(await loadHelperBookings(), { ok: false, error: NO_HELPER_MESSAGE });
  assert.equal(called, false);
});

test('Story 41 shows the server message when the schedule cannot be loaded', async () => {
  const originalFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () => ({
      ok: false,
      json: async () => ({ success: false, message: LOAD_FAILED_MESSAGE }),
    });

    assert.deepEqual(await loadHelperBookings('507f1f77bcf86cd799439011'), {
      ok: false,
      error: LOAD_FAILED_MESSAGE,
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
