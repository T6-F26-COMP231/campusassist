import assert from 'node:assert/strict';
import test from 'node:test';
import {
  EMAIL_INVALID_MESSAGE,
  EMAIL_REQUIRED_MESSAGE,
  NAME_REQUIRED_MESSAGE,
  NOT_CONNECTED_MESSAGE,
  buildHelperAccount,
  saveHelperAccount,
} from './helperAccounts.js';

test('a name and an email make an account, without extra spaces or capitals in the email', () => {
  assert.deepEqual(
    buildHelperAccount({ name: '  Sam Lee ', email: ' Sam.Lee@Example.com ' }),
    { ok: true, account: { name: 'Sam Lee', email: 'sam.lee@example.com' } }
  );
});

test('an empty name and an empty email each get their own message', () => {
  for (const input of [{ name: '', email: '' }, { name: '   ', email: '  ' }, {}]) {
    assert.deepEqual(buildHelperAccount(input), {
      ok: false,
      errors: { name: NAME_REQUIRED_MESSAGE, email: EMAIL_REQUIRED_MESSAGE },
    });
  }
});

test('an email that is not an address is refused', () => {
  for (const email of ['sam', 'sam@', '@example.com', 'sam@example', 'sam lee@example.com']) {
    assert.deepEqual(buildHelperAccount({ name: 'Sam Lee', email }), {
      ok: false,
      errors: { email: EMAIL_INVALID_MESSAGE },
    }, email);
  }
});

test('saving does not report success before the backend is connected', async () => {
  assert.deepEqual(await saveHelperAccount({ name: 'Sam Lee', email: 'sam@example.com' }), {
    ok: false,
    error: NOT_CONNECTED_MESSAGE,
  });
});
