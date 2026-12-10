import assert from 'node:assert/strict';
import test from 'node:test';
import {
  EMAIL_INVALID_MESSAGE,
  EMAIL_REQUIRED_MESSAGE,
  NAME_REQUIRED_MESSAGE,
  buildHelperAccount,
  saveHelperAccount,
} from './helperAccounts.js';

test('a name and an email make an account, without extra spaces or capitals in the email', () => {
  assert.deepEqual(
    buildHelperAccount({ name: '  Sam Lee ', email: ' Sam.Lee@Example.com ' }),
    {
      ok: true,
      account: {
        name: 'Sam Lee',
        email: 'sam.lee@example.com'
      }
    }
  );
});

test('an empty name and an empty email each get their own message', () => {
  for (const input of [
    { name: '', email: '' },
    { name: '   ', email: '  ' },
    {}
  ]) {
    assert.deepEqual(buildHelperAccount(input), {
      ok: false,
      errors: {
        name: NAME_REQUIRED_MESSAGE,
        email: EMAIL_REQUIRED_MESSAGE
      }
    });
  }
});

test('an email that is not an address is refused', () => {
  for (const email of [
    'sam',
    'sam@',
    '@example.com',
    'sam@example',
    'sam lee@example.com'
  ]) {
    assert.deepEqual(
      buildHelperAccount({ name: 'Sam Lee', email }),
      {
        ok: false,
        errors: { email: EMAIL_INVALID_MESSAGE }
      },
      email
    );
  }
});

test('Story 28 saves a helper through the backend', async () => {
  const originalFetch = globalThis.fetch;
  let requestUrl;
  let requestOptions;

  try {
    globalThis.fetch = async (url, options) => {
      requestUrl = url;
      requestOptions = options;

      return {
        ok: true,
        async json() {
          return {
            success: true,
            helper: {
              _id: 'helper123',
              name: 'Sam Lee',
              email: 'sam@example.com',
              role: 'helper'
            }
          };
        }
      };
    };

    const result = await saveHelperAccount({
      name: 'Sam Lee',
      email: 'sam@example.com'
    });

    assert.ok(requestUrl.endsWith('/api/helpers'));
    assert.equal(requestOptions.method, 'POST');
    assert.equal(
      requestOptions.headers['Content-Type'],
      'application/json'
    );

    assert.deepEqual(JSON.parse(requestOptions.body), {
      name: 'Sam Lee',
      email: 'sam@example.com'
    });

    assert.equal(result.ok, true);
    assert.equal(result.account.name, 'Sam Lee');
    assert.equal(result.account.role, 'helper');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Story 28 refuses duplicate helper emails', async () => {
  const originalFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () => ({
      ok: false,
      status: 409,
      async json() {
        return {
          success: false,
          message: 'An account with this email already exists.'
        };
      }
    });

    const result = await saveHelperAccount({
      name: 'Sam Lee',
      email: 'sam@example.com'
    });

    assert.deepEqual(result, {
      ok: false,
      error: 'An account with this email already exists.'
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Story 28 does not report success when the backend fails', async () => {
  const originalFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () => ({
      ok: false,
      status: 500,
      async json() {
        return {
          success: false,
          message: 'Unable to create helper account.'
        };
      }
    });

    const result = await saveHelperAccount({
      name: 'Sam Lee',
      email: 'sam@example.com'
    });

    assert.equal(result.ok, false);
    assert.equal(result.error, 'Unable to create helper account.');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Story 28 handles backend connection errors', async () => {
  const originalFetch = globalThis.fetch;

  try {
    globalThis.fetch = async () => {
      throw new Error('Network unavailable');
    };

    const result = await saveHelperAccount({
      name: 'Sam Lee',
      email: 'sam@example.com'
    });

    assert.deepEqual(result, {
      ok: false,
      error: 'Unable to connect to the backend. Please try again.'
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
