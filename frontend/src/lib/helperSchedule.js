// Story 41: the bookings assigned to a helper.
// A booking is { id, date, time, meetingPlace, description, status }.
// date is 'YYYY-MM-DD' and time is 'HH:MM'.
export const NO_HELPER_MESSAGE = 'No helper account is selected.';
export const LOAD_FAILED_MESSAGE = 'Unable to load your bookings.';
export const NO_BOOKINGS_MESSAGE = 'No bookings are assigned to you yet.';

const API_BASE = (
  import.meta.env?.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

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

// Story 41 (#293): Load the bookings assigned to this helper.
export async function loadHelperBookings(helperId) {
  if (!helperId) {
    return { ok: false, error: NO_HELPER_MESSAGE };
  }

  try {
    const params = new URLSearchParams({ helperId });
    const response = await fetch(`${API_BASE}/api/bookings?${params.toString()}`);
    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.success || !Array.isArray(data.bookings)) {
      return { ok: false, error: data.message || LOAD_FAILED_MESSAGE };
    }

    return { ok: true, bookings: data.bookings };
  } catch {
    return { ok: false, error: 'Could not reach the server. Please try again.' };
  }
}
