import assert from 'node:assert/strict';
import test from 'node:test';
import {
  assignedHelperName,
  DATE_REQUIRED_MESSAGE,
  PLACE_REQUIRED_MESSAGE,
  TIME_REQUIRED_MESSAGE,
  buildBooking,
  saveBooking,
} from './bookings.js';

test('a booking keeps the meeting place, date and time, without extra spaces', () => {
  assert.deepEqual(
    buildBooking({ meetingPlace: '  B Block entrance ', date: '2027-01-15', time: '09:30' }),
    {
      ok: true,
      booking: {
        meetingPlace: 'B Block entrance',
        date: '2027-01-15',
        time: '09:30',
        description: '',
      },
    }
  );
});

test('each missing required field gets its own message', () => {
  for (const input of [{}, { meetingPlace: '   ', date: '', time: '' }]) {
    assert.deepEqual(buildBooking(input), {
      ok: false,
      errors: {
        meetingPlace: PLACE_REQUIRED_MESSAGE,
        date: DATE_REQUIRED_MESSAGE,
        time: TIME_REQUIRED_MESSAGE,
      },
    });
  }
});

test('saving posts a booking and returns the saved booking', async () => {
  const originalFetch = globalThis.fetch;
  const booking = {
    meetingPlace: 'B Block entrance',
    date: '2027-01-15',
    time: '09:30',
    description: '',
  };
  let requestUrl;
  let requestOptions;

  try {
    globalThis.fetch = async (url, options) => {
      requestUrl = url;
      requestOptions = options;
      return {
        ok: true,
        json: async () => ({ success: true, booking: { _id: 'booking123', ...booking } }),
      };
    };

    assert.deepEqual(await saveBooking(booking), {
      ok: true,
      booking: { _id: 'booking123', ...booking },
    });
    assert.equal(requestUrl, 'http://localhost:5000/api/bookings');
    assert.equal(requestOptions.method, 'POST');
    assert.equal(requestOptions.headers['Content-Type'], 'application/json');
    assert.deepEqual(JSON.parse(requestOptions.body), booking);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('saving returns backend errors', async () => {
  const originalFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () => ({
      ok: false,
      json: async () => ({ success: false, message: 'Choose a future date and time.' }),
    });

    assert.deepEqual(await saveBooking({}), {
      ok: false,
      error: 'Choose a future date and time.',
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('saving returns a connection error when the request fails', async () => {
  const originalFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () => {
      throw new Error('Network unavailable');
    };

    assert.deepEqual(await saveBooking({}), {
      ok: false,
      error: 'Could not connect to the server. Please try again.',
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('a saved booking shows the name of its assigned helper', () => {
  assert.equal(assignedHelperName({ helper: { name: '  Sam Lee ' } }), 'Sam Lee');
});

test('a booking with no helper has no assigned helper name', () => {
  for (const booking of [undefined, null, {}, { helper: null }, { helper: {} }, { helper: { name: '  ' } }]) {
    assert.equal(assignedHelperName(booking), '', String(booking));
  }
});
