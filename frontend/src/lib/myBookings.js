// Story 43: the Campus User cancels a booking from My Bookings.
// The saved record is not changed here. The screen shows the cancelled booking.
export const CANCELLED_STATUS = 'Cancelled';
export const CANCELLED_MESSAGE = 'This booking is cancelled.';
export const ALREADY_CANCELLED_MESSAGE = 'This booking is already cancelled.';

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

export const canCancel = (booking) =>
  Boolean(booking) && booking.status !== CANCELLED_STATUS;

export function cancelBooking(booking) {
  if (!canCancel(booking)) {
    return { ok: false, error: ALREADY_CANCELLED_MESSAGE };
  }

  return {
    ok: true,
    message: CANCELLED_MESSAGE,
    booking: { ...booking, status: CANCELLED_STATUS },
  };
}
