import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCEPT_FIRST_MESSAGE,
  ALREADY_ARRIVED_MESSAGE,
  ALREADY_ON_THE_WAY_MESSAGE,
  ARRIVED_MESSAGE,
  ARRIVED_STATUS,
  ARRIVED_TOO_SOON_MESSAGE,
  CLOSED_STATUS_MESSAGE,
  ON_THE_WAY_MESSAGE,
  ON_THE_WAY_STATUS,
  updateHelperStatus,
} from './helperStatus.js';

test('Story 20 sets the status to On the Way after the request is accepted', () => {
  const result = updateHelperStatus('Accepted', ON_THE_WAY_STATUS);

  assert.equal(result.ok, true);
  assert.equal(result.message, ON_THE_WAY_MESSAGE);
  assert.equal(result.status, ON_THE_WAY_STATUS);
});

test('Story 20 sets the status to Arrived after On the Way', () => {
  const result = updateHelperStatus(ON_THE_WAY_STATUS, ARRIVED_STATUS);

  assert.equal(result.ok, true);
  assert.equal(result.message, ARRIVED_MESSAGE);
  assert.equal(result.status, ARRIVED_STATUS);
});

test('Story 20 asks for On the way before Arrived', () => {
  assert.deepEqual(updateHelperStatus('Accepted', ARRIVED_STATUS), {
    ok: false,
    error: ARRIVED_TOO_SOON_MESSAGE,
  });
});

test('Story 20 does not update the status before the request is accepted', () => {
  assert.deepEqual(updateHelperStatus('Pending', ON_THE_WAY_STATUS), {
    ok: false,
    error: ACCEPT_FIRST_MESSAGE,
  });
});

test('Story 20 leaves a status that was already chosen', () => {
  assert.equal(updateHelperStatus(ON_THE_WAY_STATUS, ON_THE_WAY_STATUS).error, ALREADY_ON_THE_WAY_MESSAGE);
  assert.equal(updateHelperStatus(ARRIVED_STATUS, ARRIVED_STATUS).error, ALREADY_ARRIVED_MESSAGE);
});

test('Story 20 does not update a closed request', () => {
  for (const status of ['Completed', 'Cancelled']) {
    assert.equal(updateHelperStatus(status, ON_THE_WAY_STATUS).error, CLOSED_STATUS_MESSAGE);
  }
});
