import test from 'node:test';
import assert from 'node:assert/strict';
import { helperIdFrom } from './helperIdentity.js';

test('the helper in the page address is used first', () => {
  assert.equal(helperIdFrom('?helper=abc123', 'fromBuild'), 'abc123');
});

test('the build setting is used when the address has no helper', () => {
  assert.equal(helperIdFrom('', 'fromBuild'), 'fromBuild');
});

test('no helper is set when both are missing or blank', () => {
  assert.equal(helperIdFrom('?helper=%20', ''), undefined);
  assert.equal(helperIdFrom('', undefined), undefined);
});
