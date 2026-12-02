// Story 41: the bookings assigned to a helper.
// A booking is { id, date, time, meetingPlace, description, status }.
// date is 'YYYY-MM-DD' and time is 'HH:MM'.
export const SCHEDULE_NOT_CONNECTED_MESSAGE =
  'Your bookings cannot be shown. Listing assigned bookings is not available yet.';
export const NO_BOOKINGS_MESSAGE = 'No bookings are assigned to you yet.';

const isCancelled = (booking) => booking?.status === 'Cancelled';

// The bookings the helper still has to meet, soonest first. A cancelled booking no longer appears.
// The list that was passed in is not changed.
export function scheduleBookings(bookings = []) {
  return bookings
    .filter((booking) => booking && !isCancelled(booking))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

// "1 booking is assigned to you, soonest first"
export function scheduleSummary(count) {
  if (count === 0) return '';
  return `${count} ${count === 1 ? 'booking is' : 'bookings are'} assigned to you, soonest first`;
}

// Stands in until there is a backend to list a helper's bookings. It never makes up bookings.
export async function loadHelperBookings() {
  return { ok: false, error: SCHEDULE_NOT_CONNECTED_MESSAGE };
}
