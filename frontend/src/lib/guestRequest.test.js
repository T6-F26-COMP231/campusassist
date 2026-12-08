import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LOCATION_REQUIRED_MESSAGE,
  SEND_FAILED_MESSAGE,
  buildGuestRequest,
  sendGuestRequest,
} from './guestRequest.js';

test('a request with a location is ready to send, with the text trimmed', () => {
  assert.deepEqual(buildGuestRequest({ location: '  A Block, A1 ', description: ' lost ', type: 'mobility' }), {
    ok: true,
    request: { currentLocation: 'A Block, A1', description: 'lost', assistanceType: 'Mobility Assistance' },
  });
});

test('standard guiding is the default, and the details are optional', () => {
  assert.deepEqual(buildGuestRequest({ location: 'B101' }), {
    ok: true,
    request: { currentLocation: 'B101', description: '', assistanceType: 'Standard Guiding' },
  });
});

test('a request without a location is not sent', () => {
  assert.deepEqual(buildGuestRequest({ location: '   ' }), { ok: false, error: LOCATION_REQUIRED_MESSAGE });
  assert.deepEqual(buildGuestRequest(), { ok: false, error: LOCATION_REQUIRED_MESSAGE });
});


test('a saved request gives back its id from the help request route', async (t) => {
  let call;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    call = {
      url,
      method: options.method,
      body: JSON.parse(options.body)
    };
    return {
      ok: true,
      json: async () => ({
        success: true,
        request: { _id: 'r1' }
      })
    };
  });

  assert.deepEqual(
    await sendGuestRequest({ currentLocation: 'B Block entrance' }),
    { ok: true, requestId: 'r1' }
  );

  assert.match(call.url, /\/api\/help-requests$/);
  assert.equal(call.method, 'POST');
  assert.equal(call.body.currentLocation, 'B Block entrance');
  assert.equal(call.body.userId, undefined);
});

});

test('the server message is shown when the request is refused', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, json: async () => ({ success: false, message: 'Bad location' }) }));
  assert.deepEqual(await sendGuestRequest({ currentLocation: 'B101' }), { ok: false, error: 'Bad location' });
});

test('a failed connection shows the failure message', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('offline');
  });
  assert.deepEqual(await sendGuestRequest({ currentLocation: 'B101' }), { ok: false, error: SEND_FAILED_MESSAGE });
});
