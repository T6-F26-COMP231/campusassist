// Story 43: the Campus User cancels a booking from My Bookings.
// The saved record is not changed here. The screen shows the cancelled booking.
export const CANCELLED_STATUS = 'Cancelled';
export const CANCELLED_MESSAGE = 'This booking is cancelled.';
export const ALREADY_CANCELLED_MESSAGE = 'This booking is already cancelled.';
export const ALREADY_HAPPENED_MESSAGE = 'This booking already happened.';

const TIME_ZONE = 'America/Toronto';

// The same campus clock the booking form uses. A time in the current minute has already happened.
export function currentCampusDateTime(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const value = (type) => parts.find((part) => part.type === type)?.value;
  return {
    date: `${value('year')}-${value('month')}-${value('day')}`,
    time: `${value('hour')}:${value('minute')}`,
  };
}

export function alreadyHappened(booking, now = new Date()) {
  if (!booking?.date || !booking?.time) return false;
  const current = currentCampusDateTime(now);
  return booking.date < current.date
    || (booking.date === current.date && booking.time <= current.time);
}

export const canCancel = (booking, now = new Date()) =>
  Boolean(booking)
  && booking.status !== CANCELLED_STATUS
  && !alreadyHappened(booking, now);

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
