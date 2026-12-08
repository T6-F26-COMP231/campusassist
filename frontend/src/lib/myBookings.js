// Story 43: the Campus User cancels a booking from My Bookings.
// The saved record is not changed here. The screen shows the cancelled booking.
export const CANCELLED_STATUS = 'Cancelled';
export const CANCELLED_MESSAGE = 'This booking is cancelled.';
export const ALREADY_CANCELLED_MESSAGE = 'This booking is already cancelled.';

export const NO_BOOKINGS_MESSAGE = 'You have no bookings here yet.';

const soonest = (a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);

// Story 42: the bookings still to come, soonest first, then the cancelled ones, soonest first.
// The list that was passed in is not changed.
export function orderedBookings(bookings = []) {
  const valid = bookings.filter(Boolean);
  return [
    ...valid.filter((booking) => booking.status !== CANCELLED_STATUS).sort(soonest),
    ...valid.filter((booking) => booking.status === CANCELLED_STATUS).sort(soonest),
  ];
}

// "2 upcoming bookings, soonest first". Cancelled bookings are not counted.
export function upcomingSummary(bookings = []) {
  const count = bookings.filter((booking) => booking && booking.status !== CANCELLED_STATUS).length;
  if (count === 0) return '';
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
