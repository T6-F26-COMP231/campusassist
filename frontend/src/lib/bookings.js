// Story 39: the form a Campus User fills in to book a helper for later.
export const PLACE_REQUIRED_MESSAGE = 'Enter a meeting place.';
export const DATE_REQUIRED_MESSAGE = 'Choose a date.';
export const TIME_REQUIRED_MESSAGE = 'Choose a time.';
export const BOOKING_NOT_CONNECTED_MESSAGE =
  'The booking was not saved. Saving bookings is not available yet.';

const clean = (value) => (typeof value === 'string' ? value.trim() : '');

export const NOT_ASSIGNED_TEXT = 'Not assigned yet';

// Story 40: the name of the helper assigned to a saved booking, or '' when there is none.
// The saved booking carries the helper as { name }.
export const assignedHelperName = (booking) => clean(booking?.helper?.name);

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

const API_BASE = (
  import.meta.env?.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

// Story 39 (#273): Save a future booking through the backend.
export async function saveBooking(booking) {
  try {
    const response = await fetch(`${API_BASE}/api/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(booking)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.success) {
      return {
        ok: false,
        error: data.message || 'Unable to save helper booking.'
      };
    }

    return {
      ok: true,
      booking: data.booking
    };
  } catch {
    return {
      ok: false,
      error: 'Could not connect to the server. Please try again.'
    };
  }
}
