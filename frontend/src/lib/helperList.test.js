import assert from 'node:assert/strict';
import test from 'node:test';
import {
  deactivateHelperAccount,
  helperStatus,
  isActive,
  loadHelperAccounts,
  markInactive,
} from './helperList.js';

const helpers = [
  { id: 'h1', name: 'Sam Lee', email: 'sam@example.com', active: true },
  { id: 'h2', name: 'Ana Roy', email: 'ana@example.com', active: true },
];

test('a deactivated helper shows as inactive, and the others stay active', () => {
  const next = markInactive(helpers, 'h1');

  assert.deepEqual(next.map(helperStatus), ['Inactive', 'Active']);
  assert.deepEqual(next.map(isActive), [false, true]);
  assert.deepEqual(helpers.map(helperStatus), ['Active', 'Active']);
});

test('an unknown id changes nothing', () => {
  assert.deepEqual(markInactive(helpers, 'missing'), helpers);
});

test('Story 29 loads helper accounts from the backend', async () => {
  const originalFetch = globalThis.fetch;

  try {
    globalThis.fetch = async (url) => {
      assert.ok(url.endsWith('/api/helpers'));

      return {
        ok: true,
        async json() {
          return { success: true, helpers };
        }
      };
    };

    const result = await loadHelperAccounts();

    assert.deepEqual(result, { ok: true, helpers });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Story 29 deactivates a helper through the backend', async () => {
  const originalFetch = globalThis.fetch;

  try {
    globalThis.fetch = async (url, options) => {
      assert.ok(url.endsWith('/api/helpers/h1/deactivate'));
      assert.equal(options.method, 'PATCH');

      return {
        ok: true,
        async json() {
          return { success: true };
        }
      };
    };

    const result = await deactivateHelperAccount('h1');

    assert.deepEqual(result, { ok: true });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Story 29 displays the backend error when deactivation fails', async () => {
  const originalFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () => ({
      ok: false,
      status: 409,
      async json() {
        return {
          success: false,
          message: 'This helper account is already deactivated.'
        };
      }
    });

    const result = await deactivateHelperAccount('h1');

    assert.deepEqual(result, {
      ok: false,
      error: 'This helper account is already deactivated.'
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Story 29 handles server connection errors', async () => {
  const originalFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () => {
      throw new Error('Network unavailable');
    };

    const result = await deactivateHelperAccount('h1');

    assert.equal(result.ok, false);
    assert.equal(
      result.error,
      'Could not connect to the server. Please try again.'
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Story 29 does not deactivate without a helper ID', async () => {
  const result = await deactivateHelperAccount('');

  assert.deepEqual(result, {
    ok: false,
    error: 'No helper account selected.'
  });
});

test('Story 29 handles a failure to load helpers', async () => {
  const originalFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () => ({
      ok: false,
      status: 500,
      async json() {
        return {
          success: false,
          message: 'Unable to load helper accounts.'
        };
      }
    });

    const result = await loadHelperAccounts();

    assert.deepEqual(result, {
      ok: false,
      error: 'Unable to load helper accounts.'
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
