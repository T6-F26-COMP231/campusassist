// Story 39: the form a Campus User fills in to book a helper for later.
export const PLACE_REQUIRED_MESSAGE = 'Enter a meeting place.';
export const DATE_REQUIRED_MESSAGE = 'Choose a date.';
export const TIME_REQUIRED_MESSAGE = 'Choose a time.';
export const BOOKING_NOT_CONNECTED_MESSAGE =
  'The booking was not saved. Saving bookings is not available yet.';

const clean = (value) => (typeof value === 'string' ? value.trim() : '');

// Returns the booking to save, or a message for each field that needs fixing.
// date is 'YYYY-MM-DD' and time is 'HH:MM', as the browser's date and time fields give them.
export function buildBooking({ meetingPlace, date, time, description } = {}) {
  const booking = {
    meetingPlace: clean(meetingPlace),
    date: clean(date),
    time: clean(time),
    description: clean(description),
  };
  const errors = {};

  if (!booking.meetingPlace) errors.meetingPlace = PLACE_REQUIRED_MESSAGE;
  if (!booking.date) errors.date = DATE_REQUIRED_MESSAGE;
  if (!booking.time) errors.time = TIME_REQUIRED_MESSAGE;

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, booking };
}

// Stands in until the form is connected to the backend (#273). It never reports success.
export async function saveBooking() {
  return { ok: false, error: BOOKING_NOT_CONNECTED_MESSAGE };
}
