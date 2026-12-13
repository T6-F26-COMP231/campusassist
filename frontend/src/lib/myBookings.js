// Story 43: the Campus User cancels a booking from My Bookings.
// cancelSavedBooking also cancels the saved record, which frees the helper (Story 41).
export const CANCELLED_STATUS = 'Cancelled';
export const CANCELLED_MESSAGE = 'This booking is cancelled.';
export const ALREADY_CANCELLED_MESSAGE = 'This booking is already cancelled.';
export const ALREADY_HAPPENED_MESSAGE = 'This booking has already happened and cannot be cancelled.';
export const CANCEL_FAILED_MESSAGE = 'The booking could not be cancelled. Please try again.';

const API_BASE = (import.meta.env?.VITE_API_URL ?? '').replace(/\/$/, '');

export const NO_BOOKINGS_MESSAGE = 'You have no bookings here yet.';
export const NO_UPCOMING_BOOKINGS_MESSAGE = 'No upcoming bookings.';

const soonest = (a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);

// Story 42 (#327): Only future, non-cancelled bookings are upcoming.
export function isUpcomingBooking(booking, now = new Date()) {
  if (!booking || booking.status === CANCELLED_STATUS) {
    return false;
  }

  if (!booking.date || !booking.time) {
    return false;
  }

  const bookingDate = new Date(`${booking.date}T${booking.time}`);

  return !Number.isNaN(bookingDate.getTime()) &&
    bookingDate >= now;
}

// List upcoming bookings first, soonest first.
// Keep past and cancelled bookings visible afterward.
export function orderedBookings(bookings = [], now = new Date()) {
  const valid = bookings.filter(Boolean);

  return [
    ...valid.filter((booking) => isUpcomingBooking(booking, now)).sort(soonest),
    ...valid.filter((booking) =>
      booking.status !== CANCELLED_STATUS && !isUpcomingBooking(booking, now)
    ).sort(soonest),
    ...valid.filter((booking) => booking.status === CANCELLED_STATUS).sort(soonest),
  ];
}

export function upcomingSummary(bookings = [], now = new Date()) {
  const count = bookings.filter((booking) => isUpcomingBooking(booking, now)).length;

if (count === 0) return NO_UPCOMING_BOOKINGS_MESSAGE;

  return `${count} upcoming ${count === 1 ? 'booking' : 'bookings'}, soonest first`;
}

// Only an upcoming booking that is not cancelled can be cancelled.
export const canCancel = (booking, now = new Date()) =>
  Boolean(booking) && booking.status !== CANCELLED_STATUS &&
  isUpcomingBooking(booking, now);

export function cancelBooking(booking, now = new Date()) {
  if (booking?.status === CANCELLED_STATUS) {
    return { ok: false, error: ALREADY_CANCELLED_MESSAGE };
  }
  if (!canCancel(booking, now)) {
    return { ok: false, error: ALREADY_HAPPENED_MESSAGE };
  }
  return {
    ok: true,
    message: CANCELLED_MESSAGE,
    booking: { ...booking, status: CANCELLED_STATUS },
  };
}

// Cancels the saved booking on the server, then shows it as Cancelled.
// Resolves to { ok: true, message, booking } or { ok: false, error }.
export async function cancelSavedBooking(booking, { fetchImpl = fetch, now = new Date() } = {}) {
  const local = cancelBooking(booking, now);
  if (!local.ok) return local;

  try {
    const response = await fetchImpl(`${API_BASE}/api/bookings/${encodeURIComponent(booking.id)}/cancel`, {
      method: 'PATCH',
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) {
      return { ok: false, error: data.message || CANCEL_FAILED_MESSAGE };
    }
    return local;
  } catch {
    return { ok: false, error: CANCEL_FAILED_MESSAGE };
  }
}
