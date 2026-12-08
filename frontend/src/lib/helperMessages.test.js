import test from 'node:test';
import assert from 'node:assert/strict';
import { CLOSED_MESSAGE, isClosedRequest, sendHelperMessage } from './helperMessages.js';

const REQUEST_ID = '507f1f77bcf86cd799439011';
const HELPER_ID = '507f191e810c19729de860ea';

test('Story 21 sends a message using the assigned helper ID', async (t) => {
  let sentBody;

  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.match(url, new RegExp(`/api/help-requests/${REQUEST_ID}/messages$`));
    assert.equal(options.method, 'POST');

    sentBody = JSON.parse(options.body);

    return {
      ok: true,
      json: async () => ({
        success: true,
        sentMessage: {
          id: 'message-1',
          text: 'Where should we meet?',
          senderRole: 'helper'
        }
      })
    };
  });

  const result = await sendHelperMessage(
    REQUEST_ID,
    HELPER_ID,
    'Where should we meet?'
  );

  assert.equal(result.ok, true);
  assert.equal(sentBody.senderRole, 'helper');
  assert.equal(sentBody.senderId, HELPER_ID);
  assert.equal(sentBody.text, 'Where should we meet?');
});

test('Story 21 removes extra spaces before sending', async (t) => {
  let sentBody;

  t.mock.method(globalThis, 'fetch', async (url, options) => {
    sentBody = JSON.parse(options.body);

    return {
      ok: true,
      json: async () => ({
        success: true,
        sentMessage: {
          id: 'message-2',
          text: 'Hello'
        }
      })
    };
  });

  const result = await sendHelperMessage(
    REQUEST_ID,
    HELPER_ID,
    '  Hello  '
  );

  assert.equal(result.ok, true);
  assert.equal(sentBody.text, 'Hello');
});

test('Story 21 refuses an empty message', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('Fetch should not be called');
  });

  const result = await sendHelperMessage(
    REQUEST_ID,
    HELPER_ID,
    '   '
  );

  assert.equal(result.ok, false);
  assert.match(result.error, /enter a message/i);
  assert.equal(fetchMock.mock.callCount(), 0);
});

test('Story 21 refuses messages longer than 300 characters', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('Fetch should not be called');
  });

  const result = await sendHelperMessage(
    REQUEST_ID,
    HELPER_ID,
    'A'.repeat(301)
  );

  assert.equal(result.ok, false);
  assert.match(result.error, /300 characters/i);
  assert.equal(fetchMock.mock.callCount(), 0);
});

test('Story 21 requires a request ID and helper ID', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('Fetch should not be called');
  });

  const missingRequest = await sendHelperMessage(
    '',
    HELPER_ID,
    'Hello'
  );

  const missingHelper = await sendHelperMessage(
    REQUEST_ID,
    '',
    'Hello'
  );

  assert.equal(missingRequest.ok, false);
  assert.equal(missingHelper.ok, false);
  assert.equal(fetchMock.mock.callCount(), 0);
});

test('Story 21 displays backend errors instead of reporting success', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({
    ok: false,
    json: async () => ({
      success: false,
      message: 'Only the assigned helper can reply to this request.'
    })
  }));

  const result = await sendHelperMessage(
    REQUEST_ID,
    HELPER_ID,
    'Hello'
  );

  assert.equal(result.ok, false);
  assert.match(result.error, /assigned helper/i);
});

test('Story 21 handles a failed connection', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('Network unavailable');
  });

  const result = await sendHelperMessage(
    REQUEST_ID,
    HELPER_ID,
    'Hello'
  );

  assert.equal(result.ok, false);
  assert.match(result.error, /cannot connect/i);
});

test('Story 21 treats a completed or cancelled request as closed', () => {
  assert.equal(isClosedRequest('Completed'), true);
  assert.equal(isClosedRequest('Cancelled'), true);

  for (const status of ['Pending', 'Accepted', 'On the Way', 'Arrived', undefined]) {
    assert.equal(isClosedRequest(status), false, String(status));
  }
});

test('Story 21 reports a request that was closed after the page last checked it', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({
    ok: false,
    status: 409,
    json: async () => ({ success: false, message: CLOSED_MESSAGE })
  }));

  const result = await sendHelperMessage(REQUEST_ID, HELPER_ID, 'Are you still there?');

  assert.deepEqual(result, { ok: false, error: CLOSED_MESSAGE, closed: true });
});

test('Story 21 shows other refusals without marking the request closed', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({
    ok: false,
    status: 403,
    json: async () => ({ success: false, message: 'Only the assigned helper can reply to this request.' })
  }));

  const result = await sendHelperMessage(REQUEST_ID, HELPER_ID, 'Hello');

  assert.deepEqual(result, { ok: false, error: 'Only the assigned helper can reply to this request.' });
});
