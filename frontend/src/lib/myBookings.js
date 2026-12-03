// Story 43: the Campus User cancels a booking from My Bookings.
// The saved record is not changed here. The screen shows the cancelled booking.
export const CANCELLED_STATUS = 'Cancelled';
export const CANCELLED_MESSAGE = 'This booking is cancelled.';
export const ALREADY_CANCELLED_MESSAGE = 'This booking is already cancelled.';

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
