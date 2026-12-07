import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALREADY_CANCELLED_MESSAGE,
  CANCELLED_MESSAGE,
  CANCELLED_STATUS,
  cancelHelpRequest,
} from './cancelRequest.js';

const request = {
  _id: 'abc123',
  assistanceType: 'Standard Guiding',
  currentLocation: 'B Block entrance',
  description: 'Walk to class',
  status: 'Pending',
};

test('Story 9 cancels an open help request through the backend', async () => {
  const originalFetch = globalThis.fetch;
  const cancelledRequest = { ...request, status: CANCELLED_STATUS };
  let requestUrl;
  let requestOptions;

  try {
    globalThis.fetch = async (url, options) => {
      requestUrl = url;
      requestOptions = options;
      return {
        ok: true,
        json: async () => ({
          success: true,
          message: CANCELLED_MESSAGE,
          request: cancelledRequest,
        }),
      };
    };

    const result = await cancelHelpRequest(request);

    assert.equal(result.ok, true);
    assert.equal(result.message, CANCELLED_MESSAGE);
    assert.equal(result.request.status, CANCELLED_STATUS);
    assert.equal(request.status, 'Pending');
    assert.equal(result.request.currentLocation, 'B Block entrance');
    assert.equal(
      requestUrl,
      'http://localhost:5000/api/help-requests/abc123/cancel',
    );
    assert.equal(requestOptions.method, 'PATCH');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Story 9 cancels a request after a helper has accepted it', async () => {
  const originalFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () => ({
      ok: true,
      json: async () => ({
        success: true,
        request: {
          ...request,
          status: CANCELLED_STATUS,
          helperId: 'helper-1',
        },
      }),
    });

    const result = await cancelHelpRequest({
      ...request,
      status: 'Accepted',
      helperId: 'helper-1',
    });

    assert.equal(result.ok, true);
    assert.equal(result.request.status, CANCELLED_STATUS);
    assert.equal(result.request.helperId, 'helper-1');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Story 9 does not cancel a request that is already cancelled', async () => {
  const cancelled = { ...request, status: CANCELLED_STATUS };
  const result = await cancelHelpRequest(cancelled);

  assert.deepEqual(result, { ok: false, error: ALREADY_CANCELLED_MESSAGE });
  assert.equal(cancelled.status, CANCELLED_STATUS);
});

test('Story 9 does not cancel a completed request', async () => {
  assert.deepEqual(await cancelHelpRequest({ ...request, status: 'Completed' }), {
    ok: false,
    error: 'A completed request cannot be cancelled.',
  });
});

test('Story 9 requires an ID for the request', async () => {
  assert.deepEqual(await cancelHelpRequest({ status: 'Pending' }), {
    ok: false,
    error: 'No request ID available.',
  });
});

test('Story 9 does not invent a request to cancel', async () => {
  assert.deepEqual(await cancelHelpRequest(null), {
    ok: false,
    error: 'No request selected.',
  });
});

test('Story 9 returns backend cancellation errors', async () => {
  const originalFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () => ({
      ok: false,
      json: async () => ({
        success: false,
        message: 'A completed request cannot be cancelled.',
      }),
    });

    assert.deepEqual(await cancelHelpRequest(request), {
      ok: false,
      error: 'A completed request cannot be cancelled.',
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Story 9 reports when the backend cannot be reached', async () => {
  const originalFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () => {
      throw new Error('Network unavailable');
    };

    assert.deepEqual(await cancelHelpRequest(request), {
      ok: false,
      error: 'Could not connect to the server. Please try again.',
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
