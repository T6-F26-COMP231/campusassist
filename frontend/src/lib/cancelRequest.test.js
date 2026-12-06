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

test('Story 9 cancels an open help request on the status page', () => {
  const result = cancelHelpRequest(request);

  assert.equal(result.ok, true);
  assert.equal(result.message, CANCELLED_MESSAGE);
  assert.equal(result.request.status, CANCELLED_STATUS);
  assert.equal(request.status, 'Pending');
  assert.equal(result.request.currentLocation, 'B Block entrance');
});

test('Story 9 cancels a request after a helper has accepted it', () => {
  const result = cancelHelpRequest({ ...request, status: 'Accepted', helperId: 'helper-1' });

  assert.equal(result.ok, true);
  assert.equal(result.request.status, CANCELLED_STATUS);
  assert.equal(result.request.helperId, 'helper-1');
});

test('Story 9 does not cancel a request that is already cancelled', () => {
  const cancelled = { ...request, status: CANCELLED_STATUS };
  const result = cancelHelpRequest(cancelled);

  assert.deepEqual(result, { ok: false, error: ALREADY_CANCELLED_MESSAGE });
  assert.equal(cancelled.status, CANCELLED_STATUS);
});

test('Story 9 does not invent a request to cancel', () => {
  assert.deepEqual(cancelHelpRequest(null), { ok: false, error: 'No request selected.' });
});
