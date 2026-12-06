import assert from 'node:assert/strict';
import test from 'node:test';
import { HOME_ACTIONS } from './homeSections.js';
import { VISITOR_ACTIONS, VISITOR_ITEMS } from './visitorHome.js';

test('the Visitor home has its own buttons, with the first one as the main button', () => {
  assert.deepEqual(VISITOR_ITEMS.map((item) => item.label), [
    'Get Step-by-Step Directions',
    'Find Accessible Facilities',
  ]);
  assert.deepEqual(VISITOR_ITEMS.filter((item) => item.primary).map((item) => item.label), [
    'Get Step-by-Step Directions',
  ]);
});

test('every Visitor button has a hint and a different name and screen', () => {
  for (const item of VISITOR_ITEMS) assert.ok(item.label.trim() && item.hint.trim(), item.action);
  assert.equal(new Set(VISITOR_ACTIONS).size, VISITOR_ACTIONS.length);
  assert.equal(new Set(VISITOR_ITEMS.map((item) => item.label)).size, VISITOR_ITEMS.length);
});

test('a Visitor button opens a screen that Home also opens', () => {
  for (const action of VISITOR_ACTIONS) assert.ok(HOME_ACTIONS.includes(action), action);
});
