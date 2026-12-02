import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SCHEDULE_NOT_CONNECTED_MESSAGE,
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

test('no bookings are made up before the backend is connected', async () => {
  assert.deepEqual(await loadHelperBookings(), {
    ok: false,
    error: SCHEDULE_NOT_CONNECTED_MESSAGE,
  });
});
